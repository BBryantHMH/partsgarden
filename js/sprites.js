/* The Parts Garden: sprites.
   Every creature is an SVG drawn at 100x100, shaded like a soft vinyl toy, with idle animations
   (blink, breathe, flap, flicker, wag) driven by CSS classes in index.html. */
(function(){
const INK='#2a1f3d',SKIN='#ffd9c2';
function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=p<0?0:255,a=Math.abs(p);r=Math.round(r+(t-r)*a);g=Math.round(g+(t-g)*a);b=Math.round(b+(t-b)*a);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}

/* Shared gradients live in one hidden <svg> so every sprite on the page can use them. */
const made=new Set();let defs=null;
function addDef(id,html){if(made.has(id))return;made.add(id);if(typeof document==='undefined')return;
 if(!defs){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('aria-hidden','true');s.setAttribute('width','0');s.setAttribute('height','0');s.style.position='absolute';s.innerHTML='<defs></defs>';(document.body||document.documentElement).appendChild(s);defs=s.firstChild}
 defs.insertAdjacentHTML('beforeend',html)}
/* g(c): a rounded, lit-from-top-left fill for colour c */
function g(c){c=c.toLowerCase();const id='pg'+c.slice(1);addDef(id,`<radialGradient id="${id}" cx=".4" cy=".32" r=".78" fx=".3" fy=".2"><stop offset="0" stop-color="${shade(c,.62)}"/><stop offset=".42" stop-color="${c}"/><stop offset=".86" stop-color="${shade(c,-.22)}"/><stop offset="1" stop-color="${shade(c,-.34)}"/></radialGradient>`);return`url(#${id})`}
function lg(c){c=c.toLowerCase();const id='pgl'+c.slice(1);addDef(id,`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c,.6)}"/><stop offset=".55" stop-color="${shade(c,.15)}"/><stop offset="1" stop-color="${c}"/></linearGradient>`);return`url(#${id})`}
function hl(){addDef('pghl','<radialGradient id="pghl"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');return'url(#pghl)'}
function glowG(c){const id='pgw'+c.slice(1);addDef(id,`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);return`url(#${id})`}
function shadowG(){addDef('pgsh','<radialGradient id="pgsh"><stop offset="0" stop-color="#2a1f3d" stop-opacity=".42"/><stop offset="1" stop-color="#2a1f3d" stop-opacity="0"/></radialGradient>');return'url(#pgsh)'}
const oc=c=>shade(c,-.52); /* outline in a deep tone of the part's own colour */
const st=(c,w=2.4)=>`stroke="${oc(c)}" stroke-width="${w}" stroke-linejoin="round"`;
const gloss=(cx,cy,rx,ry,rot=-20)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${hl()}"/>`;

/* Faces. ey is the eye line. Expressions: alarm, angry, worried, sad, neutral, calm, joy */
function face(ey,ex='neutral',cx=50,sp=8){
 const L=cx-sp,R=cx+sp,m=ey+8;let s='';
 const eye=(x,r=3.8)=>`<ellipse cx="${x}" cy="${ey}" rx="${r}" ry="${r*1.2}" fill="${INK}"/><ellipse cx="${x+1.4}" cy="${ey-1.9}" rx="1.6" ry="1.4" fill="#fff"/><circle cx="${x-1.2}" cy="${ey+1.9}" r=".8" fill="#fff" opacity=".8"/>`;
 const eyes=(a,b=a)=>`<g class="eyes">${a}${b}</g>`;
 const blush=o=>`<ellipse cx="${L-6}" cy="${ey+6}" rx="4.8" ry="3" fill="#ff6f9c" opacity="${o}"/><ellipse cx="${R+6}" cy="${ey+6}" rx="4.8" ry="3" fill="#ff6f9c" opacity="${o}"/>`;
 switch(ex){
 case'alarm':s=`<g class="eyes"><circle cx="${L}" cy="${ey}" r="5.2" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${R}" cy="${ey}" r="5.2" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${L}" cy="${ey}" r="2.1" fill="${INK}"/><circle cx="${R}" cy="${ey}" r="2.1" fill="${INK}"/></g><ellipse cx="${cx}" cy="${m+1}" rx="2.6" ry="3.2" fill="${INK}"/><path class="sweat" d="M${R+11} ${ey-9}q3 5 0 7q-3-2 0-7z" fill="#7fe0ff" stroke="#3aa6c9" stroke-width="1.2"/>`+blush(.35);break;
 case'angry':s=eyes(eye(L),eye(R))+`<path d="M${L-5} ${ey-8}L${L+4} ${ey-4}M${R+5} ${ey-8}L${R-4} ${ey-4}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M${cx-4} ${m+2}q4-4 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+blush(.65);break;
 case'worried':s=eyes(eye(L),eye(R))+`<path d="M${L-4} ${ey-6}L${L+4} ${ey-9}M${R+4} ${ey-6}L${R-4} ${ey-9}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${cx-5} ${m+1}q2.5-2 5 0t5 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`+blush(.45);break;
 case'sad':s=eyes(eye(L),eye(R))+`<path d="M${L-4} ${ey-6}L${L+4} ${ey-8.5}M${R+4} ${ey-6}L${R-4} ${ey-8.5}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M${cx-4} ${m+2}q4-3.5 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><path class="tear" d="M${L-1} ${ey+5}q2.5 4 0 6q-2.5-2 0-6z" fill="#7fe0ff" stroke="#3aa6c9" stroke-width="1"/>`+blush(.4);break;
 case'calm':s=`<path d="M${L-4} ${ey+1}q4-5 8 0M${R-4} ${ey+1}q4-5 8 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${cx-4} ${m}q4 4 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+blush(.6);break;
 case'joy':s=eyes(`<ellipse cx="${L}" cy="${ey}" rx="4.3" ry="5.1" fill="${INK}"/><ellipse cx="${L+1.5}" cy="${ey-2}" rx="1.9" ry="1.7" fill="#fff"/><circle cx="${L-1.4}" cy="${ey+2}" r=".9" fill="#fff"/>`,`<ellipse cx="${R}" cy="${ey}" rx="4.3" ry="5.1" fill="${INK}"/><ellipse cx="${R+1.5}" cy="${ey-2}" rx="1.9" ry="1.7" fill="#fff"/><circle cx="${R-1.4}" cy="${ey+2}" r=".9" fill="#fff"/>`)+`<path d="M${cx-5} ${m-1}h10q0 7-5 7t-5-7z" fill="#e2416f" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${cx-2.5} ${m+3.6}q2.5-1.6 5 0" fill="#ff8fb1"/>`+blush(.75);break;
 default:s=eyes(eye(L),eye(R))+`<path d="M${cx-3.5} ${m+1}h7" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`+blush(.45)}
 return s}

const ANCH={gnome:{eye:54,crown:[50,42],neck:67,hand:[74,78]},fairy:{eye:48,crown:[50,30],neck:63,hand:[70,74]},firefly:{eye:53,crown:[50,33],neck:71,hand:[77,62]},dragon:{eye:57,crown:[50,38],neck:73,hand:[78,72]},mushroom:{eye:66,crown:[50,14],neck:85,hand:[74,78]},wisp:{eye:62,crown:[50,22],neck:79,hand:[72,76]}};
function bloom(x,y,c){return`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(3.4*Math.cos(a*Math.PI/180)).toFixed(2)}" cy="${(3.4*Math.sin(a*Math.PI/180)).toFixed(2)}" r="2.9" fill="${g(c)}" ${st(c,1)}/>`).join('')}<circle r="2.1" fill="${g('#ffd34d')}" ${st('#ffd34d',1)}/></g>`}
function acc(k,a){const[cx,cy]=a.crown,[hx,hy]=a.hand,ey=a.eye,n=a.neck;switch(k){
 case'crown':return`<path d="M${cx-17} ${cy+2}Q${cx} ${cy-4} ${cx+17} ${cy+2}" stroke="#3fae6a" stroke-width="2.6" fill="none"/>`+bloom(cx-13,cy,'#ff8fc0')+bloom(cx,cy-3,'#ffffff')+bloom(cx+13,cy,'#7fd6ff');
 case'glasses':return`<g fill="#e8fbff" fill-opacity=".35" stroke="${INK}" stroke-width="2.2"><circle cx="42" cy="${ey}" r="7"/><circle cx="58" cy="${ey}" r="7"/></g><path d="M49 ${ey}h2" stroke="${INK}" stroke-width="2.2"/><path d="M38 ${ey-3}q2-3 5-3M54 ${ey-3}q2-3 5-3" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/>`;
 case'scarf':return`<path d="M31 ${n-2}Q50 ${n+6} 69 ${n-2}L69 ${n+5}Q50 ${n+13} 31 ${n+5}Z" fill="${g('#ff5f7a')}" ${st('#ff5f7a',2)}/><path class="tail" d="M60 ${n+5}l4 14 7-2-4-13z" fill="${g('#ff5f7a')}" ${st('#ff5f7a',2)}/>`;
 case'lantern':return`<circle class="glow" cx="${hx}" cy="${hy+6}" r="15" fill="${glowG('#ffe680')}"/><path d="M${hx} ${hy-7}v5" stroke="${INK}" stroke-width="2"/><rect x="${hx-5.5}" y="${hy-2}" width="11" height="14" rx="3.5" fill="${g('#ffd34d')}" ${st('#ffd34d',2)}/>`;
 case'bow':return`<g transform="translate(${cx+12} ${cy+1})"><path d="M0 0L-9-7V7ZM0 0L9-7V7Z" fill="${g('#ff8fc0')}" ${st('#ff8fc0',1.8)}/><circle r="2.8" fill="${g('#ff5fa2')}" ${st('#ff5fa2',1.4)}/></g>`;
 case'wand':return`<path d="M${hx-4} ${hy+6}L${hx+8} ${hy-14}" stroke="#a7743c" stroke-width="3.4" stroke-linecap="round"/><path d="M${hx-4} ${hy+6}L${hx+8} ${hy-14}" stroke="#f0c48a" stroke-width="1.4" stroke-linecap="round"/><g class="twinkle" style="transform-origin:${hx+8}px ${hy-18}px"><path d="M${hx+8} ${hy-24}l2.8 5.6 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2-4.5-4.4 6.2-.9z" fill="${g('#ffd34d')}" ${st('#ffd34d',1.6)}/></g>`;
 case'headphones':return`<path d="M${cx-20} ${ey+2}Q${cx-20} ${cy-6} ${cx} ${cy-6}Q${cx+20} ${cy-6} ${cx+20} ${ey+2}" stroke="${shade('#a98bff',-.4)}" stroke-width="3" fill="none"/><rect x="${cx-25}" y="${ey-4}" width="8" height="12" rx="3.5" fill="${g('#a98bff')}" ${st('#a98bff',2)}/><rect x="${cx+17}" y="${ey-4}" width="8" height="12" rx="3.5" fill="${g('#a98bff')}" ${st('#a98bff',2)}/>`;
 default:return''}}

function body(kind,c){const d=shade(c,-.28),l=shade(c,.45),W='#ffffff',CR='#fff1e6';switch(kind){
 case'gnome':return`<g class="breathe"><path d="M28 92Q28 60 50 58Q72 60 72 92Z" fill="${g(c)}" ${st(c)}/>${gloss(38,72,5,9,15)}<circle cx="50" cy="55" r="15" fill="${g(SKIN)}" ${st('#e8a98a')}/><ellipse cx="44" cy="49" rx="5" ry="3.4" fill="${hl()}"/><path d="M35 58Q50 88 65 58Q57 66 50 66Q43 66 35 58Z" fill="${g(W)}" ${st('#d9d2e6',2)}/></g><g class="hat"><path d="M31 50Q35 30 53 4Q61 24 69 50Q50 44 31 50Z" fill="${g(d)}" ${st(d)}/>${gloss(45,32,3.5,10,25)}<circle cx="53" cy="5" r="3.8" fill="${g(l)}" ${st(l,1.8)}/></g>`;
 case'fairy':return`<g class="wl"><ellipse cx="28" cy="60" rx="14" ry="22" transform="rotate(-24 28 60)" fill="${glowG('#ffffff')}" stroke="${shade(c,-.1)}" stroke-width="2"/><path d="M28 54q-4 8 2 14" stroke="${l}" stroke-width="2" fill="none"/></g><g class="wr"><ellipse cx="72" cy="60" rx="14" ry="22" transform="rotate(24 72 60)" fill="${glowG('#ffffff')}" stroke="${shade(c,-.1)}" stroke-width="2"/><path d="M72 54q4 8-2 14" stroke="${l}" stroke-width="2" fill="none"/></g><g class="breathe"><path d="M36 91L50 58L64 91Q50 96 36 91Z" fill="${g(c)}" ${st(c)}/><circle cx="50" cy="47" r="17" fill="${g(SKIN)}" ${st('#e8a98a')}/><path d="M32 49Q30 27 50 27Q70 27 68 49Q63 36 50 36Q37 36 32 49Z" fill="${g(d)}" ${st(d)}/>${gloss(42,32,7,3,-15)}</g>`;
 case'firefly':return`<g class="wl"><ellipse cx="33" cy="37" rx="11" ry="18" transform="rotate(-30 33 37)" fill="${glowG('#ffffff')}" stroke="${l}" stroke-width="2"/></g><g class="wr"><ellipse cx="67" cy="37" rx="11" ry="18" transform="rotate(30 67 37)" fill="${glowG('#ffffff')}" stroke="${l}" stroke-width="2"/></g><path d="M43 35Q39 21 30 18M57 35Q61 21 70 18" stroke="${oc(c)}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="30" cy="18" r="3.6" fill="${g(d)}" ${st(d,1.6)}/><circle cx="70" cy="18" r="3.6" fill="${g(d)}" ${st(d,1.6)}/><circle class="glow" cx="50" cy="82" r="20" fill="${glowG('#fff3a6')}"/><circle cx="50" cy="82" r="10" fill="${g('#ffe14d')}" ${st('#ffe14d',2)}/><g class="breathe"><ellipse cx="50" cy="56" rx="24" ry="23" fill="${g(c)}" ${st(c)}/>${gloss(39,43,8,5,-25)}</g>`;
 case'dragon':return`<path class="tail" d="M70 82Q93 84 90 63Q87 73 72 73Z" fill="${g(c)}" ${st(c)}/><g class="wl"><path d="M29 54Q7 40 12 65Q21 58 30 67Z" fill="${g(d)}" ${st(d)}/></g><g class="wr"><path d="M71 54Q93 40 88 65Q79 58 70 67Z" fill="${g(d)}" ${st(d)}/></g><g class="breathe"><path d="M38 42L34 28L46 38ZM62 42L66 28L54 38Z" fill="${g('#fff1d6')}" ${st('#e0c49a',2)}/><ellipse cx="50" cy="64" rx="25" ry="27" fill="${g(c)}" ${st(c)}/><ellipse cx="50" cy="77" rx="14" ry="12" fill="${g(l)}"/>${gloss(39,48,8,5,-25)}</g>`;
 case'mushroom':return`<g class="breathe"><rect x="31" y="44" width="38" height="48" rx="17" fill="${g(CR)}" ${st('#e8c9b5')}/></g><g class="hat"><path d="M10 53Q12 12 50 10Q88 12 90 53Q50 62 10 53Z" fill="${g(c)}" ${st(c)}/><g fill="${g(W)}" stroke="${shade(c,-.15)}" stroke-width="1.4"><circle cx="30" cy="34" r="6"/><circle cx="53" cy="21" r="4.6"/><circle cx="71" cy="38" r="5.6"/></g>${gloss(32,24,9,4,-25)}</g>`;
 default:return`<circle class="glow" cx="50" cy="58" r="44" fill="${glowG(c)}" opacity=".55"/><g class="flame"><path d="M50 9Q81 46 73 70Q65 91 50 91Q35 91 27 70Q19 46 50 9Z" fill="${g(c)}" ${st(c)}/><path d="M50 36Q65 56 62 70Q56 82 50 82Q44 82 38 70Q35 56 50 36Z" fill="${l}" opacity=".7"/>${gloss(40,40,5,11,20)}</g>`}}

function sparkles(){return`<g class="spk" fill="#ffe14d" stroke="#c99a00" stroke-width="1.2" stroke-linejoin="round">${[[12,20,1],[86,26,.8],[90,70,.7],[8,66,.9]].map(([x,y,s],i)=>`<path style="animation-delay:${i*.4}s;transform-origin:${x}px ${y}px" transform="translate(${x} ${y}) scale(${s})" d="M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z"/>`).join('')}</g>`}

/* creature(kind,color,accessory,expression,opts) -> svg string */
function creature(kind='wisp',c='#a98bff',a='none',ex='neutral',o={}){
 const an=ANCH[kind]||ANCH.wisp,dl=(o.delay??-(Math.random()*3)).toFixed(2);
 const inner=`<g class="spr ex-${ex}" style="--d:${dl}s">`+(o.free?`<circle class="glow" cx="50" cy="55" r="48" fill="${glowG('#ffe680')}"/>`:'')+`<ellipse class="gshadow" cx="50" cy="95" rx="26" ry="4.5" fill="${shadowG()}"/><g class="hop">`+body(kind,c)+`<g class="facewrap">`+face(an.eye,ex)+`</g>`+acc(a,an)+`</g>`+(o.free?sparkles():'')+`</g>`;
 if(o.inner)return inner;
 return`<svg viewBox="0 0 100 100" class="${o.cls??'cr'}" aria-hidden="true">${inner}</svg>`}

/* Self, the sun */
function sun(ex='calm',glow=.6){const y='#ffd34d';return`<g class="spr ex-${ex}" style="--d:0s"><circle class="glow" cx="50" cy="50" r="${46+4*glow}" fill="${glowG('#fff3a6')}" opacity="${(.5+.5*glow).toFixed(2)}"/><g class="rays">${Array.from({length:10},(_,i)=>{const a=i*36*Math.PI/180;return`<path d="M${(50+44*Math.cos(a)).toFixed(1)} ${(50+44*Math.sin(a)).toFixed(1)}L${(50+28*Math.cos(a+.2)).toFixed(1)} ${(50+28*Math.sin(a+.2)).toFixed(1)}L${(50+28*Math.cos(a-.2)).toFixed(1)} ${(50+28*Math.sin(a-.2)).toFixed(1)}Z" fill="${g('#ffb347')}" ${st('#ffb347',1.8)}/>`}).join('')}</g><g class="breathe"><circle cx="50" cy="50" r="27" fill="${g(y)}" ${st(y,2.4)}/>${gloss(40,38,9,6,-25)}<g class="facewrap">`+face(48,ex)+`</g></g></g>`}

/* Game icons (24x24) */
const ICONS={
 heart:()=>`<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${g('#ff5fa2')}" ${st('#ff5fa2',1.6)}/><ellipse cx="8.4" cy="8.6" rx="2" ry="1.3" fill="#fff" opacity=".8" transform="rotate(-30 8.4 8.6)"/>`,
 search:()=>`<circle cx="10.5" cy="10.5" r="6" fill="${g('#7fd6ff')}" ${st('#7fd6ff',1.8)}/><ellipse cx="8.6" cy="8.4" rx="2" ry="1.3" fill="#fff" opacity=".85" transform="rotate(-30 8.6 8.4)"/><path d="M15 15l5.5 5.5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
 thanks:()=>`<path d="M4 12l8-8 8 8-8 8z" fill="${g('#ffd34d')}" ${st('#ffd34d',1.6)}/><path d="M12 8v8M8 12h8" stroke="${oc('#ffd34d')}" stroke-width="2" stroke-linecap="round"/>`,
 space:()=>`<circle cx="12" cy="12" r="8.5" fill="${g('#bff3e0')}" ${st('#3fd8a6',1.6)}/><circle cx="12" cy="12" r="4" fill="${g('#3fd8a6')}" ${st('#3fd8a6',1.4)}/>`,
 key:()=>`<circle cx="8" cy="12" r="4.5" fill="${g('#ffb347')}" ${st('#ffb347',1.8)}/><path d="M12.5 12H21v3M18 12v2.5" stroke="${oc('#ffb347')}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
 eye:()=>`<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z" fill="${g('#ffffff')}" ${st('#a98bff',1.6)}/><circle cx="12" cy="12" r="3.6" fill="${g('#a98bff')}" ${st('#a98bff',1.4)}/>`,
 warm:()=>`<circle cx="12" cy="12" r="6" fill="${g('#ffb347')}" ${st('#ffb347',1.6)}/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="${oc('#ffb347')}" stroke-width="2" stroke-linecap="round"/>`,
 feather:()=>`<path d="M19 4C10 4 5 10 5 19c9 0 14-6 14-15z" fill="${g('#bff3e0')}" ${st('#3fd8a6',1.6)}/><path d="M5 19L15 9" stroke="${oc('#3fd8a6')}" stroke-width="2" stroke-linecap="round"/>`,
 role:()=>`<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6-4.4-4.2 6-.8z" fill="${g('#a98bff')}" ${st('#a98bff',1.6)}/>`,
 lock:()=>`<rect x="5" y="10" width="14" height="10" rx="3" fill="${g('#d9cfe6')}" ${st('#d9cfe6',1.6)}/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="${oc('#d9cfe6')}" stroke-width="2"/>`,
 sprout:()=>`<path d="M12 21v-8" stroke="#2f9e6b" stroke-width="2.4" stroke-linecap="round"/><path d="M12 14c-6 0-8-4-8-7 4 0 8 2 8 7zM12 12c5 0 8-3.5 8-6.5-4 0-8 2-8 6.5z" fill="${g('#3fe0a6')}" ${st('#3fe0a6',1.4)}/>`,
 gear:()=>`<path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="${oc('#c9b8ff')}" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="12" r="7" fill="${g('#c9b8ff')}" ${st('#c9b8ff',1.6)}/><circle cx="12" cy="12" r="2.6" fill="#fff" ${st('#c9b8ff',1.4)}/>`,
 garden:()=>`<path d="M12 21v-8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 14c-6 0-8-4-8-7 4 0 8 2 8 7zM12 12c5 0 8-3.5 8-6.5-4 0-8 2-8 6.5z" fill="currentColor"/>`,
 journal:()=>`<rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
 map:()=>`<circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="5" cy="13" r="2.6" fill="currentColor"/><circle cx="19" cy="13" r="2.6" fill="currentColor"/><circle cx="12" cy="20" r="2.6" fill="currentColor"/><path d="M6.6 15l4 3.4M17.4 15l-4 3.4M12 7.5v10" stroke="currentColor" stroke-width="2"/>`,
 self:()=>`<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
 prep:()=>`<path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 star:()=>`<path d="M12 2.5l2.8 6 6.5.8-4.8 4.5 1.2 6.4L12 17.1l-5.7 3.1 1.2-6.4-4.8-4.5 6.5-.8z" fill="${g('#ffd34d')}" ${st('#ffd34d',1.6)}/><ellipse cx="9.5" cy="9" rx="1.8" ry="1.1" fill="#fff" opacity=".8" transform="rotate(-30 9.5 9)"/>`,
 fire:()=>`<path d="M12 22c-4.4 0-7-2.8-7-6.6 0-3.6 3-5.6 3.6-9.4 2 1.4 3 3 3.2 4.8C13.4 9 14 7 14.2 4c3 2.4 4.8 6 4.8 10.4C19 19 16.4 22 12 22z" fill="${g('#ff7a4d')}" ${st('#ff7a4d',1.6)}/>`,
 water:()=>`<path d="M12 3s7 7.6 7 12a7 7 0 0 1-14 0c0-4.4 7-12 7-12z" fill="${g('#7fd6ff')}" ${st('#7fd6ff',1.6)}/>`,
 wind:()=>`<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7" fill="none" stroke="#3aa6c9" stroke-width="2.4" stroke-linecap="round"/>`,
 earth:()=>`<path d="M5 20c0-4 3-7 7-7s7 3 7 7z" fill="${g('#c98a54')}" ${st('#c98a54',1.6)}/><path d="M12 13V7" stroke="#2f9e6b" stroke-width="2"/><path d="M12 8c-3 0-4-2-4-4 2 0 4 1 4 4z" fill="${g('#3fe0a6')}" ${st('#3fe0a6',1.2)}/>`,
 light:()=>`<circle cx="12" cy="12" r="9" fill="${glowG('#fff3a6')}"/><circle cx="12" cy="12" r="5" fill="${g('#fff3a6')}" ${st('#ffd34d',1.6)}/>`};
function icon(k,cls='ic'){return`<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${ICONS[k]?ICONS[k]():''}</svg>`}

window.PGArt={creature,sun,icon,face,shade,g,lg,hl,glowG,shadowG,INK};
})();
