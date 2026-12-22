(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`vowelQuestState_v2`;function t(){return{lifetimeStars:0,spendableStars:0,bestStreak:0,unlockedStep:1,completedSteps:[],filledCells:[],unlockedVowelIdx:0,completedVowels:[],vowelStageUnlocked:{A:1,E:1,I:1,O:1,U:1},unlockedPatternIdx:{A:0,E:0,I:0,O:0,U:0},completedLongPatterns:[],filledPatternWords:[],vowelAchievements:[],completedExtracts:[],highlightStage:1,autoFade:!0,letterSpaceVal:0,textSize:`normal`,readSentences:{},stickers:[],unlockedAccessories:[],equipped:{hat:null,eyewear:null,neckwear:null}}}var n=o(),r={grade:1,vowelFilter:`ALL`,showWords:!0,unlockAll:!1,sfx:!0,speechRate:.65},i=`home`,a={step:2,mode:null,questions:[],index:0,streak:0,roundStars:0,streakBonuses:0,locked:!1,magicStep:1,trainCars:[],trainCargoMap:{}};function o(){try{let n=localStorage.getItem(e);if(!n)return t();let r=JSON.parse(n),i=t();return{...i,...r,equipped:{...i.equipped,...r.equipped||{}},vowelStageUnlocked:{...i.vowelStageUnlocked,...r.vowelStageUnlocked||{}},unlockedPatternIdx:{...i.unlockedPatternIdx,...r.unlockedPatternIdx||{}},completedLongPatterns:Array.isArray(r.completedLongPatterns)?r.completedLongPatterns:[],filledPatternWords:Array.isArray(r.filledPatternWords)?r.filledPatternWords:[],vowelAchievements:Array.isArray(r.vowelAchievements)?r.vowelAchievements:[],completedExtracts:Array.isArray(r.completedExtracts)?r.completedExtracts:[],highlightStage:[1,2,3].includes(r.highlightStage)?r.highlightStage:1,autoFade:r.autoFade!==void 0?!!r.autoFade:!0,letterSpaceVal:typeof r.letterSpaceVal===`number`?Math.max(0,Math.min(100,r.letterSpaceVal)):r.letterSpaced?55:0,textSize:[`normal`,`large`,`xl`].includes(r.textSize)?r.textSize:`normal`,readSentences:{...r.readSentences||{}}}}catch{return t()}}function s(){try{localStorage.setItem(e,JSON.stringify(n))}catch{}c.forEach(e=>e())}var c=[];function l(e){c.push(e)}function u(){n=t()}function d(e){a=e}function f(e){i=e}var p=null;function ee(){if(!p){let e=window.AudioContext||window.webkitAudioContext;e&&(p=new e)}return p&&p.state===`suspended`&&p.resume().catch(()=>{}),p}function m(e,t,n=`sine`,i=.14,a=0){if(!r.sfx)return;let o=ee();if(!o)return;let s=o.currentTime+a,c=o.createOscillator(),l=o.createGain();c.type=n,c.frequency.setValueAtTime(e,s),l.gain.setValueAtTime(.001,s),l.gain.exponentialRampToValueAtTime(i,s+.02),l.gain.exponentialRampToValueAtTime(.001,s+t),c.connect(l),l.connect(o.destination),c.start(s),c.stop(s+t+.02)}function h(){m(540,.06,`triangle`,.1)}function g(){m(523.25,.16,`sine`,.14,0),m(659.25,.16,`sine`,.14,.08),m(783.99,.22,`sine`,.15,.16),m(1046.5,.32,`triangle`,.14,.24)}function te(){[392,440,493.88,523.25,587.33,659.25,783.99,1046.5].forEach((e,t)=>m(e,.2,`triangle`,.12,t*.055))}function _(){if(!r.sfx)return;let e=ee();if(!e)return;let t=e.currentTime,n=e.createOscillator(),i=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(280,t),n.frequency.exponentialRampToValueAtTime(160,t+.22),i.gain.setValueAtTime(.14,t),i.gain.exponentialRampToValueAtTime(.001,t+.25),n.connect(i),i.connect(e.destination),n.start(t),n.stop(t+.27)}function ne(){m(587.33,.15,`triangle`,.14,0),m(739.99,.22,`triangle`,.14,.13)}function re(){[[523.25,.14,0],[659.25,.14,.13],[783.99,.14,.26],[1046.5,.4,.39],[783.99,.14,.58],[1046.5,.48,.72]].forEach(([e,t,n])=>m(e,t,`triangle`,.15,n))}var ie={A:`#ff5e5b`,E:`#00b894`,I:`#0984e3`,O:`#fd9644`,U:`#9b59b6`},ae=[{step:1,key:`matrix`,name:`Blending Table Lab`,icon:`🧩`,bg:`linear-gradient(135deg,#38bdf8,#0284c7)`,desc:`Learn each vowel step-by-step: Short, Long, Sentences & Story!`},{step:2,key:`listen`,name:`Sound Island`,icon:`🏝️`,bg:`linear-gradient(135deg,#34d399,#059669)`,desc:`Listen & Pick the matching long-vowel picture.`},{step:3,key:`magic`,name:`Magic "e" Castle`,icon:`🏰`,bg:`linear-gradient(135deg,#c084fc,#7c3aed)`,desc:`Wave the wand to transform short words!`},{step:4,key:`train`,name:`Vowel Train Sort`,icon:`🚂`,bg:`linear-gradient(135deg,#fb923c,#ea580c)`,desc:`Sort cargo crates into Long Vowel train cars.`},{step:5,key:`clap`,name:`Clap or Stretch!`,icon:`👏`,bg:`linear-gradient(135deg,#fb7185,#e11d48)`,desc:`Boss Ear Training: Short (Clap) vs Long (Stretch)!`}],oe={B:`buh`,C:`kuh`,D:`duh`,F:`fuh`,G:`guh`,H:`huh`,J:`juh`,K:`kuh`,L:`luh`,M:`muh`,N:`nuh`,P:`puh`,Q:`kwa`,R:`ruh`,S:`suh`,T:`tuh`,V:`vuh`,W:`wuh`,X:`eks`,Y:`yuh`,Z:`zuh`},se={a:`short a, as in apple`,ai:`long a, ay, as in rain`,e:`short e, eh, as in bed`,ee:`long e, ee, as in bee`,i:`short i, ih, as in pig`,i_e:`long i, eye, as in kite`,o:`short o, ah, as in dog`,oa:`long o, oh, as in boat`,u:`short u, uh, as in sun`,oo:`long ooh, as in moon`},ce={ai:{B:`bay`,D:`day`,G:`gay`,H:`hay`,L:`lay`,M:`may`,N:`nay`,P:`pay`,R:`ray`,S:`say`,T:`tay`},ee:{B:`bee`,D:`dee`,F:`fee`,G:`ghee`,H:`hee`,K:`key`,L:`lee`,M:`me`,N:`knee`,P:`pea`,R:`ree`,S:`see`,T:`tea`},i_e:{B:`bye`,D:`dye`,F:`fie`,H:`high`,K:`kye`,L:`lie`,M:`my`,N:`nigh`,P:`pie`,R:`rye`,S:`sigh`,T:`tie`},oa:{B:`beau`,C:`koh`,F:`foe`,G:`go`,L:`low`,M:`mow`,P:`poe`,R:`row`,S:`so`,T:`toe`},oo:{B:`boo`,C:`coo`,D:`do`,F:`foo`,G:`goo`,H:`who`,L:`loo`,M:`moo`,N:`noo`,P:`pooh`,R:`rue`,S:`sue`,T:`too`},e:{B:`beh`,D:`deh`,F:`feh`,G:`geh`,H:`heh`,K:`keh`,L:`leh`,M:`meh`,N:`neh`,P:`peh`,R:`reh`,S:`seh`,T:`teh`},i:{B:`bih`,D:`dih`,F:`fih`,G:`gih`,H:`hih`,K:`kih`,L:`lih`,M:`mih`,N:`nih`,P:`pih`,R:`rih`,S:`sih`,T:`tih`},o:{B:`bah`,C:`kah`,D:`dah`,F:`fah`,G:`gah`,H:`hah`,L:`lah`,M:`mah`,N:`nah`,P:`pah`,R:`rah`,S:`sah`,T:`tah`},u:{B:`buh`,C:`kuh`,D:`duh`,F:`fuh`,G:`guh`,H:`huh`,L:`luh`,M:`muh`,N:`nuh`,P:`puh`,R:`ruh`,S:`suh`,T:`tuh`}},le=[{id:`a`,label:`a`,mark:`ă /æ/`,cue:`apple`,type:`short`,baseVowel:`A`,tip:`Short a says /ă/ as in apple (clap quick!).`},{id:`ai`,label:`ai`,mark:`ā /eɪ/`,cue:`"ay"`,type:`team`,baseVowel:`A`,tip:`ai says Long A ("ay") in the middle of a word!`},{id:`e`,label:`e`,mark:`ĕ /ɛ/`,cue:`"eh"`,type:`short`,baseVowel:`E`,tip:`Short e says /ĕ/ as in bed (clap quick!).`},{id:`ee`,label:`ee`,mark:`ē /iː/`,cue:`"ee"`,type:`team`,baseVowel:`E`,tip:`ee says Long E ("ee") like in bee and feet!`},{id:`i`,label:`i`,mark:`ĭ /ɪ/`,cue:`"ih"`,type:`short`,baseVowel:`I`,tip:`Short i says /ĭ/ as in pig (clap quick!).`},{id:`i_e`,label:`i_e`,mark:`ī /aɪ/`,cue:`"eye"`,type:`team`,baseVowel:`I`,tip:`Magic e makes i say its name ("eye") like bike and kite!`},{id:`o`,label:`o`,mark:`ŏ /ɑ/`,cue:`"ah"`,type:`short`,baseVowel:`O`,tip:`Short o says /ŏ/ as in dog (clap quick!).`},{id:`oa`,label:`oa`,mark:`ō /oʊ/`,cue:`"oh"`,type:`team`,baseVowel:`O`,tip:`oa says Long O ("oh") like in boat and soap!`},{id:`u`,label:`u`,mark:`ŭ /ʌ/`,cue:`"uh"`,type:`short`,baseVowel:`U`,tip:`Short u says /ŭ/ as in sun (clap quick!).`},{id:`oo`,label:`oo`,mark:`ū /uː/`,cue:`"oo"`,type:`team`,baseVowel:`U`,tip:`Long oo says /uː/ like moon and boot (not book!).`}],ue=[{c:`B`,grade:1,cells:{a:[`bat`,`🦇`],ai:[`bait`,`🪱`],e:[`bed`,`🛏️`],ee:[`bee`,`🐝`],i:[`big`,`🐘`],i_e:[`bike`,`🚲`],o:[`box`,`📦`],oa:[`boat`,`⛵`],u:[`bus`,`🚌`],oo:[`boot`,`🥾`]}},{c:`C`,grade:1,cells:{a:[`cat`,`🐱`],e:{info:`Soft c /s/`},i:{info:`Soft c /s/`},o:[`cot`,`🛏️`],oa:[`coat`,`🧥`],u:[`cup`,`🥤`],oo:[`cool`,`😎`]}},{c:`D`,grade:1,cells:{a:[`dad`,`👨`],ai:[`daisy`,`🌼`],e:[`desk`,`🪑`],ee:[`deep`,`🌊`],i:[`dig`,`⛏️`],i_e:[`dime`,`🪙`],o:[`dot`,`🔴`],u:[`duck`,`🦆`],oo:[`doodle`,`✏️`]}},{c:`F`,grade:1,cells:{a:[`fan`,`💨`],e:[`fence`,`🚧`],ee:[`feet`,`🦶`],i:[`fish`,`🐟`],i_e:[`five`,`5️⃣`],o:[`fox`,`🦊`],oa:[`foam`,`🫧`],u:[`fun`,`🎉`],oo:[`food`,`🍔`]}},{c:`G`,grade:1,cells:{a:[`gas`,`⛽`],ai:[`gain`,`📈`],e:[`get`,`🎁`],ee:[`geese`,`🪿`],i:[`gift`,`🎁`],o:[`got`,`✅`],oa:[`goat`,`🐐`],u:[`gum`,`🫧`],oo:[`goose`,`🪿`]}},{c:`H`,grade:1,cells:{a:[`hat`,`🎩`],ai:[`hail`,`🌨️`],e:[`hen`,`🐔`],ee:[`heel`,`👠`],i:[`hill`,`⛰️`],i_e:[`hive`,`🐝`],o:[`hot`,`🔥`],u:[`hug`,`🤗`],oo:[`hoop`,`🏀`]}},{c:`K`,grade:2,cells:{a:{info:`Use c: cat`},e:[`kettle`,`🫖`],ee:[`keep`,`🤲`],i:[`kid`,`🧒`],i_e:[`kite`,`🪁`],o:{info:`Use c: cot`},u:{info:`Use c: cup`}}},{c:`L`,grade:1,cells:{a:[`lamp`,`💡`],e:[`leg`,`🦵`],ee:[`leek`,`🥬`],i:[`lip`,`👄`],i_e:[`line`,`📏`],o:[`log`,`🪵`],oa:[`loaf`,`🍞`],u:[`lunch`,`🍱`],oo:[`loop`,`➰`]}},{c:`M`,grade:1,cells:{a:[`map`,`🗺️`],ai:[`mail`,`✉️`],e:[`men`,`👥`],ee:[`meet`,`🤝`],i:[`milk`,`🥛`],i_e:[`mice`,`🐭`],o:[`mop`,`🧹`],oa:[`moat`,`🏰`],u:[`mug`,`☕`],oo:[`moon`,`🌙`]}},{c:`N`,grade:1,cells:{a:[`nap`,`😴`],ai:[`nail`,`🔨`],e:[`net`,`🥅`],ee:[`needle`,`🪡`],i:[`nickel`,`🪙`],i_e:[`nine`,`9️⃣`],o:[`nod`,`🙂`],u:[`nut`,`🥜`],oo:[`noodle`,`🍜`]}},{c:`P`,grade:1,cells:{a:[`pan`,`🍳`],ai:[`paint`,`🎨`],e:[`pen`,`🖊️`],ee:[`peel`,`🍌`],i:[`pig`,`🐷`],i_e:[`pine`,`🌲`],o:[`pot`,`🍲`],u:[`pup`,`🐶`],oo:[`pool`,`🏊`]}},{c:`R`,grade:1,cells:{a:[`rat`,`🐀`],ai:[`rain`,`🌧️`],e:[`red`,`🔴`],ee:[`reef`,`🪸`],i:[`ring`,`💍`],i_e:[`ride`,`🎢`],o:[`rock`,`🪨`],oa:[`road`,`🛣️`],u:[`rug`,`🧶`],oo:[`roof`,`🏠`]}},{c:`S`,grade:1,cells:{a:[`sand`,`🏖️`],ai:[`sail`,`⛵`],e:[`seven`,`7️⃣`],ee:[`seed`,`🌱`],i:[`sit`,`🪑`],i_e:[`side`,`➡️`],o:[`sock`,`🧦`],oa:[`soap`,`🧼`],u:[`sun`,`☀️`],oo:[`soon`,`⏰`]}},{c:`T`,grade:1,cells:{a:[`tap`,`🚰`],ai:[`tail`,`🐕`],e:[`tent`,`⛺`],ee:[`teeth`,`🦷`],i:[`tin`,`🥫`],i_e:[`time`,`⏰`],o:[`top`,`🪀`],oa:[`toad`,`🐸`],u:[`tub`,`🛁`],oo:[`tool`,`🔧`]}}],v=[{vowel:`A`,name:`Vowel A`,shortCol:`a`,longCol:`ai`,shortLabel:`Short a`,longLabel:`Long a (3 forms)`,sentences:[{emoji:`🐱`,text:`A fat cat sat on a hat.`,shortWords:[`fat`,`cat`,`sat`,`hat`],longWords:[]},{emoji:`🌧️`,text:`Sam can sail in the rain.`,shortWords:[`Sam`,`can`],longWords:[`sail`,`rain`]},{emoji:`🎂`,text:`Dad made a cake on a tray to play.`,shortWords:[`Dad`],longWords:[`made`,`cake`,`tray`,`play`]}],story:{title:`Sam and the Cake`,emoji:`🐱🎂`,sentences:[`Sam has a fat cat with a hat.`,`One day, Sam and the cat sail in the rain.`,`Dad made a big cake on a tray to play!`],shortWords:[`Sam`,`has`,`fat`,`cat`,`hat`,`Dad`],longWords:[`day`,`sail`,`rain`,`made`,`cake`,`tray`,`play`]}},{vowel:`E`,name:`Vowel E`,shortCol:`e`,longCol:`ee`,shortLabel:`Short e`,longLabel:`Long e (4 forms)`,sentences:[{emoji:`🐔`,text:`The red hen sits by a fat cat and a hat.`,shortWords:[`red`,`hen`],longWords:[]},{emoji:`🐝`,text:`A green bee can see Pete eat a sweet leaf in the rain.`,shortWords:[],longWords:[`green`,`bee`,`see`,`Pete`,`eat`,`sweet`,`leaf`]},{emoji:`🐶`,text:`The happy puppy gets ten seeds and a cake on a tray.`,shortWords:[`gets`,`ten`],longWords:[`happy`,`puppy`,`seeds`]}],story:{title:`The Happy Bee`,emoji:`🐝🌿`,sentences:[`Ten red hens rest by a green tree in the rain.`,`Pete sees a happy bee eat a sweet leaf by the lake.`,`Then Sam plays with the puppy and feeds the hens!`],shortWords:[`Ten`,`red`,`hens`,`rest`,`Then`],longWords:[`green`,`tree`,`Pete`,`sees`,`happy`,`bee`,`eat`,`sweet`,`leaf`,`puppy`,`feeds`]}},{vowel:`I`,name:`Vowel I`,shortCol:`i`,longCol:`i_e`,shortLabel:`Short i`,longLabel:`Long i (4 forms)`,sentences:[{emoji:`🐷`,text:`The big pig sits with a red hen on a mat.`,shortWords:[`big`,`pig`,`sits`,`with`],longWords:[]},{emoji:`🪁`,text:`Five happy kids like to fly a kite in the bright sky.`,shortWords:[`kids`],longWords:[`Five`,`like`,`fly`,`kite`,`bright`,`sky`]},{emoji:`🥧`,text:`Mike rides his bike at night to eat pie on a tray.`,shortWords:[`his`],longWords:[`Mike`,`rides`,`bike`,`night`,`pie`]}],story:{title:`Mike's Bright Kite`,emoji:`🪁🚲`,sentences:[`Mike has a big kite, a bike, and a red cap.`,`He rides by a green tree with five happy kids.`,`At night, the kite flies high in the sky while they eat pie!`],shortWords:[`big`,`kids`],longWords:[`Mike`,`kite`,`bike`,`rides`,`five`,`night`,`flies`,`high`,`sky`,`while`,`pie`]}},{vowel:`O`,name:`Vowel O`,shortCol:`o`,longCol:`oa`,shortLabel:`Short o`,longLabel:`Long o (3 forms)`,sentences:[{emoji:`🦊`,text:`A hot fox hops on a log near a big pig and a cat.`,shortWords:[`hot`,`fox`,`hops`,`on`,`log`],longWords:[]},{emoji:`🐐`,text:`The goat puts on a warm coat and rides home on the road.`,shortWords:[`on`],longWords:[`goat`,`coat`,`home`,`road`]},{emoji:`⛵`,text:`A green toad rows a boat in the snow with five bees.`,shortWords:[],longWords:[`toad`,`rows`,`boat`,`snow`]}],story:{title:`The Goat's Boat`,emoji:`🐐⛵`,sentences:[`A dog and a goat sit on a rock by a green lake.`,`The goat puts on a coat and rows a boat home.`,`A toad in the snow sees five kids play by the road!`],shortWords:[`dog`,`on`,`rock`],longWords:[`goat`,`coat`,`rows`,`boat`,`home`,`toad`,`snow`,`road`]}},{vowel:`U`,name:`Vowel U`,shortCol:`u`,longCol:`oo`,shortLabel:`Short u`,longLabel:`Long u (3 forms)`,sentences:[{emoji:`🐶`,text:`A pup runs in the sun with a cat, a hen, and a fox.`,shortWords:[`pup`,`runs`,`sun`],longWords:[]},{emoji:`🌙`,text:`Soon the bright moon shines over a cool blue pool.`,shortWords:[],longWords:[`Soon`,`moon`,`cool`,`blue`,`pool`]},{emoji:`🧊`,text:`A cute mule puts blue glue on a tube and a cube by the boat.`,shortWords:[],longWords:[`cute`,`mule`,`blue`,`glue`,`tube`,`cube`]}],story:{title:`Pup Under the Moon`,emoji:`🐶🌙`,sentences:[`A little pup has fun running in the sun with a goat and a pig.`,`Soon the bright moon shines over a cool blue pool.`,`The pup jumps in a tub and eats food near a cute cube!`],shortWords:[`pup`,`fun`,`running`,`sun`,`jumps`,`tub`],longWords:[`Soon`,`moon`,`cool`,`blue`,`pool`,`food`,`cute`,`cube`]}}],de=[{l:`A`,emoji:`🍎`,word:`apple`,vowel:!0,sound:`ă / ā`,speak:`A, short a, apple`},{l:`B`,emoji:`⚽`,word:`ball`,vowel:!1,sound:`buh`,speak:`B, buh, ball`},{l:`C`,emoji:`🐱`,word:`cat`,vowel:!1,sound:`kuh`,speak:`C, kuh, cat`},{l:`D`,emoji:`🐶`,word:`dog`,vowel:!1,sound:`duh`,speak:`D, duh, dog`},{l:`E`,emoji:`🥚`,word:`egg`,vowel:!0,sound:`ĕ / ē`,speak:`E, short e, egg`},{l:`F`,emoji:`🐟`,word:`fish`,vowel:!1,sound:`fuh`,speak:`F, fuh, fish`},{l:`G`,emoji:`🐐`,word:`goat`,vowel:!1,sound:`guh`,speak:`G, guh, goat`},{l:`H`,emoji:`🎩`,word:`hat`,vowel:!1,sound:`huh`,speak:`H, huh, hat`},{l:`I`,emoji:`🦎`,word:`iguana`,vowel:!0,sound:`ĭ / ī`,speak:`I, short i, iguana`},{l:`J`,emoji:`🫙`,word:`jam`,vowel:!1,sound:`juh`,speak:`J, juh, jam`},{l:`K`,emoji:`🪁`,word:`kite`,vowel:!1,sound:`kuh`,speak:`K, kuh, kite`},{l:`L`,emoji:`🦁`,word:`lion`,vowel:!1,sound:`luh`,speak:`L, luh, lion`},{l:`M`,emoji:`🌙`,word:`moon`,vowel:!1,sound:`muh`,speak:`M, muh, moon`},{l:`N`,emoji:`🪺`,word:`nest`,vowel:!1,sound:`nuh`,speak:`N, nuh, nest`},{l:`O`,emoji:`🐙`,word:`octopus`,vowel:!0,sound:`ŏ / ō`,speak:`O, short o, octopus`},{l:`P`,emoji:`🐷`,word:`pig`,vowel:!1,sound:`puh`,speak:`P, puh, pig`},{l:`Q`,emoji:`👑`,word:`queen`,vowel:!1,sound:`kwa`,speak:`Q, kwa, queen`},{l:`R`,emoji:`🌧️`,word:`rain`,vowel:!1,sound:`ruh`,speak:`R, ruh, rain`},{l:`S`,emoji:`☀️`,word:`sun`,vowel:!1,sound:`suh`,speak:`S, suh, sun`},{l:`T`,emoji:`🌳`,word:`tree`,vowel:!1,sound:`tuh`,speak:`T, tuh, tree`},{l:`U`,emoji:`☂️`,word:`umbrella`,vowel:!0,sound:`ŭ / ū`,speak:`U, short u, umbrella`},{l:`V`,emoji:`🚐`,word:`van`,vowel:!1,sound:`vuh`,speak:`V, vuh, van`},{l:`W`,emoji:`🕸️`,word:`web`,vowel:!1,sound:`wuh`,speak:`W, wuh, web`},{l:`X`,emoji:`📦`,word:`box`,vowel:!1,sound:`eks`,speak:`X, eks, box`},{l:`Y`,emoji:`🪀`,word:`yo-yo`,vowel:!1,sound:`yuh`,speak:`Y, yuh, yo-yo`},{l:`Z`,emoji:`🦓`,word:`zebra`,vowel:!1,sound:`zuh`,speak:`Z, zuh, zebra`}],fe=[{vowel:`A`,label:`Short a — /ă/`,words:[{word:`cat`,emoji:`🐱`,hl:`a`},{word:`hat`,emoji:`🎩`,hl:`a`},{word:`map`,emoji:`🗺️`,hl:`a`}]},{vowel:`E`,label:`Short e — /ĕ/`,words:[{word:`bed`,emoji:`🛏️`,hl:`e`},{word:`hen`,emoji:`🐔`,hl:`e`},{word:`web`,emoji:`🕸️`,hl:`e`}]},{vowel:`I`,label:`Short i — /ĭ/`,words:[{word:`pig`,emoji:`🐷`,hl:`i`},{word:`fish`,emoji:`🐟`,hl:`i`},{word:`sit`,emoji:`🪑`,hl:`i`}]},{vowel:`O`,label:`Short o — /ŏ/`,words:[{word:`dog`,emoji:`🐶`,hl:`o`},{word:`box`,emoji:`📦`,hl:`o`},{word:`fox`,emoji:`🦊`,hl:`o`}]},{vowel:`U`,label:`Short u — /ŭ/`,words:[{word:`sun`,emoji:`☀️`,hl:`u`},{word:`bus`,emoji:`🚌`,hl:`u`},{word:`mug`,emoji:`☕`,hl:`u`}]}],y=[{word:`cake`,emoji:`🎂`,vowel:`A`,pattern:`a_e`,grade:1},{word:`snake`,emoji:`🐍`,vowel:`A`,pattern:`a_e`,grade:1},{word:`gate`,emoji:`⛩️`,vowel:`A`,pattern:`a_e`,grade:1},{word:`cape`,emoji:`🦸`,vowel:`A`,pattern:`a_e`,grade:1},{word:`rain`,emoji:`🌧️`,vowel:`A`,pattern:`ai`,grade:2},{word:`train`,emoji:`🚂`,vowel:`A`,pattern:`ai`,grade:2},{word:`snail`,emoji:`🐌`,vowel:`A`,pattern:`ai`,grade:2},{word:`play`,emoji:`🎮`,vowel:`A`,pattern:`ay`,grade:2},{word:`bee`,emoji:`🐝`,vowel:`E`,pattern:`ee`,grade:1},{word:`tree`,emoji:`🌳`,vowel:`E`,pattern:`ee`,grade:1},{word:`sheep`,emoji:`🐑`,vowel:`E`,pattern:`ee`,grade:1},{word:`feet`,emoji:`🦶`,vowel:`E`,pattern:`ee`,grade:1},{word:`leaf`,emoji:`🍃`,vowel:`E`,pattern:`ea`,grade:2},{word:`seal`,emoji:`🦭`,vowel:`E`,pattern:`ea`,grade:2},{word:`tea`,emoji:`🍵`,vowel:`E`,pattern:`ea`,grade:2},{word:`theme`,emoji:`🎨`,vowel:`E`,pattern:`e_e`,grade:2},{word:`happy`,emoji:`😊`,vowel:`E`,pattern:`-y`,grade:2},{word:`baby`,emoji:`👶`,vowel:`E`,pattern:`-y`,grade:2},{word:`bike`,emoji:`🚲`,vowel:`I`,pattern:`i_e`,grade:1},{word:`kite`,emoji:`🪁`,vowel:`I`,pattern:`i_e`,grade:1},{word:`five`,emoji:`5️⃣`,vowel:`I`,pattern:`i_e`,grade:1},{word:`slide`,emoji:`🛝`,vowel:`I`,pattern:`i_e`,grade:1},{word:`night`,emoji:`🌃`,vowel:`I`,pattern:`igh`,grade:2},{word:`light`,emoji:`💡`,vowel:`I`,pattern:`igh`,grade:2},{word:`pie`,emoji:`🥧`,vowel:`I`,pattern:`ie`,grade:2},{word:`tie`,emoji:`👔`,vowel:`I`,pattern:`ie`,grade:2},{word:`fly`,emoji:`🪰`,vowel:`I`,pattern:`-y`,grade:2},{word:`sky`,emoji:`☁️`,vowel:`I`,pattern:`-y`,grade:2},{word:`nose`,emoji:`👃`,vowel:`O`,pattern:`o_e`,grade:1},{word:`bone`,emoji:`🦴`,vowel:`O`,pattern:`o_e`,grade:1},{word:`rose`,emoji:`🌹`,vowel:`O`,pattern:`o_e`,grade:1},{word:`home`,emoji:`🏠`,vowel:`O`,pattern:`o_e`,grade:1},{word:`boat`,emoji:`⛵`,vowel:`O`,pattern:`oa`,grade:2},{word:`soap`,emoji:`🧼`,vowel:`O`,pattern:`oa`,grade:2},{word:`snow`,emoji:`❄️`,vowel:`O`,pattern:`ow`,grade:2},{word:`moon`,emoji:`🌙`,vowel:`U`,pattern:`oo`,grade:1},{word:`spoon`,emoji:`🥄`,vowel:`U`,pattern:`oo`,grade:1},{word:`tube`,emoji:`🧪`,vowel:`U`,pattern:`u_e`,grade:1},{word:`cube`,emoji:`🧊`,vowel:`U`,pattern:`u_e`,grade:1},{word:`blue`,emoji:`🔵`,vowel:`U`,pattern:`ue`,grade:2},{word:`glue`,emoji:`🧴`,vowel:`U`,pattern:`ue`,grade:2}],pe=[{shortWord:`cap`,shortEmoji:`🧢`,longWord:`cape`,longEmoji:`🦸`,vowel:`A`,vowelIdx:1},{shortWord:`kit`,shortEmoji:`🧰`,longWord:`kite`,longEmoji:`🪁`,vowel:`I`,vowelIdx:1},{shortWord:`hop`,shortEmoji:`🐇`,longWord:`hope`,longEmoji:`🌟`,vowel:`O`,vowelIdx:1},{shortWord:`tub`,shortEmoji:`🛁`,longWord:`tube`,longEmoji:`🧪`,vowel:`U`,vowelIdx:1},{shortWord:`tap`,shortEmoji:`🚰`,longWord:`tape`,longEmoji:`📼`,vowel:`A`,vowelIdx:1},{shortWord:`pin`,shortEmoji:`📌`,longWord:`pine`,longEmoji:`🌲`,vowel:`I`,vowelIdx:1},{shortWord:`cub`,shortEmoji:`🐻`,longWord:`cube`,longEmoji:`🧊`,vowel:`U`,vowelIdx:1},{shortWord:`mad`,shortEmoji:`😠`,longWord:`made`,longEmoji:`🎨`,vowel:`A`,vowelIdx:1},{shortWord:`bit`,shortEmoji:`🤏`,longWord:`bite`,longEmoji:`🍎`,vowel:`I`,vowelIdx:1},{shortWord:`not`,shortEmoji:`🚫`,longWord:`note`,longEmoji:`🎵`,vowel:`O`,vowelIdx:1},{shortWord:`cut`,shortEmoji:`✂️`,longWord:`cute`,longEmoji:`🐶`,vowel:`U`,vowelIdx:1},{shortWord:`man`,shortEmoji:`👨`,longWord:`mane`,longEmoji:`🦁`,vowel:`A`,vowelIdx:1}],me=[{word:`sheep`,emoji:`🐑`,type:`long`,vowel:`E`,pattern:`ee`,contrast:`ship 🚢`},{word:`ship`,emoji:`🚢`,type:`short`,vowel:`I`,pattern:`i`,contrast:`sheep 🐑`},{word:`feet`,emoji:`🦶`,type:`long`,vowel:`E`,pattern:`ee`,contrast:`fit 💪`},{word:`fit`,emoji:`💪`,type:`short`,vowel:`I`,pattern:`i`,contrast:`feet 🦶`},{word:`cap`,emoji:`🧢`,type:`short`,vowel:`A`,pattern:`a`,contrast:`cape 🦸`},{word:`cape`,emoji:`🦸`,type:`long`,vowel:`A`,pattern:`a_e`,contrast:`cap 🧢`},{word:`tap`,emoji:`🚰`,type:`short`,vowel:`A`,pattern:`a`,contrast:`tape 📼`},{word:`tape`,emoji:`📼`,type:`long`,vowel:`A`,pattern:`a_e`,contrast:`tap 🚰`},{word:`hop`,emoji:`🐇`,type:`short`,vowel:`O`,pattern:`o`,contrast:`hope 🌟`},{word:`hope`,emoji:`🌟`,type:`long`,vowel:`O`,pattern:`o_e`,contrast:`hop 🐇`},{word:`tub`,emoji:`🛁`,type:`short`,vowel:`U`,pattern:`u`,contrast:`tube 🧪`},{word:`tube`,emoji:`🧪`,type:`long`,vowel:`U`,pattern:`u_e`,contrast:`tub 🛁`},{word:`coat`,emoji:`🧥`,type:`long`,vowel:`O`,pattern:`oa`,contrast:`cot 🛏️`},{word:`cot`,emoji:`🛏️`,type:`short`,vowel:`O`,pattern:`o`,contrast:`coat 🧥`},{word:`boat`,emoji:`⛵`,type:`long`,vowel:`O`,pattern:`oa`,contrast:`box 📦`},{word:`box`,emoji:`📦`,type:`short`,vowel:`O`,pattern:`o`,contrast:`boat ⛵`},{word:`rain`,emoji:`🌧️`,type:`long`,vowel:`A`,pattern:`ai`,contrast:`rat 🐀`},{word:`rat`,emoji:`🐀`,type:`short`,vowel:`A`,pattern:`a`,contrast:`rain 🌧️`},{word:`moon`,emoji:`🌙`,type:`long`,vowel:`U`,pattern:`oo`,contrast:`mug ☕`},{word:`mug`,emoji:`☕`,type:`short`,vowel:`U`,pattern:`u`,contrast:`moon 🌙`}],b=null,x=[],he=0,usePiperVoice=!!window.CoachTTS;function syncTtsStatus(msg){let el=document.getElementById(`ttsStatusLine`);el&&(el.textContent=msg||``)}window.CoachTTS&&window.CoachTTS.onStatus&&window.CoachTTS.onStatus(msg=>syncTtsStatus(msg));function ge(){if(!(`speechSynthesis`in window))return;let e=window.speechSynthesis.getVoices();if(e.length){x=e.filter(e=>e.lang&&e.lang.toLowerCase().startsWith(`en`)),x.length||(x=e);let t=[/Google US English/i,/Samantha/i,/Ava/i,/Aria/i,/Jenny/i,/Guy/i,/Karen/i,/Daniel/i,/Natural/i];if(!b){for(let e of t){let t=x.find(t=>e.test(t.name));if(t){b=t;break}}b||=x.find(e=>e.lang===`en-US`)||x[0]}}let n=document.getElementById(`voiceSelect`);if(n){let piperOpt=window.CoachTTS?`<option value="__piper_us__" ${usePiperVoice?`selected`:``}>🇺🇸 US Natural Voice (Piper)</option>`:``;n.innerHTML=piperOpt+x.map(e=>`<option value="${e.name.replace(/"/g,`&quot;`)}" ${!usePiperVoice&&b&&e.name===b.name?`selected`:``}>🎙️ ${e.name.replace(/Microsoft |Google /g,``).slice(0,22)}</option>`).join(``)}}`speechSynthesis`in window&&(ge(),window.speechSynthesis.onvoiceschanged=ge);function _e(e){if(e===`__piper_us__`){usePiperVoice=!0,h(),window.CoachTTS&&window.CoachTTS.preload().catch(()=>{}),S(`Hello! Ready for Vowel Quest!`,!1);return}usePiperVoice=!1;let t=x.find(t=>t.name===e);t&&(b=t,h(),S(`Hello! Ready for Vowel Quest!`,!1))}function ve(e,t=!1){r.speechRate=Math.max(.45,Math.min(1.15,Math.round(e*20)/20)),ye(),t&&(h(),S(`Hello! Listen to my speed.`,!1))}function ye(){let e=r.speechRate,t=document.getElementById(`speedValBadge`);t&&(t.textContent=`${e.toFixed(2).replace(/0$/,``)}x`);let n=document.getElementById(`speedSlider`);n&&(n.value=e),[.55,.65,.8,.95].forEach(t=>{let n=document.getElementById(`spd-${t}`);n&&n.classList.toggle(`active`,Math.abs(e-t)<.01)})}function speakBrowserFallback(e,t=!1,n=null,i=null){if(!(`speechSynthesis`in window))i&&i();else try{window.speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(e);a.lang=`en-US`,b&&(a.voice=b),a.rate=t?Math.max(.42,r.speechRate-.16):r.speechRate,a.pitch=1.04,n&&n.classList.add(`speaking`);let o=()=>{n&&n.classList.remove(`speaking`),i&&i()};a.onend=o,a.onerror=o,window.speechSynthesis.speak(a)}catch{i&&i()}}function S(e,t=!1,n=null,i=null){window.CoachTTS&&window.CoachTTS.stop();if(usePiperVoice&&window.CoachTTS){let piperRate=t?.75:Math.max(.75,Math.min(1.15,r.speechRate+.15));let ok=window.CoachTTS.speak(e,{rate:piperRate,onStart:()=>{n&&n.classList.add(`speaking`)},onEnd:()=>{n&&n.classList.remove(`speaking`),i&&i()},onFallback:()=>{n&&n.classList.remove(`speaking`),speakBrowserFallback(e,t,n,i)}});if(ok)return}speakBrowserFallback(e,t,n,i)}function be(e,t,n,i=!1){let a=++he,o=oe[e]||e.toLowerCase(),s=se[t]||t,c=ce[t]&&ce[t][e],l=t===`a`?[{elId:`spotTileC`,text:o},{elId:`spotTileV`,text:`short a`},{elId:`spotTileW`,text:n}]:[{elId:`spotTileC`,text:o},{elId:`spotTileV`,text:s.split(`,`)[0]},{elId:`spotTileR`,text:c||n},{elId:`spotTileW`,text:n}],u=i?260:r.speechRate<=.7?200:120;function d(e){if(a!==he||(document.querySelectorAll(`.active-speak`).forEach(e=>e.classList.remove(`active-speak`)),e>=l.length))return;let t=l[e],n=document.getElementById(t.elId);n&&n.classList.add(`active-speak`),S(t.text,i,null,()=>{setTimeout(()=>d(e+1),u)})}d(0)}var C=document.getElementById(`confettiCanvas`),w=C.getContext(`2d`),T=[],xe=null;function Se(){C.width=window.innerWidth,C.height=window.innerHeight}window.addEventListener(`resize`,Se),Se();function E(e=70){let t=[`#ff5e5b`,`#fde047`,`#34d399`,`#38bdf8`,`#a78bfa`,`#fb923c`,`#f472b6`];for(let n=0;n<e;n++)T.push({x:window.innerWidth*(.2+Math.random()*.6),y:window.innerHeight*.35,vx:(Math.random()-.5)*14,vy:(Math.random()-1.1)*13,size:7+Math.random()*7,color:t[Math.floor(Math.random()*t.length)],rot:Math.random()*360,vrot:(Math.random()-.5)*12,life:1});xe||Ce()}function Ce(){w.clearRect(0,0,C.width,C.height),T.forEach(e=>{e.x+=e.vx,e.y+=e.vy,e.vy+=.32,e.rot+=e.vrot,e.life-=.014,w.save(),w.translate(e.x,e.y),w.rotate(e.rot*Math.PI/180),w.globalAlpha=Math.max(0,e.life),w.fillStyle=e.color,w.fillRect(-e.size/2,-e.size/2,e.size,e.size*.65),w.restore()}),T=T.filter(e=>e.life>0),xe=T.length?requestAnimationFrame(Ce):null}var we=()=>window.SpeechRecognition||window.webkitSpeechRecognition||null,Te=`zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty`.split(` `),Ee=[[`to`,`two`,`too`],[`for`,`four`],[`i`,`eye`],[`there`,`their`,`theyre`],[`no`,`know`],[`sun`,`son`],[`see`,`sea`,`c`],[`be`,`bee`,`b`],[`by`,`buy`,`bye`],[`here`,`hear`],[`one`,`won`],[`eight`,`ate`],[`right`,`write`],[`so`,`sew`],[`ok`,`okay`],[`red`,`read`],[`blue`,`blew`],[`wear`,`where`],[`hi`,`high`],[`meat`,`meet`],[`pear`,`pair`],[`flour`,`flower`],[`wait`,`weight`],[`tail`,`tale`],[`week`,`weak`],[`new`,`knew`],[`our`,`hour`],[`would`,`wood`],[`bait`,`bate`],[`feet`,`feat`],[`sail`,`sale`],[`mail`,`male`],[`rain`,`reign`,`rein`],[`toad`,`towed`],[`made`,`maid`],[`mane`,`main`],[`night`,`knight`],[`heel`,`heal`],[`leek`,`leak`],[`peel`,`peal`],[`road`,`rode`],[`moat`,`mote`]],De=new Set([`um`,`uh`,`er`,`erm`,`hmm`,`mm`,`ah`]);function D(e){let t=String(e||``).toLowerCase().replace(/[’']/g,``).replace(/[^a-z0-9]/g,``);return/^\d+$/.test(t)&&+t<=20?Te[+t]:t}function Oe(e,t){if(Math.abs(e.length-t.length)>1)return!1;let n=0,r=0,i=0;for(;n<e.length&&r<t.length;)if(e[n]===t[r])n++,r++;else{if(++i>1)return!1;e.length>t.length?n++:(t.length>e.length||n++,r++)}return i+(e.length-n)+(t.length-r)<=1}function ke(e,t,n=!0){let r=D(e),i=D(t);if(!r||!i)return!1;if(r===i||Ee.some(e=>e.includes(r)&&e.includes(i)))return!0;let a=n?4:6;return Math.max(r.length,i.length)>=a&&Oe(r,i)}function Ae(e,t,n=!0){let r=String(t||``).replace(/ → .*/,``).split(/\s+/).map(D).filter(Boolean),i=String(e||``).split(/\s+/).map(D).filter(e=>e&&!De.has(e));if(!r.length||!i.length)return!1;if(r.length===1)return i.some(e=>ke(e,r[0],n));let a=0;for(let e of i)if(ke(e,r[a],n)&&a++,a>=r.length)return!0;return!1}function je(e,t,n,r=!0){let i={at:t.at,tries:{...t.tries},late:[...t.late],lost:[...t.lost]},a=new Set;for(let t of String(n||``).split(/\s+/)){if(i.at>=e.length)break;let n=D(t);if(!n||De.has(n))continue;if(ke(n,e[i.at],r)){i.tries[i.at]&&i.late.push(i.at),i.at++;continue}let o=!i.tries[i.at]&&[1,2].find(t=>e[i.at+t]!==void 0&&ke(n,e[i.at+t],r));if(o){for(let e=0;e<o;e++)i.lost.push(i.at+e);i.at+=o,i.tries[i.at]&&i.late.push(i.at),i.at++}else a.has(i.at)||(a.add(i.at),i.tries[i.at]=(i.tries[i.at]||0)+1)}return i}function Me(e,t,n,r=!1){let i=new Set([...t.late||[],...t.skipped||[]]),a=e.length,o=0;for(let e=0;e<Math.min(t.at,a);e++)i.has(e)||o++;return{right:o,of:a,pct:a?Math.round(o/a*100):0,wpm:r&&n>1?Math.round(t.at/n*60):null}}function Ne({single:sg=!1,onStatus:st,onReady:rd,onPartial:e,onFinal:t,onEnd:n}){if(window.MPSpeech&&window.MPSpeech.hasSupport&&window.MPSpeech.hasSupport()){return window.MPSpeech.start({single:sg,maxAlternatives:5,onStatus:st,onReady:rd,onPartial:e,onFinal:t,onEnd:n})}let r=we();if(!r)return null;let i,a=!1,o=!1,s=0,c=e=>{if(!a){a=!0;try{i.onend=i.onerror=i.onresult=null,i.abort()}catch{}n&&n(e)}},l=()=>{i=new r,i.lang=`en-US`,i.interimResults=!0,i.continuous=!0,i.onresult=n=>{o=!0,s=0;let r=``;for(let e=n.resultIndex;e<n.results.length;e++){let i=n.results[e],a=i[0].transcript;i.isFinal?t&&t(a):r+=a+` `}e&&e(r.trim())},i.onerror=e=>{e.error===`not-allowed`||e.error===`service-not-allowed`?c(e.error):e.error===`no-speech`?!o&&++s>6&&c(`nospeech`):e.error!==`aborted`&&c(e.error||`error`)},i.onend=()=>{if(!a)try{l()}catch{c(`error`)}},i.start()};try{l()}catch{return null}return()=>c(`stopped`)}var O=null,k=null,A=null,j=null,M=null,Pe=null,Fe=new Map;function Ie(e){return Fe.has(e)}function Le(){return!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)}function N(e,t,n=`listening`,r=0){let i=document.getElementById(`micToast`),a=document.getElementById(`micToastIcon`),o=document.getElementById(`micToastText`);i&&a&&o&&(clearTimeout(Pe),a.textContent=e,o.textContent=t,i.className=`mic-toast show ${n}`,r>0&&(Pe=setTimeout(()=>{i.classList.remove(`show`)},r)))}function Re(){if(j){try{j.pause(),j.currentTime=0}catch{}j=null}M&&=(M.classList.remove(`playing`),null)}function P(){if(O){let e=O;O=null;try{e()}catch{}}k&&=(k.classList.remove(`listening`),null),A&&=(A.classList.remove(`recording`),A.dataset.idleLabel&&(A.textContent=A.dataset.idleLabel),null),Re()}function ze(e,t=`word`,r=null,i=null){if(O&&k===r){let e=t===`story`;P(),e||N(`🎤`,`Microphone stopped.`,`retry`,1500);return}if(P(),!(window.MPSpeech&&window.MPSpeech.hasSupport&&window.MPSpeech.hasSupport())&&!we()){_(),N(`🎤`,`Speech recognition works best in Chrome, Edge, or Safari!`,`retry`,3800);return}window.CoachTTS&&window.CoachTTS.stop(),`speechSynthesis`in window&&window.speechSynthesis.cancel(),h(),N(`🎙️`,t===`word`?`Say "${e}" now!`:t===`story`?`Read the story aloud! (Tap mic again when done)`:`Read the sentence aloud now!`,`listening`,0);let a=String(e||``).trim().split(/\s+/).filter(Boolean),o={at:0,tries:{},late:[],lost:[]},c=o,l=``,u=!1,d=Date.now(),f=r=>{u=!0,P(),g(),E(t===`story`?60:35),t===`word`?(n.lifetimeStars++,n.spendableStars++,s(),N(`🌟`,`Awesome! You said "${e}"! +1 ⭐`,`success`,3200)):N(`🌟`,`Wonderful reading! (${r.pct}% match!)`,`success`,3600),i&&i(r)},p=Ne({single:t===`word`,onStatus:msg=>{!u&&msg&&N(`🎙️`,msg,`listening`,0)},onReady:()=>{!u&&N(`🎙️`,t===`word`?`Listening! Say "${e}" now!`:t===`story`?`Listening! Read the story aloud!`:`Listening! Read the sentence aloud!`,`listening`,0)},onPartial:n=>{!u&&n&&(l=n,t===`word`?(N(`🎙️`,`Hearing: "${n}"`,`listening`,0),Ae(n,e,!0)&&f({pct:100})):(c=je(a,o,n,!0),N(`🎙️`,`Hearing: "${n}" (${c.at}/${a.length} words)`,`listening`,0),c.at>=a.length&&f(Me(a,c,(Date.now()-d)/1e3,!1))))},onFinal:n=>{if(!u&&n){if(l=n,t===`word`)Ae(n,e,!0)?f({pct:100}):(_(),N(`🦉`,`I heard "${n}". Try saying "${e}" again!`,`listening`,0));else{o=je(a,o,n,!0),c=o;let e=Me(a,c,(Date.now()-d)/1e3,!1);c.at>=a.length||t===`sentence`&&e.pct>=55?f(e):N(`🎙️`,`Keep reading! (${c.at}/${a.length} words)`,`listening`,0)}}},onEnd:e=>{if(k&&=(k.classList.remove(`listening`),null),O=null,!u){if(e===`stopped`&&t===`story`){let e=c.at>o.at?c:o,t=Me(a,e,(Date.now()-d)/1e3,!1);t.pct>=45?f(t):l?N(`🦉`,`Nice practice! Try reading the story again!`,`retry`,3200):N(`🎤`,`Microphone stopped.`,`retry`,1500)}else e===`denied`||e===`not-allowed`?N(`🎤`,`Microphone blocked. Allow mic access in your browser!`,`retry`,4e3):e===`network`||e===`service-not-allowed`?N(`🌐`,`Speech recognition needs Chrome or Edge! (You can still use ⏺ Record here.)`,`retry`,5e3):e===`audio-capture`?N(`🎤`,`No microphone found. Check your mic device!`,`retry`,4e3):e===`nospeech`?N(`🎤`,`I did not hear anything. Tap 🎤 and speak clearly!`,`retry`,3500):e&&e!==`stopped`&&N(`🎤`,`Microphone paused (${e}). Tap 🎤 to try again!`,`retry`,3500)}}});p?(O=p,k=r,r&&r.classList.add(`listening`)):(_(),N(`🎤`,`Could not start microphone. Please try again!`,`retry`,3e3))}function Be(e,t=null,n=null,r=20){if(O&&A===t){P();return}if(P(),!Le()){_(),N(`🎙️`,`Voice recording works best in Chrome, Edge, or Safari!`,`retry`,3500);return}`speechSynthesis`in window&&window.speechSynthesis.cancel(),h(),t&&(t.dataset.idleLabel||(t.dataset.idleLabel=t.textContent.trim()),t.classList.add(`recording`),t.textContent=t.dataset.stopLabel||`⏹ Stop`),A=t,N(`⏺️`,`Recording your voice… tap Stop when done!`,`listening`,0);let i=null,a=null,o=[],s=null,c=!1,l=()=>{if(!c){c=!0,clearTimeout(s),O===l&&(O=null),A===t&&(A=null),t&&(t.classList.remove(`recording`),t.dataset.idleLabel&&(t.textContent=t.dataset.idleLabel));try{a&&a.state!==`inactive`&&a.stop()}catch{}try{i&&i.getTracks().forEach(e=>e.stop())}catch{}}};O=l,navigator.mediaDevices.getUserMedia({audio:!0}).then(t=>{if(c){t.getTracks().forEach(e=>e.stop());return}i=t;let u=[`audio/mp4`,`audio/webm;codecs=opus`,`audio/webm`].find(e=>window.MediaRecorder.isTypeSupported&&window.MediaRecorder.isTypeSupported(e))||``;a=u?new window.MediaRecorder(t,{mimeType:u}):new window.MediaRecorder(t),a.ondataavailable=e=>{e.data&&e.data.size&&o.push(e.data)},a.onstop=()=>{if(!o.length){N(`🎙️`,`No audio captured. Tap Record and try again!`,`retry`,2800);return}let t=Fe.get(e);if(t)try{URL.revokeObjectURL(t)}catch{}let r=new Blob(o,{type:a.mimeType||`audio/webm`}),i=URL.createObjectURL(r);if(Fe.set(e,i),n){let e=document.getElementById(n);e&&(e.hidden=!1)}g(),N(`🎧`,`Saved! Tap "▶ Hear Me" to listen to your voice!`,`success`,3200)},a.start(),s=setTimeout(l,r*1e3)}).catch(e=>{l(),_(),N(`🎙️`,e&&e.name===`NotAllowedError`?`Please allow microphone access in your browser!`:`Could not start voice recorder. Please try again!`,`retry`,3500)})}function Ve(e,t=null){let n=Fe.get(e);if(!n){_(),N(`⏺️`,`Tap Record first to hear your own voice!`,`retry`,2400);return}if(j&&M===t){Re();return}P(),`speechSynthesis`in window&&window.speechSynthesis.cancel();let r=new Audio(n);j=r,M=t,t&&t.classList.add(`playing`);let i=()=>{j===r&&(j=null,M&&M.classList.remove(`playing`),M=null)};r.onended=i,r.onerror=i,r.play().catch(()=>{i(),_(),N(`🎧`,`Could not play recording. Try recording again!`,`retry`,2600)})}function F(e=`idle`){let t=n.equipped,r=``;t.hat===`crown`?r=`<g transform="translate(46,6)"><path d="M6,30 L12,8 L24,20 L34,4 L44,20 L56,8 L62,30 Z" fill="#fbbf24" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><circle cx="34" cy="21" r="4" fill="#ef4444"/><circle cx="19" cy="23" r="3" fill="#3b82f6"/><circle cx="49" cy="23" r="3" fill="#10b981"/></g>`:t.hat===`wizard`?r=`<g transform="translate(34,-8)"><ellipse cx="46" cy="42" rx="40" ry="10" fill="#6d28d9" stroke="#4c1d95" stroke-width="3"/><path d="M18,40 L44,0 L74,40 Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="3" stroke-linejoin="round"/><text x="38" y="29" font-size="14" fill="#fde047">★</text></g>`:t.hat===`pirate`?r=`<g transform="translate(32,-2)"><path d="M8,38 Q48,4 88,38 Q68,44 48,40 Q28,44 8,38 Z" fill="#1e293b" stroke="#0f172a" stroke-width="3"/><text x="41" y="31" font-size="14" fill="#fff">☠️</text></g>`:t.hat===`grad`&&(r=`<g transform="translate(34,2)"><polygon points="46,6 88,20 46,34 4,20" fill="#1e293b" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/><path d="M24,27 L24,38 Q46,45 68,38 L68,27" fill="#334155" stroke="#0f172a" stroke-width="2.5"/><line x1="82" y1="22" x2="82" y2="42" stroke="#fbbf24" stroke-width="3"/><circle cx="82" cy="43" r="4" fill="#fbbf24"/></g>`);let i=t.eyewear===`sunglasses`?`<g><rect x="40" y="55" width="34" height="22" rx="8" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/><rect x="86" y="55" width="34" height="22" rx="8" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/><line x1="74" y1="64" x2="86" y2="64" stroke="#fbbf24" stroke-width="3.5"/></g>`:``,a=t.neckwear===`bowtie`?`<g transform="translate(59,98)"><polygon points="0,0 18,9 0,18" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/><polygon points="42,0 24,9 42,18" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/><circle cx="21" cy="9" r="5" fill="#dc2626" stroke="#991b1b" stroke-width="2.5"/></g>`:``;return`
    <svg class="owl-svg mood-${e}" viewBox="0 0 160 170" aria-label="Ollie the Owl">
      ${e===`happy`?`<text x="6" y="42" font-size="22">⭐</text><text x="132" y="42" font-size="22">✨</text>`:``}
      <path d="M58,148 L52,160 M62,148 L62,162 M66,148 L72,160" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
      <path d="M94,148 L88,160 M98,148 L98,162 M102,148 L108,160" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
      <polygon points="44,44 36,24 60,36" fill="#6366f1" stroke="#4338ca" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="116,44 124,24 100,36" fill="#6366f1" stroke="#4338ca" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="80" cy="94" rx="52" ry="58" fill="#818cf8" stroke="#4338ca" stroke-width="4"/>
      <ellipse cx="80" cy="112" rx="34" ry="34" fill="#eef2ff"/>
      <path d="M62,106 Q68,112 74,106 M86,106 Q92,112 98,106 M74,120 Q80,126 86,120" stroke="#a5b4fc" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="owl-wing-left" d="M32,84 Q14,106 32,130 Q44,116 40,94 Z" fill="#6366f1" stroke="#4338ca" stroke-width="3.5" stroke-linejoin="round"/>
      <path class="owl-wing-right" d="M128,84 Q146,106 128,130 Q116,116 120,94 Z" fill="#6366f1" stroke="#4338ca" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="58" cy="66" r="19" fill="#ffffff" stroke="#4338ca" stroke-width="3.5"/>
      <circle cx="102" cy="66" r="19" fill="#ffffff" stroke="#4338ca" stroke-width="3.5"/>
      <circle cx="60" cy="66" r="9" fill="#1e293b"/><circle cx="100" cy="66" r="9" fill="#1e293b"/>
      <circle cx="63" cy="62" r="3.5" fill="#ffffff"/><circle cx="103" cy="62" r="3.5" fill="#ffffff"/>
      <ellipse class="owl-eyelid" cx="58" cy="66" rx="18" ry="18" fill="#818cf8"/>
      <ellipse class="owl-eyelid" cx="102" cy="66" rx="18" ry="18" fill="#818cf8"/>
      <ellipse cx="42" cy="82" rx="7" ry="4.5" fill="#fda4af" opacity="0.7"/>
      <ellipse cx="118" cy="82" rx="7" ry="4.5" fill="#fda4af" opacity="0.7"/>
      <polygon points="72,77 88,77 80,91" fill="#fbbf24" stroke="#d97706" stroke-width="2.5" stroke-linejoin="round"/>
      ${a}${i}${r}
    </svg>`}function He(e=`idle`){let t=document.getElementById(`homeOwlMount`);t&&(t.innerHTML=F(`idle`));let n=document.getElementById(`gameOwlMount`);n&&(n.innerHTML=F(e));let r=document.getElementById(`dressupOwlMount`);r&&(r.innerHTML=F(`happy`))}function I(e,t){let n=document.getElementById(`gameOwlMount`);n&&(n.innerHTML=F(e));let r=document.getElementById(`gameSpeech`);r&&t&&(r.textContent=t)}var Ue=[{name:`Seedling`,icon:`🌱`,min:0,next:20},{name:`Star Explorer`,icon:`🌟`,min:20,next:50},{name:`Word Wizard`,icon:`🧙`,min:50,next:90},{name:`Phonics Champion`,icon:`🏆`,min:90,next:null}],L=[{id:`s1`,name:`Golden Star`,icon:`🌟`},{id:`s2`,name:`Space Rocket`,icon:`🚀`},{id:`s3`,name:`Happy Dragon`,icon:`🐉`},{id:`s4`,name:`Magic Wand`,icon:`🪄`},{id:`s5`,name:`Rainbow Cloud`,icon:`🌈`},{id:`s6`,name:`Super Train`,icon:`🚂`},{id:`s7`,name:`Royal Owl`,icon:`🦉`},{id:`s8`,name:`Diamond Crown`,icon:`👑`},{id:`s9`,name:`Smiling Sun`,icon:`☀️`},{id:`s10`,name:`Party Balloon`,icon:`🎈`},{id:`s11`,name:`Magic Unicorn`,icon:`🦄`},{id:`s12`,name:`Treasure Gem`,icon:`💎`},{id:`s13`,name:`Ocean Whale`,icon:`🐳`},{id:`s14`,name:`Sweet Cupcake`,icon:`🧁`},{id:`s15`,name:`Music Note`,icon:`🎵`},{id:`s16`,name:`Champion Cup`,icon:`🏆`}],We=[{id:`bowtie`,name:`Red Bowtie`,icon:`🎀`,cost:8,slot:`neckwear`},{id:`crown`,name:`Golden Crown`,icon:`👑`,cost:10,slot:`hat`},{id:`sunglasses`,name:`Cool Sunglasses`,icon:`🕶️`,cost:12,slot:`eyewear`},{id:`wizard`,name:`Wizard Hat`,icon:`🧙`,cost:15,slot:`hat`},{id:`pirate`,name:`Pirate Hat`,icon:`🏴‍☠️`,cost:18,slot:`hat`},{id:`grad`,name:`Graduation Cap`,icon:`🎓`,cost:20,slot:`hat`}];function R(e,t,n,r=!1){let i=r?`v-hl v-hl-short`:`v-hl v-hl-${t}`,a=e.toLowerCase();if((n===`-y`||n===`ey`||n===`iy`)&&a.endsWith(`y`))return e.slice(0,-1)+`<span class="${i}">${e.slice(-1)}</span>`;if(n&&n.includes(`_`)){let t=a.indexOf(n[0].toLowerCase()),r=new RegExp(`(${n[0]})([^aeiou]{1,2})(e)(s?)$`,`i`),o=e.match(r);if(o){let t=o.index;return e.slice(0,t)+`<span class="${i}">${o[1]}</span>${o[2]}<span class="${i}">${o[3]}</span>${o[4]}`}if(t!==-1&&a.endsWith(`e`))return e.slice(0,t)+`<span class="${i}">${e[t]}</span>`+e.slice(t+1,-1)+`<span class="${i}">${e.slice(-1)}</span>`}if(n&&a.includes(n.toLowerCase())){let t=a.indexOf(n.toLowerCase());return e.slice(0,t)+`<span class="${i}">${e.slice(t,t+n.length)}</span>`+e.slice(t+n.length)}let o=a.indexOf(t.toLowerCase());return o===-1?e:e.slice(0,o)+`<span class="${i}">${e[o]}</span>`+e.slice(o+1)}function Ge(e,t){return e=e.toLowerCase(),t=t.toLowerCase(),!!(e===t||(e=>e.replace(/[pb]/g,e=>e===`p`?`b`:`p`))(e)===t||e.startsWith(`p`)&&t.startsWith(`b`)||e.startsWith(`b`)&&t.startsWith(`p`))}function z(e){let t=[...e];for(let e=t.length-1;e>0;e--){let n=Math.floor(Math.random()*(e+1));[t[e],t[n]]=[t[n],t[e]]}return t}var Ke=`stickers`;function qe(e){h(),Ke=e,document.getElementById(`trophyTab-stickers`).classList.toggle(`active`,e===`stickers`),document.getElementById(`trophyTab-dressup`).classList.toggle(`active`,e===`dressup`),B()}function B(){let e=document.getElementById(`trophyContent`);let badgeHtml=`
      <div style="margin-bottom:18px;">
        <div style="margin-bottom:10px; font-family:var(--font-display); font-size:1.1rem; color:#475569;">
          Long Vowel Mastery Badges: <strong style="color:#0284c7;">${n.vowelAchievements.length} / 5</strong>
        </div>
        <div class="badge-trophy-grid">
          ${[`A`,`E`,`I`,`O`,`U`].map(vKey=>{let b=VQ_BADGES[vKey],earned=n.vowelAchievements.includes(vKey);return`
            <div class="vowel-badge-card ${earned?`earned`:`locked`}" style="--v-col:${ie[vKey]}">
              <div class="vb-icon">${b.icon}</div>
              <div class="vb-title">${b.title}</div>
              <div class="vb-desc">${earned?b.desc:`Complete all Long ${vKey} forms!`}</div>
              <span class="vb-pill">${earned?`🏅 Earned!`:`🔒 Locked`}</span>
            </div>`}).join(``)}
        </div>
      </div>`;
    e.innerHTML=Ke===`stickers`?`${badgeHtml}
      <div style="margin-bottom:12px; font-family:var(--font-display); font-size:1.1rem; color:#475569;">
        Collected: <strong style="color:#d97706;">${n.stickers.length} / ${L.length}</strong> Stickers
      </div>
      <div class="sticker-grid">
        ${L.map(e=>{let t=n.stickers.includes(e.id);return`
            <div class="sticker-slot ${t?`unlocked`:`locked`}">
              <div class="sticker-icon">${e.icon}</div>
              <div style="font-family:var(--font-display); font-weight:700;">${t?e.name:`???`}</div>
              <div style="font-size:0.75rem; font-weight:700; color:#94a3b8;">${t?`✨ Unlocked!`:`Open a chest!`}</div>
            </div>`}).join(``)}
      </div>`:`
      <div class="dressup-layout">
        <div class="dressup-preview">
          <div style="font-family:var(--font-display); font-size:1.2rem; font-weight:700; color:#0369a1;">Ollie the Owl</div>
          <div id="dressupOwlMount">${F(`happy`)}</div>
          <div class="star-pill">⭐ ${n.spendableStars} Stars to Spend</div>
        </div>
        <div class="shop-grid">
          ${We.map(e=>{let t=n.unlockedAccessories.includes(e.id),r=n.equipped[e.slot]===e.id,i=n.spendableStars>=e.cost,a=r?`<button class="btn-3d btn-white btn-sm" onclick="toggleEquip('${e.id}')">Take Off</button>`:t?`<button class="btn-3d btn-emerald btn-sm" onclick="toggleEquip('${e.id}')">Wear It!</button>`:`<button class="btn-3d btn-gold btn-sm" ${i?``:`style="opacity:0.55"`} onclick="buyAccessory('${e.id}')">Unlock (${e.cost} ⭐)</button>`;return`
              <div class="shop-card ${r?`equipped`:``}">
                <div style="font-size:2.6rem;">${e.icon}</div>
                <div style="font-family:var(--font-display); font-weight:700;">${e.name}</div>
                <div style="font-size:0.78rem; font-weight:800; color:#64748b;">${r?`✅ Wearing`:t?`Owned`:`${e.cost} Stars`}</div>
                ${a}
              </div>`}).join(``)}
        </div>
      </div>`}function Je(e){let t=We.find(t=>t.id===e);!t||n.spendableStars<t.cost?_():(n.spendableStars-=t.cost,n.unlockedAccessories.push(t.id),n.equipped[t.slot]=t.id,g(),E(40),s(),B())}function Ye(e){let t=We.find(t=>t.id===e);t&&(h(),n.equipped[t.slot]=n.equipped[t.slot]===t.id?null:t.id,s(),B())}function V(e){h(),P(),window.CoachTTS&&window.CoachTTS.stop(),`speechSynthesis`in window&&window.speechSynthesis.cancel(),f(e),document.querySelectorAll(`.screen`).forEach(e=>e.classList.remove(`active`)),document.getElementById(`screen-${e}`).classList.add(`active`),e===`chart`&&Q(),e===`trophy`&&B(),e===`home`&&(It(),He(`idle`))}function Xe(){V(`home`)}var Ze=null;function Qe(){let e=y.filter(e=>r.grade===2||e.grade===1);if(r.vowelFilter!==`ALL`){let t=e.filter(e=>e.vowel===r.vowelFilter);t.length>=2&&(e=t)}return e}function H(e,t){h(),d({step:t,mode:e,questions:[],index:0,streak:0,roundStars:0,streakBonuses:0,locked:!1,magicStep:1,trainCars:[],trainCargoMap:{}});let n={listen:`Step 2: 🏝️ Sound Island (Listen & Pick)`,magic:`Step 3: 🏰 Magic "e" Castle`,train:`Step 4: 🚂 Vowel Train Sort`,clap:`Step 5: 👏 Clap or Stretch! (Boss)`};if(document.getElementById(`gameModeTitle`).textContent=n[e],e===`listen`){let e=z(Qe());for(let t=0;t<6;t++){let n=e[t%e.length],r=[n];for(let e of z(y.filter(e=>e.word!==n.word))){if(r.length>=4)break;r.every(t=>!Ge(t.word,e.word))&&r.push(e)}a.questions.push({target:n,options:z(r)})}}else if(e===`magic`){let e=pe;if(r.vowelFilter!==`ALL`){let t=e.filter(e=>e.vowel===r.vowelFilter);t.length&&(e=t)}let t=z(e);for(let e=0;e<6;e++)a.questions.push(t[e%t.length])}else if(e===`train`){if(r.vowelFilter!==`ALL`){let e=z([`A`,`E`,`I`,`O`,`U`].filter(e=>e!==r.vowelFilter)).slice(0,2);a.trainCars=z([r.vowelFilter,...e])}else a.trainCars=[`A`,`E`,`I`,`O`,`U`];a.trainCars.forEach(e=>a.trainCargoMap[e]=[]);let e=z(y.filter(e=>a.trainCars.includes(e.vowel)&&(r.grade===2||e.grade===1)));for(let t=0;t<6;t++)a.questions.push(e[t%e.length])}else if(e===`clap`){let e=me;if(r.vowelFilter!==`ALL`){let t=e.filter(e=>e.vowel===r.vowelFilter);t.length>=2&&(e=t)}let t=z(e);for(let e=0;e<6;e++)a.questions.push(t[e%t.length])}V(`game`),U(),et(!0)}function U(){document.getElementById(`progressTrack`).innerHTML=Array.from({length:6},(e,t)=>`<div class="prog-dot ${t<a.index?`done`:t===a.index?`current`:``}">${t<a.index?`⭐`:t+1}</div>`).join(``);let e=document.getElementById(`streakPill`);document.getElementById(`streakText`).textContent=`Streak: ${a.streak}`,e.classList.toggle(`on-fire`,a.streak>=3)}function W(e){a.streak++,a.roundStars++,n.lifetimeStars++,n.spendableStars++;let t=``;a.streak>=3&&(a.streakBonuses++,n.lifetimeStars++,n.spendableStars++,t=` 🔥 +1 Streak Bonus!`),a.streak>n.bestStreak&&(n.bestStreak=a.streak),s(),U(),g(),E(30),I(`happy`,(e||`Awesome job!`)+t)}function G(e){a.streak=0,U(),_(),I(`encourage`,e||`Nice try! Tap the speaker to listen again!`)}function $e(){a.index++,a.locked=!1,U(),a.index>=6?ut(a.step,a.roundStars,a.streakBonuses):et(!0)}function et(e=!0){a.mode===`listen`?tt(e):a.mode===`magic`?rt(e):a.mode===`train`?ot(e):a.mode===`clap`&&ct(e)}function tt(e){let t=a.questions[a.index];I(`idle`,`Listen to the word and tap the matching picture!`),document.getElementById(`gameStage`).innerHTML=`
    <div class="audio-controls">
      <button id="btnNormalAudio" class="btn-speak" onclick="speakText('${t.target.word}', false, this)">
        <span>🔊 Listen</span><span class="soundwave"><span></span><span></span><span></span></span>
      </button>
      <button class="btn-turtle" onclick="speakText('${t.target.word}', true, this)">🐢 Slower</button>
      <button class="btn-mic" onclick="startSpeechCheck('${t.target.word}', 'word', this)">🎤 Say It!</button>
      <button class="btn-rec" data-stop-label="⏹ Stop" onclick="toggleVoiceRecord('listen-${t.target.word}', this, 'playListenVoice')">⏺ Record</button>
      <button id="playListenVoice" class="btn-play-me" ${Ie(`listen-${t.target.word}`)?``:`hidden`} onclick="playRecordedVoice('listen-${t.target.word}', this)">▶ Hear Me</button>
    </div>
    <div class="options-grid">
      ${t.options.map((e,t)=>`
        <button class="choice-card" id="opt-${t}" onclick="checkListenAnswer(${t})">
          <div class="choice-emoji">${e.emoji}</div>
          <div class="choice-word" id="optWord-${t}">${r.showWords?R(e.word,e.vowel,e.pattern):``}</div>
        </button>`).join(``)}
    </div>
    <div id="listenFeedback" class="feedback-pill">Tap the matching picture!</div>`,e&&setTimeout(()=>S(t.target.word,!1,document.getElementById(`btnNormalAudio`)),250)}function nt(e){if(a.locked)return;let t=a.questions[a.index],n=t.options[e],r=document.getElementById(`opt-${e}`),i=document.getElementById(`listenFeedback`);n.word===t.target.word?(a.locked=!0,r.classList.add(`correct`),document.getElementById(`optWord-${e}`).innerHTML=R(n.word,n.vowel,n.pattern),i.className=`feedback-pill ok`,i.innerHTML=`✅ Yes! ${n.emoji} ${R(n.word,n.vowel,n.pattern)}`,W(`Yes! That is "${n.word}"!`),setTimeout($e,1250)):(r.classList.add(`wrong`),i.className=`feedback-pill err`,i.textContent=`Not quite! Listen again and try another picture!`,G(),setTimeout(()=>r.classList.remove(`wrong`),500))}function rt(e){let t=a.questions[a.index];a.magicStep=1,I(`idle`,`Wave the Magic "e" Wand to transform "${t.shortWord}"!`),document.getElementById(`gameStage`).innerHTML=`
    <div class="audio-controls">
      <button id="btnMagicAudio" class="btn-speak" onclick="speakText('${t.shortWord}', false, this)">
        <span>🔊 Hear Word</span><span class="soundwave"><span></span><span></span><span></span></span>
      </button>
      <button class="btn-turtle" onclick="speakText('${t.shortWord}', true, this)">🐢 Slow</button>
    </div>
    <div id="magicPic" style="font-size:4.2rem; line-height:1;">${t.shortEmoji}</div>
    <div class="magic-word-box">
      <svg id="magicArrow" class="magic-arrow-svg" viewBox="0 0 210 66">
        <path class="magic-arrow-path" d="M 172 54 Q 115 -8 64 42" fill="none" stroke="#f43f5e" stroke-width="6" stroke-linecap="round"/>
        <polygon points="58,46 64,31 74,42" fill="#f43f5e"/>
      </svg>
      ${t.shortWord.split(``).map((e,n)=>`<span class="magic-letter ${n===t.vowelIdx?`is-target-vowel`:``}" id="mLet-${n}">${e}</span>`).join(``)}
      <span class="magic-letter silent-e" id="mSilentE">e</span>
    </div>
    <div id="magicActionArea">
      <button class="btn-3d wand-btn" onclick="triggerMagicWand()">✨ Wave Magic "e" Wand!</button>
    </div>`,e&&setTimeout(()=>S(t.shortWord,!1,document.getElementById(`btnMagicAudio`)),250)}function it(){if(a.magicStep!==1)return;a.magicStep=2;let e=a.questions[a.index];te(),document.getElementById(`mSilentE`).classList.add(`landed`),setTimeout(()=>{document.getElementById(`magicArrow`).classList.add(`show`);let t=document.getElementById(`mLet-${e.vowelIdx}`);t&&t.classList.add(`glowing`)},250),setTimeout(()=>{let t=document.getElementById(`magicPic`);t&&(t.textContent=e.longEmoji),S(`${e.shortWord}... Magic e makes... ${e.longWord}!`,!1),I(`happy`,`WHOA! "${e.shortWord}" became "${e.longWord}"! Tap the matching picture!`)},600),setTimeout(()=>{let t=z([{isLong:!0,emoji:e.longEmoji,word:e.longWord},{isLong:!1,emoji:e.shortEmoji,word:e.shortWord}]),n=document.getElementById(`magicActionArea`);n&&(n.innerHTML=`
      <div style="text-align:center;">
        <div style="font-family:var(--font-display); font-weight:700; color:#5b21b6; margin-bottom:8px;">Quick Check: Tap "${e.longWord}"!</div>
        <div style="display:flex; gap:14px; justify-content:center;">
          ${t.map((e,t)=>`
            <button class="choice-card" id="mCheck-${t}" style="min-width:135px; padding:12px;" onclick="verifyMagicChoice(${t}, ${e.isLong})">
              <div style="font-size:2.9rem;">${e.emoji}</div>
              ${r.showWords?`<div style="font-family:var(--font-display); font-weight:700;">${e.word}</div>`:``}
            </button>`).join(``)}
        </div>
      </div>`)},1400)}function at(e,t){if(a.locked)return;let n=document.getElementById(`mCheck-${e}`),r=a.questions[a.index];t?(a.locked=!0,n.classList.add(`correct`),W(`Magic! "${r.longWord}" has a long ${r.vowel} sound!`),setTimeout($e,1200)):(n.classList.add(`wrong`),G(`Oops! That's "${r.shortWord}". Tap "${r.longWord}"!`),setTimeout(()=>n.classList.remove(`wrong`),500))}function ot(e){let t=a.questions[a.index];I(`idle`,`Drag the crate or tap the matching Long Vowel train car!`),document.getElementById(`gameStage`).innerHTML=`
    <div class="audio-controls">
      <button id="btnTrainAudio" class="btn-speak" onclick="speakText('${t.word}', false, this)">
        <span>🔊 Hear Cargo</span><span class="soundwave"><span></span><span></span><span></span></span>
      </button>
      <button class="btn-turtle" onclick="speakText('${t.word}', true, this)">🐢 Slow</button>
    </div>
    <div id="cargoCrate" class="cargo-crate" draggable="true"
         ondragstart="event.dataTransfer.setData('text/plain','cargo')"
         onclick="speakText('${t.word}', false)">
      <div style="font-size:3.4rem; line-height:1;">${t.emoji}</div>
      <div style="font-family:var(--font-display); font-size:1.3rem; font-weight:700;">
        ${r.showWords?R(t.word,t.vowel,t.pattern):`???`}
      </div>
    </div>
    <div class="train-track-wrap">
      <div class="train-row">
        <div class="train-engine">🚂</div>
        ${a.trainCars.map(e=>`
          <div class="train-car car-${e}" id="car-${e}"
               onclick="checkTrainSort('${e}')"
               ondragover="event.preventDefault(); this.classList.add('drag-over')"
               ondragleave="this.classList.remove('drag-over')"
               ondrop="event.preventDefault(); this.classList.remove('drag-over'); checkTrainSort('${e}')">
            <div style="font-family:var(--font-display); font-size:1.15rem; font-weight:700;">Long ${e}</div>
            <div style="font-size:0.76rem; font-weight:800; opacity:0.9;">${e===`A`?`cake`:e===`E`?`bee`:e===`I`?`kite`:e===`O`?`boat`:`moon`}</div>
            <div style="margin-top:5px; min-height:24px; font-size:1.25rem;">${(a.trainCargoMap[e]||[]).join(` `)}</div>
          </div>`).join(``)}
      </div>
    </div>
    <div id="trainFeedback" class="feedback-pill">Tap or drag into the matching train car!</div>`,e&&setTimeout(()=>S(t.word,!1,document.getElementById(`btnTrainAudio`)),250)}function st(e){if(a.locked)return;let t=a.questions[a.index],n=document.getElementById(`trainFeedback`);e===t.vowel?(a.locked=!0,a.trainCargoMap[e].push(t.emoji),ne(),n.className=`feedback-pill ok`,n.innerHTML=`🚂 Choo-choo! ${t.emoji} ${R(t.word,t.vowel,t.pattern)} is Long ${t.vowel}!`,W(`All aboard! "${t.word}" is Long ${t.vowel}!`),setTimeout($e,1200)):(n.className=`feedback-pill err`,n.textContent=`Try again! Listen to the long vowel sound!`,G())}function ct(e){let t=a.questions[a.index];I(`idle`,`Boss Round! Is it Short (Clap 👏) or Long (Stretch 👐)?`),document.getElementById(`gameStage`).innerHTML=`
    <div class="audio-controls">
      <button id="btnClapAudio" class="btn-speak" onclick="speakText('${t.word}', false, this)">
        <span>🔊 Listen</span><span class="soundwave"><span></span><span></span><span></span></span>
      </button>
      <button class="btn-turtle" onclick="speakText('${t.word}', true, this)">🐢 Slow</button>
    </div>
    <div style="text-align:center;">
      <div style="font-size:4rem; line-height:1;">${t.emoji}</div>
      <div id="clapWordReveal" style="font-family:var(--font-display); font-size:1.5rem; font-weight:700; margin-top:4px;">
        ${r.showWords?R(t.word,t.vowel,t.pattern,t.type===`short`):`👂 Listen closely!`}
      </div>
    </div>
    <div class="ear-choices">
      <button class="ear-btn ear-clap" onclick="checkClapAnswer('short')">
        <span style="font-size:3rem;">👏</span>
        <span style="font-size:1.35rem; font-weight:700;">Short Vowel — Clap!</span>
        <span style="font-size:0.85rem;">Quick sound (ship, cap, fit)</span>
      </button>
      <button class="ear-btn ear-stretch" onclick="checkClapAnswer('long')">
        <span style="font-size:3rem;">👐</span>
        <span style="font-size:1.35rem; font-weight:700;">Long Vowel — Stretch!</span>
        <span style="font-size:0.85rem;">Says its name (sheep, cape, feet)</span>
      </button>
    </div>
    <div id="clapFeedback" class="feedback-pill">Tap Clap 👏 or Stretch 👐!</div>`,e&&setTimeout(()=>S(t.word,!1,document.getElementById(`btnClapAudio`)),250)}function lt(e){if(a.locked)return;let t=a.questions[a.index],n=document.getElementById(`clapFeedback`);e===t.type?(a.locked=!0,document.getElementById(`clapWordReveal`).innerHTML=R(t.word,t.vowel,t.pattern,t.type===`short`),n.className=`feedback-pill ok`,n.innerHTML=`✅ ${t.type===`short`?`👏 Short`:`👐 Long`} Vowel! (${t.word} vs. ${t.contrast})`,W(`Great ears! "${t.word}" is a ${t.type} vowel!`),setTimeout($e,1350)):(n.className=`feedback-pill err`,n.textContent=`Listen one more time! Is the vowel quick or stretched?`,G())}function ut(e,t,r){let i=null;n.completedSteps.includes(e)||n.completedSteps.push(e),e<5&&n.unlockedStep<e+1&&(n.unlockedStep=e+1,i=e+1),n.lifetimeStars+=3,n.spendableStars+=3,s(),Ze={stepNum:e,starsEarned:t+3,bonuses:r,newlyUnlockedStep:i},re(),E(90);let a=document.getElementById(`chestModal`);document.getElementById(`chestModalBody`).innerHTML=`
    <h2 style="font-family:var(--font-display); font-size:1.85rem; color:#0f172a; margin-bottom:6px;">
      ${e===5?`👑 Grand Quest Champion!`:`🎉 Step ${e} Complete!`}
    </h2>
    <p style="font-weight:800; color:#475569; margin-bottom:10px;">
      You earned <strong style="color:#d97706;">${Ze.starsEarned} ⭐</strong>!
    </p>
    ${i?`<div class="unlock-banner">🔓 Step ${i}: ${ae[i-1].name} Unlocked!</div>`:``}
    <button id="modalChestBtn" class="chest-btn" onclick="openModalTreasureChest()">🧰</button>
    <div id="modalChestArea" style="font-family:var(--font-display); color:#7c3aed; font-weight:700;">
      ✨ Tap the wiggling Treasure Chest for a surprise sticker! ✨
    </div>
  `,a.classList.add(`open`)}function dt(){let e=document.getElementById(`modalChestBtn`);if(!e||e.classList.contains(`opened`))return;e.classList.add(`opened`),e.textContent=`🎁`,re(),E(110);let t=L.filter(e=>!n.stickers.includes(e.id)),r=t.length?t[Math.floor(Math.random()*t.length)]:L[Math.floor(Math.random()*L.length)],i=!n.stickers.includes(r.id);i&&(n.stickers.push(r.id),s());let a=Ze,o=a&&a.newlyUnlockedStep?`<button class="btn-3d btn-emerald" onclick="closeChestAndStart(${a.newlyUnlockedStep})">Start Step ${a.newlyUnlockedStep} ➡️</button>`:`<button class="btn-3d btn-gold" onclick="closeChestAndGo('trophy')">🏆 Trophy Room</button>`;document.getElementById(`modalChestArea`).innerHTML=`
    <div style="background:#fefce8; border:3px solid #fbbf24; border-radius:20px; padding:12px; margin:10px 0;">
      <div style="font-size:3.5rem; line-height:1.1;">${r.icon}</div>
      <div style="font-size:1.3rem; color:#92400e;">${r.name}</div>
      <div style="font-size:0.85rem; color:#10b981;">${i?`✨ NEW Sticker Unlocked!`:`⭐ Bonus Sticker!`}</div>
    </div>
    <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:12px;">
      ${o}
      <button class="btn-3d btn-white" onclick="closeChestAndGo('home')">🗺️ Adventure Map</button>
    </div>
  `}function ft(e){document.getElementById(`chestModal`).classList.remove(`open`),Lt(e)}function pt(e){document.getElementById(`chestModal`).classList.remove(`open`),V(e)}var VQ_BADGES={A:{id:`A`,title:`Long A Explorer`,icon:`🎂`,desc:`Mastered a_e, ai & ay!`},E:{id:`E`,title:`Long E Star`,icon:`🐝`,desc:`Mastered ee, ea, e_e & -y!`},I:{id:`I`,title:`Long I Ace`,icon:`🪁`,desc:`Mastered i_e, igh, ie & -y!`},O:{id:`O`,title:`Long O Captain`,icon:`⛵`,desc:`Mastered o_e, oa & ow!`},U:{id:`U`,title:`Long U Astronaut`,icon:`🚀`,desc:`Mastered u_e, oo & ue!`}},VQ_MAPS={A:[{id:`a_e`,label:`a_e`,title:`Magic "e"`,cue:`"ā"`,tip:`Magic e jumps over one letter so a says its name ("ā")!`,matrixId:null,words:[{word:`cake`,emoji:`🎂`,onset:`c`},{word:`snake`,emoji:`🐍`,onset:`sn`},{word:`gate`,emoji:`⛩️`,onset:`g`},{word:`cape`,emoji:`🦸`,onset:`c`},{word:`tape`,emoji:`📼`,onset:`t`},{word:`lake`,emoji:`🌊`,onset:`l`}]},{id:`ai`,label:`ai`,title:`Team ai`,cue:`"ay"`,tip:`ai says Long A ("ay") in the middle of a word!`,matrixId:`ai`,words:[]},{id:`ay`,label:`ay`,title:`Team ay`,cue:`"ay"`,tip:`ay says Long A ("ay") at the end of a word!`,matrixId:null,words:[{word:`play`,emoji:`🎮`,onset:`pl`},{word:`day`,emoji:`☀️`,onset:`d`},{word:`tray`,emoji:`🍽️`,onset:`tr`},{word:`hay`,emoji:`🌾`,onset:`h`},{word:`say`,emoji:`💬`,onset:`s`},{word:`way`,emoji:`🛣️`,onset:`w`}]}],E:[{id:`ee`,label:`ee`,title:`Team ee`,cue:`"ee"`,tip:`Double ee says Long E ("ee") like bee and tree!`,matrixId:`ee`,words:[]},{id:`ea`,label:`ea`,title:`Team ea`,cue:`"ee"`,tip:`ea often teams up to say Long E ("ee")!`,matrixId:null,words:[{word:`leaf`,emoji:`🍃`,onset:`l`},{word:`seal`,emoji:`🦭`,onset:`s`},{word:`tea`,emoji:`🍵`,onset:`t`},{word:`eat`,emoji:`🍽️`,onset:``},{word:`read`,emoji:`📖`,onset:`r`},{word:`beach`,emoji:`🏖️`,onset:`b`}]},{id:`e_e`,label:`e_e`,title:`Magic "e"`,cue:`"ee"`,tip:`Magic e makes the first e say its name ("ee")!`,matrixId:null,words:[{word:`Pete`,emoji:`🧑`,onset:`P`},{word:`these`,emoji:`👉`,onset:`th`},{word:`theme`,emoji:`🎨`,onset:`th`},{word:`eve`,emoji:`🌆`,onset:``},{word:`athlete`,emoji:`🏃`,onset:`athl`}]},{id:`-y`,label:`-y`,title:`Ending -y`,cue:`"ee"`,tip:`At the end of a longer word, y says Long E ("ee")!`,matrixId:null,words:[{word:`happy`,emoji:`😊`,onset:`happ`},{word:`baby`,emoji:`👶`,onset:`bab`},{word:`sunny`,emoji:`☀️`,onset:`sunn`},{word:`puppy`,emoji:`🐶`,onset:`pupp`},{word:`bunny`,emoji:`🐰`,onset:`bunn`},{word:`pony`,emoji:`🐴`,onset:`pon`}]}],I:[{id:`i_e`,label:`i_e`,title:`Magic "e"`,cue:`"eye"`,tip:`Magic e makes i say its name ("eye") like bike and kite!`,matrixId:`i_e`,words:[]},{id:`igh`,label:`igh`,title:`Team igh`,cue:`"eye"`,tip:`Silent gh! Together, igh says Long I ("eye")!`,matrixId:null,words:[{word:`night`,emoji:`🌃`,onset:`n`},{word:`light`,emoji:`💡`,onset:`l`},{word:`high`,emoji:`🦅`,onset:`h`},{word:`right`,emoji:`➡️`,onset:`r`},{word:`bright`,emoji:`✨`,onset:`br`}]},{id:`ie`,label:`ie`,title:`Team ie`,cue:`"eye"`,tip:`ie at the end says Long I ("eye") like pie and tie!`,matrixId:null,words:[{word:`pie`,emoji:`🥧`,onset:`p`},{word:`tie`,emoji:`👔`,onset:`t`},{word:`lie`,emoji:`🤥`,onset:`l`},{word:`fries`,emoji:`🍟`,onset:`fr`},{word:`flies`,emoji:`🦋`,onset:`fl`}]},{id:`-y`,label:`-y`,title:`Ending -y`,cue:`"eye"`,tip:`In a short 1-syllable word, y says Long I ("eye")!`,matrixId:null,words:[{word:`fly`,emoji:`🪰`,onset:`fl`},{word:`sky`,emoji:`☁️`,onset:`sk`},{word:`cry`,emoji:`😢`,onset:`cr`},{word:`dry`,emoji:`🌵`,onset:`dr`},{word:`try`,emoji:`💪`,onset:`tr`},{word:`my`,emoji:`🙋`,onset:`m`}]}],O:[{id:`o_e`,label:`o_e`,title:`Magic "e"`,cue:`"oh"`,tip:`Magic e makes o say its name ("oh") like nose and home!`,matrixId:null,words:[{word:`nose`,emoji:`👃`,onset:`n`},{word:`bone`,emoji:`🦴`,onset:`b`},{word:`rose`,emoji:`🌹`,onset:`r`},{word:`home`,emoji:`🏠`,onset:`h`},{word:`hope`,emoji:`🌟`,onset:`h`},{word:`note`,emoji:`🎵`,onset:`n`}]},{id:`oa`,label:`oa`,title:`Team oa`,cue:`"oh"`,tip:`oa says Long O ("oh") in the middle of a word!`,matrixId:`oa`,words:[]},{id:`ow`,label:`ow`,title:`Team ow`,cue:`"oh"`,tip:`ow at the end often says Long O ("oh") like snow!`,matrixId:null,words:[{word:`snow`,emoji:`❄️`,onset:`sn`},{word:`bow`,emoji:`🎀`,onset:`b`},{word:`row`,emoji:`🚣`,onset:`r`},{word:`grow`,emoji:`🌱`,onset:`gr`},{word:`slow`,emoji:`🐢`,onset:`sl`},{word:`yellow`,emoji:`💛`,onset:`yell`}]}],U:[{id:`u_e`,label:`u_e`,title:`Magic "e"`,cue:`"yoo"`,tip:`Magic e makes u say its name like cube and tube!`,matrixId:null,words:[{word:`tube`,emoji:`🧪`,onset:`t`},{word:`cube`,emoji:`🧊`,onset:`c`},{word:`cute`,emoji:`🐶`,onset:`c`},{word:`mule`,emoji:`🫏`,onset:`m`},{word:`tune`,emoji:`🎶`,onset:`t`}]},{id:`oo`,label:`oo`,title:`Team oo`,cue:`"oo"`,tip:`Long oo says /uː/ like moon and boot (not book)!`,matrixId:`oo`,words:[]},{id:`ue`,label:`ue`,title:`Team ue`,cue:`"oo"`,tip:`ue at the end says Long U ("oo") like blue and glue!`,matrixId:null,words:[{word:`blue`,emoji:`🔵`,onset:`bl`},{word:`glue`,emoji:`🧴`,onset:`gl`},{word:`true`,emoji:`✅`,onset:`tr`},{word:`clue`,emoji:`🔍`,onset:`cl`},{word:`tissue`,emoji:`🧻`,onset:`tiss`}]}]},activePatternByVowel={A:`a_e`,E:`ee`,I:`i_e`,O:`o_e`,U:`u_e`},recentVowelBadge=null;
function getActivePattern(e){let t=VQ_MAPS[e]||[],n=activePatternByVowel[e];return t.find(e=>e.id===n)||t[0]}
function getPatternGoal(e){let t=e.matrixId?Z(e.matrixId).length:e.words.length;return Math.min(mt,t)}
function getPatternProgress(e,t){return t.matrixId?xt(t.matrixId):t.words.filter(r=>n.filledPatternWords.includes(`${e}:${t.id}:${r.word}`)).length}
function isPatternDone(e,t){return n.completedLongPatterns.includes(`${e}:${t.id}`)||getPatternProgress(e,t)>=getPatternGoal(t)}
function isPatternUnlocked(e,t){let i=VQ_MAPS[e]||[],a=i[t];return!a?!1:r.unlockAll||t<=(n.unlockedPatternIdx[e]||0)||isPatternDone(e,a)}
function areAllPatternsDone(e){return(VQ_MAPS[e]||[]).every(t=>isPatternDone(e,t))}
function checkPatternCompletion(e,t){let r=VQ_MAPS[e]||[],i=r.findIndex(e=>e.id===t.id);if(i===-1)return;if(getPatternProgress(e,t)>=getPatternGoal(t)){let a=`${e}:${t.id}`;if(!n.completedLongPatterns.includes(a)){n.completedLongPatterns.push(a);if(i+1<r.length&&(n.unlockedPatternIdx[e]||0)<i+1){n.unlockedPatternIdx[e]=i+1;let o=r[i+1];g(),E(45),N(`🌿`,`New branch unlocked: ${o.label}!`,`success`,3400)}}if(areAllPatternsDone(e)){(n.vowelStageUnlocked[e]||1)<3&&(n.vowelStageUnlocked[e]=3);if(!n.vowelAchievements.includes(e)){n.vowelAchievements.push(e),n.lifetimeStars+=5,n.spendableStars+=5,recentVowelBadge=e,re(),E(120),N(`🏅`,`${VQ_BADGES[e].title} Unlocked! +5 ⭐`,`success`,4500),S(`Awesome! You unlocked the ${VQ_BADGES[e].title} badge!`,!1)}}s()}}
function selectLongPattern(e,t){let i=VQ_MAPS[e]||[],a=i.findIndex(e=>e.id===t);if(a===-1)return;if(!isPatternUnlocked(e,a)){let o=i[a-1];_(),S(`Finish ${o?o.label:`the earlier form`} first to unlock ${i[a].label}!`,!1);return}h(),activePatternByVowel[e]=t,St(),Q()}
function revealPatternWord(e,t,r,i=!0){let a=VQ_MAPS[e].find(e=>e.id===t);if(!a)return;let o=a.words.find(e=>e.word===r);if(!o)return;let c=`${e}:${t}:${r}`;Y={c:o.onset||o.word[0],v:a.label,word:o.word,emoji:o.emoji},n.filledPatternWords.includes(c)?i&&h():(n.filledPatternWords.push(c),n.lifetimeStars++,n.spendableStars++,te(),E(18),s(),checkPatternCompletion(e,a)),Q(c),i&&S(`${o.word}`,!1)}
function highlightVowelOnly(e,t,n){let r=e.toLowerCase(),i=t.toLowerCase(),a=n?`vf-hl vf-short`:`vf-hl vf-long`,o=e=>`<span class="${a}">${e}</span>`;if(n){let t=r.indexOf(i);return t===-1?e:e.slice(0,t)+o(e[t])+e.slice(t+1)}let s=({a:[`ai`,`ay`],e:[`ee`,`ea`],i:[`igh`,`ie`],o:[`oa`,`ow`],u:[`oo`,`ue`]})[i]||[];for(let t of s){let n=r.indexOf(t);if(n!==-1)return e.slice(0,n)+o(e.slice(n,n+t.length))+e.slice(n+t.length)}let c=new RegExp(`(${i})([^aeiou]{1,2})(e)(s?)$`,`i`),l=e.match(c);if(l){let t=l.index;return e.slice(0,t)+o(l[1])+l[2]+o(l[3])+l[4]}if((i===`e`||i===`i`)&&r.endsWith(`y`))return e.slice(0,-1)+o(e.slice(-1));let u=r.indexOf(i);return u===-1?e:e.slice(0,u)+o(e[u])+e.slice(u+1)}
function setHighlightStage(e){h(),n.highlightStage=e,s(),Q()}
function toggleAutoFade(){h(),n.autoFade=!n.autoFade,s(),Q()}
function applyTextDisplayPrefs(){let b=document.body,v=Math.max(0,Math.min(100,Number(n.letterSpaceVal)||0)),sz=n.textSize||`normal`;if(b){b.classList.toggle(`vq-spaced`,v>0);b.classList.toggle(`vq-text-lg`,sz===`large`);b.classList.toggle(`vq-text-xl`,sz===`xl`);let root=document.documentElement;if(root&&root.style){let ls=(v/100*.3).toFixed(3),ws=(v/100*.45).toFixed(3),gap=Math.round(10+v/100*18),hlPad=Math.round(4+v/100*5),extra=Math.round(v/100*88+(sz===`xl`?54:sz===`large`?28:0));root.style.setProperty(`--vq-ls`,`${ls}em`);root.style.setProperty(`--vq-ws`,`${ws}em`);root.style.setProperty(`--vq-gap`,`${gap}px`);root.style.setProperty(`--vq-hl-pad`,`${hlPad}px`);root.style.setProperty(`--vq-card-extra`,`${extra}px`)}}let sl=document.getElementById(`spaceSlider`);sl&&(sl.value=v);let sb=document.getElementById(`spaceValBadge`);sb&&(sb.textContent=`${v}%`);document.querySelectorAll(`.inline-space-slider`).forEach(el=>{el.value=v});document.querySelectorAll(`.inline-space-val`).forEach(el=>{el.textContent=`${v}%`});[`normal`,`large`,`xl`].forEach(s=>{let el=document.getElementById(`ts-${s}`);el&&el.classList.toggle(`active`,sz===s)})}
function setLetterSpacing(val){n.letterSpaceVal=Math.max(0,Math.min(100,Number(val)||0)),applyTextDisplayPrefs(),s()}
function setTextSize(e){h(),n.textSize=[`normal`,`large`,`xl`].includes(e)?e:`normal`,applyTextDisplayPrefs(),s(),i===`chart`&&Q()}
function cycleTextSize(){let order=[`normal`,`large`,`xl`],cur=order.indexOf(n.textSize||`normal`);setTextSize(order[(cur+1)%order.length])}
function renderClarityControls(){let sz=n.textSize||`normal`,v=Number(n.letterSpaceVal)||0,szLbl=sz===`xl`?`🔍 Size: XL`:sz===`large`?`🔍 Size: Large`:`🔍 Size: Normal`;return`<div class="clarity-slider-pill" title="Slide to adjust space between letters"><span>↔️</span><input class="inline-space-slider" type="range" min="0" max="100" step="5" value="${v}" oninput="setLetterSpacing(parseInt(this.value, 10))" aria-label="Letter Spacing" /><span class="inline-space-val">${v}%</span></div><button class="ctrl-toggle ${sz!==`normal`?`on`:``}" onclick="cycleTextSize()" title="Enlarge reading letters">${szLbl}</button>`}
function renderLongVowelMindMap(e,t=!1){let i=VQ_MAPS[e]||[],a=VQ_BADGES[e],o=n.vowelAchievements.includes(e),s=i.filter(t=>isPatternDone(e,t)).length,c=getActivePattern(e),l=ie[e]||`#3b82f6`;return`
  <div class="mindmap-card ${o?`is-mastered`:``}" style="--v-col:${l}">
    <div class="mindmap-head">
      <div class="mindmap-title-row">
        <span class="mindmap-title">🌿 Long ${e} Spelling Map</span>
        <span class="goal-pill" style="font-size:0.78rem; padding:3px 10px;">${s} / ${i.length} Forms</span>
      </div>
      <div class="mindmap-badge-chip ${o?`earned`:``}">
        <span>${o?a.icon:`🏅`}</span>
        <span>${o?`${a.title} ✅`:`Unlock: ${a.title}`}</span>
      </div>
      <button class="btn-3d btn-white btn-sm" onclick="openExtractForVowel('${e}', 'detective')" title="Practice finding Long ${e} letters inside words">🔍 Extract Long ${e}</button>
    </div>
    ${recentVowelBadge===e&&o?`<div class="achievement-unlock-banner">🎉 Achievement Unlocked! <strong>${a.icon} ${a.title}</strong> — ${a.desc} (+5 ⭐)</div>`:``}
    <div class="mindmap-tree">
      <div class="mindmap-hub" style="background:${l}">
        <div class="hub-letter">Long ${e}</div>
        <div class="hub-sound">${i[0]?i[0].cue:``}</div>
      </div>
      <div class="mindmap-branches">
        ${i.map((a,o)=>{let s=isPatternDone(e,a),u=isPatternUnlocked(e,o),d=!t&&c&&c.id===a.id,f=getPatternProgress(e,a),p=getPatternGoal(a),m=a.matrixId?(Z(a.matrixId)[0]&&Z(a.matrixId)[0].cells[a.matrixId]||[]):a.words[0]?[a.words[0].word,a.words[0].emoji]:[];return`
          <div class="mm-branch-row ${u?`is-open`:`is-locked`} ${s?`is-done`:``} ${d?`is-active`:``}">
            <div class="mm-connector" aria-hidden="true">
              <span class="mm-line"></span>
              <span class="mm-dot">${s?`✓`:u?`•`:`🔒`}</span>
            </div>
            <button class="mm-node ${u?`unlocked`:`locked`} ${s?`done`:``} ${d?`active`:``}"
                    onclick="${t?`jumpToPatternFromMap('${e}', '${a.id}')`:`selectLongPattern('${e}', '${a.id}')`}">
              <div class="mm-node-top">
                <span class="mm-pat-pill">${u?a.label:`🔒 ???`}</span>
                <span class="mm-state-tag">${s?`✅ Done`:u?`▶ Ready`:`🔒 Locked`}</span>
              </div>
              ${u?`<div class="mm-node-mid">
                    <span class="mm-node-title">${a.title}</span>
                    ${m.length?`<span class="mm-example">${m[1]} ${R(m[0],e,a.id==='ey'||a.id==='iy'?'-y':a.id)}</span>`:``}
                  </div>
                  <div class="mm-progress-bar">
                    <div class="mm-progress-fill" style="width:${Math.min(100,Math.round(f/p*100))}%"></div>
                  </div>
                  <div class="mm-progress-txt">${Math.min(f,p)} / ${p} words</div>`
                :`<div class="mm-locked-hint">Finish ${i[o-1].label} to expand!</div>`}
            </button>
          </div>`}).join(``)}
      </div>
    </div>
  </div>`}
function jumpToPatternFromMap(e,t){let n=v.findIndex(t=>t.vowel===e);if(n===-1)return;if(!_t(n)){_(),S(`Finish ${v[n-1].name} first to unlock ${v[n].name}!`,!1);return}let i=VQ_MAPS[e]||[],a=i.findIndex(e=>e.id===t);if(a!==-1&&!isPatternUnlocked(e,a)){_(),S(`Finish ${i[a-1].label} first to unlock ${i[a].label}!`,!1);return}h(),q=n,J=2,activePatternByVowel[e]=t,ht(`long`),St(),Q()}
var exState={mode:`detective`,vowel:`A`,items:[],index:0,foundIdx:[],solved:!1,roundStars:0,finished:!1};
function getLongVowelIndices(word,vowel,pattern){let low=word.toLowerCase(),v=vowel.toLowerCase();if(pattern===`-y`||pattern===`ey`||pattern===`iy`)return low.endsWith(`y`)?[word.length-1]:[];if(pattern&&pattern.includes(`_`)){let re=new RegExp(`(${v})([^aeiou]{1,2})(e)(s?)$`,`i`),m=word.match(re);if(m)return[m.index,m.index+1+m[2].length];let i1=low.indexOf(v);if(i1!==-1&&low.endsWith(`e`))return[i1,word.length-1]}if(pattern){let idx=low.indexOf(pattern.toLowerCase());if(idx!==-1)return Array.from({length:pattern.length},(_,k)=>idx+k)}let i0=low.indexOf(v);return i0===-1?[]:[i0]}
function buildExtractionBank(vk,mode=`detective`){let out=[],seen=new Set;(VQ_MAPS[vk]||[]).forEach(p=>{if(mode===`bridge`&&!p.id.includes(`_`))return;let list=p.matrixId?Z(p.matrixId).map(row=>({word:row.cells[p.matrixId][0],emoji:row.cells[p.matrixId][1]})):p.words;list.forEach(w=>{let k=`${vk}:${p.id}:${w.word.toLowerCase()}`;if(seen.has(k))return;let idx=getLongVowelIndices(w.word,vk,p.id);if(!idx.length)return;seen.add(k),out.push({word:w.word,emoji:w.emoji,vowel:vk,pattern:p.id,patternLabel:p.label,indices:idx})})});return out}
function initExtractRound(mode=exState.mode,vk=v[q].vowel){exState.mode=mode,exState.vowel=vk;let bank=buildExtractionBank(vk,mode),picked=z(bank);exState.items=Array.from({length:6},(_,idx)=>picked[idx%picked.length]);exState.index=0,exState.foundIdx=[],exState.solved=!1,exState.roundStars=0,exState.finished=!1}
function openExtractForVowel(vk,mode=`detective`){let idx=v.findIndex(e=>e.vowel===vk);if(idx===-1)return;if(!_t(idx)){_(),S(`Finish ${v[idx-1].name} first to unlock ${v[idx].name}!`,!1);return}if(!r.unlockAll&&vt(vk)<3&&!areAllPatternsDone(vk)){_(),S(`Complete all Long ${vk} forms first to unlock Extract ${vk}!`,!1);return}h(),q=idx,J=3,initExtractRound(mode,vk),ht(`long`)}
function openLongForCurrentVowel(){let a=v[q];if(!r.unlockAll&&vt(a.vowel)<2){_(),S(`Fill 4 ${a.shortLabel} blends first to unlock Long ${a.vowel}!`,!1);return}h(),J=Math.max(2,Math.min(vt(a.vowel),5)),K=`long`,[`alpha`,`short`,`long`].forEach(t=>{let el=document.getElementById(`chartTab-${t}`);el&&el.classList.toggle(`active`,t===`long`)}),St(),Q()}
function setExtractMode(mode){h(),initExtractRound(mode,v[q].vowel),Q()}
function nextExtractQuestion(){h();let vk=v[q].vowel;if(exState.index+1>=exState.items.length){exState.finished=!0;let key=`${vk}:${exState.mode}`;n.completedExtracts.includes(key)||n.completedExtracts.push(key),(n.vowelStageUnlocked[vk]||1)<4&&(n.vowelStageUnlocked[vk]=4),re(),E(80),s(),Q()}else exState.index++,exState.foundIdx=[],exState.solved=!1,Q()}
function tapDetectiveLetter(idx){if(exState.solved)return;let item=exState.items[exState.index],fb=document.getElementById(`exFeedback`);if(item.indices.includes(idx)){if(!exState.foundIdx.includes(idx)){exState.foundIdx.push(idx),h()}if(item.indices.every(i=>exState.foundIdx.includes(i))){exState.solved=!0,exState.roundStars++,n.lifetimeStars++,n.spendableStars++,g(),E(30),s(),Q(),S(item.word,!1)}else Q()}else{_();let tile=document.getElementById(`exTile-${idx}`);tile&&(tile.classList.remove(`tile-wrong`),tile.offsetWidth,tile.classList.add(`tile-wrong`)),fb&&(fb.className=`feedback-pill err`,fb.textContent=`Oops! "${item.word[idx]}" is not the long vowel — try another letter!`)}}
function tapBridgeLetter(idx){if(exState.solved)return;let item=exState.items[exState.index],targetIdx=item.indices[0],silentIdx=item.indices[1],fb=document.getElementById(`exFeedback`);if(idx===targetIdx){exState.solved=!0,exState.foundIdx=[targetIdx,silentIdx],exState.roundStars++,n.lifetimeStars++,n.spendableStars++,te(),E(35),s(),Q(),S(`Magic e makes ${item.vowel} say its name! ${item.word}!`,!1)}else if(idx===silentIdx){h(),fb&&(fb.className=`feedback-pill`,fb.textContent=`That is Magic "e"! Now tap the vowel it jumps to!`)}else{_();let tile=document.getElementById(`exTile-${idx}`);tile&&(tile.classList.remove(`tile-wrong`),tile.offsetWidth,tile.classList.add(`tile-wrong`)),fb&&(fb.className=`feedback-pill err`,fb.textContent=`Not "${item.word[idx]}"! Tap the vowel before the consonant!`)}}
function tapSortBranch(patId){if(exState.solved)return;let item=exState.items[exState.index],fb=document.getElementById(`exFeedback`);if(patId===item.pattern){exState.solved=!0,exState.roundStars++,n.lifetimeStars++,n.spendableStars++,g(),E(30),s(),Q(),S(`Yes! ${item.word} uses ${item.patternLabel}!`,!1)}else{_();let btn=document.getElementById(`exBranch-${patId}`);btn&&(btn.classList.remove(`wrong-shake`),btn.offsetWidth,btn.classList.add(`wrong-shake`)),fb&&(fb.className=`feedback-pill err`,fb.textContent=`Look closely at the letters inside "${item.word}" and try again!`)}}
function tapBuilderChip(patId){if(exState.solved)return;let item=exState.items[exState.index],fb=document.getElementById(`exFeedback`);if(patId===item.pattern){exState.solved=!0,exState.roundStars++,n.lifetimeStars++,n.spendableStars++,g(),E(30),s(),Q(),S(item.word,!1)}else{_();let btn=document.getElementById(`exChip-${patId}`);btn&&(btn.classList.remove(`wrong-shake`),btn.offsetWidth,btn.classList.add(`wrong-shake`)),fb&&(fb.className=`feedback-pill err`,fb.textContent=`Not "${patId}"! Listen to "${item.word}" and try another team!`)}}
function renderVowelExtractStage(a,o){let vk=a.vowel;(exState.vowel!==vk||!exState.items.length)&&initExtractRound(exState.mode,vk);let modes=[{id:`detective`,label:`🔍 Vowel Detective`},{id:`bridge`,label:`🪄 Magic "e" Bridge`},{id:`sort`,label:`🌿 Branch Sort`},{id:`builder`,label:`🔄 Team Builder`}],doneModes=modes.filter(m=>n.completedExtracts.includes(`${vk}:${m.id}`)).length,canAdvance=r.unlockAll||o>=4||doneModes>=1,topBar=`
  <div class="extract-top-bar">
    <div class="ctrl-pill-group" role="group" aria-label="Long ${vk} Extraction Exercises">
      ${modes.map(m=>{let md=n.completedExtracts.includes(`${vk}:${m.id}`);return`<button class="ctrl-pill ${exState.mode===m.id?`active`:``}" onclick="setExtractMode('${m.id}')">${md?`✅ `:``}${m.label}</button>`}).join(``)}
    </div>
    <div class="bar-group">
      ${renderClarityControls()}
    </div>
  </div>`,stageInner=``;
  if(exState.finished){stageInner=`
    <div class="extract-stage">
      <div style="font-size:4rem; line-height:1;">🏆</div>
      <h2 style="font-family:var(--font-display); font-size:1.7rem; color:#0f172a;">Long ${vk} Vowel Detective!</h2>
      <p style="font-weight:800; color:#475569;">You extracted 6 Long ${vk} words and earned <strong style="color:#d97706;">+${exState.roundStars} ⭐</strong>!</p>
      <div class="bar-group" style="justify-content:center; margin-top:8px;">
        <button class="btn-3d btn-white" onclick="setExtractMode('${exState.mode}')">🔄 Practice Again</button>
        <button class="btn-3d btn-purple" onclick="setExtractMode('${modes[(modes.findIndex(m=>m.id===exState.mode)+1)%modes.length].id}')">Try Next Long ${vk} Exercise ➡️</button>
        <button class="btn-3d btn-emerald" onclick="selectVowelStage(4)">Next: Read ${a.name} Sentences ➡️</button>
      </div>
    </div>`}else{
    let item=exState.items[exState.index],dots=Array.from({length:6},(_,idx)=>`<div class="prog-dot ${idx<exState.index?`done`:idx===exState.index?`current`:``}">${idx<exState.index?`⭐`:idx+1}</div>`).join(``),audioRow=`
      <div class="audio-controls">
        <button class="btn-speak" style="padding:8px 16px; font-size:0.95rem;" onclick="speakText('${item.word}', false, this)"><span>🔊 Hear Word</span><span class="soundwave"><span></span><span></span><span></span></span></button>
        <button class="btn-turtle" style="padding:8px 13px; font-size:0.92rem;" onclick="speakText('${item.word}', true, this)">🐢 Slower</button>
        <button class="btn-mic" onclick="startSpeechCheck('${item.word}', 'word', this)">🎤 Say It!</button>
      </div>`,bodyHtml=``;
    if(exState.mode===`detective`){
      bodyHtml=`
        <div class="ex-prompt">🔍 Tap ONLY the letters that make the <strong>Long ${vk}</strong> sound!</div>
        <div class="ex-emoji">${item.emoji}</div>
        ${audioRow}
        <div class="ex-tiles-row">
          ${item.word.split(``).map((ch,idx)=>{let found=exState.foundIdx.includes(idx);return`<button id="exTile-${idx}" class="ex-letter-tile ${found?`tile-found`:``}" onclick="tapDetectiveLetter(${idx})">${ch}</button>`}).join(``)}
        </div>
        <div id="exFeedback" class="feedback-pill ${exState.solved?`ok`:``}">${exState.solved?`✅ Yes! "${item.patternLabel}" makes the Long ${vk} sound in "${item.word}"! +1 ⭐`:`Tap ${item.indices.length} vowel letter${item.indices.length>1?`s`:``} (${exState.foundIdx.length} / ${item.indices.length} found)`}</div>`;
    }else if(exState.mode===`bridge`){
      let silentIdx=item.indices[1],targetIdx=item.indices[0];
      bodyHtml=`
        <div class="ex-prompt">🪄 Magic <strong>"e"</strong> is glowing! Tap the <strong>Long ${vk}</strong> vowel it jumps to!</div>
        <div class="ex-emoji">${item.emoji}</div>
        ${audioRow}
        <div class="ex-bridge-wrap">
          <svg class="ex-bridge-svg ${exState.solved?`show`:``}" viewBox="0 0 220 56" aria-hidden="true">
            <path class="ex-bridge-path" d="M 176 48 Q 112 -4 52 44" fill="none" stroke="#ef4444" stroke-width="5.5" stroke-linecap="round"/>
            <polygon points="45,47 52,32 62,43" fill="#ef4444"/>
          </svg>
          <div class="ex-tiles-row">
            ${item.word.split(``).map((ch,idx)=>{let isSilent=idx===silentIdx,isFound=exState.solved&&idx===targetIdx;return`<button id="exTile-${idx}" class="ex-letter-tile ${isSilent?`tile-magic-e`:``} ${isFound?`tile-found`:``}" onclick="tapBridgeLetter(${idx})">${ch}</button>`}).join(``)}
          </div>
        </div>
        <div id="exFeedback" class="feedback-pill ${exState.solved?`ok`:``}">${exState.solved?`🪄 Bridge connected! Magic "e" makes "${item.word[targetIdx]}" say Long ${vk} in "${item.word}"! +1 ⭐`:`Tap the partner vowel that Magic "e" helps!`}</div>`;
    }else if(exState.mode===`sort`){
      let branches=VQ_MAPS[vk]||[];
      bodyHtml=`
        <div class="ex-prompt">🌿 Which <strong>Long ${vk}</strong> spelling branch matches this word?</div>
        <div class="ex-emoji">${item.emoji}</div>
        <div class="ex-word-plain">${exState.solved?R(item.word,vk,item.pattern):item.word}</div>
        ${audioRow}
        <div class="ex-branch-grid">
          ${branches.map(b=>`<button id="exBranch-${b.id}" class="ex-branch-btn ${exState.solved&&b.id===item.pattern?`correct`:``}" style="--v-col:${ie[vk]}" onclick="tapSortBranch('${b.id}')"><span class="ex-branch-label">${b.label}</span><span class="ex-branch-sub">${b.title}</span></button>`).join(``)}
        </div>
        <div id="exFeedback" class="feedback-pill ${exState.solved?`ok`:``}">${exState.solved?`✅ Spot on! "${item.word}" belongs on the "${item.patternLabel}" branch! +1 ⭐`:`Look inside "${item.word}" and tap its Long ${vk} branch!`}</div>`;
    }else{
      let branches=VQ_MAPS[vk]||[],frameHtml=``;
      if(exState.solved){frameHtml=R(item.word,vk,item.pattern)}else if(item.pattern.includes(`_`)){let i0=item.indices[0],i1=item.indices[1];frameHtml=item.word.slice(0,i0)+`<span class="ex-blank">_</span>`+item.word.slice(i0+1,i1)+`<span class="ex-blank">_</span>`+item.word.slice(i1+1)}else{let i0=item.indices[0],iEnd=item.indices[item.indices.length-1]+1;frameHtml=item.word.slice(0,i0)+`<span class="ex-blank">${`_`.repeat(item.indices.length)}</span>`+item.word.slice(iEnd)}
      bodyHtml=`
        <div class="ex-prompt">🔄 Pick the missing <strong>Long ${vk}</strong> spelling to complete the word!</div>
        <div class="ex-emoji">${item.emoji}</div>
        <div class="ex-word-frame">${frameHtml}</div>
        ${audioRow}
        <div class="ex-branch-grid">
          ${branches.map(b=>`<button id="exChip-${b.id}" class="ex-branch-btn ${exState.solved&&b.id===item.pattern?`correct`:``}" style="--v-col:${ie[vk]}" onclick="tapBuilderChip('${b.id}')"><span class="ex-branch-label">${b.label}</span><span class="ex-branch-sub">${b.title}</span></button>`).join(``)}
        </div>
        <div id="exFeedback" class="feedback-pill ${exState.solved?`ok`:``}">${exState.solved?`✅ Awesome! "${item.patternLabel}" completes "${item.word}"! +1 ⭐`:`Tap the spelling team that fills the blank!`}</div>`;
    }
    stageInner=`
      <div class="extract-stage">
        <div class="extract-hud">
          <span class="goal-pill">Long ${vk} Practice · Word ${exState.index+1} / 6</span>
          <div class="progress-track">${dots}</div>
        </div>
        ${bodyHtml}
        ${exState.solved?`<button class="btn-3d btn-emerald" onclick="nextExtractQuestion()">${exState.index+1>=6?`🏆 Finish Round ➡️`:`Next Word ➡️`}</button>`:``}
      </div>`}
  return`${topBar}${stageInner}
    <div class="stage-footer">
      <button class="btn-3d btn-white btn-sm" onclick="selectVowelStage(2)">⬅️ Back to Long ${vk} Map</button>
      <span class="goal-pill">🔍 Long ${vk} Exercises Done: ${doneModes} / 4</span>
      <button class="btn-3d ${canAdvance?`btn-emerald`:`btn-white`}" ${canAdvance?``:`style="opacity:0.55"`} onclick="selectVowelStage(4)">Next: Read Sentences ➡️</button>
    </div>`}
var K=`alpha`,q=0,J=1,Y={c:`B`,v:`a`,word:`bat`,emoji:`🦇`},mt=4;function ht(e=`alpha`){let tab=e===`matrix`?`short`:e;K=tab,tab===`short`&&(J=1),tab===`long`&&J<2&&(J=Math.max(2,Math.min(vt(v[q].vowel),5))),[`alpha`,`short`,`long`].forEach(t=>{let n=document.getElementById(`chartTab-${t}`);n&&n.classList.toggle(`active`,t===tab)}),St(),V(`chart`)}function gt(e){let tab=e===`matrix`?`short`:e;if(tab===`long`&&!r.unlockAll&&vt(v[q].vowel)<2){_(),S(`Fill 4 ${v[q].shortLabel} blends first to unlock Long ${v[q].vowel}!`,!1);return}h(),K=tab,tab===`short`&&(J=1),tab===`long`&&J<2&&(J=Math.max(2,Math.min(vt(v[q].vowel),5))),[`alpha`,`short`,`long`].forEach(t=>{let n=document.getElementById(`chartTab-${t}`);n&&n.classList.toggle(`active`,t===tab)}),St(),Q()}function _t(e){return r.unlockAll||e<=(n.unlockedVowelIdx||0)}function vt(e){return r.unlockAll?5:n.vowelStageUnlocked&&n.vowelStageUnlocked[e]||1}function yt(e){if(!_t(e)){_(),S(`Finish ${v[e-1].name} first to unlock ${v[e].name}!`,!1);return}h(),q!==e&&(n.highlightStage=1),q=e;let t=v[e];K===`short`?(J=1):K===`long`&&(J=Math.max(2,Math.min(vt(t.vowel),5)),J===3&&initExtractRound(exState.mode,t.vowel)),St(),Q()}function bt(e){let t=v[q];if(e===1){gt(`short`);return}!r.unlockAll&&e>vt(t.vowel)?(_(),S(`Complete the current step first!`,!1)):(h(),J=e,(e===1||e===2)&&St(),e===3&&initExtractRound(exState.mode,t.vowel),Q())}function X(){let e=v[q];if(J===1)return e.shortCol;let t=getActivePattern(e.vowel);return t&&t.matrixId?t.matrixId:e.longCol}function Z(e){return ue.filter(t=>{if(r.grade!==2&&t.grade!==1)return!1;let n=t.cells[e];return Array.isArray(n)})}function xt(e){return Z(e).filter(t=>n.filledCells.includes(`${t.c}-${e}`)).length}function St(){let e=v[q];if(J===2){let t=getActivePattern(e.vowel);if(t&&!t.matrixId){let n=t.words.find(n=>filledPatternHas(e.vowel,t.id,n.word))||t.words[0];n&&(Y={c:n.onset||n.word[0],v:t.label,word:n.word,emoji:n.emoji});return}}let t=X(),r=Z(t);if(!r.length)return;let i=r.find(e=>n.filledCells.includes(`${e.c}-${t}`))||r[0],[a,o]=i.cells[t];Y={c:i.c,v:t,word:a,emoji:o}}
function filledPatternHas(e,t,r){return n.filledPatternWords.includes(`${e}:${t}:${r}`)}
function Ct(){let e=X(),t=Z(e);for(let r of t){let t=`${r.c}-${e}`;if(!n.filledCells.includes(t))return t}return null}function wt(e){let t=v[q],r=xt(e),i=vt(t.vowel);if(J===1&&r>=mt&&i<2)n.vowelStageUnlocked[t.vowel]=2,g(),E(30),s();else if(J===2){let n=getActivePattern(t.vowel);n&&n.matrixId===e&&checkPatternCompletion(t.vowel,n)}}function Tt(e,t,r=!0){let i=ue.find(t=>t.c===e);if(!i||!Array.isArray(i.cells[t]))return;let[a,o]=i.cells[t],c=`${e}-${t}`;Y={c:e,v:t,word:a,emoji:o},n.filledCells.includes(c)?r&&h():(n.filledCells.push(c),n.lifetimeStars++,n.spendableStars++,te(),E(16),s(),wt(t)),Q(c),r&&be(e,t,a,!1)}function Et(){let e=v[q];if(J===2){let t=getActivePattern(e.vowel);if(t&&!t.matrixId){let n=t.words.find(n=>!filledPatternHas(e.vowel,t.id,n.word));if(!n){g(),S(`You practiced all words for ${t.label}! Great job!`,!1);return}revealPatternWord(e.vowel,t.id,n.word,!0);return}}let t=Ct();if(!t){g(),S(`You filled this whole table! Great job!`,!1);return}let[n,r]=t.split(`-`);Tt(n,r,!0)}function Dt(){let e=v[q];if(J===2){let t=getActivePattern(e.vowel);if(t&&!t.matrixId){let r=0;t.words.forEach(i=>{let a=`${e.vowel}:${t.id}:${i.word}`;n.filledPatternWords.includes(a)||(n.filledPatternWords.push(a),r++)}),r>0?(n.lifetimeStars+=Math.min(r,4),n.spendableStars+=Math.min(r,4),te(),E(30),s(),checkPatternCompletion(e.vowel,t)):h(),Q();return}}let t=X(),r=Z(t),i=0;r.forEach(e=>{let r=`${e.c}-${t}`;n.filledCells.includes(r)||(n.filledCells.push(r),i++)}),i>0?(n.lifetimeStars+=Math.min(i,4),n.spendableStars+=Math.min(i,4),te(),E(30),s(),wt(t)):h(),Q()}function Ot(){h();let e=v[q];if(J===2){let t=getActivePattern(e.vowel);if(t&&!t.matrixId){n.filledPatternWords=n.filledPatternWords.filter(n=>!n.startsWith(`${e.vowel}:${t.id}:`)),s(),Q();return}}let t=X();n.filledCells=n.filledCells.filter(e=>!e.endsWith(`-${t}`)),s(),Q()}function kt(e,t=[],r=[],i=`A`){let a=new Set(t.map(e=>e.toLowerCase())),o=new Set(r.map(e=>e.toLowerCase())),s=n.highlightStage||1;return e.split(` `).map(e=>{let t=e.match(/^([^a-zA-Z]*)([a-zA-Z]+)([^a-zA-Z]*)$/);if(!t)return e;let[,n,r,c]=t,l=r.toLowerCase(),u=a.has(l),d=o.has(l);if(!u&&!d)return e;if(s===1)return`<span class="word-tap ${u?`short-w`:`long-w`}" onclick="playClick(); speakText('${l}', false)">${e}</span>`;if(s===2)return`<span class="word-tap word-tap-focus" onclick="playClick(); speakText('${l}', false)">${n}${highlightVowelOnly(r,i,u)}${c}</span>`;return`<span class="word-tap word-tap-natural" onclick="playClick(); speakText('${l}', false)">${e}</span>`}).join(` `)}function At(e,t){let r=`${e}-${t}`,i=!!n.readSentences[r];n.readSentences[r]=!i,i?h():(n.lifetimeStars++,n.spendableStars++,g(),E(18));let a=[0,1,2].every(t=>n.readSentences[`${e}-${t}`]);a&&(n.vowelStageUnlocked[e]||1)<5&&(n.vowelStageUnlocked[e]=5,E(35)),!i&&a&&n.autoFade&&(n.highlightStage||1)<3&&(n.highlightStage=(n.highlightStage||1)+1,N(`✨`,n.highlightStage===2?`Stage 2: Vowel Focus! Look at just the vowel letters!`:`Stage 3: Natural Reading! Read cleanly without highlights!`,`success`,3600)),s(),Q()}function practiceStorySpeech(e,t,r){ze(t,`story`,r,()=>{n.autoFade&&(n.highlightStage||1)<3&&(n.highlightStage=(n.highlightStage||1)+1,s(),N(`✨`,n.highlightStage===2?`Stage 2: Vowel Focus unlocked!`:`Stage 3: Natural Reading unlocked!`,`success`,3600),Q())})}function jt(e){let t=v[e];n.completedVowels.includes(t.vowel)||(n.completedVowels.push(t.vowel),n.lifetimeStars+=4,n.spendableStars+=4),e+1<v.length&&(n.unlockedVowelIdx||0)<e+1&&(n.unlockedVowelIdx=e+1),re(),E(90),s(),n.completedSteps.includes(1)?e+1<v.length?(q=e+1,K=`short`,J=1,[`alpha`,`short`,`long`].forEach(x=>{let el=document.getElementById(`chartTab-${x}`);el&&el.classList.toggle(`active`,x===`short`)}),St(),Q(),S(`Amazing! Now let's explore ${v[e+1].name}!`,!1)):(Q(),S(`Hooray! You finished all five vowels!`,!1)):ut(1,5,0)}function Mt(e,t,n=!1){h(),document.querySelectorAll(`.speaking-card`).forEach(e=>e.classList.remove(`speaking-card`)),e&&e.classList.add(`speaking-card`),S(t,n,null,()=>{e&&e.classList.remove(`speaking-card`)})}function Q(e=null){let t=document.getElementById(`chartContent`),i=document.getElementById(`step1HeaderGoal`);let step1Done=n.completedSteps.includes(1);i&&(i.innerHTML=step1Done?`<button class="btn-3d btn-emerald btn-sm" onclick="startGame('listen', 2)">✅ Step 2 Unlocked ➡️</button>`:`<span class="goal-pill">🎯 Step 1: Alphabet → Short Blending → Long Vowels</span>`);if(K===`alpha`){t.innerHTML=`
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px;">
          <div style="font-family:var(--font-display); font-size:1.12rem; font-weight:700; color:#0f172a;">
            🔤 Start with the Alphabet (A–Z) — Tap any letter to hear its sound!
          </div>
          <div class="bar-group">${renderClarityControls()}</div>
        </div>
        <div class="alpha-grid">
          ${de.map(e=>`
            <div class="phonics-card ${e.vowel?`is-vowel`:``}" onclick="speakChartCard(this, '${e.speak}', false)">
              ${e.vowel?`<span class="vowel-badge">Vowel</span>`:``}
              <button class="card-slow-btn" title="Slow Turtle Speed" onclick="event.stopPropagation(); speakChartCard(this.parentElement, '${e.word}', true)">🐢</button>
              <div class="alpha-letters">${e.l}${e.l.toLowerCase()}</div>
              <div style="font-size:0.78rem; font-weight:800; color:#0284c7;">"${e.sound}"</div>
              <div class="phonics-emoji">${e.emoji}</div>
              <div class="phonics-word">${e.word}</div>
            </div>`).join(``)}
        </div>
        <div class="stage-footer">
          <span class="goal-pill">✨ Spot the 5 Vowels: A, E, I, O, U!</span>
          <button class="btn-3d btn-emerald" onclick="switchChartTab('short')">Next: Short Vowels &amp; Blending ➡️</button>
        </div>`;return}
  if(r.vowelFilter!==`ALL`){let e=v.findIndex(e=>e.vowel===r.vowelFilter);e!==-1&&_t(e)&&(q=e)}
  let a=v[q],o=vt(a.vowel);
  let unitNav=`
      <div class="unit-nav-row">
        <div class="unit-pills">
          ${v.map((e,t)=>{let r=_t(t),i=n.completedVowels.includes(e.vowel);return`
              <button class="unit-pill ${t===q?`active`:``} ${i?`done`:``} ${r?``:`locked`}"
                      onclick="selectVowelUnit(${t})">
                <span>${i?`✅`:r?`✨`:`🔒`}</span>
                <span>${K===`short`?e.shortLabel:`Long ${e.vowel}`}</span>
              </button>`}).join(``)}
        </div>
        <span style="font-family:var(--font-display); font-size:0.86rem; font-weight:700; color:#64748b;">
          ${n.completedVowels.length} / 5 Vowels Completed
        </span>
      </div>`;
  if(K===`short`){J=1;let shCard=fe.find(x=>x.vowel===a.vowel)||fe[0],col=X(),ci=le.find(x=>x.id===col)||le[0],rows=Z(col);Y.v!==col&&St();let filledCnt=xt(col),nextCell=Ct(),blendPre=Y.c.toLowerCase()+col,rem=Y.word.slice(blendPre.length),readyLong=r.unlockAll||o>=2;t.innerHTML=`${unitNav}
        <div class="short-cue-strip">
          <span class="cue-badge cue-clap">👏 ${shCard.label} — Clap Quick!</span>
          <div class="short-cue-words">
            ${shCard.words.map(w=>`<button class="short-cue-pill" onclick="speakText('short ${a.vowel.toLowerCase()}, ${w.word}', false)"><span>${w.emoji}</span><span>${R(w.word,a.vowel,w.hl,!0)}</span></button>`).join(``)}
          </div>
        </div>
        <div class="blend-spotlight">
          <div class="blend-equation">
            <span id="spotTileC" class="b-tile b-tile-c">${Y.c}</span>
            <span class="b-op">+</span>
            <span id="spotTileV" class="b-tile b-tile-v">${ci.label}</span>
            <span class="b-op">=</span>
            <span id="spotTileR" class="b-tile b-tile-res">${blendPre}</span>
            <span class="b-op">→</span>
            <span id="spotTileW" class="b-word-showcase">
              <span>${Y.emoji}</span>
              <span><strong style="color:#ca8a04;">${blendPre}</strong>${rem}</span>
            </span>
            <span class="spot-tip-inline">${ci.mark}</span>
          </div>
          <div class="audio-controls">
            <button class="btn-speak" style="padding:8px 16px; font-size:0.95rem;" onclick="playBlendSequence('${Y.c}', '${col}', '${Y.word}', false)">
              <span>🔊 Hear</span>
              <span class="soundwave"><span></span><span></span><span></span></span>
            </button>
            <button class="btn-turtle" style="padding:8px 13px; font-size:0.92rem;" onclick="playBlendSequence('${Y.c}', '${col}', '${Y.word}', true)">🐢 Slower</button>
            <button class="btn-mic" onclick="startSpeechCheck('${Y.word}', 'word', this)">🎤 Say It!</button>
            <button class="btn-rec" data-stop-label="⏹ Stop" onclick="toggleVoiceRecord('spot-${col}-${Y.word}', this, 'playSpotVoice')">⏺ Record</button>
            <button id="playSpotVoice" class="btn-play-me" ${Ie(`spot-${col}-${Y.word}`)?``:`hidden`} onclick="playRecordedVoice('spot-${col}-${Y.word}', this)">▶ Hear Me</button>
          </div>
        </div>
        <div class="matrix-control-strip">
          <span class="rule-tip-pill">💡 ${ci.tip}</span>
          <div class="bar-group">
            ${renderClarityControls()}
            <button class="btn-3d btn-gold btn-sm" onclick="fillNextMatrixCell()">✨ Fill Next</button>
            <button class="btn-3d btn-white btn-sm" onclick="revealAllMatrix()">👀 Reveal All</button>
            <button class="btn-3d btn-white btn-sm" onclick="clearMatrixTable()">🧹 Clear</button>
          </div>
        </div>
        <div class="matrix-scroll" style="max-height:44vh;">
          <table class="blend-table" style="min-width:340px; width:max-content; max-width:100%;">
            <thead>
              <tr>
                <th class="corner-th">Letter</th>
                <th class="vh-short" style="cursor:pointer;" onclick="speakText('${se[col]}', false)">
                  <div>${ci.label} &nbsp;<span style="font-size:0.82rem; opacity:0.92;">(${ci.mark})</span></div>
                </th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(rw=>{let[wd,em]=rw.cells[col],ck=`${rw.c}-${col}`,has=n.filledCells.includes(ck);return`
                  <tr>
                    <td class="row-header" onclick="fillMatrixCell('${rw.c}', '${col}', true)" title="Tap to blend ${rw.c} + ${ci.label}">${rw.c}</td>
                    ${has?`<td class="m-cell m-cell-filled ${e===ck?`just-filled`:``}" onclick="fillMatrixCell('${rw.c}', '${col}', true)">
                           <div style="display:flex; align-items:center; justify-content:center; gap:14px;">
                             <span class="cell-blend" style="font-size:1.25rem;"><span class="c-part">${rw.c.toLowerCase()}</span><span class="v-part">${col}</span></span>
                             <span style="color:#94a3b8; font-weight:900;">→</span>
                             <span class="cell-emoji" style="font-size:1.95rem;">${em}</span>
                             <span class="cell-word" style="font-size:1.15rem;">${wd}</span>
                           </div>
                         </td>`:`<td class="m-cell m-cell-empty ${nextCell===ck?`m-cell-next`:``}" onclick="fillMatrixCell('${rw.c}', '${col}', true)">?</td>`}
                  </tr>`}).join(``)}
            </tbody>
          </table>
        </div>
        <div class="stage-footer">
          <button class="btn-3d btn-white btn-sm" onclick="switchChartTab('alpha')">⬅️ Back to Alphabet</button>
          <span class="goal-pill">
            ${readyLong?`✅ ${a.shortLabel} Ready!`:`🎯 Fill ${Math.min(mt,filledCnt)} / ${mt} blends to unlock Long ${a.vowel}`}
          </span>
          <button class="btn-3d ${readyLong?`btn-emerald`:`btn-white`}" ${readyLong?``:`style="opacity:0.55"`} onclick="openLongForCurrentVowel()">
            Next: Long ${a.vowel} Mind Map ➡️
          </button>
        </div>`;return}
  J<2&&(J=2);
  let badgeStrip=`
      <div class="long-overview-badges" style="margin-bottom:10px; padding:7px 12px;">
        <span style="font-family:var(--font-display); font-weight:700; font-size:0.85rem; color:#0f172a;">🏅 Long Vowel Badges (${n.vowelAchievements.length} / 5):</span>
        ${[`A`,`E`,`I`,`O`,`U`].map(vk=>{let b=VQ_BADGES[vk],earned=n.vowelAchievements.includes(vk);return`<span class="mini-badge-pill ${earned?`earned`:``}" style="--v-col:${ie[vk]}">${b.icon} Long ${vk} ${earned?`✅`:`🔒`}</span>`}).join(``)}
      </div>`;
  let c=badgeStrip+unitNav,l=`
      <div class="stage-stepper stage-stepper-4">
        ${[{num:2,label:`1. ${a.longLabel}`},{num:3,label:`2. Extract ${a.vowel}`},{num:4,label:`3. Sentences`},{num:5,label:`4. Mini Story`}].map(e=>{let t=r.unlockAll||e.num<=o,i=e.num<o||n.completedVowels.includes(a.vowel);return`
            <button class="stage-step-btn ${e.num===J?`active`:``} ${i?`done`:``} ${t?``:`locked`}"
                    onclick="selectVowelStage(${e.num})">
              <span>${i?`✅`:t?`▶`:`🔒`}</span>
              <span>${e.label}</span>
            </button>`}).join(``)}
      </div>
    `,u=``;if(J===2){let pat=getActivePattern(a.vowel),useMatrix=!!(pat&&pat.matrixId),mmHtml=renderLongVowelMindMap(a.vowel,!1);if(useMatrix){let t=X(),i=le.find(e=>e.id===t)||le[0],s=Z(t);Y.v!==t&&St();let c=xt(t),l=Ct(),d=t===`i_e`?`${Y.c.toLowerCase()}i_e`:Y.c.toLowerCase()+t,f=t===`i_e`?``:Y.word.slice(d.length),p=r.unlockAll||o>=3||areAllPatternsDone(a.vowel),ee=`Next: Extract Long ${a.vowel} ➡️`,allMaps=VQ_MAPS[a.vowel]||[],doneForms=allMaps.filter(e=>isPatternDone(a.vowel,e)).length,nextForm=pat?allMaps[allMaps.findIndex(e=>e.id===pat.id)+1]:null,nextUnlocked=nextForm&&isPatternDone(a.vowel,pat);u=`${mmHtml}
        <div class="blend-spotlight">
          <div class="blend-equation">
            <span id="spotTileC" class="b-tile b-tile-c">${Y.c}</span>
            <span class="b-op">+</span>
            <span id="spotTileV" class="b-tile b-tile-v">${i.label}</span>
            <span class="b-op">=</span>
            <span id="spotTileR" class="b-tile b-tile-res">${d}</span>
            <span class="b-op">→</span>
            <span id="spotTileW" class="b-word-showcase">
              <span>${Y.emoji}</span>
              <span>${t===`i_e`?R(Y.word,`I`,`i_e`):`<strong style="color:#e11d48;">${d}</strong>${f}`}</span>
            </span>
            <span class="spot-tip-inline">${i.mark}</span>
          </div>
          <div class="audio-controls">
            <button class="btn-speak" style="padding:8px 16px; font-size:0.95rem;" onclick="playBlendSequence('${Y.c}', '${t}', '${Y.word}', false)">
              <span>🔊 Hear</span>
              <span class="soundwave"><span></span><span></span><span></span></span>
            </button>
            <button class="btn-turtle" style="padding:8px 13px; font-size:0.92rem;" onclick="playBlendSequence('${Y.c}', '${t}', '${Y.word}', true)">🐢 Slower</button>
            <button class="btn-mic" onclick="startSpeechCheck('${Y.word}', 'word', this)">🎤 Say It!</button>
          <button class="btn-rec" data-stop-label="⏹ Stop" onclick="toggleVoiceRecord('spot-${t}-${Y.word}', this, 'playSpotVoice')">⏺ Record</button>
          <button id="playSpotVoice" class="btn-play-me" ${Ie(`spot-${t}-${Y.word}`)?``:`hidden`} onclick="playRecordedVoice('spot-${t}-${Y.word}', this)">▶ Hear Me</button>
          </div>
        </div>

        <div class="matrix-control-strip">
          <span class="rule-tip-pill">💡 ${i.tip}</span>
          <div class="bar-group">
            ${renderClarityControls()}
            <button class="btn-3d btn-gold btn-sm" onclick="fillNextMatrixCell()">✨ Fill Next</button>
            <button class="btn-3d btn-white btn-sm" onclick="revealAllMatrix()">👀 Reveal All</button>
            <button class="btn-3d btn-white btn-sm" onclick="clearMatrixTable()">🧹 Clear</button>
          </div>
        </div>

        <div class="matrix-scroll" style="max-height:44vh;">
          <table class="blend-table" style="min-width:340px; width:max-content; max-width:100%;">
            <thead>
              <tr>
                <th class="corner-th">Letter</th>
                <th class="${i.type===`short`?`vh-short`:`vh-team`}" style="cursor:pointer;" onclick="speakText('${se[t]}', false)">
                  <div>${i.label} &nbsp;<span style="font-size:0.82rem; opacity:0.92;">(${i.mark})</span></div>
                </th>
              </tr>
            </thead>
            <tbody>
              ${s.map(r=>{let[a,o]=r.cells[t],s=`${r.c}-${t}`,c=n.filledCells.includes(s);return`
                  <tr>
                    <td class="row-header" onclick="fillMatrixCell('${r.c}', '${t}', true)" title="Tap to blend ${r.c} + ${i.label}">${r.c}</td>
                    ${c?`<td class="m-cell m-cell-filled ${e===s?`just-filled`:``}" onclick="fillMatrixCell('${r.c}', '${t}', true)">
                           <div style="display:flex; align-items:center; justify-content:center; gap:14px;">
                             <span class="cell-blend" style="font-size:1.25rem;"><span class="c-part">${r.c.toLowerCase()}</span><span class="v-part">${t===`i_e`?`i_e`:t}</span></span>
                             <span style="color:#94a3b8; font-weight:900;">→</span>
                             <span class="cell-emoji" style="font-size:1.95rem;">${o}</span>
                             <span class="cell-word" style="font-size:1.15rem;">${a}</span>
                           </div>
                         </td>`:`<td class="m-cell m-cell-empty ${l===s?`m-cell-next`:``}" onclick="fillMatrixCell('${r.c}', '${t}', true)">?</td>`}
                  </tr>`}).join(``)}
            </tbody>
          </table>
        </div>

        <div class="stage-footer">
          <button class="btn-3d btn-white btn-sm" onclick="switchChartTab('short')">⬅️ Back to Short ${a.vowel}</button>
          <span class="goal-pill">
            ${p?`🏅 All ${allMaps.length} Long ${a.vowel} forms complete!`:`🎯 ${pat.label}: ${Math.min(mt,c)} / ${mt} words · Map: ${doneForms} / ${allMaps.length} forms`}
          </span>
          <div class="bar-group">
            ${nextUnlocked?`<button class="btn-3d btn-purple btn-sm" onclick="selectLongPattern('${a.vowel}', '${nextForm.id}')">Next Form: ${nextForm.label} ➡️</button>`:``}
            <button class="btn-3d ${p?`btn-emerald`:`btn-white`}"
                    ${p?``:`style="opacity:0.55"`}
                    onclick="selectVowelStage(3)">
              ${ee}
            </button>
          </div>
        </div>`}else{St();let pGoal=getPatternGoal(pat),pCount=getPatternProgress(a.vowel,pat),allMaps=VQ_MAPS[a.vowel]||[],doneForms=allMaps.filter(e=>isPatternDone(a.vowel,e)).length,pReady=r.unlockAll||o>=3||areAllPatternsDone(a.vowel),nextForm=allMaps[allMaps.findIndex(e=>e.id===pat.id)+1],nextUnlocked=nextForm&&isPatternDone(a.vowel,pat),nextEmpty=pat.words.find(e=>!filledPatternHas(a.vowel,pat.id,e.word));u=`${mmHtml}
        <div class="blend-spotlight">
          <div class="blend-equation">
            ${Y.c?`<span id="spotTileC" class="b-tile b-tile-c">${Y.c}</span><span class="b-op">+</span>`:``}
            <span id="spotTileV" class="b-tile b-tile-v">${pat.label}</span>
            <span class="b-op">→</span>
            <span id="spotTileW" class="b-word-showcase">
              <span>${Y.emoji}</span>
              <span>${R(Y.word,a.vowel,pat.id)}</span>
            </span>
            <span class="spot-tip-inline">${pat.cue}</span>
          </div>
          <div class="audio-controls">
            <button class="btn-speak" style="padding:8px 16px; font-size:0.95rem;" onclick="speakText('${Y.word}', false, this)">
              <span>🔊 Hear</span>
              <span class="soundwave"><span></span><span></span><span></span></span>
            </button>
            <button class="btn-turtle" style="padding:8px 13px; font-size:0.92rem;" onclick="speakText('${Y.word}', true, this)">🐢 Slower</button>
            <button class="btn-mic" onclick="startSpeechCheck('${Y.word}', 'word', this)">🎤 Say It!</button>
            <button class="btn-rec" data-stop-label="⏹ Stop" onclick="toggleVoiceRecord('pat-${pat.id}-${Y.word}', this, 'playPatVoice')">⏺ Record</button>
            <button id="playPatVoice" class="btn-play-me" ${Ie(`pat-${pat.id}-${Y.word}`)?``:`hidden`} onclick="playRecordedVoice('pat-${pat.id}-${Y.word}', this)">▶ Hear Me</button>
          </div>
        </div>

        <div class="matrix-control-strip">
          <span class="rule-tip-pill">💡 ${pat.tip}</span>
          <div class="bar-group">
            ${renderClarityControls()}
            <button class="btn-3d btn-gold btn-sm" onclick="fillNextMatrixCell()">✨ Reveal Next</button>
            <button class="btn-3d btn-white btn-sm" onclick="revealAllMatrix()">👀 Reveal All</button>
            <button class="btn-3d btn-white btn-sm" onclick="clearMatrixTable()">🧹 Clear</button>
          </div>
        </div>

        <div class="pattern-word-grid">
          ${pat.words.map(w=>{let key=`${a.vowel}:${pat.id}:${w.word}`,done=filledPatternHas(a.vowel,pat.id,w.word),isNext=nextEmpty&&nextEmpty.word===w.word;return`
            <button class="pattern-word-card ${done?`revealed`:`hidden-card`} ${isNext?`next-card`:``} ${e===key?`just-filled`:``}"
                    onclick="revealPatternWord('${a.vowel}', '${pat.id}', '${w.word}', true)">
              ${done?`<div class="pw-emoji">${w.emoji}</div>
                      <div class="pw-word">${R(w.word,a.vowel,pat.id)}</div>
                      <div class="pw-tag">🔊 Tap to hear</div>`
                    :`<div class="pw-mystery">?</div>
                      <div class="pw-clue">${w.onset?`${w.onset} + `:``}<strong>${pat.label}</strong></div>
                      <div class="pw-tag">Tap to reveal!</div>`}
            </button>`}).join(``)}
        </div>

        <div class="stage-footer">
          <button class="btn-3d btn-white btn-sm" onclick="switchChartTab('short')">⬅️ Back to Short ${a.vowel}</button>
          <span class="goal-pill">
            ${pReady?`🏅 All ${allMaps.length} Long ${a.vowel} forms complete!`:`🎯 ${pat.label}: ${Math.min(pGoal,pCount)} / ${pGoal} words · Map: ${doneForms} / ${allMaps.length} forms`}
          </span>
          <div class="bar-group">
            ${nextUnlocked?`<button class="btn-3d btn-purple btn-sm" onclick="selectLongPattern('${a.vowel}', '${nextForm.id}')">Next Form: ${nextForm.label} ➡️</button>`:``}
            <button class="btn-3d ${pReady?`btn-emerald`:`btn-white`}"
                    ${pReady?``:`style="opacity:0.55"`}
                    onclick="selectVowelStage(3)">
              Next: Extract Long ${a.vowel} ➡️
            </button>
          </div>
        </div>`}
      }else if(J===3){u=renderVowelExtractStage(a,o)}else if(J===4){let e=[0,1,2].filter(e=>n.readSentences[`${a.vowel}-${e}`]).length,t=r.unlockAll||o>=5||e>=3,hs=n.highlightStage||1,fadeBar=`
        <div class="fade-scaffold-bar">
          <div class="fade-scaffold-left">
            <span class="fade-scaffold-label">✨ Highlight Helper:</span>
            <div class="ctrl-pill-group" role="group" aria-label="Highlight Stage">
              <button class="ctrl-pill ${hs===1?`active`:``}" onclick="setHighlightStage(1)">1. Full Word</button>
              <button class="ctrl-pill ${hs===2?`active`:``}" onclick="setHighlightStage(2)">2. Vowel Focus</button>
              <button class="ctrl-pill ${hs===3?`active`:``}" onclick="setHighlightStage(3)">3. Natural</button>
            </div>
          </div>
          <div class="bar-group">
            ${hs<3?`<button class="btn-3d btn-white btn-sm" onclick="setHighlightStage(${hs+1})">Next Step ➡️</button>`:`<button class="btn-3d btn-white btn-sm" onclick="setHighlightStage(1)">↺ Restart Steps</button>`}
            <button class="ctrl-toggle ${n.autoFade?`on`:`off`}" onclick="toggleAutoFade()" title="Auto-step 1 → 2 → 3 when all 3 sentences are read">
              ${n.autoFade?`🔄 Auto-Step: ON`:`🔄 Auto-Step: OFF`}
            </button>
            ${renderClarityControls()}
          </div>
        </div>`;u=`
        <div style="text-align:center; margin-bottom:10px;">
          <div style="font-family:var(--font-display); font-size:1.25rem; font-weight:700; color:#0f172a;">
            📖 Read These ${a.name} Sentences!
          </div>
          <div style="font-size:0.86rem; font-weight:700; color:#64748b;">
            ${hs===1?`Stage 1: Whole target ${a.vowel} words are highlighted (Yellow = Short, Red = Long).`:hs===2?`Stage 2: Focus on just the ${a.vowel} vowel letters inside the word!`:`Stage 3: Natural reading — all highlights removed!`}
            ${q>0?` Earlier vowels appear naturally for review.`:``}
          </div>
        </div>
        ${fadeBar}

        <div class="reading-list">
          ${a.sentences.map((e,t)=>{let r=!!n.readSentences[`${a.vowel}-${t}`],i=e.text.replace(/'/g,`\\'`);return`
              <div class="sentence-card ${r?`is-read`:``}">
                <div class="sentence-text">
                  <span class="sentence-emoji">${e.emoji}</span>
                  <span>${kt(e.text,e.shortWords,e.longWords,a.vowel)}</span>
                </div>
                <div class="bar-group">
                  <button class="btn-speak" style="padding:7px 14px; font-size:0.9rem;" onclick="speakText('${i}', false, this)">🔊</button>
                  <button class="btn-turtle" style="padding:7px 12px; font-size:0.9rem;" onclick="speakText('${i}', true, this)">🐢</button>
                  <button class="btn-mic" style="padding:7px 12px; font-size:0.88rem;" onclick="practiceSentenceSpeech('${a.vowel}', ${t}, '${i}', this)">🎤 Read</button>
                <button class="btn-rec" style="padding:7px 11px; font-size:0.88rem;" data-stop-label="⏹" onclick="toggleVoiceRecord('sent-${a.vowel}-${t}', this, 'playSentVoice-${t}')">⏺</button>
                <button id="playSentVoice-${t}" class="btn-play-me" style="padding:7px 11px; font-size:0.88rem;" ${Ie(`sent-${a.vowel}-${t}`)?``:`hidden`} onclick="playRecordedVoice('sent-${a.vowel}-${t}', this)">▶ Hear Me</button>
                  <button class="btn-3d ${r?`btn-emerald`:`btn-white`} btn-sm" onclick="toggleSentenceRead('${a.vowel}', ${t})">
                    ${r?`✅ Read!`:`☐ I Read It!`}
                  </button>
                </div>
              </div>`}).join(``)}
        </div>

        <div class="stage-footer">
          <button class="btn-3d btn-white btn-sm" onclick="selectVowelStage(3)">⬅️ Back to Extract ${a.vowel}</button>
          <span class="goal-pill">📖 Sentences Read: ${e} / 3</span>
          <button class="btn-3d ${t?`btn-emerald`:`btn-white`}"
                  ${t?``:`style="opacity:0.55"`}
                  onclick="selectVowelStage(5)">
            Next: 3-Sentence Story ➡️
          </button>
        </div>
      `}else{let e=a.story,t=e.sentences.join(` `).replace(/'/g,`\\'`),s=q+1<v.length,c=s?v[q+1].name:``,hs=n.highlightStage||1,fadeBar=`
        <div class="fade-scaffold-bar">
          <div class="fade-scaffold-left">
            <span class="fade-scaffold-label">✨ Highlight Helper:</span>
            <div class="ctrl-pill-group" role="group" aria-label="Highlight Stage">
              <button class="ctrl-pill ${hs===1?`active`:``}" onclick="setHighlightStage(1)">1. Full Word</button>
              <button class="ctrl-pill ${hs===2?`active`:``}" onclick="setHighlightStage(2)">2. Vowel Focus</button>
              <button class="ctrl-pill ${hs===3?`active`:``}" onclick="setHighlightStage(3)">3. Natural</button>
            </div>
          </div>
          <div class="bar-group">
            ${hs<3?`<button class="btn-3d btn-white btn-sm" onclick="setHighlightStage(${hs+1})">Next Step ➡️</button>`:`<button class="btn-3d btn-white btn-sm" onclick="setHighlightStage(1)">↺ Restart Steps</button>`}
            <button class="ctrl-toggle ${n.autoFade?`on`:`off`}" onclick="toggleAutoFade()" title="Auto-step 1 → 2 → 3 when story reading succeeds">
              ${n.autoFade?`🔄 Auto-Step: ON`:`🔄 Auto-Step: OFF`}
            </button>
            ${renderClarityControls()}
          </div>
        </div>`;u=`
        ${fadeBar}
        <div class="story-card">
          <div class="story-head">
            <div class="story-title">
              <span style="font-size:2rem;">${e.emoji}</span>
              <span>${e.title}</span>
            </div>
            <div class="audio-controls">
              <button class="btn-speak" style="padding:8px 16px; font-size:0.95rem;" onclick="speakText('${t}', false, this)">
                <span>🔊 Read Story</span>
                <span class="soundwave"><span></span><span></span><span></span></span>
              </button>
              <button class="btn-turtle" style="padding:8px 13px; font-size:0.92rem;" onclick="speakText('${t}', true, this)">🐢 Slower</button>
              <button class="btn-mic" onclick="practiceStorySpeech('${a.vowel}', '${t}', this)">🎤 Read Aloud</button>
            <button class="btn-rec" data-stop-label="⏹ Stop" onclick="toggleVoiceRecord('story-${a.vowel}', this, 'playStoryVoice')">⏺ Record</button>
            <button id="playStoryVoice" class="btn-play-me" ${Ie(`story-${a.vowel}`)?``:`hidden`} onclick="playRecordedVoice('story-${a.vowel}', this)">▶ Hear Me</button>
            </div>
          </div>

          <div class="story-body">
            ${e.sentences.map(t=>`
              <div style="margin-bottom:8px;">
                ${kt(t,e.shortWords,e.longWords,a.vowel)}
              </div>
            `).join(``)}
          </div>

          <div class="story-legend">
            <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:0.84rem; font-weight:800; color:#475569;">
              ${hs===1?`<span><span class="word-tap short-w" style="cursor:default;">Yellow</span> = Short ${a.vowel.toLowerCase()}</span><span><span class="word-tap long-w" style="cursor:default;">Red</span> = Long ${a.vowel.toLowerCase()}</span>`:hs===2?`<span><span class="vf-hl vf-short">a</span> = Short ${a.vowel.toLowerCase()}</span><span><span class="vf-hl vf-long">ai</span> = Long ${a.vowel.toLowerCase()}</span>`:`<span>📖 Natural Reading (no highlights)</span>`}
              <span>· Tap any target word to hear it!</span>
              ${q>0?`<span>· Earlier vowels appear naturally for review.</span>`:``}
            </div>
          </div>
        </div>

        <div class="stage-footer">
          <button class="btn-3d btn-white btn-sm" onclick="selectVowelStage(4)">⬅️ Back to Sentences</button>
          <button class="btn-3d btn-emerald" onclick="completeVowelUnit(${q})">
            ${s?`🎉 Finish ${a.name} & Unlock ${c} ➡️`:`👑 Finish ${a.name}!`}
          </button>
        </div>
      `}t.innerHTML=c+l+u}function Nt(e,t,r,i){ze(r,`sentence`,i,()=>{let r=`${e}-${t}`;n.readSentences[r]||At(e,t)})}function Pt(e){let t=Ue[0];for(let n of Ue)e>=n.min&&(t=n);if(!t.next)return{...t,pct:100,label:`${e} ⭐ MAX RANK!`};let n=Math.min(100,Math.round((e-t.min)/(t.next-t.min)*100));return{...t,pct:n,label:`${e} / ${t.next} ⭐ to next rank`}}function Ft(e){return r.unlockAll||e<=n.unlockedStep}function It(){let e=Pt(n.lifetimeStars);document.getElementById(`homeRankLabel`).textContent=`${e.icon} ${e.name}`,document.getElementById(`homeRankStars`).textContent=e.label,document.getElementById(`homeRankFill`).style.width=`${e.pct}%`,document.getElementById(`pathProgressBadge`).textContent=`Steps Completed: ${n.completedSteps.length} / 5`;let t=document.getElementById(`stepPathRow`);t.innerHTML=ae.map((e,t)=>{let r=Ft(e.step),i=n.completedSteps.includes(e.step),a=r&&!i&&e.step===n.unlockedStep,o=i?`⭐ Completed!`:r?`▶ Start Quest`:`🔒 Finish Step ${e.step-1}`;e.step===1&&!i&&(o=`🧩 ${n.completedVowels.length} / 5 Vowels`);let s=t<ae.length-1?`<div class="path-connector"><div class="path-dots ${i?`lit`:``}"></div></div>`:``;return`
      <div class="step-card ${i?`completed`:``} ${a?`current-step`:``} ${r?``:`locked`}"
           id="stepCard-${e.step}" onclick="handleStepClick(${e.step})">
        <span class="step-num-badge">${i?`✅`:r?`✨`:`🔒`} Step ${e.step}</span>
        <div class="step-icon" style="background:${e.bg}">
          <span>${e.icon}</span>
          ${r?``:`<div class="lock-overlay">🔒</div>`}
        </div>
        <h3>${e.name}</h3>
        <p>${e.desc}</p>
        <span class="step-status-pill">${o}</span>
      </div>
      ${s}
    `}).join(``);let hb=document.getElementById(`homeVowelBadges`);hb&&(hb.innerHTML=`<span class="hvb-label">🏅 Long Vowel Badges (${n.vowelAchievements.length} / 5):</span>`+[`A`,`E`,`I`,`O`,`U`].map(vk=>{let b=VQ_BADGES[vk],earned=n.vowelAchievements.includes(vk);return`<button class="mini-badge-pill ${earned?`earned`:``}" style="--v-col:${ie[vk]}" onclick="jumpToPatternFromMap('${vk}','${(VQ_MAPS[vk][0]||{}).id||``}')">${b.icon} Long ${vk} ${earned?`✅`:`🔒`}</button>`}).join(``))}function Lt(e){if(Ft(e))e===1?ht(`alpha`):e===2?H(`listen`,2):e===3?H(`magic`,3):e===4?H(`train`,4):e===5&&H(`clap`,5);else{_();let t=document.getElementById(`stepCard-${e}`);t&&(t.classList.remove(`shake-lock`),t.offsetWidth,t.classList.add(`shake-lock`));let n=`Complete Step ${e-1} first to unlock this island!`;document.getElementById(`homeSpeech`).textContent=n;let r=document.getElementById(`homeOwlMount`);r&&(r.innerHTML=F(`encourage`)),S(n,!1)}}function Rt(){let e=document.getElementById(`topStars`);e&&(e.textContent=n.spendableStars);let t=document.getElementById(`topStreak`);t&&(t.textContent=n.bestStreak),$()}function zt(e){e&&e.stopPropagation(),h(),document.getElementById(`teacherPopover`).classList.toggle(`open`)}function Bt(){let e=document.getElementById(`teacherPopover`);e&&e.classList.remove(`open`)}document.addEventListener(`click`,()=>Bt());function $(){let e=document.getElementById(`btnTeacherMenu`);if(!e)return;let t=[];r.grade===2&&t.push(`2nd`),r.vowelFilter!==`ALL`&&t.push(r.vowelFilter),r.showWords||t.push(`No Words`),r.unlockAll&&t.push(`Unlocked`),e.textContent=t.length?`⚙️ Teacher (${t.join(` · `)})`:`⚙️ Teacher`,e.classList.toggle(`unlock-on`,t.length>0)}function Vt(e){h(),r.grade=e,document.getElementById(`btnGrade1`).classList.toggle(`active`,e===1),document.getElementById(`btnGrade2`).classList.toggle(`active`,e===2),$(),i===`chart`&&Q(),i===`game`&&a.mode&&H(a.mode,a.step)}function Ht(e){h(),r.vowelFilter=e,[`ALL`,`A`,`E`,`I`,`O`,`U`].forEach(t=>document.getElementById(`vf-${t}`).classList.toggle(`active`,t===e)),$(),i===`chart`&&Q(),i===`game`&&a.mode&&H(a.mode,a.step)}function Ut(){h(),r.showWords=!r.showWords;let e=document.getElementById(`btnShowWords`);e.textContent=r.showWords?`📖 Words: ON`:`📖 Words: OFF`,e.classList.toggle(`on`,r.showWords),e.classList.toggle(`off`,!r.showWords),$(),i===`game`&&a.mode&&a.index<a.questions.length&&et(!1)}function Wt(){h(),r.unlockAll=!r.unlockAll;let e=document.getElementById(`btnUnlockAll`);e.textContent=r.unlockAll?`🔓 Unlock All: ON`:`🔓 Unlock All: OFF`,e.classList.toggle(`unlock-on`,r.unlockAll),$(),It(),i===`chart`&&Q()}function Gt(){r.sfx=!r.sfx;let e=document.getElementById(`btnSfx`);e.textContent=r.sfx?`🔊`:`🔇`,e.classList.toggle(`on`,r.sfx),e.classList.toggle(`off`,!r.sfx),r.sfx&&h()}function Kt(){h(),document.getElementById(`resetModal`).classList.add(`open`)}function qt(){h(),document.getElementById(`resetModal`).classList.remove(`open`)}function Jt(){u(),applyTextDisplayPrefs(),s(),qt(),i===`chart`&&Q(),i===`trophy`&&B()}l(()=>{Rt(),It(),He()}),Object.assign(window,{buyAccessory:Je,checkClapAnswer:lt,checkListenAnswer:nt,checkTrainSort:st,clearMatrixTable:Ot,closeChestAndGo:pt,closeChestAndStart:ft,closeResetModal:qt,closeTeacherMenu:Bt,completeVowelUnit:jt,confirmResetProgress:Jt,fillMatrixCell:Tt,fillNextMatrixCell:Et,goHome:Xe,handleStepClick:Lt,openHub:ht,openModalTreasureChest:dt,openResetModal:Kt,openScreen:V,playBlendSequence:be,playClick:h,playRecordedVoice:Ve,practiceSentenceSpeech:Nt,revealAllMatrix:Dt,selectVowelStage:bt,selectVowelUnit:yt,setGrade:Vt,setSelectedVoice:_e,setSpeechRate:ve,setVowelFilter:Ht,speakChartCard:Mt,speakText:S,startGame:H,startSpeechCheck:ze,switchChartTab:gt,switchTrophyTab:qe,toggleEquip:Ye,toggleSentenceRead:At,toggleSfx:Gt,toggleShowWords:Ut,toggleTeacherMenu:zt,toggleUnlockAll:Wt,toggleVoiceRecord:Be,triggerMagicWand:it,verifyMagicChoice:at,selectLongPattern:selectLongPattern,revealPatternWord:revealPatternWord,jumpToPatternFromMap:jumpToPatternFromMap,setHighlightStage:setHighlightStage,toggleAutoFade:toggleAutoFade,practiceStorySpeech:practiceStorySpeech,setLetterSpacing:setLetterSpacing,setTextSize:setTextSize,cycleTextSize:cycleTextSize,openExtractForVowel:openExtractForVowel,openLongForCurrentVowel:openLongForCurrentVowel,setExtractMode:setExtractMode,nextExtractQuestion:nextExtractQuestion,tapDetectiveLetter:tapDetectiveLetter,tapBridgeLetter:tapBridgeLetter,tapSortBranch:tapSortBranch,tapBuilderChip:tapBuilderChip}),window.onload=function(){let e=new URLSearchParams(window.location.search),t=parseInt(e.get(`grade`),10);if((t===1||t===2)&&Vt(t),e.get(`back`)===`1`){let e=document.getElementById(`btnBackParent`);e&&(e.hidden=!1,e.style.display=`inline-flex`)}applyTextDisplayPrefs(),ye(),Rt(),It(),He(`idle`)};