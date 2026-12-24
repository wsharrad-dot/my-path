/* Family and Friends (British 2nd Edition) — Phase 1: Starter + Units 1–3
   Tracks:
     - ffs: Family and Friends Starter (Age 6 / k6)
     - ff3: Family and Friends 3 (Ages 8 & 10 / k8, k10)
   Each unit splits into Part A (Lessons 1–3) and Part B (Lessons 4–6) to match 2 × 90 min/week.
   Includes interactive workbook exercises, phonics drills, reading checks, sentence builders,
   writing mechanics, listening Q&A, and role-plays so children solve everything on their tablets.
   No children's names anywhere. British English spelling throughout. */

window.DEFAULT_BOOKS = { k6: "ffs", k8: "ff3", k10: "ff3" };

window.BOOKS = {
  ffs: {
    id: "ffs",
    short: "FF Starter",
    title: "Family and Friends Starter",
    tierLabel: "Age 6 · Starter",
    units: ["ffs-0", "ffs-1", "ffs-2", "ffs-3"]
  },
  ff3: {
    id: "ff3",
    short: "FF 3",
    title: "Family and Friends 3",
    tierLabel: "Ages 8 & 10 · Core / Challenge",
    units: ["ff3-0", "ff3-1", "ff3-2", "ff3-3"]
  }
};

