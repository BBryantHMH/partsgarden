/* The Parts Garden: game rules, grounded in Internal Family Systems.
   Parts are never defeated or fixed. They relax as they come to trust Self. */
(function(){
const TYPES=['Manager','Firefighter','Exile','Unsure'];
const TYPE_LABEL={Manager:'Manager',Firefighter:'Firefighter',Exile:'Exile',Unsure:'Not sure yet'};
const LEVELS=[{n:'Stranger',xp:0},{n:'Acquainted',xp:30},{n:'Trusting',xp:80},{n:'Ally',xp:160},{n:'Free',xp:280}];
const STAGE_XP={seed:0,sprout:30,bud:80,bloom:160,full:280};
const DAY=864e5;

const trust=p=>p.trust??STAGE_XP[p.stage]??0;
function level(p){if(p.free)return 5;const t=trust(p);let l=1;LEVELS.forEach((L,i)=>{if(t>=L.xp)l=i+1});return Math.min(l,4)}
function levelInfo(p){const l=level(p),t=trust(p),cur=LEVELS[l-1].xp,next=LEVELS[l]?.xp;return{l,name:LEVELS[l-1].n,t,pct:next?Math.min(100,Math.round((t-cur)/(next-cur)*100)):100,toNext:next?next-t:0}}
/* Activation 0-5: how hard the part is working right now. Eases by about one step a day on its own. */
function activation(p,now=Date.now()){const a=+p.activation||0;if(!a)return 0;const t=p.activatedAt?Date.parse(p.activatedAt):now;return Math.max(0,a-Math.floor((now-t)/DAY))}
function expression(p){
 if(p.free)return'joy';const a=activation(p),l=level(p);
 if(p.type==='Manager'){if(a>=4)return'alarm';if(a>=2)return'anxious';if(a>=1)return'grumpy';return l>=4?'calm':'pout'}
 if(p.type==='Firefighter'){if(a>=4)return'frazzled';if(a>=2)return'restless';if(a>=1)return'sheepish';return l>=3?'joy':'calm'}
 if(p.type==='Exile'){if(a>=3)return'teary';if(a>=1)return'shy';return l>=3?'joy':'soft'}
 if(a>=4)return{Manager:'alarm',Firefighter:'angry',Exile:'sad'}[p.type]||'worried';
 if(a>=2)return p.type==='Exile'?'sad':'worried';
 if(a>=1)return'neutral';
 return l>=3?'joy':'calm'}
const MOOD={frazzled:'Frazzled',restless:'Restless',sheepish:'Sheepish',teary:'Teary',shy:'Shy',soft:'Soft and safe',anxious:'Anxious',grumpy:'Grumpy',pout:'Grumbly but okay',alarm:'On high alert',angry:'Fired up',worried:'Uneasy',sad:'Hurting',neutral:'Watchful',calm:'Settled',joy:'At ease'};
const scale=p=>.82+activation(p)*.08;

/* What a part might say, by how activated it is. */
const LINES={
 Manager:{hi:['Not now. There\'s too much to keep track of.','If I stop watching, something will slip.','Somebody has to stay on top of this.','Did you check it? Check it again.','Ugh, what did we forget?'],mid:['Hmph. I\'m still a little on guard.','Okay. I\'m listening. Make it quick.','You really want to know about me?','I\'ve been doing this a long time, you know.','Fine. But I\'m keeping one eye open.'],lo:['Hmph. Fine. Thanks, I guess.','It feels good to be seen. Don\'t make it weird.','Maybe I can rest. For one minute.','Thanks for noticing how hard I work.','I didn\'t know you had this.']},
 Firefighter:{hi:['Make it stop. Now.','I have to do something, fast!','Don\'t tell me to calm down.','Somebody has to put this fire out!','Quick, distract us!'],mid:['I\'m still buzzing a bit.','You\'re not going to shut me down?','Okay, I can slow down a little.','You\'re not mad at me?'],lo:['Whew. That\'s better.','I didn\'t know I could just pause.','I\'m glad you came.','Oh. Maybe it\'s not an emergency.','Heh. Sorry about all that.']},
 Exile:{hi:['Nobody ever comes.','It hurts.','Please don\'t leave.','Is it my fault?','It\'s so heavy.'],mid:['You\'re still here?','It\'s a little less lonely.','Can you stay a bit longer?','You\'re not going to go away?'],lo:['I feel safer with you here.','You see me.','Can we play later?','I like it when you visit.']},
 Unsure:{hi:['Who are you?','I don\'t know if I can trust this.','Everything feels loud.'],mid:['I\'m not sure what I am yet.','Maybe I can tell you more.','Keep asking.'],lo:['That helped.','I think I\'ll show you more next time.','Thanks for being curious.']}};
function line(p){const a=activation(p),band=a>=4?'hi':a>=2?'mid':'lo',arr=(LINES[p.type]||LINES.Unsure)[band];return arr[Math.floor(Math.random()*arr.length)]}

/* Feelings toward a part. Only Self-like feelings let you tend. */
const FEEL=[['curious',1],['compassionate',1],['calm',1],['open',1],['warm',1],['annoyed',0],['afraid of it',0],['want it gone',0],['overwhelmed',0],['judgy',0],['impatient',0]];
const isSelfLike=w=>!!FEEL.find(f=>f[0]===w)?.[1];

/* Curious questions. Some answers are kept in the part's profile. */
const Q={protector:[[1,'What do you want me to know?','notes'],[1,'What\'s your job?','job'],[1,'How long have you been doing this?',null],[2,'What are you afraid would happen if you stopped?','fears'],[2,'How old do you think I am?',null],[2,'Where do you live in my body?','body'],[3,'What would you rather be doing, if you didn\'t have to do this?','gift'],[3,'What do you need from me to trust me more?','needs']],
 exile:[[1,'What do you want me to know?','notes'],[1,'How old are you?','age'],[1,'What do you need right now?','wants'],[2,'What do you believe about yourself?','burden'],[3,'What do you wish someone had told you?','needs']]};
function question(p,asked=[]){const pool=(p.type==='Exile'?Q.exile:Q.protector).filter(q=>q[0]<=level(p)&&!asked.includes(q[1]));const src=pool.length?pool:(p.type==='Exile'?Q.exile:Q.protector).filter(q=>q[0]<=level(p));return src[Math.floor(Math.random()*src.length)]}

/* Actions: what Self can offer. lv = trust level that unlocks it. */
const ACTIONS={
 compassion:{name:'Offer compassion',icon:'heart',desc:'Let it feel your care',lv:1,xp:8,calm:1,for:'protector'},
 curious:{name:'Get curious',icon:'search',desc:'Ask it something',lv:1,xp:10,calm:1,for:'all'},
 thanks:{name:'Appreciate it',icon:'thanks',desc:'Thank it for its hard work',lv:1,xp:8,calm:1,for:'protector'},
 space:{name:'Ask for space',icon:'space',desc:'Invite it to step back a little',lv:2,xp:12,calm:2,for:'protector'},
 protects:{name:'What do you protect?',icon:'key',desc:'Ask who it\'s guarding',lv:3,xp:15,calm:0,for:'protector'},
 role:{name:'Invite a new role',icon:'role',desc:'What would it love to do now?',lv:4,xp:30,calm:0,for:'protector'},
 warmth:{name:'Send warmth',icon:'warm',desc:'Let it know you\'re here',lv:1,xp:8,calm:1,for:'exile'},
 witness:{name:'Witness it',icon:'eye',desc:'Let it show you, gently',lv:3,xp:20,calm:1,for:'exile'},
 unburden:{name:'Unburden',icon:'feather',desc:'Release what it carries',lv:4,xp:60,calm:5,for:'exile'}};
function actionsFor(p){const ex=p.type==='Exile';return Object.entries(ACTIONS).filter(([k,a])=>a.for==='all'||(ex?a.for==='exile':a.for==='protector')).map(([k,a])=>Object.assign({key:k},a))}
const REPLY={
 compassion:{lo:'*softens a little*',ok:'*its shoulders drop*'},
 thanks:{lo:'Nobody ever thanks me.',ok:'You noticed?'},
 space:{refuse:'Not yet. I\'m not sure you can handle it without me.',ok:'Okay. I\'ll be right over here.'},
 warmth:{lo:'*peeks out*',ok:'*leans in a little*'},
 witness:{ok:'*shows you a little of what it remembers*'},
 unburden:{ok:'*sets the heavy thing down*'}};

const ELEMENTS=[['light','Light','Let it rise into the light'],['water','Water','Let it wash away'],['wind','Wind','Let the wind carry it off'],['earth','Earth','Let the ground take it'],['fire','Fire','Let it burn away']];

/* The 8 Cs of Self */
const CS=[['calm','Calm','#7fd6ff'],['curiosity','Curiosity','#ffd34d'],['compassion','Compassion','#ff8fc0'],['confidence','Confidence','#ffb347'],['courage','Courage','#ff6b5a'],['creativity','Creativity','#a98bff'],['clarity','Clarity','#3fd8a6'],['connectedness','Connectedness','#e3a6ff']];

/* Self level: earned by tending, noticing and checking in */
function selfXP(st){return st.moments.reduce((a,m)=>a+(+m.xp||0),0)+st.sightings.length*5+st.selfchecks.length*10}
function selfLevel(xp){const l=Math.floor(Math.sqrt(xp/20))+1,cur=20*(l-1)**2,next=20*l**2;return{l,pct:Math.round((xp-cur)/(next-cur)*100),xp,toNext:next-xp}}
function dayKey(iso){return String(iso).slice(0,10)}
function streak(st,today){const days=new Set([...st.moments.map(m=>dayKey(m.at)),...st.sightings.map(s=>dayKey(s.at)),...st.selfchecks.map(s=>dayKey(s.date))]);
 let n=0;const d=new Date(today+'T12:00:00');if(!days.has(today))d.setDate(d.getDate()-1);
 for(;;){const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(days.has(k)){n++;d.setDate(d.getDate()-1)}else break}return n}
function selfGlow(st){const s=[...st.selfchecks].sort((a,b)=>String(b.date).localeCompare(a.date))[0];if(!s)return .5;return CS.reduce((a,c)=>a+(+s.scores?.[c[0]]||0),0)/(5*CS.length)}

const BADGES=[
 ['seed','First seed','Planted your first part',st=>st.parts.length>=1],
 ['hello','First hello','Tended to a part',st=>st.moments.length>=1],
 ['unblend','Caught a blend','Noticed a part blending and asked it to step back',st=>st.moments.some(m=>m.unblended)],
 ['settled','Settled','Helped a part relax all the way',st=>st.moments.some(m=>m.endAct===0&&m.startAct>0)],
 ['thanks','Gratitude','Appreciated your parts 5 times',st=>st.moments.reduce((a,m)=>a+(m.actions||[]).filter(x=>x==='thanks').length,0)>=5],
 ['curious','Endlessly curious','Asked 10 curious questions',st=>st.moments.reduce((a,m)=>a+(m.actions||[]).filter(x=>x==='curious').length,0)>=10],
 ['mapmaker','Map maker','Linked a protector to what it guards',st=>st.parts.some(p=>(p.guards||[]).length)],
 ['trusted','Trusted','A part reached Trusting',st=>st.parts.some(p=>level(p)>=3)],
 ['free','Set free','Unburdened an exile',st=>st.parts.some(p=>p.free)],
 ['sun','Sun keeper','7 Self check-ins',st=>st.selfchecks.length>=7],
 ['streak3','Three days tending','Tended your garden 3 days in a row',(st,t)=>streak(st,t)>=3],
 ['streak7','A week of tending','Tended your garden 7 days in a row',(st,t)=>streak(st,t)>=7]];

const LIST={
Manager:['Inner Critic','Perfectionist','People-Pleaser','Taskmaster','Controller','Caretaker','Pessimist','Hypervigilant Part','Avoidant Part','Judging Part','Planner','Advisor','Monitor','Reassurer','Stoic Part','Image Manager','Fixer','Approval-Seeker','Competitor','Rule Enforcer','Self-Sacrificing Part'],
Firefighter:['Addictive Part','Procrastinator','Self-Harming Part','Explosive Part','Overeater/Binger','Compulsive Shopper','Sexual Part','Numbing Part','Escapist Part','Adrenaline Seeker','Isolationist','Blamer','Gambler','Drinker','Social Butterfly','Over-Spender','Workaholic','Excessive Gamer','Over-Indulger','Impulsive Part'],
Exile:['Abandoned Part','Shamed Part','Fearful Part','Lonely Part','Grief-Stricken Part','Helpless/Hopeless Part','Insecure Part','Unwanted Part','Ashamed Part','Neglected Part','Traumatized Part','Victimized Part','Invisible Part','Guilty Part','Confused Part','Vulnerable Part','Rejected Part','Overwhelmed Part','Abused Part','Despairing Part','Disillusioned Part','Dependent Part','Jealous Part','Embarrassed Part','Unloved Part']};

window.PGGame={TYPES,TYPE_LABEL,LEVELS,level,levelInfo,trust,activation,expression,MOOD,scale,line,FEEL,isSelfLike,question,ACTIONS,actionsFor,REPLY,ELEMENTS,CS,selfXP,selfLevel,streak,selfGlow,BADGES,LIST};
})();
