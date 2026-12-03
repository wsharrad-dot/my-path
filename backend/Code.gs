// My Path backend. handle() is pure (node-testable); the rest is thin Apps Script glue.
var SAVE_TABLES = ['results', 'progress', 'reads'];
var COLS = ['id', 'grade', 'nameKey', 'week', 'savedAt', 'json'];

function handle(req, props, tables) {
  var same = function (a, b) { return String(a) === String(b); };
  var ok = function (given, secret) { return !!secret && same(given, secret); }; // unset secret never matches
  var parse = function (r) { return JSON.parse(r.json); };
  var newest = function (name, grade) {
    var m = tables.rows(name).filter(function (r) { return same(r.grade, grade); });
    return m.length ? parse(m[m.length - 1]) : null;
  };
  var badCode = { ok: false, error: 'code' };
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
      sh.appendRow(name === 'roster' || name === 'tv' ? ['grade', 'json'] : COLS);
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

function doPost(e) {
  var lock = LockService.getScriptLock(), locked = false, out;
  try {
    lock.waitLock(10000);
    locked = true;
    out = handle(JSON.parse(e.postData.contents), PropertiesService.getScriptProperties().getProperties(), sheetTables_());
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
