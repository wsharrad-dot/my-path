// My Path client for the Apps Script backend (backend/Code.gs).
(function () {
  const get = (s, k) => { try { return globalThis[s].getItem(k) || ''; } catch (e) { return ''; } };
  const set = (s, k, v) => { try { globalThis[s].setItem(k, v); } catch (e) { /* private mode: keep going */ } };

  // text/plain keeps the POST "simple" (no CORS preflight); Apps Script answers via a redirect fetch follows.
  async function post(action, body) {
    if (!globalThis.MP_API) throw new Error('offline');
    const res = await fetch(globalThis.MP_API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...body }),
    });
    return res.json();
  }
  const fail = r => { throw new Error(r.error || 'server'); };

  globalThis.MPStore = {
    code: () => get('localStorage', 'mp-code'),
    setCode: c => set('localStorage', 'mp-code', c),
    pin: () => get('sessionStorage', 'mp-pin'),
    setPin: p => set('sessionStorage', 'mp-pin', p),
    familyCode: () => get('localStorage', 'pp-family').trim(),
    setFamilyCode: c => set('localStorage', 'pp-family', c),

    async roster(grade) {
      const r = await post('roster', { code: this.code(), grade });
      if (r.ok) return r.names;
      if (r.error === 'code') return null;
      fail(r);
    },
    async myResults(nameKey) {
      const r = await post('myResults', { code: this.code(), nameKey });
      return r.ok ? r.rows : fail(r);
    },
    async save(table, id, data) {
      const r = await post('save', { code: this.code(), table, id, data });
      if (!r.ok) fail(r);
    },
    async family() {
      const family = this.familyCode();
      if (!family) return null;
      const r = await post('family', { family });
      if (r.ok) return r;
      if (r.error === 'code') return null;
      fail(r);
    },
    async saveFamily(sid, table, id, data) {
      const r = await post('saveFamily', { family: this.familyCode(), sid, table, id, data });
      if (!r.ok) fail(r);
    },
    async saveTest({ sid, kind, key, at, body }) {
      const r = await post('saveTest', { code: this.familyCode(), sid, kind, key, at, body });
      if (!r.ok) fail(r);
    },
    async teacher(week) {
      const r = await post('teacher', { pin: this.pin(), week });
      if (r.ok) return { tv: r.tv, results: r.results, progress: r.progress, reads: r.reads };
      if (r.error === 'code') return null;
      fail(r);
    },
  };
})();
