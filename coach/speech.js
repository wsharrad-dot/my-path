// On-device offline speech recognition for English Coach (Vosk WASM + Cache API),
// with automatic fallback to browser SpeechRecognition if WASM/model is unavailable.
// MPSpeech.start({ single, maxAlternatives, grammar, onStatus, onReady, onPartial, onFinal, onEnd }) -> stop() | null.
(function () {
  const VOSK_SCRIPT = "https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js";
  const MODEL_URL = "https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz";
  const CACHE_NAME = "ec-vosk-model-v1";

  let scriptPromise = null;
  let modelPromise = null;
  let cachedModel = null;

  function loadVoskScript() {
    if (globalThis.Vosk && globalThis.Vosk.createModel) return Promise.resolve(globalThis.Vosk);
    if (scriptPromise) return scriptPromise;
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = VOSK_SCRIPT;
      s.async = true;
      s.onload = () => (globalThis.Vosk && globalThis.Vosk.createModel ? resolve(globalThis.Vosk) : reject(new Error("Vosk global missing")));
      s.onerror = () => { scriptPromise = null; reject(new Error("Failed to load vosk.js")); };
      document.head.appendChild(s);
    });
    return scriptPromise;
  }

  async function fetchModelBlob(onStatus) {
    // 1. Check Cache API first (instant on repeat visits & offline)
    try {
      if (globalThis.caches) {
        const cache = await caches.open(CACHE_NAME);
        const hit = await cache.match(MODEL_URL);
        if (hit) return await hit.blob();
      }
    } catch (e) {}

    // 2. First-time download (~41 MB) with live progress percentage
    if (onStatus) onStatus("⏳ Downloading offline voice model… 0%");
    const res = await fetch(MODEL_URL);
    if (!res.ok) throw new Error("Model HTTP " + res.status);
    const total = +(res.headers.get("Content-Length") || 0);
    let blob;
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader();
      const chunks = [];
      let got = 0, lastPct = -1;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.byteLength;
        if (total > 0 && onStatus) {
          const pct = Math.min(99, Math.round((got / total) * 100));
          if (pct !== lastPct) { lastPct = pct; onStatus(`⏳ Downloading offline voice… ${pct}%`); }
        }
      }
      blob = new Blob(chunks, { type: "application/gzip" });
    } else {
      blob = await res.blob();
    }

    // Save to Cache API for future visits
    try {
      if (globalThis.caches) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(MODEL_URL, new Response(blob, { headers: { "Content-Type": "application/gzip" } }));
      }
    } catch (e) {}
    return blob;
  }

  function ensureModel(onStatus) {
    if (cachedModel) return Promise.resolve(cachedModel);
    if (modelPromise) return modelPromise;
    modelPromise = (async () => {
      if (onStatus) onStatus("⏳ Loading offline voice engine…");
      const Vosk = await loadVoskScript();
      const blob = await fetchModelBlob(onStatus);
      if (onStatus) onStatus("⏳ Starting offline voice…");
      const blobUrl = URL.createObjectURL(blob);
      try {
        const model = await Vosk.createModel(blobUrl);
        if (model.setLogLevel) model.setLogLevel(-1);
        cachedModel = model;
        return model;
      } finally {
        setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }, 5000);
      }
    })().catch(err => {
      modelPromise = null;
      throw err;
    });
    return modelPromise;
  }

  // Fallback: browser Web Speech API
  function startNative(h) {
    const R = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
    if (!R) return null;
    let rec, over = false, heard = false, quiet = 0, gotFinal = false;
    const single = !!h.single;
    const end = reason => {
      if (over) return;
      over = true;
      try { rec.onend = rec.onerror = rec.onresult = rec.onaudiostart = null; rec.abort(); } catch (e) {}
      if (h.onEnd) h.onEnd(reason);
    };
    const open = () => {
      rec = new R();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = !single;
      rec.maxAlternatives = h.maxAlternatives || 5;
      rec.onaudiostart = () => { if (!over && h.onReady) h.onReady(); };
      rec.onresult = e => {
        if (over) return;
        heard = true; quiet = 0;
        let interim = "";
        const interimAlts = [];
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          const alts = [];
          for (let a = 0; a < r.length; a++) {
            const tx = (r[a] && r[a].transcript || "").trim();
            if (tx) alts.push(tx);
          }
          const best = alts[0] || "";
          if (r.isFinal) {
            gotFinal = true;
            if (h.onFinal) h.onFinal(best, alts);
            if (over) return;
          } else if (best) {
            interim += best + " ";
            alts.forEach(tx => { if (!interimAlts.includes(tx)) interimAlts.push(tx); });
          }
        }
        const trimmed = interim.trim();
        if (trimmed && !over && h.onPartial) h.onPartial(trimmed, interimAlts);
      };
      rec.onerror = e => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") end("denied");
        else if (e.error === "no-speech") { if (!heard && ++quiet > (single ? 1 : 3)) end("nospeech"); }
        else if (e.error !== "aborted") end("error");
      };
      rec.onend = () => {
        if (over) return;
        if (single) {
          if (gotFinal) { end("stopped"); return; }
          if (!heard && ++quiet <= 1) { try { open(); } catch (e) { end("error"); } return; }
          end("nospeech");
          return;
        }
        try { open(); } catch (e) { end("error"); }
      };
      rec.start();
    };
    try { open(); } catch (e) { return null; }
    return () => end("stopped");
  }

  function hasLocalAudio() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (globalThis.AudioContext || globalThis.webkitAudioContext));
  }

  function startVosk(h) {
    let over = false, stream = null, ctx = null, src = null, proc = null, gain = null, rec = null, fallbackStop = null;
    const end = reason => {
      if (over) return;
      over = true;
      if (fallbackStop) { const f = fallbackStop; fallbackStop = null; try { f(); } catch (e) {} }
      try { if (proc) { proc.onaudioprocess = null; proc.disconnect(); } } catch (e) {}
      try { if (src) src.disconnect(); } catch (e) {}
      try { if (gain) gain.disconnect(); } catch (e) {}
      try { if (rec && rec.remove) rec.remove(); } catch (e) {}
      try { if (ctx && ctx.state !== "closed") ctx.close(); } catch (e) {}
      try { if (stream) stream.getTracks().forEach(t => t.stop()); } catch (e) {}
      proc = src = gain = rec = ctx = stream = null;
      if (h.onEnd) h.onEnd(reason);
    };

    // Start mic capture + model load in parallel (must call getUserMedia inside user tap for Safari/Chrome)
    const micP = navigator.mediaDevices.getUserMedia({
      video: false,
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
    });
    const modP = ensureModel(h.onStatus);

    Promise.all([micP, modP]).then(([st, model]) => {
      if (over) { st.getTracks().forEach(t => t.stop()); return; }
      stream = st;
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      try { ctx = new AC({ sampleRate: 16000 }); } catch (e) { ctx = new AC(); }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const gram = Array.isArray(h.grammar) && h.grammar.length ? JSON.stringify(h.grammar) : undefined;
      rec = gram ? new model.KaldiRecognizer(ctx.sampleRate, gram) : new model.KaldiRecognizer(ctx.sampleRate);
      if (h.maxAlternatives && typeof rec.setMaxAlternatives === "function") {
        try { rec.setMaxAlternatives(h.maxAlternatives); } catch (e) {}
      }

      rec.on("partialresult", msg => {
        if (over) return;
        const p = (msg && msg.result && msg.result.partial || "").replace(/\[unk\]/g, "").trim();
        if (p && h.onPartial) h.onPartial(p, [p]);
      });
      rec.on("result", msg => {
        if (over) return;
        const res = msg && msg.result;
        const alts = [];
        if (res && Array.isArray(res.alternatives)) {
          res.alternatives.forEach(a => {
            const tx = String(a && a.text || "").replace(/\[unk\]/g, "").trim();
            if (tx && !alts.includes(tx)) alts.push(tx);
          });
        }
        const t = (res && res.text || "").replace(/\[unk\]/g, "").trim() || alts[0] || "";
        if (t && !alts.includes(t)) alts.unshift(t);
        if (t && h.onFinal) h.onFinal(t, alts.length ? alts : [t]);
      });

      src = ctx.createMediaStreamSource(stream);
      proc = ctx.createScriptProcessor(2048, 1, 1);
      gain = ctx.createGain();
      gain.gain.value = 0; // silent sink so onaudioprocess runs without mic echo
      proc.onaudioprocess = ev => {
        if (over || !rec) return;
        try { rec.acceptWaveform(ev.inputBuffer); } catch (e) {}
      };
      src.connect(proc);
      proc.connect(gain);
      gain.connect(ctx.destination);

      if (h.onReady) h.onReady();
    }).catch(err => {
      if (over) return;
      if (err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError")) {
        end("denied");
        return;
      }
      // Graceful fallback to native SpeechRecognition if Vosk/model failed
      if (h.onStatus) h.onStatus("Using browser mic…");
      fallbackStop = startNative(h);
      if (!fallbackStop) end("error");
    });

    return () => end("stopped");
  }

  globalThis.MPSpeech = {
    isLocalReady: () => !!cachedModel,
    hasSupport: () => hasLocalAudio() || !!(globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition),
    preload: onStatus => ensureModel(onStatus).catch(() => null),
    start(h) {
      if (hasLocalAudio()) return startVosk(h);
      return startNative(h);
    }
  };
})();
