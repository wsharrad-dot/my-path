// My Path backend. handle() is pure (node-testable); the rest is thin Apps Script glue.
var SAVE_TABLES = ['results', 'progress', 'reads'];
var COLS = ['id', 'grade', 'nameKey', 'week', 'savedAt', 'json'];

function handle(req, props, tables, guard) {
  var same = function (a, b) { return String(a) === String(b); };
  var ok = function (given, secret) { return !!secret && same(given, secret); }; // unset secret never matches
  var parse = function (r) { return JSON.parse(r.json); };
  var memo = {}; // one Sheet read per tab per request (termResults loops over every result row)
  var rowsOf = function (name) { return memo[name] || (memo[name] = tables.rows(name)); };
  var newest = function (name, grade) {
    var m = rowsOf(name).filter(function (r) { return same(r.grade, grade); });
    return m.length ? parse(m[m.length - 1]) : null;
  };
  var badCode = { ok: false, error: 'code' };
  // same cleaning as MP.cleanName in logic.js, lower-cased
  var norm = function (n) { return String(n || '').replace(/\s+/g, ' ').trim().slice(0, 30).trim().toLowerCase(); };
  var newestFams = function () { // rows of the newest batch only; rows with no batch are the oldest batch
    if (memo.fams) return memo.fams;
    var rows = rowsOf('families').map(function (r) { return { code: r.code, j: parse(r) }; });
    var top = rows.reduce(function (b, r) { return String(r.j.batch || '') > b ? String(r.j.batch || '') : b; }, '');
    return (memo.fams = rows.filter(function (r) { return String(r.j.batch || '') === top; }));
  };
  var familyOf = function (code) { // newest row of the newest batch wins; codes compare trimmed, case-insensitive
    var c = String(code || '').trim().toLowerCase();
    if (!c) return null;
    var m = newestFams().filter(function (r) { return String(r.code).trim().toLowerCase() === c; });
    return m.length ? (m[m.length - 1].j.children || []) : null;
  };
  // a name with no sid on the row only counts when at most one name on that grade's newest roster cleans to it
  // and no other child of that grade in any family of the newest batch cleans to it either
  var nameUnique = function (name, grade) {
    var n = norm(name), same1 = 0;
    newestFams().forEach(function (f) { (f.j.children || []).forEach(function (c) { if (same(c.grade, grade) && norm(c.name) === n) same1++; }); });
    return same1 <= 1 && ((newest('roster', grade) || {}).names || []).filter(function (x) { return norm(x) === n; }).length <= 1;
  };
  var isKid = function (x, k) { // does result x (parsed json) belong to child k?
    if (x.sid) return same(x.sid, k.sid);
    return norm(x.name) === norm(k.name) && same(x.grade, k.grade) && nameUnique(k.name, k.grade);
  };
  // global counter: Apps Script has no client IP, so 20 bad codes pause every family for up to 10 minutes
  var busy = function () { return !!guard && guard.fails() >= 20; };
  var codeFail = function () { if (guard) guard.fail(); return badCode; };
  switch (req.action) {
    case 'roster':
      if (!ok(req.code, props.CLASS_CODE)) return badCode;
      return { ok: true, names: (newest('roster', req.grade) || {}).names || [] };
    case 'myResults':
      if (!ok(req.code, props.CLASS_CODE)) return badCode;
      return { ok: true, rows: tables.rows('results').filter(function (r) { return same(r.nameKey, req.nameKey); }).map(parse) };
    case 'save':
      if (!ok(req.code, props.CLASS_CODE)) return badCode;
      if (SAVE_TABLES.indexOf(req.table) < 0) return { ok: false, error: 'table' };
      var d = req.data || {}, savedAt = new Date().toISOString();
      tables.append(req.table, {
        id: req.id, grade: d.grade, nameKey: d.nameKey, week: d.week, savedAt: savedAt,
        json: JSON.stringify(Object.assign({}, d, { id: req.id, savedAt: savedAt }))
      });
      return { ok: true };
    case 'family':
      if (busy()) return { ok: false, error: 'busy' };
      var kids = familyOf(req.family);
      if (!kids) return codeFail();
      var all = tables.rows('results').map(parse), ov = {}, res = {}, mine = {};
      kids.forEach(function (k) { mine[k.sid] = 1; });
      tables.rows('overall').map(parse).forEach(function (o) { if (mine[o.sid]) ov[o.sid] = o; }); // own kids only; later row wins
      kids.forEach(function (k) {
        res[k.sid] = all.filter(function (x) { return isKid(x, k); });
      });
      return { ok: true, children: kids, overall: ov, results: res };
    case 'saveFamily':
      if (busy()) return { ok: false, error: 'busy' };
      var fk = familyOf(req.family);
      if (!fk) return codeFail();
      var kid = fk.filter(function (k) { return same(k.sid, req.sid); })[0];
      if (!kid) return badCode;
      if (SAVE_TABLES.indexOf(req.table) < 0) return { ok: false, error: 'table' };
      var fd = req.data || {}, at = new Date().toISOString();
      tables.append(req.table, {
        id: req.id, grade: kid.grade, nameKey: norm(kid.name), week: fd.week, savedAt: at,
        json: JSON.stringify(Object.assign({}, fd, { id: req.id, savedAt: at, name: kid.name, grade: kid.grade, sid: kid.sid }))
      });
      return { ok: true };
    case 'setOverall':
      if (!ok(req.pin, props.TEACHER_PIN)) return badCode;
      var oat = new Date().toISOString();
      (req.rows || []).forEach(function (o) {
        tables.append('overall', { id: o.sid, grade: o.grade, nameKey: '', week: req.term, savedAt: oat, json: JSON.stringify(o) });
      });
      return { ok: true };
    case 'setFamilies':
      if (!ok(req.pin, props.TEACHER_PIN)) return badCode;
      var fl = Array.isArray(req.families) ? req.families : [], seen = {}, codes = {}, valid = fl.length > 0;
      fl.forEach(function (f) {
        if (!f || !/^[A-Za-z]{6}$/.test(String(f.code)) || !Array.isArray(f.children) || codes[String(f.code).toLowerCase()]) { valid = false; return; }
        codes[String(f.code).toLowerCase()] = 1;
        f.children.forEach(function (c) {
          if (!c || !c.sid || !c.grade || !c.name || seen[c.sid]) { valid = false; return; }
          seen[c.sid] = 1;
        });
      });
      if (!valid) return { ok: false, error: 'families' };
      var batch = new Date().toISOString();
      fl.forEach(function (f) { tables.append('families', { code: f.code, json: JSON.stringify({ children: f.children, batch: batch }) }); });
      return { ok: true };
    case 'termResults':
      if (!ok(req.pin, props.TEACHER_PIN)) return badCode;
      if (!/^\d{4}-\d{2}-\d{2}/.test(String(req.since || ''))) return { ok: false, error: 'since' };
      var tk = [];
      newestFams().forEach(function (f) { (f.j.children || []).forEach(function (c) { tk.push(c); }); });
      var trows = [];
      tables.rows('results').forEach(function (r) {
        var x = parse(r), at = x.savedAt || (r.savedAt instanceof Date ? r.savedAt.toISOString() : String(r.savedAt)); // json string first: old cells may read back as Dates
        if (at < String(req.since)) return;
        var hit = tk.filter(function (k) { return isKid(x, k); });
        if (hit.length === 1) trows.push({ sid: hit[0].sid, grade: hit[0].grade, week: r.week, at: at, scores: x.scores });
      });
      return { ok: true, rows: trows };
    case 'saveTest':
      if (busy()) return { ok: false, error: 'busy' };
      var tf = familyOf(req.code);
      if (!tf) return codeFail();
      var tkid = tf.filter(function (k) { return same(k.sid, req.sid); })[0];
      if (!tkid) return { ok: false, error: 'kid' };
      var tb = req.body;
      if (!/^g[12]-[a-z0-9]+$/.test(String(req.key)) || (req.kind !== 'test' && req.kind !== 'hw') || !tb || typeof tb !== 'object' || !same(tb.g, tkid.grade) || isNaN(Date.parse(req.at))) return { ok: false, error: 'shape' };
      var tc = Object.assign({}, tb); // the child's name is never stored
      delete tc.n; delete tc.name;
      var tj = JSON.stringify(tc);
      if (tj.length > 20000) return { ok: false, error: 'shape' };
      tables.append('tests', { sid: tkid.sid, kind: req.kind, key: req.key, at: new Date(req.at).toISOString(), json: tj });
      return { ok: true };
    case 'testResults':
      if (!ok(req.pin, props.TEACHER_PIN)) return badCode;
      if (!/^\d{4}-\d{2}-\d{2}/.test(String(req.since || ''))) return { ok: false, error: 'since' };
      var trs = [];
      tables.rows('tests').forEach(function (r) {
        var tat = r.at instanceof Date ? r.at.toISOString() : String(r.at);
        if (tat < String(req.since)) return;
        var b = parse(r);
        delete b.n; // the child's name never leaves the backend
        trs.push({ sid: r.sid, kind: r.kind, key: r.key, at: tat, body: b });
      });
      return { ok: true, rows: trs };
    case 'teacher':
      if (!ok(req.pin, props.TEACHER_PIN)) return badCode;
      var out = { ok: true, tv: { g1: newest('tv', 1), g2: newest('tv', 2) } };
      SAVE_TABLES.forEach(function (t) {
        out[t] = tables.rows(t).filter(function (r) { return same(r.week, req.week); }).map(parse);
      });
      return out;
  }
  return { ok: false, error: 'action' };
}

