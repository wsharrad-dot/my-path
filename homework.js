// Homework To-Do list & interactive runners for parent.html (Practice tab).
// Pure helpers live on globalThis.PHomework (Node-testable); DOM wiring mounts inside Practice tab.
(function (g) {
  const TASKS = ['phonics', 'sight', 'vocab', 'reading'];
  const CIRC = 213.63; // 2 * PI * r(34)

  const normWord = w => String(w || '').trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');

  // Parse <script type="application/json" id="more-weeks"> from home.html.
  // Returns { 1: [...englishWeeksNewestFirst], 2: [...englishWeeksNewestFirst] }.
  function extractWeeks(homeHtml) {
    const out = { 1: [], 2: [] };
    if (!homeHtml) return out;
    const m = String(homeHtml).match(/<script\s+type="application\/json"\s+id="more-weeks">([\s\S]*?)<\/script>/);
    if (!m) return out;
    let raw;
    try { raw = JSON.parse(m[1]); } catch (e) { return out; }
    for (const gr of ['1', '2']) {
      const list = Array.isArray(raw[gr]) ? raw[gr] : [];
      out[gr] = list
        .filter(item => item && item.key && !/^sci/i.test(item.key) && item.week)
        .slice()
        .reverse();
    }
    return out;
  }

  // Parse <script type="application/json" id="play-pics"> from home.html (synced from Picture Bank).
  function extractPlayPics(homeHtml) {
    const out = {};
    if (!homeHtml) return out;
    const m = String(homeHtml).match(/<script\s+type="application\/json"\s+id="play-pics">([\s\S]*?)<\/script>/);
    if (!m) return out;
    let raw;
    try { raw = JSON.parse(m[1]); } catch (e) { return out; }
    const words = raw && raw.words, imgs = raw && raw.imgs;
    if (!words || !Array.isArray(imgs)) return out;
    for (const [w, idx] of Object.entries(words)) {
      if (typeof idx === 'number' && imgs[idx]) out[normWord(w)] = imgs[idx];
    }
    return out;
  }

  // Prefer synced #play-pics data URI, else static Library/Picture-Bank extract in pics/vocab/<word>.jpg.
  function vocabPicSrc(word, playPics) {
    const w = normWord(word);
    if (!w) return '';
    if (playPics && playPics[w]) return playPics[w];
    return 'pics/vocab/' + encodeURIComponent(w) + '.jpg';
  }

  // Pick preferred week key (e.g. 'g1-u2w5' or 'u2w5') if present, else newest English week.
  function pickWeek(weeks, preferred) {
    if (!Array.isArray(weeks) || !weeks.length) return null;
    const clean = String(preferred || '').replace(/^g[12]-/i, '').toLowerCase();
    return weeks.find(w => String(w.key).toLowerCase() === clean) || weeks[0];
  }

  function calcProgress(state) {
    const done = (state && state.done) || {};
    const lv = TASKS.map(id => (done[id] ? 1 : 0));
    const doneCount = lv.reduce((a, b) => a + b, 0);
    return { doneCount, total: TASKS.length, pct: Math.round((doneCount / TASKS.length) * 100), lv, allDone: doneCount === TASKS.length };
  }

  function addMissed(list, word) {
    const w = normWord(word);
    const cur = Array.isArray(list) ? list.slice() : [];
    if (!w || cur.includes(w) || cur.length >= 40) return cur;
    cur.push(w);
    return cur;
  }

  // Never expose target spelling during fade or memory writing steps.
  function maskWordForStep(word, step) {
    const clean = String(word || '').trim();
    if (step === 'memory' || step === 'fade') return '•'.repeat(Math.max(3, clean.length));
    return clean;
  }

  function checkSpelling(typed, target) {
    return normWord(typed) !== '' && normWord(typed) === normWord(target);
  }

  function extractReadingText(week) {
    if (!week) return '';
    if (Array.isArray(week.read)) return week.read.map(s => String(s || '').trim()).filter(Boolean).join(' ');
    if (typeof week.read === 'string') return week.read.trim();
    if (typeof week.story === 'string') return week.story.trim();
    return '';
  }

  // Map a phonics block (e.g. "sh", "tch", "a_e", "spr") to teacher-recorded clip IDs in clips/<id>.wav.
  const DIRECT_CLIPS = new Set([
    'a','e','i','o','u','b','d','f','g','h','j','k','l','m','n','p','r','s','t','v','w','y','z',
    'sh','ch','th','ng','oo','oy','ow','ar','or','er','ks','kw','a_long','e_long','i_long','o_long','u_long'
  ]);
  const SOUND_MAP = {
    c: ['k'], ck: ['k'], tch: ['ch'], wh: ['w'], ph: ['f'], qu: ['kw'], x: ['ks'],
    oi: ['oy'], ou: ['ow'], ir: ['er'], ur: ['er'],
    ai: ['a_long'], ay: ['a_long'], a_e: ['a_long'],
    ee: ['e_long'], ea: ['e_long'], e_e: ['e_long'],
    ie: ['i_long'], igh: ['i_long'], i_e: ['i_long'],
    oa: ['o_long'], o_e: ['o_long'],
    ue: ['u_long'], u_e: ['u_long'], ew: ['u_long'],
    nk: ['ng', 'k'],
  };
  function clipIdsForPart(part) {
    const raw = String(part || '').trim().toLowerCase().replace(/^\/|\/$/g, '');
    if (!raw) return [];
    if (DIRECT_CLIPS.has(raw)) return [raw];
    if (SOUND_MAP[raw]) return SOUND_MAP[raw];
    // Double letters (ll, ss, ff, zz, etc.) -> single clip
    if (raw.length === 2 && raw[0] === raw[1] && DIRECT_CLIPS.has(raw[0])) return [raw[0]];
    // Decompose consonant blends left-to-right (e.g. "shr" -> ["sh","r"], "spr" -> ["s","p","r"])
    const ids = [];
    let i = 0;
    while (i < raw.length) {
      const tri = raw.slice(i, i + 3), bi = raw.slice(i, i + 2), ch = raw[i];
      if (SOUND_MAP[tri]) { ids.push(...SOUND_MAP[tri]); i += 3; }
      else if (DIRECT_CLIPS.has(bi)) { ids.push(bi); i += 2; }
      else if (SOUND_MAP[bi]) { ids.push(...SOUND_MAP[bi]); i += 2; }
      else if (DIRECT_CLIPS.has(ch)) { ids.push(ch); i += 1; }
      else if (SOUND_MAP[ch]) { ids.push(...SOUND_MAP[ch]); i += 1; }
      else i += 1;
    }
    return ids;
  }

  // Extract focus phonics graphemes for the week (from bloom.ana bins and/or week.sound).
  function extractFocusSounds(week) {
    if (!week) return [];
    const seen = new Set(), out = [];
    const add = s => {
      const clean = String(s || '').trim().toLowerCase().replace(/[^a-z_]/g, '');
      if (!clean || clean.length > 4 || seen.has(clean)) return;
      seen.add(clean); out.push(clean);
    };
    const ana = week.bloom && Array.isArray(week.bloom.ana) ? week.bloom.ana : [];
    for (const a of ana) {
      if (a && Array.isArray(a.bins)) a.bins.forEach(add);
    }
    if (!out.length && week.sound) {
      const head = String(week.sound).split(/as in|like/i)[0];
      const matches = head.match(/\b[a-z]{1,3}(?:_[a-z])?\b/gi) || [];
      const stop = new Set(['the', 'and', 'for', 'with', 'long', 'short', 'soft', 'hard', 'end', 'two', 'one', 'all', 'digraph', 'digraphs', 'blend', 'blends', 'sound', 'sounds', 'vowel', 'vowels', 'letter', 'letters', 'three', 'silent', 'final', 'bossy', 'magic', 'r']);
      for (const m of matches) {
        const low = m.toLowerCase();
        if (!stop.has(low)) add(low);
      }
    }
    return out.slice(0, 6);
  }

  function buildBlocksWords(week) {
    if (!week || !Array.isArray(week.blend)) return [];
    const pics = week.pics || {};
    return week.blend
      .filter(parts => Array.isArray(parts) && parts.length)
      .map(parts => {
        const word = parts.map(p => String(p).replace(/_/g, '')).join('');
        return { parts: parts.map(String), word, emoji: pics[word.toLowerCase()] || '' };
      });
  }

  // Reflect on test/check/homework performance:
  // - If lacking in specific skills -> targeted action cards pointing directly to the matching Practice runner.
  // - If doing well -> creative production tasks tailored to this week's words and big idea.
  function buildTipsInsights({ overall, checkScores, hwState, week }) {
    const targets = [];
    const seen = new Set();
    const addTarget = (taskId, title, en, ar, btnLabel, words) => {
      if (seen.has(taskId)) return;
      seen.add(taskId);
      targets.push({ taskId, title, en, ar, btnLabel, words: (words || []).slice(0, 6) });
    };

    const missed = Array.isArray(hwState && hwState.missed) ? hwState.missed.map(normWord) : [];
    const hfwSet = new Set(((week && week.hfw) || []).map(normWord));
    const vocSet = new Set(((week && week.vocab) || []).map(v => normWord(v && v[0])));
    const missSight = missed.filter(w => hfwSet.has(w));
    const missVocab = missed.filter(w => vocSet.has(w));
    const missOther = missed.filter(w => !hfwSet.has(w) && !vocSet.has(w));

    const parts = (overall && overall.english && overall.english.parts) || {};
    const engPct = overall && overall.english && typeof overall.english.pct === 'number' ? overall.english.pct : null;
    const checkEntries = checkScores && typeof checkScores === 'object' ? Object.entries(checkScores) : [];
    const weakChecks = checkEntries.filter(([, v]) => typeof v === 'number' && v < 2).map(([k]) => k.toLowerCase());

    const lowTest = typeof parts.test === 'number' && parts.test < 75;
    const lowRead = (typeof parts.reading === 'number' && parts.reading < 75) || weakChecks.some(k => /read|flu/.test(k));
    const lowPhonics = weakChecks.some(k => /phon|sound|blend|digraph/.test(k));
    const lowSight = weakChecks.some(k => /sight|hfw/.test(k));
    const lowVocab = weakChecks.some(k => /voc|word|mean/.test(k));

    if (lowPhonics || (lowTest && !lowSight && !lowVocab && !lowRead)) {
      addTarget('phonics', 'Boost Phonics & Blending',
        'Review this week\'s target sound with the 3D sound blocks, then retry the quick phonics checks.',
        'راجعوا صوت الأسبوع باستخدام المكعبات ثلاثية الأبعاد ثم أعيدوا تمارين الأصوات القصيرة.',
        'Open 3D Sound Blocks →', missOther);
    }
    if (lowSight || missSight.length) {
      addTarget('sight', 'Strengthen Sight Words',
        missSight.length ? 'A few sight words were tricky — hear, say, and write them from memory.' : 'Practice reading and writing this week\'s sight words from memory.',
        'تدرّبوا على قراءة وكتابة الكلمات البصرية لهذا الأسبوع من الذاكرة.',
        'Practice Sight Words →', missSight);
    }
    if (lowVocab || missVocab.length) {
      addTarget('vocab', 'Review Weekly Vocabulary',
        missVocab.length ? 'Revisit these vocabulary words with their pictures and writing board.' : 'Match this week\'s vocabulary pictures and practice spelling them on the board.',
        'راجعوا مفردات الأسبوع مع الصور ولوحة الكتابة.',
        'Practice Vocabulary →', missVocab);
    }
    if (lowRead || (missOther.length && !lowPhonics)) {
      addTarget('reading', 'Build Reading Fluency',
        'Read this week\'s short story aloud together using the speech tracker.',
        'اقرأوا قصة الأسبوع بصوت عالٍ مع متتبّع القراءة.',
        'Open Read Aloud →', missOther);
    }

    const strong = !targets.length && (
      (engPct != null && engPct >= 80) ||
      (checkEntries.length > 0 && weakChecks.length === 0) ||
      !!(hwState && calcProgress(hwState).allDone)
    );

    const vocabSample = ((week && week.vocab) || []).slice(0, 3).map(v => v[0]).filter(Boolean);
    const topic = (week && (week.eq || week.name)) || 'what we learned this week';
    const creative = [
      {
        title: 'Create a Mini Story & Drawing',
        en: vocabSample.length
          ? `Use ${vocabSample.join(', ')} to write 2–3 original sentences and draw a picture to match.`
          : 'Write 2–3 original sentences about this week\'s topic and draw a picture to match.',
        ar: 'ابتكروا قصّة قصيرة من جملتين أو ثلاث باستخدام كلمات الأسبوع مع رسمة جميلة توضّحها.',
        words: vocabSample,
        action: 'vocab',
        btnLabel: 'Open Writing Board →',
      },
      {
        title: 'Be the Teacher (30-Second Explain)',
        en: `Ask your child to explain "${topic}" in their own words — or read the weekly story with expressive voices!`,
        ar: 'اطلبوا من طفلكم أن يشرح فكرة الأسبوع بأسلوبه الخاص في ٣٠ ثانية أو يقرأ القصة بصوت معبّر!',
        words: [],
        action: 'reading',
        btnLabel: 'Open Read Aloud →',
      },
    ];

    if (targets.length) return { mode: 'support', targets, creative: [] };
    if (strong) return { mode: 'creative', targets: [], creative };
    return { mode: 'start', targets: [], creative };
  }

  // Matches tests-to-desk.mjs okHw validation strictly, plus missed words & task map for teacher feedback.
  function buildHwPayload({ sid, grade, weekKey, weekName, state, at }) {
    const gNum = Number(grade);
    const cleanWk = String(weekKey || '').replace(/^g[12]-/i, '').toLowerCase();
    const key = 'g' + gNum + '-' + cleanWk;
    const prog = calcProgress(state);
    const iso = at || new Date().toISOString();
    const ti = `Grade ${gNum} · ${cleanWk.toUpperCase()}${weekName ? ' ' + weekName : ''} Homework`.slice(0, 60);
    return {
      sid,
      kind: 'hw',
      key,
      at: iso,
      body: {
        v: 1,
        k: key,
        g: gNum,
        sub: 'en',
        ti,
        of: prog.total,
        a: prog.doneCount,
        s: prog.doneCount,
        lv: prog.lv,
        task: prog.allDone ? 1 : 0,
        at: iso,
        pct: prog.pct,
        missed: Array.isArray(state && state.missed) ? state.missed.slice(0, 40) : [],
        tasks: Object.fromEntries(TASKS.map(id => [id, !!(state && state.done && state.done[id])])),
      },
    };
  }

  function ringDash(pct) {
    const p = Math.min(100, Math.max(0, Number(pct) || 0));
    return `${(p / 100 * CIRC).toFixed(2).replace(/\.?0+$/, '')} ${CIRC}`;
  }

  // Match Library's weekly Storybook theme mapping (library-themes.json).
  const WEEK_THEMES = {
    'g1-u1w5': 'neighborhood', 'g1-u1w6': 'neighborhood', 'g1-u2w1': 'neighborhood',
    'g1-u2w2': 'neighborhood', 'g1-u2w3': 'woodland', 'g1-u2w4': 'neighborhood',
    'g1-u2w5': 'neighborhood', 'g1-u2w6': 'neighborhood', 'g1-u3w1': 'clockwork',
    'g2-u1w5': 'neighborhood', 'g2-u1w6': 'neighborhood', 'g2-u2w1': 'woodland',
    'g2-u2w2': 'woodland', 'g2-u2w3': 'woodland', 'g2-u2w4': 'woodland',
    'g2-u2w5': 'woodland', 'g2-u2w6': 'woodland', 'g2-u3w1': 'neighborhood',
  };
  const HERO_THEMES = new Set(['neighborhood', 'woodland', 'naturelab']);

  function themeForWeek(grade, weekKey) {
    const clean = String(weekKey || '').replace(/^g[12]-/i, '').toLowerCase();
    const full = 'g' + Number(grade) + '-' + clean;
    const name = WEEK_THEMES[full] || (/^sci/i.test(clean) ? 'naturelab' : Number(grade) === 2 ? 'woodland' : 'neighborhood');
    const heroImg = HERO_THEMES.has(name) ? `library/theme/${name}-hero.jpg` : 'library/theme/neighborhood-hero.jpg';
    return { name, heroImg };
  }

  // Test unlocks ONLY after all 4 Practice tasks are done; Tips unlocks after Practice is done + Test taken (or week scores exist).
  function unlockState({ prog, testOpened, hasScores }) {
    const practiceDone = !!(prog && prog.allDone);
    const testUnlocked = practiceDone;
    const tipsUnlocked = practiceDone && !!(testOpened || hasScores);
    return { practiceDone, testUnlocked, tipsUnlocked };
  }

  const HW = {
    TASKS, normWord, extractWeeks, extractPlayPics, vocabPicSrc, pickWeek, calcProgress, addMissed,
    maskWordForStep, checkSpelling, extractReadingText, clipIdsForPart, extractFocusSounds, buildBlocksWords,
    buildTipsInsights, themeForWeek, unlockState, buildHwPayload, ringDash,
  };
  g.PHomework = HW;
  if (typeof document === 'undefined') return;

  // ---------- Audio (Android-safe cancel + 80ms delay) ----------
  let sayTimer = null;
  function speakWord(text) {
    if (!g.speechSynthesis || !text) return;
    try {
      g.speechSynthesis.cancel();
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => {
        try {
          const u = new SpeechSynthesisUtterance(String(text));
          u.lang = 'en-US';
          u.rate = 0.88;
          const voices = g.speechSynthesis.getVoices ? g.speechSynthesis.getVoices() : [];
          const us = voices.find(v => /en[-_]US/i.test(v.lang));
          if (us) u.voice = us;
          g.speechSynthesis.speak(u);
        } catch (e) {}
      }, 80);
    } catch (e) {}
  }
  if (!g.speak) g.speak = speakWord;

  // Teacher's recorded phonics clips (clips/<id>.wav) — never spell bare sounds with browser TTS.
  const clipCache = new Map();
  let clipTimers = [];
  function stopClips() {
    clipTimers.forEach(clearTimeout);
    clipTimers = [];
    for (const a of clipCache.values()) { try { a.pause(); a.currentTime = 0; } catch (e) {} }
  }
  HW.playPhonicsClip = playPhonicsClip;
  function playPhonicsClip(part) {
    stopClips();
    const ids = clipIdsForPart(part);
    if (!ids.length) return;
    ids.forEach((id, idx) => {
      const t = setTimeout(() => {
        let a = clipCache.get(id);
        if (!a) { a = new Audio('clips/' + id + '.wav'); clipCache.set(id, a); }
        try { a.currentTime = 0; a.play().catch(() => {}); } catch (e) {}
      }, idx * 210);
      clipTimers.push(t);
    });
  }

  // ---------- Cached home.html fetch (weeks + Picture Bank #play-pics) ----------
  let dataPromise = null;
  function loadHomeData() {
    if (!dataPromise) {
      dataPromise = fetch('home.html')
        .then(r => (r.ok ? r.text() : Promise.reject(new Error('HTTP ' + r.status))))
        .then(html => ({ weeks: extractWeeks(html), sciWeeks: g.PInfographic ? g.PInfographic.extractScienceWeeks(html) : { 1: [], 2: [] }, playPics: extractPlayPics(html) }))
        .catch(() => null);
    }
    return dataPromise;
  }

  // ---------- Local state per child + week ----------
  const storeKey = (sid, wk) => `pp-hw-v1:${sid}:${wk}`;
  function readLocal(sid, wk) {
    try {
      const raw = JSON.parse(g.localStorage.getItem(storeKey(sid, wk)) || 'null');
      if (raw && typeof raw === 'object') return { done: raw.done || {}, missed: raw.missed || [], syncedAt: raw.syncedAt || '', testOpened: !!raw.testOpened };
    } catch (e) {}
    return { done: {}, missed: [], syncedAt: '', testOpened: false };
  }
  function writeLocal(sid, wk, st) {
    try { g.localStorage.setItem(storeKey(sid, wk), JSON.stringify(st)); } catch (e) {}
  }
  HW.loadHomeData = loadHomeData;
  HW.readLocal = readLocal;
  HW.markTestOpened = (sid, wk) => {
    const clean = String(wk || '').replace(/^g[12]-/i, '').toLowerCase();
    const st = readLocal(sid, clean);
    st.testOpened = true;
    writeLocal(sid, clean, st);
  };
  HW.getSummary = (sid, wk) => {
    const clean = String(wk || '').replace(/^g[12]-/i, '').toLowerCase();
    const st = readLocal(sid, clean);
    return { state: st, prog: calcProgress(st), testOpened: !!st.testOpened };
  };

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

  function setupCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(g.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1c1b19';
    };
    requestAnimationFrame(resize);
    let drawing = false;
    const pt = e => {
      const r = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    };
    const down = e => { e.preventDefault(); drawing = true; const p = pt(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = e => { if (!drawing) return; e.preventDefault(); const p = pt(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const up = () => { drawing = false; };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    return () => { ctx.clearRect(0, 0, canvas.width, canvas.height); };
  }

  // ---------- Main mount inside parent.html Practice tab ----------
  HW.mount = function mount(host, { kid, preferredWeek, initialTask, openRefLink, onGoToTest, onWeekChange }) {
    let alive = true;
    let activeCleanup = null;
    let weeks = null;
    let playPics = {};
    let selectedKey = null;
    let activeTask = TASKS.includes(initialTask) ? initialTask : null;
    let syncState = 'idle'; // 'idle' | 'saving' | 'saved' | 'local'

    const stopRunner = () => {
      if (activeCleanup) { try { activeCleanup(); } catch (e) {} activeCleanup = null; }
      stopClips();
      if (g.CoachSpeech && g.CoachSpeech.stopAll) g.CoachSpeech.stopAll();
      if (g.speechSynthesis) { try { g.speechSynthesis.cancel(); } catch (e) {} }
    };

    const currentItem = () => {
      if (!weeks || !weeks.length) return null;
      return weeks.find(w => w.key === selectedKey) || weeks[0];
    };

    async function saveProgress(item, st) {
      writeLocal(kid.sid, item.key, st);
      if (!g.MPStore || !g.MPStore.saveTest || !g.MPStore.familyCode()) {
        syncState = 'local';
        if (alive && !activeTask) draw();
        return;
      }
      syncState = 'saving';
      if (alive && !activeTask) draw();
      const payload = buildHwPayload({
        sid: kid.sid, grade: kid.grade, weekKey: item.key,
        weekName: item.week && item.week.name, state: st,
      });
      try {
        await g.MPStore.saveTest(payload);
        st.syncedAt = payload.at;
        writeLocal(kid.sid, item.key, st);
        syncState = 'saved';
      } catch (e) {
        syncState = 'local';
      }
      if (alive && !activeTask) draw();
    }

    function completeTask(item, taskId, newMissed) {
      const st = readLocal(kid.sid, item.key);
      st.done[taskId] = true;
      for (const w of (newMissed || [])) st.missed = addMissed(st.missed, w);
      activeTask = null;
      stopRunner();
      saveProgress(item, st);
      draw();
    }

    function buildRing(pct) {
      const s = svg('svg', { viewBox: '0 0 78 78', 'aria-hidden': 'true' });
      const defs = svg('defs', {});
      const grad = svg('linearGradient', { id: 'hw-g' });
      grad.append(svg('stop', { offset: 0, 'stop-color': '#6CC08C' }), svg('stop', { offset: 1, 'stop-color': '#2F7A4F' }));
      defs.append(grad);
      s.append(
        defs,
        svg('circle', { class: 'track', cx: 39, cy: 39, r: 34, fill: 'none', 'stroke-width': 8 }),
        svg('circle', { class: 'arc', cx: 39, cy: 39, r: 34, fill: 'none', stroke: 'url(#hw-g)', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-dasharray': ringDash(pct), transform: 'rotate(-90 39 39)' })
      );
      return h('div', { class: 'hw-ring', role: 'img', 'aria-label': `${pct}% homework complete` }, s, h('span', { class: 'pct' }, pct + '%'));
    }

    function drawOverview(item) {
      const w = item.week;
      const st = readLocal(kid.sid, item.key);
      const prog = calcProgress(st);
      const syncLabel = syncState === 'saving' ? 'Saving to teacher…'
        : syncState === 'saved' || st.syncedAt ? 'Saved to teacher ✓'
        : syncState === 'local' ? 'Saved on this device (syncs next try)'
        : 'Saves to your teacher automatically';
      const syncCls = 'hw-sync' + (syncState === 'local' ? ' local' : '');

      const checksN = (w.checks || []).length + (w.checks && w.checks.length >= 2 ? 0 : Math.min(3, (w.blend || []).length));
      const sightN = (w.hfw || []).length;
      const vocabN = (w.vocab || []).length;
      const readTitle = w.readTitle || 'Weekly passage';

      const cards = [
        { id: 'phonics', ic: '🔤', title: 'Phonics & Practice', sub: `${checksN} quick checks · ${w.sound || w.name || 'This week'}`, has: checksN > 0 },
        { id: 'sight', ic: '👀', title: 'Sight Words · Read & Write', sub: `${sightN} words · say aloud & spell from memory`, has: sightN > 0 },
        { id: 'vocab', ic: '📖', title: 'Vocabulary · Meaning & Write', sub: `${vocabN} words · meaning + writing board`, has: vocabN > 0 },
        { id: 'reading', ic: '🎤', title: 'Read Aloud', sub: `${readTitle} · speech recognition`, has: !!extractReadingText(w) },
      ];

      const wkSelect = weeks.length > 1 ? h('div', { class: 'hw-wkpick' },
        h('label', { for: 'hw-wk' }, 'Week'),
        h('select', { id: 'hw-wk', onchange: e => { selectedKey = e.target.value; syncState = 'idle'; if (onWeekChange) onWeekChange(selectedKey); draw(); } },
          weeks.map(x => h('option', { value: x.key, selected: x.key === item.key }, `${x.tab || x.key.toUpperCase()} · ${x.week.name || ''}`))
        )
      ) : null;

      const topCard = h('section', { class: 'glass' },
        h('div', { class: 'hw-head' },
          buildRing(prog.pct),
          h('div', { class: 'hw-meta' },
            h('p', { class: 'lab' }, `${kid.name} · Weekly Homework`),
            h('h2', {}, prog.allDone ? 'All done! 🌟' : `${prog.doneCount} of ${prog.total} done`),
            h('p', { class: 'hw-sub' }, `${item.tab || item.key.toUpperCase()} · ${w.name || ''}`),
            h('span', { class: syncCls }, syncLabel)
          )
        ),
        wkSelect
      );

      const listCard = h('section', { class: 'hw-list', 'aria-label': 'Homework To-Do list' },
        cards.map(c => {
          const isDone = !!st.done[c.id];
          return h('button', {
            type: 'button',
            class: 'hw-item' + (isDone ? ' done' : ''),
            'data-hw': c.id,
            disabled: !c.has,
            onclick: () => { activeTask = c.id; draw(); }
          },
            h('span', { class: 'hw-ic', 'aria-hidden': 'true' }, isDone ? '✓' : c.ic),
            h('span', { class: 'hw-info' }, h('b', {}, c.title), h('small', {}, c.has ? c.sub : 'Not set for this week')),
            h('span', { class: 'hw-pill' }, isDone ? 'Done ✓' : 'Start')
          );
        })
      );

      const nextTestCard = onGoToTest ? h('section', { class: 'glass' + (prog.allDone ? ' hw-creative' : '') },
        h('p', { class: 'lab' }, prog.allDone ? 'Next step · Final Test Unlocked' : '🔒 Final Test Locked'),
        h('p', { class: 'quiet' }, prog.allDone
          ? 'All 4 practice tasks are complete! Your Final Test is unlocked.'
          : `Finish all 4 practice tasks (${prog.doneCount}/4 done) to unlock the Final Test and Tips.`),
        prog.allDone ? h('div', { class: 'hw-row-btns' },
          h('button', { type: 'button', class: 'cta solo', onclick: onGoToTest }, h('b', {}, 'Go to Final Test →'))
        ) : null
      ) : null;

      const vqHref = `vowelquest/?grade=${kid && kid.grade === 2 ? 2 : 1}&back=1`;
      const vowelQuestCard = h('section', { class: 'glass' },
        h('p', { class: 'lab' }, 'Bonus Reading Practice'),
        h('div', { class: 'hw-list', style: 'margin-top:8px' },
          h('a', { class: 'hw-item', href: vqHref, style: 'text-decoration:none;color:inherit' },
            h('span', { class: 'hw-ic', 'aria-hidden': 'true' }, '🦉'),
            h('span', { class: 'hw-info' },
              h('b', {}, 'Vowel Quest · Reading & Blending'),
              h('small', {}, 'Short & long vowels, read aloud, and record your voice')
            ),
            h('span', { class: 'hw-pill' }, 'Play →')
          )
        )
      );

      const refCard = openRefLink ? h('section', { class: 'glass hw-ref' },
        h('p', {}, 'Need this week\'s summary, videos, or worksheets?'),
        openRefLink('Week summary')
      ) : null;

      host.replaceChildren(...[topCard, listCard, nextTestCard, vowelQuestCard, refCard].filter(Boolean));
    }

    // ---------- Runner 1: Phonics & Practice (3D Blocks w/ recorded clips -> Practice checks) ----------
    function drawPhonics(item) {
      const w = item.week;
      const bWords = buildBlocksWords(w);
      const focus = extractFocusSounds(w);
      const focusSet = new Set(focus);
      const qs = (w.checks || []).slice();
      if (!qs.length && bWords.length) {
        bWords.slice(0, 4).forEach(bw => {
          qs.push({ q: `Tap the word made by: ${bw.parts.join(' · ')}`, o: [bw.word, bw.word.split('').reverse().join(''), bw.word + 's'], a: 0, why: `${bw.parts.join(' + ')} = ${bw.word}` });
        });
      }
      let phase = bWords.length && g.mountBlocks3D ? 'blocks' : 'practice';
      let idx = 0, locked = false;
      const missed = [];

      const renderBlocks = () => {
        stopRunner();
        const bHost = h('div', { class: 'hw-b3-wrap' });
        const focusBox = h('div', { class: 'hw-focus-box' },
          h('p', { class: 'lab' }, 'Phonics of the week'),
          h('p', { class: 'hw-focus-title' }, w.sound || w.name || 'Segment and blend'),
          focus.length ? h('div', { class: 'hw-focus-pills' },
            focus.map(f => h('button', {
              type: 'button', class: 'hw-focus-pill', onclick: () => playPhonicsClip(f)
            }, '🔊 ', f))
          ) : null
        );
        const card = h('section', { class: 'glass' },
          h('div', { class: 'hw-top' },
            h('button', { type: 'button', class: 'hw-back', onclick: () => { activeTask = null; stopRunner(); draw(); } }, '← To-Do'),
            h('span', { class: 'hw-step' }, 'Step 1 · 3D Sound Blocks')
          ),
          h('div', { class: 'hw-bar' }, h('i', { style: 'width:25%' })),
          focusBox,
          bHost,
          h('button', {
            type: 'button', class: 'cta solo',
            onclick: () => {
              stopRunner();
              if (qs.length) { phase = 'practice'; idx = 0; locked = false; renderQ(); }
              else completeTask(item, 'phonics', missed);
            }
          }, h('b', {}, qs.length ? 'Now practice this sound →' : 'Finish Phonics ✓'))
        );
        host.replaceChildren(card);

        const api = g.mountBlocks3D(bHost, bWords, { sound: playPhonicsClip, speak: speakWord });
        const highlightChips = () => {
          if (!focusSet.size) return;
          bHost.querySelectorAll('.b3-chip').forEach(btn => {
            const t = String(btn.textContent || '').trim().toLowerCase();
            btn.classList.toggle('hw-focus-chip', focusSet.has(t));
          });
        };
        highlightChips();
        const chipsEl = bHost.querySelector('.b3-chips');
        const mo = chipsEl ? new MutationObserver(highlightChips) : null;
        if (mo) mo.observe(chipsEl, { childList: true });
        activeCleanup = () => { if (mo) mo.disconnect(); if (api && api.destroy) api.destroy(); };
      };

      const renderQ = () => {
        const q = qs[idx];
        const pct = Math.round(50 + (idx / Math.max(1, qs.length)) * 50);
        const card = h('section', { class: 'glass' },
          h('div', { class: 'hw-top' },
            h('button', { type: 'button', class: 'hw-back', onclick: () => { if (bWords.length && g.mountBlocks3D) { phase = 'blocks'; renderBlocks(); } else { activeTask = null; stopRunner(); draw(); } } }, bWords.length && g.mountBlocks3D ? '← 3D Blocks' : '← To-Do'),
            h('span', { class: 'hw-step' }, `Practice · ${idx + 1} / ${qs.length}`)
          ),
          h('div', { class: 'hw-bar' }, h('i', { style: `width:${pct}%` })),
          h('p', { class: 'hw-q' }, q.q),
          h('div', { class: 'hw-opts' },
            (q.o || []).map((opt, oi) => h('button', {
              type: 'button', class: 'hw-opt', onclick: e => {
                if (locked) return;
                if (oi === q.a) {
                  locked = true;
                  e.currentTarget.classList.add('ok');
                  const why = h('div', { class: 'hw-why' }, q.why || 'Nice work! ⭐');
                  const next = h('button', {
                    type: 'button', class: 'cta solo', onclick: () => {
                      idx++; locked = false;
                      if (idx >= qs.length) completeTask(item, 'phonics', missed);
                      else renderQ();
                    }
                  }, h('b', {}, idx + 1 >= qs.length ? 'Finish Phonics ✓' : 'Next →'));
                  card.append(why, next);
                } else {
                  e.currentTarget.classList.add('no');
                  const target = (q.o || [])[q.a];
                  if (target) missed.push(target);
                }
              }
            }, opt))
          )
        );
        host.replaceChildren(card);
      };

      if (phase === 'blocks') renderBlocks();
      else renderQ();
    }

    // ---------- Runner 2: Sight Words (Read & Write) ----------
    function drawSight(item) {
      const words = (item.week.hfw || []).slice();
      let idx = 0, phase = 'say'; // 'say' -> 'memory'
      const missed = [];

      const renderStep = () => {
        stopRunner();
        const word = words[idx];
        const pct = Math.round(((idx + (phase === 'memory' ? 0.5 : 0)) / Math.max(1, words.length)) * 100);
        const card = h('section', { class: 'glass' },
          h('div', { class: 'hw-top' },
            h('button', { type: 'button', class: 'hw-back', onclick: () => { activeTask = null; stopRunner(); draw(); } }, '← To-Do'),
            h('span', { class: 'hw-step' }, `Sight Words · ${idx + 1} / ${words.length}`)
          ),
          h('div', { class: 'hw-bar' }, h('i', { style: `width:${pct}%` }))
        );

        if (phase === 'say') {
          const micHost = h('div', {});
          const box = h('div', { class: 'hw-wordbox' },
            h('p', { class: 'lab' }, 'Step 1 · Hear & Say'),
            h('div', { class: 'hw-bigword' }, maskWordForStep(word, 'say')),
            h('div', { class: 'hw-actions' },
              h('button', { type: 'button', class: 'btn sm ghost', onclick: () => speakWord(word) }, '🔊 Hear word'),
              h('button', { type: 'button', class: 'btn sm sage', onclick: () => { phase = 'memory'; renderStep(); } }, 'Write from memory →')
            ),
            micHost
          );
          card.append(box);
          host.replaceChildren(card);
          if (g.CoachSpeech && g.CoachSpeech.mountWordCheck) {
            g.CoachSpeech.mountWordCheck(micHost, {
              word, relaxed: true,
              onPass: () => { setTimeout(() => { if (alive && activeTask === 'sight') { phase = 'memory'; renderStep(); } }, 650); },
              onMiss: () => { missed.push(word); }
            });
          }
        } else {
          // Memory writing step: target word is MASKED so spelling is never exposed.
          let peeking = false;
          const wordEl = h('div', { class: 'hw-masked' }, maskWordForStep(word, 'memory'));
          const inp = h('input', { type: 'text', placeholder: 'Type the word…', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false' });
          const msg = h('p', { class: 'hw-msg', role: 'status' }, '');
          const canvas = h('canvas', { class: 'hw-board', 'aria-label': 'Writing practice board' });
          const clearCanvas = setupCanvas(canvas);

          const checkIt = () => {
            if (checkSpelling(inp.value, word)) {
              msg.className = 'hw-msg ok';
              msg.textContent = 'Great spelling! ⭐';
              setTimeout(() => {
                if (!alive || activeTask !== 'sight') return;
                idx++; phase = 'say';
                if (idx >= words.length) completeTask(item, 'sight', missed);
                else renderStep();
              }, 600);
            } else {
              missed.push(word);
              msg.className = 'hw-msg no';
              msg.textContent = 'Almost — tap Hear or Peek, then try again.';
            }
          };

          const box = h('div', { class: 'hw-wordbox' },
            h('p', { class: 'lab' }, 'Step 2 · Write from memory'),
            wordEl,
            h('div', { class: 'hw-actions' },
              h('button', { type: 'button', class: 'btn sm ghost', onclick: () => speakWord(word) }, '🔊 Hear word'),
              h('button', { type: 'button', class: 'btn sm ghost', onclick: () => {
                if (peeking) return;
                peeking = true;
                wordEl.textContent = word;
                wordEl.className = 'hw-bigword';
                setTimeout(() => { peeking = false; wordEl.textContent = maskWordForStep(word, 'memory'); wordEl.className = 'hw-masked'; }, 1400);
              } }, '👀 Peek')
            )
          );

          const board = h('div', { class: 'hw-board-wrap' },
            h('div', { class: 'hw-board-head' },
              h('span', { class: 'lab' }, 'Practice writing with your finger or pencil'),
              h('button', { type: 'button', class: 'btn sm ghost', onclick: clearCanvas }, 'Clear')
            ),
            canvas,
            h('div', { class: 'hw-type-row' },
              inp,
              h('button', { type: 'button', class: 'btn', onclick: checkIt }, 'Check')
            ),
            msg
          );
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); checkIt(); } });
          card.append(box, board);
          host.replaceChildren(card);
        }
      };
      renderStep();
    }

    // ---------- Runner 3: Vocabulary (Meaning & Writing Board) ----------
    function drawVocab(item) {
      const entries = (item.week.vocab || []).slice();
      let idx = 0, phase = 'meaning'; // 'meaning' -> 'write'
      const missed = [];

      const renderStep = () => {
        stopRunner();
        const [word, enDef, arDef] = entries[idx];
        const pct = Math.round(((idx + (phase === 'write' ? 0.5 : 0)) / Math.max(1, entries.length)) * 100);
        const card = h('section', { class: 'glass' },
          h('div', { class: 'hw-top' },
            h('button', { type: 'button', class: 'hw-back', onclick: () => { activeTask = null; stopRunner(); draw(); } }, '← To-Do'),
            h('span', { class: 'hw-step' }, `Vocabulary · ${idx + 1} / ${entries.length}`)
          ),
          h('div', { class: 'hw-bar' }, h('i', { style: `width:${pct}%` }))
        );

        const picSrc = vocabPicSrc(word, playPics);
        const makePic = () => {
          if (!picSrc) return null;
          const img = h('img', { class: 'hw-pic', src: picSrc, alt: '', loading: 'lazy' });
          img.addEventListener('error', () => { img.hidden = true; });
          return img;
        };

        if (phase === 'meaning') {
          // Pick 2 distractors from other vocab words
          const others = entries.filter((_, j) => j !== idx).map(e => e[0]).slice(0, 2);
          const choices = [word, ...others].sort((a, b) => a.localeCompare(b));
          const box = h('div', { class: 'hw-wordbox' },
            h('p', { class: 'lab' }, 'Step 1 · Match the meaning'),
            makePic(),
            h('p', { class: 'hw-meaning' }, enDef || 'Pick the matching word'),
            arDef && h('p', { class: 'hw-ar', dir: 'rtl', lang: 'ar' }, arDef)
          );
          const opts = h('div', { class: 'hw-opts' },
            choices.map(ch => h('button', {
              type: 'button', class: 'hw-opt', onclick: e => {
                if (ch === word) {
                  e.currentTarget.classList.add('ok');
                  speakWord(word);
                  setTimeout(() => { if (alive && activeTask === 'vocab') { phase = 'write'; renderStep(); } }, 550);
                } else {
                  e.currentTarget.classList.add('no');
                  missed.push(word);
                }
              }
            }, ch))
          );
          card.append(box, opts);
          host.replaceChildren(card);
        } else {
          // Step 2: Say it + Write from memory (target word masked!)
          let peeking = false;
          const wordEl = h('div', { class: 'hw-masked' }, maskWordForStep(word, 'memory'));
          const micHost = h('div', {});
          const inp = h('input', { type: 'text', placeholder: 'Spell the vocabulary word…', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false' });
          const msg = h('p', { class: 'hw-msg', role: 'status' }, '');
          const canvas = h('canvas', { class: 'hw-board', 'aria-label': 'Vocabulary writing board' });
          const clearCanvas = setupCanvas(canvas);

          const checkIt = () => {
            if (checkSpelling(inp.value, word)) {
              msg.className = 'hw-msg ok';
              msg.textContent = 'Nailed it! ⭐';
              setTimeout(() => {
                if (!alive || activeTask !== 'vocab') return;
                idx++; phase = 'meaning';
                if (idx >= entries.length) completeTask(item, 'vocab', missed);
                else renderStep();
              }, 600);
            } else {
              missed.push(word);
              msg.className = 'hw-msg no';
              msg.textContent = 'Check the spelling — tap Hear or Peek and try again.';
            }
          };

          const box = h('div', { class: 'hw-wordbox' },
            h('p', { class: 'lab' }, 'Step 2 · Say & Write'),
            makePic(),
            wordEl,
            h('p', { class: 'hw-meaning' }, enDef || ''),
            h('div', { class: 'hw-actions' },
              h('button', { type: 'button', class: 'btn sm ghost', onclick: () => speakWord(word) }, '🔊 Hear word'),
              h('button', { type: 'button', class: 'btn sm ghost', onclick: () => {
                if (peeking) return;
                peeking = true;
                wordEl.textContent = word;
                wordEl.className = 'hw-bigword';
                setTimeout(() => { peeking = false; wordEl.textContent = maskWordForStep(word, 'memory'); wordEl.className = 'hw-masked'; }, 1400);
              } }, '👀 Peek')
            ),
            micHost
          );

          const board = h('div', { class: 'hw-board-wrap' },
            h('div', { class: 'hw-board-head' },
              h('span', { class: 'lab' }, 'Writing board'),
              h('button', { type: 'button', class: 'btn sm ghost', onclick: clearCanvas }, 'Clear')
            ),
            canvas,
            h('div', { class: 'hw-type-row' },
              inp,
              h('button', { type: 'button', class: 'btn', onclick: checkIt }, 'Check')
            ),
            msg
          );
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); checkIt(); } });
          card.append(box, board);
          host.replaceChildren(card);
          if (g.CoachSpeech && g.CoachSpeech.mountWordCheck) {
            g.CoachSpeech.mountWordCheck(micHost, {
              word, relaxed: true,
              onMiss: () => { missed.push(word); }
            });
          }
        }
      };
      renderStep();
    }

    // ---------- Runner 4: Reading Aloud (CoachSpeech Vosk WASM) ----------
    function drawReading(item) {
      stopRunner();
      const w = item.week;
      const text = extractReadingText(w);
      const flHost = h('div', {});
      const card = h('section', { class: 'glass' },
        h('div', { class: 'hw-top' },
          h('button', { type: 'button', class: 'hw-back', onclick: () => { activeTask = null; stopRunner(); draw(); } }, '← To-Do'),
          h('span', { class: 'hw-step' }, 'Read Aloud')
        ),
        h('p', { class: 'hw-q' }, w.readTitle || 'Weekly Reading'),
        flHost,
        h('div', { class: 'fl-fallback' },
          h('small', {}, 'Mic off or reading together with a parent?'),
          h('button', { type: 'button', class: 'btn sm sage', onclick: () => completeTask(item, 'reading', []) }, 'We read it aloud ✓')
        )
      );
      host.replaceChildren(card);

      if (g.CoachSpeech && g.CoachSpeech.mountFluency) {
        activeCleanup = g.CoachSpeech.mountFluency(flHost, {
          text, relaxed: true, showWpm: true,
          onDone: sc => {
            const missed = (sc && Array.isArray(sc.missedWords)) ? sc.missedWords : [];
            const doneBtn = h('button', {
              type: 'button', class: 'cta solo',
              onclick: () => completeTask(item, 'reading', missed)
            }, h('b', {}, `Mark Reading Done (${sc ? sc.pct : 100}%) ✓`));
            card.append(doneBtn);
          }
        });
      } else {
        flHost.append(h('p', { class: 'fl-words' }, text));
      }
    }

    function draw() {
      if (!alive) return;
      if (weeks === null) {
        host.replaceChildren(h('section', { class: 'glass' }, h('p', { class: 'quiet' }, 'Loading this week\'s homework…')));
        return;
      }
      const item = currentItem();
      if (!item) {
        host.replaceChildren(h('section', { class: 'glass' }, h('p', { class: 'quiet' }, 'No homework week found yet.')));
        return;
      }
      if (activeTask === 'phonics') drawPhonics(item);
      else if (activeTask === 'sight') drawSight(item);
      else if (activeTask === 'vocab') drawVocab(item);
      else if (activeTask === 'reading') drawReading(item);
      else drawOverview(item);
    }

    draw();
    loadHomeData().then(res => {
      if (!alive) return;
      weeks = (res && res.weeks && res.weeks[String(kid.grade)]) || [];
      playPics = (res && res.playPics) || {};
      const picked = pickWeek(weeks, preferredWeek);
      selectedKey = picked ? picked.key : null;
      draw();
    });

    return () => { alive = false; stopRunner(); };
  };
})(globalThis);
