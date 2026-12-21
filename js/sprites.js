/* The Parts Garden: sprites. Every creature is an SVG drawn at 100x100 with a game outline. */
(function(){
const INK='#1e1233',SKIN='#ffd9c2',ol=(w=3)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=p<0?0:255,a=Math.abs(p);r=Math.round(r+(t-r)*a);g=Math.round(g+(t-g)*a);b=Math.round(b+(t-b)*a);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}

/* Faces. ey is the eye line. Expressions: alarm, angry, worried, sad, neutral, calm, joy */
function face(ey,ex='neutral',cx=50,sp=8){
 const L=cx-sp,R=cx+sp,m=ey+8;let s='';
 const dot=(x,r=3.6)=>`<ellipse cx="${x}" cy="${ey}" rx="${r}" ry="${r*1.18}" fill="${INK}"/><circle cx="${x+1.3}" cy="${ey-1.8}" r="1.4" fill="#fff"/>`;
 const blush=o=>`<ellipse cx="${L-6}" cy="${ey+6}" rx="4.6" ry="3" fill="#ff6f9c" opacity="${o}"/><ellipse cx="${R+6}" cy="${ey+6}" rx="4.6" ry="3" fill="#ff6f9c" opacity="${o}"/>`;
 switch(ex){
 case'alarm':s=`<circle cx="${L}" cy="${ey}" r="5" fill="#fff" ${ol(2)}/><circle cx="${R}" cy="${ey}" r="5" fill="#fff" ${ol(2)}/><circle cx="${L}" cy="${ey}" r="2" fill="${INK}"/><circle cx="${R}" cy="${ey}" r="2" fill="${INK}"/><ellipse cx="${cx}" cy="${m+1}" rx="2.6" ry="3.2" fill="${INK}"/><path d="M${R+11} ${ey-9}q3 5 0 7q-3-2 0-7z" fill="#7fd6ff" stroke="${INK}" stroke-width="1.5"/>`+blush(.35);break;
 case'angry':s=dot(L)+dot(R)+`<path d="M${L-5} ${ey-8}L${L+4} ${ey-4}M${R+5} ${ey-8}L${R-4} ${ey-4}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M${cx-4} ${m+2}q4-4 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+blush(.6);break;
 case'worried':s=dot(L)+dot(R)+`<path d="M${L-4} ${ey-6}L${L+4} ${ey-9}M${R+4} ${ey-6}L${R-4} ${ey-9}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${cx-5} ${m+1}q2.5-2 5 0t5 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`+blush(.45);break;
 case'sad':s=dot(L)+dot(R)+`<path d="M${L-4} ${ey-6}L${L+4} ${ey-8.5}M${R+4} ${ey-6}L${R-4} ${ey-8.5}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M${cx-4} ${m+2}q4-3.5 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${L-1} ${ey+5}q2.5 4 0 6q-2.5-2 0-6z" fill="#7fd6ff" stroke="${INK}" stroke-width="1.2"/>`+blush(.4);break;
 case'calm':s=`<path d="M${L-4} ${ey+1}q4-5 8 0M${R-4} ${ey+1}q4-5 8 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${cx-4} ${m}q4 4 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+blush(.6);break;
 case'joy':s=`<ellipse cx="${L}" cy="${ey}" rx="4.2" ry="5" fill="${INK}"/><ellipse cx="${R}" cy="${ey}" rx="4.2" ry="5" fill="${INK}"/><circle cx="${L+1.5}" cy="${ey-2}" r="1.8" fill="#fff"/><circle cx="${R+1.5}" cy="${ey-2}" r="1.8" fill="#fff"/><circle cx="${L-1.4}" cy="${ey+2}" r=".9" fill="#fff"/><circle cx="${R-1.4}" cy="${ey+2}" r=".9" fill="#fff"/><path d="M${cx-5} ${m-1}h10q0 7-5 7t-5-7z" fill="#e2416f" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`+blush(.75);break;
 default:s=dot(L)+dot(R)+`<path d="M${cx-3.5} ${m+1}h7" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`+blush(.45)}
 return s}

const ANCH={gnome:{eye:54,crown:[50,42],neck:67,hand:[74,78]},fairy:{eye:48,crown:[50,30],neck:63,hand:[70,74]},firefly:{eye:53,crown:[50,33],neck:71,hand:[77,62]},dragon:{eye:57,crown:[50,38],neck:73,hand:[78,72]},mushroom:{eye:66,crown:[50,14],neck:85,hand:[74,78]},wisp:{eye:62,crown:[50,22],neck:79,hand:[72,76]}};
function bloom(x,y,c){return`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(3.4*Math.cos(a*Math.PI/180)).toFixed(2)}" cy="${(3.4*Math.sin(a*Math.PI/180)).toFixed(2)}" r="2.8" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join('')}<circle r="2" fill="#ffd34d" stroke="${INK}" stroke-width="1"/></g>`}
function acc(k,a){const[cx,cy]=a.crown,[hx,hy]=a.hand,ey=a.eye,n=a.neck;switch(k){
 case'crown':return`<path d="M${cx-17} ${cy+2}Q${cx} ${cy-4} ${cx+17} ${cy+2}" stroke="#3fae6a" stroke-width="2.6" fill="none"/>`+bloom(cx-13,cy,'#ff8fc0')+bloom(cx,cy-3,'#fff')+bloom(cx+13,cy,'#7fd6ff');
 case'glasses':return`<g fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="2.2"><circle cx="42" cy="${ey}" r="7"/><circle cx="58" cy="${ey}" r="7"/></g><path d="M49 ${ey}h2" stroke="${INK}" stroke-width="2.2"/>`;
 case'scarf':return`<path d="M31 ${n-2}Q50 ${n+6} 69 ${n-2}L69 ${n+5}Q50 ${n+13} 31 ${n+5}Z" fill="#ff5f7a" ${ol(2)}/><path d="M60 ${n+5}l4 14 7-2-4-13z" fill="#ff5f7a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
 case'lantern':return`<circle cx="${hx}" cy="${hy+6}" r="13" fill="#ffe680" opacity=".4"/><path d="M${hx} ${hy-7}v5" stroke="${INK}" stroke-width="2"/><rect x="${hx-5.5}" y="${hy-2}" width="11" height="14" rx="3" fill="#ffd34d" stroke="${INK}" stroke-width="2"/>`;
 case'bow':return`<g transform="translate(${cx+12} ${cy+1})"><path d="M0 0L-9-7V7ZM0 0L9-7V7Z" fill="#ff8fc0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle r="2.6" fill="#ff5fa2" stroke="${INK}" stroke-width="1.5"/></g>`;
 case'wand':return`<path d="M${hx-4} ${hy+6}L${hx+8} ${hy-14}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M${hx-4} ${hy+6}L${hx+8} ${hy-14}" stroke="#e9b26a" stroke-width="1.6" stroke-linecap="round"/><path d="M${hx+8} ${hy-24}l2.8 5.6 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2-4.5-4.4 6.2-.9z" fill="#ffd34d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
 case'headphones':return`<path d="M${cx-20} ${ey+2}Q${cx-20} ${cy-6} ${cx} ${cy-6}Q${cx+20} ${cy-6} ${cx+20} ${ey+2}" stroke="${INK}" stroke-width="3" fill="none"/><rect x="${cx-25}" y="${ey-4}" width="8" height="12" rx="3" fill="#a98bff" stroke="${INK}" stroke-width="2"/><rect x="${cx+17}" y="${ey-4}" width="8" height="12" rx="3" fill="#a98bff" stroke="${INK}" stroke-width="2"/>`;
 default:return''}}

function body(kind,c){const d=shade(c,-.3),l=shade(c,.45);switch(kind){
 case'gnome':return`<path d="M28 92Q28 60 50 58Q72 60 72 92Z" fill="${c}" ${ol()}/><path d="M36 74q-2 10 0 18M64 74q2 10 0 18" stroke="${d}" stroke-width="2"/><circle cx="50" cy="55" r="15" fill="${SKIN}" ${ol()}/><path d="M35 58Q50 88 65 58Q57 66 50 66Q43 66 35 58Z" fill="#fff" ${ol(2.4)}/><path d="M31 50Q35 30 53 4Q61 24 69 50Q50 44 31 50Z" fill="${d}" ${ol()}/><circle cx="53" cy="5" r="3.6" fill="${l}" stroke="${INK}" stroke-width="2"/>`;
 case'fairy':return`<g fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="2.4"><ellipse cx="28" cy="60" rx="14" ry="22" transform="rotate(-24 28 60)"/><ellipse cx="72" cy="60" rx="14" ry="22" transform="rotate(24 72 60)"/></g><path d="M28 54q-4 8 2 14M72 54q4 8-2 14" stroke="${l}" stroke-width="2" fill="none"/><path d="M36 91L50 58L64 91Q50 96 36 91Z" fill="${c}" ${ol()}/><circle cx="50" cy="47" r="17" fill="${SKIN}" ${ol()}/><path d="M32 49Q30 27 50 27Q70 27 68 49Q63 36 50 36Q37 36 32 49Z" fill="${d}" ${ol()}/>`;
 case'firefly':return`<g fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="2.2"><ellipse cx="33" cy="37" rx="11" ry="18" transform="rotate(-30 33 37)"/><ellipse cx="67" cy="37" rx="11" ry="18" transform="rotate(30 67 37)"/></g><path d="M43 35Q39 21 30 18M57 35Q61 21 70 18" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="30" cy="18" r="3.4" fill="${d}" stroke="${INK}" stroke-width="2"/><circle cx="70" cy="18" r="3.4" fill="${d}" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="83" r="16" fill="#fff3a6" opacity=".6"/><circle cx="50" cy="82" r="10" fill="#ffe14d" ${ol(2.4)}/><ellipse cx="50" cy="56" rx="24" ry="23" fill="${c}" ${ol()}/>`;
 case'dragon':return`<path d="M70 82Q93 84 90 63Q87 73 72 73Z" fill="${c}" ${ol()}/><path d="M29 54Q7 40 12 65Q21 58 30 67Z" fill="${d}" ${ol()}/><path d="M71 54Q93 40 88 65Q79 58 70 67Z" fill="${d}" ${ol()}/><path d="M38 42L34 28L46 38ZM62 42L66 28L54 38Z" fill="#fff1d6" ${ol(2.2)}/><ellipse cx="50" cy="64" rx="25" ry="27" fill="${c}" ${ol()}/><ellipse cx="50" cy="77" rx="14" ry="12" fill="${l}"/>`;
 case'mushroom':return`<rect x="31" y="44" width="38" height="48" rx="17" fill="#fff1e6" ${ol()}/><path d="M10 53Q12 12 50 10Q88 12 90 53Q50 62 10 53Z" fill="${c}" ${ol()}/><g fill="#fff" stroke="${INK}" stroke-width="1.6"><circle cx="30" cy="34" r="6"/><circle cx="53" cy="21" r="4.6"/><circle cx="71" cy="38" r="5.6"/></g>`;
 default:return`<circle cx="50" cy="58" r="41" fill="${c}" opacity=".2"/><path d="M50 9Q81 46 73 70Q65 91 50 91Q35 91 27 70Q19 46 50 9Z" fill="${c}" ${ol()}/><path d="M50 36Q65 56 62 70Q56 82 50 82Q44 82 38 70Q35 56 50 36Z" fill="${l}" opacity=".75"/>`}}

function sparkles(){return`<g class="spk" fill="#ffd34d" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round">${[[12,20,1],[86,26,.8],[90,70,.7],[8,66,.9]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-7L2-2L7 0L2 2L0 7L-2 2L-7 0L-2-2Z"/>`).join('')}</g>`}

/* creature(kind,color,accessory,expression,opts) -> svg string */
function creature(kind='wisp',c='#a98bff',a='none',ex='neutral',o={}){
 const an=ANCH[kind]||ANCH.wisp;
 const inner=(o.free?`<circle cx="50" cy="55" r="46" fill="#ffe680" opacity=".35"/>`:'')+`<ellipse cx="50" cy="95" rx="24" ry="4" fill="${INK}" opacity=".25"/>`+body(kind,c)+face(an.eye,ex)+acc(a,an)+(o.free?sparkles():'');
 if(o.inner)return inner;
 return`<svg viewBox="0 0 100 100" class="${o.cls||'cr'}" aria-hidden="true">${inner}</svg>`}

/* Self, the sun */
function sun(ex='calm',glow=.6){return`<circle cx="50" cy="50" r="${42+7*glow}" fill="#ffe3f4" opacity="${(.12+.28*glow).toFixed(2)}"/>${Array.from({length:10},(_,i)=>{const a=i*36*Math.PI/180;return`<path d="M${(50+43*Math.cos(a)).toFixed(1)} ${(50+43*Math.sin(a)).toFixed(1)}L${(50+28*Math.cos(a+.2)).toFixed(1)} ${(50+28*Math.sin(a+.2)).toFixed(1)}L${(50+28*Math.cos(a-.2)).toFixed(1)} ${(50+28*Math.sin(a-.2)).toFixed(1)}Z" fill="#ffb347" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`}).join('')}<circle cx="50" cy="50" r="27" fill="#ffd34d" ${ol()}/>`+face(48,ex)}

/* Simple game icons for actions and UI (24x24, drawn on cream) */
const ICONS={
 heart:`<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#ff5fa2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
 search:`<circle cx="10.5" cy="10.5" r="6" fill="#7fd6ff" stroke="${INK}" stroke-width="2"/><path d="M15 15l5.5 5.5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
 thanks:`<path d="M4 12l8-8 8 8-8 8z" fill="#ffd34d" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M12 8v8M8 12h8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
 space:`<circle cx="12" cy="12" r="8.5" fill="#bff3e0" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="#3fd8a6" stroke="${INK}" stroke-width="2"/>`,
 key:`<circle cx="8" cy="12" r="4.5" fill="#ffb347" stroke="${INK}" stroke-width="2"/><path d="M12.5 12H21v3M18 12v2.5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
 eye:`<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="3.6" fill="#a98bff" stroke="${INK}" stroke-width="2"/>`,
 warm:`<circle cx="12" cy="12" r="6" fill="#ffb347" stroke="${INK}" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
 feather:`<path d="M19 4C10 4 5 10 5 19c9 0 14-6 14-15z" fill="#bff3e0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M5 19L15 9" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
 role:`<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6-4.4-4.2 6-.8z" fill="#a98bff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
 lock:`<rect x="5" y="10" width="14" height="10" rx="3" fill="#d9cfe6" stroke="${INK}" stroke-width="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="${INK}" stroke-width="2"/>`,
 sprout:`<path d="M12 21v-8" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M12 14c-6 0-8-4-8-7 4 0 8 2 8 7zM12 12c5 0 8-3.5 8-6.5-4 0-8 2-8 6.5z" fill="#3fd8a6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
 gear:`<circle cx="12" cy="12" r="7" fill="#d9cfe6" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="12" r="2.6" fill="#fff7ec" stroke="${INK}" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
 garden:`<path d="M12 21v-8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 14c-6 0-8-4-8-7 4 0 8 2 8 7zM12 12c5 0 8-3.5 8-6.5-4 0-8 2-8 6.5z" fill="currentColor"/>`,
 journal:`<rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
 map:`<circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="5" cy="13" r="2.6" fill="currentColor"/><circle cx="19" cy="13" r="2.6" fill="currentColor"/><circle cx="12" cy="20" r="2.6" fill="currentColor"/><path d="M6.6 15l4 3.4M17.4 15l-4 3.4M12 7.5v10" stroke="currentColor" stroke-width="2"/>`,
 self:`<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
 prep:`<path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 star:`<path d="M12 2.5l2.8 6 6.5.8-4.8 4.5 1.2 6.4L12 17.1l-5.7 3.1 1.2-6.4-4.8-4.5 6.5-.8z" fill="#ffd34d" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
 fire:`<path d="M12 22c-4.4 0-7-2.8-7-6.6 0-3.6 3-5.6 3.6-9.4 2 1.4 3 3 3.2 4.8C13.4 9 14 7 14.2 4c3 2.4 4.8 6 4.8 10.4C19 19 16.4 22 12 22z" fill="#ff7a4d" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
 water:`<path d="M12 3s7 7.6 7 12a7 7 0 0 1-14 0c0-4.4 7-12 7-12z" fill="#7fd6ff" stroke="${INK}" stroke-width="2"/>`,
 wind:`<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
 earth:`<path d="M3 20h18" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M5 20c0-4 3-7 7-7s7 3 7 7z" fill="#c98a54" stroke="${INK}" stroke-width="2"/><path d="M12 13V7" stroke="${INK}" stroke-width="2"/><path d="M12 8c-3 0-4-2-4-4 2 0 4 1 4 4z" fill="#3fd8a6" stroke="${INK}" stroke-width="1.6"/>`,
 light:`<circle cx="12" cy="12" r="5" fill="#fff3a6" stroke="${INK}" stroke-width="2"/><path d="M12 1.5v3.5M12 19v3.5M1.5 12H5M19 12h3.5" stroke="#ffd34d" stroke-width="2.6" stroke-linecap="round"/>`};
function icon(k,cls='ic'){return`<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${ICONS[k]||''}</svg>`}

window.PGArt={creature,sun,icon,face,shade,INK};
})();
