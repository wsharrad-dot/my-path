/* English Coach Speech & Recorder module ($0 browser-native).
   Uses MPSpeech (gb-speech.js — Whisper tiny.en on-device with en-GB native fallback)
   plus word/phrase matching, Fluency Read-Aloud highlighter, and Record & Play Back (MediaRecorder). */
(function () {
  const ORAL_NUM = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
  const ORAL_SAME = [
    ["to", "two", "too"], ["for", "four"], ["i", "eye"], ["there", "their", "theyre"],
    ["no", "know"], ["sun", "son"], ["see", "sea"], ["be", "bee"], ["by", "buy", "bye"],
    ["here", "hear"], ["one", "won"], ["eight", "ate"], ["right", "write"], ["so", "sew"],
    ["ok", "okay"], ["red", "read"], ["blue", "blew"], ["ate", "eight"], ["wear", "where"],
    ["hi", "high"], ["meat", "meet"], ["pear", "pair"], ["flour", "flower"], ["wait", "weight"],
    ["tail", "tale"], ["week", "weak"], ["new", "knew"], ["our", "hour"], ["would", "wood"],
    ["mom", "mum"], ["nose", "knows"], ["boy", "buoy"], ["board", "bored"], ["rain", "reign"],
    ["fair", "fare"], ["which", "witch"], ["road", "rode"], ["threw", "through"], ["clothes", "close"],
    ["colour", "color"], ["favourite", "favorite"], ["grey", "gray"], ["autumn", "fall"]
  ];
  const ORAL_FILL = new Set(["um", "uh", "er", "erm", "hmm", "mm", "ah"]);

  const oralNorm = w => {
    const t = String(w || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "");
    return /^\d+$/.test(t) && +t <= 20 ? ORAL_NUM[+t] : t;
  };

  function oralNear(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }

  function buildGrammar(items) {
    const out = [];
    const seen = new Set();
    const add = tok => {
      if (tok && !seen.has(tok)) { seen.add(tok); out.push(tok); }
    };
    (Array.isArray(items) ? items : [items]).forEach(raw => {
      const cleaned = String(raw || "").replace(/ → .*/, "").toLowerCase().replace(/[’']/g, "'");
      const words = cleaned.split(/\s+/).map(w => w.replace(/[^a-z0-9'-]/g, "").replace(/^['-]+|['-]+$/g, "")).filter(Boolean);
      words.forEach(w => {
        add(w);
        const norm = oralNorm(w);
        if (norm && norm !== w) add(norm);
      });
      if (words.length > 1) add(words.join(" "));
    });
    if (!out.length) return null;
    out.push("[unk]");
    return out;
  }

  function oralMatch(heard, word, relaxed, strict, avoid) {
    const h = oralNorm(heard), w = oralNorm(word);
    if (!h || !w) return false;
    if (h === w || ORAL_SAME.some(g => g.includes(h) && g.includes(w))) return true;
    if (strict) return false;
    if (avoid && avoid.has(h)) return false;
    const minLen = relaxed ? 4 : 5;
    return w.length >= minLen && oralNear(h, w);
  }

  function matchPhrase(heardText, targetPhrase, relaxed, strict, avoid) {
    const targetWords = String(targetPhrase || "").replace(/ → .*/, "").split(/\s+/).map(oralNorm).filter(Boolean);
    const heardWords = String(heardText || "").split(/\s+/).map(oralNorm).filter(t => t && !ORAL_FILL.has(t));
    if (!targetWords.length || !heardWords.length) return false;
    if (targetWords.length === 1) return heardWords.some(h => oralMatch(h, targetWords[0], relaxed, strict, avoid));
    // Multi-word phrase: every target word matched in order (or >=75% for longer sentences)
    let ti = 0;
    for (const h of heardWords) {
      if (oralMatch(h, targetWords[ti], relaxed, strict, avoid)) ti++;
      if (ti >= targetWords.length) return true;
    }
    if (targetWords.length >= 4) {
      let hits = 0;
      for (const tw of targetWords) {
        if (heardWords.some(h => oralMatch(h, tw, relaxed, false, avoid))) hits++;
      }
      return hits / targetWords.length >= 0.75;
    }
    return false;
  }

  function oralHear(words, st, text, relaxed) {
    const s = { at: st.at, tries: { ...st.tries }, late: [...st.late], lost: [...st.lost] };
    const tried = new Set();
    for (const tok of String(text || "").split(/\s+/)) {
      if (s.at >= words.length) break;
      const t = oralNorm(tok);
      if (!t || ORAL_FILL.has(t)) continue;
      if (oralMatch(t, words[s.at], relaxed)) {
        if (s.tries[s.at]) s.late.push(s.at);
        s.at++;
        continue;
      }
      const k = !s.tries[s.at] && [1, 2].find(d => words[s.at + d] !== undefined && oralMatch(t, words[s.at + d], relaxed));
      if (k) {
        for (let i = 0; i < k; i++) s.lost.push(s.at + i);
        s.at += k;
        if (s.tries[s.at]) s.late.push(s.at);
        s.at++;
        continue;
      }
      if (!tried.has(s.at)) {
        tried.add(s.at);
        s.tries[s.at] = (s.tries[s.at] || 0) + 1;
      }
    }
    return s;
  }

  const oralSkip = st => ({ ...st, late: [...st.late, st.at], at: st.at + 1 });

  function readScore(words, st, secs, showWpm) {
    const miss = new Set([...(st.late || []), ...(st.lost || [])]);
    const of = words.length;
    let right = 0;
    for (let i = 0; i < Math.min(st.at, of); i++) if (!miss.has(i)) right++;
    const missedWords = [...miss].filter(i => i < of).map(i => words[i].replace(/[^a-zA-Z'-]/g, "")).filter(Boolean);
    return {
      right, of,
      pct: of ? Math.round((right / of) * 100) : 0,
      wpm: showWpm && secs > 1 ? Math.round((st.at / secs) * 60) : null,
      missedWords
    };
  }

  // Active mic / recorder handle so only one audio input runs at a time
  let activeStop = null;
  function stopAll() {
    if (activeStop) {
      const fn = activeStop;
      activeStop = null;
      try { fn(); } catch (e) {}
    }
  }

  function hasMicAPI() {
    return !!(globalThis.MPSpeech && (globalThis.MPSpeech.hasSupport ? globalThis.MPSpeech.hasSupport() : (globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition)));
  }

  function hasRecorderAPI() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && globalThis.MediaRecorder);
  }

  // Start speech recognition synchronously inside a user tap (required for iPad Safari).
  function listen({ single = false, maxAlternatives = 5, grammar = null, onStatus, onReady, onPartial, onFinal, onEnd }) {
    stopAll();
    if (typeof globalThis.hush === "function") globalThis.hush();
    if (!hasMicAPI()) return null;
    const stop = globalThis.MPSpeech.start({
      single,
      maxAlternatives,
      grammar,
      onStatus: s => onStatus && onStatus(s),
      onReady: () => onReady && onReady(),
      onPartial: (t, alts) => onPartial && onPartial(t, alts),
      onFinal: (t, alts) => onFinal && onFinal(t, alts),
      onEnd: why => {
        if (activeStop === stop) activeStop = null;
        if (onEnd) onEnd(why);
      }
    });
    if (stop) activeStop = stop;
    return stop;
  }

  // On-device audio recorder (Listen -> Record -> Play Back). Zero server calls.
  function startRecording({ maxSec = 15, onReady, onError, onStop }) {
    stopAll();
    if (typeof globalThis.hush === "function") globalThis.hush();
    if (!hasRecorderAPI()) { if (onError) onError("unsupported"); return null; }
    let stream = null, rec = null, chunks = [], timer = null, stopped = false;
    const finish = () => {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      if (activeStop === finish) activeStop = null;
      try { if (rec && rec.state !== "inactive") rec.stop(); } catch (e) {}
      try { if (stream) stream.getTracks().forEach(t => t.stop()); } catch (e) {}
      if (onStop) onStop();
    };
    activeStop = finish;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(st => {
      if (stopped) { st.getTracks().forEach(t => t.stop()); return; }
      stream = st;
      const mime = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
      rec = mime ? new MediaRecorder(st, { mimeType: mime }) : new MediaRecorder(st);
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob);
        if (onReady) onReady(url);
      };
      rec.start();
      timer = setTimeout(finish, maxSec * 1000);
    }).catch(err => {
      stopped = true;
      if (activeStop === finish) activeStop = null;
      if (onError) onError(err && err.name === "NotAllowedError" ? "denied" : "error");
    });
    return finish;
  }

  // Mount a reusable Read-Aloud Fluency widget inside a container element.
  function mountFluency(host, { text, relaxed = false, showWpm = true, kidId = null, onDone }) {
    if (!host) return;
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const baseState = () => ({ at: 0, tries: {}, late: [], lost: [] });
    let settled = baseState(), view = baseState(), running = false, stopFn = null, t0 = 0, heard = "", status = "";
    let recUrl = null, recStop = null, recording = false;

    const cleanup = () => {
      if (stopFn) { try { stopFn(); } catch (e) {} stopFn = null; }
      if (recStop) { try { recStop(); } catch (e) {} recStop = null; }
      if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} recUrl = null; }
      running = false; recording = false;
    };

    const draw = () => {
      if (!host.isConnected) return cleanup();
      const finished = view.at >= words.length;
      const missSet = new Set([...(view.late || []), ...(view.lost || [])]);
      const spans = words.map((w, i) => {
        let cls = "rw";
        if (i < view.at) cls += missSet.has(i) ? " miss" : " ok";
        else if (i === view.at && running) cls += " cur";
        return `<button type="button" class="${cls}" data-rw="${i}" title="Tap to hear">${escHtml(w)}</button>`;
      }).join(" ");

      let scoreHTML = "";
      if (finished) {
        const secs = t0 ? (Date.now() - t0) / 1000 : 0;
        const sc = readScore(words, view, secs, showWpm);
        scoreHTML = `<div class="fl-score" role="status">⭐ <b>${sc.pct}%</b> (${sc.right}/${sc.of} words)${sc.wpm ? ` · <b>${sc.wpm}</b> words/min` : ""}</div>`;
      }

      const stuck = running && view.at < words.length && (view.tries[view.at] || 0) >= 2;
      host.innerHTML = `
        <div class="fl-box">
          <div class="fl-words" aria-live="polite">${spans}</div>
          ${scoreHTML}
          <div class="row fl-acts">
            <button type="button" class="btn ghost sm" data-fl="hear">🔊 Hear it</button>
            ${hasMicAPI() ? `<button type="button" class="btn sm ${running ? "mic-on" : ""}" data-fl="mic">${running ? "⏹ Stop mic" : finished ? "🎤 Read again" : "🎤 Read aloud"}</button>` : `<span class="lbl">Mic check needs a browser with microphone access.</span>`}
            ${stuck ? `<button type="button" class="btn ghost sm" data-fl="skip">Skip word →</button>` : ""}
            ${hasRecorderAPI() ? `<button type="button" class="btn ghost sm" data-fl="rec">${recording ? "⏹ Stop" : "⏺ Record voice"}</button>` : ""}
            ${recUrl ? `<button type="button" class="btn ghost sm" data-fl="play">▶ Play my voice</button>` : ""}
          </div>
          ${heard ? `<p class="fl-heard">I heard: “${escHtml(heard)}”</p>` : ""}
          ${status ? `<p class="fl-msg" role="status">${escHtml(status)}</p>` : ""}
        </div>`;

      host.querySelectorAll("[data-rw]").forEach(b => b.onclick = () => {
        if (running) { stopAll(); running = false; stopFn = null; }
        if (typeof globalThis.speak === "function") globalThis.speak(words[+b.dataset.rw].replace(/[^a-zA-Z'-]/g, ""));
        draw();
      });

      const hearBtn = host.querySelector('[data-fl="hear"]');
      if (hearBtn) hearBtn.onclick = () => {
        stopAll(); running = false; recording = false;
        if (typeof globalThis.speak === "function") globalThis.speak(text);
        draw();
      };

      const micBtn = host.querySelector('[data-fl="mic"]');
      if (micBtn) micBtn.onclick = () => {
        if (running) {
          stopAll(); running = false; stopFn = null; status = "Paused. Tap Read aloud to try again."; draw(); return;
        }
        settled = baseState(); view = baseState(); heard = ""; status = "⏳ Starting mic…"; t0 = Date.now(); running = true;
        const bestHear = (base, t, alts) => {
          const list = alts && alts.length ? alts : [t];
          let best = oralHear(words, base, list[0] || "", relaxed);
          for (let i = 1; i < list.length; i++) {
            const cand = oralHear(words, base, list[i], relaxed);
            if (cand.at > best.at) best = cand;
          }
          return best;
        };
        const grammar = buildGrammar(words);
        stopFn = listen({
          maxAlternatives: 5,
          grammar,
          onStatus: s => {
            if (!running) return;
            status = s;
            draw();
          },
          onReady: () => {
            if (!running) return;
            status = "🔴 Speak now! Read the highlighted word.";
            draw();
          },
          onPartial: (t, alts) => {
            heard = t;
            view = bestHear(settled, t, alts);
            if (view.at >= words.length) finishRead();
            else draw();
          },
          onFinal: (t, alts) => {
            heard = t;
            settled = bestHear(settled, t, alts);
            view = settled;
            if (view.at >= words.length) finishRead();
            else draw();
          },
          onEnd: why => {
            running = false; stopFn = null;
            if (why === "denied") status = "Microphone blocked. Allow mic permission in browser settings.";
            else if (why === "nospeech") status = "Didn't hear any speech. Tap Read aloud and speak closer to the mic.";
            else if (why === "error") status = "Mic stopped. Tap Read aloud to try again.";
            draw();
          }
        });
        if (!stopFn) { running = false; status = "Speech recognition isn't available in this browser."; }
        draw();
      };

      const skipBtn = host.querySelector('[data-fl="skip"]');
      if (skipBtn) skipBtn.onclick = () => {
        settled = oralSkip(settled);
        view = settled;
        if (view.at >= words.length) finishRead();
        else draw();
      };

      const recBtn = host.querySelector('[data-fl="rec"]');
      if (recBtn) recBtn.onclick = () => {
        if (recording) { stopAll(); recording = false; draw(); return; }
        running = false; recording = true; status = "Recording your voice… tap Stop when done.";
        if (recUrl) { URL.revokeObjectURL(recUrl); recUrl = null; }
        recStop = startRecording({
          maxSec: 20,
          onReady: url => { recUrl = url; recording = false; status = "Saved! Tap Play my voice to listen."; draw(); },
          onError: why => { recording = false; status = why === "denied" ? "Microphone blocked. Allow mic access to record." : "Recording not available here."; draw(); },
          onStop: () => { recording = false; }
        });
        draw();
      };

      const playBtn = host.querySelector('[data-fl="play"]');
      if (playBtn) playBtn.onclick = () => {
        if (!recUrl) return;
        if (typeof globalThis.hush === "function") globalThis.hush();
        new Audio(recUrl).play().catch(() => {});
      };
    };

    const finishRead = () => {
      stopAll(); running = false; stopFn = null;
      const secs = t0 ? (Date.now() - t0) / 1000 : 0;
      const sc = readScore(words, view, secs, showWpm);
      status = sc.pct >= 80 ? "Brilliant reading! 🌟" : "Great effort! Tap any yellow word to hear it, then try again.";
      if (typeof globalThis.cheer === "function") globalThis.cheer(host.querySelector(".fl-words"));
      if (onDone) onDone(sc);
      draw();
    };

    draw();
    return cleanup;
  }

  // Mount a single-word or short-phrase Pronunciation Mic Check button inside a card/panel.
  function mountWordCheck(host, { word, vocab = null, relaxed = false, softUnlockAfter = 3, onPass, onMiss }) {
    if (!host) return;
    let listening = false, ready = false, heard = "", msg = "", passed = false, misses = 0;
    const clean = String(word || "").replace(/ → .*/, "");
    const vocabList = Array.isArray(vocab) ? vocab : [];
    const grammar = buildGrammar([clean, ...vocabList]);
    const targetNorms = new Set(clean.split(/\s+/).map(oralNorm).filter(Boolean));
    const avoid = new Set();
    vocabList.forEach(item => {
      String(item || "").replace(/ → .*/, "").split(/\s+/).map(oralNorm).filter(Boolean).forEach(tok => {
        const isTarget = targetNorms.has(tok) || [...targetNorms].some(tw => ORAL_SAME.some(g => g.includes(tok) && g.includes(tw)));
        if (!isTarget) avoid.add(tok);
      });
    });
    const canSoftUnlock = () => softUnlockAfter > 0 && !passed && misses >= softUnlockAfter;
    const btnLabel = () => listening ? (ready ? "🔴 Speak now!" : "⏳ Starting mic…") : passed ? "✓ Said it!" : "🎤 Say it";
    const syncUI = () => {
      if (!host.isConnected) return;
      const btn = host.querySelector('[data-wc="mic"]');
      const skipBtn = host.querySelector('[data-wc="skip"]');
      const hEl = host.querySelector(".wc-heard");
      const mEl = host.querySelector(".wc-msg");
      if (btn) {
        btn.className = `btn sm ${listening ? "mic-on" : passed ? "pri" : "ghost"}`;
        btn.textContent = btnLabel();
      }
      if (skipBtn) skipBtn.hidden = !canSoftUnlock();
      if (hEl) { hEl.textContent = heard ? `“${heard}”` : ""; hEl.hidden = !heard; }
      if (mEl) { mEl.textContent = msg || ""; mEl.hidden = !msg; }
    };
    const checkHit = (t, alts) => {
      const list = alts && alts.length ? alts : (t ? [t] : []);
      return list.some(x => matchPhrase(x, clean, relaxed, true, avoid));
    };
    const draw = () => {
      if (!host.isConnected) return;
      host.innerHTML = `<div class="wc-bar">
        ${hasMicAPI() ? `<button type="button" class="btn sm ${listening ? "mic-on" : passed ? "pri" : "ghost"}" data-wc="mic">${btnLabel()}</button>` : ""}
        ${softUnlockAfter > 0 ? `<button type="button" class="btn sm ghost" data-wc="skip"${canSoftUnlock() ? "" : " hidden"}>Continue anyway →</button>` : ""}
        <span class="wc-heard"${heard ? "" : " hidden"}>${heard ? `“${escHtml(heard)}”` : ""}</span>
        <span class="wc-msg"${msg ? "" : " hidden"}>${escHtml(msg)}</span>
      </div>`;
      const skipBtn = host.querySelector('[data-wc="skip"]');
      if (skipBtn) skipBtn.onclick = () => {
        stopAll(); passed = true; listening = false; ready = false; msg = "Moved on — we'll practise this again!";
        syncUI();
        if (onPass) onPass(clean, { soft: true });
      };
      const btn = host.querySelector('[data-wc="mic"]');
      if (btn) btn.onclick = () => {
        if (listening) { stopAll(); listening = false; ready = false; syncUI(); return; }
        listening = true; ready = false; heard = ""; msg = ""; passed = false;
        syncUI();
        const stop = listen({
          single: true,
          maxAlternatives: 5,
          grammar,
          onStatus: s => {
            if (!listening) return;
            msg = s;
            syncUI();
          },
          onReady: () => {
            if (!listening) return;
            ready = true;
            msg = "";
            syncUI();
          },
          onPartial: t => {
            if (!listening || !t) return;
            heard = t;
            syncUI();
          },
          onFinal: (t, alts) => {
            if (!listening) return;
            const toks = String(t || "").split(/\s+/).map(oralNorm).filter(x => x && !ORAL_FILL.has(x));
            if (!toks.length) return;
            heard = t;
            if (checkHit(t, alts)) {
              passed = true; misses = 0; listening = false; ready = false; msg = "Brilliant! ⭐"; stopAll();
              if (typeof globalThis.cheer === "function") globalThis.cheer(btn);
              syncUI();
              if (onPass) onPass(clean, { soft: false });
            } else {
              misses++;
              if (globalThis.MPSpeech && globalThis.MPSpeech.isLocalReady && globalThis.MPSpeech.isLocalReady()) {
                msg = canSoftUnlock() ? "Still tricky? Try again or tap Continue anyway →" : "Almost! Try saying it again…";
                syncUI();
                if (onMiss) onMiss(clean);
              } else {
                listening = false; ready = false;
                msg = canSoftUnlock() ? "Still tricky? Tap 🔊, try again, or Continue anyway →" : "Almost! Tap 🔊 and try again.";
                stopAll();
                syncUI();
                if (onMiss) onMiss(clean);
              }
            }
          },
          onEnd: why => {
            if (!listening) return;
            listening = false; ready = false;
            if (why === "denied") msg = "Allow mic permission first.";
            else if (why === "nospeech") msg = "Didn't hear you — try again!";
            syncUI();
          }
        });
        if (!stop) { listening = false; ready = false; msg = "Mic not supported here."; syncUI(); }
      };
    };
    draw();
  }

  const escHtml = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  globalThis.CoachSpeech = {
    oralNorm, buildGrammar, oralMatch, matchPhrase, oralHear, oralSkip, readScore,
    hasMicAPI, hasRecorderAPI, listen, stopAll, isActive: () => !!activeStop, startRecording,
    mountFluency, mountWordCheck
  };
})();
