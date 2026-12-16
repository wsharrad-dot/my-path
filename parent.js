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
  const st = { view: 'boot', tab: 'home', data: null, kid: 0, msg: '', packs: {}, hwTask: null, homeWeeks: null, sciWeeks: null, playPics: {}, weekByGrade: {}, sciByGrade: {}, igSub: 'english' };
  let hwUnmount = null;

  function goToTab(tab, hwTask) {
    st.tab = tab;
    st.hwTask = hwTask || null;
    render();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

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

  function ensureHomeWeeks() {
    if (st.homeWeeks || !g.PHomework || !g.PHomework.loadHomeData) return;
    g.PHomework.loadHomeData().then(res => {
      if (res && res.weeks) { st.homeWeeks = res.weeks; st.sciWeeks = res.sciWeeks || { 1: [], 2: [] }; st.playPics = res.playPics || {}; if (st.view === 'main' && (st.tab === 'home' || st.tab === 'tips')) render(); }
    });
  }

  function currentWeekItem(k) {
    const list = st.homeWeeks && st.homeWeeks[String(k.grade)];
    const pref = st.weekByGrade[k.grade] || weekOf(k);
    return list && g.PHomework ? g.PHomework.pickWeek(list, pref) : null;
  }

  function getGates(k) {
    const wkItem = currentWeekItem(k);
    const wkKey = wkItem ? wkItem.key : String(weekOf(k) || '').replace(/^g[12]-/i, '');
    const hw = g.PHomework ? g.PHomework.getSummary(k.sid, wkKey) : { state: { done: {}, missed: [] }, prog: { doneCount: 0, total: 4, pct: 0, allDone: false }, testOpened: false };
    const res = resultOf(k), hasScores = !!(res && res.scores && Object.values(res.scores).some(num));
    const gates = g.PHomework && g.PHomework.unlockState
      ? g.PHomework.unlockState({ prog: hw.prog, testOpened: hw.testOpened, hasScores })
      : { practiceDone: true, testUnlocked: true, tipsUnlocked: true };
    const theme = g.PHomework && g.PHomework.themeForWeek ? g.PHomework.themeForWeek(k.grade, wkKey) : { name: 'neighborhood', heroImg: '' };
    return { wkItem, wkKey, hw, gates, theme };
  }

  function homeTab(k) {
    ensureHomeWeeks();
    const ov = st.data.overall[k.sid], res = resultOf(k);
    const { wkItem, hw, gates, theme } = getGates(k);
    const wkTitle = (wkItem && wkItem.week && wkItem.week.name) || 'This Week\'s Learning';
    const wkTab = (wkItem && wkItem.tab) || (wkItem && wkItem.key.toUpperCase()) || 'This Week';
    const wkEq = (wkItem && wkItem.week && wkItem.week.eq) || 'See what we learned, videos, Science notes & worksheets.';

    const gradeWeeks = (st.homeWeeks && st.homeWeeks[String(k.grade)]) || [];
    const wkPicker = gradeWeeks.length > 1 ? h('select', {
      class: 'hw-hero-select',
      'aria-label': 'Choose week',
      onchange: e => { st.weekByGrade[k.grade] = e.target.value; render(); }
    }, gradeWeeks.map(x => h('option', { value: x.key, selected: wkItem && x.key === wkItem.key }, `${x.tab || x.key.toUpperCase()} · ${x.week.name || ''}`))) : null;

    const hero = h('section', { class: 'hw-hero' },
      theme.heroImg ? h('img', { class: 'hw-hero-img', src: theme.heroImg, alt: '' }) : null,
      h('div', { class: 'hw-hero-scrim', 'aria-hidden': 'true' }),
      h('div', { class: 'hw-hero-body' },
        h('div', { class: 'hw-hero-toprow' },
          h('span', { class: 'hw-hero-badge' }, `Grade ${k.grade} · ${wkTab}`),
          wkPicker
        ),
        h('h2', {}, wkTitle),
        h('p', {}, wkEq),
        h('div', { class: 'hw-hero-btns' },
          h('a', { class: 'hw-hero-btn', href: P.familyHref(k.grade), onclick: () => stash(k) }, '📖 Week summary'),
          h('button', { type: 'button', class: 'hw-hero-btn ghost', onclick: () => goToTab(gates.testUnlocked ? 'test' : 'practice') },
            gates.testUnlocked ? 'Final Test →' : (hw.prog.doneCount ? `Continue Practice (${hw.prog.pct}%) →` : 'Start Practice →'))
        )
      )
    );

    const out = [
      hero,
      g.PInfographic && g.PInfographic.renderCard ? g.PInfographic.renderCard({
        grade: k.grade,
        enItem: wkItem,
        enIndex: wkItem ? Math.max(0, gradeWeeks.findIndex(x => x.key === wkItem.key)) : 0,
        sciList: (st.sciWeeks && st.sciWeeks[String(k.grade)]) || [],
        sciKey: st.sciByGrade[k.grade] || null,
        subject: st.igSub,
        playPics: st.playPics,
        onSubjectChange: sub => { st.igSub = sub; render(); },
        onSciWeekChange: key => { st.sciByGrade[k.grade] = key; render(); },
      }) : null,
      h('section', { class: 'glass', 'aria-labelledby': 'ts' }, h('h2', { class: 'lab', id: 'ts' }, k.name, ' · term so far'),
        h('div', { class: 'rings' }, ring('English', ov && ov.english ? ov.english.pct : null, 'eng', 'ge'), ring('Science', ov && ov.science ? ov.science.pct : null, 'sci', 'gs')),
        (upd => upd && h('p', { class: 'upd' }, upd))(ov ? P.updated(ov.at, fmt) : "Shows after your teacher's next update.")),

      // Step 2: Guided Practice To-Do prompt (unlocks Final Test at 100%)
      h('section', { class: 'glass' + (gates.testUnlocked ? ' hw-creative' : '') },
        h('div', { class: 'hw-step-card' },
          h('span', { class: 'hw-step-num' + (gates.testUnlocked ? ' done' : '') }, gates.testUnlocked ? '✓' : '1'),
          h('div', { class: 'hw-step-body' },
            h('p', { class: 'lab' }, 'Weekly Practice · ' + hw.prog.pct + '%'),
            h('b', {}, gates.testUnlocked ? 'Practice complete! Final Test unlocked 🌟' : `${hw.prog.doneCount} of ${hw.prog.total} practice tasks done`),
            h('small', {}, gates.testUnlocked ? 'Next step: take this week\'s Final Test.' : 'Finish all 4 tasks to unlock the Final Test & Tips.'))
        ),
        h('div', { class: 'hw-bar', style: 'margin:12px 0 0' }, h('i', { style: `width:${hw.prog.pct}%` })),
        h('div', { class: 'hw-row-btns' },
          gates.testUnlocked
            ? h('button', { type: 'button', class: 'cta solo', onclick: () => goToTab('test') }, h('b', {}, 'Go to Final Test →'))
            : h('button', { type: 'button', class: 'cta solo', onclick: () => goToTab('practice') }, h('b', {}, hw.prog.doneCount ? 'Continue Practice →' : 'Start Weekly Practice →'))
        )
      ),

      h('button', { class: 'cta', type: 'button', 'data-k': 'cta', disabled: !weekOf(k), onclick: () => handoff(k) },
        h('span', { class: 'play', 'aria-hidden': 'true' }, '▶'), h('span', {}, h('b', {}, res ? "This week's check" : "Do this week's check"), h('small', {}, weekOf(k) ? 'Quick 5-minute check with your child' : 'This week is not set yet.'))),
    ];
    if (res && res.scores && Object.values(res.scores).some(v => typeof v === 'number' && isFinite(v))) {
      const box = h('div', {}); out.push(box);
      loadPack(weekOf(k)).then(rubrics => { if (kid() === k && st.tab === 'home') box.replaceWith(weekCard(k, res.scores, rubrics)); });
      box.append(weekCard(k, res.scores, null));
    }
    return out;
  }

  function practiceTab(k) {
    if (!g.PHomework || !g.PHomework.mount) return [linkCard(k, 'Practice', "This week's practice is on the family page.", 'Open practice')];
    const host = h('div', { class: 'stack' });
    const initialTask = st.hwTask;
    st.hwTask = null;
    hwUnmount = g.PHomework.mount(host, {
      kid: k,
      preferredWeek: st.weekByGrade[k.grade] || weekOf(k),
      initialTask,
      openRefLink: label => famLink(k, label),
      onGoToTest: () => goToTab('test'),
      onWeekChange: key => { st.weekByGrade[k.grade] = key; },
    });
    return [host];
  }

  function testTab(k) {
    ensureHomeWeeks();
    const { wkKey, hw, gates } = getGates(k);
    if (!gates.testUnlocked) {
      return [
        h('section', { class: 'glass hw-lock-card' },
          h('div', { class: 'hw-lock-ic', 'aria-hidden': 'true' }, '🔒'),
          h('p', { class: 'lab' }, 'Final Test Locked'),
          h('h2', {}, 'Finish Practice to unlock'),
          h('p', { class: 'quiet' }, `${hw.prog.doneCount} of ${hw.prog.total} practice tasks done (${hw.prog.pct}%). Complete all 4 tasks first so your child is ready!`),
          h('div', { class: 'hw-bar' }, h('i', { style: `width:${hw.prog.pct}%` })),
          h('div', { class: 'hw-row-btns' },
            h('button', { type: 'button', class: 'cta solo', onclick: () => goToTab('practice') }, h('b', {}, hw.prog.doneCount ? 'Continue Practice →' : 'Start Practice →'))
          )
        )
      ];
    }
    const openTestLink = h('a', {
      class: 'cta solo', href: P.familyHref(k.grade),
      onclick: () => { stash(k); if (g.PHomework && g.PHomework.markTestOpened) g.PHomework.markTestOpened(k.sid, wkKey); }
    }, h('b', {}, 'Open Final Test →'));
    return [
      h('section', { class: 'glass hw-creative' },
        h('p', { class: 'lab' }, 'Final Weekly Test · Unlocked'),
        h('h2', { style: 'margin-top:4px;font-size:20px' }, 'Practice complete — ready to test! 🌟'),
        h('p', { class: 'quiet' }, 'All 4 practice tasks are done. Open the final test below — results save automatically to your teacher.'),
        h('div', { class: 'hw-row-btns' }, openTestLink)
      ),
      gates.tipsUnlocked ? h('section', { class: 'glass' },
        h('p', { class: 'lab' }, 'After the test'),
        h('p', { class: 'quiet' }, 'Your personalized Tips & next-step challenges are unlocked.'),
        h('div', { class: 'hw-row-btns' },
          h('button', { type: 'button', class: 'btn sm sage', onclick: () => goToTab('tips') }, 'See My Tips →')
        )
      ) : h('section', { class: 'glass' },
        h('p', { class: 'lab' }, '🔒 Tips unlock next'),
        h('p', { class: 'quiet' }, 'Take the Final Test above to unlock personalized skill tips and creative challenges.')
      )
    ];
  }

  function tipsTab(k) {
    ensureHomeWeeks();
    const res = resultOf(k), ov = st.data.overall[k.sid], scores = res && res.scores;
    const { wkItem, hw, gates } = getGates(k);
    if (!gates.tipsUnlocked) {
      const needPractice = !gates.testUnlocked;
      return [
        h('section', { class: 'glass hw-lock-card' },
          h('div', { class: 'hw-lock-ic', 'aria-hidden': 'true' }, '🔒'),
          h('p', { class: 'lab' }, 'Tips Locked'),
          h('h2', {}, needPractice ? 'Finish Practice & Test first' : 'Take the Final Test to unlock Tips'),
          h('p', { class: 'quiet' }, needPractice
            ? `Complete all 4 practice tasks (${hw.prog.doneCount}/4 done) and the Final Test to see personalized tips or creative challenges.`
            : 'Practice is 100% done! Open the Final Test next — then your personalized Tips will unlock here.'),
          needPractice ? h('div', { class: 'hw-bar' }, h('i', { style: `width:${hw.prog.pct}%` })) : null,
          h('div', { class: 'hw-row-btns' },
            needPractice
              ? h('button', { type: 'button', class: 'cta solo', onclick: () => goToTab('practice') }, h('b', {}, 'Continue Practice →'))
              : h('button', { type: 'button', class: 'cta solo', onclick: () => goToTab('test') }, h('b', {}, 'Go to Final Test →'))
          )
        )
      ];
    }
    const box = h('div', { class: 'stack' });

    const fill = rubrics => {
      const cards = [];
      // 1. Targeted skill practice or creative production challenges
      if (g.PHomework && g.PHomework.buildTipsInsights) {
        const ins = g.PHomework.buildTipsInsights({ overall: ov, checkScores: scores, hwState: hw.state, week: wkItem && wkItem.week });
        if (ins.mode === 'support') {
          ins.targets.forEach(t => {
            cards.push(h('section', { class: 'glass tip' },
              h('p', { class: 'lab' }, 'Target this skill'),
              h('h2', { style: 'margin-top:4px;font-size:18px' }, t.title),
              h('p', { class: 'quiet' }, t.en),
              h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, t.ar),
              t.words.length ? h('div', { class: 'hw-tag-row' }, t.words.map(w => h('span', { class: 'hw-tag miss' }, w))) : null,
              h('div', { class: 'hw-row-btns' },
                h('button', { type: 'button', class: 'btn', onclick: () => goToTab('practice', t.taskId) }, t.btnLabel)
              )
            ));
          });
        } else {
          cards.push(h('section', { class: 'glass hw-creative' },
            h('p', { class: 'lab' }, ins.mode === 'creative' ? '🌟 Doing great · Go further' : 'Creative extension'),
            h('h2', { style: 'margin-top:4px;font-size:18px' }, ins.mode === 'creative' ? 'Ready to create something!' : 'Try a creative challenge together'),
            h('p', { class: 'quiet' }, ins.mode === 'creative'
              ? 'Strong performance this week! Try one of these creative tasks to stretch your child further.'
              : 'Once your child finishes practice or the test, targeted tips will appear here. Meanwhile, try a fun creative task:')
          ));
          ins.creative.forEach(c => {
            cards.push(h('section', { class: 'glass tip' },
              h('p', { class: 'lab' }, 'Creative task'),
              h('h2', { style: 'margin-top:4px;font-size:17px' }, c.title),
              h('p', { class: 'quiet' }, c.en),
              h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, c.ar),
              c.words.length ? h('div', { class: 'hw-tag-row' }, c.words.map(w => h('span', { class: 'hw-tag' }, w))) : null,
              h('div', { class: 'hw-row-btns' },
                h('button', { type: 'button', class: 'btn sm sage', onclick: () => goToTab('practice', c.action) }, c.btnLabel)
              )
            ));
          });
        }
      }

      // 2. Existing term-part Arabic guidance from PTips
      const weak = P.weakest(scores, rubrics), input = P.tipsInput(ov, scores, g.PScore.checkPart);
      if (P.hasTipData(ov, scores)) {
        g.PTips.pickTips(input, weak ? weak.name : '').forEach(t => {
          const [a, s, b] = P.splitSkill(t.ar, weak ? weak.name : '');
          const act = t.button === 'practice'
            ? h('button', { type: 'button', class: 'btn sm ghost', onclick: () => goToTab('practice') }, t.label)
            : h('button', { class: 'btn sm ghost', type: 'button', disabled: !weekOf(k), onclick: () => handoff(k) }, t.label);
          cards.push(h('section', { class: 'glass tip' }, h('p', { class: 'lab' }, t.subject === 'science' ? 'Science · Term note' : 'English · Term note'),
            h('p', { class: 'ar', dir: 'rtl', lang: 'ar' }, a, s && h('bdi', { dir: 'ltr' }, s), b), act));
        });
      }

      box.replaceChildren(...cards);
    };
    fill(null);
    if (scores) loadPack(weekOf(k)).then(r => { if (kid() === k && st.tab === 'tips') fill(r); });
    return [box];
  }

  const linkCard = (k, title, text, label) => h('section', { class: 'glass' }, h('h2', { class: 'lab' }, title), h('p', { class: 'quiet' }, text), famLink(k, label));

  const TABS = [['home', '⌂', 'Home'], ['practice', '📚', 'Practice'], ['test', '✎', 'Test'], ['tips', '💡', 'Tips']];

  function main() {
    const k = kid(), many = st.data.children.length > 1;
    const { gates, theme } = getGates(k);
    if (document.body) document.body.dataset.theme = theme.name;
    const body = st.tab === 'home' ? homeTab(k) : st.tab === 'tips' ? tipsTab(k)
      : st.tab === 'practice' ? practiceTab(k)
      : testTab(k);
    const lockedOf = id => (id === 'test' && !gates.testUnlocked) || (id === 'tips' && !gates.tipsUnlocked);
    return [
      h('header', { class: 'hello' }, h('div', {}, h('small', {}, fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })), h('h1', {}, greeting(), ' ', h('span', { 'aria-hidden': 'true' }, '👋'))),
        h('details', { class: 'menu' }, h('summary', { 'aria-label': 'More' }, '⋯'),
          h('button', { type: 'button', onclick: () => { g.MPStore.setFamilyCode(''); st.data = null; st.view = 'code'; st.msg = ''; render(); } }, 'Change code'))),
      many && h('div', { class: 'seg', role: 'group', 'aria-label': 'Child' }, st.data.children.map((c, i) =>
        h('button', { type: 'button', 'data-k': 'kid' + i, 'aria-pressed': String(i === st.kid), onclick: () => { st.kid = i; st.hwTask = null; render(); } }, c.name, ' · Grade ', c.grade))),
      h('main', { class: 'stack' }, body),
      h('nav', { class: 'tabbar', 'aria-label': 'Sections' }, TABS.map(([id, ic, label]) => {
        const isLocked = lockedOf(id);
        return h('button', { type: 'button', class: isLocked ? 'locked' : '', 'data-k': 'tab' + id, 'aria-current': id === st.tab ? 'page' : false, onclick: () => goToTab(id) },
          isLocked && h('span', { class: 'tlock', 'aria-hidden': 'true' }, '🔒'),
          h('i', { 'aria-hidden': 'true' }, ic), label);
      })),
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
    if (hwUnmount) { try { hwUnmount(); } catch (e) {} hwUnmount = null; }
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
