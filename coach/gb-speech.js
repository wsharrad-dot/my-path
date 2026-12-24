// On-device browser speech recognition for English Coach (Whisper tiny.en via Transformers.js),
// with automatic fallback to browser SpeechRecognition (en-GB) if Whisper/WASM is unavailable.
// MPSpeech.start({ single, maxAlternatives, grammar, onStatus, onReady, onPartial, onFinal, onEnd }) -> stop() | null.
(function () {
  const TRANSFORMERS_CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3";
  const MODEL_ID = "Xenova/whisper-tiny.en";

  let enginePromise = null;
  let cachedEngine = null;
  let statusMsg = "Ready to load on first tap";
  const listeners = new Set();

  function setStatus(msg) {
    statusMsg = msg || "";
    listeners.forEach(fn => { try { fn(statusMsg, !!cachedEngine); } catch (e) {} });
  }

  function makeWorker() {
    if (typeof Worker !== "function" || typeof Blob !== "function") return null;
    const code = `
      let transcriber = null;
      let loadedBytes = {};
      self.onmessage = async (e) => {
        const { id, type, audio } = e.data || {};
        try {
          if (type === "init") {
            if (!transcriber) {
              const { pipeline } = await import(${JSON.stringify(TRANSFORMERS_CDN)});
              transcriber = await pipeline("automatic-speech-recognition", ${JSON.stringify(MODEL_ID)}, {
                progress_callback: (info) => {
                  if (!info || !info.file) return;
                  if (typeof info.loaded === "number" && typeof info.total === "number" && info.total > 0) {
                    loadedBytes[info.file] = { loaded: info.loaded, total: info.total };
                    let got = 0, tot = 0;
                    for (const k in loadedBytes) { got += loadedBytes[k].loaded; tot += loadedBytes[k].total; }
                    if (tot > 0) self.postMessage({ type: "progress", pct: Math.min(99, Math.round((got / tot) * 100)) });
                  } else if (typeof info.progress === "number") {
                    self.postMessage({ type: "progress", pct: Math.min(99, Math.round(info.progress)) });
                  }
                }
              });
            }
            self.postMessage({ id, type: "ready" });
            return;
          }
          if (type === "transcribe") {
            if (!transcriber) throw new Error("Whisper not ready");
            const out = await transcriber(audio, { return_timestamps: false });
            self.postMessage({ id, type: "result", text: (out && out.text) || "" });
          }
        } catch (err) {
          self.postMessage({ id, type: "error", message: (err && err.message) || String(err) });
        }
      };
    `;
    try {
      const url = URL.createObjectURL(new Blob([code], { type: "application/javascript" }));
      const w = new Worker(url, { type: "module" });
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 10000);
      return w;
    } catch (e) {
      return null;
    }
  }

  function createWorkerEngine(onStatus) {
    const w = makeWorker();
    if (!w) return Promise.reject(new Error("Worker unavailable"));
    return new Promise((resolve, reject) => {
      let nextId = 1;
      const pending = new Map();
      let lastPct = -1;
      let readyDone = false;

      w.onmessage = ev => {
        const d = ev.data || {};
        if (d.type === "progress") {
          if (typeof d.pct === "number" && d.pct !== lastPct) {
            lastPct = d.pct;
            const msg = `⏳ Downloading Whisper voice… ${d.pct}%`;
            setStatus(msg);
            if (onStatus) onStatus(msg);
          }
          return;
        }
        const cb = pending.get(d.id);
        if (!cb) return;
        pending.delete(d.id);
        if (d.type === "error") cb.reject(new Error(d.message || "Whisper error"));
        else cb.resolve(d);
      };
      w.onerror = err => {
        const e = new Error((err && err.message) || "Whisper worker error");
        if (!readyDone) { try { w.terminate(); } catch (_) {} reject(e); }
        pending.forEach(cb => cb.reject(e));
        pending.clear();
      };

      const call = (msg, transfer) => new Promise((res, rej) => {
        const id = nextId++;
        pending.set(id, { resolve: res, reject: rej });
        w.postMessage({ ...msg, id }, transfer || []);
      });

      call({ type: "init" }).then(() => {
        readyDone = true;
        resolve({
          transcribe: async float32 => {
            const copy = new Float32Array(float32);
            const res = await call({ type: "transcribe", audio: copy }, [copy.buffer]);
            return res.text || "";
          }
        });
      }).catch(err => {
        try { w.terminate(); } catch (_) {}
        reject(err);
      });
    });
  }

  async function createMainEngine(onStatus) {
    const { pipeline } = await import(TRANSFORMERS_CDN);
    let lastPct = -1;
    const loadedBytes = {};
    const transcriber = await pipeline("automatic-speech-recognition", MODEL_ID, {
      progress_callback: info => {
        if (!info || !info.file) return;
        let pct = null;
        if (typeof info.loaded === "number" && typeof info.total === "number" && info.total > 0) {
          loadedBytes[info.file] = { loaded: info.loaded, total: info.total };
          let got = 0, tot = 0;
          for (const k in loadedBytes) { got += loadedBytes[k].loaded; tot += loadedBytes[k].total; }
          if (tot > 0) pct = Math.min(99, Math.round((got / tot) * 100));
        } else if (typeof info.progress === "number") {
          pct = Math.min(99, Math.round(info.progress));
        }
        if (pct !== null && pct !== lastPct) {
          lastPct = pct;
          const msg = `⏳ Downloading Whisper voice… ${pct}%`;
          setStatus(msg);
          if (onStatus) onStatus(msg);
        }
      }
    });
    return {
      transcribe: async float32 => {
        const out = await transcriber(float32, { return_timestamps: false });
        return (out && out.text) || "";
      }
    };
  }

  function ensureEngine(onStatus) {
    if (cachedEngine) return Promise.resolve(cachedEngine);
    if (enginePromise) return enginePromise;
    setStatus("⏳ Loading Whisper voice…");
    if (onStatus) onStatus("⏳ Loading Whisper voice…");
    enginePromise = createWorkerEngine(onStatus)
      .catch(() => createMainEngine(onStatus))
      .then(eng => {
        cachedEngine = eng;
        setStatus("Whisper on-device ready ✓");
        return eng;
      })
      .catch(err => {
        enginePromise = null;
        setStatus("Using browser mic fallback");
        throw err;
      });
    return enginePromise;
  }

  function cleanTranscript(raw) {
    return String(raw || "")
      .replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function downsample16k(input, srcRate) {
    if (srcRate === 16000) return new Float32Array(input);
    const ratio = srcRate / 16000;
    const outLen = Math.max(1, Math.round(input.length / ratio));
    const out = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio;
      const i0 = Math.floor(pos);
      const i1 = Math.min(input.length - 1, i0 + 1);
      const frac = pos - i0;
      out[i] = input[i0] * (1 - frac) + input[i1] * frac;
    }
    return out;
  }

  function concatFloat32(chunks) {
    let total = 0;
    for (let i = 0; i < chunks.length; i++) total += chunks[i].length;
    const out = new Float32Array(total);
    let offset = 0;
    for (let i = 0; i < chunks.length; i++) {
      out.set(chunks[i], offset);
      offset += chunks[i].length;
    }
    return out;
  }

  // Fallback: browser Web Speech API (British English)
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
      rec.lang = "en-GB";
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

  function startWhisper(h) {
    let over = false, stream = null, ctx = null, src = null, proc = null, gain = null, fallbackStop = null;
    const single = !!h.single;

    const end = reason => {
      if (over) return;
      over = true;
      if (fallbackStop) { const f = fallbackStop; fallbackStop = null; try { f(); } catch (e) {} }
      try { if (proc) { proc.onaudioprocess = null; proc.disconnect(); } } catch (e) {}
      try { if (src) src.disconnect(); } catch (e) {}
      try { if (gain) gain.disconnect(); } catch (e) {}
      try { if (ctx && ctx.state !== "closed") ctx.close(); } catch (e) {}
      try { if (stream) stream.getTracks().forEach(t => t.stop()); } catch (e) {}
      proc = src = gain = ctx = stream = null;
      if (h.onEnd) h.onEnd(reason);
    };

    // Start mic capture + Whisper model load in parallel (must call getUserMedia inside user tap for iPad Safari)
    const micP = navigator.mediaDevices.getUserMedia({
      video: false,
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
    });
    const engP = ensureEngine(h.onStatus);

    Promise.all([micP, engP]).then(([st, engine]) => {
      if (over) { st.getTracks().forEach(t => t.stop()); return; }
      stream = st;
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      try { ctx = new AC({ sampleRate: 16000 }); } catch (e) { ctx = new AC(); }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const preRoll = [];
      let preSamples = 0;
      let segChunks = [];
      let segSamples = 0;
      let speechSamples = 0;
      let silentMs = 0;
      let speaking = false;
      let noiseFloor = 0.006;
      const maxSegMs = single ? 4200 : 3800;
      const silenceCutMs = single ? 750 : 850;
      const preRollLimit = 16000 * 0.25; // 250 ms pre-roll so initial consonants aren't clipped

      let queue = Promise.resolve();
      let pendingCount = 0;

      const submitSegment = rawAudio => {
        if (over || rawAudio.length < 2400) return; // skip <150 ms blips
        pendingCount++;
        if (h.onStatus) h.onStatus("⏳ Checking…");
        queue = queue.then(async () => {
          if (over) return;
          const text = cleanTranscript(await engine.transcribe(rawAudio));
          if (over) return;
          pendingCount--;
          if (pendingCount === 0 && h.onReady) h.onReady();
          if (text && h.onFinal) h.onFinal(text, [text]);
        }).catch(() => {
          pendingCount = Math.max(0, pendingCount - 1);
          if (!over && pendingCount === 0 && h.onReady) h.onReady();
        });
      };

      src = ctx.createMediaStreamSource(stream);
      proc = ctx.createScriptProcessor(2048, 1, 1);
      gain = ctx.createGain();
      gain.gain.value = 0; // silent sink so onaudioprocess runs without mic echo

      proc.onaudioprocess = ev => {
        if (over) return;
        const raw = ev.inputBuffer.getChannelData(0);
        const pcm = downsample16k(raw, ctx.sampleRate);
        const frameMs = (pcm.length / 16000) * 1000;

        let sumSq = 0;
        for (let i = 0; i < pcm.length; i++) sumSq += pcm[i] * pcm[i];
        const rms = Math.sqrt(sumSq / pcm.length);
        const thresh = Math.max(0.012, noiseFloor * 2.6);

        if (!speaking) {
          if (rms <= thresh) {
            noiseFloor = noiseFloor * 0.92 + rms * 0.08;
            preRoll.push(pcm);
            preSamples += pcm.length;
            while (preSamples > preRollLimit && preRoll.length > 1) {
              preSamples -= preRoll.shift().length;
            }
          } else {
            speaking = true;
            segChunks = preRoll.splice(0, preRoll.length);
            segSamples = preSamples;
            preSamples = 0;
            segChunks.push(pcm);
            segSamples += pcm.length;
            speechSamples = pcm.length;
            silentMs = 0;
          }
          return;
        }

        segChunks.push(pcm);
        segSamples += pcm.length;
        if (rms > thresh * 0.8) {
          speechSamples += pcm.length;
          silentMs = 0;
        } else {
          silentMs += frameMs;
        }

        const totalMs = (segSamples / 16000) * 1000;
        if (silentMs >= silenceCutMs || totalMs >= maxSegMs) {
          const hadSpeech = speechSamples >= 2200;
          const clip = hadSpeech ? concatFloat32(segChunks) : null;
          segChunks = [];
          segSamples = 0;
          speechSamples = 0;
          silentMs = 0;
          speaking = false;
          if (clip) submitSegment(clip);
        }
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
      // Graceful fallback to native SpeechRecognition if Whisper failed
      if (h.onStatus) h.onStatus("Using browser mic…");
      fallbackStop = startNative(h);
      if (!fallbackStop) end("error");
    });

    return () => end("stopped");
  }

  globalThis.MPSpeech = {
    isLocalReady: () => !!cachedEngine,
    status: () => statusMsg,
    onStatus: fn => { listeners.add(fn); return () => listeners.delete(fn); },
    hasSupport: () => hasLocalAudio() || !!(globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition),
    preload: onStatus => ensureEngine(onStatus).catch(() => null),
    start(h) {
      if (hasLocalAudio()) return startWhisper(h);
      return startNative(h);
    }
  };
})();
