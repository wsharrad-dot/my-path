// Family page (home.html): save a finished test or homework to the Sheet through MPStore.
(function () {
  const g = globalThis;
  // The child chosen on parent.html, only when a family code is stored and the grade matches.
  function kid(grade) {
    try {
      if (!g.MPStore || !g.MPStore.familyCode()) return null;
      const k = JSON.parse(g.sessionStorage.getItem('mp-family-kid') || 'null');
      return k && k.sid && k.name && Number(k.grade) === Number(grade) ? { sid: k.sid, name: k.name || '' } : null;
    } catch (e) { return null; }
  }
  // 'saved' once the Sheet has it; 'code' means show the WhatsApp message instead. Never throws.
  async function send(kind, key, body, grade) {
    const k = kid(grade == null ? body && body.g : grade);
    if (!k) return 'code';
    let timer;
    // A request that hangs (captive portal, stalled server) must still end in the backup code.
    const timeout = new Promise((_, no) => { timer = setTimeout(() => no(new Error('timeout')), H.timeoutMs); });
    try { await Promise.race([g.MPStore.saveTest({ sid: k.sid, kind, key, at: body.at, body }), timeout]); return 'saved'; } catch (e) { return 'code'; } finally { clearTimeout(timer); }
  }
  const H = g.HomeSave = { kid, send, timeoutMs: 20000 };
})();
