/* Client persistence & sync store for English Coach.
   Supports:
   1. Immediate localStorage caching on every device (so leaving/refreshing never wipes work).
   2. Google Sheet + Apps Script backend (when window.EC_API is configured) for cross-device tablet sync.
   3. Clean, non-destructive merge of child homework progress, scores, writing, and skills. */
(function () {
  const LS_NOW = "ec-ff-now-v1";
  const LS_KIDS = "ec-ff-kids-v1";
  const LS_WORK = "ec-ff-work-v1";
  const LS_UNSENT = "ec-ff-unsent-v1";
  const LS_TPEND = "ec-ff-tpend-v1";
  const SS_PIN = "ec-ff-pin-v1";
  const mem = {}; // stands in when the browser refuses localStorage

  const readJSON = (store, key, fallback) => {
    try {
      const raw = globalThis[store] && globalThis[store].getItem(key);
      return key in mem ? clone(mem[key]) : raw ? JSON.parse(raw) : fallback; // mem is newer: the last write was refused
    } catch (e) { return key in mem ? clone(mem[key]) : fallback; }
  };
  const writeJSON = (store, key, val) => {
    try { globalThis[store].setItem(key, JSON.stringify(val)); delete mem[key]; } catch (e) { mem[key] = clone(val); }
  };
  const clone = x => (x == null ? x : JSON.parse(JSON.stringify(x)));
  const num = v => (typeof v === "number" && isFinite(v) ? v : 0);

  // Merge two single-child work objects without losing higher best scores, completed ticks, or newer mid-exercise resume state.
  // merge-work:start
  function mergeKidWork(cur, inc) {
    cur = cur && typeof cur === "object" ? clone(cur) : {};
    inc = inc && typeof inc === "object" ? inc : {};
    cur.seen = Math.max(num(cur.seen), num(inc.seen));
    cur.at = Math.max(num(cur.at), num(inc.at));

    cur.done = cur.done && typeof cur.done === "object" ? cur.done : {};
    cur.doneAt = cur.doneAt && typeof cur.doneAt === "object" ? cur.doneAt : {};
    const incDone = inc.done && typeof inc.done === "object" ? inc.done : {};
    const incDoneAt = inc.doneAt && typeof inc.doneAt === "object" ? inc.doneAt : {};
    for (const k in incDone) {
      const tNew = num(incDoneAt[k] || inc.at);
      const tOld = num(cur.doneAt[k]);
      if (tNew >= tOld || (incDone[k] && !cur.done[k] && !tOld)) {
        cur.done[k] = !!incDone[k];
        if (tNew) cur.doneAt[k] = tNew;
      }
    }

    cur.writing = cur.writing && typeof cur.writing === "object" ? cur.writing : {};
    cur.writingAt = cur.writingAt && typeof cur.writingAt === "object" ? cur.writingAt : {};
    const incW = inc.writing && typeof inc.writing === "object" ? inc.writing : {};
    const incWAt = inc.writingAt && typeof inc.writingAt === "object" ? inc.writingAt : {};
    for (const pk in incW) {
      const tNew = num(incWAt[pk] || inc.at);
      const tOld = num(cur.writingAt[pk]);
      if (tNew >= tOld) {
        cur.writing[pk] = String(incW[pk] || "").slice(0, 1200);
        if (tNew) cur.writingAt[pk] = tNew;
      }
    }

    cur.hw = cur.hw && typeof cur.hw === "object" ? cur.hw : {};
    const incHw = inc.hw && typeof inc.hw === "object" ? inc.hw : {};
    for (const hk in incHw) {
      const a = cur.hw[hk] && typeof cur.hw[hk] === "object" ? cur.hw[hk] : {};
      const b = incHw[hk] && typeof incHw[hk] === "object" ? incHw[hk] : null;
      if (!b) continue;
      const newer = num(b.at) >= num(a.at);
      const out = clone(newer ? b : a);
      const best = Math.max(typeof a.best === "number" ? a.best : -1, typeof b.best === "number" ? b.best : -1);
      if (best >= 0) out.best = best;
      const bestPct = Math.max(typeof a.bestPct === "number" ? a.bestPct : -1, typeof b.bestPct === "number" ? b.bestPct : -1);
      if (bestPct >= 0) out.bestPct = bestPct;
      if (a.done || b.done) out.done = true;
      out.at = Math.max(num(a.at), num(b.at));
      cur.hw[hk] = out;
    }

    cur.skills = cur.skills && typeof cur.skills === "object" ? cur.skills : {};
    const incSk = inc.skills && typeof inc.skills === "object" ? inc.skills : {};
    cur.skills.mods = cur.skills.mods && typeof cur.skills.mods === "object" ? cur.skills.mods : {};
    const incMods = incSk.mods && typeof incSk.mods === "object" ? incSk.mods : {};
    for (const m in incMods) {
      const a = cur.skills.mods[m] || {}, b = incMods[m] || {};
      const best = Math.max(typeof a.best === "number" ? a.best : -1, typeof b.best === "number" ? b.best : -1);
      const newer = String(b.at || "") >= String(a.at || "");
      const row = clone(newer ? b : a);
      if (best >= 0) row.best = best;
      cur.skills.mods[m] = row;
    }
    if (incSk.diag && String(incSk.diag.at || "") >= String((cur.skills.diag || {}).at || "")) {
      cur.skills.diag = clone(incSk.diag);
    }

    return cur;
  }
  // merge-work:end

  async function post(action, body) {
    if (!globalThis.EC_API) throw new Error("offline");
    const text = JSON.stringify(Object.assign({ action }, body || {}));
    const res = await fetch(globalThis.EC_API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: text,
      keepalive: text.length < 20000, // lets a small save finish after the page closes (browsers cap this at 64 KB)
      signal: globalThis.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined
    });
    return res.json();
  }

  globalThis.ECStore = {
    hasApi: () => !!globalThis.EC_API,
    mergeKidWork,

    // Local device cache
    localNow: () => readJSON("localStorage", LS_NOW, null),
    setLocalNow: v => { if (v) writeJSON("localStorage", LS_NOW, v); },
    localKids: () => readJSON("localStorage", LS_KIDS, null),
    setLocalKids: v => { if (v) writeJSON("localStorage", LS_KIDS, v); },
    // Put one child's reply from the Sheet into the cache without touching the other children's rows.
    cacheKid(kid, slice) {
      const d = this.localKids() || {};
      for (const f in slice || {}) {
        d[f] = d[f] || {};
        if (slice[f] && kid in slice[f]) d[f][kid] = slice[f][kid]; else delete d[f][kid];
      }
      writeJSON("localStorage", LS_KIDS, d);
      return d;
    },
    // Work on this tablet that the Sheet hasn't confirmed yet (each change gets its own mark).
    unsent: kid => readJSON("localStorage", LS_UNSENT, {})[kid] || "",
    markUnsent: kid => {
      const u = readJSON("localStorage", LS_UNSENT, {});
      u[kid] = Date.now() + "-" + Math.random();
      writeJSON("localStorage", LS_UNSENT, u);
      return u[kid];
    },
    markSent: (kid, mark) => {
      const u = readJSON("localStorage", LS_UNSENT, {});
      if (u[kid] === mark) { delete u[kid]; writeJSON("localStorage", LS_UNSENT, u); }
    },
    // Teacher changes the Sheet hasn't confirmed yet.
    teacherPending: () => readJSON("localStorage", LS_TPEND, {}),
    setTeacherPending: p => writeJSON("localStorage", LS_TPEND, p),
    localWorkMap: () => readJSON("localStorage", LS_WORK, {}),
    localKidWork: kid => (readJSON("localStorage", LS_WORK, {})[kid]) || {},
    saveLocalKidWork: (kid, patchOrFull) => {
      if (!kid) return {};
      const all = readJSON("localStorage", LS_WORK, {});
      all[kid] = mergeKidWork(all[kid] || {}, patchOrFull || {});
      writeJSON("localStorage", LS_WORK, all);
      return all[kid];
    },

    // Teacher PIN (sessionStorage)
    pin: () => { try { return (globalThis.sessionStorage && sessionStorage.getItem(SS_PIN)) || ""; } catch (e) { return ""; } },
    setPin: p => { try { if (globalThis.sessionStorage) { if (p) sessionStorage.setItem(SS_PIN, p); else sessionStorage.removeItem(SS_PIN); } } catch (e) {} },

    // Apps Script RPC calls
    async kidLogin(codeHash) {
      return post("kidLogin", { codeHash });
    },
    async kidPull(kid, codeHash) {
      return post("kidPull", { kid, codeHash });
    },
    async kidSave(kid, codeHash, work) {
      return post("kidSave", { kid, codeHash, work });
    },
    async teacherLoad(pin) {
      return post("teacherLoad", { pin: pin || this.pin() });
    },
    async teacherSave(pin, payload) {
      return post("teacherSave", Object.assign({ pin: pin || this.pin() }, payload || {}));
    }
  };
})();
