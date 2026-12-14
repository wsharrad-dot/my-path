/* Live Teacher-to-Tablet Lesson Sync ($0 HTTPS push via ntfy.sh — sends only week/sess/step/eyes, zero names/data).
   Exposes window.CoachLive: room management, teacher push, tablet SSE subscriber, and Live Lesson renderer. */
(function () {
  const ROOM_KEY = "ec-live-room";
  const LIVE_ON_KEY = "ec-live-on";
  const LOCK_KEY = "ec-kid-lock";

  function randRoom() {
    const chars = "abcdefghjkmnpqrstuvwxyz23456789";
    let out = "ec-";
    for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function getRoom() {
    try { return localStorage.getItem(ROOM_KEY) || ""; } catch (e) { return ""; }
  }
  function setRoom(r) {
    try {
      if (r) localStorage.setItem(ROOM_KEY, r);
      else localStorage.removeItem(ROOM_KEY);
    } catch (e) {}
  }
  function ensureRoom() {
    let r = getRoom();
    if (!r) { r = randRoom(); setRoom(r); }
    return r;
  }
  function isLiveOn() {
    try { return localStorage.getItem(LIVE_ON_KEY) === "1"; } catch (e) { return false; }
  }
  function setLiveOn(on) {
    try { localStorage.setItem(LIVE_ON_KEY, on ? "1" : "0"); } catch (e) {}
  }
  function getKidLock() {
    try { return localStorage.getItem(LOCK_KEY) || ""; } catch (e) { return ""; }
  }
  function setKidLock(id) {
    try {
      if (id) localStorage.setItem(LOCK_KEY, id);
      else localStorage.removeItem(LOCK_KEY);
    } catch (e) {}
  }

  function tabletUrl(kidId) {
    const base = location.origin + location.pathname;
    return `${base}#kid-${kidId}&room=${encodeURIComponent(ensureRoom())}`;
  }

  // Teacher pushes ONLY non-personal lesson coordinates: { w, s, i, eyes, ts }
  let lastPushKey = "";
  async function pushState(state, force) {
    if (!isLiveOn() && !force) return false;
    const room = ensureRoom();
    const payload = {
      w: state.w,
      s: state.s,
      i: state.i,
      eyes: !!state.eyes,
      ts: Date.now()
    };
    const key = `${payload.w}|${payload.s}|${payload.i}|${payload.eyes}`;
    if (!force && key === lastPushKey) return true;
    lastPushKey = key;
    try {
      const res = await fetch(`https://ntfy.sh/${encodeURIComponent(room)}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  // Tablet subscribes to live room via SSE + initial poll for wake-from-sleep resilience
  let es = null, subRoom = "", subCb = null, visHandler = null, lastTs = 0;

  function handleMsg(raw) {
    try {
      const env = JSON.parse(raw);
      if (env.event && env.event !== "message") return;
      const body = typeof env.message === "string" ? JSON.parse(env.message) : env;
      if (!body || typeof body.w !== "number") return;
      if (body.ts && body.ts < lastTs) return;
      lastTs = body.ts || Date.now();
      if (subCb) subCb(body);
    } catch (e) {}
  }

  function pollLatest(room) {
    fetch(`https://ntfy.sh/${encodeURIComponent(room)}/json?poll=1&since=4h`)
      .then(r => r.text())
      .then(txt => {
        const lines = txt.trim().split("\n").filter(Boolean);
        if (lines.length) handleMsg(lines[lines.length - 1]);
      })
      .catch(() => {});
  }

  function subscribe(room, cb) {
    unsubscribe();
    if (!room) return;
    subRoom = room;
    subCb = cb;
    pollLatest(room);
    try {
      es = new EventSource(`https://ntfy.sh/${encodeURIComponent(room)}/sse?since=4h`);
      es.onmessage = ev => handleMsg(ev.data);
    } catch (e) {}
    visHandler = () => { if (!document.hidden && subRoom) pollLatest(subRoom); };
    document.addEventListener("visibilitychange", visHandler);
  }

  function unsubscribe() {
    if (es) { try { es.close(); } catch (e) {} es = null; }
    if (visHandler) { document.removeEventListener("visibilitychange", visHandler); visHandler = null; }
    subRoom = "";
    subCb = null;
  }

  // Whole-class steps show "Eyes on Teacher"; practice/mission steps show each child's tiered exercise
  const PRACTICE_TYPES = new Set(["rep", "split", "speak", "write"]);
  const isPracticeStep = type => PRACTICE_TYPES.has(type);

  // Render the tablet's Live Lesson screen for a specific child level (0=Age 6, 1=Age 8, 2=Age 10)
  function renderLiveBody(liveState, kidId, lvl) {
    const room = getRoom();
    if (!room) {
      return `<div class="live-eyes">
        <div class="live-icon">📡</div>
        <h3>No class link paired yet</h3>
        <p class="say">Ask your teacher to open your tablet link from their <b>📡 Tablets</b> button.</p>
      </div>`;
    }
    if (!liveState) {
      return `<div class="live-eyes">
        <div class="live-icon">👀</div>
        <h3>Waiting for Teacher…</h3>
        <p class="say">Eyes on Teacher! Your lesson will appear here automatically as soon as class starts.</p>
        <p class="lbl">Connected to class room · ${esc(KIDS[lvl].nm)}</p>
      </div>`;
    }

    const w = wk(liveState.w);
    const steps = stepsFor(w, liveState.s || "M");
    const idx = Math.max(0, Math.min(liveState.i || 0, steps.length - 1));
    const [type, title, , arg] = steps[idx];
    const k = KIDS[lvl] || KIDS[0];

    // 1. Eyes on Teacher mode (manual override OR whole-class step)
    if (liveState.eyes || !isPracticeStep(type)) {
      let visual = "";
      if (type === "words") {
        const core = w.words.slice(0, lvl === 0 ? 6 : 8);
        visual = `<div class="wgrid live-ro">${core.map((x, j) => `<div class="wcard"><span class="pic" style="${picStyle(w.n, j)}"></span><b>${esc(x[0])}</b></div>`).join("")}</div>`;
      } else if (type === "clip") {
        visual = `<div class="live-card"><b>🎧 Listening together</b><p>${esc(w.clip || w.theme)}</p></div>`;
      } else if (type === "brk") {
        visual = `<div class="live-card"><b>🤸 Brain Break!</b><p>Stand up and follow Teacher!</p></div>`;
      } else if (type === "cards") {
        visual = `<div class="live-card"><b>🔁 Warm-up Review</b><p>Watch Teacher and answer together!</p></div>`;
      } else if (type === "hear") {
        visual = `<div class="live-card"><b>👂 Listening Game</b><p>Listen carefully to Teacher's word!</p></div>`;
      } else if (type === "exit") {
        visual = `<div class="live-card"><b>🏁 Exit Ticket</b><p>Great class! Listen to Teacher for today's home mission.</p></div>`;
      } else {
        visual = `<div class="live-card"><b>${esc(title)}</b><p>Week ${w.n} · ${esc(w.theme)}</p></div>`;
      }
      return `<div class="live-eyes">
        <div class="live-pill">👀 Eyes on Teacher</div>
        <h3 style="margin:6px 0">${esc(title)}</h3>
        <p class="lbl">Week ${w.n} · ${esc(w.theme)}</p>
        ${visual}
      </div>`;
    }

    // 2. Practice / Split / Mission step — customized to THIS child's tier!
    const badge = `<div class="live-pill practice" style="border-color:${k.c}">✏️ Your turn · ${esc(k.nm)} (${esc(k.tier)})</div>`;

    if (type === "rep") {
      return `${badge}
        <h3>📖 Read Aloud</h3>
        <p class="say">${lvl === 0 ? "Tap 🔊 Hear it first, then tap 🎤 Read aloud!" : "Read aloud smoothly. Words light up green as you read!"}</p>
        <div id="liveFluency"></div>`;
    }

    if (type === "split") {
      if (lvl === 0) {
        if (arg === "W") {
          const syllWords = w.words.slice(0, 6);
          return `${badge}
            <h3>👏 Clap the Syllables</h3>
            <p class="say">Tap a word to hear it, then clap the parts with your hands!</p>
            <div class="wgrid">${syllWords.map((x, j) => `<button class="wcard" data-say="${esc(x[0])}"><span class="pic" style="${picStyle(w.n, j)}"></span><b>🔊 ${esc(x[0])}</b></button>`).join("")}</div>`;
        }
        return `${badge}
          <h3>🔤 Sound it out: ${esc(w.sound[0])}</h3>
          <p class="say">${esc(w.sound[1])} Tap each block to hear the sound, then blend!</p>
          <div id="liveBlocks"></div>`;
      }
      if (arg === "M") {
        return `${badge}
          <h3>🧩 ${esc(w.gram)}</h3>
          <div class="live-card"><p><b>Rule:</b> ${esc(w.rule)}</p><p><b>Trick:</b> ${esc(w.trick)}</p></div>
          <p class="say">Tap each sentence to check your answer:</p>
          <div class="reveal">${(w.gap || []).map(([q, c]) => `<button data-live-rev="${esc(q.replace("___", c))}">${esc(q)}</button>`).join("")}</div>
          ${lvl === 2 && w.t3 ? `<p class="say" style="margin-top:10px">Challenge words:</p><div class="chips">${w.t3.map(t => `<button class="chip t3" data-say="${esc(t)}">🔊 ${esc(t)}</button>`).join("")}</div>` : ""}`;
      }
      return `${badge}
        <h3>🔧 Fix the Sentence</h3>
        <p class="say">Each sentence has a mistake. Say the right sentence, then tap to check!</p>
        <div class="reveal">${(w.fix || []).map(([a, b]) => `<button data-live-rev="${esc(b)}"><s>${esc(a)}</s></button>`).join("")}</div>
        ${lvl === 2 && w.t3 ? `<p class="say" style="margin-top:10px">Challenge words:</p><div class="chips">${w.t3.map(t => `<button class="chip t3" data-say="${esc(t)}">🔊 ${esc(t)}</button>`).join("")}</div>` : ""}`;
    }

    if (type === "speak") {
      const role = ROLES[(lvl + w.n + (liveState.s === "W" ? 1 : 0)) % ROLES.length];
      return `${badge}
        <h3>🗣 Speaking Mission</h3>
        <div class="live-card">
          <p class="big" style="margin:0 0 8px">${esc(w.speak[lvl])}</p>
          <p class="lbl" style="margin:0">Your role: <b>${esc(role[0])}</b> (${esc(role[1])})</p>
          <p class="say" style="margin:6px 0 0">Starter: <b>“${esc(role[2][lvl])}”</b></p>
        </div>
        <div class="row" style="margin-top:10px">
          ${lvl > 0 && w.model ? `<button class="btn ghost" data-say="${esc(w.model)}">🔊 Hear an example</button>` : ""}
          <button class="btn pri" id="liveRecBtn">⏺ Record my answer</button>
          <button class="btn ghost" id="livePlayBtn" hidden>▶ Play my voice</button>
        </div>
        <p class="lbl" id="liveRecMsg" role="status"></p>`;
    }

    if (type === "write") {
      return `${badge}
        <h3>✏️ Writing Mission</h3>
        <div class="live-card">
          <p class="big" style="margin:0 0 8px">${esc(w.write[lvl])}</p>
          <div class="row">
            <button class="btn ghost sm" data-say="${esc(w.write[lvl])}">🔊 Hear instructions</button>
            ${lvl > 0 && w.model ? `<button class="btn ghost sm" id="liveShowMod">Show model</button>` : ""}
          </div>
          ${lvl > 0 && w.model ? `<p class="say" id="liveModTxt" hidden style="margin-top:8px">${esc(w.model)}</p>` : ""}
        </div>
        <h4 style="margin:14px 0 6px">✍️ Practice writing this week's words:</h4>
        <div id="liveVocabWrite"></div>`;
    }

    return `${badge}<p class="say">${esc(title)}</p>`;
  }

  function bindLiveBody(host, liveState, kidId, lvl, cleanups) {
    if (!host || !liveState) return;
    const w = wk(liveState.w);
    const steps = stepsFor(w, liveState.s || "M");
    const idx = Math.max(0, Math.min(liveState.i || 0, steps.length - 1));
    const [type] = steps[idx];
    if (liveState.eyes || !isPracticeStep(type)) return;

    // Reveal buttons (gap / fix)
    host.querySelectorAll("[data-live-rev]").forEach(b => b.onclick = () => {
      if (b.classList.contains("open")) return;
      b.classList.add("open");
      b.insertAdjacentHTML("beforeend", `<em>${esc(b.dataset.liveRev)}</em>`);
      if (typeof speak === "function") speak(b.dataset.liveRev);
      if (typeof cheer === "function") cheer(b);
    });

    // Fluency read-aloud
    const fl = host.querySelector("#liveFluency");
    if (fl && window.CoachSpeech) {
      const txt = (w.read && w.read[lvl]) || w.model;
      const stop = CoachSpeech.mountFluency(fl, { text: txt, relaxed: lvl === 0, showWpm: lvl > 0, kidId });
      if (stop) cleanups.push(stop);
    }

    // 3D Phonics blocks for Age 6
    const blk = host.querySelector("#liveBlocks");
    if (blk && window.mountBlocks3D && typeof blendForWeek === "function") {
      const bInst = mountBlocks3D(blk, blendForWeek(w.n), { speak: t => speak(t), sound: typeof playSound === "function" ? playSound : null });
      if (bInst && typeof bInst.destroy === "function") cleanups.push(() => bInst.destroy());
    }

    // Speaking recorder
    const recBtn = host.querySelector("#liveRecBtn"), playBtn = host.querySelector("#livePlayBtn"), recMsg = host.querySelector("#liveRecMsg");
    if (recBtn && window.CoachSpeech) {
      let recStop = null, recUrl = null;
      cleanups.push(() => { if (recStop) recStop(); if (recUrl) URL.revokeObjectURL(recUrl); });
      recBtn.onclick = () => {
        if (recStop) { recStop(); recStop = null; recBtn.textContent = "⏺ Record my answer"; recBtn.classList.remove("mic-on"); return; }
        if (recUrl) { URL.revokeObjectURL(recUrl); recUrl = null; playBtn.hidden = true; }
        recBtn.textContent = "⏹ Stop recording"; recBtn.classList.add("mic-on");
        recMsg.textContent = "Recording… speak clearly!";
        recStop = CoachSpeech.startRecording({
          maxSec: 30,
          onReady: url => { recUrl = url; recStop = null; recBtn.textContent = "⏺ Record again"; recBtn.classList.remove("mic-on"); playBtn.hidden = false; recMsg.textContent = "Saved! Tap Play my voice to listen."; },
          onError: why => { recStop = null; recBtn.textContent = "⏺ Record my answer"; recBtn.classList.remove("mic-on"); recMsg.textContent = why === "denied" ? "Allow microphone permission to record." : "Recording not available here."; },
          onStop: () => { recStop = null; recBtn.textContent = "⏺ Record my answer"; recBtn.classList.remove("mic-on"); }
        });
      };
      if (playBtn) playBtn.onclick = () => { if (recUrl) { if (typeof hush === "function") hush(); new Audio(recUrl).play().catch(() => {}); } };
    }

    // Writing model toggle + inline vocab writing board
    const sm = host.querySelector("#liveShowMod"), mt = host.querySelector("#liveModTxt");
    if (sm && mt) sm.onclick = () => { mt.hidden = !mt.hidden; sm.textContent = mt.hidden ? "Show model" : "Hide model"; };
    const vw = host.querySelector("#liveVocabWrite");
    if (vw && window.mountVocabWrite) window.mountVocabWrite(vw, w);
  }

  // Teacher modal: show the 3 locked tablet URLs + Live ON/OFF toggle
  function openTeacherModal(onChange) {
    let old = document.getElementById("live-modal");
    if (old) old.remove();
    const room = ensureRoom();
    const on = isLiveOn();
    const d = document.createElement("div");
    d.id = "live-modal";
    d.className = "ttscheck";
    d.setAttribute("role", "dialog");
    d.innerHTML = `<h2>📡 Live Tablet Sync</h2>
      <p class="say" style="margin:4px 0 10px">Open each child's link on their tablet once and add it to their Home Screen. Only the week &amp; step number is sent (no names or scores).</p>
      <div class="row" style="margin-bottom:12px">
        <button type="button" class="btn ${on ? "pri" : "ghost"}" id="lm-toggle">${on ? "🟢 Live Sync: ON" : "⚪ Live Sync: OFF — Tap to start"}</button>
        <button type="button" class="btn ghost sm" id="lm-new">New room code</button>
      </div>
      <div class="lm-links">
        ${KIDS.map(k => {
          const u = tabletUrl(k.id);
          return `<div class="lm-row"><span class="lm-tag" style="border-color:${k.c}">${esc(k.nm)} (${esc(k.tier)})</span>
            <input type="text" readonly value="${esc(u)}" class="lm-in" aria-label="${esc(k.nm)} link">
            <button type="button" class="btn sm ghost" data-cp="${esc(u)}">Copy</button></div>`;
        }).join("")}
      </div>
      <p class="lbl" id="lm-msg" style="margin:8px 0 0">Room: <b>${esc(room)}</b></p>
      <div class="row" style="margin-top:12px;justify-content:flex-end">
        <button type="button" class="btn pri sm" id="lm-close">Done</button>
      </div>`;
    document.body.appendChild(d);
    d.querySelector("#lm-toggle").onclick = () => {
      const next = !isLiveOn();
      setLiveOn(next);
      if (next && onChange) onChange(true);
      else if (onChange) onChange(false);
      openTeacherModal(onChange);
    };
    d.querySelector("#lm-new").onclick = () => {
      setRoom(randRoom());
      if (isLiveOn() && onChange) onChange(true);
      openTeacherModal(onChange);
    };
    d.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => {
      navigator.clipboard.writeText(b.dataset.cp).then(() => {
        b.textContent = "Copied ✓";
        setTimeout(() => b.textContent = "Copy", 1500);
      }).catch(() => {
        const inp = b.previousElementSibling;
        if (inp) { inp.select(); document.execCommand("copy"); b.textContent = "Copied ✓"; }
      });
    });
    d.querySelector("#lm-close").onclick = () => d.remove();
  }

  globalThis.CoachLive = {
    getRoom, setRoom, ensureRoom, isLiveOn, setLiveOn,
    getKidLock, setKidLock, tabletUrl,
    pushState, subscribe, unsubscribe,
    isPracticeStep, renderLiveBody, bindLiveBody, openTeacherModal
  };
})();
