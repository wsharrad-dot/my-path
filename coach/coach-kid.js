/* Kid Tablet Hub & Practice view for GitHub Pages (zero login, zero child names).
   Landing screen: Live Lesson (teacher-synced), Homework (weekly mission), Practice (drills), Skill Enhancement (Skills).
   Supports locked per-child tablet links (#kid-k6&room=..., #kid-k8&room=..., #kid-k10&room=...). */
(function () {
  const KSTORE = "ec-gh-kid-v1";
  let kMode = "hub"; // "hub" | "live" | "homework" | "practice" | "skills"
  let kStep = 0, kKey = "", rv = {}, rvOpen = {}, activeWord = 0, pracTab = "write", cleanups = [];
  let liveState = null, liveSubbed = false;

  const loadKidState = () => {
    try { return JSON.parse(localStorage.getItem(KSTORE) || "{}"); } catch (e) { return {}; }
  };
  const saveKidState = st => {
    try { localStorage.setItem(KSTORE, JSON.stringify(st)); } catch (e) {}
  };

  function getKid() {
    const lock = window.CoachLive && CoachLive.getKidLock();
    if (lock) {
      if (S.kidModeId !== lock) { S.kidModeId = lock; S.sk = Object.assign({ tab: 0 }, S.sk, { kid: lock }); }
      return lock;
    }
    return S.kidModeId || null;
  }
  function setKid(id) {
    S.kidModeId = id;
    if (id) { S.sk = Object.assign({ tab: 0 }, S.sk, { kid: id, mod: "" }); }
    save();
  }
  function isLocked() {
    return !!(window.CoachLive && CoachLive.getKidLock());
  }

  function kidLevelIdx(kidId) {
    return Math.max(0, KIDS.findIndex(k => k.id === kidId));
  }

  function addTricky(kidId, word) {
    const clean = String(word || "").toLowerCase().replace(/[^a-z'-]/g, "");
    if (!clean || clean.length < 2) return;
    const st = loadKidState();
    st.tricky = st.tricky || {};
    const list = st.tricky[kidId] || [];
    if (!list.includes(clean)) {
      list.unshift(clean);
      st.tricky[kidId] = list.slice(0, 12);
      saveKidState(st);
    }
  }

  function removeTricky(kidId, word) {
    const clean = String(word || "").toLowerCase().replace(/[^a-z'-]/g, "");
    const st = loadKidState();
    if (st.tricky && st.tricky[kidId]) {
      st.tricky[kidId] = st.tricky[kidId].filter(w => w !== clean);
      saveKidState(st);
    }
  }

  function getTricky(kidId) {
    const st = loadKidState();
    return (st.tricky && st.tricky[kidId]) || [];
  }

  function markDone(kidId, weekN, taskId) {
    const st = loadKidState();
    st.done = st.done || {};
    st.done[kidId] = st.done[kidId] || {};
    const key = weekN + "." + taskId;
    if (!st.done[kidId][key]) {
      st.done[kidId][key] = 1;
      saveKidState(st);
      put({ stars: { [kidId]: (S.stars[kidId] || 0) + 1 } });
      return true;
    }
    return false;
  }

  function isTaskDone(kidId, weekN, taskId) {
    const st = loadKidState();
    return !!(st.done && st.done[kidId] && st.done[kidId][weekN + "." + taskId]);
  }

  function getSaidWords(kidId, weekN) {
    const st = loadKidState();
    return (st.said && st.said[kidId] && st.said[kidId][weekN]) || {};
  }

  function markWordSaid(kidId, weekN, word) {
    const st = loadKidState();
    st.said = st.said || {};
    st.said[kidId] = st.said[kidId] || {};
    st.said[kidId][weekN] = st.said[kidId][weekN] || {};
    st.said[kidId][weekN][word] = 1;
    saveKidState(st);
  }

  function ensureLiveSub() {
    if (!window.CoachLive) return;
    const room = CoachLive.getRoom();
    if (!room || liveSubbed) return;
    liveSubbed = true;
    CoachLive.subscribe(room, st => {
      liveState = st;
      if (S.view === "kid" && (kMode === "live" || kMode === "hub")) render();
    });
  }

  function runCleanups() {
    while (cleanups.length) { try { cleanups.pop()(); } catch (e) {} }
    if (window.CoachSpeech) CoachSpeech.stopAll();
  }

  window.kidCleanup = runCleanups;
  window.kidAddTricky = addTricky;
  window.kidLevel = kid => kidLevelIdx(kid);
  window.kidSetMode = m => { kMode = m || "hub"; };
  window.kidMods = kid => {
    const LEVEL_MODS = [
      ["phon", "short", "vocab", "listen", "speak"],
      ["long", "read", "write", "gram", "listen", "vocab"],
      ["read", "write", "gram", "speak", "vocab"]
    ];
    return LEVEL_MODS[kidLevelIdx(kid)];
  };

  function topBarHtml(k, w, kidId, showWeekSel) {
    const locked = isLocked();
    const opts = W.map(x => `<option value="${x.n}" ${x.n === w.n ? "selected" : ""}>Week ${x.n} · ${esc(x.theme)}</option>`).join("");
    return `<div class="panel kidhi">
      <div class="row" style="justify-content:space-between">
        <div class="row">
          ${kMode !== "hub" ? `<button class="btn ghost sm" id="kidHomeBtn">← Home</button>` : ""}
          <h2 style="margin:0">${k.nm}</h2>
          <span class="kstars">⭐ ${S.stars[kidId] || 0}</span>
        </div>
        <div class="row">
          ${showWeekSel ? `<select id="kidWeekSel" class="kid-wsel" aria-label="Choose week">${opts}</select>` : ""}
          ${locked ? "" : `<button class="btn ghost sm" id="switchKid">Switch kid</button><button class="btn ghost sm" id="exitKidMode">Teacher</button>`}
        </div>
      </div>
      <p class="lbl" style="margin:4px 0 0">Week ${w.n} · ${esc(w.theme)}</p>
    </div>`;
  }

  window.kidView = function () {
    runCleanups();
    const kidId = getKid();
    if (!kidId) {
      return `<div class="wrap"><div class="panel kid-pick-panel">
        <div class="row" style="justify-content:space-between">
          <h2>Hello! Who is practicing? 👋</h2>
          <button class="btn ghost sm" id="exitKidMode">← Teacher view</button>
        </div>
        <p class="say">Tap your color to start reading and speaking!</p>
        <div class="kidpick">${KIDS.map(k => `<button style="--kc:${k.c}" data-pick-kid="${k.id}"><span>${k.nm}</span><small>${k.tier}</small></button>`).join("")}</div>
      </div></div>`;
    }

    ensureLiveSub();
    const k = KIDS.find(x => x.id === kidId) || KIDS[0];
    const lvl = kidLevelIdx(kidId);
    const w = wk(S.week);
    if (kKey !== kidId + "|" + w.n) {
      kKey = kidId + "|" + w.n;
      kStep = 0; rv = {}; rvOpen = {}; activeWord = 0;
    }

    // 1. LANDING SCREEN (Hub)
    if (kMode === "hub") {
      const hasRoom = !!(window.CoachLive && CoachLive.getRoom());
      const liveHint = liveState
        ? (liveState.eyes ? "👀 Eyes on Teacher — Week " + liveState.w : "🟢 Class is live · Week " + liveState.w)
        : (hasRoom ? "Connected · tap to follow Teacher" : "Follow Teacher's live lesson");
      const hwTasks = ["words", "read", "sound", "speak"];
      const hwDone = hwTasks.filter(t => isTaskDone(kidId, w.n, t)).length;
      const trickyCnt = getTricky(kidId).length;

      return `<div class="wrap" style="--kc:${k.c}">
        ${topBarHtml(k, w, kidId, true)}
        <div class="khub">
          <button class="khub-card khub-live" data-kmode="live">
            <span class="khub-ico">📡</span>
            <b>Live Lesson</b>
            <span class="khub-sub">${esc(liveHint)}</span>
          </button>
          <button class="khub-card khub-hw" data-kmode="homework">
            <span class="khub-ico">🏠</span>
            <b>Homework</b>
            <span class="khub-sub">This week's mission (${hwDone}/${hwTasks.length} done)</span>
          </button>
          <button class="khub-card khub-prac" data-kmode="practice">
            <span class="khub-ico">🎯</span>
            <b>Practice</b>
            <span class="khub-sub">Write words, read aloud${trickyCnt ? ` · ${trickyCnt} tricky` : ""}</span>
          </button>
          <button class="khub-card khub-sk" data-kmode="skills">
            <span class="khub-ico">🚀</span>
            <b>Skill Enhancement</b>
            <span class="khub-sub">Phonics, reading, writing &amp; grammar</span>
          </button>
        </div>
      </div>`;
    }

    // 2. LIVE LESSON (Teacher-synced)
    if (kMode === "live") {
      return `<div class="wrap" style="--kc:${k.c}">
        ${topBarHtml(k, liveState ? wk(liveState.w) : w, kidId, false)}
        <section class="ktask" id="kidLiveHost">
          ${window.CoachLive ? CoachLive.renderLiveBody(liveState, kidId, lvl) : `<p class="say">Live sync did not load.</p>`}
        </section>
      </div>`;
    }

    // 3. SKILL ENHANCEMENT (Skills module inside child's locked view)
    if (kMode === "skills") {
      S.sk = Object.assign({ tab: 0 }, S.sk, { kid: kidId });
      return `<div class="wrap" style="--kc:${k.c}">
        ${topBarHtml(k, w, kidId, true)}
        <div id="kidSkillsWrap">${window.skillsView ? skillsView() : `<p class="say">Skills did not load.</p>`}</div>
      </div>`;
    }

    // 4. PRACTICE (Extra self-paced drills)
    if (kMode === "practice") {
      const tricky = getTricky(kidId);
      return `<div class="wrap" style="--kc:${k.c}">
        ${topBarHtml(k, w, kidId, true)}
        <section class="ktask">
          <div class="row" style="gap:8px;margin-bottom:12px">
            <button class="btn sm ${pracTab === "write" ? "pri" : "ghost"}" data-ptab="write">✍️ Write words</button>
            <button class="btn sm ${pracTab === "read" ? "pri" : "ghost"}" data-ptab="read">📖 Read aloud</button>
            <button class="btn sm ${pracTab === "tricky" ? "pri" : "ghost"}" data-ptab="tricky">🔁 Tricky words (${tricky.length})</button>
          </div>
          ${pracTab === "write" ? `<div id="kidPracWrite"></div>` : ""}
          ${pracTab === "read" ? `<p class="say">${lvl === 0 ? "Tap 🔊 Hear it first, then tap 🎤 Read aloud!" : "Read aloud smoothly. Words turn green as you read!"}</p><div id="kidFluency"></div>` : ""}
          ${pracTab === "tricky" ? (tricky.length
            ? `<p class="say">Say each word cleanly into the mic to clear it from your list!</p><div class="chips">${tricky.map(tw => `<button class="chip" data-say="${esc(tw)}" data-tricky="${esc(tw)}">🔊 ${esc(tw)}</button>`).join("")}</div><div id="kidTrickyMic" data-word="${esc(tricky[0])}"></div>`
            : `<p class="say">No tricky words right now — awesome work! ⭐</p>`) : ""}
        </section>
      </div>`;
    }

    // 5. HOMEWORK (Weekly mission deck)
    const coreLimit = lvl === 0 ? 6 : 8;
    const myWords = w.words.slice(0, coreLimit).map((x, j) => [x, j]);
    const bonusWords = w.words.slice(coreLimit).map((x, j) => [x, j + coreLimit]);
    const hasMic = !!(window.CoachSpeech && CoachSpeech.hasMicAPI && CoachSpeech.hasMicAPI());
    const saidMap = getSaidWords(kidId, w.n);
    const firstUnpassed = myWords.findIndex(([x]) => !saidMap[x[0]]);
    const unlockedMax = !hasMic || firstUnpassed < 0 ? myWords.length - 1 : firstUnpassed;
    const wordsAllSaid = !hasMic || firstUnpassed < 0;
    const saidCnt = myWords.filter(([x]) => !!saidMap[x[0]]).length;
    if (activeWord > unlockedMax) activeWord = unlockedMax;
    const curW = myWords[Math.min(activeWord, myWords.length - 1)] || myWords[0];
    const ex = String(w.sound[2] || "").split(/[,/]/).map(s => s.trim()).filter(Boolean);
    const tricky = getTricky(kidId);

    const revealOne = (id, items) => {
      const r = rv[id] || 0;
      if (r >= items.length) {
        return `<p class="say">All done! ⭐</p><div class="reveal">${items.map(([h, a]) => `<button class="open" tabindex="-1">${h}<em>${esc(a)}</em></button>`).join("")}</div>`;
      }
      return `<p class="lbl">${r + 1} of ${items.length}</p><div class="reveal"><button data-rv="${id}" data-right="${esc(items[r][1])}"${rvOpen[id] === r ? ` class="open">${items[r][0]}<em>${esc(items[r][1])}</em>` : `>${items[r][0]}`}</button></div>`;
    };

    const doneBadge = id => isTaskDone(kidId, w.n, id)
      ? `<span class="badge-ok">Done ✓</span>`
      : `<button class="btn ghost sm" data-kdone="${id}">I did it</button>`;

    const cards = [
      ["words", "🖼 My words", `
        <p class="say">${hasMic ? (wordsAllSaid ? `All ${myWords.length} words pronounced! ⭐ Tap <b>Next →</b> to continue.` : `Say each word right into the mic to unlock the next one! (${saidCnt}/${myWords.length} done)`) : "Tap a picture to hear it, then tap <b>🎤 Say it</b>!"}</p>
        <div class="word-focus">
          <button class="wcard active-focus" data-say="${esc(curW[0][0])}">
            <span class="pic" style="${picStyle(w.n, curW[1])}"></span>
            <b>🔊 ${esc(curW[0][0])}</b>
          </button>
          <div id="kidWordMic" data-word="${esc(curW[0][0])}"></div>
        </div>
        <div class="wgrid">${myWords.map(([x, j], idx) => {
          const ok = !!saidMap[x[0]], locked = hasMic && idx > unlockedMax;
          return `<button class="wcard${idx === activeWord ? " sel" : ""}${ok ? " said-ok" : ""}" data-widx="${idx}" data-say="${esc(x[0])}" ${locked ? "disabled style=\"opacity:.48;cursor:not-allowed\"" : ""}><span class="pic" style="${picStyle(w.n, j)}"></span><b>${ok ? "✓ " : locked ? "🔒 " : ""}${esc(x[0])}</b></button>`;
        }).join("")}</div>
        ${bonusWords.length ? `<details class="notes"><summary>Bonus words (${bonusWords.length} more)</summary><div class="chips" style="margin-top:8px">${bonusWords.map(([x]) => `<button class="chip" data-say="${esc(x[0])}">${esc(x[0])}</button>`).join("")}</div></details>` : ""}
        ${lvl === 2 && w.t3 ? `<p class="say">Challenge words:</p><div class="chips">${w.t3.map(t => `<button class="chip t3" data-say="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
      `],
      ["writew", "✍️ Write words", `<div id="kidHwWrite"></div>`],
      ["read", "📖 Read aloud", `
        <p class="say">${lvl === 0 ? "Tap 🔊 Hear it first, then tap 🎤 Read aloud or ⏺ Record voice!" : "Read aloud smoothly. Words turn green as you read! Tap any word to hear it."}</p>
        <div id="kidFluency"></div>
      `],
      ["sound", "🔤 Sound: " + esc(w.sound[0]), `
        <p class="say">${esc(w.sound[1])}</p>
        <div class="chips">${ex.map(t => `<button class="chip" data-say="${esc(t)}" data-sndpick="${esc(t)}">🔊 ${esc(t)}</button>`).join("")}</div>
        <div id="kidSoundMic" data-word="${esc(ex[0] || "")}"></div>
      `],
      lvl === 1 && w.gap && w.gap.length ? ["gap", "🧩 Fill the gap", `
        <p class="say">Say the missing word, then tap to check.</p>
        ${revealOne("gap", w.gap.map(([q, c]) => [esc(q), q.replace("___", c)]))}
      `] : null,
      lvl === 2 && w.fix && w.fix.length ? ["fix", "🔧 Fix the sentence", `
        <p class="say">Each sentence has a mistake. Say it the right way, then tap to check.</p>
        ${revealOne("fix", w.fix.map(([a, b]) => [`<s>${esc(a)}</s>`, b]))}
      `] : null,
      ["speak", "🗣 Talk & record", `
        <p class="big">${esc(w.speak[lvl])}</p>
        <div class="row">
          ${lvl > 0 && w.model ? `<button class="btn ghost" data-say="${esc(w.model)}">🔊 Hear an example</button>` : ""}
          <button class="btn pri" id="kidRecBtn">⏺ Record my answer</button>
          <button class="btn ghost" id="kidPlayBtn" hidden>▶ Play my voice</button>
        </div>
        <p class="lbl" id="kidRecMsg" role="status"></p>
      `],
      tricky.length ? ["tricky", "🔁 My tricky words", `
        <p class="say">Say each word cleanly into the mic to clear it from your list!</p>
        <div class="chips">${tricky.map(tw => `<button class="chip" data-say="${esc(tw)}" data-tricky="${esc(tw)}">🔊 ${esc(tw)}</button>`).join("")}</div>
        <div id="kidTrickyMic" data-word="${esc(tricky[0])}"></div>
      `] : null
    ].filter(Boolean);

    kStep = Math.max(0, Math.min(kStep, cards.length - 1));
    const [cid, ctitle, cbody] = cards[kStep];
    const last = kStep === cards.length - 1;
    const wordsLocked = cid === "words" && !wordsAllSaid;
    const dot = ([id, t], j) => {
      const ok = isTaskDone(kidId, w.n, id);
      const dis = wordsLocked && j > kStep;
      return `<button class="kdot${ok ? " ok" : ""}" data-kgo="${j}" ${dis ? "disabled" : ""} aria-current="${j === kStep ? "step" : "false"}" aria-label="${j + 1}: ${esc(t)}">${ok ? "✓" : j + 1}</button>`;
    };

    return `<div class="wrap" style="--kc:${k.c}">
      ${topBarHtml(k, w, kidId, true)}
      <section class="ktask">
        <div class="row" style="justify-content:space-between">
          <h3>${ctitle}</h3>
          ${cid === "tricky" ? "" : wordsLocked ? `<span class="lbl">🎤 ${saidCnt}/${myWords.length}</span>` : doneBadge(cid)}
        </div>
        ${cbody}
      </section>
      <div class="row knav">
        <button class="btn ghost" data-kgo="${kStep - 1}" ${kStep ? "" : "disabled"}>← Back</button>
        <div class="kdots">${cards.map(dot).join("")}</div>
        <button class="btn pri" data-kgo="${kStep + 1}" ${last || wordsLocked ? "disabled" : ""}>${wordsLocked ? "🔒 Say all words" : "Next →"}</button>
      </div>
    </div>`;
  };

  window.bindKid = function (v) {
    const exitBtn = $("#exitKidMode", v);
    if (exitBtn) exitBtn.onclick = () => {
      runCleanups();
      S.view = "week";
      if (location.hash.startsWith("#kid")) history.replaceState(null, "", location.pathname + location.search);
      save(); render();
    };
    const swBtn = $("#switchKid", v);
    if (swBtn) swBtn.onclick = () => { runCleanups(); kMode = "hub"; setKid(null); render(); };

    const homeBtn = $("#kidHomeBtn", v);
    if (homeBtn) homeBtn.onclick = () => { runCleanups(); kMode = "hub"; render(); scrollTo({ top: 0 }); };

    v.querySelectorAll("[data-pick-kid]").forEach(b => b.onclick = () => {
      kMode = "hub";
      setKid(b.dataset.pickKid);
      cheer(b);
      speak("Hello! Let's practice English!");
      render();
    });

    v.querySelectorAll("[data-kmode]").forEach(b => b.onclick = () => {
      runCleanups();
      kMode = b.dataset.kmode;
      if (kMode === "skills") S.sk = Object.assign({ tab: 0 }, S.sk, { kid: getKid(), mod: "" });
      render();
      scrollTo({ top: 0 });
    });

    v.querySelectorAll("[data-ptab]").forEach(b => b.onclick = () => {
      runCleanups();
      pracTab = b.dataset.ptab;
      render();
    });

    const wsel = $("#kidWeekSel", v);
    if (wsel) wsel.onchange = e => { runCleanups(); S.week = +e.target.value; kStep = 0; save(); render(); };

    const kgo = j => { runCleanups(); kStep = j; render(); scrollTo({ top: 0 }); };
    v.querySelectorAll("[data-kgo]").forEach(b => b.onclick = () => { if (!b.disabled) kgo(+b.dataset.kgo); });

    const kidId = getKid();
    if (!kidId) return;
    const lvl = kidLevelIdx(kidId);
    const w = wk(S.week);

    // Live Lesson bindings
    const liveHost = $("#kidLiveHost", v);
    if (liveHost && window.CoachLive) {
      CoachLive.bindLiveBody(liveHost, liveState, kidId, lvl, cleanups);
    }

    // Skill Enhancement bindings
    const skWrap = $("#kidSkillsWrap", v);
    if (skWrap && window.bindSkills) {
      bindSkills(skWrap);
    }

    // Inline Vocabulary Writing Board (Homework & Practice)
    const hwW = $("#kidHwWrite", v);
    if (hwW && window.mountVocabWrite) window.mountVocabWrite(hwW, w);
    const prW = $("#kidPracWrite", v);
    if (prW && window.mountVocabWrite) window.mountVocabWrite(prW, w);

    // Word card selector + pronunciation mic check (sequential unlock)
    const wordMic = $("#kidWordMic", v);
    const coreLimit = lvl === 0 ? 6 : 8;
    const coreWords = w.words.slice(0, coreLimit).map(x => x[0]);
    const weekVocab = w.words.map(x => x[0]);
    const mountW = word => {
      if (!wordMic || !window.CoachSpeech) return;
      CoachSpeech.mountWordCheck(wordMic, {
        word,
        vocab: weekVocab,
        relaxed: lvl === 0,
        softUnlockAfter: 3,
        onPass: () => {
          markWordSaid(kidId, w.n, word);
          const sm = getSaidWords(kidId, w.n);
          const nextIdx = coreWords.findIndex(cw => !sm[cw]);
          if (nextIdx < 0) markDone(kidId, w.n, "words");
          setTimeout(() => {
            if (nextIdx >= 0) activeWord = nextIdx;
            render();
          }, 400);
        },
        onMiss: wd => addTricky(kidId, wd)
      });
    };
    if (wordMic) mountW(wordMic.dataset.word);
    v.querySelectorAll("[data-widx]").forEach(b => b.onclick = () => {
      if (b.disabled) return;
      activeWord = +b.dataset.widx;
      render();
      speak(b.dataset.say);
    });

    // Sound of the week mic check
    const sndMic = $("#kidSoundMic", v);
    if (sndMic && window.CoachSpeech && sndMic.dataset.word) {
      const sndVocab = [...[...v.querySelectorAll("[data-sndpick]")].map(b => b.dataset.sndpick), ...weekVocab];
      const bindSnd = word => CoachSpeech.mountWordCheck(sndMic, {
        word,
        vocab: sndVocab,
        relaxed: lvl === 0,
        softUnlockAfter: 3,
        onPass: () => { markDone(kidId, w.n, "sound"); },
        onMiss: wd => addTricky(kidId, wd)
      });
      bindSnd(sndMic.dataset.word);
      v.querySelectorAll("[data-sndpick]").forEach(b => b.addEventListener("click", () => bindSnd(b.dataset.sndpick)));
    }

    // Fluency Read Aloud
    const flHost = $("#kidFluency", v);
    if (flHost && window.CoachSpeech) {
      const readText = (w.read && w.read[lvl]) || w.model;
      const stop = CoachSpeech.mountFluency(flHost, {
        text: readText,
        relaxed: lvl === 0,
        showWpm: lvl > 0,
        kidId,
        onDone: sc => {
          (sc.missedWords || []).forEach(mw => addTricky(kidId, mw));
          markDone(kidId, w.n, "read");
        }
      });
      if (stop) cleanups.push(stop);
    }

    // Tricky words mic check
    const trMic = $("#kidTrickyMic", v);
    if (trMic && window.CoachSpeech && trMic.dataset.word) {
      const trVocab = [...[...v.querySelectorAll("[data-tricky]")].map(b => b.dataset.tricky), ...weekVocab];
      const bindTr = word => CoachSpeech.mountWordCheck(trMic, {
        word,
        vocab: trVocab,
        relaxed: lvl === 0,
        onPass: wd => { removeTricky(kidId, wd); setTimeout(() => render(), 600); }
      });
      bindTr(trMic.dataset.word);
      v.querySelectorAll("[data-tricky]").forEach(b => b.addEventListener("click", () => bindTr(b.dataset.tricky)));
    }

    // Talk & Record (on-device MediaRecorder)
    const recBtn = $("#kidRecBtn", v), playBtn = $("#kidPlayBtn", v), recMsg = $("#kidRecMsg", v);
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
          onReady: url => {
            recUrl = url; recStop = null;
            recBtn.textContent = "⏺ Record again"; recBtn.classList.remove("mic-on");
            playBtn.hidden = false;
            recMsg.textContent = "Saved! Tap Play my voice to listen.";
            markDone(kidId, w.n, "speak");
          },
          onError: why => {
            recStop = null; recBtn.textContent = "⏺ Record my answer"; recBtn.classList.remove("mic-on");
            recMsg.textContent = why === "denied" ? "Allow microphone permission to record." : "Recording not available here.";
          },
          onStop: () => { recStop = null; recBtn.textContent = "⏺ Record my answer"; recBtn.classList.remove("mic-on"); }
        });
      };
      if (playBtn) playBtn.onclick = () => {
        if (!recUrl) return;
        if (typeof hush === "function") hush();
        new Audio(recUrl).play().catch(() => {});
      };
    }

    // One-at-a-time reveal (gap / fix)
    v.querySelectorAll("[data-rv]").forEach(b => b.onclick = () => {
      const id = b.dataset.rv, r = rv[id] || 0;
      if (rvOpen[id] === r) return;
      rvOpen[id] = r;
      speak(b.dataset.right); cheer(b); render();
      setTimeout(() => { rv[id] = r + 1; delete rvOpen[id]; render(); }, 1500);
    });

    // Manual "I did it" badge
    v.querySelectorAll("[data-kdone]").forEach(b => b.onclick = () => {
      markDone(kidId, w.n, b.dataset.kdone);
      cheer(b);
      setTimeout(() => { kStep = Math.min(kStep + 1, 7); render(); }, 600);
    });
  };
})();
