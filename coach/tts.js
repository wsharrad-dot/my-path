// In-browser US neural TTS for English Coach (Piper en_US via @diffusionstudio/vits-web).
// Downloads & caches the ~75 MB ONNX voice in browser storage (OPFS) once, plays via Web Audio API
// (iPad Safari safe), and exposes status/progress so speak() can fall back cleanly while loading.
(function () {
  const VITS_CDN = "https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web/+esm";
  const VOICE_ID = "en_US-hfc_female-medium";
  const MAX_CACHE = 200;

  let enginePromise = null;
  let ready = false;
  let statusMsg = "";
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
      self.onmessage = async (e) => {
        const { id, type, text } = e.data || {};
        try {
          if (type === "init") {
            if (!tts) {
              tts = await import(${JSON.stringify(VITS_CDN)});
              await tts.download(${JSON.stringify(VOICE_ID)}, (p) => {
                self.postMessage({ type: "progress", p });
              });
              // Warm up phonemizer/ONNX session on a tiny word
              await tts.predict({ text: "Hi.", voiceId: ${JSON.stringify(VOICE_ID)} });
            }
            self.postMessage({ id, type: "ready" });
            return;
          }
          if (type === "say") {
            const blob = await tts.predict({ text, voiceId: ${JSON.stringify(VOICE_ID)} });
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
        if (d.type === "progress") {
          const pct = calcPct(d.p);
          if (pct !== null && pct !== lastPct) {
            lastPct = pct;
            setStatus(`⏳ Downloading US natural voice… ${pct}%`);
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

      call({ type: "init" }).then(() => {
        initDone = true;
        resolve({
          synth: async text => {
            const res = await call({ type: "say", text });
            return res.buf;
          }
        });
      }).catch(err => {
        try { w.terminate(); } catch (_) {}
        reject(err);
      });
    });
  }

  async function createMainEngine() {
    const tts = await import(VITS_CDN);
    let lastPct = -1;
    await tts.download(VOICE_ID, p => {
      const pct = calcPct(p);
      if (pct !== null && pct !== lastPct) {
        lastPct = pct;
        setStatus(`⏳ Downloading US natural voice… ${pct}%`);
      }
    });
    await tts.predict({ text: "Hi.", voiceId: VOICE_ID });
    return {
      synth: async text => {
        const blob = await tts.predict({ text, voiceId: VOICE_ID });
        return await blob.arrayBuffer();
      }
    };
  }

  function preload() {
    if (ready && enginePromise) return enginePromise;
    if (enginePromise) return enginePromise;
    setStatus("⏳ Loading US natural voice…");
    enginePromise = createWorkerEngine()
      .catch(() => createMainEngine())
      .then(eng => {
        ready = true;
        setStatus("US natural voice ready ✓");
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
    status: () => statusMsg,
    onStatus: fn => { listeners.add(fn); return () => listeners.delete(fn); },
    preload,
    speak,
    stop
  };
})();