window.UNITS = {
  /* ==================== FAMILY AND FRIENDS STARTER ==================== */
  "ffs-0": {
    id: "ffs-0", book: "ffs", num: 0, label: "Starter",
    title: "Hello!",
    topic: "Greetings & names",
    gram: "What's your name? I'm Rosy.",
    wbA: "WB pp. 4–6", wbB: "WB pp. 7–9",
    img: "img/units/ffs-0.jpg", cols: 3, rows: 2,
    rule: "Say 'Hello!' when you meet someone, 'What's your name? I'm…' to share names, and 'Goodbye!' when you leave.",
    trap: "Forgetting 'I'm' (saying only 'Rosy' instead of 'I'm Rosy').",
    trick: "Point to yourself and say: I'm + your name!",
    words: [
      ["Rosy", "👧"], ["Tim", "👦"], ["Billy", "👶"],
      ["hello", "👋"], ["goodbye", "🎒"], ["Miss Jones", "👩‍🏫"]
    ],
    letters: ["a", "b"],
    numbers: ["1", "2"],
    trace: ["a", "b", "1", "2"],
    sound: ["Aa and Bb · Numbers 1–2", "Tap each letter to hear its sound, then tap the words.", "apple, Annie / boy, bat"],
    wbA_ex: [
      { q: "You meet a new friend. What do you say?", say: "Hello!", ans: "Hello!", opts: ["Hello!", "Goodbye!"] },
      { q: "Listen: \"What's your name?\" Tap the right answer.", say: "What's your name?", ans: "I'm Rosy.", opts: ["I'm Rosy.", "Goodbye!", "Two."] },
      { q: "Time to go home! What do you say?", say: "Goodbye!", ans: "Goodbye!", opts: ["Goodbye!", "Hello!"] },
      { q: "Who is the teacher?", say: "Miss Jones", ans: "Miss Jones", opts: ["Miss Jones", "Billy", "Tim"] },
      { q: "Complete: \"___ your name?\"", say: "What's your name?", ans: "What's", opts: ["What's", "I'm", "Hello"] }
    ],
    phon_ex: [
      { q: "Which letter starts the word 'apple'?", say: "apple", ans: "Aa", opts: ["Aa", "Bb"] },
      { q: "Which letter starts the word 'boy'?", say: "boy", ans: "Bb", opts: ["Aa", "Bb"] },
      { q: "Which letter starts the word 'Annie'?", say: "Annie", ans: "Aa", opts: ["Aa", "Bb"] },
      { q: "Which letter starts the word 'bat'?", say: "bat", ans: "Bb", opts: ["Aa", "Bb"] },
      { q: "Count the apples: 🍎 🍎", say: "two", ans: "2", opts: ["1", "2"] },
      { q: "Count the boy: 👦", say: "one", ans: "1", opts: ["1", "2"] }
    ],
    gap: [
      ["___! I'm Tim.", "Hello", ["Hello", "Goodbye", "Two"]],
      ["What's your ___?", "name", ["name", "hello", "one"]],
      ["___ Rosy.", "I'm", ["I'm", "What's", "Goodbye"]],
      ["___, Miss Jones!", "Goodbye", ["Goodbye", "I'm", "Name"]]
    ],
    fix: [
      ["What your name?", "What's your name?"],
      ["I Rosy.", "I'm Rosy."]
    ],
    model: "Hello! What's your name? I'm Rosy. Hello, Tim! Hello, Billy! Goodbye, Miss Jones!",
    build: ["Hello! I'm Rosy.", "What's your name?", "Goodbye, Miss Jones!"],
    read_q: [
      { q: "What is the girl's name?", ans: "Rosy", opts: ["Rosy", "Billy", "Tim"] },
      { q: "Who is the teacher?", ans: "Miss Jones", opts: ["Miss Jones", "Rosy", "Billy"] },
      { q: "What do we say when we leave?", ans: "Goodbye!", opts: ["Goodbye!", "Hello!", "I'm Tim."] }
    ],
    listen_q: [
      ["Hello! What's your name?", "I'm Rosy.", ["Goodbye!", "Two."]],
      ["Goodbye, Tim!", "Goodbye!", ["I'm Billy.", "One."]],
      ["Count: one, ___", "two", ["hello", "Rosy"]]
    ],
    dialogue: [
      "Meeting Rosy and Tim",
      [["A", "Hello! What's your name?"], ["B", "I'm Rosy. What's your name?"], ["A", "I'm Tim."], ["B", "Goodbye, Tim!"], ["A", "Goodbye, Rosy!"]]
    ],
    speakA: "Wave and say: \"Hello! What's your name? I'm… Goodbye!\"",
    speakB: "Point to Rosy, Tim, Billy and Miss Jones. Say their names and count 1, 2!",
    write: "Trace Aa, Bb and numbers 1 and 2 on your tablet.",
    write_checks: ["Trace capital A and small a", "Trace capital B and small b", "Trace numbers 1 and 2"],
    goal: "Greets people, asks and answers 'What's your name?', and recognises Aa, Bb and 1–2."
  },

  "ffs-1": {
    id: "ffs-1", book: "ffs", num: 1, label: "Unit 1",
    title: "What colour is it?",
    topic: "Colours",
    gram: "What colour is it? It's green.",
    wbA: "WB pp. 10–12", wbB: "WB pp. 13–15",
    img: "img/units/ffs-1.jpg", cols: 3, rows: 2,
    rule: "Ask 'What colour is it?' and answer 'It's + colour' (It's red, It's green, It's blue).",
    trap: "Saying 'Is green' instead of 'It's green'.",
    trick: "Always start the answer with IT'S: It's red! It's blue!",
    words: [
      ["red", "🔴"], ["green", "🟢"], ["blue", "🔵"],
      ["black", "⚫"], ["white", "⚪"]
    ],
    letters: ["c", "d"],
    numbers: ["3", "4"],
    trace: ["c", "d", "3", "4"],
    sound: ["Cc and Dd · Numbers 3–4", "Tap each letter to hear its sound, then tap the words.", "cat, car / dog, duck"],
    wbA_ex: [
      { q: "What colour is 🟢?", say: "It's green.", ans: "It's green.", opts: ["It's green.", "It's red.", "It's blue."] },
      { q: "What colour is 🔴?", say: "It's red.", ans: "It's red.", opts: ["It's red.", "It's black.", "It's white."] },
      { q: "What colour is 🔵?", say: "It's blue.", ans: "It's blue.", opts: ["It's blue.", "It's green.", "It's black."] },
      { q: "What colour is ⚫?", say: "It's black.", ans: "It's black.", opts: ["It's black.", "It's white.", "It's red."] },
      { q: "Odd one out! Which word is NOT a colour?", say: "red, blue, cat, green", ans: "cat", opts: ["red", "blue", "cat", "green"] }
    ],
    phon_ex: [
      { q: "Which letter starts the word 'cat'?", say: "cat", ans: "Cc", opts: ["Cc", "Dd"] },
      { q: "Which letter starts the word 'dog'?", say: "dog", ans: "Dd", opts: ["Cc", "Dd"] },
      { q: "Which letter starts the word 'car'?", say: "car", ans: "Cc", opts: ["Cc", "Dd"] },
      { q: "Which letter starts the word 'duck'?", say: "duck", ans: "Dd", opts: ["Cc", "Dd"] },
      { q: "Count the red dots: 🔴 🔴 🔴", say: "three", ans: "3", opts: ["2", "3", "4"] },
      { q: "Count the blue dots: 🔵 🔵 🔵 🔵", say: "four", ans: "4", opts: ["2", "3", "4"] }
    ],
    gap: [
      ["What ___ is it?", "colour", ["colour", "name", "cat"]],
      ["___ red.", "It's", ["It's", "I'm", "What's"]],
      ["It's ___. 🟢", "green", ["green", "blue", "black"]],
      ["It's ___. ⚪", "white", ["white", "red", "green"]]
    ],
    fix: [
      ["Is blue.", "It's blue."],
      ["What colour it is?", "What colour is it?"]
    ],
    model: "What colour is it? It's red! What colour is it? It's green! Look: a black cat and a white duck!",
    build: ["What colour is it?", "It's green.", "It's red and blue."],
    read_q: [
      { q: "What colour is the cat?", ans: "black", opts: ["black", "green", "blue"] },
      { q: "What colour is the duck?", ans: "white", opts: ["white", "red", "black"] },
      { q: "How do we answer 'What colour is it?'", ans: "It's green.", opts: ["It's green.", "I'm green.", "Hello green."] }
    ],
    listen_q: [
      ["What colour is it?", "It's blue.", ["I'm Rosy.", "Goodbye!"]],
      ["Which word starts with c?", "cat", ["dog", "duck"]],
      ["Count: one, two, three, ___", "four", ["red", "black"]]
    ],
    dialogue: [
      "Guess the colour",
      [["A", "What colour is it?"], ["B", "It's red!"], ["A", "What colour is this?"], ["B", "It's green!"], ["A", "Great job!"]]
    ],
    speakA: "Point at 3 things in the room and say: \"What colour is it? It's red / green / blue!\"",
    speakB: "Say the colours of 4 things in your bag and count 1, 2, 3, 4!",
    write: "Trace Cc, Dd and numbers 3 and 4 on your tablet.",
    write_checks: ["Trace capital C and small c", "Trace capital D and small d", "Trace numbers 3 and 4"],
    goal: "Names 5 colours, answers 'What colour is it?' with 'It's…', and recognises Cc, Dd and 3–4."
  },

  "ffs-2": {
    id: "ffs-2", book: "ffs", num: 2, label: "Unit 2",
    title: "What's this?",
    topic: "School things",
    gram: "What's this? It's a notebook.",
    wbA: "WB pp. 16–18", wbB: "WB pp. 19–21",
    img: "img/units/ffs-2.jpg", cols: 3, rows: 2,
    rule: "Ask 'What's this?' and answer 'It's a + school thing' (It's a pencil, It's a notebook).",
    trap: "Forgetting 'a' (saying 'It's pencil' instead of 'It's a pencil').",
    trick: "Don't drop the little word A: It's A desk. It's A chair.",
    words: [
      ["desk", "🪑"], ["chair", "💺"], ["crayon", "🖍️"],
      ["pencil", "✏️"], ["notebook", "📓"]
    ],
    letters: ["e", "f"],
    numbers: ["5", "6"],
    trace: ["e", "f", "5", "6"],
    sound: ["Ee and Ff · Numbers 5–6", "Tap each letter to hear its sound, then tap the words.", "egg, elephant / fish, farm"],
    wbA_ex: [
      { q: "What's this? ✏️", say: "It's a pencil.", ans: "It's a pencil.", opts: ["It's a pencil.", "It's a desk.", "It's a chair."] },
      { q: "What's this? 📓", say: "It's a notebook.", ans: "It's a notebook.", opts: ["It's a notebook.", "It's a crayon.", "It's a pencil."] },
      { q: "What's this? 🖍️", say: "It's a crayon.", ans: "It's a crayon.", opts: ["It's a crayon.", "It's a desk.", "It's a notebook."] },
      { q: "You sit on a ___.", say: "chair", ans: "chair", opts: ["chair", "crayon", "pencil"] },
      { q: "Odd one out! Which is NOT a school thing?", say: "desk, chair, fish, pencil", ans: "fish", opts: ["desk", "chair", "fish", "pencil"] }
    ],
    phon_ex: [
      { q: "Which letter starts the word 'egg'?", say: "egg", ans: "Ee", opts: ["Ee", "Ff"] },
      { q: "Which letter starts the word 'fish'?", say: "fish", ans: "Ff", opts: ["Ee", "Ff"] },
      { q: "Which letter starts the word 'elephant'?", say: "elephant", ans: "Ee", opts: ["Ee", "Ff"] },
      { q: "Which letter starts the word 'farm'?", say: "farm", ans: "Ff", opts: ["Ee", "Ff"] },
      { q: "Count the pencils: ✏️ ✏️ ✏️ ✏️ ✏️", say: "five", ans: "5", opts: ["4", "5", "6"] },
      { q: "Count the notebooks: 📓 📓 📓 📓 📓 📓", say: "six", ans: "6", opts: ["4", "5", "6"] }
    ],
    gap: [
      ["What's ___?", "this", ["this", "colour", "name"]],
      ["It's ___ notebook.", "a", ["a", "I'm", "is"]],
      ["It's a ___. 🖍️", "crayon", ["crayon", "desk", "chair"]],
      ["It's a ___. ✏️", "pencil", ["pencil", "notebook", "chair"]]
    ],
    fix: [
      ["It's pencil.", "It's a pencil."],
      ["What this?", "What's this?"]
    ],
    model: "What's this? It's a desk. What's this? It's a blue crayon. Look! Five pencils and six notebooks!",
    build: ["What's this?", "It's a notebook.", "It's a red crayon."],
    read_q: [
      { q: "What colour is the crayon?", ans: "blue", opts: ["blue", "red", "black"] },
      { q: "How many pencils are there?", ans: "5", opts: ["5", "6", "3"] },
      { q: "How many notebooks are there?", ans: "6", opts: ["6", "5", "4"] }
    ],
    listen_q: [
      ["What's this?", "It's a notebook.", ["I'm Tim.", "Goodbye!"]],
      ["Which word starts with f?", "fish", ["egg", "elephant"]],
      ["Count: four, five, ___", "six", ["two", "desk"]]
    ],
    dialogue: [
      "In my school bag",
      [["A", "What's this?"], ["B", "It's a pencil."], ["A", "What's this?"], ["B", "It's a blue crayon."], ["A", "And this?"], ["B", "It's a notebook!"]]
    ],
    speakA: "Hold up 3 school things and ask: \"What's this? It's a pencil / crayon / notebook.\"",
    speakB: "Point to things on your desk and say \"It's a…\" with a colour (e.g. \"It's a blue crayon\").",
    write: "Trace Ee, Ff and numbers 5 and 6 on your tablet.",
    write_checks: ["Trace capital E and small e", "Trace capital F and small f", "Trace numbers 5 and 6"],
    goal: "Names 5 classroom objects, asks 'What's this?', and recognises Ee, Ff and 5–6."
  },

  "ffs-3": {
    id: "ffs-3", book: "ffs", num: 3, label: "Unit 3",
    title: "Is it a plane?",
    topic: "Toys",
    gram: "Is it a plane? Yes, it is. / No, it isn't.",
    wbA: "WB pp. 22–24", wbB: "WB pp. 25–27",
    img: "img/units/ffs-3.jpg", cols: 3, rows: 2,
    rule: "Ask 'Is it a + toy?' Answer 'Yes, it is.' or 'No, it isn't.'",
    trap: "Saying 'Yes, is' or 'No, not' instead of 'Yes, it is / No, it isn't'.",
    trick: "Always keep IT in the answer: Yes, IT is! No, IT isn't!",
    words: [
      ["plane", "✈️"], ["puppet", "🧸"], ["robot", "🤖"],
      ["balloon", "🎈"], ["teddy", "🐻"]
    ],
    letters: ["g", "h", "i"],
    numbers: ["7", "8"],
    trace: ["g", "h", "i", "7", "8"],
    sound: ["Gg, Hh and Ii · Numbers 7–8", "Tap each letter to hear its sound, then tap the words.", "girl, guitar / hat, horse / insect, ill"],
    wbA_ex: [
      { q: "Is it a plane? ✈️", say: "Is it a plane?", ans: "Yes, it is.", opts: ["Yes, it is.", "No, it isn't."] },
      { q: "Is it a robot? 🎈", say: "Is it a robot?", ans: "No, it isn't.", opts: ["Yes, it is.", "No, it isn't."] },
      { q: "What toy is this? 🤖", say: "robot", ans: "It's a robot.", opts: ["It's a robot.", "It's a teddy.", "It's a plane."] },
      { q: "What toy is this? 🐻", say: "teddy", ans: "It's a teddy.", opts: ["It's a teddy.", "It's a balloon.", "It's a puppet."] },
      { q: "Odd one out! Which is NOT a toy?", say: "plane, robot, horse, teddy", ans: "horse", opts: ["plane", "robot", "horse", "teddy"] }
    ],
    phon_ex: [
      { q: "Which letter starts the word 'girl'?", say: "girl", ans: "Gg", opts: ["Gg", "Hh", "Ii"] },
      { q: "Which letter starts the word 'hat'?", say: "hat", ans: "Hh", opts: ["Gg", "Hh", "Ii"] },
      { q: "Which letter starts the word 'insect'?", say: "insect", ans: "Ii", opts: ["Gg", "Hh", "Ii"] },
      { q: "Which letter starts the word 'horse'?", say: "horse", ans: "Hh", opts: ["Gg", "Hh", "Ii"] },
      { q: "Count the balloons: 🎈 🎈 🎈 🎈 🎈 🎈 🎈", say: "seven", ans: "7", opts: ["6", "7", "8"] },
      { q: "Count the planes: ✈️ ✈️ ✈️ ✈️ ✈️ ✈️ ✈️ ✈️", say: "eight", ans: "8", opts: ["6", "7", "8"] }
    ],
    gap: [
      ["___ it a plane?", "Is", ["Is", "It's", "I'm"]],
      ["Yes, it ___.", "is", ["is", "isn't", "am"]],
      ["No, it ___.", "isn't", ["isn't", "is", "are"]],
      ["It's a ___. 🎈", "balloon", ["balloon", "robot", "teddy"]]
    ],
    fix: [
      ["Yes, is.", "Yes, it is."],
      ["No, it not.", "No, it isn't."]
    ],
    model: "Is it a plane? No, it isn't. Is it a robot? Yes, it is! Look! Seven balloons and eight teddies!",
    build: ["Is it a plane?", "Yes, it is.", "No, it isn't."],
    read_q: [
      { q: "Is the toy a plane?", ans: "No, it isn't.", opts: ["No, it isn't.", "Yes, it is."] },
      { q: "Is the toy a robot?", ans: "Yes, it is.", opts: ["Yes, it is.", "No, it isn't."] },
      { q: "How many balloons are there?", ans: "7", opts: ["7", "8", "5"] }
    ],
    listen_q: [
      ["Is it a plane?", "Yes, it is.", ["I'm Billy.", "It's red."]],
      ["Which word starts with g?", "guitar", ["hat", "insect"]],
      ["Count: six, seven, ___", "eight", ["four", "robot"]]
    ],
    dialogue: [
      "Guess my toy",
      [["A", "Is it a plane?"], ["B", "No, it isn't."], ["A", "Is it a teddy?"], ["B", "No, it isn't."], ["A", "Is it a robot?"], ["B", "Yes, it is!"]]
    ],
    speakA: "Hide a toy picture and play: \"Is it a robot?\" \"Yes, it is!\" / \"No, it isn't.\"",
    speakB: "Name all 5 toys, count from 1 to 8, and say one word for g, h, and i.",
    write: "Trace Gg, Hh, Ii and numbers 7 and 8 on your tablet.",
    write_checks: ["Trace Gg, Hh and Ii", "Trace numbers 7 and 8", "Say each letter sound aloud"],
    goal: "Names 5 toys, answers 'Is it a…?' with 'Yes, it is / No, it isn't', and recognises Gg, Hh, Ii and 7–8."
  },

  /* ==================== FAMILY AND FRIENDS 3 ==================== */
  "ff3-0": {
    id: "ff3-0", book: "ff3", num: 0, label: "Starter",
    title: "My family",
    topic: "Family, months & numbers 10–100",
    gram: "I'm… / I've got… / The red car is bigger than the blue car.",
    wbA: "WB pp. 4–5", wbB: "WB pp. 6–7",
    img: "img/units/ff3-0.jpg", cols: 4, rows: 2,
    rule: "Use 'I'm + age' (not 'I have'), 'I've got' for family/things, and '-er + than' to compare two things.",
    trap: "\"I have eight years\" or \"more big than\".",
    trick: "Age uses AM/IS/ARE (I'm eight). Short adjectives take -er (bigger than).",
    words: [
      ["mum", "👩"], ["dad", "👨"], ["brother", "👦"], ["sister", "👧"],
      ["grandma", "👵"], ["grandpa", "👴"], ["aunt", "👩"], ["uncle", "👨"]
    ],
    stretch: ["January", "February", "March", "April", "September", "December"],
    sound: ["Numbers 10–100 & Months", "Tap each word and say it clearly. Watch the stress in thirty, forty, fifty.", "twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety, one hundred"],
    wbA_ex: [
      { q: "My mum's sister is my ___.", say: "My mum's sister is my aunt.", ans: "aunt", opts: ["aunt", "uncle", "grandma"] },
      { q: "My dad's brother is my ___.", say: "My dad's brother is my uncle.", ans: "uncle", opts: ["uncle", "brother", "grandpa"] },
      { q: "How old ___ you? — I'm eight.", say: "How old are you?", ans: "are", opts: ["am", "is", "are"] },
      { q: "I ___ got a sister and a brother.", say: "I've got a sister and a brother.", ans: "'ve", opts: ["'ve", "'s", "am"] },
      { q: "The red car is ___ than the blue car.", say: "The red car is bigger than the blue car.", ans: "bigger", opts: ["big", "bigger", "more big"] }
    ],
    phon_ex: [
      { q: "Which month comes after January?", say: "January", ans: "February", opts: ["February", "March", "December"] },
      { q: "Which month comes after March?", say: "March", ans: "April", opts: ["February", "April", "June"] },
      { q: "Which number is 40?", say: "forty", ans: "forty", opts: ["fourteen", "forty", "fifty"] },
      { q: "Which number is 80?", say: "eighty", ans: "eighty", opts: ["eighteen", "eighty", "ninety"] },
      { q: "Which month is the last month of the year?", say: "December", ans: "December", opts: ["September", "November", "December"] }
    ],
    gap: [
      ["How old ___ you?", "are", ["am", "is", "are"]],
      ["I ___ got a sister and a brother.", "'ve", ["'ve", "'s", "am"]],
      ["When ___ your birthday?", "is", ["am", "is", "are"]],
      ["The red car is ___ than the blue car.", "bigger", ["big", "bigger", "more big"]],
      ["My birthday is ___ March.", "in", ["in", "on", "at"]]
    ],
    fix: [
      ["I have nine years old.", "I am nine years old."],
      ["She have got two brothers.", "She has got two brothers."],
      ["The blue bike is more fast than the red bike.", "The blue bike is faster than the red bike."],
      ["When your birthday?", "When is your birthday?"],
      ["My mum she is kind.", "My mum is kind."]
    ],
    model: "Hello! My name is Leo. I'm eight years old and my birthday is in May. I've got a mum, a dad and one sister. My dad is taller than my mum.",
    build: [
      "I'm eight years old.",
      "When is your birthday?",
      "I've got a sister.",
      "The red car is bigger than the blue car."
    ],
    read_q: [
      { q: "How old is Leo?", ans: "eight", opts: ["seven", "eight", "nine"] },
      { q: "When is Leo's birthday?", ans: "in May", opts: ["in March", "in May", "in April"] },
      { q: "Who is taller?", ans: "Leo's dad", opts: ["Leo's dad", "Leo's mum", "Leo's sister"] },
      { q: "How many sisters has Leo got?", ans: "one", opts: ["one", "two", "three"] }
    ],
    write_ex: [
      { q: "Pick the right sentence:", ans: "I'm nine years old.", opts: ["I'm nine years old.", "I have nine years old.", "im nine years old."] },
      { q: "Pick the right month spelling:", ans: "February", opts: ["Febuary", "February", "february"] },
      { q: "Pick the right comparison:", ans: "My brother is older than me.", opts: ["My brother is more old than me.", "My brother is older than me.", "My brother older than me."] }
    ],
    listen_q: [
      ["How old are you?", "I'm eight years old.", ["My birthday is in May.", "I've got a bike."]],
      ["When is your birthday?", "It's in March.", ["I'm nine.", "She's my aunt."]],
      ["Who is taller, your mum or your dad?", "My dad is taller than my mum.", ["I've got a sister.", "It's forty."]]
    ],
    dialogue: [
      "Talking about family",
      [["A", "Hello! How old are you?"], ["B", "I'm eight. When is your birthday?"], ["A", "It's in May. Have you got any brothers or sisters?"], ["B", "Yes! I've got one sister. She's younger than me."]]
    ],
    speakA: {
      core: "Introduce yourself and 3 people in your family: name, age, and birthday month.",
      challenge: "Introduce your family, give everyone's birthday month, and make 2 comparisons (taller, older, faster)."
    },
    speakB: {
      core: "Count in tens from 10 to 100 and say all 12 months in order.",
      challenge: "Ask and answer 4 questions about family, ages, birthdays, and comparing two toys or cars."
    },
    write: {
      core: "Write 4 sentences about your family: names, ages, birthday month, and one comparison with -er than.",
      challenge: "Write 6 sentences about your family, everyone's birthday month, and 2 comparisons with -er than."
    },
    write_checks: ["Use I'm + age (not I have)", "Capital letters for months", "At least one -er than comparison"],
    goal: "Introduces family members, says ages, months and numbers 10–100, and compares two things."
  },

  "ff3-1": {
    id: "ff3-1", book: "ff3", num: 1, label: "Unit 1",
    title: "They're from Australia!",
    topic: "Countries & seasons",
    gram: "Present simple: be (Where are you from? I'm from Egypt.)",
    wbA: "WB pp. 8–10 (+ p. 124)", wbB: "WB pp. 11–13",
    img: "img/units/ff3-1.jpg", cols: 4, rows: 2,
    rule: "Use am, is, are + from + country. Names of people and countries always start with a capital letter.",
    trap: "\"He from Egypt.\" (missing is) or \"I from Brazil.\"",
    trick: "No am/is/are, no sentence: He IS from Egypt. They ARE from Australia.",
    words: [
      ["Egypt", "🇪🇬"], ["the UK", "🇬🇧"], ["Russia", "🇷🇺"], ["Spain", "🇪🇸"],
      ["Thailand", "🇹🇭"], ["Australia", "🇦🇺"], ["the USA", "🇺🇸"], ["Brazil", "🇧🇷"]
    ],
    stretch: ["spring", "summer", "autumn", "winter", "garden", "season"],
    sound: ["Blends: cr, dr, sp, sn, pl", "Say both start sounds together smoothly without adding an 'i' before sp or sn.", "crayon, draw, drink, spoon, snake, play"],
    wbA_ex: [
      { q: "Where ___ you from?", say: "Where are you from?", ans: "are", opts: ["am", "is", "are"] },
      { q: "I ___ from Egypt.", say: "I am from Egypt.", ans: "am", opts: ["am", "is", "are"] },
      { q: "Where ___ she from? — She's from Spain.", say: "Where is she from?", ans: "is", opts: ["am", "is", "are"] },
      { q: "They ___ from Australia.", say: "They are from Australia.", ans: "are", opts: ["am", "is", "are"] },
      { q: "Which season is usually hot and sunny?", say: "summer", ans: "summer", opts: ["summer", "winter", "autumn"] }
    ],
    phon_ex: [
      { q: "Pick the starting blend: ___ayon 🖍️", say: "crayon", ans: "cr", opts: ["cr", "dr", "pl"] },
      { q: "Pick the starting blend: ___ink 🥤", say: "drink", ans: "dr", opts: ["cr", "dr", "sp"] },
      { q: "Pick the starting blend: ___oon 🥄", say: "spoon", ans: "sp", opts: ["sp", "sn", "pl"] },
      { q: "Pick the starting blend: ___ake 🐍", say: "snake", ans: "sn", opts: ["sp", "sn", "dr"] },
      { q: "Pick the starting blend: ___ay ⚽", say: "play", ans: "pl", opts: ["cr", "pl", "sn"] }
    ],
    gap: [
      ["Where ___ you from?", "are", ["am", "is", "are"]],
      ["I ___ from Egypt.", "am", ["am", "is", "are"]],
      ["Where ___ she from?", "is", ["am", "is", "are"]],
      ["They ___ from Australia.", "are", ["am", "is", "are"]],
      ["He ___ from the UK.", "is", ["am", "is", "are"]]
    ],
    fix: [
      ["He from Brazil.", "He is from Brazil."],
      ["Where you are from?", "Where are you from?"],
      ["She am from Spain.", "She is from Spain."],
      ["They is from Thailand.", "They are from Thailand."],
      ["my friend is from australia.", "My friend is from Australia."]
    ],
    model: "Hello! My name is Sam. I'm eight years old and my birthday is in October. I'm from the UK. My favourite season is autumn because the leaves are orange and red.",
    build: [
      "Where are you from?",
      "I'm from Egypt.",
      "They are from Australia.",
      "My favourite season is autumn."
    ],
    read_q: [
      { q: "Where is Sam from?", ans: "the UK", opts: ["the UK", "the USA", "Australia"] },
      { q: "When is Sam's birthday?", ans: "in October", opts: ["in May", "in October", "in August"] },
      { q: "What is Sam's favourite season?", ans: "autumn", opts: ["spring", "summer", "autumn"] },
      { q: "Why does Sam like autumn?", ans: "The leaves are orange and red.", opts: ["It is hot.", "The leaves are orange and red.", "It snows."] }
    ],
    write_ex: [
      { q: "Which sentence uses capital letters correctly?", ans: "My friend Leo is from Spain.", opts: ["my friend leo is from spain.", "My friend Leo is from Spain.", "My friend leo is from Spain."] },
      { q: "Which country name is written correctly?", ans: "the UK", opts: ["the uk", "The uk", "the UK"] },
      { q: "Fix the start and country: 'i am from brazil.'", ans: "I am from Brazil.", opts: ["i am from Brazil.", "I am from brazil.", "I am from Brazil."] }
    ],
    listen_q: [
      ["Where are you from?", "I'm from Egypt.", ["I'm eight.", "It's autumn."]],
      ["Where is she from?", "She's from Thailand.", ["They're from Spain.", "I like summer."]],
      ["What is your favourite season?", "My favourite season is spring.", ["I'm from Brazil.", "He is nine."]]
    ],
    dialogue: [
      "Meeting a penfriend",
      [["A", "Hello! Where are you from?"], ["B", "I'm from Australia. Where are you from?"], ["A", "I'm from the UK. What's your favourite season?"], ["B", "I like summer because it's warm and sunny!"]]
    ],
    speakA: {
      core: "Point to 4 countries and ask and answer: \"Where are you from? I'm from…\" / \"Where is he from? He's from…\"",
      challenge: "Ask and answer about 4 characters: where they are from, how old they are, and their favourite season."
    },
    speakB: {
      core: "Say 4 sentences about yourself: your name, age, birthday month, country, and favourite season.",
      challenge: "Give a 1-minute talk introducing yourself and two penfriends from different countries and seasons."
    },
    write: {
      core: "Write 4 sentences about yourself: name, age, country, and favourite season. Check capital letters!",
      challenge: "Write 6 sentences about yourself and a penfriend: age, birthday month, country, favourite season, and why."
    },
    write_checks: ["Capital letter at the start of every sentence", "Capital letters for names and countries", "Use am / is / are + from"],
    goal: "Asks and answers where people are from using am/is/are, blends cr/dr/sp/sn/pl, and capitalises names and countries."
  },

  "ff3-2": {
    id: "ff3-2", book: "ff3", num: 2, label: "Unit 2",
    title: "My weekend",
    topic: "Hobbies & free time",
    gram: "like + verb + -ing (I like reading. Does he like playing chess?)",
    wbA: "WB pp. 14–16 (+ p. 125)", wbB: "WB pp. 17–19",
    img: "img/units/ff3-2.jpg", cols: 4, rows: 2,
    rule: "Use like + verb-ing. With he/she, add -s (likes) or use doesn't like / Does he like…?",
    trap: "\"I like play chess\" (missing -ing) or \"He like swimming\" (missing -s).",
    trick: "After LIKE, put -ING on the action. He/She LOVES the letter S: likes / doesn't / Does.",
    words: [
      ["read comics", "📖"], ["skateboard", "🛹"], ["do gymnastics", "🤸"], ["play chess", "♟️"],
      ["fish", "🎣"], ["play basketball", "🏀"], ["take photos", "📷"], ["play volleyball", "🏐"]
    ],
    stretch: ["play the guitar", "shop", "cook", "play the piano", "visit family", "email"],
    sound: ["Magic e (a_e, i_e, o_e, u_e)", "The silent e at the end makes the vowel say its name.", "face, space / kite, bike / rope, stone / June, cube"],
    wbA_ex: [
      { q: "I like ___ comics.", say: "I like reading comics.", ans: "reading", opts: ["read", "reading", "reads"] },
      { q: "She doesn't ___ fishing.", say: "She doesn't like fishing.", ans: "like", opts: ["like", "likes", "liking"] },
      { q: "___ he like playing chess?", say: "Does he like playing chess?", ans: "Does", opts: ["Do", "Does", "Is"] },
      { q: "We like ___ photos.", say: "We like taking photos.", ans: "taking", opts: ["take", "taking", "takeing"] },
      { q: "Does she like skateboarding? — Yes, she ___.", say: "Yes, she does.", ans: "does", opts: ["do", "does", "is"] }
    ],
    phon_ex: [
      { q: "Which word has a magic e (long a)?", say: "space", ans: "space", opts: ["space", "cat", "map"] },
      { q: "Which word has a magic e (long i)?", say: "kite", ans: "kite", opts: ["kit", "kite", "fish"] },
      { q: "Which word has a magic e (long o)?", say: "stone", ans: "stone", opts: ["stop", "stone", "dog"] },
      { q: "Which word has a magic e (long u)?", say: "cube", ans: "cube", opts: ["cub", "cube", "cup"] },
      { q: "Add magic e to 'bik' → ___ 🚲", say: "bike", ans: "bike", opts: ["bike", "bick", "bek"] }
    ],
    gap: [
      ["I like ___ comics.", "reading", ["read", "reading", "reads"]],
      ["She doesn't ___ fishing.", "like", ["like", "likes", "liking"]],
      ["___ he like playing chess?", "Does", ["Do", "Does", "Is"]],
      ["We like ___ photos.", "taking", ["take", "taking", "takeing"]],
      ["He ___ playing basketball.", "likes", ["like", "likes", "liking"]]
    ],
    fix: [
      ["I like play volleyball.", "I like playing volleyball."],
      ["He like skateboarding.", "He likes skateboarding."],
      ["Do she like reading comics?", "Does she like reading comics?"],
      ["She doesn't likes fishing.", "She doesn't like fishing."],
      ["They likes taking photos.", "They like taking photos."]
    ],
    model: "Dear Penfriend, My name is Maya and I'm nine. At the weekend, I like playing basketball and taking photos. I don't like fishing. My brother likes reading comics and playing chess. What do you like doing?",
    build: [
      "I like reading comics.",
      "I don't like fishing.",
      "Does he like playing chess?",
      "She likes taking photos."
    ],
    read_q: [
      { q: "What does Maya like doing at the weekend?", ans: "playing basketball and taking photos", opts: ["fishing and chess", "playing basketball and taking photos", "skateboarding"] },
      { q: "What does Maya NOT like doing?", ans: "fishing", opts: ["fishing", "taking photos", "playing basketball"] },
      { q: "What does Maya's brother like doing?", ans: "reading comics and playing chess", opts: ["playing volleyball", "reading comics and playing chess", "doing gymnastics"] },
      { q: "How old is Maya?", ans: "nine", opts: ["eight", "nine", "ten"] }
    ],
    write_ex: [
      { q: "What is the short form of 'I do not like fishing'?", ans: "I don't like fishing.", opts: ["I dont like fishing.", "I don't like fishing.", "I not like fishing."] },
      { q: "What is the short form of 'He does not like chess'?", ans: "He doesn't like chess.", opts: ["He doesn't like chess.", "He don't like chess.", "He does'nt like chess."] },
      { q: "Drop the 'e' before -ing: take → ___", ans: "taking", opts: ["takeing", "taking", "takking"] }
    ],
    listen_q: [
      ["What do you like doing at the weekend?", "I like playing basketball.", ["I'm from Spain.", "It's a plane."]],
      ["Does he like playing chess?", "Yes, he does.", ["Yes, I am.", "No, it isn't."]],
      ["Do you like fishing?", "No, I don't.", ["No, she doesn't.", "Yes, he is."]]
    ],
    dialogue: [
      "Weekend hobbies",
      [["A", "What do you like doing at the weekend?"], ["B", "I like skateboarding and taking photos."], ["A", "Do you like playing chess?"], ["B", "No, I don't. My brother likes playing chess!"]]
    ],
    speakA: {
      core: "Say 2 things you like doing and 2 things you don't like doing at the weekend.",
      challenge: "Ask a partner 3 'Do you like…?' questions, then report back using 'He/She likes…' and 'doesn't like…'."
    },
    speakB: {
      core: "Talk about your weekend hobbies in 4 sentences (use like + -ing and don't like + -ing).",
      challenge: "Give a 1-minute talk comparing what you and a family member like doing at the weekend."
    },
    write: {
      core: "Write a short email (4–5 sentences) about your hobbies. Use like + -ing and short forms (I'm, I don't).",
      challenge: "Write an email to a penfriend (6–7 sentences) about your hobbies, your family's hobbies, and 2 questions."
    },
    write_checks: ["Use like + verb-ing (reading, playing, taking)", "Use short forms correctly (I'm, don't, doesn't)", "End with a question for your penfriend"],
    goal: "Talks and writes about hobbies with like + -ing, asks Do/Does questions, and reads magic-e words."
  },

  "ff3-3": {
    id: "ff3-3", book: "ff3", num: 3, label: "Unit 3",
    title: "My things",
    topic: "Technology & collections",
    gram: "your / our / their · Can I / you…? (Yes, you can. / No, you can't.)",
    wbA: "WB pp. 20–22 (+ p. 126)", wbB: "WB pp. 23–25",
    img: "img/units/ff3-3.jpg", cols: 4, rows: 2,
    rule: "Use your, our, their before a noun (our camera, their CD player). Use Can I…? to ask permission and Can you…? to make a request.",
    trap: "\"Can I to use your computer?\" or mixing up our / their.",
    trick: "After CAN, use the plain verb (no 'to'): Can I use…? Can you turn on…?",
    words: [
      ["computer", "💻"], ["TV", "📺"], ["DVD player", "📀"], ["CD player", "💿"],
      ["MP3 player", "🎧"], ["camera", "📷"], ["turn on", "🟢"], ["turn off", "🔴"]
    ],
    stretch: ["stickers", "posters", "comics", "postcards", "badges", "shells"],
    sound: ["Words with ar", "Stretch the long 'ar' sound smoothly (in British English the r is silent).", "car, park, shark, star, scarf"],
    wbA_ex: [
      { q: "That is ___ CD player. (they)", say: "That is their CD player.", ans: "their", opts: ["our", "their", "your"] },
      { q: "___ I use your computer, please?", say: "Can I use your computer, please?", ans: "Can", opts: ["Can", "Am", "Do"] },
      { q: "Can you ___ on the TV, please?", say: "Can you turn on the TV, please?", ans: "turn", opts: ["turn", "turns", "turning"] },
      { q: "We love ___ new camera.", say: "We love our new camera.", ans: "our", opts: ["our", "their", "his"] },
      { q: "Can I borrow your MP3 player? — Yes, you ___.", say: "Yes, you can.", ans: "can", opts: ["can", "can't", "do"] }
    ],
    phon_ex: [
      { q: "Complete the 'ar' word: c___ 🚗", say: "car", ans: "ar", opts: ["ar", "or", "er"] },
      { q: "Which word has the 'ar' sound?", say: "shark", ans: "shark", opts: ["shark", "ship", "shop"] },
      { q: "Which word has the 'ar' sound?", say: "scarf", ans: "scarf", opts: ["scarf", "skirt", "skate"] },
      { q: "Pick the word you hear:", say: "park", ans: "park", opts: ["park", "pack", "pick"] },
      { q: "Pick the word you hear:", say: "star", ans: "star", opts: ["star", "stay", "step"] }
    ],
    gap: [
      ["That is ___ CD player. (they)", "their", ["our", "their", "your"]],
      ["___ I use your computer, please?", "Can", ["Can", "Am", "Do"]],
      ["Can you ___ on the TV, please?", "turn", ["turn", "turns", "turning"]],
      ["We love ___ new camera.", "our", ["our", "their", "his"]],
      ["Can I borrow your MP3 player? Yes, you ___.", "can", ["can", "can't", "do"]]
    ],
    fix: [
      ["Can I to use your camera?", "Can I use your camera?"],
      ["Can you turning off the TV?", "Can you turn off the TV?"],
      ["That is they computer.", "That is their computer."],
      ["We have got a dog. Their name is Max.", "We have got a dog. Our dog's name is Max."],
      ["Can I open the window.", "Can I open the window?"]
    ],
    model: "I've got a big sticker collection. I've got forty stickers! My favourites are stickers of stars, cars and sharks. I keep them in a blue album in my bedroom. My sister has got a shell collection.",
    build: [
      "Can I use your computer?",
      "Yes, you can.",
      "Can you turn off the TV?",
      "That is their CD player."
    ],
    read_q: [
      { q: "What does the writer collect?", ans: "stickers", opts: ["stickers", "posters", "badges"] },
      { q: "How many stickers has the writer got?", ans: "forty", opts: ["fourteen", "forty", "fifty"] },
      { q: "Where does the writer keep the stickers?", ans: "in a blue album", opts: ["in a red box", "in a blue album", "on the desk"] },
      { q: "What does the writer's sister collect?", ans: "shells", opts: ["comics", "shells", "postcards"] }
    ],
    write_ex: [
      { q: "Which sentence has the right punctuation?", ans: "Can I use your camera?", opts: ["Can I use your camera.", "Can I use your camera?", "Can I use your camera,"] },
      { q: "Pick the list with the right comma:", ans: "I collect stickers, badges and shells.", opts: ["I collect stickers, badges and shells.", "I collect stickers badges and shells.", "I collect, stickers, badges, and shells?"] },
      { q: "Which word ends a question?", ans: "?", opts: [".", ",", "?"] }
    ],
    listen_q: [
      ["Can I use your computer, please?", "Yes, you can.", ["Yes, I do.", "I'm from Egypt."]],
      ["Can you turn off the TV, please?", "Yes, of course!", ["No, it isn't.", "It's green."]],
      ["Whose CD player is that?", "That's their CD player.", ["I like reading.", "My birthday is in May."]]
    ],
    dialogue: [
      "Asking politely",
      [["A", "Can I use your camera, please?"], ["B", "Yes, you can. Here it is."], ["A", "Thank you! Can you turn on the CD player?"], ["B", "Sure! That's our favourite song."]]
    ],
    speakA: {
      core: "Make 3 polite requests with 'Can I…?' or 'Can you…?' and answer 'Yes, you can / No, you can't.'",
      challenge: "Act out a 4-line dialogue asking to use 2 things, turning one on/off, and using your, our, and their."
    },
    speakB: {
      core: "Talk about a collection you have (or would like) in 4 sentences: what it is, how many, and your favourite.",
      challenge: "Give a 1-minute talk about your collection and a friend's collection, using your/our/their and stretch words."
    },
    write: {
      core: "Write 4 sentences about a collection you have or would like. Check full stops (.), commas (,) and question marks (?).",
      challenge: "Write a 6-sentence paragraph about your collection, including a list with commas and a question for the reader."
    },
    write_checks: ["Use full stops (.) at the end of statements", "Use commas (,) in a list", "Use a question mark (?) for questions"],
    goal: "Uses your/our/their and Can I/you…? politely, reads 'ar' words, and writes about collections with accurate punctuation."
  }
};

/* Can-do milestones for the Progress tab (4 items per band, aligned to FF Starter & FF 3) */
window.CANDO = [
  ["FF Starter · Pre-A1", [
    "Greets people, says their name, and answers 'What's this?' / 'What colour is it?'",
    "Names classroom, colour, and toy words from picture cards",
    "Recognises and says the sounds for letters Aa–Ii and counts 1–8",
    "Traces letters and numbers neatly from left to right"
  ]],
  ["FF 3 · A1 Core (Units 0–3)", [
    "Introduces family, ages, countries, and seasons using am / is / are",
    "Talks about hobbies with like + -ing and asks Do / Does questions",
    "Uses your / our / their and asks politely with Can I / Can you…?",
    "Writes 4–5 connected sentences with capital letters, full stops, commas, and question marks"
  ]],
  ["FF 3 · A1+ Challenge", [
    "Reads short texts (emails, stories, projects) and finds specific details",
    "Spots and fixes common grammar mistakes (missing is/are, -s, -ing, 'can to')",
    "Speaks for 1 minute about hobbies, penfriends, or collections with follow-up questions",
    "Reads consonant blends (cr/dr/sp/sn/pl), magic e, and 'ar' words accurately"
  ]]
];
