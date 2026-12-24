/* iPads & tablets with child codes — Family and Friends interactive edition.
   Works on:
   1. GitHub Pages + Google Sheet/Apps Script (window.EC_API via ec-store.js) — no Claude sign-in needed.
   2. claude.ai Artifact (window.claude.use("db")).
   3. Local preview / offline (full localStorage persistence so work never resets).
   All homework exercises persist progress, scores, mid-quiz resume, writing, tracing, and voice checks. */
(() => {
  const RK = "english-coach-role", KK = "english-coach-kid";
  let role = null, db = null, user = null, me = null, owner = false;
  // child side
  let kidsDoc = null, gotKids = false, myKid = null, myCodeHash = "", now = null, work = {}, wPend = {}, wT = null, wBusy = false, saveErr = false, loginMsg = "";
  let wNext = null, pulling = false, needDraw = false; // saveErr: false, true or (Sheet only) "size"
  // teacher side
  let works = {}, mine = {}, sent = null, pubKids = null, pubBusy = false, pubAgain = false;
  let apiLoaded = false, apiBusy = false, apiErr = "", pinMsg = "";
  let tPend = null, tFly = null, tLine = Promise.resolve(), tT = null;
  // teacher preview of one child's page: nothing it does is saved anywhere
  let pv = null, pvSaved = null;
  let kStep = null, kKey = "", gotWork = false;
  let hwRZ = null, hwTraceCh = null;

  const store = () => globalThis.ECStore || null;
  const hasApi = () => !!(store() && store().hasApi());
  const clone = x => (x == null ? x : JSON.parse(JSON.stringify(x)));

  // merge:skills — fold child Practice scores into teacher records, keeping the highest mark
  function skillsPatch(cur, inc) {
    cur = cur || {}; inc = inc || {}; const out = {};
    const cm = cur.mods || {}, im = inc.mods || {};
    const n = v => (typeof v === "number" && isFinite(v) ? v : null), s = v => (typeof v === "string" ? v : "");
    for (const m in im) {
      if (!/^[a-z]+(-[a-z0-9-]+)?$/.test(m)) continue;
      const a = cm[m] || {}, b = im[m] || {};
      const best = Math.max(a.best == null ? -1 : a.best, n(b.best) == null ? -1 : n(b.best));
      const newer = s(b.at) > (a.at || "");
      const row = {};
      if (best >= 0 && best !== a.best) row.best = best;
      if (newer) { row.last = n(b.last) || 0; row.at = s(b.at); }
      if (Object.keys(row).length) (out.mods = out.mods || {})[m] = row;
    }
    const g = inc.diag || {};
    if (s(g.at) > ((cur.diag || {}).at || "")) {
      out.diag = { at: s(g.at), score: n(g.score) || 0, miss: Array.isArray(g.miss) ? g.miss.filter(x => typeof x === "string") : [] };
    }
    return Object.keys(out).length ? out : null;
  }
  window.__skillsPatch = skillsPatch;

  /* ---------- codes ---------- */
  const norm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  async function hashCode(c) {
    const t = "english-coach:" + norm(c);
    try {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) | 0; return "x" + (h >>> 0).toString(16);
    }
  }
  const WORDS = ["CAT", "DOG", "SUN", "BUS", "FOX", "PIG", "HEN", "BEE", "OWL", "COW", "STAR", "FROG", "LION", "BEAR", "FISH", "DUCK", "MOON", "TREE", "CAKE", "BOAT"];
  const COLOURS = ["RED", "BLUE", "PINK", "GREEN", "GOLD", "BLACK", "WHITE", "BROWN"];
  const any = list => list[Math.floor(Math.random() * list.length)];
  // Animal or thing + colour + two numbers, e.g. CAT RED 47 (10,240 codes). No 0 or 1: they look like O and I.
  const newCode = taken => { let c; do { c = `${any(WORDS)} ${any(COLOURS)} ${any("23456789")}${any("23456789")}`; } while (taken.includes(norm(c))); return c; };

  /* ---------- each child's book, level and unit-focused Practice games ---------- */
  const LEVELS = ["Starter", "Core", "Challenge"];
  const MOD_IDS = ["vocab", "phon", "read", "write", "listen", "speak", "gram"];
  const LEVEL_MODS = [
    ["vocab", "phon", "listen", "speak", "write"],
    ["vocab", "phon", "read", "write", "listen", "gram"],
    ["vocab", "phon", "read", "write", "speak", "gram"]
  ];
  const lvlOk = v => (v === 0 || v === 1 || v === 2 ? v : null);
  const src = () => (role === "child" ? (kidsDoc || {}) : Object.assign({ stars: S.stars }, S.kidc || {}));

  window.kidLevel = kid => {
    const v = lvlOk((src().levels || {})[kid]);
    return v != null ? v : Math.max(0, KIDS.findIndex(k => k.id === kid));
  };
  window.kidBook = kid => {
    const b = (src().books || {})[kid];
    if (b && window.BOOKS && window.BOOKS[b]) return b;
    return (window.DEFAULT_BOOKS && window.DEFAULT_BOOKS[kid]) || (kid === "k6" ? "ffs" : "ff3");
  };
  window.kidMods = kid => {
    const m = (src().mods || {})[kid];
    const clean = Array.isArray(m) ? m.filter(x => MOD_IDS.includes(x)) : [];
    return clean.length ? clean : LEVEL_MODS[kidLevel(kid)];
  };

  function trackState(book, source) {
    const defUnit = (window.BOOKS[book] && window.BOOKS[book].units[0]) || (book === "ffs" ? "ffs-0" : "ff3-0");
    const t = source && source[book];
    const uId = t && t.unit && window.UNITS[t.unit] ? t.unit : defUnit;
    const part = t && (t.part === "B" || t.part === "A") ? t.part : "A";
    return { book, unit: uId, part, u: unitOf(uId) };
  }
  window.activeForKid = kid => {
    const book = kidBook(kid);
    const source = isChild() ? (now || (store() && store().localNow()) || S) : S;
    return trackState(book, source);
  };
  const sentForKid = kid => trackState(kidBook(kid), sent || (store() && store().localNow()) || S);
  const partKey = (unitId, part) => unitId + String(part || "A").toLowerCase();

  const isChild = () => role === "child" || !!pv;
  window.isChild = isChild;

  /* ---------- teacher approval lock per unit + part ---------- */
  const tasksOf = (lvl, u, part) => {
    if (part === "B") return ["sound", "write", "speak"];
    return u.book === "ff3" ? ["words", "wb", "read", "speak"] : ["words", "wb", "speak"];
  };
  const taskState = (done, ok, pk, t) => (ok || {})[pk + "." + t] ? "ok" : (done || {})[pk + "." + t] ? "wait" : "todo";
  const okOf = kid => { const o = (src().ok || {})[kid]; return o && typeof o === "object" ? o : {}; };
  window.__lock = { tasksOf, taskState, partKey };

  /* ---------- boot & environment routing ---------- */
  const isKidHash = () => /^#kid/.test(location.hash);
  async function boot() {
    if (store()) {
      sent = sent || store().localNow();
      now = now || store().localNow();
      kidsDoc = kidsDoc || store().localKids();
      const cachedWorks = store().localWorkMap();
      if (cachedWorks && Object.keys(cachedWorks).length) works._local = { byKid: cachedWorks };
    }

    const hash = location.hash;
    // 1. Apps Script backend configured (GitHub Pages / tablet mode)
    if (hasApi()) {
      if (!isKidHash() && (store().pin() || hash === "#teacher")) { become("teacher"); return; }
      become("child");
      return;
    }

    // 2. claude.ai Artifact runtime (when EC_API is empty)
    const c = window.claude;
    if (c) {
      let cached = null; try { cached = localStorage.getItem(RK); } catch (e) {}
      if (cached === "teacher") { role = "teacher"; render(); connect(); }
      else $("#view").innerHTML = `<div class="wrap"><div class="panel"><p class="big">Opening…</p></div></div>`;
      let edit = false;
      try { [user, db] = await Promise.all([c.use("user"), c.use("db")]); edit = owner = user ? await user.isOwner() : false; } catch (e) { user = db = null; }
      if (edit) become("teacher");
      else if (user && db) become("child");
      else { role = "none"; $("#views").innerHTML = ""; $("#view").innerHTML = `<div class="wrap"><div class="panel"><h2>Please sign in</h2><p class="big">Sign in to Claude in Chrome on this tablet, then open the link again.</p></div></div>`; }
      return;
    }

    // 3. Local preview (no EC_API, no window.claude): support switching between Teacher and real Child mode
    let cached = null; try { cached = localStorage.getItem(RK); } catch (e) {}
    if (isKidHash() || cached === "child") become("child");
    else become("teacher");
  }
  window.boot = boot;

  function become(r) {
    const was = role; role = r; try { localStorage.setItem(RK, r); } catch (e) {}
    if (r === "teacher") {
      document.body.classList.remove("child");
      if (was !== "teacher") { render(); if (!hasApi() && window.claude) connect(); }
      teacherStart();
    } else {
      childStart();
    }
  }
  window.switchToChildLogin = () => {
    if (pv) endPreview();
    if (hasApi()) {
      workFlush();
      if (role === "teacher" && tPend) teacherFlush(); // takes the PIN with it, so the last change still goes
      store().setPin(""); // a child on this device must not get back to the teacher page
    }
    myKid = null; myCodeHash = "";
    try { localStorage.removeItem(KK); } catch (e) {}
    if (location.hash === "#teacher") history.replaceState(null, "", location.pathname + location.search);
    become("child");
  };
  window.switchToTeacherMode = () => {
    if (isKidHash()) history.replaceState(null, "", location.pathname + location.search);
    if (S.view === "kid" || S.view === "skills") { S.view = "unit"; save(); }
    become("teacher");
    render();
  };

  /* ---------- child state & persistence ---------- */
  const kidData = () => ((work.byKid || {})[myKid]) || {};
  const hwOf = (pk, name) => ((kidData().hw || {})[pk + "." + name]) || {};

  function setKid(k, h) {
    myKid = k;
    myCodeHash = h || "";
    if (hasApi()) S.synced = 0; // S.skills now holds this child's scores, not the teacher's records
    try { k ? localStorage.setItem(KK, JSON.stringify({ k, h: myCodeHash })) : localStorage.removeItem(KK); } catch (e) {}
    if (k) {
      if (!pv && store()) {
        const localW = store().localKidWork(k);
        const curW = (work.byKid && work.byKid[k]) || {};
        work.byKid = Object.assign({}, work.byKid, { [k]: store().mergeKidWork(localW, curW) });
      }
      S.sk.kid = k;
      S.skills = { [k]: kidData().skills || {} };
    } else {
      S.view = "kid";
      S.skills = {};
    }
    save();
  }

  function buildLocalKidsDoc() {
    if (kidsDoc && kidsDoc.codes && Object.keys(kidsDoc.codes).length) return kidsDoc;
    const c = S.kidc || {};
    if (store() && store().localKids()) return store().localKids();
    return { codes: {}, stars: S.stars || {}, notes: c.notes || {}, levels: c.levels || {}, mods: c.mods || {}, books: c.books || {}, ok: c.ok || {} };
  }

  async function ensureLocalKidsHashes() {
    const c = S.kidc || {};
    if (!c.codes) return;
    const d = { codes: {}, stars: S.stars || {}, notes: c.notes || {}, levels: c.levels || {}, mods: c.mods || {}, books: c.books || {}, ok: c.ok || {} };
    for (const k of KIDS) {
      if (c.codes[k.id]) d.codes[k.id] = await hashCode(c.codes[k.id]);
    }
    kidsDoc = d;
    if (store()) store().setLocalKids(d);
  }

  function saveStatus() {
    if (pv) return ["on", ""];
    if (!hasApi()) return saveErr
      ? ["err", "Not saved online yet. Ask your teacher to invite this Claude account as an Editor."]
      : ["on", db ? "Saved online ✓" : "Saved on this tablet ✓"];
    if (!store().unsent(myKid)) return ["on", "Saved ✓"];
    if (saveErr === "size") return ["err", "Saved on this tablet, but it's too big to send. Tell your teacher."];
    return saveErr ? ["err", "Saved on this tablet. Can't reach your teacher yet. Trying again…"] : ["", "Saving…"];
  }
  function syncSaveStatus() {
    const el = document.getElementById("kidSave");
    if (!el) return;
    const [cls, text] = saveStatus();
    el.className = "sync " + cls; el.textContent = text;
  }

  // Take one child's reply from the Sheet (login or pull).
  function takeKidReply(kid, r) {
    if (r.now) { now = r.now; store().setLocalNow(now); }
    kidsDoc = store().cacheKid(kid, r.kids);
    keepWork(kid, r.work);
  }
  function keepWork(kid, sheetWork) {
    const merged = store().mergeKidWork(sheetWork || {}, store().localKidWork(kid));
    store().saveLocalKidWork(kid, merged);
    work.byKid = Object.assign({}, work.byKid, { [kid]: merged });
    if (myKid === kid && role === "child") S.skills = { [kid]: merged.skills || {} };
  }
  function codeChanged() {
    setKid(null);
    loginMsg = "Your code changed. Ask your teacher for the new one.";
    render();
  }

  // What a pull can change on the child's screen.
  const screenOf = kid => {
    const act = activeForKid(kid), d = kidsDoc || {};
    return JSON.stringify([act.unit, act.part, ["stars", "notes", "levels", "mods", "books", "ok"].map(f => (d[f] || {})[kid])]);
  };
  async function pullChildFromApi(first) {
    const kid = myKid, h = myCodeHash;
    if (!hasApi() || role !== "child" || pv || !kid || !h || pulling) return;
    pulling = true;
    let r = null;
    try { r = await store().kidPull(kid, h); } catch (e) {}
    pulling = false;
    if (role !== "child" || myKid !== kid || myCodeHash !== h) return;
    if (r && r.error === "code") { codeChanged(); return; }
    if (r && r.ok) {
      const before = screenOf(kid);
      takeKidReply(kid, r);
      if (first || screenOf(kid) !== before) needDraw = true;
    }
    workFlush();
    if (needDraw) { lockCheck(); childRender(); }
    syncSaveStatus();
  }
  setInterval(() => { if (!document.hidden) pullChildFromApi(); }, 30000);

  async function childStart() {
    document.body.classList.add("child");
    S.view = S.view === "skills" ? "skills" : "kid";
    S.sk = Object.assign({ tab: 0 }, S.sk, { mod: "" });

    if (hasApi()) {
      now = store().localNow() || now;
      kidsDoc = store().localKids() || {};
      gotKids = true;
      let saved = null; try { saved = JSON.parse(localStorage.getItem(KK) || "null"); } catch (e) {}
      if (saved && saved.h && KIDS.some(k => k.id === saved.k) && myKid !== saved.k) setKid(saved.k, saved.h);
      lockCheck();
      render();
      pullChildFromApi(true); // the Sheet checks the saved code
      return;
    }

    const restoreSavedKid = () => {
      let saved = null; try { saved = JSON.parse(localStorage.getItem(KK) || "null"); } catch (e) {}
      const codes = (kidsDoc && kidsDoc.codes) || {};
      if (saved && KIDS.some(k => k.id === saved.k) && codes[saved.k] === saved.h) {
        if (myKid !== saved.k) setKid(saved.k, saved.h);
        return true;
      }
      if (saved && Object.keys(codes).length) {
        setKid(null);
        loginMsg = "Your code changed. Ask your teacher for the new one.";
      }
      return false;
    };

    if (!db) {
      if (store()) now = store().localNow() || now;
      if (S.kidc && S.kidc.codes) await ensureLocalKidsHashes();
      kidsDoc = buildLocalKidsDoc();
      gotKids = true;
      restoreSavedKid();
      lockCheck();
      childRender();
      return;
    }

    try { me = await user.id(); } catch (e) { me = null; }
    if (!me) { $("#view").innerHTML = `<div class="wrap"><div class="panel"><p class="big">Please sign in to Claude in Chrome on this tablet, then open the link again.</p></div></div>`; return; }
    childRender();
    const late = setTimeout(() => { if (!gotKids) { gotKids = true; childRender(); } }, 10000);
    db.doc("class/kids").onSnapshot(async s => {
      clearTimeout(late); kidsDoc = (s.exists && s.data()) || {}; gotKids = true;
      if (store()) store().setLocalKids(kidsDoc);
      restoreSavedKid();
      lockCheck(); childRender();
    }, () => { clearTimeout(late); gotKids = true; childRender(); });
    db.doc("class/now").onSnapshot(s => {
      now = (s.exists && s.data()) || null;
      if (now && store()) store().setLocalNow(now);
      if (now && now.ffs) S.ffs = now.ffs;
      if (now && now.ff3) S.ff3 = now.ff3;
      save(); lockCheck(); childRender();
    }, () => {});
    db.doc("work/" + me).onSnapshot(s => {
      const remote = (s.exists && s.data()) || {};
      work = mergeInto(structuredClone(remote), wPend);
      if (myKid && store()) {
        const merged = store().mergeKidWork(store().localKidWork(myKid), kidData());
        store().saveLocalKidWork(myKid, merged);
        work.byKid = Object.assign({}, work.byKid, { [myKid]: merged });
        S.skills = { [myKid]: merged.skills || {} };
      }
      if (!gotWork) { gotWork = true; kStep = null; }
      childRender();
    }, () => {});
  }

  function childRender() {
    if (S.view === "skills" && S.sk && S.sk.mod) return;
    if (window.CoachSpeech && CoachSpeech.isActive()) return; // drawing again would stop the recording
    if (document.activeElement && (document.activeElement.id === "kcode" || document.activeElement.id === "kwrite")) return;
    needDraw = false;
    render();
  }

  function workPut(p) {
    if (pv) { mergeInto(work, p); return; }
    const kid = p && p.byKid && Object.keys(p.byKid)[0];
    if (kid) {
      const stamped = Object.assign({ at: Date.now() }, p.byKid[kid]);
      const nextKid = store()
        ? store().saveLocalKidWork(kid, stamped)
        : mergeInto(clone((work.byKid || {})[kid] || {}), stamped);
      work.byKid = Object.assign({}, work.byKid, { [kid]: nextKid });
      if (hasApi()) store().markUnsent(kid);
      else mergeInto(wPend, { byKid: { [kid]: stamped } });
    } else {
      mergeInto(work, p);
      mergeInto(wPend, p);
    }
    syncSaveStatus();
    if (hasApi() || db) {
      clearTimeout(wT);
      const k = myKid, h = myCodeHash;
      wT = setTimeout(() => workFlush(k, h), 500);
    }
  }

  // Send one child's unsent work. Child and code are fixed at the start: another child may log in before the reply.
  async function sheetFlush(kid, h) {
    const mark = kid && h && store().unsent(kid);
    if (!mark || pv) return;
    if (wBusy) { wNext = [kid, h]; return; }
    clearTimeout(wT); wBusy = true;
    let r = null, wait = 0, err = false;
    try { r = await store().kidSave(kid, h, store().localKidWork(kid)); } catch (e) {}
    wBusy = false;
    const e = r && r.error, mine = role === "child" && myKid === kid && myCodeHash === h;
    if (r && r.ok) {
      store().markSent(kid, mark);
      keepWork(kid, r.work);
      if (store().unsent(kid)) wait = 1200;
    } else if (e === "code") { if (mine) codeChanged(); }
    else if (e === "size" || e === "shape") err = "size"; // sending the same thing again can't help
    else { err = true; wait = e === "busy" ? 60000 : 5000; }
    if (mine) { saveErr = err; syncSaveStatus(); }
    if (wNext) { const n = wNext; wNext = null; sheetFlush(...n); }
    else if (wait) { clearTimeout(wT); wT = setTimeout(() => sheetFlush(kid, h), wait); }
  }

  async function workFlush(kid = myKid, h = myCodeHash) {
    if (hasApi()) return sheetFlush(kid, h);
    if (wBusy || pv || !wPend || !Object.keys(wPend).length) return;
    if (!db) return;
    wBusy = true; const p = wPend; wPend = {}; const was = saveErr;
    try { await db.doc("work/" + me).set(mergeInto(structuredClone(work), p)); saveErr = false; }
    catch (e) { saveErr = true; wPend = mergeInto(p, wPend); }
    wBusy = false;
    if (was !== saveErr) syncSaveStatus();
    if (Object.keys(wPend).length) wT = setTimeout(workFlush, saveErr ? 5000 : 1500);
  }

  const leaving = () => {
    if (isChild() && !pv) workFlush();
    else if (role === "teacher" && hasApi() && tPend) teacherFlush();
  };
  addEventListener("visibilitychange", () => {
    if (document.hidden) leaving();
    else if (role === "child") pullChildFromApi();
    else if (role === "teacher" && !pv) apiTeacherLoad();
  });
  addEventListener("pagehide", leaving);

  window.childPut = patch => {
    mergeInto(S, patch); save();
    if (patch.skills && myKid && patch.skills[myKid]) {
      workPut({ byKid: { [myKid]: { skills: patch.skills[myKid], at: Date.now() } } });
    }
  };

  function saveHw(pk, name, patch, autoTask) {
    if (!myKid) return;
    const key = pk + "." + name;
    const nowAt = Date.now();
    const kidPatch = { hw: { [key]: Object.assign({ at: nowAt }, patch) }, at: nowAt };
    if (autoTask) {
      const doneKey = pk + "." + autoTask;
      kidPatch.done = { [doneKey]: true };
      kidPatch.doneAt = { [doneKey]: nowAt };
    }
    workPut({ byKid: { [myKid]: kidPatch } });
    if (autoTask) syncCardProgressUI(pk, autoTask);
  }

  function syncCardProgressUI(pk, task) {
    const done = kidData().done || {}, ok = okOf(myKid);
    const st = taskState(done, ok, pk, task);
    const btn = document.querySelector(`[data-done="${task}"]`);
    if (btn && btn.tagName === "BUTTON") {
      btn.className = `btn ${st === "wait" ? "" : "ghost"} kdone`;
      btn.setAttribute("aria-pressed", st === "wait");
      btn.textContent = st === "wait" ? "⏳ Teacher checks" : "I did it";
    }
    if (typeof renderViews === "function") renderViews();
  }

  const left = () => {
    if (!myKid) return 1;
    const act = activeForKid(myKid), pk = partKey(act.unit, act.part), ok = okOf(myKid);
    return tasksOf(kidLevel(myKid), act.u, act.part).filter(t => !ok[pk + "." + t]).length;
  };
  function lockCheck() { if (myKid && left() && S.view === "skills") { S.view = "kid"; S.sk.mod = ""; save(); } }
  window.childViews = () => myKid ? (left() ? [["kid", "⭐ My homework"]] : [["kid", "⭐ My homework"], ["skills", "🚀 Practice"]]) : [];

  const textForTier = (val, lvl) => typeof val === "string" ? val : (val && (lvl === 2 ? val.challenge : val.core)) || "";

  /* ---------- interactive tablet exercise runners (with full persistence + resume) ---------- */
  function mountQuiz(host, items, u, opts = {}) {
    if (!host || !items.length) return;
    const pk = opts.pk || "", hwKey = opts.key || "", autoTask = opts.task || "";
    const saved = (pk && hwKey) ? hwOf(pk, hwKey) : {};
    let i = typeof saved.i === "number" ? Math.max(0, Math.min(saved.i, items.length)) : 0;
    let sc = typeof saved.sc === "number" ? Math.max(0, Math.min(saved.sc, items.length)) : 0;
    let busy = false;
    let showSummary = !!(saved.done && !saved.retrying && i >= items.length);

    const persist = (patch, markDone) => {
      if (pk && hwKey) saveHw(pk, hwKey, Object.assign(opts.order ? { order: opts.order } : {}, patch), markDone ? autoTask : "");
    };

    const draw = () => {
      if (!host.isConnected) return;
      if (showSummary || i >= items.length) {
        const curBest = Math.max(saved.best || 0, sc);
        const curLast = showSummary && saved.last != null ? saved.last : sc;
        host.innerHTML = `<div class="hw-done"><div class="hw-sc">⭐ ${curBest} / ${items.length}</div>
          <p class="say">${curBest >= Math.ceil(items.length * 0.8) ? "Brilliant work! Saved for your teacher ✓" : "Saved! Tap 'Try again' anytime to raise your score."}</p>
          <p class="lbl">Best: ${curBest}/${items.length} · Last try: ${curLast}/${items.length}</p>
          <button class="btn ghost sm" id="hw-again">Try again</button></div>`;
        host.querySelector("#hw-again").onclick = () => {
          i = 0; sc = 0; busy = false; showSummary = false;
          persist({ i: 0, sc: 0, n: items.length, retrying: true, best: curBest, last: curLast, done: true }, false);
          draw();
        };
        return;
      }
      const q = items[i], qOpts = shuffle([...q.opts]);
      const optBtn = o => {
        if (o && typeof o === "object" && o.pic != null) {
          return `<button class="hw-opt hw-picopt" data-v="${esc(o.v)}" aria-label="${esc(o.v)}">${picHTML(u, o.pic, o.em || "")}</button>`;
        }
        return `<button class="hw-opt" data-v="${esc(o)}">${esc(o)}</button>`;
      };
      host.innerHTML = `<div class="row" style="justify-content:space-between"><span class="lbl">Exercise ${i + 1} of ${items.length} · ⭐ ${sc}</span>${i > 0 ? `<button class="linkbtn" id="hw-rst">Start over</button>` : ""}</div>
        <p class="hw-q">${q.html || esc(q.q)}</p>
        ${q.say ? `<button class="btn ghost sm" id="hw-say">🔊 Listen</button>` : ""}
        <div class="hw-opts${q.pics ? " hw-pics" : ""}">${qOpts.map(optBtn).join("")}</div>`;
      const rst = host.querySelector("#hw-rst");
      if (rst) rst.onclick = () => {
        i = 0; sc = 0; busy = false;
        persist({ i: 0, sc: 0, n: items.length, retrying: true, best: saved.best || 0 }, false);
        draw();
      };
      const sb = host.querySelector("#hw-say");
      if (sb) sb.onclick = () => speak(q.say);
      host.querySelectorAll(".hw-opt").forEach(b => b.onclick = () => {
        if (busy) return; busy = true;
        const ok = b.dataset.v === q.ans;
        if (ok) { b.classList.add("ok"); sc++; cheer(b); }
        else { b.classList.add("no"); host.querySelectorAll(".hw-opt").forEach(x => { if (x.dataset.v === q.ans) x.classList.add("ok"); }); }
        const nextI = i + 1;
        const finished = nextI >= items.length;
        if (finished) {
          const nextBest = Math.max(saved.best || 0, sc);
          saved.best = nextBest; saved.last = sc; saved.done = true; saved.retrying = false;
          persist({ i: nextI, sc, n: items.length, best: nextBest, last: sc, done: true, retrying: false }, true);
        } else {
          persist({ i: nextI, sc, n: items.length, retrying: true, best: saved.best || 0 }, false);
        }
        setTimeout(() => { i = nextI; busy = false; showSummary = finished; draw(); }, ok ? 850 : 1350);
      });
    };
    draw();
  }

  function mountWordMatch(host, u, pk) {
    if (!host || !u.words || u.words.length < 2) return;
    const saved = pk ? hwOf(pk, "wmatch") : {};
    const count = Math.min(5, u.words.length);
    let order = Array.isArray(saved.order) && saved.order.length === count && saved.order.every(idx => idx >= 0 && idx < u.words.length)
      ? saved.order
      : shuffle(u.words.map((_, idx) => idx)).slice(0, count);
    if (pk && (!Array.isArray(saved.order) || saved.order.length !== count)) {
      saveHw(pk, "wmatch", Object.assign({}, saved, { order, n: count }), "");
    }
    const qs = order.map(idx => {
      const w = u.words[idx];
      const others = shuffle(u.words.map((_, j) => j).filter(j => j !== idx && u.words[j][1] !== w[1])).slice(0, 3); // same emoji = look-alike picture (mum/aunt)
      return {
        q: `Tap the picture for: "${w[0]}"`,
        say: w[0],
        ans: w[0],
        pics: true,
        opts: [idx, ...others].map(j => ({ v: u.words[j][0], pic: j, em: u.words[j][1] }))
      };
    });
    mountQuiz(host, qs, u, { pk, key: "wmatch", task: "words", order });
  }

  function mountBuilder(host, list, pk) {
    if (!host || !list || !list.length) return;
    const order = [...list];
    const saved = pk ? hwOf(pk, "build") : {};
    let idx = typeof saved.i === "number" ? Math.max(0, Math.min(saved.i, order.length)) : 0;
    let ok = typeof saved.ok === "number" ? Math.max(0, Math.min(saved.ok, order.length)) : 0;
    let showSummary = !!(saved.done && !saved.retrying && idx >= order.length);

    const checkWriteAutoDone = () => {
      const txt = ((kidData().writing || {})[pk] || "").trim();
      return txt.length >= 10 ? "write" : "";
    };

    const show = () => {
      if (!host.isConnected) return;
      if (showSummary || idx >= order.length) {
        const curBest = Math.max(saved.best || 0, ok);
        host.innerHTML = `<div class="hw-done"><div class="hw-sc">⭐ ${curBest} / ${order.length}</div>
          <p class="say">All sentences built! Saved for your teacher ✓ — now write your own below.</p>
          <button class="btn ghost sm" id="hw-bagain">Build again</button></div>`;
        host.querySelector("#hw-bagain").onclick = () => {
          idx = 0; ok = 0; showSummary = false;
          if (pk) saveHw(pk, "build", { i: 0, ok: 0, n: order.length, best: curBest, done: true, retrying: true }, "");
          show();
        };
        return;
      }
      const target = order[idx], ws = target.split(" ");
      let tiles = shuffle(ws.map((w, j) => ({ w, j })));
      for (let n = 0; n < 8 && ws.length > 1 && tiles.map(t => t.w).join(" ") === target; n++) tiles = shuffle(tiles);
      let line = [], done = false;
      const paint = () => {
        const pool = tiles.filter(t => !line.includes(t));
        host.innerHTML = `<p class="lbl">Sentence ${idx + 1} of ${order.length} — Tap words in order:</p>
          <div class="hw-bline">${line.map(t => `<button class="hw-wt" data-t="${t.j}">${esc(t.w)}</button>`).join("") || `<span class="lbl">Tap words below</span>`}</div>
          <div class="hw-pool">${pool.map(t => `<button class="hw-wt" data-t="${t.j}">${esc(t.w)}</button>`).join("")}</div>
          <div class="row"><button class="btn ghost sm" id="hw-bls">🔊 Listen</button><span class="lbl" id="hw-bmsg" role="status"></span><span id="hw-bnx"></span></div>`;
        host.querySelector("#hw-bls").onclick = () => speak(target);
        if (done) { host.querySelectorAll(".hw-wt").forEach(b => b.disabled = true); return; }
        host.querySelectorAll(".hw-wt").forEach(b => b.onclick = () => {
          const t = tiles.find(x => x.j === +b.dataset.t);
          line = line.includes(t) ? line.filter(x => x !== t) : [...line, t];
          paint();
          if (line.length === ws.length) {
            if (line.map(x => x.w).join(" ") === target) {
              done = true; ok++; paint(); cheer(host.querySelector(".hw-bline"));
              const nextIdx = idx + 1;
              const finished = nextIdx >= order.length;
              const curBest = Math.max(saved.best || 0, ok);
              if (pk) {
                if (finished) saved.best = curBest;
                saveHw(pk, "build", {
                  i: nextIdx, ok, n: order.length,
                  best: curBest, last: ok, done: finished || !!saved.done, retrying: !finished
                }, finished ? checkWriteAutoDone() : "");
              }
              host.querySelector("#hw-bmsg").textContent = "✅ Great!";
              speak(target);
              host.querySelector("#hw-bnx").innerHTML = `<button class="btn sm" id="hw-bnext">${finished ? "Finish ✓" : "Next →"}</button>`;
              host.querySelector("#hw-bnext").onclick = () => { idx = nextIdx; showSummary = finished; show(); };
            } else {
              host.querySelector("#hw-bmsg").textContent = "Not quite — tap a word to move it.";
            }
          }
        });
      };
      paint();
    };
    show();
  }

  function compactStrokes(strokes) {
    const keep = (strokes || []).slice(-12), per = Math.floor(144 / Math.max(1, keep.length)) - 1; // 144 points a character, shared by its strokes: smooth curves, and all 17 characters stay well under the Sheet's 40 KB limit
    return keep.map(s => {
      if (!Array.isArray(s) || !s.length) return [];
      const step = Math.max(1, Math.ceil((s.length - 1) / per));
      const out = [];
      for (let k = 0; k < s.length; k += step) out.push([Math.round(s[k][0]), Math.round(s[k][1])]);
      const last = s[s.length - 1];
      if (out.length && (out[out.length - 1][0] !== Math.round(last[0]) || out[out.length - 1][1] !== Math.round(last[1]))) {
        out.push([Math.round(last[0]), Math.round(last[1])]);
      }
      return out;
    }).filter(s => s.length > 0);
  }

  function mountTrace(host, list, pk) {
    if (!host || !list || !list.length) return;
    if (!hwTraceCh || !list.includes(hwTraceCh)) hwTraceCh = list[0];
    const saved = pk ? hwOf(pk, "trace") : {};
    const charStrokes = Object.assign({}, saved.chars || {});
    const touched = new Set(Array.isArray(saved.touched) ? saved.touched : Object.keys(charStrokes).filter(c => (charStrokes[c] || []).length));
    const lbl = ch => /^[a-z]$/.test(ch) ? ch.toUpperCase() + ch : ch;
    host.innerHTML = `<div class="row" style="justify-content:space-between"><p class="say">Tap a letter or number, then trace it with your finger:</p><span class="lbl" id="hw-trst">Traced: ${touched.size}/${list.length}</span></div>
      <div class="chips">${list.map(ch => `<button class="chip" data-hwtr="${esc(ch)}" aria-pressed="${ch === hwTraceCh}">${esc(lbl(ch))}${touched.has(ch) ? " ✓" : ""}</button>`).join("")}</div>
      <div style="margin:8px 0"><canvas id="hw-cv" class="hw-cv" aria-label="Tracing board"></canvas></div>
      <div class="row"><button class="btn ghost sm" id="hw-th">🔊 Hear it</button><button class="btn ghost sm" id="hw-tc">Clear</button></div>`;
    const cv = host.querySelector("#hw-cv"), wrap = cv.parentNode;
    let strokes = Array.isArray(charStrokes[hwTraceCh]) ? clone(charStrokes[hwTraceCh]) : [], cur = null;
    const geom = h => { const top = .1 * h, base = .64 * h, span = base - top; return { top, base, span, mid: base - .72 * span, bot: base + .3 * span }; };
    const seg = (x, a, b) => { x.strokeStyle = "#1D4ED8"; x.lineWidth = 8; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
    const paint = () => {
      const w = Math.min(600, wrap.clientWidth || 300), h = Math.max(190, Math.round(w * .48)), d = window.devicePixelRatio || 1;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px";
      const x = cv.getContext("2d"), g = geom(h); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      [[g.top, "#94A3B8", []], [g.mid, "#94A3B8", [8, 8]], [g.base, "#E11D48", []], [g.bot, "#94A3B8", []]].forEach(([y, c, dash]) => { x.strokeStyle = c; x.lineWidth = 2; x.setLineDash(dash); x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); });
      x.setLineDash([]); x.fillStyle = "#CBD5E1"; x.textBaseline = "alphabetic"; x.font = `${g.span / .72}px sans-serif`;
      if (/^[a-z]$/.test(hwTraceCh)) { x.fillText(hwTraceCh.toUpperCase(), w * .12, g.base); x.fillText(hwTraceCh, w * .56, g.base); }
      else { x.fillText(hwTraceCh, w * .22, g.base); x.fillText(hwTraceCh, w * .62, g.base); }
      strokes.forEach(s => { if (s.length === 1) seg(x, s[0], [s[0][0] + .1, s[0][1]]); else for (let j = 1; j < s.length; j++) seg(x, s[j - 1], s[j]); });
    };
    const saveTrace = () => {
      if (!pk) return;
      if (strokes.length) {
        charStrokes[hwTraceCh] = compactStrokes(strokes);
        touched.add(hwTraceCh);
      } else {
        delete charStrokes[hwTraceCh];
        touched.delete(hwTraceCh);
      }
      const stEl = host.querySelector("#hw-trst");
      if (stEl) stEl.textContent = `Traced: ${touched.size}/${list.length}`;
      host.querySelectorAll("[data-hwtr]").forEach(b => {
        const ch = b.dataset.hwtr;
        b.textContent = lbl(ch) + (touched.has(ch) ? " ✓" : "");
      });
      const doneAll = touched.size >= list.length;
      saveHw(pk, "trace", {
        chars: charStrokes,
        touched: [...touched],
        best: touched.size,
        n: list.length,
        done: doneAll
      }, doneAll ? "write" : "");
    };
    const sayCh = ch => (/^[a-z]$/.test(ch) ? playSound(ch === "q" ? "k" : ch) : speak(ch));
    const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cur = [pt(e)]; strokes.push(cur); seg(cv.getContext("2d"), cur[0], [cur[0][0] + .1, cur[0][1]]); });
    cv.addEventListener("pointermove", e => { if (!cur) return; const p = pt(e), a = cur[cur.length - 1]; cur.push(p); seg(cv.getContext("2d"), a, p); });
    const end = () => { if (cur) { cur = null; saveTrace(); } }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    if (hwRZ) removeEventListener("resize", hwRZ);
    hwRZ = () => { if (!cv.isConnected) { removeEventListener("resize", hwRZ); hwRZ = null; return; } paint(); };
    addEventListener("resize", hwRZ);
    host.querySelectorAll("[data-hwtr]").forEach(b => b.onclick = () => {
      hwTraceCh = b.dataset.hwtr;
      strokes = Array.isArray(charStrokes[hwTraceCh]) ? clone(charStrokes[hwTraceCh]) : [];
      cur = null;
      host.querySelectorAll("[data-hwtr]").forEach(x => x.setAttribute("aria-pressed", x === b));
      paint(); sayCh(hwTraceCh);
    });
    host.querySelector("#hw-th").onclick = () => sayCh(hwTraceCh);
    host.querySelector("#hw-tc").onclick = () => { strokes = []; cur = null; paint(); saveTrace(); };
    paint();
  }

  function hwCss() {
    if (document.getElementById("hw-css")) return;
    const st = document.createElement("style"); st.id = "hw-css";
    st.textContent = `
.hw-q{font:700 20px var(--read);margin:6px 0}
.hw-opts{display:grid;grid-template-columns:1fr;gap:8px;margin:10px 0}@media(min-width:520px){.hw-opts{grid-template-columns:1fr 1fr}}
.hw-opt{min-height:52px;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 19px var(--read);cursor:pointer;text-align:center}
.hw-opt.ok{background:#DCFCE7!important;border-color:#16A34A!important}.hw-opt.ok::after{content:" ✓"}
.hw-opt.no{background:#FEE2E2!important;border-color:#DC2626!important}.hw-opt.no::after{content:" ✗"}
.hw-pics{grid-template-columns:repeat(2,1fr)}@media(min-width:600px){.hw-pics{grid-template-columns:repeat(4,1fr)}}
.hw-picopt{padding:8px;display:grid;place-items:center}.hw-picopt .pic{display:block;width:100%;max-width:130px;aspect-ratio:1;background-repeat:no-repeat;border-radius:10px;background-color:#fff}
.hw-done{background:var(--paper);border-radius:14px;padding:12px;text-align:center;display:grid;gap:8px;justify-items:center}
.hw-sc{font:800 34px var(--display);color:var(--green)}
.hw-bline,.hw-pool{display:flex;flex-wrap:wrap;gap:8px;min-height:54px;padding:8px;border:2px dashed var(--line);border-radius:12px;margin:6px 0;align-items:center}
.hw-pool{border-style:solid;background:var(--paper)}
.hw-wt{min-height:44px;padding:6px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);font:600 18px var(--read);cursor:pointer}
.hw-cv{touch-action:none;background:#fff;border:2px solid var(--line);border-radius:12px;display:block;max-width:100%}
.hw-ta{width:100%;min-height:110px;font:600 18px/1.5 var(--read);padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);resize:vertical}
.hw-checks{display:grid;gap:4px;margin:4px 0;padding-left:18px;font-size:15px;color:var(--muted)}
.hw-box{border-top:2px solid var(--paper);padding-top:10px;margin-top:4px;display:grid;gap:8px}
.hw-scrow{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.hw-scpill{font:700 13px var(--display);background:var(--paper);border:1px solid var(--line);border-radius:999px;padding:2px 8px;color:var(--ink)}
.chip[aria-pressed="true"]{background:var(--ink);color:#fff;border-color:var(--ink)}`;
    document.head.appendChild(st);
  }

  window.childView = () => {
    hwCss();
    if (!gotKids) return `<div class="wrap"><div class="panel"><p class="big">Opening…</p></div></div>`;
    if (!myKid) return `<div class="wrap"><div class="panel kidhi" style="max-width:520px;margin:0 auto;width:100%"><h2>Hello! 👋</h2><p class="big">Type your code.</p>
      <form id="kform" class="row" autocomplete="off"><input id="kcode" class="knote" style="font:800 clamp(24px,7vw,34px) var(--display);text-align:center;letter-spacing:.06em;flex:1 1 280px;min-width:0" autocapitalize="characters" spellcheck="false" aria-label="Your code" placeholder="CAT RED 47">
      <button class="btn" type="submit" style="font-size:24px">Go ▶</button></form><p class="gmsg" id="kmsg" role="status" style="color:var(--rose)">${esc(loginMsg)}</p>
      ${(!db || hasApi() || owner) ? `<div class="row" style="justify-content:flex-end;margin-top:6px"><button type="button" class="linkbtn" data-teacher-enter="1">👩‍🏫 Teacher sign in</button></div>` : ""}</div></div>`;

    const k = KIDS.find(x => x.id === myKid), i = kidLevel(myKid);
    const act = activeForKid(myKid), u = act.u, part = act.part, pk = partKey(act.unit, part);
    const stars = (src().stars || {})[myKid] || 0, note = (src().notes || {})[myKid] || "", done = kidData().done || {};
    const savedWrite = ((kidData().writing || {})[pk]) || "";
    const ok = okOf(myKid), todo = left();
    const tick = id => {
      const st = taskState(done, ok, pk, id);
      return st === "ok"
        ? `<span class="btn kdone" style="background:var(--green);border-color:var(--green);color:#fff;cursor:default">Done ✓</span>`
        : `<button class="btn ${st === "wait" ? "" : "ghost"} kdone" data-done="${id}" aria-pressed="${st === "wait"}">${st === "wait" ? "⏳ Teacher checks" : "I did it"}</button>`;
    };

    if (kKey !== myKid + "|" + pk) { kKey = myKid + "|" + pk; kStep = null; }
    const ex = String((u.sound && u.sound[2]) || "").split(/[,/]/).map(s => s.trim()).filter(Boolean);
    const T = [];

    if (part === "A") {
      T.push([
        "words", "🖼 My words",
        `<p class="say">Tap each picture. Listen, then say it two times.</p>
         <div class="wgrid">${u.words.map((x, j) => `<button class="wcard" data-say="${esc(x[0])}">${picHTML(u, j, x[1])}<b>${esc(x[0])}</b></button>`).join("")}</div>
         ${i === 2 && u.stretch && u.stretch.length ? `<p class="say">Extra challenge words:</p><div class="chips">${u.stretch.map(t => `<button class="chip t3" data-say="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
         <div class="hw-box"><b>🎮 Quick match</b><div id="hw-wmatch"></div></div>`
      ]);
      T.push([
        "wb", "🧩 Workbook practice",
        `<p class="say">Solve these ${esc(u.label)} exercises right here on your tablet.</p>
         <div id="hw-wb"></div>`
      ]);
      if (u.book === "ff3") {
        const flSaved = hwOf(pk, "fluency");
        T.push([
          "read", "📖 Read & check",
          `${flSaved.done ? `<p class="pill go" style="justify-self:start">✅ Best reading: ${flSaved.bestPct || flSaved.pct}%${flSaved.wpm ? ` · ${flSaved.wpm} wpm` : ""}</p>` : ""}
           <div id="hw-fluency"></div>
           <div class="hw-box"><b>${i === 2 ? "Check understanding & fix the mistakes" : "Check understanding"}</b><div id="hw-read"></div></div>`
        ]);
      }
      const spA = textForTier(u.speakA, i);
      T.push([
        "speak", "🗣 Say it",
        `<p class="big">${esc(spA)}</p>
         <div class="hw-box"><b>🎤 Voice check (tap &amp; say it aloud)</b><div id="hw-vc"></div></div>
         ${u.dialogue ? `<div class="hw-box"><b>Listen to an example (${esc(u.dialogue[0])})</b>${u.dialogue[1].map(([who, line]) => `<button class="btn ghost sm" style="text-align:left;justify-self:start" data-say="${esc(line)}">🔊 <b>${esc(who)}:</b> ${esc(line)}</button>`).join("")}</div>` : ""}`
      ]);
    } else {
      const letterRow = u.letters && u.letters.length
        ? `<p class="say">Tap each letter to hear its sound:</p><div class="chips">${u.letters.map(l => `<button class="chip" data-snd="${esc(l)}">🔊 ${esc(l.toUpperCase() + l)}</button>`).join("")}</div>`
        : "";
      const numRow = u.numbers && u.numbers.length
        ? `<p class="say">Numbers:</p><div class="chips">${u.numbers.map(num => `<button class="chip" data-say="${esc(num)}">${esc(num)}</button>`).join("")}</div>`
        : "";
      T.push([
        "sound", "🔤 Letters & sounds: " + esc(u.sound[0]),
        `<p class="say">${esc(u.sound[1])}</p>${letterRow}
         <div class="chips">${ex.map(t => `<button class="chip" data-say="${esc(t)}">${esc(t)}</button>`).join("")}</div>${numRow}
         <div class="hw-box"><b>🧩 Sound practice</b><div id="hw-phon"></div></div>`
      ]);
      const wr = textForTier(u.write, i);
      if (u.book === "ffs") {
        T.push([
          "write", "✏️ Trace it",
          `<p class="say">${esc(wr)}</p><div id="hw-trace"></div>`
        ]);
      } else {
        T.push([
          "write", "✏️ Write it",
          `<div class="hw-box" style="border-top:0;padding-top:0;margin-top:0"><b>Step 1 · Build sentences</b><div id="hw-build"></div></div>
           <div class="hw-box"><b>Step 2 · Write on your tablet</b>
             <p class="say">${esc(wr)}</p>
             ${u.write_checks && u.write_checks.length ? `<ul class="hw-checks">${u.write_checks.map(c => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
             <textarea id="kwrite" class="hw-ta" placeholder="Write your sentences here…" aria-label="Your writing">${esc(savedWrite)}</textarea>
             <div class="row"><button class="btn ghost sm" id="hw-mbtn">Show example</button><span class="lbl" id="hw-wsaved">${savedWrite ? "Saved on this tablet ✓" : ""}</span></div>
             <p class="text" id="hw-mtxt" hidden>${esc(u.model || "")}</p>
           </div>`
        ]);
      }
      const spB = textForTier(u.speakB, i);
      T.push([
        "speak", "🗣 Say it",
        `<p class="big">${esc(spB)}</p>
         <div class="hw-box"><b>🎤 Voice check (tap &amp; say it aloud)</b><div id="hw-vc"></div></div>
         ${i > 0 && u.model ? `<div><button class="btn ghost sm" data-say="${esc(u.model)}">🔊 Hear a model</button></div>` : ""}`
      ]);
    }

    const all = [
      ...T,
      ["play", "🎮 Practice games", `<p class="say">All games for ${esc(u.label)} (${esc(u.title)}).</p>${todo ? `<button class="btn" disabled>🔒 Finish your homework first</button><p class="lbl">Your teacher checks each one. ${todo} still to go.</p>` : `<button class="btn" data-play="1">Let's practise →</button>`}`]
    ];
    if (kStep == null) { const f = T.findIndex(([id]) => taskState(done, ok, pk, id) === "todo"); kStep = f < 0 ? all.length - 1 : f; }
    kStep = Math.max(0, Math.min(kStep, all.length - 1));
    const [cid, ctitle, cbody] = all[kStep], last = kStep === all.length - 1;
    const dot = ([id, t], j) => {
      const st = id === "play" ? "" : taskState(done, ok, pk, id);
      return `<button class="kdot${st === "ok" ? " ok" : ""}" data-kgo="${j}" aria-current="${j === kStep ? "step" : "false"}" aria-label="${j + 1}: ${esc(t.replace(/^\S+\s/, "").replace(/:.*/, ""))}${st === "ok" ? ", done" : ""}">${st === "ok" ? "✓" : j + 1}</button>`;
    };
    const card = `<section class="ktask"><div class="row"><h3>${ctitle}</h3>${cid === "play" ? "" : tick(cid)}</div>${cbody}</section>
      <div class="row knav"><button class="btn ghost" data-kgo="${kStep - 1}" ${kStep ? "" : "disabled"}>← Back</button><div class="kdots">${all.map(dot).join("")}</div><button class="btn ghost" data-kgo="${kStep + 1}" ${last ? "disabled" : ""}>Next →</button></div>`;
    const [syncCls, syncText] = saveStatus();
    return `${pv ? `<div class="wrap"><p class="frame tip" style="margin:0"><b>👀 Preview: ${esc(k.nm)}'s page</b>This is what ${esc(k.nm)} sees after typing their code. Taps, ticks and scores here are not saved. <button class="btn sm" data-pvexit="1">← Back to teacher view</button></p></div>` : ""}
      <div class="wrap" style="--kc:${k.c}"><div class="panel kidhi"><div class="row"><h2>${k.nm}</h2><span class="kstars">⭐ ${stars}</span><button class="btn ghost sm" data-logout="1">Not me? Log out</button></div>
      <p class="lbl">${esc(BOOKS[act.book].short)} · ${esc(u.label)} · Part ${part} · ${esc(u.title)}</p>
      ${note ? `<p class="frame tip"><b>From your teacher</b>${esc(note)}</p>` : ""}
      <span class="sync ${syncCls}" id="kidSave" role="status">${esc(syncText)}</span></div>
      ${card}</div>`;
  };

  window.bindChild = v => {
    if (!CLIPS) fetch("phonics-sounds.json").then(r => r.json()).then(j => CLIPS = j).catch(() => {});
    v.querySelectorAll("[data-teacher-enter]").forEach(b => b.onclick = () => switchToTeacherMode());
    const f = $("#kform", v);
    if (f) {
      const inp = $("#kcode", v); setTimeout(() => { try { inp.focus(); } catch (e) {} }, 50);
      f.onsubmit = async e => {
        e.preventDefault(); const val = inp.value; if (!norm(val)) return;
        const h = await hashCode(val), msg = $("#kmsg");
        let r = null;
        if (hasApi()) {
          const go = f.querySelector("button"); if (go) go.disabled = true;
          msg.textContent = "Checking…";
          try { r = await store().kidLogin(h); } catch (err) {}
          if (go) go.disabled = false;
          if (!f.isConnected) return;
          if (r && r.error === "code") { msg.textContent = "Not quite. Try again!"; inp.select(); return; }
          if (r && r.error === "busy") { msg.textContent = "Too many tries. Wait 10 minutes, then try again."; return; }
          if (r && r.ok) takeKidReply(r.kid, r);
        } else if (!db && S.kidc && S.kidc.codes) {
          await ensureLocalKidsHashes();
        }
        const codes = (kidsDoc || {}).codes || {};
        const k = Object.keys(codes).find(id => codes[id] === h && KIDS.some(x => x.id === id));
        if (!k) { msg.textContent = hasApi() ? "Can't connect. Check the internet and try again." : "Not quite. Try again!"; inp.select(); return; }
        loginMsg = ""; inp.blur(); setKid(k, h);
        workPut({ byKid: { [k]: { seen: Date.now() } } });
        render(); cheer($(".kidhi h2")); speak("Hello! Let's learn English!");
      };
    }

    // Fixed when the page is drawn: the teacher may send a new unit while this one is still on screen.
    const kid = myKid, drawn = kid && activeForKid(kid), pk = drawn ? partKey(drawn.unit, drawn.part) : "";
    // Only text changed here is saved: newer writing from another tablet must not be replaced by this older box.
    const inPv = !!pv; let lastText = ($("#kwrite", v) || {}).value;
    const flushWritingNow = () => {
      const kw = $("#kwrite", v);
      if (kw && myKid) {
        if (kw.value !== lastText) {
          lastText = kw.value;
          const nowAt = Date.now();
          workPut({ byKid: { [myKid]: { writing: { [pk]: kw.value.slice(0, 1200) }, writingAt: { [pk]: nowAt }, at: nowAt } } });
        }
      }
    };

    const kgo = j => { flushWritingNow(); kStep = j; render(); scrollTo({ top: 0 }); };
    v.querySelectorAll("[data-kgo]").forEach(b => b.onclick = () => kgo(+b.dataset.kgo));
    v.querySelectorAll("[data-snd]").forEach(b => b.onclick = () => playSound(b.dataset.snd));
    v.querySelectorAll("[data-logout]").forEach(b => b.onclick = () => { flushWritingNow(); if (pv) return endPreview(); workFlush(); setKid(null); loginMsg = ""; render(); });
    document.querySelectorAll("[data-pvexit]").forEach(b => b.onclick = endPreview);
    v.querySelectorAll("[data-done]").forEach(b => b.onclick = () => {
      const id = pk + "." + b.dataset.done;
      const on = !(kidData().done || {})[id], nowAt = Date.now();
      workPut({ byKid: { [myKid]: { done: { [id]: on }, doneAt: { [id]: nowAt }, at: nowAt } } });
      if (on) cheer(b);
      render();
      if (on) {
        const at = kStep, kk = kKey;
        setTimeout(() => { if (S.view === "kid" && myKid && kKey === kk && kStep === at && (kidData().done || {})[id]) kgo(at + 1); }, 900);
      }
    });
    v.querySelectorAll("[data-play]").forEach(b => b.onclick = () => {
      if (left()) return;
      S.view = "skills"; S.sk.mod = ""; S.sk.tab = 0; save(); render(); scrollTo({ top: 0 });
    });

    if (!myKid) return;
    const u = drawn.u, lvl = kidLevel(myKid);
    mountWordMatch($("#hw-wmatch", v), u, pk);
    mountQuiz($("#hw-wb", v), u.wbA_ex || [], u, { pk, key: "wb", task: "wb" });
    const flHost = $("#hw-fluency", v);
    if (flHost && u.model) {
      if (window.CoachSpeech && CoachSpeech.mountFluency) {
        const prevFl = hwOf(pk, "fluency");
        CoachSpeech.mountFluency(flHost, {
          text: u.model,
          relaxed: lvl === 0,
          showWpm: lvl > 0,
          kidId: myKid,
          onDone: sc => {
            saveHw(pk, "fluency", {
              pct: sc.pct,
              wpm: sc.wpm || 0,
              bestPct: Math.max(prevFl.bestPct || 0, sc.pct),
              done: true
            }, "");
          }
        });
      } else {
        flHost.innerHTML = `<p class="text">${esc(u.model)}</p><div><button class="btn ghost sm" data-say="${esc(u.model)}">🔊 Read to me</button></div>`;
      }
    }
    const readHost = $("#hw-read", v);
    if (readHost) {
      const rq = [...(u.read_q || [])];
      if (lvl === 2 && u.fix && u.fix.length) {
        u.fix.slice(0, 3).forEach(([no, ok]) => rq.push({ html: `Fix the mistake: <s>${esc(no)}</s>`, ans: ok, opts: [ok, no] }));
      }
      mountQuiz(readHost, rq, u, { pk, key: "read", task: "read" });
    }
    mountQuiz($("#hw-phon", v), u.phon_ex || [], u, { pk, key: "phon", task: "sound" });
    mountTrace($("#hw-trace", v), u.trace || u.letters || [], pk);
    mountBuilder($("#hw-build", v), u.build || [], pk);
    const vcHost = $("#hw-vc", v);
    if (vcHost && window.mountVoiceCheck) {
      const phrases = [...(u.build || []), ...(u.dialogue ? u.dialogue[1].map(x => x[1]) : []), ...u.words.slice(0, 4).map(x => x[0])];
      const list = [...new Set(phrases)].slice(0, 5);
      const savedVc = hwOf(pk, "vc");
      mountVoiceCheck(vcHost, list, u.words.map(x => x[0]), {
        passed: Array.isArray(savedVc.passed) ? savedVc.passed : [],
        onProgress: passedArr => {
          const doneAll = passedArr.length >= list.length;
          saveHw(pk, "vc", {
            passed: passedArr,
            n: list.length,
            best: Math.max(savedVc.best || 0, passedArr.length),
            last: passedArr.length,
            done: doneAll
          }, doneAll ? "speak" : "");
        }
      });
    }

    const kw = $("#kwrite", v);
    if (kw) {
      let wt = null;
      const saveWriteText = () => {
        if (inPv && !pv) return; // preview closed before the text was saved
        lastText = kw.value;
        const msg = $("#hw-wsaved", v);
        const nowAt = Date.now();
        const txt = kw.value.slice(0, 1200);
        const buildDone = !!(((((work.byKid || {})[kid] || {}).hw || {})[pk + ".build"]) || {}).done;
        const patch = { writing: { [pk]: txt }, writingAt: { [pk]: nowAt }, at: nowAt };
        if (buildDone && txt.trim().length >= 10) {
          patch.done = { [pk + ".write"]: true };
          patch.doneAt = { [pk + ".write"]: nowAt };
        }
        workPut({ byKid: { [kid]: patch } });
        if (buildDone && txt.trim().length >= 10) syncCardProgressUI(pk, "write");
        if (msg && msg.isConnected) msg.textContent = pv ? "Preview only (not saved)" : "Saved on this tablet ✓";
      };
      kw.oninput = () => {
        const msg = $("#hw-wsaved", v);
        if (msg) msg.textContent = "Saving…";
        clearTimeout(wt);
        wt = setTimeout(saveWriteText, 400);
      };
      kw.onblur = () => { if (kw.value !== lastText) { clearTimeout(wt); saveWriteText(); } };
    }
    const mb = $("#hw-mbtn", v), mt = $("#hw-mtxt", v);
    if (mb && mt) mb.onclick = () => { mt.hidden = !mt.hidden; mb.textContent = mt.hidden ? "Show example" : "Hide example"; };
  };

  function startPreview(k) {
    pvSaved = { skills: structuredClone(S.skills || {}), sk: structuredClone(S.sk || {}), view: S.view };
    pv = k; work = {}; myKid = k; now = { ffs: structuredClone(S.ffs), ff3: structuredClone(S.ff3) }; gotKids = true;
    document.body.classList.add("child");
    S.sk = Object.assign({ tab: 0 }, S.sk, { kid: k, mod: "" });
    S.skills = { [k]: structuredClone((pvSaved.skills || {})[k] || {}) };
    S.view = "kid"; render(); scrollTo({ top: 0 });
  }
  window.startPreview = startPreview;
  function endPreview() {
    const o = pvSaved || {}; pv = null; myKid = null; work = {}; pvSaved = null; document.body.classList.remove("child");
    S.skills = o.skills || S.skills; S.sk = o.sk || S.sk; S.view = o.view || "unit"; save(); render(); scrollTo({ top: 0 });
    if (hasApi()) { apiTeacherLoad(); return; }
    tick(); if (typeof flush === "function") flush();
  }

  /* ---------- teacher ---------- */
  let started = false;

  // Every teacher call to the Sheet waits its turn, so an old reply can never undo a newer change.
  // tPend = changes not sent yet, tFly = changes being sent. Both stay in localStorage until the Sheet confirms.
  const inTurn = job => (tLine = tLine.then(job, job));
  const keepPending = () => store().setTeacherPending(mergeInto(clone(tFly || {}), tPend));
  const teacherLater = ms => { clearTimeout(tT); tT = setTimeout(() => (apiLoaded && Object.keys(tPend).length ? teacherFlush() : apiTeacherLoad()), ms); };
  const sheetMsg = (t, cls) => { if (role === "teacher") setSync(t, cls); };

  window.teacherPatch = patch => {
    mergeInto(tPend, clone(patch)); keepPending();
    if (store().pin()) sheetMsg("Saving…"); else sheetMsg("Not saved to your Sheet: enter your PIN", "err");
    teacherLater(600);
  };

  // Say what went wrong and decide whether to try again. r = null means no answer (offline).
  function teacherFailed(r) {
    const e = r && r.error;
    if (e === "code") { store().setPin(""); pinMsg = "Wrong teacher PIN. Try again."; sheetMsg("Not saved to your Sheet: enter your PIN", "err"); return; }
    if (e === "size") { sheetMsg("Not saved to your Sheet: your records are too big for it. They are still on this device.", "err"); return; }
    if (e === "busy") { apiErr = "Too many wrong PINs. Trying again in a few minutes."; teacherLater(60000); }
    else { apiErr = "Can't reach your Sheet. Trying again…"; teacherLater(10000); }
    sheetMsg(Object.keys(tPend).length ? "Saved on this device only. " + apiErr : apiErr, "err");
  }

  let tLoading = null, picks = {}; // picks = the unit pickers before the teacher changed them
  const sameUnit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function apiTeacherLoad() {
    if (!hasApi() || !store().pin()) return Promise.resolve();
    return tLoading || (tLoading = inTurn(teacherLoadNow).finally(() => { tLoading = null; }));
  }
  async function teacherLoadNow() {
    const pin = store().pin();
    if (!pin) return;
    apiBusy = true;
    let r = null;
    try { r = await store().teacherLoad(pin); } catch (e) {}
    apiBusy = false;
    if (role !== "teacher" || pv) return;
    if (store().pin() !== pin) return teacherLoadNow(); // this answer was for an earlier PIN
    const gated = !!pageGate();
    if (!(r && r.ok)) {
      teacherFailed(r);
      if (gated || !store().pin()) redraw();
      return;
    }
    apiLoaded = true; apiErr = ""; S.synced = 1;
    if (r.now) {
      sent = r.now; store().setLocalNow(r.now);
      // The unit pickers follow the last Send, also from another device, unless the teacher has just chosen a unit here.
      if (r.now.at !== S.nowAt) { S.nowAt = r.now.at; ["ffs", "ff3"].forEach(b => { if (r.now[b] && sameUnit(S[b], picks[b])) { S[b] = clone(r.now[b]); picks[b] = clone(S[b]); } }); }
    }
    if (r.records) {
      REC.forEach(k => { S[k] = r.records[k] != null ? r.records[k] : (k === "ffv" ? 2 : {}); });
      mergeInto(S, clone(tPend));
    } else {
      tPend = mergeInto(clone(pick()), tPend); keepPending(); // new, empty Sheet: send everything
    }
    save();
    works._sheet = { byKid: {} };
    for (const kid of Object.keys(r.works || {})) works._sheet.byKid[kid] = store().saveLocalKidWork(kid, r.works[kid] || {});
    works._local = { byKid: store().localWorkMap() };
    sheetMsg("Synced with Google Sheet ✓", "on");
    tick();
    if (Object.keys(tPend).length) { sheetMsg("Saving…"); teacherLater(600); }
    if (gated) render(); else redraw();
  }

  const teacherFlush = (pin = store().pin()) => inTurn(async () => {
    if (!apiLoaded || !pin || !Object.keys(tPend).length) return;
    tFly = tPend; tPend = {};
    let r = null;
    try {
      const codes = (tFly.kidc || {}).codes || {}, hashed = {};
      for (const k in codes) hashed[k] = await hashCode(codes[k]);
      r = await store().teacherSave(pin, { patch: tFly, kids: { codes: hashed } });
    } catch (e) {}
    if (r && r.ok) tFly = null; else { tPend = mergeInto(tFly, tPend); tFly = null; }
    keepPending();
    if (!(r && r.ok)) { teacherFailed(r); if (role === "teacher" && !store().pin()) redraw(); }
    else if (Object.keys(tPend).length) teacherLater(600);
    else sheetMsg("Saved to Google Sheet ✓", "on");
  });

  function teacherStart() {
    if (hasApi()) { // load again on every return to teacher mode: a child may have used this device in between
      apiLoaded = false; tPend = tPend || store().teacherPending();
      picks = clone({ ffs: S.ffs, ff3: S.ff3 });
      apiTeacherLoad();
      if (!started) setInterval(() => {
        if (role === "teacher" && !pv && !document.hidden && (S.view === "ipads" || S.view === "progress")) apiTeacherLoad();
      }, 15000);
      started = true;
      return;
    }
    if (started) return; started = true;
    if (!db) {
      tick();
      return;
    }
    db.collection("work").onSnapshot(q => { works = {}; q.docs.forEach(d => works[d.id] = d.data()); tick(); }, () => {});
    db.collection("mine").onSnapshot(q => { mine = {}; q.docs.forEach(d => mine[d.id] = d.data()); tick(); }, () => {});
    db.doc("class/now").onSnapshot(s => { sent = (s.exists && s.data()) || null; if (sent && store()) store().setLocalNow(sent); if (S.view === "ipads" || S.view === "unit") redraw(); }, () => {});
    db.doc("class/kids").onSnapshot(s => { pubKids = (s.exists && s.data()) || {}; if (store()) store().setLocalKids(pubKids); tick(); }, () => {});
  }

  const redraw = () => { if (S.view === "skills" && S.sk && S.sk.mod && !pageGate()) return; if (!(document.activeElement && document.activeElement.matches("input, textarea"))) render(); };
  const kidc = () => S.kidc || {};

  function workOf(kid) {
    if (!db && store()) {
      const localMap = store().localWorkMap();
      const sheetW = works._sheet && works._sheet.byKid && works._sheet.byKid[kid];
      const localW = localMap && localMap[kid];
      const merged = store().mergeKidWork(sheetW || {}, localW || {});
      return Object.keys(merged).length ? [merged] : [];
    }
    const out = [];
    for (const uid in works) {
      const wv = works[uid] || {}, b = wv.byKid && wv.byKid[kid];
      if (b && typeof b === "object") out.push(b);
      else if (!wv.byKid && mine[uid] && mine[uid].kid === kid) out.push(wv);
    }
    return out;
  }

  function mergedWorkForKid(kid) {
    const list = workOf(kid);
    if (!list.length) return {};
    if (store()) return list.reduce((acc, item) => store().mergeKidWork(acc, item), {});
    return Object.assign({}, ...list);
  }

  async function buildKidsPayload() {
    const c = kidc(), d = { codes: {}, stars: {}, notes: {}, levels: {}, mods: {}, books: {}, ok: {} };
    for (const k of KIDS) {
      const o = (c.ok || {})[k.id] || {};
      d.ok[k.id] = {};
      for (const key in o) if (o[key] && /^[a-z0-9-]+\.[a-z]+$/.test(key)) d.ok[k.id][key] = 1;
      if ((c.codes || {})[k.id]) d.codes[k.id] = await hashCode(c.codes[k.id]);
      d.stars[k.id] = S.stars[k.id] || 0;
      d.notes[k.id] = ((c.notes || {})[k.id] || "").slice(0, 200);
      d.levels[k.id] = kidLevel(k.id);
      d.mods[k.id] = kidMods(k.id);
      d.books[k.id] = kidBook(k.id);
    }
    return d;
  }

  async function publishKids() {
    const d = await buildKidsPayload();
    if (store()) store().setLocalKids(d);
    if (!db && !hasApi()) { pubKids = d; return; }
    if (hasApi()) return; // the Sheet builds each child's row from the teacher records
    if (pubKids === null) return;
    if (pubBusy) { pubAgain = true; return; }
    pubBusy = true;
    try {
      const strip = x => JSON.stringify({ codes: x.codes || {}, stars: x.stars || {}, notes: x.notes || {}, levels: x.levels || {}, mods: x.mods || {}, books: x.books || {}, ok: x.ok || {} });
      if (strip(d) !== strip(pubKids)) { await db.doc("class/kids").set(d); pubKids = d; }
    } catch (e) {}
    pubBusy = false;
    if (pubAgain) { pubAgain = false; publishKids(); }
  }

  function tick() {
    if (role !== "teacher" || pv) return;
    if (hasApi() && !apiLoaded) return;
    const online = !db || typeof merged === "undefined" || merged;
    if (online) {
      const codes = kidc().codes || {}, miss = KIDS.filter(k => !codes[k.id]);
      if (miss.length) {
        const taken = Object.values(codes).map(norm), add = {};
        miss.forEach(k => { const c = newCode(taken); taken.push(norm(c)); add[k.id] = c; });
        put({ kidc: { codes: add } });
      }
    }
    for (const k of KIDS) {
      for (const wv of workOf(k.id)) {
        const p = skillsPatch(S.skills[k.id], wv.skills);
        if (p) put({ skills: { [k.id]: p } });
      }
    }
    if (online) publishKids();
    if (S.view === "ipads") redraw();
  }
  window.ipadTick = tick;

  window.sendActiveNow = async btn => {
    if (hasApi() && !apiLoaded) await apiTeacherLoad();
    const payload = { ffs: { unit: S.ffs.unit, part: S.ffs.part }, ff3: { unit: S.ff3.unit, part: S.ff3.part }, at: Date.now() };
    if (hasApi()) {
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      const pin = store().pin(); let r = null;
      if (apiLoaded) try { r = await inTurn(() => store().teacherSave(pin, { now: payload })); } catch (e) {}
      if (!(r && r.ok)) {
        if (role !== "teacher") return;
        if (apiLoaded || !store().pin()) teacherFailed(r);
        if (!store().pin()) render();
        else if (btn) { btn.disabled = false; btn.textContent = "Not sent. Check the internet, then tap again."; }
        return;
      }
      sent = payload; picks = clone(payload); S.nowAt = payload.at; save(); store().setLocalNow(payload);
      if (btn && btn.isConnected) cheer(btn);
      render();
      return;
    }
    sent = payload;
    now = payload;
    if (store()) store().setLocalNow(payload);
    if (!db) {
      await ensureLocalKidsHashes();
      if (btn) cheer(btn);
      redraw();
      return;
    }
    return db.doc("class/now").set(payload).then(() => { sent = payload; if (btn) cheer(btn); redraw(); }, () => { if (btn) btn.textContent = "Not sent. Check the internet."; });
  };
  window.sentSummary = () => {
    const cur = sent || (store() && store().localNow());
    if (!cur || (!cur.ffs && !cur.ff3)) return "Nothing sent yet: tablets default to Starter Part A.";
    const a = trackState("ffs", cur), b = trackState("ff3", cur);
    return `Now on tablets — <b>FF Starter:</b> ${esc(a.u.label)} Part ${a.part} · <b>FF 3:</b> ${esc(b.u.label)} Part ${b.part}`;
  };

  /* ---------- teacher homework score summaries (for Tablets & Progress tabs) ---------- */
  function hwBadgesForPart(kid, pk) {
    const mw = mergedWorkForKid(kid), hw = mw.hw || {};
    const out = [];
    const add = (label, rec) => {
      if (!rec) return;
      if (rec.pct != null && rec.done) out.push(`${label} ${rec.bestPct || rec.pct}%`);
      else if (rec.n && (rec.best != null || rec.done)) out.push(`${label} ${rec.best != null ? rec.best : (rec.sc || 0)}/${rec.n}${rec.done ? " ✓" : ""}`);
      else if (rec.n && rec.i > 0) out.push(`${label} ${rec.i}/${rec.n}…`);
    };
    add("🖼", hw[pk + ".wmatch"]);
    add("🧩", hw[pk + ".wb"]);
    add("📖", hw[pk + ".fluency"]);
    add("❓", hw[pk + ".read"]);
    add("🔤", hw[pk + ".phon"]);
    add("🧱", hw[pk + ".build"]);
    add("✍️", hw[pk + ".trace"]);
    add("🎤", hw[pk + ".vc"]);
    return out;
  }

  window.hwSummaryForKid = (kid, unitId) => {
    const mw = mergedWorkForKid(kid), wr = mw.writing || {};
    const a = hwBadgesForPart(kid, partKey(unitId, "A"));
    const b = hwBadgesForPart(kid, partKey(unitId, "B"));
    const wTxt = (wr[partKey(unitId, "B")] || wr[partKey(unitId, "A")] || "").trim();
    const parts = [];
    if (a.length) parts.push("Part A: " + a.join(" · "));
    if (b.length) parts.push("Part B: " + b.join(" · "));
    if (wTxt) parts.push(`Writing: "${wTxt.slice(0, 60)}${wTxt.length > 60 ? "…" : ""}"`);
    return parts.join(" | ");
  };

  /* ---------- screens shown before any page: site not connected, PIN, first load ---------- */
  const notReady = () => !hasApi() && !window.claude && !!location.hostname &&
    !/^(localhost$|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]$)/.test(location.hostname);
  function pageGate() {
    const box = inner => `<div class="wrap"><div class="panel" style="max-width:520px;margin:0 auto">${inner}</div></div>`;
    if (notReady()) return box(`<h2>English Coach isn't ready yet</h2><p class="big">Ask your teacher when it opens.</p>`);
    if (role !== "teacher" || pv || !hasApi()) return "";
    const back = `<div class="row"><button type="button" class="linkbtn" data-go-kid="1">← Back to student login</button></div>`;
    if (!store().pin()) return box(`<h2>👩‍🏫 Teacher sign in</h2>
        <p>Enter your Teacher PIN to open your records and sync with your Google Sheet.</p>
        <form id="pinForm" class="row"><input id="pinInp" type="password" class="knote" placeholder="Teacher PIN" aria-label="Teacher PIN" style="flex:1 1 180px">
        <button class="btn" type="submit">Unlock</button></form>
        <p class="gmsg" role="status" style="color:var(--rose)">${esc(pinMsg)}</p>${back}`);
    // Editing before the first load could overwrite newer stars and marks in the Sheet.
    if (!S.synced) return box(`<h2>Opening your records…</h2><p class="big" role="status">${esc(apiErr || "Getting them from your Google Sheet.")}</p>${back}`);
    return "";
  }
  window.pageGate = pageGate;
  window.bindGate = v => {
    v.querySelectorAll("[data-go-kid]").forEach(b => b.onclick = () => switchToChildLogin());
    const pf = $("#pinForm", v);
    if (pf) pf.onsubmit = async e => {
      e.preventDefault();
      const val = ($("#pinInp", v).value || "").trim();
      if (!val) return;
      pinMsg = ""; apiErr = "";
      store().setPin(val); S.synced = 0; save(); // no records on screen until the Sheet accepts this PIN
      const loading = apiTeacherLoad();
      render(); await loading;
      if (!store().pin()) render();
    };
  };

  window.ipadsView = () => {
    const c = kidc();
    const ICON = { words: "🖼", wb: "🧩", read: "📖", sound: "🔤", write: "✏️", speak: "🗣" };
    const doneOf = kid => {
      const act = sentForKid(kid), pk = partKey(act.unit, act.part);
      const mw = mergedWorkForKid(kid), d = mw.done || {};
      const ok = (c.ok || {})[kid] || {};
      const badges = hwBadgesForPart(kid, pk);
      return `<div class="row">${tasksOf(kidLevel(kid), act.u, act.part).map(t => {
        const st = taskState(d, ok, pk, t);
        return `<button class="btn sm ${st === "todo" ? "ghost" : ""}" data-appr="${kid}" data-pk="${pk}" data-t="${t}" aria-pressed="${st === "ok"}" aria-label="${t}: ${st === "ok" ? "approved" : st === "wait" ? "says done, tap to approve" : "not done yet"}">${ICON[t] || "•"}${st === "ok" ? " ✓" : st === "wait" ? " ?" : ""}</button>`;
      }).join("")}</div>` +
      (badges.length ? `<div class="hw-scrow">${badges.map(b => `<span class="hw-scpill">${esc(b)}</span>`).join("")}</div>` : "");
    };
    const writingOf = kid => {
      const act = sentForKid(kid), pk = partKey(act.unit, act.part);
      const wr = mergedWorkForKid(kid).writing || {};
      const cur = (wr[pk] || "").trim();
      const others = Object.entries(wr).filter(([k, val]) => k !== pk && String(val || "").trim());
      return (cur ? `<div class="frame" style="margin-top:6px"><b>Saved tablet writing (${esc(act.u.label)} ${act.part})</b>${esc(cur)}</div>` : "") +
        (others.length ? `<details style="margin-top:6px"><summary class="lbl" style="cursor:pointer">Other saved writing (${others.length})</summary>${others.map(([k, val]) => `<div class="frame" style="margin-top:4px"><b>${esc(k)}</b>${esc(val)}</div>`).join("")}</details>` : "");
    };
    const seenOf = kid => {
      const t = +(mergedWorkForKid(kid).seen || 0);
      return t ? new Date(t).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "not yet";
    };
    const aNow = unitOf(S.ffs.unit), bNow = unitOf(S.ff3.unit);
    return `<div class="wrap"><div class="panel">
      <div class="row" style="justify-content:space-between">
        <h2>📲 Tablets &amp; child codes</h2>
        <div class="row">
          ${hasApi() ? `<button class="btn ghost sm" id="refreshWork">${apiBusy ? "Refreshing…" : "🔄 Refresh work"}</button>` : ""}
          <button class="btn ghost sm" data-go-kid="1">👦 Student login screen</button>
        </div>
      </div>
      ${!db && !hasApi() ? `<p class="frame tip"><b>Local preview mode</b>Student homework, scores and writing save on this browser across refreshes. Use <b>👦 Student login screen</b> to test a real child login, or connect Google Sheets in <code>config.js</code> for cross-tablet sync.</p>` : ""}
      <p>Each child types their code and solves this unit's interactive workbook exercises directly on their tablet. Scores and writing save automatically; once you approve every task (✓), Practice games unlock.</p>
      <div class="tw"><table><tr><th>Child &amp; book</th><th>Code</th><th>Stars</th><th>Last seen</th><th>Active homework &amp; scores</th><th>Note for child</th></tr>
      ${KIDS.map(k => {
        const act = sentForKid(k.id);
        return `<tr style="--kc:${k.c}"><td><b style="color:${k.c}">${k.nm}</b><br><span class="lbl">${esc(BOOKS[act.book].short)} · ${esc(act.u.label)} ${act.part}</span></td>
          <td><span style="font:800 22px var(--display);letter-spacing:.06em">${esc((c.codes || {})[k.id] || "…")}</span><br><button class="linkbtn" data-newcode="${k.id}">New code</button> · <button class="linkbtn" data-try="${k.id}">👀 Try as ${esc(k.nm)}</button></td>
          <td>⭐ ${S.stars[k.id] || 0}</td><td>${seenOf(k.id)}</td><td>${doneOf(k.id)}${writingOf(k.id)}</td>
          <td><input class="knote" data-knote="${k.id}" value="${esc((c.notes || {})[k.id] || "")}" placeholder="Short message" aria-label="Note for ${k.nm}"></td></tr>`;
      }).join("")}</table></div>
      <p class="lbl"><b>Active homework:</b> "?" means the child finished or tapped "I did it". Tap it to give a ✓ once you've checked the work. Practice games unlock when every task in the active part has a ✓.</p>

      <h3>Each child's level and Practice games</h3>
      <p>Every Practice game automatically follows that child's active unit.</p>
      <div class="cando">${KIDS.map(k => {
        const lv = kidLevel(k.id), on = kidMods(k.id);
        return `<section style="--kc:${k.c}"><h3>${k.nm}</h3><div class="seg" role="group" aria-label="${k.nm} level">${LEVELS.map((l, j) => `<button aria-pressed="${lv === j}" data-lvl="${k.id}" data-l="${j}">${l}</button>`).join("")}</div>
          <h4>Practice games</h4><div class="chips">${(window.SKILL_MODS || []).map(m => `<button class="chip" style="${on.includes(m.id) ? `border-color:${k.c};background:var(--card)` : "opacity:.45"}" aria-pressed="${on.includes(m.id)}" data-mod="${k.id}" data-m="${m.id}">${m.e} ${esc(m.n)}</button>`).join("")}</div></section>`;
      }).join("")}</div>
      <div class="row"><button class="btn ghost" id="copyCodes">Copy codes for parents</button><span class="lbl" id="codesCopied"></span></div>
      <p class="lbl">A new code logs that child out on every tablet until they type the new one.</p>

      <h3>Active units on the tablets</h3>
      <p>${sentSummary()}</p>
      <div class="row"><button class="btn" id="sendNow">📲 Send active units to tablets</button>
        <span class="lbl">FF Starter: ${esc(aNow.label)} ${S.ffs.part} · FF 3: ${esc(bNow.label)} ${S.ff3.part}</span></div>
      <p class="lbl">Practice quiz scores from the tablets fold into Skills and Progress, keeping each child's best mark.</p></div></div>`;
  };

  window.bindIpads = v => {
    v.querySelectorAll("[data-go-kid]").forEach(b => b.onclick = () => switchToChildLogin());
    const rf = $("#refreshWork", v);
    if (rf) rf.onclick = () => apiTeacherLoad();
    const b = $("#sendNow", v);
    if (b) b.onclick = () => sendActiveNow(b);
    v.querySelectorAll("[data-newcode]").forEach(x => x.onclick = () => {
      const k = x.dataset.newcode, codes = kidc().codes || {};
      put({ kidc: { codes: { [k]: newCode(Object.values(codes).map(norm)) } } }); tick(); render();
    });
    v.querySelectorAll("[data-appr]").forEach(x => x.onclick = () => {
      const k = x.dataset.appr, key = x.dataset.pk + "." + x.dataset.t;
      put({ kidc: { ok: { [k]: { [key]: ((kidc().ok || {})[k] || {})[key] ? 0 : 1 } } } }); tick(); render();
    });
    v.querySelectorAll("[data-try]").forEach(x => x.onclick = () => startPreview(x.dataset.try));
    v.querySelectorAll("[data-lvl]").forEach(x => x.onclick = () => {
      const k = x.dataset.lvl, l = +x.dataset.l;
      put({ kidc: { levels: { [k]: l }, mods: { [k]: LEVEL_MODS[l] } } }); tick(); render();
    });
    v.querySelectorAll("[data-mod]").forEach(x => x.onclick = () => {
      const k = x.dataset.mod, m = x.dataset.m, cur = kidMods(k);
      const next = cur.includes(m) ? cur.filter(y => y !== m) : [...cur, m];
      if (!next.length) return;
      put({ kidc: { mods: { [k]: next } } }); tick(); render();
    });
    v.querySelectorAll("[data-knote]").forEach(x => x.onchange = () => { put({ kidc: { notes: { [x.dataset.knote]: x.value.slice(0, 200) } } }); tick(); });
    const cp = $("#copyCodes", v);
    if (cp) cp.onclick = () => {
      const c = kidc().codes || {};
      const t = "English Coach: open the link, then type your code.\n" + KIDS.map(k => `${k.nm}: ${c[k.id] || ""}`).join("\n");
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => $("#codesCopied").textContent = "Copied ✓", () => $("#codesCopied").textContent = t.replace(/\n/g, " · "));
    };
  };
})();
