/* Skills tab: quick check + 9 remedial modules. Exposes window.skillsView and window.bindSkills only.
   Page globals are used inside functions only (this file loads before the inline script). */
(() => {
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const today = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
  const fmt = s => { const [, m, d] = s.split("-"); return +d + " " + MON[m - 1]; };
  const sk = () => (S.sk = Object.assign({kid: "k6", mod: "", tab: 0}, S.sk));
  const rec = k => (S.skills && S.skills[k]) || {};
  const snd = l => (l === "q" ? "k" : l); // q has no clip
  const Qa = (q, c, w, x) => Object.assign({q, c, o: [c, ...w]}, x); // question: prompt, right answer, wrong answers, extras
  const pickN = (a, n) => shuffle(a).slice(0, n);

  /* ---------- small html helpers ---------- */
  const wc = (w, e) => `<button class="sk-card" data-say="${esc(w)}"><span class="sk-em">${e}</span><span>${esc(w)}</span></button>`;
  const grid = arr => `<div class="sk-grid">${arr.join("")}</div>`;
  const hear = list => `<button class="btn ghost sk-b" data-hear="${esc(list.join("|"))}">🔊 Hear all</button>`;
  const row = t => `<button class="sk-row" data-say="${esc(t)}"><span>${esc(t)}</span><span aria-hidden="true">🔊</span></button>`;
  const chipSay = t => `<button class="sk-ch" data-say="${esc(t)}">${esc(t)}</button>`;
  const sub = t => `<p class="sk-lead">${t}</p>`;

  /* ---------- speech chains (Hear all, Play all) ---------- */
  let CH = 0;
  const lastSaid = () => (window.__said || []).slice(-1)[0];
  function chain(items, each) {
    const id = ++CH; let i = 0;
    const nx = () => {
      if (id !== CH) return;
      if (i >= items.length) { if (each) each(-1); return; }
      const k = i++, t = items[k]; if (each) each(k);
      speak(t, () => { if (id === CH && lastSaid() === t) setTimeout(nx, 300); });
    };
    nx();
  }

  /* ---------- question runner: quiz, diagnostic and game tabs all use it ---------- */
  let G2 = null;
  function run(host, list, o) { G2 = {host, list, o, i: 0, sc: 0, miss: [], busy: false}; draw(G2); }
  function draw(g) {
    const h = g.host; if (!h.isConnected || G2 !== g) return;
    if (g.i >= g.list.length) { h.innerHTML = g.o.end(g.sc, g); return; }
    const q = g.list[g.i], opts = shuffle(q.o);
    h.innerHTML = `<div class="sk-qn">Question ${g.i + 1} of ${g.list.length} · ⭐ ${g.sc}</div>${q.big ? `<div class="sk-bigq">${q.big}</div>` : ""}<div class="sk-qq">${q.q}</div>` +
      (q.say || q.snd ? `<button class="btn ghost sk-b" id="sk-hear">🔊 Hear it</button>` : "") +
      `<div class="sk-opts${q.emo ? " sk-emo" : ""}">${opts.map(x => `<button class="sk-opt" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>`;
    const play = () => (q.snd ? playSound(q.snd) : speak(q.say));
    const hb = h.querySelector("#sk-hear"); if (hb) { hb.onclick = play; play(); }
    h.querySelectorAll(".sk-opt").forEach(b => b.onclick = () => {
      if (g.busy) return; g.busy = true;
      const ok = b.dataset.v === q.c;
      if (ok) { b.classList.add("sk-ok"); g.sc++; cheer(b); if (q.fill) { const bq = h.querySelector(".sk-bigq"); if (bq) bq.innerHTML = q.fill; } }
      else { b.classList.add("sk-no"); h.querySelectorAll(".sk-opt").forEach(x => { if (x.dataset.v === q.c) x.classList.add("sk-ok"); }); if (q.m) g.miss.push(q.m); }
      setTimeout(() => { if (G2 === g) { g.i++; g.busy = false; draw(g); } }, ok ? 900 : 1400);
    });
  }
  const endBox = (sc, n, extra = "") => `<div class="sk-end"><div class="sk-score" role="status">${sc} / ${n}</div><p>${sc >= n * .8 ? "Great job!" : "Good try! Practice and try again."}</p>${extra}<div class="sk-acts"><button class="btn sk-b" data-sk-again="1">Try again</button><button class="btn ghost sk-b" data-sk-home="1">← All skills</button></div></div>`;
  function saveMod(mod, sc) {
    const k = sk().kid, old = ((rec(k).mods || {})[mod] || {}).best || 0;
    put({skills: {[k]: {mods: {[mod]: {best: Math.max(old, sc), last: sc, at: today()}}}}});
  }

  /* ---------- content data ---------- */
  const AZW = "apple bear cat dog egg fish goat hat insect juice kite lion moon nut octopus pig queen rainbow sun tiger umbrella violin whale box yarn zebra".split(" ");
  const AZE = "🍎 🐻 🐱 🐶 🥚 🐟 🐐 🎩 🐛 🧃 🪁 🦁 🌙 🥜 🐙 🐷 👑 🌈 ☀️ 🐯 ☂️ 🎻 🐋 📦 🧶 🦓".split(" ");
  const BDPQ = [
    ["b", "bat, then ball: the line comes first.", [["ball", "⚽"], ["bat", "🦇"], ["bee", "🐝"]]],
    ["d", "drum, then stick: the circle comes first.", [["dog", "🐶"], ["duck", "🦆"], ["drum", "🥁"]]],
    ["p", "p points down.", [["pig", "🐷"], ["pen", "🖊️"], ["pizza", "🍕"]]],
    ["q", "q has a tail, like a queen's cape.", [["queen", "👑"], ["quack", "🦆"], ["question", "❓"]]]];
  const DIGR = [
    ["sh", "Lips round, push air: shhh.", [["ship", "🚢"], ["shell", "🐚"], ["fish", "🐟"]]],
    ["ch", "Tongue taps the roof: ch, ch, ch.", [["chair", "🪑"], ["cheese", "🧀"], ["chick", "🐤"]]],
    ["th", "Tongue between your teeth, blow air: th.", [["thumb", "👍"], ["three", "3️⃣"], ["bath", "🛁"]]]];
  const SHORT = {
    a: ["Open wide: a, like in apple.", [["cat", "🐱"], ["hat", "🎩"], ["bag", "👜"], ["map", "🗺️"]]],
    e: ["Smile a little: e, like in egg.", [["bed", "🛏️"], ["hen", "🐔"], ["net", "🥅"], ["pen", "🖊️"]]],
    i: ["Small smile: i, like in igloo.", [["pig", "🐷"], ["pin", "📌"], ["six", "6️⃣"], ["lip", "👄"]]],
    o: ["Round mouth: o, like in octopus.", [["dog", "🐶"], ["pot", "🍲"], ["box", "📦"], ["fox", "🦊"]]],
    u: ["Relax your mouth: u, like in umbrella.", [["sun", "☀️"], ["cup", "☕"], ["bus", "🚌"], ["bug", "🐛"]]]};
  const MAGIC = [["cap", "🧢", "cape", "🦸"], ["kit", "🧰", "kite", "🪁"], ["hop", "🐇", "hope", "🤞"], ["cub", "🐻", "cube", "🧊"], ["tap", "🚰", "tape", "📼"]];
  const TEAMS = [
    ["ai ay", [["rain", "🌧️"], ["train", "🚂"], ["play", "🧸"], ["hay", "🌾"]]],
    ["ee ea", [["tree", "🌳"], ["bee", "🐝"], ["leaf", "🍃"], ["seal", "🦭"]]],
    ["oa ow", [["boat", "⛵"], ["coat", "🧥"], ["goat", "🐐"], ["snow", "❄️"]]],
    ["ie igh", [["pie", "🥧"], ["tie", "👔"], ["light", "💡"], ["night", "🌙"]]]];
  const W3 = "cat dog sun pig bed hat bus cup".split(" "), W4 = "frog ship fish duck jump nest milk hand".split(" "), W5 = "plant brush green sleep clock smile train house".split(" ");
  const SIGHT = "the a is I you see can we like to and my go he she it in on up look here said was are".split(" ");
  const SENTS = ["I can see a red bus.", "The cat is on the mat.", "We like to play in the park.", "She said, \"Look at me!\"", "He has a big, green frog."];
  const STORY = ["Sam has a little dog named Pip.", "Pip is brown and white.", "Every day, Sam and Pip go to the park.", "Pip likes to run and get the red ball.", "At night, Pip sleeps on Sam's bed.", "Sam loves Pip."];
  const MISS = [["c", "a", "t", "🐱"], ["d", "o", "g", "🐶"], ["s", "u", "n", "☀️"], ["b", "e", "d", "🛏️"], ["p", "i", "g", "🐷"], ["b", "oo", "k", "📖"], ["tr", "ee", "", "🌳"], ["b", "oa", "t", "⛵"]];
  const SPELL = "cat dog sun bed fish tree book milk".split(" ");
  const BUILD = ["I see a cat.", "The dog can run.", "She has a red hat.", "We go to school.", "My mom is in the kitchen.", "Tom and I like to play."];
  const TOPICS = [
    {n: "Colors", kind: "color", items: [["red", "#E53935"], ["blue", "#1E88E5"], ["green", "#43A047"], ["yellow", "#FDD835"], ["orange", "#FB8C00"], ["purple", "#8E24AA"], ["pink", "#EC407A"], ["brown", "#6D4C41"], ["black", "#212121"], ["white", "#FFFFFF"], ["gray", "#9E9E9E"]]},
    {n: "Numbers", kind: "num", items: "one two three four five six seven eight nine ten eleven twelve".split(" ").map((w, i) => [w, String(i + 1)])},
    {n: "Days & Months", kind: "plain", days: "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" "), months: "January February March April May June July August September October November December".split(" ")},
    {n: "Family", pool: 1, items: [["mom", "👩"], ["dad", "👨"], ["brother", "👦"], ["sister", "👧"], ["grandma", "👵"], ["grandpa", "👴"], ["baby", "👶"], ["family", "👨‍👩‍👧‍👦"], ["friend", "🧑‍🤝‍🧑"]]},
    {n: "Animals", pool: 1, items: [["cat", "🐱"], ["dog", "🐶"], ["bird", "🐦"], ["fish", "🐟"], ["horse", "🐴"], ["cow", "🐮"], ["rabbit", "🐰"], ["lion", "🦁"], ["monkey", "🐵"], ["duck", "🦆"], ["sheep", "🐑"], ["elephant", "🐘"]]},
    {n: "Body", pool: 1, items: [["face", "😀"], ["eye", "👁️"], ["ear", "👂"], ["nose", "👃"], ["mouth", "👄"], ["tooth", "🦷"], ["hand", "✋"], ["arm", "💪"], ["leg", "🦵"], ["foot", "🦶"], ["hair", "💇"], ["finger", "👆"]]},
    {n: "School", pool: 1, items: [["book", "📕"], ["pencil", "✏️"], ["pen", "🖊️"], ["bag", "🎒"], ["school", "🏫"], ["teacher", "🧑‍🏫"], ["ruler", "📏"], ["scissors", "✂️"], ["computer", "💻"], ["clock", "🕐"]]},
    {n: "Food & Drinks", pool: 1, items: [["apple", "🍎"], ["banana", "🍌"], ["bread", "🍞"], ["cheese", "🧀"], ["egg", "🥚"], ["rice", "🍚"], ["milk", "🥛"], ["water", "💧"], ["juice", "🧃"], ["pizza", "🍕"], ["cake", "🍰"], ["chicken", "🍗"]]},
    {n: "Clothes", pool: 1, items: [["shirt", "👕"], ["pants", "👖"], ["dress", "👗"], ["shoes", "👟"], ["socks", "🧦"], ["hat", "🧢"], ["coat", "🧥"], ["gloves", "🧤"], ["scarf", "🧣"], ["glasses", "👓"]]},
    {n: "Places", pool: 1, items: [["home", "🏠"], ["park", "🌳"], ["shop", "🏪"], ["hospital", "🏥"], ["beach", "🏖️"], ["farm", "🚜"], ["zoo", "🦒"], ["library", "📚"], ["restaurant", "🍽️"], ["airport", "✈️"]]},
    {n: "Actions", items: [["run", "🏃"], ["jump", "🤸"], ["swim", "🏊"], ["eat", "🍽️"], ["drink", "🥤"], ["sleep", "😴"], ["read", "📖"], ["write", "✍️"], ["sing", "🎤"], ["dance", "💃"], ["play", "⚽"], ["walk", "🚶"]]}];
  const POOL = () => [].concat(...TOPICS.filter(t => t.pool).map(t => t.items));
  const emojiQ = (w, e, x) => Qa("Hear the word. Tap the picture.", e, pickN(POOL().filter(p => p[1] !== e), 3).map(p => p[1]), Object.assign({say: w, emo: 1}, x));
  const MOVES = ["Stand up.", "Open your book.", "Raise your hand.", "Point to the door.", "Close your eyes.", "Touch your head.", "Sit down.", "Clap your hands.", "Turn around.", "Close the door.", "Pick up your pencil.", "Point to the window."];
  const LQ = [
    ["What is your name?", "My name is Sam.", ["I am eight.", "I like pizza."]],
    ["How old are you?", "I am eight years old.", ["I am fine.", "It is red."]],
    ["What color is the sky?", "It is blue.", ["It is a dog.", "I am six."]],
    ["How are you?", "I am fine, thank you.", ["My name is Ana.", "It is Monday."]],
    ["Where do you live?", "I live in a house.", ["I like cake.", "I am nine."]],
    ["What do you like to eat?", "I like apples.", ["I am happy.", "He is tall."]]];
  const lq = ([q, c, w]) => Qa("Listen. Pick the best answer.", c, w, {say: q, big: "👂"});
  const SAY = ["Hello! My name is Sam.", "I am eight years old.", "This is my mom.", "Can I have some water, please?", "Thank you!", "How are you? I am fine.", "I like apples.", "Goodbye! See you soon."];
  const SCENES = [
    ["🌳🐶⚽👧☀️", "I see a park. A girl plays with a ball. A dog runs. The sun is hot."],
    ["🏠👩🍎🥛🐱", "I see a house. A mom has an apple and milk. The cat is happy."],
    ["🏖️🌊👦🐚☀️", "I see the beach. A boy has a shell. The sea is big. The sun is hot."],
    ["🏫🧑‍🏫📖✏️🎒", "I see a school. The teacher has a book. I have a pencil and a bag."]];
  const PLAYS = [
    ["At the shop", [["A", "Hello! Can I help you?"], ["B", "Yes, please. I want an apple."], ["A", "Here you are."], ["B", "Thank you! How much is it?"], ["A", "It is one dollar."], ["B", "Here you are. Goodbye!"]]],
    ["Meeting a friend", [["A", "Hi, Mia! How are you?"], ["B", "I am fine, thanks. And you?"], ["A", "I am good. Let's play!"], ["B", "Yes! What do you want to play?"], ["A", "Let's play ball."]]],
    ["At school", [["A", "Good morning, teacher."], ["B", "Good morning, Tom. Sit down, please."], ["A", "Can I open the window?"], ["B", "Yes, you can."], ["A", "Thank you!"], ["B", "You are welcome."]]]];
  const AIA = [["a cat", "🐱"], ["an apple", "🍎"], ["an egg", "🥚"], ["a dog", "🐶"], ["an orange", "🍊"], ["a book", "📖"]];
  const PLUR = [["cat", "cats", "🐱"], ["dog", "dogs", "🐶"], ["box", "boxes", "📦"], ["baby", "babies", "👶"]];

  /* ---------- question banks ---------- */
  const bankPhon = () => [
    ...[["dog", "d", ["b", "p"]], ["ball", "b", ["d", "p"]], ["pig", "p", ["b", "d"]], ["bed", "b", ["d", "p"]], ["duck", "d", ["b", "p"]], ["pen", "p", ["b", "d"]]]
      .map(([w, c, x]) => Qa("Hear the word. What is the first letter?", c, x, {say: w})),
    ...[["s", "☀️", ["🐱", "🐶"]], ["m", "🌙", ["🐶", "🐟"]], ["f", "🐟", ["🌙", "🐱"]]]
      .map(([s, c, x]) => Qa("Which picture starts with this sound?", c, x, {snd: s, emo: 1})),
    ...[["sh", "ship", ["chip", "thin"]], ["ch", "chair", ["ship", "thumb"]], ["th", "thumb", ["shell", "chair"]]]
      .map(([s, c, x]) => Qa(`Which word starts with <b>${s}</b>?`, c, x, {snd: s}))];
  const bankShort = () => [["cat", "🐱", "a"], ["hen", "🐔", "e"], ["pig", "🐷", "i"], ["dog", "🐶", "o"], ["sun", "☀️", "u"], ["bed", "🛏️", "e"], ["hat", "🎩", "a"], ["box", "📦", "o"], ["cup", "☕", "u"], ["pin", "📌", "i"]]
    .map(([w, e, v]) => { const sp = [...w].map(c => (c === v ? "_" : c)).join(" "); return Qa("Which vowel is missing?", v, pickN("aeiou".split("").filter(x => x !== v), 3), {say: w, big: `${e} ${sp}`, fill: `${e} ${[...w].join(" ")}`}); });
  const bankLong = () => [
    ...[["A", "cake", ["cat", "can"]], ["I", "kite", ["kit", "pin"]], ["O", "boat", ["box", "dog"]], ["E", "bee", ["bed", "pen"]], ["U", "cube", ["cup", "bus"]]]
      .map(([l, c, x]) => Qa(`Which word has a long <b>${l}</b> sound?`, c, x)),
    ...[["kit", "kite"], ["cap", "cape"], ["hop", "hope"], ["tap", "tape"]].map(([a, c]) => Qa(`Add magic e to <b>${a}</b>. What is the new word?`, c, [a + a.slice(-1), a])),
    ...[["tr__", "🌳", "tree", "ee", ["oa", "ai"]], ["b__t", "⛵", "boat", "oa", ["ee", "ai"]], ["r__n", "🌧️", "rain", "ai", ["oa", "ee"]], ["l___t", "💡", "light", "igh", ["ai", "ee"]]]
      .map(([g, e, w, c, x]) => Qa("Pick the vowel team.", c, x, {say: w, big: `${e} ${g}`}))];
  const RQ = (txt, q, c, w, x) => Qa(`<div class="sk-pass">${esc(txt)}</div>${esc(q)}`, c, w, x);
  const bankRead = () => {
    const st = STORY.join(" ");
    return [RQ(st, "Who is Pip?", "a dog", ["a cat", "a boy"]), RQ(st, "What color is Pip?", "brown and white", ["black", "red and blue"]), RQ(st, "Where do Sam and Pip go?", "the park", ["the shop", "the beach"]),
      RQ(st, "What does Pip like to get?", "the red ball", ["the blue bus", "the big bone"]), RQ(st, "Where does Pip sleep at night?", "on Sam's bed", ["in the park", "on a bus"]),
      RQ("The cat is on the mat.", "Where is the cat?", "on the mat", ["in the bed", "on the bus"]), RQ("I can see a red bus.", "What can I see?", "a red bus", ["a blue bus", "a red car"]),
      RQ("He has a big, green frog.", "What does he have?", "a green frog", ["a red frog", "a big dog"]), RQ("The ball is red.", "What color is the ball?", "red", ["blue", "green"]),
      RQ("We like to play in the park.", "Where do we play?", "in the park", ["at school", "at the shop"])];
  };
  const bankWrite = () => [
    ...pickN(MISS, 4).map(missQ),
    ...[["🐱", "cat", ["kat", "cet"]], ["🐶", "dog", ["dag", "dok"]], ["📖", "book", ["buk", "boak"]], ["🌳", "tree", ["tre", "tri"]], ["🐟", "fish", ["fich", "fis"]], ["⛵", "boat", ["bowt", "bote"]]]
      .map(([e, c, x]) => Qa("Which is the right spelling?", c, x, {say: c, big: e}))];
  const bankVocab = () => pickN(POOL(), 10).map(([w, e]) => emojiQ(w, e));
  const bankListen = () => [...pickN(POOL(), 5).map(([w, e]) => emojiQ(w, e)), ...LQ.map(lq)];
  const bankSpeak = () => [["Your friend gives you a gift. You say…", "Thank you!", ["Goodbye.", "I am six."]], ["You meet a friend in the morning. You say…", "Good morning!", ["Good night.", "Thank you."]],
    ["Someone asks, \"What is your name?\" You say…", "My name is Ana.", ["I am fine.", "It is red."]], ["You want some water. You say…", "Can I have some water, please?", ["I am eight.", "See you soon."]],
    ["You leave school. You say…", "Goodbye!", ["Hello!", "Sorry."]], ["You step on a friend's foot. You say…", "I am sorry.", ["You are welcome.", "Good morning."]],
    ["Someone asks, \"How are you?\" You say…", "I am fine, thank you.", ["I am eight.", "My name is Sam."]], ["Someone says, \"Thank you!\" You say…", "You are welcome.", ["Goodbye.", "I am sorry."]]]
    .map(([q, c, w]) => Qa(esc(q), c, w, {say: q}));
  const bankGram = () => [["They ___ my friends.", "are", ["am", "is"]], ["I ___ happy.", "am", ["is", "are"]], ["She ___ a girl.", "is", ["am", "are"]], ["It ___ a dog.", "is", ["am", "are"]],
    ["___ egg", "an", ["a", "two"]], ["___ dog", "a", ["an", "two"]], ["___ orange", "an", ["a", "two"]], ["One box, two ___.", "boxes", ["boxs", "boxies"]], ["One baby, two ___.", "babies", ["babys", "babyes"]],
    ["A fish ___ fly.", "can't", ["can", "is"]], ["A bird ___ fly.", "can", ["can't", "are"]], ["The book is in my hand. ___ is my book.", "This", ["That", "They"]], ["The bird is far away. ___ is a bird.", "That", ["This", "We"]]]
    .map(([q, c, w]) => Qa(`<span class="sk-gap">${esc(q)}</span>`, c, w));
  const DIAG = () => [
    Qa("Hear the word. What is the first letter?", "d", ["b", "p"], {say: "dog", m: "phon"}), Qa("Hear the word. What is the first letter?", "b", ["d", "p"], {say: "ball", m: "phon"}),
    Qa("Which vowel is missing?", "a", ["e", "i", "o"], {say: "cat", big: "🐱 c _ t", m: "short"}), Qa("Which vowel is missing?", "e", ["a", "i", "u"], {say: "hen", big: "🐔 h _ n", m: "short"}),
    Qa("Which word has a long A sound?", "cake", ["cat", "cap"], {m: "long"}), Qa("Which word has a long O sound?", "boat", ["box", "dog"], {m: "long"}),
    RQ("The ball is red.", "What color is the ball?", "red", ["blue", "green"], {m: "read"}), RQ("Sam has a cat.", "What does Sam have?", "a cat", ["a dog", "a bus"], {m: "read"}),
    Qa(`<span class="sk-gap">I ___ happy.</span>`, "am", ["is", "are"], {m: "gram"}), Qa(`<span class="sk-gap">I eat ___ apple.</span>`, "an", ["a", "two"], {m: "gram"})];
  function missQ([a, b, c, e]) {
    const pool = b.length > 1 ? ["oo", "ee", "oa", "ai"] : "aeiou".split("");
    return Qa("Which letters fill the gap?", b, pickN(pool.filter(x => x !== b), 3), {say: a + b + c, big: [...a, ...Array(b.length).fill("_"), ...c].join(" ") + " " + e, fill: [...a, ...b, ...c].join(" ") + " " + e});
  }

  /* ---------- this week: follows the Week tab (S.week) ---------- */
  const WK = () => WEEKS.find(w => w.n === S.week) || WEEKS[0];
  const AGE = () => Math.max(0, KIDS.findIndex(k => k.id === sk().kid)); // 0/1/2 = speak[]/write[] tier
  const wkTag = () => { const w = WK(); return `<p class="sk-wk">📅 Week ${w.n} · ${esc(w.theme)}</p>`; };
  const picsOf = w => w.words.filter((p, i) => w.words.findIndex(x => x[1] === p[1]) === i); // one word per emoji
  const picQ = (w, [word, e], read) => Qa(read ? "Read the word. Tap the picture." : "Hear the word. Tap the picture.", e, pickN(picsOf(w).filter(p => p[1] !== e), 3).map(p => p[1]),
    Object.assign({emo: 1}, read ? {big: esc(word)} : {say: word.replace(/\s*→\s*/g, ", ")}));
  const spellOf = w => w.words.map(p => p[0].split(/\s*→\s*/).pop()).filter(x => /^[a-z]{3,}$/.test(x)).slice(0, 8);
  const missp = x => { const o = new Set(); // spelling slips: drop a letter, swap two letters, double the last
    for (let i = 1; i < x.length; i++) o.add(x.slice(0, i) + x.slice(i + 1));
    for (let i = 1; i < x.length - 1; i++) o.add(x.slice(0, i) + x[i + 1] + x[i] + x.slice(i + 2));
    o.add(x + x.slice(-1)); o.delete(x); return pickN([...o], 2); };
  const buildOf = w => { const s = sentences(w).filter(x => x.split(" ").length <= 10); return s.length ? s : BUILD; };
  const ownPairs = w => pairsFor(w).filter(p => w.sound[2].includes(p[0]) && w.sound[2].includes(p[1]));
  function clozeOf(w) { // blank the longest word in each model sentence; wrong options are long words from the other sentences
    const ss = sentences(w), long = s => s.split(" ").map(t => t.replace(/[^A-Za-z']/g, "")).filter(t => t.length >= 4);
    return ss.map(s => { const ws = long(s); if (!ws.length) return null; const c = ws.reduce((a, b) => (b.length > a.length ? b : a));
      const wr = [...new Set(ss.filter(x => x !== s).flatMap(long))].filter(t => t.toLowerCase() !== c.toLowerCase() && !ws.includes(t));
      return wr.length >= 2 ? Qa(`<span class="sk-gap">${esc(s.replace(c, "___"))}</span>`, c, pickN(wr, 2)) : null; }).filter(Boolean); // no sound: hearing it would give the answer away
  }
  const WEEK_BANK = {
    phon: w => shuffle(ownPairs(w)).slice(0, 3).map(p => { const c = p[Math.random() < .5 ? 0 : 1]; return Qa("Hear the word. Which one is it?", c, p.filter(x => x !== c), {say: c}); }),
    vocab: w => pickN(picsOf(w), 5).map(p => picQ(w, p)),
    speak: w => w.fix.map(([no, ok]) => Qa("Which one is right? Say it out loud.", ok, [no])),
    write: w => pickN(spellOf(w), 5).map(x => Qa("Which is the right spelling?", x, missp(x), {say: x, big: (w.words.find(p => p[0].endsWith(x)) || [])[1] || "✏️"})),
    read: w => [...pickN(clozeOf(w), 3), ...pickN(picsOf(w), 5).map(p => picQ(w, p, 1))],
    listen: w => { const ss = sentences(w); return [...pickN(picsOf(w), 3).map(p => picQ(w, p)), ...pickN(ss, 2).map(s => Qa("Listen. Which sentence did you hear?", s, pickN(ss.filter(x => x !== s), 2), {say: s}))]; },
    gram: w => w.gap.map(([q, c, o]) => Qa(`<span class="sk-gap">${esc(q)}</span>`, c, o.filter(x => x !== c)))};
  // quiz = this week's questions first, topped up to 5 from the general bank
  const quizOf = m => { const wq = WEEK_BANK[m.id] ? pickN(WEEK_BANK[m.id](WK()), 5) : []; return [...wq, ...pickN(m.bank(), 5 - wq.length)].slice(0, 5); };
  const scoreKey = m => (WEEK_BANK[m.id] ? `${m.id}-w${WK().n}` : m.id);
  const task = (t, label) => `<div class="sk-box sk-task"><b>${label}</b><p>${esc(t)}</p><button class="btn ghost sk-b" data-say="${esc(t)}">🔊 Hear it</button></div>`;
  const WEEK_TABS = {
    phon: w => [{n: "This week: " + w.sound[0], ...g(() => `<div class="sk-box"><b>${esc(w.sound[0])}</b><p>${esc(w.sound[1])}</p></div>${sub("Tap to hear. Say it back.")}
      <div class="sk-chips">${w.sound[2].split(/,\s*/).map(p => `<button class="sk-ch" data-say="${esc(p.replace(/\//g, ","))}">${esc(p)}</button>`).join("")}</div>`)}],
    vocab: w => [{n: "This week", ...g(() => `<div id="sk-vweek"></div>`, r => vocabWeekBind(r, w))},
      {n: "✍️ Write words", ...g(() => `<div id="sk-vw"></div>`, r => vocabWriteBind(r, w))}],
    speak: w => [{n: "This week", ...g(() => task(w.speak[AGE()], "Your speaking task") + `<h3>Say it after me</h3>${sentences(w).map(row).join("")}` +
      `<h3>Useful words</h3><div class="sk-chips">${w.t3.map(chipSay).join("")}</div>`)}],
    write: w => [{n: "This week", ...g(() => task(w.write[AGE()], "Your writing task") + `<button class="btn ghost sk-b" data-model="sk-wm">Show a model</button><p class="sk-model" id="sk-wm" hidden>${esc(w.model)}</p>`, sceneBind)},
      {n: "Spell this week", ...g(() => sub("Listen, then type the word.") + `<div id="sk-g"></div>`, r => spellBind(r, spellOf(w)))},
      {n: "Build this week", ...g(() => `<div id="sk-g"></div>`, r => buildBind(r, buildOf(w)))}],
    read: w => [{n: "This week", ...g(() => `<div class="sk-story">${esc(w.model)}</div><button class="btn sk-b" data-say="${esc(w.model)}">🔊 Read to me</button>
      <h3>Words to read</h3><div class="sk-chips">${w.words.map(p => chipSay(p[0])).join("")}</div>`)}],
    listen: w => [{n: "This week", ...g(() => sub("Listen. Tap the right picture.") + `<div id="sk-g"></div>`, r => run(r.querySelector("#sk-g"), pickN(picsOf(w), 8).map(p => picQ(w, p)), {end: (sc, gm) => endBox(sc, gm.list.length)}))},
      {n: "Listen to the story", ...g(() => sub("Listen to each sentence. Say it back.") + sentences(w).map(row).join("") + `<p>${hear(sentences(w))}</p>`)}],
    gram: w => [{n: "This week", ...g(() => `<h3>${esc(w.gram)}</h3><div class="sk-box"><p><b>Rule:</b> ${esc(w.rule)}</p><p><b>Watch out:</b> ${esc(w.trap)}</p><p><b>Trick:</b> ${esc(w.trick)}</p></div>
      <h3>Fix it</h3>${w.fix.map(([no, ok]) => `<div class="sk-box"><p>✗ <s>${esc(no)}</s></p>${row(ok)}</div>`).join("")}
      <h3>Practice sentences</h3>${w.gap.map(([q, c]) => row(q.replace("___", c))).join("")}`)}]};

  /* ---------- learn tabs ---------- */
  const azHtml = () => sub("Tap a letter. Hear the sound, then the word.") + `<div class="sk-grid sk-az">${AZW.map((w, i) => { const l = String.fromCharCode(97 + i), v = "aeiou".includes(l);
    return `<button class="sk-tile${v ? " sk-v" : ""}" data-tile="${l}" data-w="${w}"><b>${l.toUpperCase()}${l}</b><span>${AZE[i]} ${w}</span>${l === "x" ? `<small>ends with x</small>` : ""}</button>`; }).join("")}</div>`;
  const cardsHtml = L => `<div class="sk-cards">${L.map(([l, tip, ws]) => `<div class="sk-box"><button class="sk-snd" data-snd="${snd(l)}" aria-label="Hear ${l}">🔊 ${l}</button><p>${esc(tip)}</p>${grid(ws.map(([w, e]) => wc(w, e)))}</div>`).join("")}</div>`;
  const shortHtml = v => { const [tip, ws] = SHORT[v]; return `<div class="sk-vow ${"sk-v"}"><b>${v}</b></div>${sub(esc(tip))}${grid(ws.map(([w, e]) => wc(w, e)))}<p>${hear(ws.map(x => x[0]))}</p>`; };
  const magicHtml = () => sub("Add a magic <b>e</b>. The vowel says its name! Tap each side to hear it.") + MAGIC.map(([a, ae, b, be]) =>
    `<div class="sk-me"><button class="sk-card" data-say="${a}"><span class="sk-em">${ae}</span><span>${a}</span></button><span class="sk-plus">+ e →</span><button class="sk-card" data-say="${b}"><span class="sk-em">${be}</span><span>${b}</span></button></div>`).join("") + `<p>${hear(MAGIC.flatMap(m => [m[0], m[2]]))}</p>`;
  const teamHtml = ws => `<div class="sk-vow"><b>${esc(ws[0])}</b></div>${grid(ws[1].map(([w, e]) => wc(w, e)))}<p>${hear(ws[1].map(x => x[0]))}</p>`;
  const wordsHtml = () => [[3, W3], [4, W4], [5, W5]].map(([n, ws]) => `<h3>${n} letters</h3><div class="sk-chips">${ws.map(chipSay).join("")}</div>`).join("");
  const storyHtml = () => `<div class="sk-story">${STORY.map(esc).join(" ")}</div><button class="btn sk-b" data-say="${esc(STORY.join(" "))}">🔊 Read to me</button>`;
  const topicHtml = t => {
    if (t.kind === "color") return sub("Tap a color.") + grid(t.items.map(([w, h]) => `<button class="sk-card" data-say="${w}"><span class="sk-dot" style="background:${h}"></span><span>${w}</span></button>`));
    if (t.kind === "num") return sub("Tap a number.") + grid(t.items.map(([w, d]) => `<button class="sk-card" data-say="${w}"><span class="sk-em">${d}</span><span>${w}</span></button>`));
    if (t.kind === "plain") return `<h3>Days</h3><div class="sk-chips">${t.days.map(chipSay).join("")}</div><h3>Months</h3><div class="sk-chips">${t.months.map(chipSay).join("")}</div>`;
    return sub("Tap a card to hear the word.") + grid(t.items.map(([w, e]) => wc(w, e)));
  };
  const gramHtml = {
    be: () => `<div class="sk-box"><table class="sk-tbl"><tr><th>I</th><td>am</td></tr><tr><th>he, she, it</th><td>is</td></tr><tr><th>we, you, they</th><td>are</td></tr></table></div>` +
      [["I am happy.", "I am not sad.", "Am I late?"], ["She is happy.", "She is not sad.", "Is she happy?"], ["They are happy.", "They are not sad.", "Are they happy?"]].map(g => `<div class="sk-box"><span class="sk-sign">+ − ?</span>${g.map(row).join("")}</div>`).join(""),
    an: () => sub("Use <b>an</b> before the sounds a, e, i, o, u. Use <b>a</b> before other sounds.") + grid(AIA.map(([w, e]) => wc(w, e))) +
      `<h3>One or many?</h3>` + grid(PLUR.map(([a, b, e]) => `<div class="sk-card sk-two"><span class="sk-em">${e}</span><span><button class="sk-ch" data-say="${a}">${a}</button> → <button class="sk-ch" data-say="${b}">${b}</button></span></div>`)),
    mix: () => `<h3>This and that</h3>${["This is my pen.", "That is your bag.", "This is a red ball.", "That is a big bird."].map(row).join("")}<h3>Can and can't</h3>${["I can jump.", "A fish can swim.", "A cat can't fly.", "Can you run?"].map(row).join("")}<h3>Have and has</h3>${["I have a pen.", "She has a cat.", "We have a ball.", "Do you have a pencil?"].map(row).join("")}`};

  /* ---------- interactive tabs ---------- */
  let RZ = null;
  const TR = {l: "a"};
  function traceHtml() {
    return sub("Pick a letter. Trace it with your finger or mouse.") + `<div class="sk-chips">${"abcdefghijklmnopqrstuvwxyz".split("").map(l => `<button class="sk-ch sk-sm" data-ltr="${l}" aria-pressed="${l === TR.l}">${l.toUpperCase()}${l}</button>`).join("")}</div>` +
      `<div class="sk-cvwrap"><canvas id="sk-cv" class="sk-cv" aria-label="Writing lines"></canvas></div><div class="sk-acts"><button class="btn ghost sk-b" id="sk-hl">🔊 Hear letter</button><button class="btn ghost sk-b" id="sk-clr">Clear</button></div>`;
  }
  function traceBind(r) {
    const cv = r.querySelector("#sk-cv"), wrap = cv.parentNode; let strokes = [], cur = null;
    const geom = h => { const top = .1 * h, base = .64 * h, span = base - top; return {top, base, span, mid: base - .72 * span, bot: base + .3 * span}; };
    const seg = (x, a, b) => { x.strokeStyle = "#1D4ED8"; x.lineWidth = 8; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
    function paint() {
      const w = Math.min(640, wrap.clientWidth || 320), h = Math.max(200, Math.round(w * .5)), d = window.devicePixelRatio || 1;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px";
      const x = cv.getContext("2d"), g = geom(h); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      [[g.top, "#94A3B8", []], [g.mid, "#94A3B8", [8, 8]], [g.base, "#E11D48", []], [g.bot, "#94A3B8", []]].forEach(([y, c, dash]) => { x.strokeStyle = c; x.lineWidth = 2; x.setLineDash(dash); x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); });
      x.setLineDash([]); x.fillStyle = "#CBD5E1"; x.textBaseline = "alphabetic"; x.font = `${g.span / .72}px sans-serif`;
      x.fillText(TR.l.toUpperCase(), w * .08, g.base); x.fillText(TR.l, w * .52, g.base);
      strokes.forEach(s => { if (s.length === 1) seg(x, s[0], [s[0][0] + .1, s[0][1]]); else for (let i = 1; i < s.length; i++) seg(x, s[i - 1], s[i]); });
    }
    const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cur = [pt(e)]; strokes.push(cur); const x = cv.getContext("2d"); seg(x, cur[0], [cur[0][0] + .1, cur[0][1]]); });
    cv.addEventListener("pointermove", e => { if (!cur) return; const p = pt(e), a = cur[cur.length - 1]; cur.push(p); seg(cv.getContext("2d"), a, p); });
    const end = () => { cur = null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    if (RZ) removeEventListener("resize", RZ);
    RZ = () => { if (!cv.isConnected) { removeEventListener("resize", RZ); RZ = null; return; } paint(); };
    addEventListener("resize", RZ);
    r.querySelectorAll("[data-ltr]").forEach(b => b.onclick = () => { TR.l = b.dataset.ltr; strokes = []; cur = null; r.querySelectorAll("[data-ltr]").forEach(x => x.setAttribute("aria-pressed", x === b)); paint(); playSound(snd(TR.l)); });
    r.querySelector("#sk-hl").onclick = () => playSound(snd(TR.l));
    r.querySelector("#sk-clr").onclick = () => { strokes = []; cur = null; paint(); };
    paint();
  }

  /* ---------- vocabulary writing board (trace → syllables → fade → memory + auto-grade) ---------- */
  const VOCAB_SYLL = {
    yellow: "yel-low", orange: "or-ange", purple: "pur-ple", hello: "hel-lo",
    brother: "broth-er", sister: "sis-ter", baby: "ba-by", grandma: "grand-ma", grandpa: "grand-pa", family: "fam-i-ly",
    pencil: "pen-cil", teddy: "ted-dy", window: "win-dow", ruler: "ru-ler",
    breakfast: "break-fast", homework: "home-work", dinner: "din-ner", morning: "morn-ing",
    doctor: "doc-tor", teacher: "teach-er", farmer: "farm-er", driver: "driv-er", pilot: "pi-lot",
    police: "po-lice", officer: "of-fi-cer", firefighter: "fire-fight-er", builder: "build-er", hospital: "hos-pi-tal",
    apple: "ap-ple", banana: "ba-na-na", chicken: "chick-en", water: "wa-ter", carrot: "car-rot",
    lion: "li-on", camel: "cam-el", monkey: "mon-key", elephant: "el-e-phant", picnic: "pic-nic",
    soccer: "soc-cer", swimming: "swim-ming", drawing: "draw-ing", reading: "read-ing", singing: "sing-ing",
    dancing: "danc-ing", always: "al-ways", never: "nev-er", often: "of-ten", sometimes: "some-times",
    sandstorm: "sand-storm", summer: "sum-mer", winter: "win-ter",
    yesterday: "yes-ter-day", happy: "hap-py", tired: "ti-red", excited: "ex-cit-ed", busy: "bus-y",
    visited: "vis-it-ed", traveled: "trav-eled", photo: "pho-to", hotel: "ho-tel",
    detective: "de-tec-tive", footprint: "foot-print", after: "af-ter", finally: "fi-nal-ly",
    heavy: "heav-y", better: "bet-ter", planet: "plan-et", rocket: "rock-et", astronaut: "as-tro-naut",
    biggest: "big-gest", smallest: "small-est", hottest: "hot-test", fastest: "fast-est", highest: "high-est",
    party: "par-ty", balloon: "bal-loon", present: "pres-ent", invite: "in-vite", tomorrow: "to-mor-row",
    weekend: "week-end", visit: "vis-it", maybe: "may-be",
    headache: "head-ache", fever: "fe-ver", medicine: "med-i-cine", exercise: "ex-er-cise", healthy: "health-y",
    ever: "ev-er", eaten: "eat-en", ridden: "rid-den",
    because: "be-cause", dragon: "drag-on", money: "mon-ey", idea: "i-dea", happen: "hap-pen",
    opinion: "o-pin-ion", agree: "a-gree", disagree: "dis-a-gree", unfair: "un-fair", favorite: "fa-vor-ite", reason: "rea-son",
    audience: "au-di-ence", practice: "prac-tice", listen: "lis-ten", question: "ques-tion", answer: "an-swer"
  };
  const cleanVocabWord = raw => String(raw || "").split(/\s*→\s*/).pop().trim();
  function splitSingleWord(w) {
    const low = w.toLowerCase();
    if (VOCAB_SYLL[low]) {
      let pos = 0;
      const parts = VOCAB_SYLL[low].split("-").map(p => { const out = w.slice(pos, pos + p.length); pos += p.length; return out; });
      return {parts, isSyll: true};
    }
    if (w.length <= 2) return {parts: w.split(""), isSyll: false};
    // 1-syllable word: onset + rime (or midpoint if vowel-initial)
    const m = w.match(/^([bcdfghjklmnpqrstvwxz]+)(.+)$/i);
    if (m && m[1].length < w.length) {
      if (m[2].length >= 5) {
        const cut = Math.ceil(m[2].length / 2);
        return {parts: [m[1], m[2].slice(0, cut), m[2].slice(cut)], isSyll: false};
      }
      return {parts: [m[1], m[2]], isSyll: false};
    }
    const mid = Math.ceil(w.length / 2);
    return {parts: [w.slice(0, mid), w.slice(mid)], isSyll: false};
  }
  function vocabChunks(raw) {
    const word = cleanVocabWord(raw);
    const words = word.split(/\s+/).filter(Boolean);
    if (words.length > 1) {
      const items = [];
      let anySyll = false;
      words.forEach((wd, wi) => {
        const sp = VOCAB_SYLL[wd.toLowerCase()] ? splitSingleWord(wd) : {parts: [wd], isSyll: false};
        if (sp.isSyll) anySyll = true;
        sp.parts.forEach((p, pi) => items.push({t: p, sp: wi > 0 && pi === 0}));
      });
      return {word, items, isSyll: anySyll};
    }
    const sp = splitSingleWord(word);
    return {word, items: sp.parts.map(p => ({t: p, sp: false})), isSyll: sp.isSyll};
  }
  function buildVocabSteps(raw) {
    const info = vocabChunks(raw), items = info.items, n = items.length;
    const unit = info.isSyll ? "syllable" : "part";
    const steps = [
      {kind: "say", mode: "say", target: info.word, items, hide: 0, label: "Say the word out loud to unlock tracing"},
      {kind: "trace", mode: "trace", target: info.word, items, hide: 0, label: "Trace the whole word"}
    ];
    items.forEach((it, idx) => {
      steps.push({kind: "chunk", mode: "trace", target: it.t, items, activeIdx: idx, hide: 0, label: `Write ${unit} ${idx + 1} of ${n}: ${it.t}`});
    });
    for (let h = 1; h < n; h++) {
      steps.push({kind: "fade", mode: "fade", target: info.word, items, hide: h, label: h === n - 1 ? "Write the whole word (only the start is shown)" : `Write the whole word (${h} ${h === 1 ? unit : unit + "s"} hidden)`});
    }
    steps.push({kind: "memory", mode: "memory", target: info.word, items, hide: n, label: "Write the whole word from memory!"});
    return {info, steps};
  }
  function gradeWriting(strokes, targetText, layout, mode) {
    let inkLen = 0, sMinX = 1e9, sMinY = 1e9, sMaxX = -1e9, sMaxY = -1e9;
    strokes.forEach(s => {
      for (let i = 0; i < s.length; i++) {
        const [px, py] = s[i];
        if (px < sMinX) sMinX = px; if (px > sMaxX) sMaxX = px;
        if (py < sMinY) sMinY = py; if (py > sMaxY) sMaxY = py;
        if (i > 0) inkLen += Math.hypot(px - s[i - 1][0], py - s[i - 1][1]);
      }
    });
    if (!strokes.length || inkLen < 18) return {ok: false, stars: 0, pct: 0, msg: "Write on the lines first!"};
    const sc = Math.min(1, 260 / layout.w), gw = Math.max(80, Math.round(layout.w * sc)), gh = Math.max(50, Math.round(layout.h * sc));
    const mk = () => { const c = document.createElement("canvas"); c.width = gw; c.height = gh; return c; };
    const tCv = mk(), hCv = mk(), uCv = mk(), uWide = mk();
    const tx = tCv.getContext("2d"), hx = hCv.getContext("2d"), ux = uCv.getContext("2d"), wx = uWide.getContext("2d");
    const font = `${layout.fs * sc}px sans-serif`;
    tx.font = hx.font = font; tx.textBaseline = hx.textBaseline = "alphabetic";
    tx.fillStyle = "#000"; tx.fillText(targetText, layout.x * sc, layout.base * sc);
    const haloW = (mode === "trace" ? 20 : mode === "fade" ? 26 : 30) * sc;
    hx.fillStyle = "#000"; hx.strokeStyle = "#000"; hx.lineWidth = haloW; hx.lineJoin = "round";
    hx.strokeText(targetText, layout.x * sc, layout.base * sc); hx.fillText(targetText, layout.x * sc, layout.base * sc);
    const tData = tx.getImageData(0, 0, gw, gh).data, hData = hx.getImageData(0, 0, gw, gh).data;
    let tMinX = gw, tMinY = gh, tMaxX = 0, tMaxY = 0, tPix = 0;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      if (tData[(y * gw + x) * 4 + 3] > 60) {
        tPix++;
        if (x < tMinX) tMinX = x; if (x > tMaxX) tMaxX = x;
        if (y < tMinY) tMinY = y; if (y > tMaxY) tMaxY = y;
      }
    }
    if (!tPix) return {ok: true, stars: 3, pct: 100, msg: "Nice work!"};
    // Map student strokes (direct for trace/fade; bounding-box aligned for memory)
    let mapPt = ([px, py]) => [px * sc, py * sc];
    let ratioPen = 1;
    if (mode === "memory") {
      const sW = Math.max(8, (sMaxX - sMinX) * sc), sH = Math.max(8, (sMaxY - sMinY) * sc);
      const tW = Math.max(8, tMaxX - tMinX), tH = Math.max(8, tMaxY - tMinY);
      const sRatio = sW / sH, tRatio = tW / tH;
      if (sRatio < tRatio * 0.42) ratioPen = Math.max(0.28, sRatio / (tRatio * 0.55));
      else if (sRatio > tRatio * 2.4) ratioPen = Math.max(0.4, (tRatio * 2.4) / sRatio);
      const k = Math.min(tW / sW, tH / sH);
      const ox = tMinX + (tW - sW * k) / 2, oy = tMinY + (tH - sH * k) / 2;
      mapPt = ([px, py]) => [ox + (px * sc - sMinX * sc) * k, oy + (py * sc - sMinY * sc) * k];
    }
    const drawStrokes = (ctx, lw) => {
      ctx.strokeStyle = "#000"; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
      strokes.forEach(s => {
        ctx.beginPath();
        const p0 = mapPt(s[0]); ctx.moveTo(p0[0], p0[1]);
        if (s.length === 1) ctx.lineTo(p0[0] + 0.5, p0[1]);
        else for (let i = 1; i < s.length; i++) { const p = mapPt(s[i]); ctx.lineTo(p[0], p[1]); }
        ctx.stroke();
      });
    };
    drawStrokes(ux, 7 * sc);
    drawStrokes(wx, (mode === "trace" ? 16 : 22) * sc);
    const uData = ux.getImageData(0, 0, gw, gh).data, wData = wx.getImageData(0, 0, gw, gh).data;
    let covered = 0, uPix = 0, inHalo = 0;
    for (let i = 3; i < tData.length; i += 4) {
      const isT = tData[i] > 60, isH = hData[i] > 60, isU = uData[i] > 60, isW = wData[i] > 60;
      if (isT && isW) covered++;
      if (isU) { uPix++; if (isH) inHalo++; }
    }
    const cov = covered / tPix, prec = uPix ? inHalo / uPix : 0;
    const rawF1 = (cov + prec) > 0 ? (2 * cov * prec) / (cov + prec) : 0;
    const pct = Math.min(100, Math.round(rawF1 * ratioPen * 100));
    const hi = mode === "trace" ? 72 : 62, mid = mode === "trace" ? 46 : 38;
    if (pct >= hi) return {ok: true, stars: 3, pct, msg: mode === "memory" ? `⭐⭐⭐ Great memory! (${pct}%)` : `⭐⭐⭐ Awesome writing! (${pct}%)`};
    if (pct >= mid) return {ok: true, stars: 2, pct, msg: `⭐⭐ Good job! (${pct}%)`};
    let tip = "Good try! Compare with the green guide and try once more.";
    if (cov < 0.42) tip = "Finish writing all the letters!";
    else if (prec < 0.45) tip = "Try staying closer to the letters.";
    else if (ratioPen < 0.65) tip = "Write the whole word across the line!";
    return {ok: false, stars: 1, pct, msg: `⭐ ${tip} (${pct}%)`};
  }
  const VW_DONE = {}; // session record: `${week}|${word}` -> best stars (1-3)
  const VW_SAID = {}; // session record: `${week}|${word}` -> true once pronounced right
  const hasSpeechMic = () => !!(window.CoachSpeech && CoachSpeech.hasMicAPI && CoachSpeech.hasMicAPI());

  function vocabWeekBind(r, w) {
    const host = r.querySelector("#sk-vweek"); if (!host) return;
    const list = w.words.map(([raw, em]) => ({raw, word: cleanVocabWord(raw), em}));
    const sKey = it => `${w.n}|${it.word}`;
    let curIdx = list.findIndex(it => !VW_SAID[sKey(it)]);
    if (curIdx < 0) curIdx = 0;

    function drawWeek() {
      if (!host.isConnected) return;
      if (window.CoachSpeech) CoachSpeech.stopAll();
      const micOn = hasSpeechMic();
      const firstOpen = list.findIndex(it => !VW_SAID[sKey(it)]);
      const unlockedMax = !micOn || firstOpen < 0 ? list.length - 1 : firstOpen;
      if (curIdx > unlockedMax) curIdx = unlockedMax;
      const doneCnt = list.filter(it => VW_SAID[sKey(it)]).length;
      const allDone = doneCnt === list.length;
      const cur = list[curIdx];

      const cardsHtml = list.map((it, idx) => {
        const ok = !!VW_SAID[sKey(it)];
        const locked = micOn && idx > unlockedMax;
        const active = idx === curIdx;
        return `<button class="sk-card${ok ? " sk-vwok" : ""}${active ? " sk-vwsel" : ""}${locked ? " sk-vwlock" : ""}" data-vk-i="${idx}" ${locked ? "disabled" : ""} aria-pressed="${active}">
          <span class="sk-em">${it.em}</span><span>${esc(it.raw)}</span>
          <small class="sk-vwst">${ok ? "✓ Said" : locked ? "🔒 Locked" : active ? "🎤 Say it" : ""}</small>
        </button>`;
      }).join("");

      host.innerHTML = `${sub(micOn ? `Say each word right into the mic to unlock the next one! (${doneCnt}/${list.length} pronounced)` : "This week's words. Tap a card to hear it.")}
        ${allDone && micOn ? `<div class="sk-vwres ok" role="status">⭐ All ${list.length} words pronounced! Great job!</div>` : ""}
        <div class="sk-box sk-vwfocus">
          <div class="sk-vwfocus-top">
            <span class="sk-em">${cur.em}</span>
            <div>
              <div class="sk-vwbig">${esc(cur.raw)}</div>
              <div class="sk-acts" style="margin:6px 0 0"><button class="btn ghost sk-b" id="sk-vk-hear">🔊 Hear word</button></div>
            </div>
          </div>
          <div id="sk-vk-mic"></div>
          ${!micOn ? `<p class="sk-lead" style="margin:6px 0 0">Mic check works in Chrome (Android) or Safari (iPad).</p>` : ""}
        </div>
        ${grid([cardsHtml])}
        <p>${hear(w.words.map(p => p[0]))}</p>
        ${AGE() === 2 ? `<h3>Challenge words</h3><div class="sk-chips">${w.t3.map(chipSay).join("")}</div>` : ""}`;

      host.querySelector("#sk-vk-hear").onclick = () => speak(cur.raw);
      host.querySelectorAll("[data-vk-i]").forEach(b => b.onclick = () => {
        curIdx = +b.dataset.vkI;
        drawWeek();
        speak(list[curIdx].raw);
      });
      const micHost = host.querySelector("#sk-vk-mic");
      if (micHost && micOn) {
        CoachSpeech.mountWordCheck(micHost, {
          word: cur.raw,
          vocab: list.map(it => it.word),
          relaxed: AGE() === 0,
          softUnlockAfter: 3,
          onPass: () => {
            VW_SAID[sKey(cur)] = true;
            const nxt = list.findIndex(it => !VW_SAID[sKey(it)]);
            setTimeout(() => {
              if (!host.isConnected) return;
              if (nxt >= 0) curIdx = nxt;
              drawWeek();
            }, 400);
          }
        });
      }
    }
    drawWeek();
  }

  function vocabWriteBind(r, w) {
    const host = r.querySelector("#sk-vw"); if (!host) return;
    const list = w.words.map(([raw, em]) => ({raw, word: cleanVocabWord(raw), em}));
    let wi = 0, si = 0, strokes = [], cur = null, peek = false, peekT = null, graded = null, finished = false, lastLayout = null, saidOk = false;
    const doneKey = item => `${w.n}|${item.word}`;
    const wordData = () => buildVocabSteps(list[wi].word);
    const pickWord = idx => {
      if (window.CoachSpeech) CoachSpeech.stopAll();
      wi = idx; si = 0; strokes = []; graded = null; finished = false; saidOk = false;
      renderBoard(); speak(list[wi].word);
    };

    function drawBoard() {
      const cv = host.querySelector("#sk-vw-cv"); if (!cv || !cv.isConnected) return;
      const wrap = cv.parentNode;
      const W = Math.min(680, wrap.clientWidth || 320), H = Math.max(190, Math.round(W * 0.44)), d = window.devicePixelRatio || 1;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + "px"; cv.style.height = H + "px";
      const x = cv.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      const top = 0.12 * H, base = 0.66 * H, span = base - top, mid = base - 0.72 * span, bot = base + 0.28 * span;
      [[top, "#94A3B8", []], [mid, "#94A3B8", [8, 8]], [base, "#E11D48", []], [bot, "#94A3B8", []]].forEach(([y, c, dash]) => {
        x.strokeStyle = c; x.lineWidth = 2; x.setLineDash(dash); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke();
      });
      x.setLineDash([]);
      const {steps} = wordData(), st = steps[si];
      let fs = span / 0.74;
      x.font = `${fs}px sans-serif`; x.textBaseline = "alphabetic";
      const maxW = W * 0.86, tw = x.measureText(st.target).width;
      if (tw > maxW && tw > 0) { fs = fs * (maxW / tw); x.font = `${fs}px sans-serif`; }
      const fullW = x.measureText(st.target).width, startX = Math.max(16, (W - fullW) / 2);
      lastLayout = {w: W, h: H, fs, x: startX, base};
      // Draw faint guide or green comparison overlay
      if (graded && graded.stars > 0 && (st.mode === "fade" || st.mode === "memory")) {
        x.fillStyle = "rgba(22, 163, 74, 0.30)";
        x.fillText(st.target, startX, base);
      } else if (st.mode === "trace" || peek) {
        x.fillStyle = peek ? "rgba(59, 130, 246, 0.28)" : "#CBD5E1";
        x.fillText(st.target, startX, base);
      } else if (st.mode === "fade") {
        let cx = startX;
        const visCount = st.items.length - st.hide;
        st.items.forEach((it, idx) => {
          if (it.sp) cx += x.measureText(" ").width;
          const cw = x.measureText(it.t).width;
          if (idx < visCount) {
            x.fillStyle = "#CBD5E1";
            x.fillText(it.t, cx, base);
          } else {
            x.strokeStyle = "#94A3B8"; x.lineWidth = 3; x.setLineDash([6, 6]);
            x.beginPath(); x.moveTo(cx + 4, base + 6); x.lineTo(cx + cw - 4, base + 6); x.stroke();
            x.setLineDash([]);
          }
          cx += cw;
        });
      }
      // Draw student ink
      const seg = (a, b) => { x.strokeStyle = "#1D4ED8"; x.lineWidth = Math.max(5, Math.min(8, fs * 0.085)); x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
      strokes.forEach(s => { if (s.length === 1) seg(s[0], [s[0][0] + 0.1, s[0][1]]); else for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]); });
    }

    function renderBoard() {
      if (!host.isConnected) return;
      clearTimeout(peekT); peek = false;
      const curItem = list[wi], {info, steps} = wordData(), st = steps[si];
      const doneCnt = list.filter(it => VW_DONE[doneKey(it)]).length;
      const hideChip = !finished && (st.mode === "fade" || st.mode === "memory") && !(graded && graded.stars > 0);
      const chips = list.map((it, idx) => {
        const stars = VW_DONE[doneKey(it)] || 0;
        const label = idx === wi && hideChip ? `${it.em} •••` : `${it.em} ${esc(it.word)}${stars ? ` ${"⭐".repeat(stars)}` : ""}`;
        return `<button class="sk-ch sk-sm${stars ? " sk-vwok" : ""}" data-vw-w="${idx}" aria-pressed="${idx === wi}"${idx === wi && hideChip ? ` aria-label="Word ${idx + 1} (hidden)"` : ""}>${label}</button>`;
      }).join("");

      if (finished) {
        const stNum = VW_DONE[doneKey(curItem)] || 3;
        host.innerHTML = `${sub(`Say each word right, trace it, write its parts, then write it from memory. (${doneCnt}/${list.length} done)`)}<div class="sk-chips">${chips}</div>
          <div class="sk-end"><div class="sk-em">${curItem.em}</div><div class="sk-score" role="status">${"⭐".repeat(stNum)}</div>
          <p class="sk-qq"><b>${esc(curItem.word)}</b> — Pronounced &amp; written from memory!</p>
          <div class="sk-acts"><button class="btn ghost sk-b" id="sk-vw-say">🔊 Hear word</button><button class="btn ghost sk-b" id="sk-vw-again">Practice again</button>${wi + 1 < list.length ? `<button class="btn sk-b" id="sk-vw-nextw">Next word →</button>` : ""}</div></div>`;
        host.querySelectorAll("[data-vw-w]").forEach(b => b.onclick = () => pickWord(+b.dataset.vwW));
        host.querySelector("#sk-vw-say").onclick = () => speak(curItem.word);
        host.querySelector("#sk-vw-again").onclick = () => { si = 0; strokes = []; graded = null; finished = false; saidOk = false; renderBoard(); };
        const nw = host.querySelector("#sk-vw-nextw"); if (nw) nw.onclick = () => pickWord(wi + 1);
        return;
      }

      if (st.kind === "say") {
        const micOn = hasSpeechMic();
        const canGo = !micOn || saidOk;
        host.innerHTML = `${sub(`Say each word right, trace it, write its parts, then write it from memory. (${doneCnt}/${list.length} done)`)}<div class="sk-chips">${chips}</div>
          <div class="sk-box sk-vwhead">
            <div class="sk-vwbar"><span>${curItem.em} <b>Step 1 of ${steps.length}</b> · ${esc(st.label)}</span></div>
          </div>
          <div class="sk-box sk-vwsay">
            <div class="sk-em" style="font-size:52px">${curItem.em}</div>
            <div class="sk-vwbig">${esc(curItem.word)}</div>
            <div id="sk-vw-mic"></div>
            ${saidOk ? `<div class="sk-vwres ok" role="status">✓ Great pronunciation! Ready to trace.</div>` : ""}
            ${!micOn ? `<p class="sk-lead">Mic check works in Chrome (Android) or Safari (iPad).</p>` : ""}
            <div class="sk-acts" style="justify-content:center">
              <button class="btn ghost sk-b" id="sk-vw-say">🔊 Hear word</button>
              <button class="btn sk-b" id="sk-vw-go" ${canGo ? "" : "disabled"}>${canGo ? "Start tracing →" : "🔒 Say the word right to unlock"}</button>
            </div>
          </div>`;
        host.querySelectorAll("[data-vw-w]").forEach(b => b.onclick = () => pickWord(+b.dataset.vwW));
        host.querySelector("#sk-vw-say").onclick = () => speak(curItem.word);
        const goBtn = host.querySelector("#sk-vw-go");
        if (goBtn) goBtn.onclick = () => { if (!canGo) return; if (window.CoachSpeech) CoachSpeech.stopAll(); si = 1; strokes = []; graded = null; renderBoard(); };
        const micHost = host.querySelector("#sk-vw-mic");
        if (micHost && micOn) {
          CoachSpeech.mountWordCheck(micHost, {
            word: curItem.word,
            vocab: list.map(it => it.word),
            relaxed: AGE() === 0,
            softUnlockAfter: 3,
            onPass: () => {
              saidOk = true;
              VW_SAID[doneKey(curItem)] = true;
              renderBoard();
            }
          });
        }
        return;
      }

      const pills = info.items.map((it, idx) => {
        const isVis = st.mode === "trace" || (st.mode === "fade" && idx < info.items.length - st.hide);
        const cls = st.kind === "chunk" ? (idx === st.activeIdx ? " on" : idx < st.activeIdx ? " done" : "") : (isVis ? "" : " hid");
        const txt = (st.mode === "fade" || st.mode === "memory") && !isVis && !(graded && graded.stars > 0) ? "___" : esc(it.t);
        return `${it.sp ? `<span class="sk-vwsp"></span>` : ""}<span class="sk-vwpill${cls}">${txt}</span>`;
      }).join("");

      const gradeHtml = graded ? `<div class="sk-vwres ${graded.ok ? "ok" : "try"}" role="status">${esc(graded.msg)}</div>` : "";
      const actionBtns = graded && graded.stars > 0
        ? (graded.ok
            ? `<button class="btn sk-b" id="sk-vw-next">${si + 1 < steps.length ? "Next step →" : "Finish word 🎉"}</button><button class="btn ghost sk-b" id="sk-vw-clr">Try again</button>`
            : `<button class="btn sk-b" id="sk-vw-clr">Try again</button><button class="btn ghost sk-b" id="sk-vw-next">${si + 1 < steps.length ? "Next anyway →" : "Finish word →"}</button>`)
        : `<button class="btn sk-b" id="sk-vw-chk">✓ Check my writing</button><button class="btn ghost sk-b" id="sk-vw-clr">Clear</button>`;

      host.innerHTML = `${sub(`Trace each word, write its parts, then write it from memory. (${doneCnt}/${list.length} done)`)}<div class="sk-chips">${chips}</div>
        <div class="sk-box sk-vwhead">
          <div class="sk-vwbar"><span>${curItem.em} <b>Step ${si + 1} of ${steps.length}</b> · ${esc(st.label)}</span></div>
          <div class="sk-vwpills" aria-label="Word parts">${pills}</div>
        </div>
        <div class="sk-cvwrap"><canvas id="sk-vw-cv" class="sk-cv" aria-label="Vocabulary writing board"></canvas></div>
        ${gradeHtml}
        <div class="sk-acts">
          <button class="btn ghost sk-b" id="sk-vw-say">🔊 Hear word</button>
          ${st.mode === "fade" || st.mode === "memory" ? `<button class="btn ghost sk-b" id="sk-vw-peek">👀 Peek</button>` : ""}
          ${actionBtns}
        </div>`;

      const cv = host.querySelector("#sk-vw-cv");
      const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      cv.addEventListener("pointerdown", e => {
        e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        if (graded) { graded = null; }
        cur = [pt(e)]; strokes.push(cur); drawBoard();
      });
      cv.addEventListener("pointermove", e => {
        if (!cur) return;
        const p = pt(e), a = cur[cur.length - 1];
        if (Math.hypot(p[0] - a[0], p[1] - a[1]) < 2) return;
        cur.push(p);
        const x = cv.getContext("2d"), lw = lastLayout ? Math.max(5, Math.min(8, lastLayout.fs * 0.085)) : 7;
        x.strokeStyle = "#1D4ED8"; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round";
        x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(p[0], p[1]); x.stroke();
      });
      const end = () => { cur = null; };
      cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);

      if (RZ) removeEventListener("resize", RZ);
      RZ = () => { if (!cv.isConnected) { removeEventListener("resize", RZ); RZ = null; return; } drawBoard(); };
      addEventListener("resize", RZ);

      host.querySelectorAll("[data-vw-w]").forEach(b => b.onclick = () => pickWord(+b.dataset.vwW));
      host.querySelector("#sk-vw-say").onclick = () => speak(st.kind === "chunk" ? st.target : curItem.word);
      const pb = host.querySelector("#sk-vw-peek");
      if (pb) pb.onclick = () => { clearTimeout(peekT); peek = true; drawBoard(); peekT = setTimeout(() => { peek = false; drawBoard(); }, 1500); };
      const clr = host.querySelector("#sk-vw-clr");
      if (clr) clr.onclick = () => { strokes = []; cur = null; graded = null; renderBoard(); };
      const chk = host.querySelector("#sk-vw-chk");
      if (chk) chk.onclick = () => {
        if (!lastLayout) drawBoard();
        graded = gradeWriting(strokes, st.target, lastLayout, st.mode);
        if (graded.ok) { cheer(chk); speak(st.kind === "chunk" ? st.target : curItem.word); }
        renderBoard();
      };
      const nxt = host.querySelector("#sk-vw-next");
      if (nxt) nxt.onclick = () => {
        if (si + 1 < steps.length) { si++; strokes = []; graded = null; renderBoard(); }
        else {
          const prev = VW_DONE[doneKey(curItem)] || 0;
          VW_DONE[doneKey(curItem)] = Math.max(prev, (graded && graded.stars) || 2);
          finished = true; strokes = []; graded = null; renderBoard();
          cheer(host); speak(curItem.word);
        }
      };
      drawBoard();
    }
    renderBoard();
  }
  function missBind(r) {
    run(r.querySelector("#sk-g"), shuffle(MISS).map(missQ), {end: (sc, g) => endBox(sc, g.list.length)});
  }
  function spellBind(r, list = SPELL) {
    const host = r.querySelector("#sk-g"), words = shuffle(list), st = {i: 0, ok: 0};
    const show = () => {
      if (!host.isConnected) return;
      if (st.i >= words.length) { host.innerHTML = endBox(st.ok, words.length); return; }
      const w = words[st.i]; let locked = false;
      host.innerHTML = `<div class="sk-qn">Word ${st.i + 1} of ${words.length} · ⭐ ${st.ok}</div><button class="btn ghost sk-b" id="sk-hear">🔊 Hear the word</button>
        <div class="sk-spell"><input id="sk-in" type="text" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Type the word"><button class="btn sk-b" id="sk-chk">Check</button></div><p class="sk-msg" id="sk-msg" role="status"></p><div id="sk-nx"></div>`;
      const inp = host.querySelector("#sk-in"), msg = host.querySelector("#sk-msg"), say = () => speak(w);
      host.querySelector("#sk-hear").onclick = say; say();
      const check = () => {
        const v = inp.value.trim().toLowerCase(); if (locked || !v) return; locked = true; inp.disabled = true;
        const nxt = () => { st.i++; show(); };
        if (v === w) { st.ok++; msg.textContent = "✅ Yes! " + w; cheer(host.querySelector("#sk-chk")); setTimeout(() => { if (host.isConnected) nxt(); }, 900); }
        else { msg.textContent = "The word is: " + w; host.querySelector("#sk-nx").innerHTML = `<button class="btn sk-b" id="sk-next">Next</button>`; host.querySelector("#sk-next").onclick = nxt; }
      };
      host.querySelector("#sk-chk").onclick = check; inp.onkeydown = e => { if (e.key === "Enter") check(); };
    };
    show();
  }
  function buildBind(r, list = BUILD) {
    const host = r.querySelector("#sk-g"), order = shuffle(list), st = {i: 0, ok: 0};
    const show = () => {
      if (!host.isConnected) return;
      if (st.i >= order.length) { host.innerHTML = endBox(st.ok, order.length); return; }
      const target = order[st.i], ws = target.split(" "); let tiles = shuffle(ws.map((w, i) => ({w, i})));
      for (let n = 0; n < 10 && ws.length > 1 && tiles.map(t => t.w).join(" ") === target; n++) tiles = shuffle(tiles);
      let line = [], done = false;
      const paint = () => {
        const pool = tiles.filter(t => !line.includes(t));
        host.innerHTML = `<div class="sk-qn">Sentence ${st.i + 1} of ${order.length}</div>${sub("Tap the words in the right order.")}
          <div class="sk-bline" aria-label="Your sentence">${line.map(t => `<button class="sk-wt" data-t="${t.i}">${esc(t.w)}</button>`).join("") || "<span class='sk-ph'>Your sentence</span>"}</div>
          <div class="sk-pool">${pool.map(t => `<button class="sk-wt" data-t="${t.i}">${esc(t.w)}</button>`).join("")}</div>
          <div class="sk-acts"><button class="btn ghost sk-b" id="sk-ls">🔊 Listen</button></div><p class="sk-msg" id="sk-msg" role="status"></p><div id="sk-nx"></div>`;
        host.querySelector("#sk-ls").onclick = () => speak(target);
        if (done) { host.querySelectorAll(".sk-wt").forEach(b => b.disabled = true); return; }
        host.querySelectorAll(".sk-wt").forEach(b => b.onclick = () => {
          const t = tiles.find(x => x.i === +b.dataset.t); line = line.includes(t) ? line.filter(x => x !== t) : [...line, t]; paint();
          if (line.length === ws.length) {
            if (line.map(x => x.w).join(" ") === target) { done = true; st.ok++; paint(); cheer(host.querySelector(".sk-bline")); host.querySelector("#sk-msg").textContent = "✅ Great!"; speak(target);
              host.querySelector("#sk-nx").innerHTML = `<button class="btn sk-b" id="sk-next">Next</button>`; host.querySelector("#sk-next").onclick = () => { st.i++; show(); }; }
            else host.querySelector("#sk-msg").textContent = "Not yet. Tap a word to move it.";
          }
        });
      };
      paint();
    };
    show();
  }
  function listenBind(r) {
    run(r.querySelector("#sk-g"), pickN(POOL(), 8).map(([w, e]) => emojiQ(w, e)), {end: (sc, g) => endBox(sc, g.list.length)});
  }
  function doitBind(r) {
    const out = r.querySelector("#sk-cmd"); let last = "";
    r.querySelector("#sk-nextc").onclick = () => { let c; do c = MOVES[Math.floor(Math.random() * MOVES.length)]; while (c === last); last = c; out.textContent = c; speak(c); };
  }
  function sceneBind(r) {
    r.querySelectorAll("[data-model]").forEach(b => b.onclick = () => { const m = r.querySelector("#" + b.dataset.model); m.hidden = false; speak(m.textContent); });
  }
  function playBind(r) {
    r.querySelectorAll("[data-play]").forEach(b => b.onclick = () => {
      const box = b.closest(".sk-box"), rows = [...box.querySelectorAll(".sk-line2")], lines = rows.map(x => x.dataset.say);
      chain(lines, k => rows.forEach((x, i) => x.classList.toggle("sk-hl", i === k)));
    });
  }

  /* ---------- modules ---------- */
  const g = (h, b) => ({h, b});
  const MODS = [
    {id: "phon", e: "🔤", n: "Letters & Phonics", bank: bankPhon, tabs: () => [
      {n: "A–Z", ...g(azHtml)}, {n: "b d p q", ...g(() => sub("Tap the sound, then the words.") + cardsHtml(BDPQ))},
      {n: "Sound it out", ...g(() => sub("Tap the blocks. Hear each sound, then the word.") + `<div id="sk-blocks" class="sk-blocks"></div>`, r => {
        const host = r.querySelector("#sk-blocks");
        if (window.mountBlocks3D) blk = mountBlocks3D(host, shuffle(BLEND[0]), {speak: t => speak(t), sound: playSound});
        else host.innerHTML = `<p class="sk-lead">The blocks didn't load.</p>`; })},
      {n: "sh ch th", ...g(() => sub("Tap the sound, then the words.") + cardsHtml(DIGR))}]},
    {id: "short", e: "🅰️", n: "Short Vowels", bank: bankShort, tabs: () => Object.keys(SHORT).map(v => ({n: v, ...g(() => shortHtml(v))}))},
    {id: "long", e: "🌟", n: "Long Vowels", bank: bankLong, tabs: () => [{n: "Magic e", ...g(magicHtml)}, ...TEAMS.map(t => ({n: t[0], ...g(() => teamHtml(t))}))]},
    {id: "read", e: "📖", n: "Reading", bank: bankRead, tabs: () => [
      {n: "Words", ...g(wordsHtml)}, {n: "Sight words", ...g(() => sub("Words we see all the time. Tap to hear.") + `<div class="sk-chips">${SIGHT.map(chipSay).join("")}</div>`)},
      {n: "Sentences", ...g(() => SENTS.map(row).join(""))}, {n: "Story", ...g(storyHtml)}]},
    {id: "write", e: "✏️", n: "Writing", bank: bankWrite, tabs: () => [
      {n: "Trace", ...g(traceHtml, traceBind)}, {n: "Missing letters", ...g(() => sub("Pick the letters that fill the gap.") + `<div id="sk-g"></div>`, missBind)},
      {n: "Spell it", ...g(() => sub("Listen, then type the word.") + `<div id="sk-g"></div>`, r => spellBind(r))}, {n: "Build a sentence", ...g(() => `<div id="sk-g"></div>`, r => buildBind(r))}]},
    {id: "vocab", e: "🧺", n: "Vocabulary", bank: bankVocab, tabs: () => TOPICS.map(t => ({n: t.n, ...g(() => topicHtml(t))}))},
    {id: "listen", e: "👂", n: "Listening", bank: bankListen, tabs: () => [
      {n: "Hear and pick", ...g(() => sub("Listen. Tap the right picture.") + `<div id="sk-g"></div>`, listenBind)},
      {n: "Do it!", ...g(() => sub("Tap the dice. Listen and do it!") + `<div class="sk-cmd" id="sk-cmd" role="status">🎲</div><button class="btn sk-b" id="sk-nextc">🎲 Next command</button>`, doitBind)},
      {n: "Questions", ...g(() => sub("Listen to each question. Say the answer, then tap it.") + LQ.map((q, i) => `<div class="sk-box"><button class="btn ghost sk-b" data-say="${esc(q[0])}">🔊 Question ${i + 1}</button><p>${q[0]}</p><div class="sk-chips">${shuffle([q[1], ...q[2]]).map(chipSay).join("")}</div></div>`).join(""))}]},
    {id: "speak", e: "🗣️", n: "Speaking", bank: bankSpeak, tabs: () => [
      {n: "Say it", ...g(() => sub("Tap to listen. Then say it. Your turn!") + SAY.map(t => row(t)).join(""))},
      {n: "Talk about it", ...g(() => SCENES.map(([em, m], i) => `<div class="sk-box"><div class="sk-scene" aria-hidden="true">${em}</div><p><b>What can you see?</b></p><button class="btn ghost sk-b" data-model="sk-m${i}">Show a model answer</button><p class="sk-model" id="sk-m${i}" hidden>${esc(m)}</p></div>`).join(""), sceneBind)},
      {n: "Role-play", ...g(() => PLAYS.map(([t, ls], d) => `<div class="sk-box"><h3>${esc(t)}</h3>${ls.map(([who, x]) => `<button class="sk-row sk-line2" data-say="${esc(x)}"><span><b>${who}</b> ${esc(x)}</span><span aria-hidden="true">🔊</span></button>`).join("")}<button class="btn sk-b" data-play="${d}">▶ Play all</button></div>`).join(""), playBind)}]},
    {id: "gram", e: "🧩", n: "Grammar", bank: bankGram, tabs: () => [{n: "am is are", ...g(gramHtml.be)}, {n: "a / an", ...g(gramHtml.an)}, {n: "this that / can have", ...g(gramHtml.mix)}]}];
  const tabsOf = m => [...(WEEK_TABS[m.id] ? WEEK_TABS[m.id](WK()) : []), ...m.tabs(), {n: "⭐ Quiz", q: 1, h: () => sub("5 questions. Tap the best answer.") + `<div id="sk-q"></div>`}];

  /* ---------- screens ---------- */
  function homeHtml() {
    const s = sk(), r = rec(s.kid), d = r.diag, mods = r.mods || {};
    const w = WK();
    return `<h2>🚀 Skills</h2>${wkTag()}<p class="sk-goal"><b>Goal:</b> ${esc(w.goal)}</p>${sub(window.isChild && isChild() ? "Pick a game. Get 4 or 5 right for a ✓." : "Pick who is practicing, then a skill. Change the week on the Week tab.")}
      ${window.isChild && isChild() ? "" /* a child plays only their own age; another age's score would be dropped */ : `<div class="sk-who" role="group" aria-label="Who is practicing?"><span class="sk-lbl">Who's practicing?</span>${KIDS.map(k => `<button class="sk-kid" style="--kc:${k.c}" aria-pressed="${s.kid === k.id}" data-sk-kid="${k.id}">${k.nm}</button>`).join("")}</div>`}
      <button class="btn sk-b sk-wide" data-sk-mod="diag">🩺 Quick check (10 questions)</button>
      ${d ? `<p class="sk-last">Last check: ${d.score}/10 on ${fmt(d.at)}</p>` : ""}
      <div class="sk-mods">${MODS.map(m => { const b = (mods[scoreKey(m)] || {}).best, flag = d && (d.miss || []).includes(m.id);
        return `<button class="sk-mod" data-sk-mod="${m.id}"><span class="sk-em">${m.e}</span><b>${esc(m.n)}</b><span class="sk-st">${b == null ? "Not tried" : `Best ${b}/5${b >= 4 ? " ✓" : ""}`}</span>${flag ? `<span class="sk-pill">Practice this</span>` : ""}</button>`; }).join("")}</div>`;
  }
  function skillsView() {
    const s = sk(); let body;
    if (s.mod === "diag") body = `<button class="btn ghost sk-b" data-sk-home="1">← All skills</button><h2>🩺 Quick check</h2><div id="sk-q"></div>`;
    else if (s.mod) {
      const m = MODS.find(x => x.id === s.mod), tabs = tabsOf(m), t = tabs[s.tab] || tabs[0], k = KIDS.find(x => x.id === s.kid) || KIDS[0];
      body = `<button class="btn ghost sk-b" data-sk-home="1">← All skills</button><h2>${m.e} ${esc(m.n)} <span class="sk-who1" style="--kc:${k.c}">${k.nm}</span></h2>${wkTag()}
        <div class="sk-tabs" role="group" aria-label="Parts">${tabs.map((x, i) => `<button class="sk-ch" data-sk-tab="${i}" aria-pressed="${x === t}">${esc(x.n)}</button>`).join("")}</div><div class="sk-body">${t.h()}</div>`;
    } else body = homeHtml();
    return `<div class="wrap"><div class="panel sk" id="sk-root">${body}</div></div>`;
  }

  function css() {
    if (document.getElementById("sk-css")) return;
    const st = document.createElement("style"); st.id = "sk-css";
    st.textContent = `
.sk h2{font-family:var(--display);margin:10px 0}.sk h3{font-family:var(--display);margin:14px 0 6px}.sk-b{min-height:44px}
.sk-lead{color:var(--muted);margin:6px 0 10px}.sk-last{color:var(--muted);margin:8px 0}.sk-wide{width:100%;margin:6px 0}
.sk-who{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.sk-lbl{font-weight:700}
.sk-kid{min-height:44px;padding:8px 18px;border:3px solid var(--kc);border-radius:999px;background:var(--card);color:var(--ink);font:700 16px var(--read);cursor:pointer}
.sk-kid[aria-pressed=true]{box-shadow:0 0 0 3px var(--kc);background:var(--paper)}.sk-kid[aria-pressed=true]::before{content:"✓ "}
.sk-who1{font:700 14px var(--read);border:2px solid var(--kc);border-radius:999px;padding:2px 10px;vertical-align:middle;white-space:nowrap}
.sk-mods{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px}@media(min-width:700px){.sk-mods{grid-template-columns:repeat(3,1fr)}}
.sk-mod{min-height:100px;border:2px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);padding:10px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:4px;font-family:var(--read)}
.sk-mod b{font:700 17px var(--display)}.sk-st{color:var(--muted);font-size:14px}
.sk-pill{background:#FCE7F3;color:#9D174D;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:700;width:fit-content}
.sk-tabs,.sk-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.sk-ch{min-height:44px;padding:8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 17px var(--read);cursor:pointer}
.sk-ch.sk-sm{min-width:44px;padding:6px 8px;font-size:15px}.sk-ch[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.sk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin:8px 0}
.sk-card,.sk-tile{min-height:88px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);padding:8px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:600 16px var(--read);cursor:pointer}
.sk-tile b{font:700 28px var(--display)}.sk-tile small{color:var(--muted);font-size:12px}.sk-v{border-color:#E0569B;border-width:3px}
.sk-em{font-size:34px;line-height:1.1}.sk-dot{width:44px;height:44px;border-radius:50%;border:2px solid var(--line);display:block}
.sk-two{flex-direction:row;gap:10px;min-height:64px;grid-column:1/-1;cursor:default}
.sk-box{border:2px solid var(--line);border-radius:14px;background:var(--card);padding:10px;margin:10px 0}.sk-box p{margin:6px 0}
.sk-snd{min-height:44px;padding:6px 16px;border:2px solid var(--line);border-radius:12px;background:var(--paper);font:700 24px var(--display);color:var(--ink);cursor:pointer}
.sk-vow{font:700 40px var(--display);margin:6px 0}.sk-vow b{display:inline-block;border:3px solid #E0569B;border-radius:12px;padding:0 16px}
.sk-me{display:flex;align-items:center;gap:10px;margin:8px 0;flex-wrap:wrap}.sk-me .sk-card{width:120px}.sk-plus{font:700 18px var(--display)}
.sk-row{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:48px;margin:6px 0;padding:8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 18px var(--read);text-align:left;cursor:pointer}
.sk-hl{background:#FEF9C3;border-color:#CA8A04}
.sk-tbl{border-collapse:collapse;font-size:18px}.sk-tbl th,.sk-tbl td{padding:6px 14px;text-align:left;border-bottom:1px solid var(--line)}.sk-sign{font-weight:700;color:var(--muted)}
.sk-story{font:600 20px/1.6 var(--read);margin:8px 0 12px}.sk-pass{background:var(--paper);border-radius:10px;padding:8px 10px;margin-bottom:8px;font-weight:600}
.sk-blocks{min-height:320px}.sk-cvwrap{margin:10px 0}.sk-cv{touch-action:none;background:#fff;border:2px solid var(--line);border-radius:12px;display:block;max-width:100%}
.sk-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.sk-qn{color:var(--muted);font-weight:700;margin:6px 0}.sk-bigq{font:700 44px var(--display);margin:6px 0;letter-spacing:.05em}.sk-qq{font:600 20px var(--read);margin:8px 0}.sk-gap{font:700 26px var(--display)}
.sk-opts{display:grid;grid-template-columns:1fr;gap:10px;margin:12px 0}@media(min-width:520px){.sk-opts{grid-template-columns:1fr 1fr}}
.sk-opt{min-height:56px;padding:8px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 22px var(--read);cursor:pointer}
.sk-emo{grid-template-columns:repeat(2,1fr)}@media(min-width:520px){.sk-emo{grid-template-columns:repeat(4,1fr)}}.sk-emo .sk-opt{font-size:44px;min-height:76px}
.sk-ok{background:#DCFCE7!important;border-color:#16A34A!important}.sk-ok::after{content:" ✓"}.sk-no{background:#FEE2E2!important;border-color:#DC2626!important}.sk-no::after{content:" ✗"}
.sk-end{text-align:center;padding:10px}.sk-end .sk-acts{justify-content:center}.sk-score{font:700 56px var(--display)}
.sk-spell{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.sk-spell input{flex:1;min-width:160px;min-height:48px;font:600 22px var(--read);padding:6px 12px;border:2px solid var(--line);border-radius:12px}
.sk-msg{font:700 20px var(--read);min-height:28px}
.sk-bline,.sk-pool{display:flex;flex-wrap:wrap;gap:8px;min-height:60px;padding:8px;border:2px dashed var(--line);border-radius:12px;margin:8px 0;align-items:center}.sk-pool{border-style:solid;background:var(--paper)}
.sk-wt{min-height:48px;padding:8px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 20px var(--read);cursor:pointer}.sk-ph{color:var(--muted)}
.sk-cmd{font:700 34px var(--display);min-height:90px;display:flex;align-items:center;justify-content:center;text-align:center;border:2px solid var(--line);border-radius:14px;background:var(--paper);margin:10px 0;padding:10px}
.sk-scene{font-size:44px;letter-spacing:.1em}.sk-model{font-weight:600;background:var(--paper);border-radius:10px;padding:8px 10px}.sk-model[hidden]{display:none}
.sk-wk{display:inline-block;margin:0 0 6px;padding:4px 12px;border-radius:999px;background:var(--paper);border:2px solid var(--line);font-weight:700}.sk-goal{margin:4px 0}.sk-task p{font:600 19px var(--read)}
.sk-vwhead{display:flex;flex-direction:column;gap:8px}.sk-vwbar{font:600 17px var(--read)}
.sk-vwpills{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.sk-vwpill{padding:4px 12px;border-radius:10px;background:var(--paper);border:2px solid var(--line);font:700 20px var(--display);color:var(--ink)}
.sk-vwpill.on{background:#FEF08A;border-color:#CA8A04;transform:scale(1.06)}.sk-vwpill.done{background:#DCFCE7;border-color:#16A34A}.sk-vwpill.hid{background:#F1F5F9;color:#64748B;border-style:dashed}
.sk-vwsp{width:10px;display:inline-block}.sk-vwok{border-color:#16A34A}
.sk-vwsel{box-shadow:0 0 0 3px var(--ink);border-color:var(--ink)}.sk-vwlock{opacity:.5;cursor:not-allowed;background:#F8FAFC}.sk-vwst{font-size:12px;color:var(--muted)}
.sk-vwfocus{display:flex;flex-direction:column;gap:10px}.sk-vwfocus-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.sk-vwsay{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:18px 12px}
.sk-vwbig{font:700 32px var(--display);color:var(--ink)}
.sk-vwres{padding:10px 14px;border-radius:12px;font:700 18px var(--read);margin:8px 0}
.sk-vwres.ok{background:#DCFCE7;color:#166534;border:2px solid #16A34A}.sk-vwres.try{background:#FEF3C7;color:#92400E;border:2px solid #D97706}
@media(max-width:420px){.sk-bigq{font-size:36px}.sk-cmd{font-size:28px}}`;
    document.head.appendChild(st);
  }

  function nav(e) {
    const t = e.target.closest("[data-sk-kid],[data-sk-mod],[data-sk-tab],[data-sk-home],[data-sk-again],[data-hear],[data-snd],[data-tile]");
    if (!t) return;
    if (window.CoachSpeech) CoachSpeech.stopAll();
    const s = sk(), d = t.dataset; CH++; G2 = null;
    if (d.skKid) { s.kid = d.skKid; save(); render(); }
    else if (d.skMod) { s.mod = d.skMod; s.tab = 0; save(); render(); }
    else if (d.skTab) { s.tab = +d.skTab; save(); render(); }
    else if ("skHome" in d) { s.mod = ""; s.tab = 0; save(); render(); }
    else if ("skAgain" in d) render();
    else if (d.hear) chain(d.hear.split("|"));
    else if (d.snd) playSound(d.snd);
    else if (d.tile) { playSound(snd(d.tile)); setTimeout(() => speak(d.w), 700); }
  }

  function bindSkills(v) {
    css();
    if (!CLIPS) fetch("phonics-sounds.json").then(r => r.json()).then(j => CLIPS = j).catch(() => {});
    const r = v.querySelector("#sk-root"); if (!r) return;
    r.addEventListener("click", nav);
    const s = sk();
    if (s.mod === "diag") {
      run(r.querySelector("#sk-q"), shuffle(DIAG()), {end: (sc, gm) => {
        const miss = [...new Set(gm.miss)];
        put({skills: {[s.kid]: {diag: {at: today(), score: sc, miss}}}});
        return endBox(sc, 10, miss.length ? `<div class="sk-acts" style="justify-content:center">${miss.map(id => `<button class="btn ghost sk-b" data-sk-mod="${id}">Practice: ${esc(MODS.find(m => m.id === id).n)}</button>`).join("")}</div>` : "");
      }});
      return;
    }
    const m = MODS.find(x => x.id === s.mod); if (!m) return;
    const tabs = tabsOf(m), t = tabs[s.tab] || tabs[0];
    if (t.q) run(r.querySelector("#sk-q"), quizOf(m), {end: sc => { saveMod(scoreKey(m), sc); return endBox(sc, 5); }});
    else if (t.b) t.b(r);
  }

  window.skillsView = skillsView;
  window.bindSkills = bindSkills;
  window.mountVocabWrite = (host, w) => { css(); if (!host) return; host.innerHTML = `<div id="sk-vw"></div>`; vocabWriteBind(host, w || WK()); };
})();
