// In-browser British English neural TTS for English Coach (Piper en_GB via @diffusionstudio/vits-web).
// Downloads & caches the ONNX voice in browser storage (OPFS) once, plays via Web Audio API
// (iPad Safari safe), and exposes status/progress so speak() can fall back cleanly while loading.
(function () {
  const VITS_CDN = "https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web/+esm";
  const PREFERRED_VOICES = [
    "en_GB-cori-medium",
    "en_GB-jenny_dioco-medium",
    "en_GB-alba-medium",
    "en_GB-northern_english_male-medium",
    "en_GB-alan-medium"
  ];
  const MAX_CACHE = 200;

  let enginePromise = null;
  let ready = false;
  let statusMsg = "";
  let activeVoiceId = PREFERRED_VOICES[0];
  let audioCtx = null;
  let activeSrc = null;
  let playToken = 0;
  const wavCache = new Map();
  const listeners = new Set();

  function setStatus(msg) {
    statusMsg = msg || "";
    listeners.forEach(fn => { try { fn(statusMsg, ready); } catch (e) {} });
  }

  function unlockAudio() {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function stop() {
    playToken++;
    if (activeSrc) {
      const s = activeSrc;
      activeSrc = null;
      try { s.onended = null; s.stop(); } catch (e) {}
    }
  }

  function calcPct(p) {
    if (typeof p === "number") return Math.min(99, Math.max(0, Math.round(p <= 1 ? p * 100 : p)));
    if (p && typeof p.total === "number" && p.total > 0 && typeof p.loaded === "number") {
      return Math.min(99, Math.max(0, Math.round((p.loaded / p.total) * 100)));
    }
    return null;
  }

  function makeWorker() {
    if (typeof Worker !== "function" || typeof Blob !== "function") return null;
    const code = `
      let tts = null;
      let voiceId = ${JSON.stringify(PREFERRED_VOICES[0])};
      const PREFERRED = ${JSON.stringify(PREFERRED_VOICES)};
      async function pickBritishVoice(mod) {
        try {
          const all = typeof mod.voices === "function" ? await mod.voices() : (mod.PATH_MAP || {});
          const keys = Array.isArray(all) ? all.map(v => v && (v.key || v.id || v)) : Object.keys(all || {});
          if (keys.length) {
            const hit = PREFERRED.find(v => keys.includes(v)) || keys.find(k => /^en_GB[-_]/i.test(k));
            if (hit) return hit;
          }
        } catch (e) {}
        return PREFERRED[0];
      }
      self.onmessage = async (e) => {
        const { id, type, text } = e.data || {};
        try {
          if (type === "init") {
            if (!tts) {
              tts = await import(${JSON.stringify(VITS_CDN)});
              voiceId = await pickBritishVoice(tts);
              self.postMessage({ type: "voice", voiceId });
              await tts.download(voiceId, (p) => {
                self.postMessage({ type: "progress", p });
              });
              // Warm up phonemizer/ONNX session on a tiny word
              await tts.predict({ text: "Hello.", voiceId });
            }
            self.postMessage({ id, type: "ready", voiceId });
            return;
          }
          if (type === "say") {
            const blob = await tts.predict({ text, voiceId });
            const buf = await blob.arrayBuffer();
            self.postMessage({ id, type: "audio", buf }, [buf]);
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

  function createWorkerEngine() {
    const w = makeWorker();
    if (!w) return Promise.reject(new Error("Worker unavailable"));
    return new Promise((resolve, reject) => {
      let nextId = 1;
      const pending = new Map();
      let lastPct = -1;
      let initDone = false;

      w.onmessage = ev => {
        const d = ev.data || {};
        if (d.type === "voice" && d.voiceId) {
          activeVoiceId = d.voiceId;
          return;
        }
        if (d.type === "progress") {
          const pct = calcPct(d.p);
          if (pct !== null && pct !== lastPct) {
            lastPct = pct;
            setStatus(`⏳ Downloading British natural voice… ${pct}%`);
          }
          return;
        }
        const cb = pending.get(d.id);
        if (!cb) return;
        pending.delete(d.id);
        if (d.type === "error") cb.reject(new Error(d.message || "Piper TTS error"));
        else cb.resolve(d);
      };
      w.onerror = err => {
        const e = new Error((err && err.message) || "Piper worker error");
        if (!initDone) { try { w.terminate(); } catch (_) {} reject(e); }
        pending.forEach(cb => cb.reject(e));
        pending.clear();
      };

      const call = msg => new Promise((res, rej) => {
        const id = nextId++;
        pending.set(id, { resolve: res, reject: rej });
        w.postMessage({ ...msg, id });
      });

      call({ type: "init" }).then(res => {
        if (res && res.voiceId) activeVoiceId = res.voiceId;
        initDone = true;
        resolve({
          synth: async text => {
            const out = await call({ type: "say", text });
            return out.buf;
          }
        });
      }).catch(err => {
        try { w.terminate(); } catch (_) {}
        reject(err);
      });
    });
  }

  async function pickMainBritishVoice(tts) {
    try {
      const all = typeof tts.voices === "function" ? await tts.voices() : (tts.PATH_MAP || {});
      const keys = Array.isArray(all) ? all.map(v => v && (v.key || v.id || v)) : Object.keys(all || {});
      if (keys.length) {
        const hit = PREFERRED_VOICES.find(v => keys.includes(v)) || keys.find(k => /^en_GB[-_]/i.test(k));
        if (hit) return hit;
      }
    } catch (e) {}
    return PREFERRED_VOICES[0];
  }

  async function createMainEngine() {
    const tts = await import(VITS_CDN);
    const voiceId = await pickMainBritishVoice(tts);
    activeVoiceId = voiceId;
    let lastPct = -1;
    await tts.download(voiceId, p => {
      const pct = calcPct(p);
      if (pct !== null && pct !== lastPct) {
        lastPct = pct;
        setStatus(`⏳ Downloading British natural voice… ${pct}%`);
      }
    });
    await tts.predict({ text: "Hello.", voiceId });
    return {
      synth: async text => {
        const blob = await tts.predict({ text, voiceId });
        return await blob.arrayBuffer();
      }
    };
  }

  function preload() {
    if (ready && enginePromise) return enginePromise;
    if (enginePromise) return enginePromise;
    setStatus("⏳ Loading British natural voice…");
    enginePromise = createWorkerEngine()
      .catch(() => createMainEngine())
      .then(eng => {
        ready = true;
        setStatus(`British natural voice ready ✓ (${activeVoiceId})`);
        return eng;
      })
      .catch(err => {
        ready = false;
        enginePromise = null;
        setStatus("Using browser voice fallback");
        throw err;
      });
    return enginePromise;
  }

  function speak(text, { rate = 0.92, onStart, onEnd, onFallback } = {}) {
    // Synchronously unlock Web Audio inside user gesture for iPad Safari
    const ctx = unlockAudio();
    const cleaned = String(text || "").replace(/→/g, ",").replace(/\s+/g, " ").trim();
    if (!cleaned || !ctx) return false;
    if (!ready) {
      preload().catch(() => {});
      return false;
    }

    stop();
    const token = ++playToken;
    const key = cleaned.toLowerCase();

    const playBuf = async ab => {
      if (token !== playToken) return;
      // Copy buffer because decodeAudioData detaches its input
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      if (token !== playToken) return;
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.playbackRate.value = Math.max(0.75, Math.min(1.2, rate || 0.92));
      src.connect(ctx.destination);
      activeSrc = src;
      src.onended = () => {
        if (activeSrc === src) activeSrc = null;
        if (token === playToken && onEnd) onEnd();
      };
      if (onStart) onStart();
      src.start(0);
    };

    const cached = wavCache.get(key);
    if (cached) {
      playBuf(cached).catch(() => { if (token === playToken && onFallback) onFallback(); });
      return true;
    }

    preload()
      .then(eng => eng.synth(cleaned))
      .then(buf => {
        if (wavCache.size >= MAX_CACHE) {
          const first = wavCache.keys().next().value;
          if (first !== undefined) wavCache.delete(first);
        }
        wavCache.set(key, buf);
        return playBuf(buf);
      })
      .catch(() => {
        if (token === playToken && onFallback) onFallback();
      });
    return true;
  }

  globalThis.CoachTTS = {
    isReady: () => ready,
    voiceId: () => activeVoiceId,
    status: () => statusMsg,
    onStatus: fn => { listeners.add(fn); return () => listeners.delete(fn); },
    preload,
    speak,
    stop
  };
})();
