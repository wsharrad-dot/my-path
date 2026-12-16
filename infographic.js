// Weekly Bilingual Visual Infographic for parent.html (Home tab).
// Pure helpers live on globalThis.PInfographic (Node-testable); DOM renderer mounts inside Home tab.
(function (g) {
  const norm = w => String(w || '').trim().toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');

  // Parse Science weeks from home.html's #more-weeks (newest first per grade).
  function extractScienceWeeks(homeHtml) {
    const out = { 1: [], 2: [] };
    if (!homeHtml) return out;
    const m = String(homeHtml).match(/<script\s+type="application\/json"\s+id="more-weeks">([\s\S]*?)<\/script>/);
    if (!m) return out;
    let raw;
    try { raw = JSON.parse(m[1]); } catch (e) { return out; }
    for (const gr of ['1', '2']) {
      const list = Array.isArray(raw[gr]) ? raw[gr] : [];
      out[gr] = list
        .filter(item => item && item.key && /^sci/i.test(item.key) && item.week)
        .slice()
        .reverse();
    }
    return out;
  }

  // Normalize a vocab entry ([word, en, ar] or string) into { word, en, ar }.
  function normalizeVocab(list) {
    if (!Array.isArray(list)) return [];
    return list
      .map(entry => {
        if (Array.isArray(entry)) {
          return {
            word: String(entry[0] || '').trim(),
            en: String(entry[1] || '').trim(),
            ar: String(entry[2] || '').trim(),
          };
        }
        if (entry && typeof entry === 'object') {
          return {
            word: String(entry.word || entry.w || '').trim(),
            en: String(entry.en || entry.def || '').trim(),
            ar: String(entry.ar || '').trim(),
          };
        }
        return { word: String(entry || '').trim(), en: '', ar: '' };
      })
      .filter(v => v.word);
  }

  // Normalize grammar rule ([title, explanation, example] or string).
  function normalizeRule(rule) {
    if (!rule) return null;
    if (Array.isArray(rule)) {
      const title = String(rule[0] || '').trim();
      const desc = String(rule[1] || '').trim();
      const example = String(rule[2] || '').trim();
      return (title || desc || example) ? { title, desc, example } : null;
    }
    const text = String(rule).trim();
    return text ? { title: 'Grammar Focus', desc: text, example: '' } : null;
  }

  // Pick matching Science week by explicit key, else align by index to English week, else newest.
  function pickScienceWeek(sciList, preferredSciKey, enIndex) {
    if (!Array.isArray(sciList) || !sciList.length) return null;
    if (preferredSciKey) {
      const clean = String(preferredSciKey).replace(/^g[12]-/i, '').toLowerCase();
      const exact = sciList.find(x => String(x.key).toLowerCase() === clean);
      if (exact) return exact;
    }
    const idx = typeof enIndex === 'number' && enIndex >= 0 ? Math.min(enIndex, sciList.length - 1) : 0;
    return sciList[idx] || sciList[0];
  }

  // Build a clean view-model for either English or Science week.
  function buildModel(item, subject, extractFocusSounds) {
    if (!item || !item.week) return null;
    const w = item.week;
    const isSci = subject === 'science' || /^sci/i.test(String(item.key || ''));
    const vocab = normalizeVocab(w.vocab);
    const pics = (w.pics && typeof w.pics === 'object') ? w.pics : {};

    if (isSci) {
      const facts = Array.isArray(w.facts) ? w.facts.map(f => String(f || '').trim()).filter(Boolean) : [];
      return {
        subject: 'science',
        key: item.key,
        tab: item.tab || String(item.key).toUpperCase(),
        title: String(w.name || 'Science Focus').trim(),
        eq: String(w.eq || '').trim(),
        facts,
        vocab,
        pics,
        homeAr: String(w.home || '').trim(),
        task: (w.task && (w.task.en || w.task.ar)) ? { en: String(w.task.en || '').trim(), ar: String(w.task.ar || '').trim() } : null,
      };
    }

    const words = Array.isArray(w.words) ? w.words.map(x => String(x || '').trim()).filter(Boolean) : [];
    const hfw = Array.isArray(w.hfw) ? w.hfw.map(x => String(x || '').trim()).filter(Boolean) : [];
    const sounds = typeof extractFocusSounds === 'function' ? extractFocusSounds(w) : [];
    return {
      subject: 'english',
      key: item.key,
      tab: item.tab || String(item.key).toUpperCase(),
      title: String(w.name || 'Weekly English').trim(),
      eq: String(w.eq || '').trim(),
      sound: String(w.sound || '').trim(),
      sounds: Array.isArray(sounds) ? sounds.slice(0, 6) : [],
      words,
      hfw,
      vocab,
      pics,
      rule: normalizeRule(w.rule),
      tipAr: String(w.tip || '').trim(),
      task: (w.task && (w.task.en || w.task.ar)) ? { en: String(w.task.en || '').trim(), ar: String(w.task.ar || '').trim() } : null,
    };
  }

  // Resolve emoji fallback from week.pics for a word.
  function emojiForWord(word, pics) {
    if (!pics || typeof pics !== 'object') return '';
    const w = norm(word);
    if (!w) return '';
    if (pics[w]) return pics[w];
    for (const [k, v] of Object.entries(pics)) {
      if (norm(k) === w && v) return v;
    }
    return '';
  }

  const API = {
    extractScienceWeeks,
    normalizeVocab,
    normalizeRule,
    pickScienceWeek,
    buildModel,
    emojiForWord,
  };
  g.PInfographic = API;
  if (typeof document === 'undefined') return;

  // ---------- DOM Renderer ----------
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

  function speak(word, btn) {
    if (!word) return;
    if (g.speak) g.speak(word);
    if (btn) {
      btn.classList.remove('ig-pulse');
      void btn.offsetWidth;
      btn.classList.add('ig-pulse');
    }
  }

  function playSound(part, btn) {
    if (!part) return;
    if (g.PHomework && g.PHomework.playPhonicsClip) g.PHomework.playPhonicsClip(part);
    if (btn) {
      btn.classList.remove('ig-pulse');
      void btn.offsetWidth;
      btn.classList.add('ig-pulse');
    }
  }

  function bilingualLabel(en, ar) {
    return h('div', { class: 'ig-tile-hd' },
      h('span', { class: 'ig-lbl-en' }, en),
      h('span', { class: 'ig-lbl-ar', dir: 'rtl', lang: 'ar' }, ar)
    );
  }

  // Isolate inline English words/sentences inside Arabic text so punctuation never flips in RTL.
  function arBdiNodes(text) {
    const s = String(text || '');
    const re = /(["'“”]?[A-Za-z][A-Za-z0-9\s,'’._?!:-]*[A-Za-z0-9.?!'"“”])/g;
    const out = [];
    let last = 0, m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > last) out.push(s.slice(last, m.index));
      out.push(h('bdi', { dir: 'ltr' }, m[0]));
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push(s.slice(last));
    return out;
  }

  function vocabGrid(model, playPics) {
    if (!model.vocab.length) return null;
    const picFn = g.PHomework && g.PHomework.vocabPicSrc;
    return h('div', { class: 'ig-tile ig-vocab-tile' },
      bilingualLabel(model.subject === 'science' ? 'Science Words' : 'Key Vocabulary', model.subject === 'science' ? 'مفردات العلوم' : 'المفردات الجديدة'),
      h('div', { class: 'ig-vocab-grid' },
        model.vocab.map(v => {
          const emoji = emojiForWord(v.word, model.pics);
          const src = picFn ? picFn(v.word, playPics) : '';
          const fallback = h('span', { class: 'ig-v-fb', 'aria-hidden': 'true' }, emoji || v.word.slice(0, 1).toUpperCase());
          const thumb = h('div', { class: 'ig-v-thumb' }, fallback);
          if (src) {
            const img = h('img', {
              src,
              alt: v.word,
              loading: 'lazy',
              decoding: 'async',
              onload: () => { fallback.style.display = 'none'; },
              onerror: () => { img.remove(); },
            });
            thumb.append(img);
          }
          const card = h('button', {
            type: 'button',
            class: 'ig-v-card',
            'aria-label': `Hear ${v.word}`,
            onclick: e => speak(v.word, e.currentTarget),
          },
            thumb,
            h('div', { class: 'ig-v-txt' },
              h('div', { class: 'ig-v-top' },
                h('b', { class: 'ig-v-word' }, v.word),
                h('span', { class: 'ig-v-sp', 'aria-hidden': 'true' }, '🔊')
              ),
              v.ar ? h('span', { class: 'ig-v-ar', dir: 'rtl', lang: 'ar' }, v.ar) : null,
              v.en ? h('small', { class: 'ig-v-en' }, v.en) : null
            )
          );
          return card;
        })
      )
    );
  }

  function renderEnglish(model, playPics) {
    const blocks = [];

    // 1. Big Question banner
    if (model.eq) {
      blocks.push(h('div', { class: 'ig-banner' },
        bilingualLabel('Big Question', 'سؤال الأسبوع'),
        h('p', { class: 'ig-eq' }, model.eq)
      ));
    }

    // 2. Phonics & Sight Words 2-col row
    const hasPhonics = !!(model.sound || model.sounds.length || model.words.length);
    const hasHfw = model.hfw.length > 0;
    if (hasPhonics || hasHfw) {
      blocks.push(h('div', { class: 'ig-grid-2' },
        hasPhonics ? h('div', { class: 'ig-tile ig-phonics' },
          bilingualLabel('Phonics Sound', 'الصوت المستهدف'),
          model.sounds.length ? h('div', { class: 'ig-sound-row' },
            model.sounds.map(s => h('button', {
              type: 'button',
              class: 'ig-sound-pill',
              'aria-label': `Hear sound ${s}`,
              onclick: e => playSound(s, e.currentTarget),
            }, h('span', {}, s), h('i', { 'aria-hidden': 'true' }, '🔊')))
          ) : null,
          model.sound ? h('p', { class: 'ig-sound-desc' }, model.sound) : null,
          model.words.length ? h('div', { class: 'ig-chips' },
            model.words.map(w => h('button', {
              type: 'button',
              class: 'ig-chip',
              'aria-label': `Hear ${w}`,
              onclick: e => speak(w, e.currentTarget),
            }, w))
          ) : null
        ) : null,
        hasHfw ? h('div', { class: 'ig-tile ig-hfw' },
          bilingualLabel('Sight Words', 'كلمات عالية التكرار'),
          h('div', { class: 'ig-chips ig-chips-hfw' },
            model.hfw.map(w => h('button', {
              type: 'button',
              class: 'ig-chip ig-chip-sage',
              'aria-label': `Hear ${w}`,
              onclick: e => speak(w, e.currentTarget),
            }, w, h('i', { 'aria-hidden': 'true' }, '🔊')))
          )
        ) : null
      ));
    }

    // 3. Picture Vocabulary grid
    const vg = vocabGrid(model, playPics);
    if (vg) blocks.push(vg);

    // 4. Grammar rule tile
    if (model.rule) {
      blocks.push(h('div', { class: 'ig-tile ig-grammar' },
        bilingualLabel('Grammar', 'القاعدة النحوية'),
        h('b', { class: 'ig-gram-title' }, model.rule.title),
        model.rule.desc ? h('p', { class: 'ig-gram-desc' }, model.rule.desc) : null,
        model.rule.example ? h('button', {
          type: 'button',
          class: 'ig-gram-ex',
          'aria-label': `Hear example: ${model.rule.example}`,
          onclick: e => speak(model.rule.example, e.currentTarget),
        }, h('span', {}, `“${model.rule.example}”`), h('i', { 'aria-hidden': 'true' }, '🔊')) : null
      ));
    }

    // 5. Home Tip & Family Activity
    if (model.tipAr || model.task) {
      blocks.push(h('div', { class: 'ig-tile ig-home-tip' },
        bilingualLabel('At Home · 5-Min Activity', 'نشاط منزلي للأهل'),
        model.tipAr ? h('p', { class: 'ig-ar-body', dir: 'rtl', lang: 'ar' }, arBdiNodes(model.tipAr)) : null,
        model.task && model.task.en ? h('div', { class: 'ig-task-box' },
          h('p', { class: 'ig-task-en' }, '🎯 ', model.task.en),
          model.task.ar ? h('p', { class: 'ig-ar-body ig-task-ar', dir: 'rtl', lang: 'ar' }, arBdiNodes(model.task.ar)) : null
        ) : null
      ));
    }

    return blocks;
  }

  function renderScience(model, playPics, sciList, onSciWeekChange) {
    const blocks = [];

    if (Array.isArray(sciList) && sciList.length > 1) {
      blocks.push(h('div', { class: 'ig-sci-bar' },
        h('span', { class: 'ig-sci-lbl', dir: 'rtl', lang: 'ar' }, 'اختر درس العلوم'),
        h('select', {
          class: 'ig-sci-select',
          'aria-label': 'Choose science week',
          onchange: e => onSciWeekChange && onSciWeekChange(e.target.value),
        }, sciList.map(x => h('option', { value: x.key, selected: x.key === model.key }, `${x.tab || x.key.toUpperCase()} · ${x.week.name || ''}`)))
      ));
    }

    // 1. Science Big Question Banner
    blocks.push(h('div', { class: 'ig-banner ig-banner-sci' },
      bilingualLabel('Science Focus', 'تركيز العلوم'),
      h('h3', { class: 'ig-sci-title' }, model.title),
      model.eq ? h('p', { class: 'ig-eq' }, model.eq) : null
    ));

    // 2. Core Facts
    if (model.facts.length) {
      blocks.push(h('div', { class: 'ig-tile ig-facts' },
        bilingualLabel('Key Science Ideas', 'أفكار أساسية'),
        h('ol', { class: 'ig-fact-list' },
          model.facts.map((fact, idx) => h('li', {},
            h('span', { class: 'ig-fact-num', 'aria-hidden': 'true' }, String(idx + 1)),
            h('span', { class: 'ig-fact-txt' }, fact),
            h('button', {
              type: 'button',
              class: 'ig-fact-sp',
              'aria-label': `Hear fact ${idx + 1}`,
              onclick: e => speak(fact, e.currentTarget),
            }, '🔊')
          ))
        )
      ));
    }

    // 3. Science Vocabulary
    const vg = vocabGrid(model, playPics);
    if (vg) blocks.push(vg);

    // 4. Try at Home
    if (model.homeAr || model.task) {
      blocks.push(h('div', { class: 'ig-tile ig-home-tip ig-home-sci' },
        bilingualLabel('Try at Home', 'جرّب في البيت'),
        model.homeAr ? h('p', { class: 'ig-ar-body', dir: 'rtl', lang: 'ar' }, arBdiNodes(model.homeAr)) : null,
        model.task && model.task.en ? h('div', { class: 'ig-task-box' },
          h('p', { class: 'ig-task-en' }, '🔬 ', model.task.en),
          model.task.ar ? h('p', { class: 'ig-ar-body ig-task-ar', dir: 'rtl', lang: 'ar' }, arBdiNodes(model.task.ar)) : null
        ) : null
      ));
    }

    return blocks;
  }

  /**
   * Build the interactive weekly infographic <section> for parent.html's Home tab.
   * Options:
   * - grade, enItem, enIndex, sciList, sciKey, subject ('english'|'science'), playPics
   * - onSubjectChange(sub), onSciWeekChange(key)
   */
  API.renderCard = function renderCard(opts) {
    const {
      grade,
      enItem,
      enIndex = 0,
      sciList = [],
      sciKey = null,
      subject = 'english',
      playPics = {},
      onSubjectChange,
      onSciWeekChange,
    } = opts || {};

    const hasSci = Array.isArray(sciList) && sciList.length > 0;
    const activeSub = (subject === 'science' && hasSci) ? 'science' : 'english';
    const extractSounds = g.PHomework && g.PHomework.extractFocusSounds;
    const sciItem = hasSci ? pickScienceWeek(sciList, sciKey, enIndex) : null;
    const activeItem = activeSub === 'science' ? sciItem : enItem;
    const model = buildModel(activeItem, activeSub, extractSounds);

    if (!model) {
      return h('section', { class: 'glass ig-wrap', 'aria-label': 'Weekly infographic' },
        h('div', { class: 'ig-head' },
          h('div', {},
            h('p', { class: 'lab' }, 'This Week at a Glance'),
            h('p', { class: 'ig-head-ar', dir: 'rtl', lang: 'ar' }, 'ملخص الأسبوع للأهل')
          )
        ),
        h('p', { class: 'quiet' }, 'Loading this week’s infographic…')
      );
    }

    const bodyBlocks = activeSub === 'science'
      ? renderScience(model, playPics, sciList, onSciWeekChange)
      : renderEnglish(model, playPics);

    return h('section', {
      class: 'glass ig-wrap' + (activeSub === 'science' ? ' ig-mode-sci' : ''),
      'aria-labelledby': 'ig-title',
    },
      h('div', { class: 'ig-head' },
        h('div', { class: 'ig-head-txt' },
          h('p', { class: 'lab', id: 'ig-title' }, `Grade ${grade} · Week at a Glance`),
          h('p', { class: 'ig-head-ar', dir: 'rtl', lang: 'ar' }, 'ملخص الأسبوع · اضغط على أي كلمة للاستماع')
        ),
        hasSci ? h('div', { class: 'ig-sub-toggle', role: 'group', 'aria-label': 'Subject' },
          h('button', {
            type: 'button',
            class: 'ig-sub-btn',
            'aria-pressed': String(activeSub === 'english'),
            onclick: () => onSubjectChange && onSubjectChange('english'),
          }, '📘 English'),
          h('button', {
            type: 'button',
            class: 'ig-sub-btn',
            'aria-pressed': String(activeSub === 'science'),
            onclick: () => onSubjectChange && onSubjectChange('science'),
          }, '🔬 Science')
        ) : null
      ),
      h('div', { class: 'ig-body' }, bodyBlocks)
    );
  };
})(globalThis);