function sheetTables_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tab = function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.appendRow(name === 'roster' || name === 'tv' ? ['grade', 'json'] : name === 'families' ? ['code', 'json'] : name === 'tests' ? ['sid', 'kind', 'key', 'at', 'json'] : COLS);
    }
    return sh;
  };
  return {
    rows: function (name) {
      var v = tab(name).getDataRange().getValues(), head = v.shift();
      return v.map(function (row) {
        var o = {};
        head.forEach(function (h, i) { o[h] = row[i]; });
        return o;
      });
    },
    append: function (name, obj) {
      var sh = tab(name);
      var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      // plain-text format first, so "007" or "=x" is stored as typed, not parsed
      if (sh.getLastRow() >= sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 1); // getRange doesn't grow the grid
      var r = sh.getRange(sh.getLastRow() + 1, 1, 1, head.length).setNumberFormat('@');
      r.setValues([head.map(function (h) { return obj[h] === undefined ? '' : obj[h]; })]);
    }
  };
}

// 20 bad family codes in one 10-minute bucket and family/saveFamily answer 'busy'.
function guard_() {
  var cache = CacheService.getScriptCache(), key = 'fails-' + Math.floor(Date.now() / 600000);
  return {
    fails: function () { return Number(cache.get(key)) || 0; },
    fail: function () { cache.put(key, String((Number(cache.get(key)) || 0) + 1), 600); }
  };
}

function doPost(e) {
  var lock = LockService.getScriptLock(), locked = false, out;
  try {
    lock.waitLock(10000);
    locked = true;
    out = handle(JSON.parse(e.postData.contents), PropertiesService.getScriptProperties().getProperties(), sheetTables_(), guard_());
  } catch (err) {
    out = { ok: false, error: 'server' };
  } finally {
    if (locked) lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'action' })).setMimeType(ContentService.MimeType.JSON);
}
