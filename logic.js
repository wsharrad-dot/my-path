/* My Path: pure logic shared by the page and the Node tests. Classic script, no imports. */
(function () {
  const MP = {};

  MP.cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 30).trim();

  // Child handed over by the parent page (sessionStorage 'mp-family-kid'); null unless valid and for this grade.
  MP.familyKid = (raw, grade) => {
    let k; try { k = JSON.parse(raw); } catch (e) { return null; }
    const name = k && MP.cleanName(k.name);
    if (!(k && k.sid && name && Number(k.grade) === Number(grade))) return null;
    const kid = { sid: String(k.sid), grade: Number(k.grade), name };
    const sc = Object.fromEntries(Object.entries(k.scores && typeof k.scores === 'object' && !Array.isArray(k.scores) ? k.scores : {}).filter(([, s]) => Number.isInteger(s) && s >= 0 && s <= 3));
    if (Object.keys(sc).length) kid.scores = sc; // this week's finished check, so tips and Home don't redo it
    return kid;
  };

  // 0–1 right → fix, 2–3 right → further; start = first wrong answer, where remediation begins.
  MP.placeRubric = answers => {
    const score = answers.filter(Boolean).length;
    const miss = answers.indexOf(false);
    return { score, mode: score <= 1 ? 'fix' : 'further', start: miss < 0 ? null : miss };
  };

  // Live class results (source 'live', written by the sync) for this child, grade and week: {rubric: 0-3}.
  // Newest doc wins per rubric. Exact roster name only (nameKey is fuzzy: "Kid 1"/"Kid 2" share one);
  // a name that doesn't match just takes the full quick check.
  MP.liveScores = (docs, name, grade, week) => {
    const out = {}, norm = s => MP.cleanName(s).toLowerCase(); // same cleaning the name picker applies
    const mine = (docs || []).filter(d => d && d.source === 'live' && d.grade === grade && d.week === week && norm(d.name) === norm(name));
    mine.sort((a, b) => String(a.at).localeCompare(String(b.at))); // oldest first, so newer overwrite
    for (const d of mine) for (const [r, s] of Object.entries(d.scores || {})) if (Number.isInteger(s) && s >= 0 && s <= 3) out[r] = s;
    return out;
  };
  // The rubrics the quick check still has to ask: those without a live score.
  MP.checkRubrics = (rubrics, live) => rubrics.filter(r => !(live && r.id in live));
  // Placement for every rubric: a live score places it directly; the rest from the quick check marks.
  // list[i] = {r} (the rubric of check item i), marks[i] = right or wrong.
  MP.placeCheck = (rubrics, list, marks, live = {}) => Object.fromEntries(rubrics.map(r => [r.id, r.id in live
    ? { score: live[r.id], mode: live[r.id] <= 1 ? 'fix' : 'further', start: null }
    : MP.placeRubric(list.map((x, i) => x.r === r ? !!marks[i] : null).filter(v => v !== null))]));

  // Placement from a finished check's scores (rubricId -> 0-3); null unless every rubric has one.
  MP.placeFromScores = (rubrics, scores) => rubrics.every(r => scores && Number.isInteger(scores[r.id])) ? MP.placeCheck(rubrics, [], [], scores) : null;

  // Teacher view: a live row is left out only when one of the child's own results already shows every
  // live score (listed in its `live`, same value), so the child shows once, with their Path status.
  // A newer or changed live score keeps the live row.
  MP.dropCoveredLive = results => {
    const norm = s => MP.cleanName(s).toLowerCase();
    const own = results.filter(x => x.source !== 'live' && (x.live || []).length);
    const covered = l => own.some(o => norm(o.name) === norm(l.name) &&
      Object.entries(l.scores || {}).every(([r, s]) => o.live.includes(r) && (o.scores || {})[r] === s));
    return results.filter(x => x.source !== 'live' || !covered(x));
  };

  MP.buildPath = (pack, placements) => {
    const sets = pack.rubrics.map(r => ({ rubric: r.id, mode: placements[r.id].mode }));
    return [...sets.filter(s => s.mode === 'fix'), ...sets.filter(s => s.mode !== 'fix')];
  };

  MP.ladderNext = (state, correct) => {
    if (correct) return state.rung >= 5 ? { rung: 5, misses: 0, done: true } : { rung: state.rung + 1, misses: 0, done: false };
    const misses = state.misses + 1;
    return { rung: state.rung, misses, done: misses >= 2 };
  };

  // Groups spellings like Ahmad / Ahmed: keep the first letter, drop later vowels.
  MP.nameKey = name => {
    const s = String(name || '').toLowerCase().replace(/[^a-z؀-ۿ]/g, '');
    return s.slice(0, 1) + s.slice(1).replace(/[aeiouy]/g, '');
  };

  MP.groupNames = results => {
    const groups = new Map();
    for (const r of results) {
      const key = MP.nameKey(r.name);
      if (!groups.has(key)) groups.set(key, { key, names: [], results: [] });
      const g = groups.get(key);
      if (!g.names.includes(r.name)) g.names.push(r.name);
      g.results.push(r);
    }
    return [...groups.values()];
  };

  // Steps inside one set. Fix: See it, the fix items (hints, the last ones bare), then the ladder.
  MP.setSteps = (rubric, mode) => mode === 'fix'
    ? [{ kind: 'see' }, ...rubric.fix.map((_, i) => ({ kind: 'item', part: 'fix', i })), { kind: 'ladder' }]
    : rubric.further.map((_, i) => ({ kind: 'item', part: 'further', i }));
  MP.ladderItem = (rubric, rung) => rubric.ladder.find(it => it.rung === rung);

  // answer: option index (mc, frame), list of words (order), list of tiles (build), {word: picked word} (match).
  MP.isRight = (it, answer) => {
    // alt: other orders that are also good sentences (Dad can call Nell / Nell can call Dad).
    if (it.t === 'order') return Array.isArray(answer) && [it.words, ...(it.alt || [])].some(w => answer.join(' ') === w.join(' '));
    if (it.t === 'build') return Array.isArray(answer) && answer.join('').toLowerCase() === String(it.w).toLowerCase();
    if (it.t === 'match') return !!answer && it.words.every(w => answer[w] === w);
    if (it.any) return Number.isInteger(answer) && answer >= 0 && answer < it.o.length;
    return answer === it.a;
  };
  MP.tiles = it => (it.sound && it.sound.length ? it.sound : String(it.w).split(''));
  // A picture on only the right option would give the answer away.
  MP.optionPics = (it, pics) => Array.isArray(it.o) && it.o.every(o => pics[String(o).toLowerCase()]);

  // Sample plans for the inspection, until every child takes the real check. Each child gets a
  // different fix/further pattern; 1–2 fix sets first, then all-further, then 3 fixes; never all-fix.
  MP.mockPlans = (kids, ids, rnd = Math.random) => {
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const all = Array.from({ length: (1 << ids.length) - 1 }, (_, m) => ids.map((_, i) => !!(m >> i & 1))); // true = fix; all-fix left out
    const fixes = p => p.filter(Boolean).length;
    const order = [...shuffle(all.filter(p => fixes(p) >= 1 && fixes(p) <= 2)), ...all.filter(p => fixes(p) === 0), ...shuffle(all.filter(p => fixes(p) > 2))];
    const plans = {};
    kids.forEach((k, n) => {
      const pat = order[n % order.length];
      plans[k] = Object.fromEntries(ids.map((id, i) => {
        const right = pat[i] ? Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 2);
        return [id, MP.placeRubric(shuffle([0, 1, 2].map(j => j < right)))];
      }));
    });
    return plans;
  };

  // A rubric's items for one mode: the pack's own first, then the optional bank.
  MP.pool = (r, mode) => [...(r[mode] || []), ...((r.bank || {})[mode] || [])];
  // A child's exercises for one set: chosen from MP.pool by the child's name key (MP.nameKey), so the
  // teacher view and the child's own path pick the same ones. pack.seed is set per week so the class's
  // children don't repeat. Indexes are sorted so hinted items stay first.
  MP.pickItems = (r, mode, key, seed = 0) => {
    let h = 2166136261; // FNV-1a hash → mulberry32
    for (const c of `${key}|${r.id}|${mode}|${seed}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const rnd = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const idx = MP.pool(r, mode).map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx.slice(0, (r[mode] || []).length).sort((a, b) => a - b);
  };
  MP.itemsFor = (r, mode, key, seed) => { const pool = MP.pool(r, mode); return MP.pickItems(r, mode, key, seed).map(i => pool[i]); };

  // Map: islands 1..n, start 0, treasure n+1. In the check the kid lands on island k once rubric k is answered.
  MP.checkPos = (ci, counts) => {
    let pos = 0;
    for (const c of counts) { if (ci >= c) { pos++; ci -= c; } else return pos + ci / c; }
    return pos;
  };
  MP.mapStops = path => { const now = path.findIndex(s => !s.done); return path.map((s, i) => s.done ? 'done' : i === now ? 'now' : 'later'); };
  // Badge stars: a fix set by the sentence step reached (1–2 → 1, 3–4 → 2, 5 → 3); go-further sets are 3.
  MP.badgeStars = set => set.mode !== 'fix' ? 3 : set.top >= 5 ? 3 : set.top >= 3 ? 2 : 1;

  const ORAL_NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  const ORAL_SAME = [['to', 'two', 'too'], ['for', 'four'], ['i', 'eye'], ['there', 'their', 'theyre'], ['no', 'know'], ['sun', 'son'], ['see', 'sea'], ['be', 'bee'], ['by', 'buy', 'bye'], ['here', 'hear'], ['one', 'won'], ['eight', 'ate'], ['right', 'write'], ['so', 'sew'], ['ok', 'okay']];
  const ORAL_FILL = new Set(['um', 'uh', 'er', 'erm', 'hmm', 'mm', 'ah']);
  const oralNorm = w => { const t = String(w).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, ''); return /^\d+$/.test(t) && +t <= 20 ? ORAL_NUM[+t] : t; };
  function oralNear(a, b) { // one letter added, dropped or changed
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  // Words up to 5 letters must match exactly (hop is not hot, plate is not place); longer words allow one slip from the speech-to-text.
  function oralMatch(heard, word) {
    const h = oralNorm(heard), w = oralNorm(word);
    if (!h || !w) return false;
    if (h === w || ORAL_SAME.some(g => g.includes(h) && g.includes(w))) return true;
    return Math.max(h.length, w.length) >= 6 && oralNear(h, w);
  }
  // st = { at: next word, tries: {i: wrong phrases}, late: [read after a wrong try or skipped = misses], lost: [the mic missed it but the next words came] }
  // Called with the base state (all settled phrases) and one phrase; a partial phrase is re-run from the base each time, so nothing counts twice.
  function oralHear(words, st, text) {
    const s = { at: st.at, tries: { ...st.tries }, late: [...st.late], lost: [...st.lost] }, tried = new Set();
    for (const tok of String(text).split(/\s+/)) {
      if (s.at >= words.length) break;
      const t = oralNorm(tok);
      if (!t || ORAL_FILL.has(t)) continue;
      if (oralMatch(t, words[s.at])) { if (s.tries[s.at]) s.late.push(s.at); s.at++; continue; }
      // jump ahead only when the mic heard nothing for this word; a misread word keeps the wait
      const k = !s.tries[s.at] && [1, 2].find(d => words[s.at + d] !== undefined && oralMatch(t, words[s.at + d]));
      if (k) { for (let i = 0; i < k; i++) s.lost.push(s.at + i); s.at += k; if (s.tries[s.at]) s.late.push(s.at); s.at++; continue; }
      if (!tried.has(s.at)) { tried.add(s.at); s.tries[s.at] = (s.tries[s.at] || 0) + 1; }
    }
    return s;
  }
  const oralSkip = st => ({ ...st, late: [...st.late, st.at], at: st.at + 1 });
  MP.oralNorm = oralNorm; MP.oralMatch = oralMatch; MP.oralHear = oralHear; MP.oralSkip = oralSkip;

  // Read aloud score. words = the passage's words; st = the oralHear state (at = words reached; late and skipped = misses;
  // lost = the mic missed it but the next words came, so it counts as right). Unread words are not right. wpm: grade 2, mic reads only (secs > 0).
  MP.readScore = (words, st, secs, grade) => {
    const miss = new Set([...(st.late || []), ...(st.skipped || [])]), of = words.length;
    let right = 0;
    for (let i = 0; i < Math.min(st.at, of); i++) if (!miss.has(i)) right++;
    return { right, of, pct: of ? Math.round(right / of * 100) : 0, wpm: grade === 2 && secs > 0 ? Math.round(st.at / secs * 60) : null };
  };

  MP.RUBRICS ={ English: ['phonics', 'hfw', 'grammar', 'comp'] };
  MP.CLIPS = [];
  const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
  const SIZES = { check: [3, 3], fix: [3, 5], further: [3, 3] };

  function checkItem(it, at, pack, out) {
    const bad = m => out.push(`${at} ${m}`);
    if (!it || typeof it !== 'object') return bad('is not an item');
    if (!['mc', 'build', 'order', 'frame', 'match'].includes(it.t)) return bad(`unknown type ${it.t}`);
    if (!it.q) bad('needs a question');
    if (words(it.q) > (pack.grade === 1 ? 8 : 12)) bad('question too long');
    if (it.ar && words(it.ar) > 15) bad('arabic too long');
    if (it.pic && !pack.pics[it.pic]) bad(`missing picture ${it.pic}`);
    for (const s of it.sound || []) if (!MP.CLIPS.includes(s)) bad(`unknown sound ${s}`);
    if (it.t === 'mc' || it.t === 'frame') {
      const o = Array.isArray(it.o) ? it.o : [];
      if (o.length < 2) bad('needs 2+ options');
      // caps: capital-letter items, where Sam and sam are different answers.
      if (new Set(o.map(x => it.caps ? String(x) : String(x).toLowerCase())).size !== o.length) bad('duplicate option');
      if (it.any) { /* own-sentence rung: every option is right */ }
      else if (!Number.isInteger(it.a) || it.a < 0 || it.a >= o.length) bad('bad answer');
      else if (new RegExp(`\\b${String(o[it.a]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(it.q)) bad('gives away the answer');
    }
    if (it.t === 'frame' && !String(it.frame || '').includes('___')) bad('frame needs ___');
    if (it.t === 'build' && !it.w) bad('build needs w');
    if (it.t === 'order' && !(Array.isArray(it.words) && it.words.length >= 3)) bad('order needs 3+ words');
    if (it.t === 'match') {
      if (!(Array.isArray(it.words) && it.words.length >= 2)) bad('match needs 2+ words');
      else for (const w of it.words) if (!pack.pics[w]) bad(`missing picture ${w}`);
    }
  }

  // Returns a list of problems; [] means the pack can go live.
  MP.checkPack = pack => {
    const out = [];
    if (!pack || typeof pack !== 'object') return ['not a pack'];
    for (const f of ['key', 'title', 'subject']) if (!pack[f]) out.push(`missing ${f}`);
    if (![1, 2].includes(pack.grade)) out.push('grade must be 1 or 2');
    if (!pack.pics || typeof pack.pics !== 'object') { out.push('missing pics'); pack = { ...pack, pics: {} }; }
    if (pack.read !== undefined && !(typeof pack.read === 'string' && pack.read.trim() && pack.read.length < 1200)) out.push('read must be 1-1199 characters of text');
    const rubrics = Array.isArray(pack.rubrics) ? pack.rubrics : [];
    for (const id of MP.RUBRICS[pack.subject] || []) if (!rubrics.some(r => r && r.id === id)) out.push(`missing rubric ${id}`);
    if (!rubrics.length) out.push('no rubrics');
    for (const r of rubrics) {
      if (!r || !r.id || !r.name) { out.push('rubric needs id and name'); continue; }
      for (const [part, [lo, hi]] of Object.entries(SIZES)) {
        const list = Array.isArray(r[part]) ? r[part] : [];
        if (list.length < lo || list.length > hi) out.push(`${r.id}.${part} needs ${lo === hi ? lo : lo + '-' + hi}`);
        list.forEach((it, i) => checkItem(it, `${r.id}.${part}.${i}`, pack, out));
      }
      for (const part of ['fix', 'further']) ((r.bank || {})[part] || []).forEach((it, i) => checkItem(it, `${r.id}.bank.${part}.${i}`, pack, out));
      const see = r.see;
      if (!see || !see.text) out.push(`${r.id}.see missing`);
      else {
        if (words(see.text) > (pack.grade === 1 ? 8 : 12)) out.push(`${r.id}.see text too long`);
        if (see.pic && !pack.pics[see.pic]) out.push(`${r.id}.see missing picture ${see.pic}`);
        if (see.ar && words(see.ar) > 15) out.push(`${r.id}.see arabic too long`);
        for (const s of see.sound || []) if (!MP.CLIPS.includes(s)) out.push(`${r.id}.see unknown sound ${s}`);
      }
      const ladder = Array.isArray(r.ladder) ? r.ladder : [];
      if (ladder.map(it => it && it.rung).join() !== '1,2,3,4,5') out.push(`${r.id}.ladder needs rungs 1-5`);
      ladder.forEach((it, i) => checkItem(it, `${r.id}.ladder.${i}`, pack, out));
    }
    return out;
  };

  globalThis.MP = MP;
})();
