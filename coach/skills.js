/* Skills / Practice tab: 100% focused on the active Family and Friends unit.
   Every unit gets its own Vocabulary, Letters & Phonics, Reading, Writing,
   Listening, Speaking, and Grammar practice + Unit Quick Check.
   Exposes window.SKILL_MODS, window.skillsView, and window.bindSkills.
   Page globals are used inside functions only (this file loads before the inline script). */
(() => {
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const today = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
  const fmt = s => { const [, m, d] = s.split("-"); return +d + " " + MON[m - 1]; };
  const sk = () => (S.sk = Object.assign({ kid: "k6", mod: "", tab: 0 }, S.sk));
  const rec = k => (S.skills && S.skills[k]) || {};
  const snd = l => (l === "q" ? "k" : l);
  const Qa = (q, c, w, x) => Object.assign({ q, c, o: [c, ...w] }, x);
  const pickN = (a, n) => shuffle(a).slice(0, n);
  const fillTo = (arr, n) => {
    if (!arr.length) return [];
    const out = [...shuffle(arr)];
    while (out.length < n) out.push(...shuffle(arr));
    return out.slice(0, n);
  };

  /* ---------- small html helpers ---------- */
  const hear = list => `<button class="btn ghost sk-b" data-hear="${esc(list.join("|"))}">🔊 Hear all</button>`;
  const row = t => `<button class="sk-row" data-say="${esc(t)}"><span>${esc(t)}</span><span aria-hidden="true">🔊</span></button>`;
  const chipSay = t => `<button class="sk-ch" data-say="${esc(t)}">${esc(t)}</button>`;
  const sub = t => `<p class="sk-lead">${t}</p>`;
  const taskBox = (t, label) => `<div class="sk-box sk-task"><b>${label}</b><p>${esc(t)}</p><button class="btn ghost sk-b" data-say="${esc(t)}">🔊 Hear it</button></div>`;

  /* ---------- speech chains ---------- */
  let CH = 0;
  const lastSaid = () => (window.__said || []).slice(-1)[0];
  function chain(items, each) {
    const id = ++CH; let i = 0;
    const nx = () => {
      if (id !== CH) return;
      if (i >= items.length) { if (each) each(-1); return; }
      const k = i++, t = items[k]; if (each) each(k);
      speak(t, () => { if (id === CH && lastSaid() === t) setTimeout(nx, 300); });
    };
    nx();
  }

  /* ---------- question runner (supports text, emoji, and sprite-sheet picture options) ---------- */
  let G2 = null;
  function run(host, list, o) { G2 = { host, list, o, i: 0, sc: 0, miss: [], busy: false }; draw(G2); }
  function draw(g) {
    const h = g.host; if (!h.isConnected || G2 !== g) return;
    if (g.i >= g.list.length) { h.innerHTML = g.o.end(g.sc, g); return; }
    const q = g.list[g.i], opts = shuffle(q.o);
    const optHtml = x => {
      if (x && typeof x === "object" && x.pic != null) {
        return `<button class="sk-opt sk-picopt" data-v="${esc(x.v)}" aria-label="${esc(x.v)}">${picHTML(q.u, x.pic, x.em || "")}</button>`;
      }
      return `<button class="sk-opt" data-v="${esc(x)}">${esc(x)}</button>`;
    };
    h.innerHTML = `<div class="sk-qn">Question ${g.i + 1} of ${g.list.length} · ⭐ ${g.sc}</div>` +
      `${q.big ? `<div class="sk-bigq">${q.big}</div>` : ""}<div class="sk-qq">${q.q}</div>` +
      (q.say || q.snd ? `<button class="btn ghost sk-b" id="sk-hear">🔊 Hear it</button>` : "") +
      `<div class="sk-opts${q.pics ? " sk-pics" : q.emo ? " sk-emo" : ""}">${opts.map(optHtml).join("")}</div>`;
    const play = () => (q.snd ? playSound(q.snd) : speak(q.say));
    const hb = h.querySelector("#sk-hear"); if (hb) { hb.onclick = play; play(); }
    h.querySelectorAll(".sk-opt").forEach(b => b.onclick = () => {
      if (g.busy) return; g.busy = true;
      const ok = b.dataset.v === q.c;
      if (ok) { b.classList.add("sk-ok"); g.sc++; cheer(b); if (q.fill) { const bq = h.querySelector(".sk-bigq"); if (bq) bq.innerHTML = q.fill; } }
      else { b.classList.add("sk-no"); h.querySelectorAll(".sk-opt").forEach(x => { if (x.dataset.v === q.c) x.classList.add("sk-ok"); }); if (q.m) g.miss.push(q.m); }
      setTimeout(() => { if (G2 === g) { g.i++; g.busy = false; draw(g); } }, ok ? 900 : 1400);
    });
  }
  const endBox = (sc, n, extra = "") => `<div class="sk-end"><div class="sk-score" role="status">${sc} / ${n}</div><p>${sc >= n * .8 ? "Great job!" : "Good try! Practise and try again."}</p>${extra}<div class="sk-acts"><button class="btn sk-b" data-sk-again="1">Try again</button><button class="btn ghost sk-b" data-sk-home="1">← All skills</button></div></div>`;
  function saveMod(mod, sc) {
    const k = sk().kid, old = ((rec(k).mods || {})[mod] || {}).best || 0;
    put({ skills: { [k]: { mods: { [mod]: { best: Math.max(old, sc), last: sc, at: today() } } } } });
  }

  /* ---------- active unit helpers ---------- */
  const ACT = () => activeForKid(sk().kid);
  const UNIT = () => ACT().u;
  const AGE = () => (window.kidLevel ? kidLevel(sk().kid) : Math.max(0, KIDS.findIndex(k => k.id === sk().kid)));
  const wkTag = () => { const a = ACT(); return `<p class="sk-wk">📘 ${esc(BOOKS[a.book].short)} · ${esc(a.u.label)} · Part ${a.part} · ${esc(a.u.title)}</p>`; };
  const textTier = (val, lvl) => typeof val === "string" ? val : (val && (lvl === 2 ? val.challenge : val.core)) || "";
  const unitSents = u => u.model ? sentences(u) : [];

  /* Build a picture-match question using the unit's own generated flashcard artwork */
  function picMatchQ(u, idx, readMode, extra) {
    const [word, em] = u.words[idx];
    const allIdx = u.words.map((_, j) => j).filter(j => j !== idx && u.words[j][1] !== em); // same emoji = look-alike picture (mum/aunt)
    const wrongIdx = pickN(allIdx, Math.min(3, allIdx.length));
    const opts = [idx, ...wrongIdx].map(j => ({ v: u.words[j][0], pic: j, em: u.words[j][1] }));
    return Object.assign({
      q: readMode ? "Read the word. Tap the right picture." : "Listen. Tap the right picture.",
      c: word,
      o: opts,
      u,
      pics: 1
    }, readMode ? { big: esc(word) } : { say: word }, extra);
  }

  /* Convert a data.js exercise item {q, say, ans, opts} into a runner question */
  const exToQ = (item, extra) => Object.assign({
    q: esc(item.q),
    c: item.ans,
    o: [...item.opts],
    say: item.say || ""
  }, extra);

  const spellOf = u => {
    const base = u.words.map(p => p[0]).filter(x => /^[A-Za-z]{3,}$/.test(x));
    const more = (u.stretch || []).filter(x => /^[A-Za-z]{3,}$/.test(x));
    return [...new Set([...base, ...more])].slice(0, 8);
  };
  const missp = x => {
    const o = new Set();
    if (x.length >= 3) o.add(x.slice(0, 1) + x.slice(2));
    for (let i = 1; i < x.length - 1; i++) o.add(x.slice(0, i) + x[i + 1] + x[i] + x.slice(i + 2));
    o.add(x + x.slice(-1));
    o.delete(x);
    return pickN([...o], 2);
  };

  /* ---------- 100% unit-focused question banks ---------- */
  const UNIT_BANK = {
    vocab: u => u.words.map((_, j) => picMatchQ(u, j, false, { m: "vocab" })),
    phon: u => (u.phon_ex || []).map(x => exToQ(x, { m: "phon" })),
    read: u => [
      ...(u.read_q || []).map(x => Qa((u.model ? `<div class="sk-pass">${esc(u.model)}</div>` : "") + esc(x.q), x.ans, x.opts.filter(v => v !== x.ans), { m: "read" })),
      ...u.words.map((_, j) => picMatchQ(u, j, true, { m: "read" }))
    ],
    write: u => {
      if (u.book === "ffs") {
        return [
          ...(u.phon_ex || []).map(x => exToQ(x, { m: "write" })),
          ...u.words.map((_, j) => picMatchQ(u, j, true, { m: "write" }))
        ];
      }
      return [
        ...(u.write_ex || []).map(x => exToQ(x, { m: "write" })),
        ...spellOf(u).map(x => {
          const w = u.words.find(p => p[0] === x);
          return Qa("Which is the right spelling?", x, missp(x), { say: x, big: w ? w[1] : "✏️", m: "write" });
        })
      ];
    },
    listen: u => [
      ...u.words.map((_, j) => picMatchQ(u, j, false, { m: "listen" })),
      ...(u.listen_q || []).map(([q, c, w]) => Qa("Listen. Pick the best answer.", c, w, { say: q, big: "👂", m: "listen" }))
    ],
    speak: u => [
      ...(u.listen_q || []).map(([q, c, w]) => Qa(`Someone says: <b>"${esc(q)}"</b><br>What do you say?`, c, w, { say: q, m: "speak" })),
      ...(u.fix || []).filter(([no, ok]) => no.toLowerCase().slice(0, -1) !== ok.toLowerCase().slice(0, -1)) // only a capital or ? differs: they sound the same
        .map(([no, ok]) => Qa("Which one sounds right? Say it aloud.", ok, [no], { m: "speak" }))
    ],
    gram: u => [
      ...(u.gap || []).map(([q, c, o]) => Qa(`<span class="sk-gap">${esc(q)}</span>`, c, o.filter(x => x !== c), { m: "gram" })),
      ...(u.wbA_ex || []).map(x => exToQ(x, { m: "gram" }))
    ]
  };

  const quizOf = m => fillTo(UNIT_BANK[m.id](UNIT()), 5);
  const scoreKey = m => `${m.id}-${UNIT().id}`;

  /* Unit Quick Check: 6 questions pulled strictly from this unit */
  function unitDiag(u) {
    const pool = [
      ...pickN(UNIT_BANK.vocab(u), 2),
      ...pickN(UNIT_BANK.phon(u), 1),
      ...pickN(UNIT_BANK.read(u), 1),
      ...pickN(UNIT_BANK.gram(u), 2)
    ];
    return fillTo(pool, 6);
  }

  /* ---------- interactive widgets (Trace, Spell, Sentence Builder) ---------- */
  let RZ = null;
  const TR = { ch: "a" };
  function traceHtml() {
    const u = UNIT();
    const list = (u.trace && u.trace.length) ? u.trace : (u.letters || ["a", "b"]);
    if (!list.includes(TR.ch)) TR.ch = list[0];
    const lbl = ch => /^[a-z]$/.test(ch) ? ch.toUpperCase() + ch : ch;
    return sub("Pick a letter or number from this unit. Trace it with your finger.") +
      `<div class="sk-chips">${list.map(ch => `<button class="sk-ch sk-sm" data-ltr="${esc(ch)}" aria-pressed="${ch === TR.ch}">${esc(lbl(ch))}</button>`).join("")}</div>` +
      `<div class="sk-cvwrap"><canvas id="sk-cv" class="sk-cv" aria-label="Tracing lines"></canvas></div>` +
      `<div class="sk-acts"><button class="btn ghost sk-b" id="sk-hl">🔊 Hear it</button><button class="btn ghost sk-b" id="sk-clr">Clear</button></div>`;
  }
  function traceBind(r) {
    const cv = r.querySelector("#sk-cv"); if (!cv) return;
    const wrap = cv.parentNode; let strokes = [], cur = null;
    const geom = h => { const top = .1 * h, base = .64 * h, span = base - top; return { top, base, span, mid: base - .72 * span, bot: base + .3 * span }; };
    const seg = (x, a, b) => { x.strokeStyle = "#1D4ED8"; x.lineWidth = 8; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
    function paint() {
      const w = Math.min(640, wrap.clientWidth || 320), h = Math.max(200, Math.round(w * .5)), d = window.devicePixelRatio || 1;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px";
      const x = cv.getContext("2d"), g = geom(h); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      [[g.top, "#94A3B8", []], [g.mid, "#94A3B8", [8, 8]], [g.base, "#E11D48", []], [g.bot, "#94A3B8", []]].forEach(([y, c, dash]) => { x.strokeStyle = c; x.lineWidth = 2; x.setLineDash(dash); x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); });
      x.setLineDash([]); x.fillStyle = "#CBD5E1"; x.textBaseline = "alphabetic"; x.font = `${g.span / .72}px sans-serif`;
      if (/^[a-z]$/.test(TR.ch)) {
        x.fillText(TR.ch.toUpperCase(), w * .12, g.base);
        x.fillText(TR.ch, w * .56, g.base);
      } else {
        x.fillText(TR.ch, w * .22, g.base);
        x.fillText(TR.ch, w * .62, g.base);
      }
      strokes.forEach(s => { if (s.length === 1) seg(x, s[0], [s[0][0] + .1, s[0][1]]); else for (let i = 1; i < s.length; i++) seg(x, s[i - 1], s[i]); });
    }
    const sayCh = ch => (/^[a-z]$/.test(ch) ? playSound(snd(ch)) : speak(ch));
    const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cur = [pt(e)]; strokes.push(cur); seg(cv.getContext("2d"), cur[0], [cur[0][0] + .1, cur[0][1]]); });
    cv.addEventListener("pointermove", e => { if (!cur) return; const p = pt(e), a = cur[cur.length - 1]; cur.push(p); seg(cv.getContext("2d"), a, p); });
    const end = () => { cur = null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    if (RZ) removeEventListener("resize", RZ);
    RZ = () => { if (!cv.isConnected) { removeEventListener("resize", RZ); RZ = null; return; } paint(); };
    addEventListener("resize", RZ);
    r.querySelectorAll("[data-ltr]").forEach(b => b.onclick = () => { TR.ch = b.dataset.ltr; strokes = []; cur = null; r.querySelectorAll("[data-ltr]").forEach(x => x.setAttribute("aria-pressed", x === b)); paint(); sayCh(TR.ch); });
    r.querySelector("#sk-hl").onclick = () => sayCh(TR.ch);
    r.querySelector("#sk-clr").onclick = () => { strokes = []; cur = null; paint(); };
    paint();
  }

  function spellBind(r, list) {
    const host = r.querySelector("#sk-g"); if (!host) return;
    const words = shuffle(list), st = { i: 0, ok: 0 };
    const show = () => {
      if (!host.isConnected) return;
      if (st.i >= words.length) { host.innerHTML = endBox(st.ok, words.length); return; }
      const w = words[st.i]; let locked = false;
      host.innerHTML = `<div class="sk-qn">Word ${st.i + 1} of ${words.length} · ⭐ ${st.ok}</div><button class="btn ghost sk-b" id="sk-hear">🔊 Hear the word</button>
        <div class="sk-spell"><input id="sk-in" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Type the word"><button class="btn sk-b" id="sk-chk">Check</button></div><p class="sk-msg" id="sk-msg" role="status"></p><div id="sk-nx"></div>`;
      const inp = host.querySelector("#sk-in"), msg = host.querySelector("#sk-msg"), say = () => speak(w);
      host.querySelector("#sk-hear").onclick = say; say();
      const check = () => {
        const v = inp.value.trim(); if (locked || !v) return; locked = true; inp.disabled = true;
        const nxt = () => { st.i++; show(); };
        if (v.toLowerCase() === w.toLowerCase()) { st.ok++; msg.textContent = "✅ Yes! " + w; cheer(host.querySelector("#sk-chk")); setTimeout(() => { if (host.isConnected) nxt(); }, 900); }
        else { msg.textContent = "The word is: " + w; host.querySelector("#sk-nx").innerHTML = `<button class="btn sk-b" id="sk-next">Next</button>`; host.querySelector("#sk-next").onclick = nxt; }
      };
      host.querySelector("#sk-chk").onclick = check; inp.onkeydown = e => { if (e.key === "Enter") check(); };
    };
    show();
  }

  function buildBind(r, list) {
    const host = r.querySelector("#sk-g"); if (!host) return;
    const order = shuffle(list), st = { i: 0, ok: 0 };
    const show = () => {
      if (!host.isConnected) return;
      if (st.i >= order.length) { host.innerHTML = endBox(st.ok, order.length); return; }
      const target = order[st.i], ws = target.split(" "); let tiles = shuffle(ws.map((w, i) => ({ w, i })));
      for (let n = 0; n < 10 && ws.length > 1 && tiles.map(t => t.w).join(" ") === target; n++) tiles = shuffle(tiles);
      let line = [], done = false;
      const paint = () => {
        const pool = tiles.filter(t => !line.includes(t));
        host.innerHTML = `<div class="sk-qn">Sentence ${st.i + 1} of ${order.length}</div>${sub("Tap the words in the right order.")}
          <div class="sk-bline" aria-label="Your sentence">${line.map(t => `<button class="sk-wt" data-t="${t.i}">${esc(t.w)}</button>`).join("") || "<span class='sk-ph'>Tap words below</span>"}</div>
          <div class="sk-pool">${pool.map(t => `<button class="sk-wt" data-t="${t.i}">${esc(t.w)}</button>`).join("")}</div>
          <div class="sk-acts"><button class="btn ghost sk-b" id="sk-ls">🔊 Listen</button></div><p class="sk-msg" id="sk-msg" role="status"></p><div id="sk-nx"></div>`;
        host.querySelector("#sk-ls").onclick = () => speak(target);
        if (done) { host.querySelectorAll(".sk-wt").forEach(b => b.disabled = true); return; }
        host.querySelectorAll(".sk-wt").forEach(b => b.onclick = () => {
          const t = tiles.find(x => x.i === +b.dataset.t); line = line.includes(t) ? line.filter(x => x !== t) : [...line, t]; paint();
          if (line.length === ws.length) {
            if (line.map(x => x.w).join(" ") === target) {
              done = true; st.ok++; paint(); cheer(host.querySelector(".sk-bline")); host.querySelector("#sk-msg").textContent = "✅ Great!"; speak(target);
              host.querySelector("#sk-nx").innerHTML = `<button class="btn sk-b" id="sk-next">Next</button>`; host.querySelector("#sk-next").onclick = () => { st.i++; show(); };
            } else host.querySelector("#sk-msg").textContent = "Not yet. Tap a word to move it.";
          }
        });
      };
      paint();
    };
    show();
  }

  function sceneBind(r) { r.querySelectorAll("[data-model]").forEach(b => b.onclick = () => { const m = r.querySelector("#" + b.dataset.model); if (m) { m.hidden = false; speak(m.textContent); } }); }
  function playBind(r) {
    r.querySelectorAll("[data-play]").forEach(b => b.onclick = () => {
      const box = b.closest(".sk-box"), rows = [...box.querySelectorAll(".sk-line2")], lines = rows.map(x => x.dataset.say);
      chain(lines, k => rows.forEach((x, i) => x.classList.toggle("sk-hl", i === k)));
    });
  }

  /* ---------- 7 strictly unit-focused modules ---------- */
  const g = (h, b) => ({ h, b });
  const MODS = [
    {
      id: "vocab", e: "🖼️", n: "Vocabulary",
      tabs: u => [
        { n: "Flashcards", ...g(() => sub("This unit's words. Tap a card to hear it.") +
          `<div class="wgrid">${u.words.map(([x, e], j) => `<button class="wcard" data-say="${esc(x)}">${picHTML(u, j, e)}<b>${esc(x)}</b></button>`).join("")}</div>` +
          `<p>${hear(u.words.map(p => p[0]))}</p>` +
          (AGE() === 2 && u.stretch && u.stretch.length ? `<h3>Challenge words</h3><div class="sk-chips">${u.stretch.map(chipSay).join("")}</div>` : "")) },
        { n: "Match pictures", ...g(() => sub("Listen to the word and tap the matching picture.") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle(u.words.map((_, j) => picMatchQ(u, j, false))), { end: (sc, gm) => endBox(sc, gm.list.length) })) }
      ]
    },
    {
      id: "phon", e: "🔤", n: "Letters & Phonics",
      tabs: u => [
        { n: u.sound[0], ...g(() => `<div class="sk-box"><b>${esc(u.sound[0])}</b><p>${esc(u.sound[1])}</p></div>` +
          (u.letters && u.letters.length ? `<div class="sk-chips">${u.letters.map(l => `<button class="sk-ch" data-snd="${esc(snd(l))}">🔊 ${esc(l.toUpperCase() + l)}</button>`).join("")}</div>` : "") +
          sub("Tap each word to hear it and say it back.") +
          `<div class="sk-chips">${String(u.sound[2] || "").split(/[,/]/).map(s => s.trim()).filter(Boolean).map(p => `<button class="sk-ch" data-say="${esc(p)}">${esc(p)}</button>`).join("")}</div>` +
          (u.numbers && u.numbers.length ? `<h3>Numbers</h3><div class="sk-chips">${u.numbers.map(chipSay).join("")}</div>` : "")) },
        { n: "Sound practice", ...g(() => sub("Solve this unit's phonics & sound exercises.") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle((u.phon_ex || []).map(x => exToQ(x))), { end: (sc, gm) => endBox(sc, gm.list.length) })) }
      ]
    },
    {
      id: "read", e: "📖", n: "Reading",
      tabs: u => [
        { n: "Read aloud", ...g(() => (u.model ? `<div id="sk-fl"></div>` : "") +
          `<h3>This unit's words</h3><div class="sk-chips">${u.words.map(p => chipSay(p[0])).join("")}</div>`,
          r => {
            const fl = r.querySelector("#sk-fl");
            if (fl && u.model) {
              if (window.CoachSpeech && CoachSpeech.mountFluency) CoachSpeech.mountFluency(fl, { text: u.model, relaxed: AGE() === 0, showWpm: AGE() > 0, kidId: sk().kid });
              else fl.innerHTML = `<div class="sk-story">${esc(u.model)}</div><button class="btn sk-b" data-say="${esc(u.model)}">🔊 Read to me</button>`;
            }
          }) },
        { n: "Check understanding", ...g(() => (u.model ? `<div class="sk-pass">${esc(u.model)}</div>` : "") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle((u.read_q || []).map(x => Qa(esc(x.q), x.ans, x.opts.filter(v => v !== x.ans)))), { end: (sc, gm) => endBox(sc, gm.list.length) })) }
      ]
    },
    {
      id: "write", e: "✏️", n: "Writing",
      tabs: u => {
        if (u.book === "ffs") {
          return [
            { n: "Trace letters & numbers", ...g(traceHtml, traceBind) },
            { n: "Build a sentence", ...g(() => `<div id="sk-g"></div>`, r => buildBind(r, u.build || [])) }
          ];
        }
        return [
          { n: "Build a sentence", ...g(() => `<div id="sk-g"></div>`, r => buildBind(r, u.build || [])) },
          { n: "Spell this unit", ...g(() => sub("Listen, then type the word.") + `<div id="sk-g"></div>`, r => spellBind(r, spellOf(u))) },
          ...(u.write_ex && u.write_ex.length ? [{ n: "Writing check", ...g(() => sub("Check spelling, capitals and punctuation for this unit.") + `<div id="sk-g"></div>`,
            r => run(r.querySelector("#sk-g"), shuffle(u.write_ex.map(x => exToQ(x))), { end: (sc, gm) => endBox(sc, gm.list.length) })) }] : []),
          { n: "Model & task", ...g(() => taskBox(textTier(u.write, AGE()), "This unit's writing goal") +
            (u.model ? `<button class="btn ghost sk-b" data-model="sk-wm">Show a model</button><p class="sk-model" id="sk-wm" hidden>${esc(u.model)}</p>` : ""), sceneBind) }
        ];
      }
    },
    {
      id: "listen", e: "👂", n: "Listening",
      tabs: u => [
        { n: "Hear & pick", ...g(() => sub("Listen and tap the right picture from this unit.") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle(u.words.map((_, j) => picMatchQ(u, j, false))), { end: (sc, gm) => endBox(sc, gm.list.length) })) },
        ...(u.listen_q && u.listen_q.length ? [{ n: "Listen & answer", ...g(() => sub("Listen to each question and pick the best reply.") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle(u.listen_q.map(([q, c, w]) => Qa("Listen. Pick the best answer.", c, w, { say: q, big: "👂" }))), { end: (sc, gm) => endBox(sc, gm.list.length) })) }] : []),
        ...(unitSents(u).length ? [{ n: "Listen to sentences", ...g(() => sub("Tap each sentence to listen, then say it back.") + unitSents(u).map(row).join("") + `<p>${hear(unitSents(u))}</p>`) }] : [])
      ]
    },
    {
      id: "speak", e: "🗣️", n: "Speaking",
      tabs: u => [
        { n: "🎤 Voice check", ...g(() => sub("Tap 🔊 to hear the British voice, then tap 🎤 and say it aloud.") + `<div id="sk-vc"></div>`,
          r => {
            const phrases = [...(u.build || []), ...(u.dialogue ? u.dialogue[1].map(x => x[1]) : []), ...u.words.slice(0, 4).map(x => x[0])];
            const uniq = [...new Set(phrases)].slice(0, 6);
            if (window.mountVoiceCheck) mountVoiceCheck(r.querySelector("#sk-vc"), uniq, u.words.map(x => x[0]));
          }) },
        { n: "Say it", ...g(() => {
          const a = ACT(), sp = textTier(a.part === "B" ? u.speakB : u.speakA, AGE()), ss = unitSents(u);
          return taskBox(sp, "Your speaking challenge") +
            (ss.length ? `<h3>Say it after me</h3>${ss.map(row).join("")}` : "") +
            (u.stretch && u.stretch.length ? `<h3>Useful words</h3><div class="sk-chips">${u.stretch.map(chipSay).join("")}</div>` : "");
        }) },
        ...(u.dialogue ? [{ n: "Role-play", ...g(() => {
          const [title, lines] = u.dialogue;
          return `<div class="sk-box"><h3>${esc(title)}</h3>${lines.map(([who, x]) => `<button class="sk-row sk-line2" data-say="${esc(x)}"><span><b>${esc(who)}</b> ${esc(x)}</span><span aria-hidden="true">🔊</span></button>`).join("")}<button class="btn sk-b" data-play="0">▶ Play all</button></div>`;
        }, playBind) }] : [])
      ]
    },
    {
      id: "gram", e: "🧩", n: "Grammar",
      tabs: u => [
        { n: "Rule & pattern", ...g(() => `<h3>${esc(u.gram)}</h3><div class="sk-box"><p><b>Rule:</b> ${esc(u.rule)}</p><p><b>Watch out:</b> ${esc(u.trap)}</p><p><b>Trick:</b> ${esc(u.trick)}</p></div>` +
          (u.gap && u.gap.length ? `<h3>Examples</h3>${u.gap.map(([q, c]) => row(q.replace("___", c))).join("")}` : "")) },
        { n: "Fill the gap", ...g(() => sub("Pick the missing word for each sentence.") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle((u.gap || []).map(([q, c, o]) => Qa(`<span class="sk-gap">${esc(q)}</span>`, c, o.filter(x => x !== c)))), { end: (sc, gm) => endBox(sc, gm.list.length) })) },
        ...(u.fix && u.fix.length ? [{ n: "Fix it", ...g(() => sub("Pick the correct sentence.") + `<div id="sk-g"></div>`,
          r => run(r.querySelector("#sk-g"), shuffle(u.fix.map(([no, ok]) => Qa(`Fix this mistake: <s>${esc(no)}</s>`, ok, [no]))), { end: (sc, gm) => endBox(sc, gm.list.length) })) }] : [])
      ]
    }
  ];
  window.SKILL_MODS = MODS.map(m => ({ id: m.id, e: m.e, n: m.n }));

  const tabsOf = m => [...m.tabs(UNIT()), { n: "⭐ Quiz", q: 1, h: () => sub("5 questions from this unit. Tap the best answer.") + `<div id="sk-q"></div>` }];

  /* ---------- screens ---------- */
  function homeHtml() {
    const s = sk(), r = rec(s.kid), d = r.diag, mods = r.mods || {};
    const u = UNIT(), child = window.isChild && isChild();
    const visibleMods = child && window.kidMods ? MODS.filter(m => kidMods(s.kid).includes(m.id)) : MODS;
    return `<h2>🚀 ${child ? "Practice" : "Skills"}</h2>${wkTag()}<p class="sk-goal"><b>Goal:</b> ${esc(u.goal)}</p>${sub(child ? "Every game below is for this unit. Get 4 or 5 right for a ✓." : "Every module below follows this child's active unit. Switch units on the Unit tab.")}
      ${child ? "" : `<div class="sk-who" role="group" aria-label="Who is practising?"><span class="sk-lbl">Who's practising?</span>${KIDS.map(k => `<button class="sk-kid" style="--kc:${k.c}" aria-pressed="${s.kid === k.id}" data-sk-kid="${k.id}">${k.nm}</button>`).join("")}</div>`}
      <button class="btn sk-b sk-wide" data-sk-mod="diag">🩺 Unit check (6 questions)</button>
      ${d ? `<p class="sk-last">Last check: ${d.score}/6 on ${fmt(d.at)}</p>` : ""}
      <div class="sk-mods">${visibleMods.map(m => {
        const b = (mods[scoreKey(m)] || {}).best, flag = d && (d.miss || []).includes(m.id);
        return `<button class="sk-mod" data-sk-mod="${m.id}"><span class="sk-em">${m.e}</span><b>${esc(m.n)}</b><span class="sk-st">${b == null ? "Not tried" : `Best ${b}/5${b >= 4 ? " ✓" : ""}`}</span>${flag ? `<span class="sk-pill">Practise this</span>` : ""}</button>`;
      }).join("")}</div>`;
  }

  function skillsView() {
    const s = sk(); let body;
    if (s.mod === "diag") body = `<button class="btn ghost sk-b" data-sk-home="1">← All skills</button><h2>🩺 Unit check</h2>${wkTag()}<div id="sk-q"></div>`;
    else if (s.mod) {
      const m = MODS.find(x => x.id === s.mod);
      if (!m) { s.mod = ""; return `<div class="wrap"><div class="panel sk" id="sk-root">${homeHtml()}</div></div>`; }
      const tabs = tabsOf(m), t = tabs[s.tab] || tabs[0], k = KIDS.find(x => x.id === s.kid) || KIDS[0];
      body = `<button class="btn ghost sk-b" data-sk-home="1">← All skills</button><h2>${m.e} ${esc(m.n)} <span class="sk-who1" style="--kc:${k.c}">${k.nm}</span></h2>${wkTag()}
        <div class="sk-tabs" role="group" aria-label="Parts">${tabs.map((x, i) => `<button class="sk-ch" data-sk-tab="${i}" aria-pressed="${x === t}">${esc(x.n)}</button>`).join("")}</div><div class="sk-body">${t.h()}</div>`;
    } else body = homeHtml();
    return `<div class="wrap"><div class="panel sk" id="sk-root">${body}</div></div>`;
  }

  function css() {
    if (document.getElementById("sk-css")) return;
    const st = document.createElement("style"); st.id = "sk-css";
    st.textContent = `
.sk h2{font-family:var(--display);margin:10px 0}.sk h3{font-family:var(--display);margin:14px 0 6px}.sk-b{min-height:44px}
.sk-lead{color:var(--muted);margin:6px 0 10px}.sk-last{color:var(--muted);margin:8px 0}.sk-wide{width:100%;margin:6px 0}
.sk-who{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.sk-lbl{font-weight:700}
.sk-kid{min-height:44px;padding:8px 18px;border:3px solid var(--kc);border-radius:999px;background:var(--card);color:var(--ink);font:700 16px var(--read);cursor:pointer}
.sk-kid[aria-pressed=true]{box-shadow:0 0 0 3px var(--kc);background:var(--paper)}.sk-kid[aria-pressed=true]::before{content:"✓ "}
.sk-who1{font:700 14px var(--read);border:2px solid var(--kc);border-radius:999px;padding:2px 10px;vertical-align:middle;white-space:nowrap}
.sk-mods{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}@media(min-width:700px){.sk-mods{grid-template-columns:repeat(3,1fr)}}
.sk-mod{min-height:100px;border:2px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);padding:10px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:4px;font-family:var(--read)}
.sk-mod b{font:700 17px var(--display)}.sk-st{color:var(--muted);font-size:14px}
.sk-pill{background:#FCE7F3;color:#9D174D;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:700;width:fit-content}
.sk-tabs,.sk-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.sk-ch{min-height:44px;padding:8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 17px var(--read);cursor:pointer}
.sk-ch.sk-sm{min-width:48px;padding:6px 12px;font-size:18px;font-weight:800}.sk-ch[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.sk-em{font-size:34px;line-height:1.1}
.sk-box{border:2px solid var(--line);border-radius:14px;background:var(--card);padding:12px;margin:10px 0}.sk-box p{margin:6px 0}
.sk-row{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:48px;margin:6px 0;padding:8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 18px var(--read);text-align:left;cursor:pointer}
.sk-hl{background:#FEF9C3;border-color:#CA8A04}
.sk-story{font:600 20px/1.6 var(--read);margin:8px 0 12px}.sk-pass{background:var(--paper);border-radius:10px;padding:10px 12px;margin-bottom:10px;font-weight:600;line-height:1.5}
.sk-cvwrap{margin:10px 0}.sk-cv{touch-action:none;background:#fff;border:2px solid var(--line);border-radius:12px;display:block;max-width:100%}
.sk-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.sk-qn{color:var(--muted);font-weight:700;margin:6px 0}.sk-bigq{font:700 38px var(--display);margin:6px 0;letter-spacing:.03em}.sk-qq{font:600 20px var(--read);margin:8px 0}.sk-gap{font:700 24px var(--display)}
.sk-opts{display:grid;grid-template-columns:1fr;gap:10px;margin:12px 0}@media(min-width:520px){.sk-opts{grid-template-columns:1fr 1fr}}
.sk-opt{min-height:56px;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 20px var(--read);cursor:pointer;text-align:center}
.sk-pics{grid-template-columns:repeat(2,1fr)}@media(min-width:600px){.sk-pics{grid-template-columns:repeat(4,1fr)}}
.sk-picopt{padding:8px;display:grid;place-items:center}.sk-picopt .pic{display:block;width:100%;max-width:140px;aspect-ratio:1;background-repeat:no-repeat;border-radius:10px;background-color:#fff}
.sk-emo{grid-template-columns:repeat(2,1fr)}@media(min-width:520px){.sk-emo{grid-template-columns:repeat(4,1fr)}}.sk-emo .sk-opt{font-size:42px;min-height:74px}
.sk-ok{background:#DCFCE7!important;border-color:#16A34A!important}.sk-ok::after{content:" ✓"}.sk-no{background:#FEE2E2!important;border-color:#DC2626!important}.sk-no::after{content:" ✗"}
.sk-picopt.sk-ok::after,.sk-picopt.sk-no::after{font-size:22px;font-weight:800;margin-top:4px}
.sk-end{text-align:center;padding:10px}.sk-end .sk-acts{justify-content:center}.sk-score{font:700 52px var(--display)}
.sk-spell{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.sk-spell input{flex:1;min-width:160px;min-height:48px;font:600 22px var(--read);padding:6px 12px;border:2px solid var(--line);border-radius:12px}
.sk-msg{font:700 20px var(--read);min-height:28px}
.sk-bline,.sk-pool{display:flex;flex-wrap:wrap;gap:8px;min-height:60px;padding:8px;border:2px dashed var(--line);border-radius:12px;margin:8px 0;align-items:center}.sk-pool{border-style:solid;background:var(--paper)}
.sk-wt{min-height:48px;padding:8px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 20px var(--read);cursor:pointer}.sk-ph{color:var(--muted)}
.sk-model{font-weight:600;background:var(--paper);border-radius:10px;padding:10px 12px}.sk-model[hidden]{display:none}
.sk-wk{display:inline-block;margin:0 0 6px;padding:4px 12px;border-radius:999px;background:var(--paper);border:2px solid var(--line);font-weight:700}.sk-goal{margin:4px 0}.sk-task p{font:600 19px var(--read)}
@media(max-width:420px){.sk-bigq{font-size:32px}}`;
    document.head.appendChild(st);
  }

  function nav(e) {
    const t = e.target.closest("[data-sk-kid],[data-sk-mod],[data-sk-tab],[data-sk-home],[data-sk-again],[data-hear],[data-snd]");
    if (!t) return;
    const s = sk(), d = t.dataset; CH++; G2 = null;
    if (d.skKid) { s.kid = d.skKid; save(); render(); }
    else if (d.skMod) { s.mod = d.skMod; s.tab = 0; save(); render(); }
    else if (d.skTab) { s.tab = +d.skTab; save(); render(); }
    else if ("skHome" in d) { s.mod = ""; s.tab = 0; save(); render(); }
    else if ("skAgain" in d) render();
    else if (d.hear) chain(d.hear.split("|"));
    else if (d.snd) playSound(d.snd);
  }

  function bindSkills(v) {
    css();
    if (!CLIPS) fetch("phonics-sounds.json").then(r => r.json()).then(j => CLIPS = j).catch(() => {});
    const r = v.querySelector("#sk-root"); if (!r) return;
    r.addEventListener("click", nav);
    const s = sk();
    if (s.mod === "diag") {
      const qs = unitDiag(UNIT());
      run(r.querySelector("#sk-q"), qs, { end: (sc, gm) => {
        const miss = [...new Set(gm.miss)].filter(id => MODS.some(m => m.id === id));
        put({ skills: { [s.kid]: { diag: { at: today(), score: sc, miss } } } });
        return endBox(sc, qs.length, miss.length ? `<div class="sk-acts" style="justify-content:center">${miss.map(id => `<button class="btn ghost sk-b" data-sk-mod="${id}">Practise: ${esc(MODS.find(m => m.id === id).n)}</button>`).join("")}</div>` : "");
      } });
      return;
    }
    const m = MODS.find(x => x.id === s.mod); if (!m) return;
    const tabs = tabsOf(m), t = tabs[s.tab] || tabs[0];
    if (t.q) run(r.querySelector("#sk-q"), quizOf(m), { end: sc => { saveMod(scoreKey(m), sc); return endBox(sc, 5); } });
    else if (t.b) t.b(r);
  }

  window.skillsView = skillsView;
  window.bindSkills = bindSkills;
})();
