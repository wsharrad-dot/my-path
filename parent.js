// Parent page: pure helpers first (tested in parent.test.mjs), then the DOM wiring. Classic script.
(function (g) {
  const CIRC = 157.08; // 2 * PI * r(25) of the ring svg
  const num = v => typeof v === 'number' && isFinite(v);
  const P = {};

  // Newest (by `at`) result row of one week, or null.
  P.thisWeek = (rows, week) => (rows || []).filter(r => r && r.week === week)
    .reduce((best, r) => (!best || String(r.at) > String(best.at) ? r : best), null);

  // Lowest score; ties go to pack order. Name from the pack, else the id.
  P.weakest = (scores, rubrics) => {
    const ids = (rubrics && rubrics.length ? rubrics.map(r => r.id) : Object.keys(scores || {})).filter(id => num((scores || {})[id]));
    let best = null;
    for (const id of ids) if (best === null || scores[id] < scores[best]) best = id;
    if (best === null) return null;
    const r = (rubrics || []).find(x => x.id === best);
    return { id: best, name: r && r.name ? r.name : best };
  };

  // Input for PTips.pickTips: the teacher's term parts when present, else just this week's check.
  P.tipsInput = (overall, scores, checkPart) => {
    const e = overall && overall.english && overall.english.parts, s = overall && overall.science && overall.science.parts;
    if (e || s) return { english: e || {}, science: s || {} };
    const c = scores ? checkPart(scores) : null;
    return { english: num(c) ? { check: c } : {} };
  };

  // Is there anything to base tips on? (overall parts or a this-week check)
  P.hasTipData = (overall, scores) => !!((overall && ((overall.english && overall.english.parts) || (overall.science && overall.science.parts))) || (scores && Object.values(scores).some(num)));

  // "Updated 3 December", or '' when the date is missing or not a date.
  // Message on the code screen: 'busy' (too many bad codes), else a bad code only if one was typed or saved.
  P.codeMsg = (err, hadCode) => err === 'busy' ? 'Too many tries. Wait 10 minutes and try again.' : hadCode ? 'That code did not work. Check it and try again.' : '';

  P.updated = (at, fmt) => { const d = new Date(at); return at && !isNaN(d) ? 'Updated ' + fmt(d, { day: 'numeric', month: 'long' }) : ''; };

  P.ringDash = pct => `${(Math.min(100, Math.max(0, num(pct) ? pct : 0)) / 100 * CIRC).toFixed(2).replace(/\.?0+$/, '')} ${CIRC}`;

  // [before, skill, after] so the skill name can sit in its own <bdi> (no innerHTML).
  // Parentheses around the name go inside the isolated run so they cannot flip or split in RTL text.
  P.splitSkill = (text, skill) => {
    const wrapped = '(' + skill + ')', w = skill && text.includes(wrapped) ? wrapped : skill;
    const i = w ? text.indexOf(w) : -1;
    return i < 0 ? [text, '', ''] : [text.slice(0, i), w, text.slice(i + w.length)];
  };

  P.level = score => (score >= 2 ? 'star' : 'fix');

  // Same site as the family page, so the chosen child in sessionStorage carries on (iPad Safari).
  P.familyHref = grade => 'home.html#g' + grade;

  g.PParent = P;
  if (typeof document === 'undefined') return;

  // ---------- DOM ----------
  const root = document.getElementById('app');
  const st = { view: 'boot', tab: 'home', data: null, kid: 0, msg: '', packs: {} };

  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  };
  const svg = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  const kid = () => st.data && st.data.children[st.kid];
  const weekOf = k => g.MP_WEEK_OF && g.MP_WEEK_OF[k.grade];
  const resultOf = k => P.thisWeek(st.data.results[k.sid], weekOf(k));
  const stash = k => { try { sessionStorage.setItem('mp-family-kid', JSON.stringify({ sid: k.sid, grade: k.grade, name: k.name, scores: (resultOf(k) || {}).scores })); } catch (e) { /* private mode: the page asks for the name */ } };
  const famLink = (k, label) => h('a', { class: 'btn', href: P.familyHref(k.grade), onclick: () => stash(k) }, label); // same tab
  const handoff = k => {
    if (!weekOf(k)) return;
    stash(k);
    location.href = 'index.html#' + weekOf(k); // same tab: a new tab loses sessionStorage on iPad Safari
  };
  const loadPack = week => {
    if (!st.packs[week]) st.packs[week] = fetch('packs/' + week + '.json').then(r => r.json()).then(p => p.rubrics || null).catch(() => null);
    return st.packs[week];
  };

  async function load(typed) {
    st.view = 'boot'; render();
    try {
      const d = await g.MPStore.family();
      if (d) { st.data = d; st.kid = 0; st.view = 'main'; st.tab = 'home'; st.msg = ''; }
      else { st.data = null; st.view = 'code'; st.msg = P.codeMsg('', typed || g.MPStore.familyCode()); }
    } catch (e) { if (e && e.message === 'busy') { st.data = null; st.view = 'code'; st.msg = P.codeMsg('busy'); } else st.view = 'offline'; }
    render();
  }

  const greeting = () => { const hr = new Date().getHours(); return hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'; };
  const fmt = (d, o) => new Date(d).toLocaleDateString('en-GB', o);

  function ring(label, pct, cls, id) {
    const def = svg('linearGradient', { id });
    def.append(svg('stop', { offset: 0, 'stop-color': cls === 'eng' ? '#E3A15E' : '#6CC08C' }), svg('stop', { offset: 1, 'stop-color': cls === 'eng' ? '#9A5C2C' : '#2F7A4F' }));
    const s = svg('svg', { viewBox: '0 0 62 62', 'aria-hidden': 'true' });
    s.append(svg('defs', {}), svg('circle', { class: 'track', cx: 31, cy: 31, r: 25, fill: 'none', 'stroke-width': 8 }));
    s.firstChild.append(def);
    if (pct != null) s.append(svg('circle', { class: 'arc', cx: 31, cy: 31, r: 25, fill: 'none', stroke: `url(#${id})`, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-dasharray': P.ringDash(pct), transform: 'rotate(-90 31 31)' }));
    return h('div', { class: 'ring ' + cls }, s, h('div', {}, h('b', {}, pct == null ? 'not yet' : pct + '%'), h('small', {}, label)));
  }

  function weekCard(k, scores, rubrics) {
    const ids = (rubrics ? rubrics.map(r => r.id) : Object.keys(scores)).filter(id => num(scores[id]));
    const nameOf = id => (rubrics && (rubrics.find(r => r.id === id) || {}).name) || id;
    return h('section', { class: 'glass', 'aria-labelledby': 'wk' }, h('h2', { class: 'lab', id: 'wk' }, 'This week'),
      ids.map(id => {
        const sc = scores[id], star = P.level(sc) === 'star';
        return h('div', { class: 'sk ' + (star ? 'star' : 'fix') },
          h('div', { class: 'chip', 'aria-hidden': 'true' }, star ? '⭐' : '🔧'),
          h('div', { class: 't' }, nameOf(id), h('small', {}, star ? 'Ready to go further' : 'Needs practice')),
          h('div', { class: 'dots', role: 'img', 'aria-label': `${sc} of 3` }, [0, 1, 2].map(i => h('i', { class: i < sc ? 'on' : '' }))));
      }), h('p', { class: 'quiet' }, "Counts at your teacher's next update."));
  }

  function homeTab(k) {
    const ov = st.data.overall[k.sid], res = resultOf(k);
    const out = [
      h('section', { class: 'glass', 'aria-labelledby': 'ts' }, h('h2', { class: 'lab', id: 'ts' }, k.name, ' · term so far'),
        h('div', { class: 'rings' }, ring('English', ov && ov.english ? ov.english.pct : null, 'eng', 'ge'), ring('Science', ov && ov.science ? ov.science.pct : null, 'sci', 'gs')),
        (upd => upd && h('p', { class: 'upd' }, upd))(ov ? P.updated(ov.at, fmt) : "Shows after your teacher's next update.")),
      h('button', { class: 'cta', type: 'button', 'data-k': 'cta', disabled: !weekOf(k), onclick: () => handoff(k) },
        h('span', { class: 'play', 'aria-hidden': 'true' }, '▶'), h('span', {}, h('b', {}, res ? "This week's check" : "Do this week's check"), h('small', {}, weekOf(k) ? 'Sit with your child · 5 minutes' : 'This week is not set yet.'))),
    ];
    if (res && res.scores && Object.values(res.scores).some(v => typeof v === 'number' && isFinite(v))) {
      const box = h('div', {}); out.push(box);
      loadPack(weekOf(k)).then(rubrics => { if (kid() === k && st.tab === 'home') box.replaceWith(weekCard(k, res.scores, rubrics)); });
      box.append(weekCard(k, res.scores, null));
    } else out.push(h('section', { class: 'glass' }, h('h2', { class: 'lab' }, 'This week'), h('p', { class: 'quiet' }, 'No check yet this week.')));
    return out;
  }

  function tipsTab(k) {
    const res = resultOf(k), ov = st.data.overall[k.sid], scores = res && res.scores;
    const box = h('div', {});
    const fill = rubrics => {
      const weak = P.weakest(scores, rubrics), input = P.tipsInput(ov, scores, g.PScore.checkPart);
      const empty = !P.hasTipData(ov, scores);
      box.replaceChildren(...(empty ? [h('section', { class: 'glass' }, h('p', { class: 'quiet' }, 'Tips appear after this week\'s check or the next term update.'))]
        : g.PTips.pickTips(input, weak ? weak.name : '').map(t => {
          const [a, s, b] = P.splitSkill(t.ar, weak ? weak.name : '');
          const act = t.button === 'practice'
            ? famLink(k, t.label)
            : h('button', { class: 'btn', type: 'button', disabled: !weekOf(k), onclick: () => handoff(k) }, t.label);
          return h('section', { class: 'glass tip' }, h('p', { class: 'lab' }, t.subject === 'science' ? 'Science' : 'English'),
            h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, a, s && h('bdi', { dir: 'ltr' }, s), b), act);
        })));
    };
    fill(null);
    if (scores) loadPack(weekOf(k)).then(r => { if (kid() === k && st.tab === 'tips') fill(r); });
    return [box];
  }

  const linkCard = (k, title, text, label) => h('section', { class: 'glass' }, h('h2', { class: 'lab' }, title), h('p', { class: 'quiet' }, text), famLink(k, label));

  const TABS = [['home', '⌂', 'Home'], ['practice', '📚', 'Practice'], ['test', '✎', 'Test'], ['tips', '💡', 'Tips']];

  function main() {
    const k = kid(), many = st.data.children.length > 1;
    const body = st.tab === 'home' ? homeTab(k) : st.tab === 'tips' ? tipsTab(k)
      : st.tab === 'practice' ? [linkCard(k, 'Practice', "This week's practice is on the family page.", 'Open practice')]
      : [linkCard(k, 'Home test', "This week's home test is on the family page.", 'Open the test')];
    return [
      h('header', { class: 'hello' }, h('div', {}, h('small', {}, fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })), h('h1', {}, greeting(), ' ', h('span', { 'aria-hidden': 'true' }, '👋'))),
        h('details', { class: 'menu' }, h('summary', { 'aria-label': 'More' }, '⋯'),
          h('button', { type: 'button', onclick: () => { g.MPStore.setFamilyCode(''); st.data = null; st.view = 'code'; st.msg = ''; render(); } }, 'Change code'))),
      many && h('div', { class: 'seg', role: 'group', 'aria-label': 'Child' }, st.data.children.map((c, i) =>
        h('button', { type: 'button', 'data-k': 'kid' + i, 'aria-pressed': String(i === st.kid), onclick: () => { st.kid = i; render(); } }, c.name, ' · Grade ', c.grade))),
      h('main', { class: 'stack' }, body),
      h('nav', { class: 'tabbar', 'aria-label': 'Sections' }, TABS.map(([id, ic, label]) =>
        h('button', { type: 'button', 'data-k': 'tab' + id, 'aria-current': id === st.tab ? 'page' : false, onclick: () => { st.tab = id; render(); } },
          h('i', { 'aria-hidden': 'true' }, ic), label))),
    ];
  }

  function codeScreen() {
    const input = h('input', { id: 'code', name: 'code', type: 'text', autocomplete: 'off', autocapitalize: 'characters', autocorrect: 'off', spellcheck: 'false', required: true, 'aria-describedby': 'help' });
    return [h('main', { class: 'stack center' }, h('form', { class: 'glass', onsubmit: e => { e.preventDefault(); const c = input.value.trim(); if (c) { g.MPStore.setFamilyCode(c); load(c); } } },
      h('h1', {}, 'Welcome'), h('label', { class: 'lab', for: 'code' }, 'Family code'), input,
      h('p', { id: 'help', class: 'quiet' }, h('span', { dir: 'rtl', lang: 'ar' }, 'أدخل رمز العائلة من المعلّم'), h('br'), 'Enter the family code from your teacher.'),
      st.msg && h('p', { class: 'err', role: 'alert' }, st.msg),
      h('button', { class: 'cta solo', type: 'submit' }, h('b', {}, 'Enter'))))];
  }

  function render() {
    const was = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-k');
    root.replaceChildren(...(st.view === 'main' ? main()
      : st.view === 'code' ? codeScreen()
      : st.view === 'offline' ? [h('main', { class: 'stack center' }, h('section', { class: 'glass' }, h('h1', {}, 'No connection'), h('p', { class: 'quiet' }, 'We could not reach the school server.'), h('button', { class: 'cta solo', type: 'button', onclick: () => load() }, h('b', {}, 'Try again')), h('button', { class: 'btn', type: 'button', onclick: () => { g.MPStore.setFamilyCode(''); st.data = null; st.view = 'code'; st.msg = ''; render(); } }, 'Change code')))]
      : [h('main', { class: 'stack center' }, h('p', { class: 'quiet', role: 'status' }, 'Loading…'))]).filter(Boolean));
    const again = was && root.querySelector(`[data-k="${was}"]`);
    if (again) again.focus();
  }

  load();
})(globalThis);
