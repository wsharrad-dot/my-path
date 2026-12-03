/* blocks3d.js: 3D phonics letter blocks for Grade 1-2.
   Defines one global: mountBlocks3D(host, words, opts) -> { destroy() }.
   words: [{ parts: ["sh","i","p"], emoji?: "🚢", word?: "ship" }]; opts.speak(text); opts.flat === true forces the 2D tiles.
   Plain ES2020, no modules: it is pasted inside a script tag, so never write a closing script tag in this file. */
(function () {
  'use strict';
  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var VOWEL = '#22C55E';
  var COLS = ['#3B82F6', '#EC4899', '#F59E0B', '#8B5CF6', '#F97316', '#06B6D4'];
  var FONT = '"Andika", "Trebuchet MS", sans-serif';
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  var isVowel = function (ch) { return /[aeiou]/i.test(ch); };
  var colorOf = function (ch, j) { return isVowel(ch) ? VOWEL : COLS[j % COLS.length]; };
  var spoken = function (ch) { return ch.replace(/_/g, ''); };   // "_e" is shown as written but said as "e"
  var now = function () { return performance.now() / 1000; };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // :where() keeps specificity at zero so the page's own .b3-* rules always win
  var U = function (n) { return 'calc(var(--u) * ' + n + ')'; };
  var CSS = [
    ':where(.b3-root){font-family:' + FONT + ';color:var(--ink,#18242f)}',
    ':where(.b3-box){position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:16px;border:1px solid var(--line,#d5dde4);background:linear-gradient(#BFE3FF,#EEF7FF 70%,#FFF8EC);--u:1px;touch-action:manipulation;user-select:none;-webkit-user-select:none}',
    ':where(.b3-box) canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    ':where(.b3-tip){position:absolute;left:50%;top:' + U(16) + ';transform:translateX(-50%);z-index:2;padding:' + U(8) + ' ' + U(22) + ';border-radius:999px;background:rgba(255,255,255,.92);border:3px solid #CBD5E1;font-weight:700;font-size:max(15px,' + U(28) + ');white-space:nowrap;pointer-events:none}',
    ':where(.b3-tip.b3-word){left:' + U(20) + ';transform:none;font-size:max(22px,' + U(52) + ');border-color:#3E9A5A;color:#15803D}',   // top-left, clear of the picture card
    ':where(.b3-row){display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:10px 0}',
    ':where(.b3-btn){min-height:44px;padding:6px 18px;border-radius:12px;border:2px solid var(--accent,#0f6e8c);background:var(--paper,#fff);color:var(--accent,#0f6e8c);font:inherit;font-weight:700;font-size:1.05rem;cursor:pointer}',
    ':where(.b3-btn.b3-main){background:var(--accent,#0f6e8c);color:var(--paper,#fff)}',
    ':where(.b3-chip){min-height:44px;min-width:48px;padding:4px 14px;border-radius:10px;border:2px solid var(--line,#d5dde4);background:var(--paper,#fff);color:var(--ink,#18242f);font:700 1.3rem ' + FONT + ';cursor:pointer}',
    ':where(.b3-chip[aria-pressed="true"]){border-color:#F59E0B;background:#FEF3C7}',
    ':where(.b3-btn,.b3-chip,.b3-tile):focus-visible{outline:3px solid #F59E0B;outline-offset:2px}',
    ':where(.b3-count){text-align:center;margin:0;font-size:.95rem;opacity:.8}',
    ':where(.b3-flat){position:absolute;inset:0}',
    ':where(.b3-pic){position:absolute;left:0;right:0;top:' + U(84) + ';text-align:center;font-family:' + EMOJI_FONT + ';font-size:' + U(170) + ';line-height:1.1;opacity:0;transform:scale(.3);transition:opacity .3s,transform .5s cubic-bezier(.3,1.6,.5,1);pointer-events:none}',
    ':where(.b3-pic.b3-on){opacity:1;transform:none}',
    ':where(.b3-tiles){position:absolute;left:0;right:0;top:' + U(300) + ';display:flex;justify-content:center;gap:' + U(28) + '}',
    ':where(.b3-tile){min-width:max(48px,' + U(130) + ');height:max(52px,' + U(150) + ');padding:' + U(12) + ';border:0;border-radius:' + U(24) + ';box-shadow:0 ' + U(8) + ' 0 rgba(0,0,0,.18);cursor:pointer;font:inherit;transition:translate .5s cubic-bezier(.3,1.3,.5,1),box-shadow .2s}',
    ':where(.b3-face){display:flex;align-items:center;justify-content:center;height:100%;padding:0 ' + U(14) + ';border-radius:' + U(16) + ';background:#fff;color:#0F172A;font-weight:700;font-size:max(24px,' + U(92) + ');line-height:1}',
    ':where(.b3-tile.b3-v .b3-face){color:#15803D}',
    ':where(.b3-tile.b3-lit){box-shadow:0 0 0 ' + U(6) + ' #FDE68A,0 0 ' + U(30) + ' #F59E0B}',
    ':where(.b3-tile.b3-hop){animation:b3hop .45s ease-out}',
    '@keyframes b3hop{40%{transform:translateY(-35%)}}',
    '@media (prefers-reduced-motion: reduce){:where(.b3-root) *{animation:none!important;transition:none!important}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('b3css')) return;
    var s = el('style'); s.id = 'b3css'; s.textContent = CSS;
    var h = document.head || document.documentElement; h.insertBefore(s, h.firstChild);
  }

  function hasWebGL() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }

  // one shared loader for every mount on the page
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!window.__b3three) {
      window.__b3three = new Promise(function (res, rej) {
        var s = document.createElement('script'); s.src = THREE_URL; s.async = true; s.crossOrigin = 'anonymous';
        var t = setTimeout(function () { rej(new Error('three.js took too long')); }, 8000);
        s.onload = function () { clearTimeout(t); window.THREE ? res(window.THREE) : rej(new Error('three.js missing')); };
        s.onerror = function () { clearTimeout(t); window.__b3three = null; rej(new Error('three.js failed to load')); };
        document.head.appendChild(s);
      });
    }
    return window.__b3three;
  }

  /* ---------- 2D tiles (fallback and opts.flat) ---------- */
  function makeFlat(box, st, cur, tap) {
    var wrap = el('div', 'b3-flat'), pic = el('div', 'b3-pic'), row = el('div', 'b3-tiles'), tiles = [], u = 1;
    pic.setAttribute('aria-hidden', 'true');
    wrap.appendChild(pic); wrap.appendChild(row); box.appendChild(wrap);
    var view = {
      flat: true,
      load: function () {
        row.textContent = '';
        var w = cur();
        tiles = w.parts.map(function (ch, j) {
          var b = el('button', 'b3-tile' + (isVowel(ch) ? ' b3-v' : ''));
          b.type = 'button'; b.style.background = colorOf(ch, j);
          b.appendChild(el('span', 'b3-face', ch));
          b.addEventListener('click', function () { tap(j); });
          b.addEventListener('animationend', function () { b.classList.remove('b3-hop'); });
          row.appendChild(b); return b;
        });
        pic.textContent = w.emoji;
      },
      sync: function () {
        var mid = (tiles.length - 1) / 2, gap = 28 * u;   // gap matches the 28u flex gap, so blended tiles touch
        tiles.forEach(function (b, j) {
          b.classList.toggle('b3-lit', st.lit.indexOf(j) >= 0 && !st.blended);
          b.style.translate = st.blended ? ((mid - j) * gap).toFixed(1) + 'px 0' : '';
        });
        pic.classList.toggle('b3-on', st.blended && !!cur().emoji);
      },
      hop: function (j) { var b = tiles[j]; if (!b) return; b.classList.remove('b3-hop'); void b.offsetWidth; b.classList.add('b3-hop'); },
      resize: function (w) { u = w / 960; view.sync(); },
      destroy: function () { wrap.remove(); }
    };
    return view;
  }

  /* ---------- 3D blocks (three.js r128) ---------- */
  function make3D(box, st, cur, tap, reduced, alive) {
    var T = window.THREE;
    var C = function (hex) { return new T.Color(hex).convertSRGBToLinear(); };
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    var canvas = renderer.domElement; box.insertBefore(canvas, box.firstChild);
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 16 / 9, 0.1, 500);
    var owned = [];   // disposables that scene.traverse cannot reach

    function tex(w, h, draw) {
      var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c);
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.userData = { c: c, draw: draw }; return t;
    }
    function round(w, h, r) {
      var s = new T.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
    }
    function dispose(o) {
      o.traverse(function (x) {
        if (x.geometry) x.geometry.dispose();
        var m = x.material; if (!m) return;
        (Array.isArray(m) ? m : [m]).forEach(function (mm) { for (var k in mm) if (mm[k] && mm[k].isTexture) mm[k].dispose(); mm.dispose(); });
      });
    }

    // lights and table; the sky is the box's CSS gradient behind a transparent canvas (a texture sky gets greyed by tone mapping)
    scene.add(new T.HemisphereLight(C('#E3F2FF'), C('#B8925A'), 0.8));
    var sun = new T.DirectionalLight(C('#FFF3DE'), 1.8); sun.position.set(16, 34, 20); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
    sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; scene.add(sun);
    var fill = new T.DirectionalLight(C('#CFE6FF'), 0.6); fill.position.set(-20, 12, 14); scene.add(fill);
    var wood = tex(256, 256, function (g) {
      g.fillStyle = '#E8C99B'; g.fillRect(0, 0, 256, 256);
      for (var k = 0; k < 60; k++) {
        var y = Math.random() * 256; g.strokeStyle = 'rgba(150,105,60,' + (0.05 + Math.random() * 0.1).toFixed(2) + ')'; g.lineWidth = 1 + Math.random() * 2;
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + Math.random() * 8 - 4, 170, y + Math.random() * 8 - 4, 256, y); g.stroke();
      }
    });
    wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(4, 2);
    var table = new T.Mesh(new T.PlaneGeometry(80, 40), new T.MeshStandardMaterial({ map: wood, roughness: 0.8 }));
    table.rotation.x = -Math.PI / 2; table.position.z = -4; table.receiveShadow = true; scene.add(table);
    var mat = new T.Mesh(new T.ShapeGeometry(round(30, 9, 1.4)), new T.MeshStandardMaterial({ color: C('#E0F2FE'), roughness: 0.9 }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(0, 0.02, 0.5); mat.receiveShadow = true; scene.add(mat);

    var H = 2.7, D = 2.3, PAD = 0.4;   // PAD: the bevel adds 0.2 on each side of a block
    var blocks = [], card = null, sparks = [], sparkedAt = -1;
    var sparkGeo = new T.OctahedronGeometry(0.18, 0);
    var sparkMats = ['#FDE047', '#F472B6', '#60A5FA', '#4ADE80'].map(function (c) { return new T.MeshBasicMaterial({ color: C(c) }); });
    owned.push.apply(owned, [sparkGeo].concat(sparkMats));

    function clear() {
      blocks.forEach(function (b) { scene.remove(b.g); scene.remove(b.ring); dispose(b.g); dispose(b.ring); });
      blocks = [];
      if (card) { scene.remove(card.g); dispose(card.g); card = null; }
      sparks.forEach(function (m) { scene.remove(m); }); sparks = [];
    }
    function faceDraw(ch, v) {
      return function (g, c) {
        g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#FFFFFF';
        var pw = c.width - 24, ph = c.height - 24;
        g.beginPath(); if (g.roundRect) g.roundRect(12, 12, pw, ph, 40); else g.rect(12, 12, pw, ph); g.fill();
        g.fillStyle = v ? '#15803D' : '#0F172A'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '700 ' + Math.round(Math.min(190, 300 / Math.max(1, ch.length * 0.62))) + 'px ' + FONT;
        g.fillText(ch, c.width / 2, c.height / 2 + 12);
      };
    }
    function layout(gap) {
      var total = blocks.reduce(function (a, b) { return a + b.w + PAD; }, 0) + gap * Math.max(0, blocks.length - 1), x = -total / 2;
      return { total: total, xs: blocks.map(function (b) { var tx = x + (b.w + PAD) / 2; x += b.w + PAD + gap; return tx; }) };
    }

    function load() {
      clear();
      var w = cur(), t0 = now();
      w.parts.forEach(function (ch, j) {
        var v = isVowel(ch), bw = 2.3 + (ch.length - 1) * 1.15, g = new T.Group();
        var body = new T.MeshStandardMaterial({ color: C(colorOf(ch, j)), roughness: 0.45 });
        var geo = new T.ExtrudeGeometry(round(bw, H, 0.45), { depth: D - 0.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 4, curveSegments: 8 });
        geo.translate(0, 0, -(D - 0.5) / 2);
        var m = new T.Mesh(geo, body); m.castShadow = true; m.userData.j = j; g.add(m);
        var face = new T.MeshStandardMaterial({ map: tex(Math.round(256 * bw / 2.3), 256, faceDraw(ch, v)), transparent: true, roughness: 0.5 });
        var f = new T.Mesh(new T.PlaneGeometry(bw - 0.25, H - 0.25), face); f.position.z = D / 2 + 0.02; f.userData.j = j; g.add(f);
        var ring = new T.Mesh(new T.RingGeometry(bw * 0.62, bw * 0.62 + 0.25, 40), new T.MeshBasicMaterial({ color: C('#F59E0B'), transparent: true, opacity: 0, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2;
        g.position.y = reduced ? H / 2 : 14 + j * 2.2;
        scene.add(g); scene.add(ring);
        blocks.push({ g: g, m: m, f: f, body: body, face: face, ring: ring, w: bw, vy: 0, born: t0 + j * 0.12, hopSeen: 0, jumped: 0 });
      });
      var L = layout(1); blocks.forEach(function (b, j) { b.g.position.x = L.xs[j]; });
      // the picture card that pops up after blending
      var cg = new T.Group(); cg.position.set(0, 9.2, -2.6); cg.scale.setScalar(0.001); cg.visible = false;
      var board = new T.Mesh(new T.ExtrudeGeometry(round(6.2, 5.6, 0.6), { depth: 0.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }), new T.MeshStandardMaterial({ color: C('#FFFFFF'), roughness: 0.6 }));
      board.castShadow = true; cg.add(board);
      if (w.emoji) {
        var pt = tex(256, 256, function (g) { g.font = '190px ' + EMOJI_FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.emoji, 128, 140); });
        var p = new T.Mesh(new T.PlaneGeometry(4.8, 4.8), new T.MeshBasicMaterial({ map: pt, transparent: true, toneMapped: false }));
        p.position.z = 0.36; cg.add(p);
      }
      scene.add(cg); card = { g: cg, has: !!w.emoji };
    }

    // tap a block
    var ray = new T.Raycaster(), ndc = new T.Vector2();
    function onDown(e) {
      var r = canvas.getBoundingClientRect(); if (!r.width) return;
      ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var hit = ray.intersectObjects(blocks.reduce(function (a, b) { return a.concat([b.m, b.f]); }, []), false)[0];
      if (!hit) return;   // let misses scroll the page on tablets
      e.preventDefault(); tap(hit.object.userData.j);
    }
    canvas.addEventListener('pointerdown', onDown);

    // redraw block faces once Andika arrives
    var fontsDirty = false;
    try { if (document.fonts) document.fonts.load('700 100px Andika').then(function () { fontsDirty = true; }, function () {}); } catch (e) {}

    var raf = 0, last = 0, aim = new T.Vector3(0, 3.6, 0), dist = 26, glow = C('#FDE68A'), black = new T.Color(0);
    var damp = function (a, b, k, dt) { return a + (b - a) * (1 - Math.exp(-k * dt)); };
    function frame() {
      raf = requestAnimationFrame(frame);
      if (!alive()) return;
      var t = now(), dt = Math.min(0.05, last ? t - last : 0); last = t;
      if (fontsDirty) { fontsDirty = false; blocks.forEach(function (b) { var x = b.face.map; x.userData.draw(x.userData.c.getContext('2d'), x.userData.c); x.needsUpdate = true; }); }
      var since = st.blended ? t - st.blendAt : -1, L = layout(st.blended ? 0.04 : 1);
      blocks.forEach(function (b, j) {
        var p = b.g.position, lit = st.lit.indexOf(j) >= 0 && !st.blended;
        if (reduced) p.x = L.xs[j];
        else {
          p.x = damp(p.x, L.xs[j], st.blended ? 7 : 10, dt);
          var hop = st.hop[j] || 0; if (hop > b.hopSeen) { b.hopSeen = hop; b.vy = 16; }
          if (st.blended && b.jumped !== st.blendAt && since > 0.55 + j * 0.06) { b.jumped = st.blendAt; b.vy = 18; }
          if (t > b.born) { b.vy -= 60 * dt; p.y += b.vy * dt; if (p.y < H / 2) { p.y = H / 2; b.vy = Math.abs(b.vy) > 3 ? -b.vy * 0.35 : 0; } }
          b.g.rotation.z = damp(b.g.rotation.z, p.y > H / 2 + 0.2 ? Math.sin(j + t * 6) * 0.08 : 0, 8, dt);
        }
        b.body.emissive.copy(lit ? glow : black).multiplyScalar(lit ? 0.14 + (reduced ? 0 : 0.06 * Math.sin(t * 5 + j)) : 0);
        b.ring.position.set(p.x, 0.06, 0);
        b.ring.material.opacity = reduced ? (lit ? 0.9 : 0) : damp(b.ring.material.opacity, lit ? 0.9 : 0, 8, dt);
      });
      var showCard = st.blended && card && card.has;
      if (card) {
        var on = showCard && (reduced || since > 0.9), s = reduced ? (on ? 1 : 0.001) : damp(card.g.scale.x, on ? 1 : 0.001, on ? 6 : 12, dt);
        card.g.scale.setScalar(s); card.g.visible = s > 0.01;
        card.g.rotation.y = on && !reduced ? Math.sin(t * 1.2) * 0.12 : 0;
        card.g.position.y = 9.2 + (on && !reduced ? Math.sin(t * 2) * 0.15 : 0);
      }
      if (!reduced && st.blended && sparkedAt !== st.blendAt && since > 0.8) {
        sparkedAt = st.blendAt;
        for (var n = 0; n < 40; n++) {
          var sm = new T.Mesh(sparkGeo, sparkMats[n % 4]); sm.position.set((Math.random() - 0.5) * L.total, H + 0.5, 0.5);
          sm.userData.v = new T.Vector3((Math.random() - 0.5) * 14, 9 + Math.random() * 9, (Math.random() - 0.3) * 6); scene.add(sm); sparks.push(sm);
        }
      }
      sparks = sparks.filter(function (m) {
        m.userData.v.y -= 22 * dt; m.position.addScaledVector(m.userData.v, dt); m.rotation.x += dt * 6; m.rotation.y += dt * 4;
        if (m.position.y < 0) { scene.remove(m); return false; } return true;
      });
      var ay = showCard ? 5.6 : 3.6, d = Math.max(24, L.total * 1.9 + (showCard ? 6 : 0));
      aim.y = reduced ? ay : damp(aim.y, ay, 3, dt); dist = reduced ? d : damp(dist, d, 3, dt);
      var th = reduced ? 0 : Math.sin(t * 0.25) * 0.12, ph = 1.2 + (reduced ? 0 : Math.sin(t * 0.17) * 0.03);
      camera.position.set(dist * Math.sin(ph) * Math.sin(th), aim.y + dist * Math.cos(ph), dist * Math.sin(ph) * Math.cos(th));
      camera.lookAt(aim);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    return {
      flat: false,
      load: load,
      sync: function () {},   // the frame loop reads the state directly
      resize: function (w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
      destroy: function () {
        cancelAnimationFrame(raf); canvas.removeEventListener('pointerdown', onDown);
        clear(); dispose(scene); owned.forEach(function (o) { o.dispose(); });
        if (sun.shadow.map) sun.shadow.map.dispose();
        renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {}
        canvas.remove();
      }
    };
  }

  /* ---------- the mount: shared UI + state, one view (3D or flat) inside the box ---------- */
  window.mountBlocks3D = function (host, words, opts) {
    opts = opts || {};
    injectCss();
    var list = (words || []).filter(function (w) { return w && w.parts && w.parts.length; }).map(function (w) {
      var parts = w.parts.map(String);
      return { parts: parts, emoji: w.emoji || '', word: w.word || parts.join('').replace(/_/g, '') };
    });
    var say = function (t) { try { if (opts.speak) opts.speak(t); } catch (e) { console.warn('blocks3d: speak failed', e); } };
    var reduced = false; try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

    var root = el('div', 'b3-root'); host.appendChild(root);
    if (!list.length) { root.textContent = 'No words to show yet.'; return { destroy: function () { root.remove(); } }; }

    var box = el('div', 'b3-box'), tip = el('div', 'b3-tip');
    var chips = el('div', 'b3-row b3-chips'), btns = el('div', 'b3-row'), count = el('p', 'b3-count');
    chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Sounds in the word');
    tip.setAttribute('aria-hidden', 'true'); count.setAttribute('aria-live', 'polite');
    box.appendChild(tip);
    var btn = function (label, fn, extra) { var b = el('button', 'b3-btn' + (extra ? ' ' + extra : ''), label); b.type = 'button'; b.addEventListener('click', fn); btns.appendChild(b); return b; };
    btn('◀ Back', function () { go(-1); });
    btn('Blend it!', blend, 'b3-main');
    btn('\u{1F50A} Say it', sayWord);
    btn('Next ▶', function () { go(1); });
    root.appendChild(box); root.appendChild(chips); root.appendChild(btns); root.appendChild(count);

    var st = { i: 0, lit: [], blended: false, blendAt: 0, hop: {} };
    var view = null, dead = false, timer = 0, seen = host.isConnected;
    var cur = function () { return list[st.i]; };

    function tap(j) {
      if (dead) return;
      if (st.lit.indexOf(j) < 0) st.lit.push(j);
      st.hop[j] = now(); if (view.hop && !reduced) view.hop(j);
      var part = cur().parts[j]; if (opts.sound) { try { opts.sound(part); } catch (e) { console.warn('blocks3d: sound failed', e); } } else say(spoken(part)); sync();   // opts.sound plays the phonics sound itself
    }
    function sayWord() { if (!dead) say(cur().word); }
    function blend() {
      st.lit = cur().parts.map(function (_, j) { return j; }); st.blended = true; st.blendAt = now();
      clearTimeout(timer); timer = setTimeout(sayWord, reduced ? 0 : 650);   // say the word as the blocks meet
      sync();
    }
    function go(d) {
      clearTimeout(timer);
      st.i = (st.i + d + list.length) % list.length; st.lit = []; st.blended = false; st.blendAt = 0; st.hop = {};
      buildChips(); view.load(); sync();
    }
    function buildChips() {
      chips.textContent = '';
      cur().parts.forEach(function (ch, j) {
        var c = el('button', 'b3-chip', ch); c.type = 'button'; c.setAttribute('aria-pressed', 'false');
        c.addEventListener('click', function () { tap(j); }); chips.appendChild(c);
      });
    }
    function sync() {
      var w = cur(), all = st.lit.length >= w.parts.length;
      Array.prototype.forEach.call(chips.children, function (c, j) { c.setAttribute('aria-pressed', String(st.lit.indexOf(j) >= 0)); });
      count.textContent = 'Word ' + (st.i + 1) + ' of ' + list.length;
      tip.textContent = st.blended ? w.word : all ? 'Now blend it! \u{1F449}' : 'Tap each block. Say its sound!';
      tip.className = 'b3-tip' + (st.blended ? ' b3-word' : '');
      tip.style.borderColor = !st.blended && all ? '#F2B33D' : '';
      box.setAttribute('aria-label', (view.flat ? 'Letter tiles for ' : 'Letter blocks for ') + w.word);
      view.sync();
    }
    function resize() {
      var w = box.clientWidth, h = box.clientHeight; if (!w || !h || !view) return;
      box.style.setProperty('--u', (w / 960).toFixed(4) + 'px'); view.resize(w, h);
    }
    // stop for good once the host has been on the page and then left it
    function alive() {
      if (dead) return false;
      if (host.isConnected) seen = true; else if (seen) { api.destroy(); return false; }
      return true;
    }
    function use(make) {
      if (view) view.destroy();
      view = make();
      root.dataset.mode = view.flat ? 'flat' : '3d';
      box.setAttribute('role', view.flat ? 'group' : 'img');   // role=img would hide the flat tile buttons
      view.load(); resize(); sync();
    }
    var flat = function () { return makeFlat(box, st, cur, tap); };

    buildChips();
    use(flat);   // usable at once; swapped for 3D when three.js is ready
    var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(box); else window.addEventListener('resize', resize);

    if (opts.flat !== true && hasWebGL()) {
      loadThree().then(function () {
        if (dead) return;
        try { use(function () { return make3D(box, st, cur, tap, reduced, alive); }); }
        catch (e) {
          console.warn('blocks3d: 3D failed, using flat tiles', e);
          box.querySelectorAll('canvas').forEach(function (c) { c.remove(); });
          use(flat);
        }
      }, function (e) { console.warn('blocks3d: using flat tiles,', e.message); });
    }

    var api = {
      destroy: function () {
        if (dead) return; dead = true;
        clearTimeout(timer);
        if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
        try { view.destroy(); } catch (e) {}
        root.remove();
      }
    };
    return api;
  };
})();
