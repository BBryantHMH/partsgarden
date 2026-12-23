/* The Parts Garden: lessons, shop and rewards.
   Lessons are short, collectible cards that teach Internal Family Systems as you play. */
(function(){
/* unlock(st, info) -> true when the card can be opened. info has selfLv, maxPartLv, sightings, visits, unblended, selfchecks, types */
const SRC={"inst": ["IFS Institute: What is IFS?", "https://ifs-institute.com/"], "pesi": ["PESI: the six steps (6 Fs) with protectors", "https://www.pesi.com/blogs/6-step-ifs-process-to-jumpstart-healing/"], "good": ["GoodTherapy: Internal Family Systems", "https://www.goodtherapy.org/learn-about-therapy/types/internal-family-systems-therapy"], "unc": ["UNC handout: Self and Self-like parts", "https://cls.unc.edu/wp-content/uploads/sites/3019/2020/03/Handouts-for-IFS.pdf"], "pt": ["Psychology Today: IFS therapy", "https://www.psychologytoday.com/us/therapy-types/internal-family-systems-therapy"]};
const LESSONS=[
 {id:'self',src:["inst"],title:'You are not your parts',tag:'The basics',unlock:()=>true,hint:'Open to start',
  body:['IFS (Internal Family Systems) says the mind is naturally made of many parts, like a family living inside you. Having parts is normal. It doesn\'t mean anything is wrong with you.','Underneath all of them is Self: the calm, curious, compassionate you. In this garden, Self is the sun. Self isn\'t a part, and it can\'t be damaged. Sometimes it\'s just hidden behind parts that are working hard.'],
  quiz:{q:'In IFS, what is Self?',a:['The calm, curious core of you that isn\'t a part','The part of you that is in charge of rules','A part you need to get rid of'],c:0}},
 {id:'managers',src:["good", "inst"],title:'Managers',tag:'Protectors',unlock:()=>true,hint:'Open anytime',
  body:['Managers are protectors that work ahead of time. They plan, check, criticize, people-please and keep things under control so that painful feelings never get stirred up.','They are often the parts that run your day. They mean well, and they\'re usually tired. That\'s why yours look a little grumpy and anxious.'],
  quiz:{q:'When do managers usually do their job?',a:['After something painful has already happened','Before anything goes wrong, to prevent it','Only while you sleep'],c:1}},
 {id:'firefighters',src:["good", "inst"],title:'Firefighters',tag:'Protectors',unlock:(st,i)=>i.types.Firefighter||i.selfLv>=2,hint:'Plant a firefighter or reach Self Lv 2',
  body:['Firefighters are protectors too, but they react after a painful feeling has been triggered. Their job is to put out the emotional fire, fast.','They might binge, scroll, snap, numb out or rush into something else. They don\'t think about consequences, because in the moment the fire feels like an emergency. Their intent is still to protect you.'],
  quiz:{q:'What is a firefighter trying to do?',a:['Plan your week','Make a painful feeling stop, right now','Punish you'],c:1}},
 {id:'exiles',src:["good", "inst"],title:'Exiles',tag:'Tender parts',unlock:(st,i)=>i.types.Exile||i.selfLv>=2,hint:'Plant an exile or reach Self Lv 2',
  body:['Exiles are often young parts that got hurt and took on painful beliefs, like "I\'m not enough" or "I\'m alone." Those beliefs are called burdens.','The protectors keep exiles tucked away so their pain doesn\'t overwhelm you. In your forest, exiles live inside the hollow tree and carry a little pack. That pack is their burden.'],
  quiz:{q:'In IFS, a "burden" is…',a:['A chore a manager assigns','A painful belief or feeling a part took on from hard experiences','A firefighter\'s favorite habit'],c:1}},
 {id:'intent',src:["inst"],title:'Every part means well',tag:'Core idea',unlock:(st,i)=>i.visits>=1,hint:'Finish your first visit',
  body:['A key IFS idea: there are no bad parts. Even the ones that cause trouble are trying to help, usually in the only way they learned.','When you get curious about what a part is trying to do for you, it often relaxes. Fighting a part usually makes it dig in harder.'],
  quiz:{q:'What tends to help a part relax?',a:['Ignoring it until it goes away','Arguing with it','Getting curious about what it\'s trying to do for you'],c:2}},
 {id:'blending',src:["pesi"],title:'Blending',tag:'Core idea',unlock:(st,i)=>i.visits>=1,hint:'Finish your first visit',
  body:['When a part takes over so much that its feelings feel like yours, IFS calls that blending. "I\'m so annoyed" might really be "a part of me is annoyed."','That\'s why every visit starts by asking how you feel toward the part. If the answer is something like annoyed or scared, another part has blended with you.'],
  quiz:{q:'If you feel annoyed toward a part, that likely means…',a:['Another part has blended with you','You are fully in Self','The part is bad'],c:0}},
 {id:'unblending',src:["pesi"],title:'Unblending',tag:'Skill',unlock:(st,i)=>i.unblended||i.selfLv>=3,hint:'Ask a blended part to step back once',
  body:['Unblending means kindly asking a part to give you a little room so Self can be present. You aren\'t sending it away, just asking it to step back for a moment.','A breath, some space, or simply noticing "a part of me feels this" often helps. If it won\'t step back, that part might need attention first.'],
  quiz:{q:'Unblending is about…',a:['Getting rid of a part forever','Asking a part for a little space so Self can be present','Pretending you don\'t feel anything'],c:1}},
 {id:'eightc',src:["good"],title:'The 8 Cs of Self',tag:'Self',unlock:(st,i)=>i.selfchecks>=1,hint:'Do one Self check-in',
  body:['You can tell Self is present by eight qualities: calm, curiosity, compassion, confidence, courage, creativity, clarity and connectedness.','You don\'t have to feel all eight at once. Even a little curiosity is enough to start. The flower on your Self page grows as you notice them.'],
  quiz:{q:'Which of these is one of the 8 Cs?',a:['Control','Curiosity','Criticism'],c:1}},
 {id:'trailheads',src:["pesi"],title:'Trailheads',tag:'Skill',unlock:(st,i)=>i.sightings>=3,hint:'Log 3 sightings',
  body:['A trailhead is any feeling, thought, body sensation or urge that leads you to a part. A tight chest at 5pm might be the trailhead to your Checker.','Every sighting you log is a trailhead. Over time, the journal shows which trails you walk most often.'],
  quiz:{q:'A trailhead is…',a:['A sensation or feeling that leads you to a part','A type of exile','The end of therapy'],c:0}},
 {id:'polar',src:["pesi"],title:'Polarizations',tag:'Protectors',unlock:(st,i)=>i.selfLv>=3,hint:'Reach Self Lv 3',
  body:['Sometimes two protectors pull in opposite directions, like a manager that says "work harder" and a firefighter that says "check out." IFS calls that a polarization.','Each one escalates because it\'s afraid of what the other will do. Self can listen to both sides without picking one, which helps both of them soften.'],
  quiz:{q:'In a polarization, what helps most?',a:['Picking the winner','Self listening to both parts','Ignoring both'],c:1}},
 {id:'sixf',src:["pesi","inst"],title:'The six steps with protectors',tag:'Skill',unlock:(st,i)=>i.visits>=1,hint:'Finish your first visit',
  body:['IFS gets to know protectors with six steps, known as the 6 F\'s: Find it (where is it in or around your body?), Focus on it, Flesh it out (what is it like? how close is it?), notice how you Feel toward it, beFriend it, and learn what it Fears.','Your visits follow these six steps. The first three help the part separate from you a little, so Self can meet it. The fear question often reveals who the part protects, or another part it is pulling against.'],
  quiz:{q:'Which question is part of the "Fear" step?',a:['What would happen if you stopped doing this job?','How can I get rid of you?','Why are you so annoying?'],c:0}},
 {id:'permission',src:["good","pesi"],title:'Ask protectors first',tag:'Deeper work',unlock:(st,i)=>i.types.Exile||i.selfLv>=3,hint:'Plant an exile or reach Self Lv 3',
  body:['In IFS you don\'t go straight to an exile. You first ask the protectors that guard it for permission. Their job is keeping that tender part safe, so skipping them can make them work even harder.','If a protector says no, that\'s okay. Get curious about what it\'s afraid would happen. It often helps to reassure it that you\'ll stay with the exile gently, without diving into the pain.'],
  quiz:{q:'If a protector won\'t let you visit an exile, you…',a:['Go around it anyway','Ask what it\'s afraid would happen','Give up on IFS'],c:1}},
 {id:'selflike',src:["unc"],title:'Self-like parts',tag:'Self',unlock:(st,i)=>i.visits>=3,hint:'Finish 3 visits',
  body:['Some managers look a lot like Self. They\'re kind, helpful and calm on the surface, but they have an agenda: they want the hurting part to feel better fast, so everything can go back to normal.','Self has no agenda. It\'s simply with a part, with real curiosity and compassion. A quick check during a visit: "Am I trying to fix this, or am I just being with it?" If it\'s fixing, a Self-like part may have stepped in.'],
  quiz:{q:'A Self-like part usually wants to…',a:['Simply be with a part, with no agenda','Calm a hurting part down quickly so things go back to normal','Make you feel worse'],c:1}},
 {id:'witness',src:["good"],title:'Witnessing',tag:'Deeper work',unlock:(st,i)=>i.maxPartLv>=3,hint:'Help any part reach Trusting (Lv 3)',
  body:['When protectors trust Self enough, they may allow you to visit the exile they guard. Witnessing means letting that young part show you what happened, at its own pace, until it feels fully understood.','This is tender work. It usually happens with a therapist, who helps keep Self present.'],
  quiz:{q:'Witnessing usually happens…',a:['Right away, on the first visit','After protectors give permission, often with a therapist','Never'],c:1}},
 {id:'unburden',src:["good"],title:'Unburdening',tag:'Deeper work',unlock:(st,i)=>i.maxPartLv>=4,hint:'Help any part reach Ally (Lv 4)',
  body:['Once an exile has been fully witnessed, it may be ready to let go of its burden, often by releasing it to something like light, water, wind, earth or fire.','Unburdening can\'t be forced. It happens when the part is truly ready, and it\'s usually done with a therapist. Afterward, the exile can return to its natural qualities, like playfulness, and its protectors often get to choose new, lighter roles.'],
  quiz:{q:'After unburdening, protectors often…',a:['Disappear','Choose new, lighter roles','Become exiles'],c:1}}];

/* Garden decorations, bought with sunbeams. Drawn in app.js at fixed spots in the scene. */
const DECOR=[
 {id:'lights',name:'Twinkle lights',cost:40,desc:'Strung along the mushroom gate'},
 {id:'mushrooms',name:'Fairy ring',cost:50,desc:'A circle of tiny toadstools'},
 {id:'ducks',name:'Pond ducks',cost:70,desc:'Two ducks paddling at the well'},
 {id:'bench',name:'Garden bench',cost:60,desc:'A cozy spot in the clearing'},
 {id:'birdhouse',name:'Birdhouse',cost:80,desc:'Someone lives here'},
 {id:'kite',name:'Kite',cost:100,desc:'Flying over the hills'},
 {id:'fountain',name:'Fountain',cost:120,desc:'Bubbling by the hollow tree'},
 {id:'rainbow',name:'Rainbow',cost:200,desc:'Arcs across the sky'},
 {id:'balloon',name:'Hot air balloon',cost:260,desc:'Drifts past now and then'}];
/* Seasonal treasures: never sold. They only come in daily gifts during their season,
   and once found they come back to the garden every year when their season returns. */
const SEASONS={winter:{n:'Winter',m:[12,1,2]},spring:{n:'Spring',m:[3,4,5]},summer:{n:'Summer',m:[6,7,8]},fall:{n:'Fall',m:[9,10,11]}};
const seasonNow=(d=new Date())=>Object.keys(SEASONS).find(k=>SEASONS[k].m.includes(d.getMonth()+1));
const SEASONAL=[
 {id:'lanterns',name:'Star lanterns',season:'winter',desc:'Glowing lanterns hung in the trees'},
 {id:'snowman',name:'Snow buddy',season:'winter',desc:'A small snowman with a big scarf'},
 {id:'presents',name:'Present pile',season:'winter',desc:'Wrapped surprises by the hollow tree'},
 {id:'nest',name:'Robin nest',season:'spring',desc:'Three speckled eggs on a branch'},
 {id:'tulips',name:'Tulip patch',season:'spring',desc:'Candy-colored tulips by the gate'},
 {id:'boots',name:'Puddle boots',season:'spring',desc:'Yellow rain boots and a splashy puddle'},
 {id:'bunting',name:'Party bunting',season:'summer',desc:'Paper flags strung through the trees'},
 {id:'sandcastle',name:'Sandcastle',season:'summer',desc:'With a seashell door'},
 {id:'lemonade',name:'Lemonade stand',season:'summer',desc:'Pink lemonade, free for parts'},
 {id:'garland',name:'Leaf garland',season:'fall',desc:'Maple leaves and acorns on a string'},
 {id:'pumpkins',name:'Pumpkin stack',season:'fall',desc:'Three pumpkins, one with a smile'},
 {id:'leafpile',name:'Leaf pile',season:'fall',desc:'Perfect for jumping into'}];
/* Daily gift: usually sunbeams, sometimes a seasonal treasure or a small shop decoration you don't have yet */
function giftPick(owned=[],d=new Date()){const r=Math.random(),sea=SEASONAL.filter(x=>x.season===seasonNow(d)&&!owned.includes(x.id)),shop=DECOR.filter(x=>x.cost<=80&&!owned.includes(x.id));
 if(r<.22&&sea.length)return{item:sea[Math.floor(Math.random()*sea.length)].id,kind:'seasonal'};
 if(r<.32&&shop.length)return{item:shop[Math.floor(Math.random()*shop.length)].id,kind:'shop'};
 return{amt:giftRoll()}}

/* Special accessories, also bought with sunbeams */
const PREMIUM=[{id:'goldcrown',name:'Golden crown',cost:150,slot:'head'},{id:'sunnies',name:'Star sunnies',cost:100,slot:'head'},{id:'bouquet',name:'Bouquet',cost:80,slot:'item'}];

/* Sunbeams are earned from everything you do, and only spending is stored. */
const EARN={sighting:5,selfcheck:10,lesson:15,quiz:10};
function earned(st,meta){return st.moments.reduce((a,m)=>a+(+m.xp||0)+(+m.bonus||0),0)+st.sightings.length*EARN.sighting+st.selfchecks.length*EARN.selfcheck+Object.keys(meta.lessons||{}).length*EARN.lesson+Object.values(meta.lessons||{}).filter(v=>v==='correct').length*EARN.quiz+Object.values(meta.gifts||{}).reduce((a,b)=>a+(+b||0),0)}
function balance(st,meta){return Math.max(0,earned(st,meta)-(+meta.spent||0))}
function giftRoll(){const r=Math.random();return r<.08?100:r<.3?50:r<.65?30:20}



/* Garden themes: the same forest, painted differently. Bought in the shop, chosen in the shop. */
const THEMES=[
 {id:'forest',name:'Enchanted forest',cost:0,desc:'Mossy, sunlit and magical',sky:['#7fdcf0','#d4f6ff','#ffe9f4'],far:['#b9c8ff','#9fd8e8'],mid:['#6fdcc0','#3fbf9e'],moss:['#a8f5cf','#6fe2b0','#36c48f'],leaf:['#3fd8a6','#7fe6b8','#2fc6a0','#4fdca0'],trunk:['#a77a86','#d6a8a6','#8e6474'],water:['#9ff0fb','#2bb6cf'],fx:null},
 {id:'blossom',name:'Cherry blossom',cost:300,desc:'Pink petals drifting everywhere',sky:['#ffc9e3','#ffe6f2','#fff6fb'],far:['#f3c6ea','#e8d2f7'],mid:['#ffb3d6','#f08fbf'],moss:['#d6f7e2','#a9ecc6','#7fd9a8'],leaf:['#ff9fc8','#ffc8e0','#ff86b8','#ffd6ea'],trunk:['#8e6474','#b98a96','#6e4a5c'],water:['#ffd6ea','#f59ac4'],fx:'petals'},
 {id:'winter',name:'Snowy winter',cost:300,desc:'Soft snow and frosted trees',sky:['#a9d6ff','#dceeff','#f4f9ff'],far:['#dbe6ff','#c6dcf5'],mid:['#e6f0fb','#c3d7ee'],moss:['#ffffff','#eef5fd','#d3e3f5'],leaf:['#cdeee6','#eefaf7','#b6e3d8','#dff5ef'],trunk:['#9a8aa3','#c4b6c8','#7d6e88'],water:['#e8f8ff','#b4dff2'],fx:'snow'},
 {id:'clouds',name:'Cloud kingdom',cost:400,desc:'A floating garden in a pastel sky',sky:['#c9b8ff','#ffd6ec','#fff4d6'],far:['#ffffff','#f3ecff'],mid:['#ffffff','#ece4ff'],moss:['#ffffff','#f6f1ff','#e3d8ff'],leaf:['#ffd1e6','#c9f0ff','#fff1a8','#d9ccff'],trunk:['#b9a3e0','#d9ccff','#9a84c9'],water:['#c9f0ff','#9fd8ff'],fx:'sparkle'}];


/* daily garden visitors, collected in the Visitor Book */
const RARITY={common:{n:'Common',w:10,pay:5,c:'#7fd6a8'},uncommon:{n:'Uncommon',w:5,pay:15,c:'#7fc8ff'},rare:{n:'Rare',w:2,pay:30,c:'#b596ff'},legendary:{n:'Legendary',w:.6,pay:60,c:'#ffb000'}};
const VISITORS=[
 {id:'teacup',name:'Teacup Turtle',rar:'common',line:'I carry my tea with me. It is always the right temperature.'},
 {id:'dandelion',name:'Dandelion Puff',rar:'common',line:'Blow on me and make a wish for a tired part.'},
 {id:'thimble',name:'Thimble Mouse',rar:'common',line:'Small spaces are cozy. Small steps count.'},
 {id:'acorn',name:'Acorn Sprout',rar:'common',line:'I am going to be a whole tree someday. No rush.'},
 {id:'gumdrop',name:'Gumdrop Gremlin',rar:'common',line:'I am 90 percent sugar and 10 percent mischief.'},
 {id:'balloon',name:'Balloon Hamster',rar:'uncommon',line:'I float above it all for a better view.'},
 {id:'jelly',name:'Lantern Jelly',rar:'uncommon',line:'I glow so the scared parts can find their way.'},
 {id:'pebble',name:'Pebble Pal',rar:'uncommon',line:'Steady. Mossy. Here for you.'},
 {id:'whale',name:'Sky Whale',rar:'uncommon',line:'I swim through clouds and hum lullabies.'},
 {id:'moth',name:'Moon Moth',rar:'rare',line:'I only come out when the garden feels safe.'},
 {id:'axolotl',name:'Bubble Axolotl',rar:'rare',line:'I live in a bubble of pure calm. Want to borrow it?'},
 {id:'yeti',name:'Tiny Yeti',rar:'rare',line:'I am big and scary. Just kidding. I brought a snow cone.'},
 {id:'narwhal',name:'Rainbow Narwhal',rar:'rare',line:'Every part makes sense once you know its story.'},
 {id:'kitsune',name:'Star Kitsune',rar:'legendary',line:'I guard gardens where Self lives. Yours is glowing.'},
 {id:'phoenix',name:'Phoenix Chick',rar:'legendary',line:'Even little flames can light the way back home.'},
 {id:'fawn',name:'Crystal Fawn',rar:'legendary',line:'I only visit when someone is being brave.'}];
const hashStr=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const seeded=seed=>{let x=hashStr(seed)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)%100000)/100000}};
function visitorFor(day){const r=seeded('visitor'+day),tot=VISITORS.reduce((a,v)=>a+RARITY[v.rar].w,0);let k=r()*tot;for(const v of VISITORS){k-=RARITY[v.rar].w;if(k<=0)return v}return VISITORS[0]}
window.PGContent={SRC,SEASONS,seasonNow,SEASONAL,giftPick,RARITY,VISITORS,visitorFor,seeded,hashStr,THEMES,LESSONS,DECOR,PREMIUM,EARN,earned,balance,giftRoll};
})();
