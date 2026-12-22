/* The Parts Garden: app */
{
const A=window.PGArt,G=window.PGGame,St=window.PGStore,C=window.PGContent,INK=A.INK;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ldate=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const ldt=(d=new Date())=>`${ldate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const pdt=s=>{const[a,b='00:00']=String(s).split('T');const[y,m,d]=a.split('-').map(Number);const[h,mi]=b.split(':').map(Number);return new Date(y,m-1,d,h||0,mi||0)};
const fday=s=>pdt(s).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});
const fshort=s=>pdt(s).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const ftime=s=>pdt(s).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,'').slice(0,16);
const isoNow=()=>new Date().toISOString();
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)}
const buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}};

const CREATURES=[['gnome','Gnome'],['fairy','Fairy'],['bunny','Bunny'],['kitty','Kitty'],['bear','Bear'],['owl','Owl'],['hedgehog','Hedgehog'],['frog','Frog'],['bee','Bee'],['firefly','Firefly'],['dragon','Little dragon'],['snail','Snail'],['mushroom','Toadstool elf'],['ghost','Ghost'],['mochi','Mochi'],['cloud','Cloud puff'],['wisp','Wisp']];
const COLORS=[['#a98bff','Lilac'],['#c9b8ff','Lavender'],['#8a5ad8','Grape'],['#8fa8ff','Periwinkle'],['#5ec8ff','Sky'],['#2fc6c6','Teal'],['#3fd8a6','Mint'],['#b8f06a','Lime'],['#ffd34d','Lemon'],['#ffc75f','Honey'],['#ff9e6b','Peach'],['#ff6b5a','Cherry'],['#ff6f9c','Rose'],['#ff8fc0','Bubblegum'],['#ffb3c7','Blush'],['#c9967a','Cocoa'],['#f1efff','Cloud white'],['#5b5470','Charcoal']];
const HEADS=[['none','Nothing'],['crown','Flower crown'],['bow','Bow'],['glasses','Glasses'],['headphones','Headphones'],['beanie','Beanie'],['witch','Witch hat'],['tophat','Top hat'],['party','Party hat'],['sprout','Sprout'],['halo','Halo'],['bandaid','Bandage']];
const ITEMS=[['none','Nothing'],['clipboard','Clipboard'],['coffee','Coffee'],['magnifier','Magnifier'],['lantern','Lantern'],['wand','Star wand'],['scarf','Scarf'],['balloon','Balloon'],['teddy','Teddy'],['umbrella','Umbrella'],['shield','Shield'],['book','Book'],['heart','Heart'],['extinguisher','Extinguisher'],['bucket','Water bucket']];
HEADS.push(['goldcrown','Golden crown'],['sunnies','Star sunnies']);ITEMS.push(['bouquet','Bouquet']);
const PREM=new Set(['goldcrown','sunnies','bouquet']);
const ITEM_KEYS=new Set(ITEMS.map(x=>x[0]));
const DEF_CREATURE={Manager:'gnome',Firefighter:'dragon',Exile:'bunny',Unsure:'wisp'};
const DEF_ITEM={Manager:'clipboard',Firefighter:'extinguisher',Exile:'teddy',Unsure:'none'};
const LEADS=[['Self','Mostly Self'],['Blended','Blended'],['Part','Part took over']];

/* ---------- data helpers ---------- */
const parts=()=>St.all('parts').sort((a,b)=>String(a.created||'').localeCompare(b.created||''));
const part=id=>St.get('parts',id);
const state=()=>({parts:St.all('parts'),sightings:St.all('sightings'),selfchecks:St.all('selfchecks'),moments:St.all('moments'),questions:St.all('questions')});
const fxOf=p=>{const a=G.activation(p);return p.free?'':p.type==='Exile'&&a>=3?'rain':p.type==='Firefighter'&&a>=2?'embers':''};
const sprite=(p,cls='cr',ex)=>A.creature(p.creature,p.color,p.acc,ex||G.expression(p),{cls,free:p.free,item:p.item,type:p.type,fx:fxOf(p),burden:p.type==='Exile'&&!p.free,lv:cls==='av'?0:G.level(p)});
const meta=()=>Object.assign({id:'player',spent:0,owned:[],lessons:{},gifts:{}},St.get('meta','player')||{});
const saveMeta=f=>St.put('meta',Object.assign(meta(),f,{updated:new Date().toISOString()}));
const owns=id=>meta().owned.includes(id);
const coins=()=>C.balance(state(),meta());
const selfLvNow=()=>G.selfLevel(G.selfXP(state())).l;
const label=p=>p?p.name:'Not sure which part';
const typeOf=p=>G.TYPES.includes(p?.type)?p.type:'Unsure';
async function savePart(p,f){const n=Object.assign({},p,f,{updated:isoNow()});await St.put('parts',n);return n}
function fieldsFor(p){const ex=p.type==='Exile';return[['triggers','Shows up when','What tends to bring it forward?'],['says','What it says','Its words, tone, favorite lines'],['body','Where I feel it','In or around my body'],['looks','How it looks to me','An image, posture, energy'],['age','How old it feels',''],ex?['burden','What it carries','The feeling or belief it holds']:['job','Its job','What it is trying to do for me'],ex?['wants','What it longs for','To be seen, held, believed']:['fears','What it fears would happen','If it stopped doing its job'],['gift',ex?'What it is like when free':'Its gift','What it brings when it is not in overdrive'],['needs','What it needs from Self','To trust me a little more'],['newRole','Its new role','After unburdening, what it chose to do'],['notes','Notes','']]}
function badgesEarned(){const st=state(),t=ldate();return new Set(G.BADGES.filter(b=>b[3](st,t)).map(b=>b[0]))}

/* ---------- UI state (kept across reloads) ---------- */
let ui={view:'garden'},dirty=false;
const H=window.claude?.hot;
function go(view,extra={}){const gp=ui.gp;ui=Object.assign({view},extra);if(view==='garden'&&extra.gp===undefined)ui.gp=gp||0;render();scrollTo({top:0})}

/* ---------- HUD + tabs ---------- */
const TABS=[['garden','Garden'],['journal','Journal'],['learn','Learn'],['shop','Shop'],['self','Self']];
function hud(){const st=state(),sl=G.selfLevel(G.selfXP(st)),sk=G.streak(st,ldate());
 $('#hud').innerHTML=`<button class="hudself" data-go="self" aria-label="Self level ${sl.l}"><svg viewBox="0 0 100 100" class="hsun">${A.sun('joy',G.selfGlow(st))}</svg><span><b>Self Lv ${sl.l}</b><i class="bar"><i style="width:${sl.pct}%"></i></i></span></button><span class="streak" title="Days you've tended your garden. It never resets.">${A.icon('sprout')}<b>${sk}</b></span><button class="coins" id="coins" data-go="shop" aria-label="${coins()} sunbeams. Open the shop">${A.icon('coin')}<b>${coins()}</b></button><button class="iconbtn" data-go="settings" aria-label="Settings and backup">${A.icon('gear')}</button>`}
function tabs(){const top={book:'garden',story:'garden',polar:'garden',sos:'garden',part:'garden',add:'garden',build:'garden',encounter:'garden',log:'journal',recap:'journal',export:'journal',settings:'garden',intro:'garden',map:'garden',prep:'journal',lesson:'learn'}[ui.view]||ui.view;
 $('#tabs').innerHTML=TABS.map(([k,n])=>`<button type="button" data-go="${k}" ${top===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${A.icon(k).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg><span>${n}</span></button>`).join('');
 $('#tabs').hidden=ui.view==='encounter';
 $('#fab').hidden=St.readOnly||['log','build','encounter','add','intro','settings','garden','sos','recap','export','polar','book','story'].includes(ui.view)}

/* ---------- garden ---------- */
const ZONES={Manager:{x:8,y:266,w:190,h:92,t:'Mushroom gate',s:'Managers',lx:72,ly:224,c:'#cdbbff',d:'#ffffff',max:124},Firefighter:{x:202,y:266,w:190,h:92,t:'The well',s:'Firefighters',lx:262,ly:224,c:'#ffb8a8',d:'#ffd34d',max:124},Unsure:{x:14,y:392,w:236,h:60,t:'Mossy clearing',s:'Not sure yet',lx:326,ly:416,c:'#a8f0d0',d:'#a98bff',max:84},Exile:{x:96,y:492,w:208,h:84,t:'Hollow tree',s:'Exiles',lx:200,ly:452,c:'#ffc4e2',d:'#7fd6ff',max:104}};
function slots(z,n){if(!n)return[];let best={s:0};for(let c=1;c<=n;c++){const r=Math.ceil(n/c),s=Math.min(z.w/c,z.h/r-12,70);if(s>best.s)best={s,c,r}}
 const{s,c,r}=best,cw=z.w/c,rh=z.h/r;return Array.from({length:n},(_,i)=>{const row=Math.floor(i/c),col=i%c,inRow=Math.min(c,n-row*c),off=(z.w-inRow*cw)/2;return{x:z.x+off+col*cw+cw/2,y:z.y+row*rh+rh/2-6,s}})}

/* ---------- garden layout: grows taller as the garden fills up ---------- */
function gardenLayout(){const by=t=>parts().filter(p=>typeOf(p)===t),M=by('Manager'),F=by('Firefighter'),U=by('Unsure'),X=by('Exile');
 const grid=(n,w,minC,maxPer=9)=>{if(!n)return{per:0,rows:0};const per=Math.max(1,Math.min(n,maxPer,Math.floor(w/minC)));return{per,rows:Math.ceil(n/per)}};
 const gm=grid(M.length,190,62),gf=grid(F.length,190,62),R1=Math.max(gm.rows,gf.rows),E1=R1>1?(R1-1)*76-8:0;
 const gu=grid(U.length,236,66),E2=U.length?30+(gu.rows-1)*64:0,E=E1+E2;
 const gx=X.length<=4?{per:X.length,rows:X.length?1:0}:grid(X.length,208,1,Math.min(5,Math.ceil(X.length/2)));
 const place=(ps,g,z,front,step,szOne,szMany)=>{const out=[];ps.forEach((p,i)=>{const r=Math.floor(i/g.per),inRow=Math.min(g.per,ps.length-r*g.per),cw=z.w/inRow,c=i-r*g.per,base=g.rows===1?Math.min(szOne,cw*1.18):Math.min(szMany,cw*1.08);out.push({p,r,c,x:z.x+c*cw+cw/2,yb:front-(g.rows-1-r)*step,base,cw,crowd:g.rows>1||cw<80})});return out};
 const L={Manager:place(M,gm,ZONES.Manager,358+E1,76,124,70),Firefighter:place(F,gf,ZONES.Firefighter,358+E1,76,124,70),Unsure:place(U,gu,ZONES.Unsure,452+E1+(gu.rows-1)*64,64,84,66),Exile:place(X,gx,ZONES.Exile,576+E-(X.length>=4?12:0),46,104,60)};
 return{L,E1,E2,E,H:600+E}}

/* ---------- garden decorations (bought in the shop) ---------- */
const DECO_ART={
 lights:{bb:[0,196,210,70],d:()=>{const pts=[];for(let i=0;i<=16;i++){const t=i/16,x=10+182*t,seg=t<.5?t*2:(t-.5)*2,y=234+14*Math.sin(Math.PI*seg);pts.push([x,y])}const cols=['#ff8fc0','#ffd34d','#7fd6ff','#a98bff','#3fe0a6'];return`<path d="M10 234Q55 262 101 234Q146 262 192 234" fill="none" stroke="#6e6585" stroke-width="1.2"/>${pts.map(([x,y],i)=>`<g class="bulb" style="animation-delay:${(i%5)*.3}s"><circle cx="${x.toFixed(1)}" cy="${(y+3).toFixed(1)}" r="6" fill="${A.glowG(cols[i%5])}"/><ellipse cx="${x.toFixed(1)}" cy="${(y+3).toFixed(1)}" rx="2.4" ry="3.2" fill="${A.g(cols[i%5])}"/></g>`).join('')}`}},
 birdhouse:{bb:[176,168,44,100],d:()=>`<rect x="194" y="204" width="5" height="60" rx="2.5" fill="${A.g('#e0a878')}"/><path d="M182 192L196.5 176L211 192Z" fill="${A.g('#ff6b8a')}" stroke="#c23b5e" stroke-width="1.2" stroke-linejoin="round"/><rect x="185" y="190" width="23" height="20" rx="3" fill="${A.g('#ffe680')}" stroke="#c99a00" stroke-width="1.2"/><circle cx="196.5" cy="199" r="3.6" fill="#5b5470"/><g class="peek"><circle cx="196.5" cy="199.5" r="2.6" fill="${A.g('#7fd6ff')}"/><circle cx="197.4" cy="198.8" r=".7" fill="#2a1f3d"/></g>`},
 ducks:{bb:[244,250,80,36],d:()=>[[268,264,0],[298,268,1.2]].map(([x,y,dl])=>`<g class="paddle" style="animation-delay:-${dl}s"><ellipse cx="${x}" cy="${y+4}" rx="9" ry="5" fill="${A.g('#ffe14d')}" stroke="#c99a00" stroke-width="1"/><circle cx="${x+6}" cy="${y-2}" r="4.2" fill="${A.g('#ffe14d')}" stroke="#c99a00" stroke-width="1"/><path d="M${x+9.5} ${y-2}l4 .8-4 1.2z" fill="#ff9e6b"/><circle cx="${x+7}" cy="${y-3}" r=".9" fill="#2a1f3d"/><path d="M${x-9} ${y+3}l-3-3" stroke="#c99a00" stroke-width="1.2"/></g>`).join('')},
 bench:{bb:[322,418,64,48],d:()=>`<ellipse cx="354" cy="462" rx="26" ry="3.5" fill="${A.shadowG()}"/><path d="M334 448v12M374 448v12" stroke="#8a6fc0" stroke-width="3" stroke-linecap="round"/><rect x="330" y="444" width="48" height="6" rx="3" fill="${A.g('#c9b8ff')}" stroke="#8a6fc0" stroke-width="1"/><rect x="332" y="428" width="44" height="5" rx="2.5" fill="${A.g('#c9b8ff')}" stroke="#8a6fc0" stroke-width="1"/><rect x="332" y="435" width="44" height="5" rx="2.5" fill="${A.g('#c9b8ff')}" stroke="#8a6fc0" stroke-width="1"/><path d="M336 433v11M372 433v11" stroke="#8a6fc0" stroke-width="2.4"/><path d="M352 427c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z" fill="#ff8fc0"/>`},
 mushrooms:{bb:[8,520,70,50],d:()=>Array.from({length:7},(_,i)=>{const a=i/7*Math.PI*2,x=42+20*Math.cos(a),y=548+8*Math.sin(a),c=['#ff6b6b','#ff8fc0','#a98bff'][i%3];return`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-2" y="-3" width="4" height="7" rx="2" fill="#fff1e6" stroke="#e8c9b5" stroke-width=".8"/><path d="M-6-2Q-6-9 0-9Q6-9 6-2Z" fill="${A.g(c)}" stroke="${A.shade(c,-.4)}" stroke-width=".8"/><circle cx="-2" cy="-6" r="1" fill="#fff"/><circle cx="2.2" cy="-5" r=".8" fill="#fff"/></g>`}).join('')+`<g class="twinkle2"><circle cx="42" cy="540" r="1.6" fill="#ffe680"/><circle cx="52" cy="534" r="1.2" fill="#ffe680"/></g>`},
 fountain:{bb:[8,446,72,72],d:()=>`<ellipse cx="44" cy="512" rx="30" ry="4" fill="${A.shadowG()}"/><path d="M18 498q26 14 52 0v6q-26 12-52 0z" fill="${A.g('#d8f6ff')}" stroke="#8bc9d8" stroke-width="1.2"/><ellipse cx="44" cy="498" rx="26" ry="7" fill="${A.g('#7fe6f5')}" stroke="#8bc9d8" stroke-width="1.2"/><rect x="40" y="474" width="8" height="24" rx="3" fill="${A.g('#d8f6ff')}" stroke="#8bc9d8" stroke-width="1"/><ellipse cx="44" cy="474" rx="12" ry="4" fill="${A.g('#d8f6ff')}" stroke="#8bc9d8" stroke-width="1"/><g class="spray" stroke="#7fe6f5" stroke-width="2" fill="none" stroke-linecap="round"><path d="M44 472q-10-14-18 4"/><path d="M44 472q10-14 18 4"/><path d="M44 472v-10"/></g><circle class="twinkle2" cx="44" cy="460" r="2" fill="#fff"/>`},
 kite:{bb:[260,20,120,190],d:()=>`<path d="M330 80Q300 140 300 200" fill="none" stroke="#9a8fb0" stroke-width="1"/><g class="sway" style="transform-origin:330px 80px;animation-duration:3.6s"><path d="M330 40L346 62L330 84L314 62Z" fill="${A.g('#ff8fc0')}" stroke="#c23b78" stroke-width="1.4" stroke-linejoin="round"/><path d="M330 40V84M314 62H346" stroke="#fff" stroke-width="1.2" opacity=".8"/><path d="M330 84q-4 8 2 14q-6 6 0 12" fill="none" stroke="#9a8fb0" stroke-width="1"/><path d="M328 92l-4-2v5zM332 104l4-2v5z" fill="#ffd34d"/></g>`},
 rainbow:{bb:[0,40,400,200],d:()=>`<g opacity=".55">${['#ff8fb1','#ffb86b','#ffe680','#8ff0c8','#8fd6ff','#c9a8ff'].map((c,i)=>`<path d="M${10+i*11} 236A${190-i*11} ${170-i*11} 0 0 1 ${390-i*11} 236" fill="none" stroke="${c}" stroke-width="11"/>`).join('')}</g>`},
 balloon:{bb:[150,40,100,100],d:st=>`<g>${st?'':'<animateTransform attributeName="transform" type="translate" values="-260 20;260 -10;-260 20" dur="60s" repeatCount="indefinite"/>'}<g class="float"><ellipse cx="200" cy="76" rx="20" ry="23" fill="${A.g('#ff8fc0')}" stroke="#c23b78" stroke-width="1.4"/><path d="M200 53q-9 23 0 46q9-23 0-46" fill="${A.g('#ffe680')}" stroke="#c99a00" stroke-width="1"/><path d="M186 92l8 16M214 92l-8 16" stroke="#9a6a4a" stroke-width="1.2"/><rect x="193" y="107" width="14" height="10" rx="2.5" fill="${A.g('#e0a878')}" stroke="#a7743c" stroke-width="1"/></g></g>`}};
const deco=id=>owns(id)&&DECO_ART[id]?DECO_ART[id].d():'';
function decoThumb(id){const D=DECO_ART[id],[x,y,w,h]=D.bb;return`<svg viewBox="${x} ${y} ${w} ${h}" class="thumb" aria-hidden="true"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#dff9fc"/><rect x="${x}" y="${y+h*.72}" width="${w}" height="${h*.28}" fill="#9ff3d0"/>${D.d(true)}</svg>`}
const TAGC={Manager:'#efe9ff',Firefighter:'#ffe7df',Exile:'#ffe3f1',Unsure:'#ffffff'};
const isNight=()=>{const m=St.setting('nightMode')||'auto';if(m!=='auto')return m==='night';const h=new Date().getHours();return h>=19||h<6};
const theme=()=>C.THEMES.find(t=>t.id===(meta().theme||'forest'))||C.THEMES[0];
function scene(){
 const st=state(),glow=G.selfGlow(st),f=n=>n.toFixed(1),GL=gardenLayout(),{E1,E,H}=GL,TH=theme(),NT=isNight(),LM={'#3fd8a6':TH.leaf[0],'#7fe6b8':TH.leaf[1],'#2fc6a0':TH.leaf[2],'#4fdca0':TH.leaf[3]},SKY=NT?['#1c1a4a','#3d3180','#7a5aa8']:TH.sky;
 const leaves=(x,y,r,c,k=0)=>{c=LM[c]||c;return`<g class="rustle" style="animation-delay:-${k}s">${[[0,0,1],[-.7,.35,.75],[.7,.3,.8],[-.3,-.5,.7],[.4,-.45,.72]].map(([dx,dy,s])=>`<circle cx="${f(x+dx*r)}" cy="${f(y+dy*r)}" r="${f(r*s)}" fill="${A.g(c)}"/>`).join('')}</g>`};
 const shroom=(x,y,s,c,face)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="2" rx="30" ry="6" fill="${A.shadowG()}"/><path d="M-11 0C-12-22-9-40-8-52H8C9-40 12-22 11 0Z" fill="${A.g('#fff1e6')}" stroke="#e3c3ae" stroke-width="1.5"/>${face?`<path d="M-6-24q3-3 6 0M2-24q3-3 6 0" stroke="#2a1f3d" stroke-width="1.8" fill="none" stroke-linecap="round" transform="translate(-1 0)"/><ellipse cx="-8" cy="-19" rx="3" ry="1.8" fill="#ff6f9c" opacity=".45"/><ellipse cx="8" cy="-19" rx="3" ry="1.8" fill="#ff6f9c" opacity=".45"/><path d="M-2-17q2 2 4 0" stroke="#2a1f3d" stroke-width="1.5" fill="none" stroke-linecap="round"/>`:''}<path d="M-38-48C-40-78-14-92 0-92S40-78 38-48C24-42-24-42-38-48Z" fill="${A.g(c)}" stroke="${A.shade(c,-.45)}" stroke-width="1.5"/><g fill="#fff" opacity=".92"><circle cx="-22" cy="-66" r="6"/><circle cx="2" cy="-80" r="5"/><circle cx="20" cy="-62" r="7"/><circle cx="-4" cy="-58" r="3.6"/></g><ellipse cx="-14" cy="-78" rx="10" ry="4" fill="${A.hl()}" transform="rotate(-20 -14 -78)"/></g>`;
 const bell=(x,y,c,k)=>`<g transform="translate(${x} ${y})"><path d="M0 16Q2 6 0 0" stroke="#2f9e6b" stroke-width="1.8" fill="none"/><circle class="gpulse" style="animation-delay:-${k}s" cy="-2" r="9" fill="${A.glowG(c)}"/><path d="M-5 0Q-5-8 0-8Q5-8 5 0L3 -1L1 1L-1-1L-3 1Z" fill="${A.g(c)}" stroke="${A.shade(c,-.35)}" stroke-width=".8"/></g>`;
 const fern=(x,y,s,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})" class="sway" style="animation-duration:4.5s"><path d="M0 0Q10-30 34-46" stroke="#2f9e6b" stroke-width="2" fill="none"/>${Array.from({length:7},(_,i)=>{const t=i/7,px=10*t*3.4*.3+t*30,py=-t*44;return`<ellipse cx="${f(px+3)}" cy="${f(py-4)}" rx="7" ry="2.8" transform="rotate(-50 ${f(px+3)} ${f(py-4)})" fill="${A.g('#4fdca0')}"/><ellipse cx="${f(px+6)}" cy="${f(py+3)}" rx="7" ry="2.8" transform="rotate(20 ${f(px+6)} ${f(py+3)})" fill="${A.g('#3fcf98')}"/>`}).join('')}</g>`;
 const bfly=(path,dur,c,d)=>`<g><animateMotion dur="${dur}s" repeatCount="indefinite" path="${path}" begin="-${d}s" rotate="auto"/><g transform="scale(1.9)"><g class="flap"><path d="M0 0C-7-8-11 0-5 3ZM0 0C7-8 11 0 5 3Z" fill="${A.g(c)}" stroke="${A.shade(c,-.45)}" stroke-width="1"/></g><path d="M0-3v6" stroke="#2a1f3d" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
 const cloud=(x,y,s,cls)=>`<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 12a14 14 0 0 1 18-16a18 18 0 0 1 32 2a12 12 0 0 1 12 14z" fill="url(#cloudG)"/></g></g>`;
 const stones=[[202,588,20,8],[186,566,17,7],[206,546,15,6.5],[220,524,14,6],[208,504,13,5.5],[192,486,12,5],[196,470,11,4.6]];
 let s=`<svg class="scene${NT?' night':''} th-${TH.id}" viewBox="0 0 400 ${H}" role="img" aria-label="Your ${esc(TH.name.toLowerCase())}${NT?' at night':''}. Self is the ${NT?'moon':'sun'}. Your parts live below.">
 <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[0]}"/><stop offset=".55" stop-color="${SKY[1]}"/><stop offset="1" stop-color="${SKY[2]}"/></linearGradient>
 <linearGradient id="cloudG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e8f7ff"/></linearGradient>
 <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TH.far[0]}"/><stop offset="1" stop-color="${TH.far[1]}"/></linearGradient>
 <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TH.mid[0]}"/><stop offset="1" stop-color="${TH.mid[1]}"/></linearGradient>
 <linearGradient id="moss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TH.moss[0]}"/><stop offset=".35" stop-color="${TH.moss[1]}"/><stop offset="1" stop-color="${TH.moss[2]}"/></linearGradient>
 <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${TH.trunk[0]}"/><stop offset=".45" stop-color="${TH.trunk[1]}"/><stop offset="1" stop-color="${TH.trunk[2]}"/></linearGradient>
 <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7c2" stop-opacity=".75"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></linearGradient>
 <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TH.water[0]}"/><stop offset="1" stop-color="${TH.water[1]}"/></linearGradient>
 <radialGradient id="hollowG" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#fff1c2"/><stop offset=".6" stop-color="#ffd38f"/><stop offset="1" stop-color="#e79a6b"/></radialGradient>
 <linearGradient id="picket" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9c3a6"/><stop offset="1" stop-color="#b98b72"/></linearGradient>
 <radialGradient id="dapple"><stop offset="0" stop-color="#fffbe0" stop-opacity=".7"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient></defs>
 <rect width="400" height="600" fill="url(#sky)"/>${NT?`<g class="stars">${Array.from({length:34},(_,i)=>{const x=(i*97+31)%400,y=(i*61+17)%230,r=.7+(i%4)*.45;return`<circle class="star" style="animation-delay:-${(i*.37)%3}s" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`}).join('')}</g>`:''}
 <g class="par1">${deco('rainbow')}${deco('kite')}${cloud(120,92,.8,'cloud')}${cloud(300,120,.65,'cloud c2')}${deco('balloon')}</g>
 <g class="par2"><path d="M0 230C20 170 50 150 70 178C80 140 120 132 132 170C150 150 178 158 186 186C206 160 236 162 246 190C262 150 300 146 314 180C330 150 370 152 400 196V260H0Z" fill="url(#far)" opacity=".9"/>
 <path d="M0 246C16 206 44 198 60 222C76 190 108 188 118 222C140 206 162 214 168 236L240 236C250 210 280 206 292 230C310 200 346 204 356 232C370 214 392 218 400 236V280H0Z" fill="url(#mid)"/></g>
 <g role="button" tabindex="0" data-go="self" aria-label="Self, the ${NT?'moon':'sun'}. Check in on Self energy" class="tap par1"><svg x="130" y="10" width="140" height="140" viewBox="0 0 100 100" class="sunbob">${NT?A.moon(glow>.6?'joy':'calm',glow):A.sun(glow>.6?'joy':'calm',glow)}</svg><g transform="translate(200 156)"><ellipse cy="14" rx="24" ry="3" fill="${A.shadowG()}"/><rect x="-30" y="-12" width="60" height="25" rx="12.5" fill="${A.lg('#ffd84a')}" stroke="#fff" stroke-width="2.5"/><rect x="-22" y="-9" width="44" height="5" rx="2.5" fill="#fff" opacity=".6"/><circle cx="-21" cy="3" r="2.6" fill="#ff6f9c" opacity=".45"/><circle cx="21" cy="3" r="2.6" fill="#ff6f9c" opacity=".45"/><text y="5" text-anchor="middle" class="sgn">Self</text></g></g>
 <g class="rays"${NT?' display="none"':''}>${[[150,-30],[185,-10],[222,8],[255,25]].map(([x,a],i)=>`<path class="ray" style="animation-delay:-${i*1.3}s" d="M${x} 110L${x+18} 110L${x+18+a*2.2} 600L${x-30+a*2.2} 600Z" fill="url(#ray)"/>`).join('')}</g>
 <path d="M0 250C80 232 140 246 200 240S330 228 400 244V${H}H0Z" fill="url(#moss)"/>
 <path d="M0 250C80 232 140 246 200 240S330 228 400 244" fill="none" stroke="#d9ffe9" stroke-width="3" opacity=".8"/>
 ${[[60,330,60,16],[300,350,70,18],[150,420,50,12],[330,500,46,12],[60,520,40,10]].map(([x,y,rx,ry],i)=>`<ellipse class="dap" style="animation-delay:-${i}s" cx="${x}" cy="${y+(y>380?(y>500?E:E1):0)}" rx="${rx}" ry="${ry}" fill="url(#dapple)"/>`).join('')}
 <g><rect x="-14" y="0" width="40" height="320" fill="url(#trunk)"/><rect x="374" y="0" width="40" height="330" fill="url(#trunk)"/><path d="M26 300q-10 10-30 20M374 312q10 10 30 18" stroke="#8e6474" stroke-width="6" fill="none" stroke-linecap="round"/>
 ${leaves(10,20,38,'#3fd8a6',0)}${leaves(64,-6,30,'#7fe6b8',1)}${leaves(392,28,40,'#2fc6a0',2)}${leaves(338,-4,30,'#7fe6b8',1.5)}${leaves(-6,96,26,'#4fdca0',.5)}${leaves(408,110,28,'#4fdca0',2.5)}
 <path d="M44 20Q48 70 40 110" stroke="#2f9e6b" stroke-width="2" fill="none" class="sway" style="animation-duration:6s"/><path d="M356 24Q350 80 360 126" stroke="#2f9e6b" stroke-width="2" fill="none" class="sway" style="animation-duration:7s"/>
 ${[[42,60,'#ff8fc0'],[41,90,'#ffd34d'],[352,70,'#a98bff'],[358,108,'#ff8fc0']].map(([x,y,c],i)=>`<circle class="gpulse" style="animation-delay:-${i*.7}s" cx="${x}" cy="${y}" r="5" fill="${A.glowG(c)}"/><circle cx="${x}" cy="${y}" r="2.4" fill="${A.g(c)}"/>`).join('')}</g>
 ${shroom(26,268,.95,'#ff7a9c',1)}${shroom(178,264,.72,'#a98bff',1)}
 <g>${Array.from({length:6},(_,i)=>`<rect x="${36+i*24}" y="${236+(i%2)*2}" width="9" height="${26-(i%2)*2}" rx="4" fill="url(#picket)" stroke="#9a6f5e" stroke-width="1"/>`).join('')}<path d="M30 246Q100 240 172 246" stroke="#b98b72" stroke-width="5" stroke-linecap="round" fill="none"/></g>
 <ellipse cx="282" cy="276" rx="50" ry="14" fill="url(#waterG)" stroke="#1ea3bf" stroke-width="1.5"/><path class="shimmer" d="M258 274q6-3 12 0M290 279q6-3 12 0M276 270q4-2 8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
 ${[[250,276,7],[310,272,6]].map(([x,y,r])=>`<path d="M${x} ${y}m${r} 0a${r} ${r*.5} 0 1 1 -1-2l-${r-1} 2z" fill="${A.g('#4fdca0')}" stroke="#2f9e6b" stroke-width=".8"/>`).join('')}<circle cx="312" cy="268" r="2.6" fill="${A.g('#ffb3c7')}"/>
 <g stroke="#2f9e6b" stroke-width="2" stroke-linecap="round"><path d="M232 280q-2-16 2-24M238 282q0-14 6-20"/></g><ellipse cx="234" cy="256" rx="2" ry="5" fill="#b98b72"/>
 ${deco('lights')}${deco('birdhouse')}${deco('ducks')}
 <g transform="translate(352 238)"><ellipse cy="38" rx="26" ry="5" fill="${A.shadowG()}"/><rect x="-20" y="8" width="40" height="28" rx="8" fill="${A.g('#d8d0e8')}" stroke="#9e92b8" stroke-width="1.5"/><path d="M-20 20h40M-6 8v12M8 20v16" stroke="#9e92b8" stroke-width="1.2"/><path d="M-18 10q8-4 14 0q6-5 14 0q6-3 8 0" fill="${A.g('#4fdca0')}" opacity=".9"/><path d="M-15 8V-16M15 8V-16" stroke="#9a6f5e" stroke-width="4" stroke-linecap="round"/><path d="M-28-14L0-33L28-14Z" fill="${A.g('#ff6b8a')}" stroke="#c23b5e" stroke-width="1.5" stroke-linejoin="round"/><rect x="-5" y="-6" width="10" height="9" rx="2.5" fill="${A.g('#ffb347')}"/></g>
 <g transform="translate(0 ${E})">${stones.map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y+2}" rx="${rx}" ry="${ry}" fill="#2a1f3d" opacity=".12"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${A.g('#e6dcf5')}" stroke="#b9a8d9" stroke-width="1"/>`).join('')}</g>
 ${[[36,360,'#ff8fc0'],[96,380,'#7fd6ff'],[364,360,'#ffd34d'],[268,430,'#a98bff'],[130,456,'#ffd34d'],[30,470,'#7fd6ff'],[372,468,'#ff8fc0'],[24,548,'#ffd34d'],[380,556,'#a98bff']].map(([x,y,c],k)=>bell(x,y+(y>=380?(y>=500?E:E1):0),c,k*.6)).join('')}
 <g transform="translate(0 ${E1})">${deco('bench')}${deco('fountain')}</g><g transform="translate(0 ${E})">${deco('mushrooms')}</g>
 <g transform="translate(0 ${E})"><path d="M58 600C62 540 70 500 86 476C110 446 290 446 314 476C330 500 338 540 342 600Z" fill="url(#trunk)" stroke="#8e6474" stroke-width="2"/><path d="M96 470q10 30 4 60M300 470q-10 30-4 60M150 456q4 20 0 34M254 456q-4 20 0 34" stroke="#8e6474" stroke-width="2" fill="none" opacity=".6"/>
 ${leaves(120,448,26,'#3fd8a6',.3)}${leaves(200,436,30,'#4fdca0',1)}${leaves(282,448,26,'#3fd8a6',1.7)}${leaves(160,438,18,'#7fe6b8',2.2)}${leaves(244,438,18,'#7fe6b8',.8)}
 <path d="M86 600V540Q86 486 200 486Q314 486 314 540V600Z" fill="url(#hollowG)" stroke="#8e6474" stroke-width="3"/><path d="M98 600V542Q98 500 200 500" fill="none" stroke="#fff" stroke-width="2.5" opacity=".5"/>
 <g class="gpulse"><circle cx="112" cy="520" r="6" fill="${A.glowG('#fff3a6')}"/><circle cx="288" cy="520" r="6" fill="${A.glowG('#fff3a6')}"/></g><circle cx="112" cy="520" r="2.6" fill="#fff3a6"/><circle cx="288" cy="520" r="2.6" fill="#fff3a6"/>
 <path d="M50 600q14-14 30-6M350 600q-14-14-30-6" stroke="#8e6474" stroke-width="5" fill="none" stroke-linecap="round"/></g>
 <g transform="translate(0 ${E})">${fern(6,600,1.1)}${fern(394,600,1.1,1)}${fern(40,604,.8)}${fern(360,604,.8,1)}</g>
 ${NT?'<rect width="400" height="${H}" fill="#1a1648" opacity=".42" pointer-events="none"/><ellipse cx="200" cy="${560+E}" rx="150" ry="70" fill="url(#hollowG)" opacity=".35" pointer-events="none"/>':''}
 ${TH.fx?`<g class="fall fx-${TH.fx}" pointer-events="none">${Array.from({length:18},(_,i)=>{const x=(i*71+13)%400,d=(i*1.7)%12,du=9+(i%5)*2;const sh=TH.fx==='snow'?`<circle cx="${x}" cy="0" r="${2+(i%3)}" fill="#fff" opacity=".9"/>`:TH.fx==='petals'?`<path d="M${x} 0q4-5 8 0q-4 5-8 0z" fill="${i%2?'#ffb3d1':'#ffd6e8'}" stroke="#ff8fc0" stroke-width=".5"/>`:`<path d="M${x} -4l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="${['#fff1a8','#ffd1e6','#c9f0ff'][i%3]}"/>`;return`<g class="pf" style="animation-duration:${du}s;animation-delay:-${d}s">${sh}</g>`}).join('')}</g>`:''}
 <g class="fflies">${Array.from({length:14},(_,i)=>{const x=20+((i*53)%360),y=200+((i*97)%360);return`<g class="ffly" style="animation-delay:-${(i*.9)%6}s;animation-duration:${5+i%4}s"><circle cx="${x}" cy="${y}" r="6" fill="${A.glowG('#fff3a6')}"/><circle cx="${x}" cy="${y}" r="1.8" fill="#fffbe0"/></g>`}).join('')}</g>
 <g class="bflies">${bfly('M40 330C90 290 140 350 190 320S300 300 360 340S240 380 160 360S0 370 40 330Z',22,'#ff8fc0',0)}${bfly('M360 420C300 380 250 440 200 410S90 400 40 430S150 470 230 450S420 460 360 420Z',26,'#a98bff',8)}</g>`;
 for(const[t,z]of Object.entries(ZONES))s+=sign(z.lx,z.ly+(t==='Unsure'?E1:t==='Exile'?E:0),z.t,z.s,z.c,z.d);
 const CHAT={Manager:['hmph','…','!?'],Firefighter:['!!','♪','zoom'],Exile:['♥','…','♥'],Unsure:['?','♪','…']};
 const occ=[],LBL=[];for(const t of G.TYPES){const placed=GL.L[t];if(!placed.length)continue;
  placed.forEach(({p,x,yb,base,cw,crowd,c},i)=>{const full=p.name.length*5.6+11,stag=crowd&&c%2===1&&full>cw-4,ly=stag?15:0;const a=G.activation(p),sz=base*(crowd?1+(G.scale(p)-1)*.5:G.scale(p)),_o=occ.push([x,yb-sz/2]),nm=crowd?(full>2*cw-8?p.name.slice(0,Math.max(5,Math.floor((2*cw-25)/5.6)))+'…':p.name):p.name.length>14?p.name.slice(0,13)+'…':p.name,yt=yb-sz,amp=Math.max(6,Math.min(26,(cw-sz)/2+12)),dur=(8+((x*7)%6)).toFixed(1),del=((x*13+i*3.7)%9).toFixed(1),lw=nm.length*(crowd?5.6:6.6)+(crowd?11:14);
   const chat=CHAT[t][i%3],chatOk=a<4&&(!crowd||i%3===0);
   const nt=noteToday(),hasNote=nt&&!nt.answered&&nt.partId===p.id&&!St.readOnly;
   s+=`<g class="pt tap" role="button" tabindex="0" data-part="${esc(p.id)}" aria-label="${esc(p.name)}, ${esc(G.MOOD[G.expression(p)])}"><g class="${a>=4?'shake':'walk'}" style="--a:${amp.toFixed(0)}px;animation-duration:${dur}s;animation-delay:-${del}s"><ellipse cx="${x.toFixed(1)}" cy="${(yb-2).toFixed(1)}" rx="${(sz*.3).toFixed(1)}" ry="${(sz*.05).toFixed(1)}" fill="${A.shadowG()}"/><svg x="${(x-sz/2).toFixed(1)}" y="${yt.toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" viewBox="0 0 100 100" class="live">${sprite(p,'',ui.napping?'calm':undefined).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>${ui.napping?`<text x="${(x+sz*.3).toFixed(1)}" y="${(yt+sz*.15).toFixed(1)}" class="zzz">z<tspan dy="-7" font-size="15">z</tspan><tspan dy="-7" font-size="19">z</tspan></text>`:hasNote?`<g class="envg" data-note="1" role="button" tabindex="0" aria-label="A note from ${esc(p.name)}" transform="translate(${(x+sz*.3).toFixed(1)} ${(yt+sz*.02).toFixed(1)})"><g class="envbob"><circle r="19" fill="#fff" opacity=".6"/><svg x="-15" y="-12" width="30" height="23" viewBox="0 0 40 30">${envelope().replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></g></g>`:a>=3?`<g transform="translate(${(x+sz*.34).toFixed(1)} ${(yt+sz*.1).toFixed(1)})"><g class="alert"><circle r="11" fill="${A.g('#ff5f7a')}" stroke="#c23b5e" stroke-width="1.5"/><text y="5.5" text-anchor="middle" class="bang">!</text></g></g>`:chatOk?`<g transform="translate(${(x-sz*.32).toFixed(1)} ${(yt+sz*.12).toFixed(1)})"><g class="chat" style="animation-delay:-${((i*2.9+x)%10).toFixed(1)}s"><rect x="-17" y="-12" width="34" height="20" rx="10" fill="#fff" stroke="#2a1f3d" stroke-opacity=".15"/><path d="M4 7l4 6 1-7z" fill="#fff"/><text y="3" text-anchor="middle" class="chatt">${chat}</text></g></g>`:''}</g></g>`;LBL.push(`<g class="pt tap" data-part="${esc(p.id)}" aria-hidden="true"><g class="${a>=4?'shake':'walk'}" style="--a:${amp.toFixed(0)}px;animation-duration:${dur}s;animation-delay:-${del}s"><rect x="${(x-lw/2).toFixed(1)}" y="${(yb+1+ly).toFixed(1)}" width="${lw.toFixed(1)}" height="${crowd?15:17}" rx="${crowd?7.5:8.5}" fill="${TAGC[typeOf(p)]}" fill-opacity=".95" stroke="#2a1f3d" stroke-opacity=".12"/><text x="${x.toFixed(1)}" y="${(yb+ly+(crowd?12:13.5)).toFixed(1)}" text-anchor="middle" class="lbl${crowd?' sm':''}">${esc(nm)}</text></g></g>`)})}
 s+=LBL.join('');
 if(!St.readOnly&&parts().length){const v=visitorToday(),met=visitorMet(),vs=50,spots=[[88,420+E1],[212,300],[364,566+E],[300,395+E1],[48,560+E]],[vx,vy]=spots.map(([sx,sy])=>[sx,sy,Math.min(999,...occ.map(([ox,oy])=>Math.hypot(ox-sx,oy-(sy-vs/2))))]).sort((q,r)=>r[2]-q[2])[0];s+=`<g class="tap visitor" role="button" tabindex="0" data-visitor="1" aria-label="A visitor: ${esc(v.name)}"><g class="walk" style="--a:16px;animation-duration:11s"><ellipse cx="${vx}" cy="${vy-2}" rx="17" ry="3" fill="${A.shadowG()}"/><svg x="${vx-vs/2}" y="${vy-vs}" width="${vs}" height="${vs}" viewBox="0 0 100 100" class="live">${vSprite(v,'').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>${met?'':`<g transform="translate(${vx+20} ${vy-vs+4})"><g class="vspark"><circle r="9" fill="${A.g(C.RARITY[v.rar].c)}" stroke="#fff" stroke-width="2"/><path d="M0-5l1.4 3.4 3.6.4-2.7 2.4.8 3.6L0 3l-3.1 1.8.8-3.6-2.7-2.4 3.6-.4z" fill="#fff"/></g></g>`}</g></g>`}
 return s+'</svg>'}
function sign(x,y,t,s,c='#ffe680',deco='#ff8fc0'){const w=Math.max(t.length*8.2,s.length*6.2)+36,dc=A.shade(c,-.45);
 const leaf=(dx,r)=>`<path d="M${dx} 34c-6-1-8-5-8-8 4 0 8 2 8 8z" fill="${A.g('#3fe0a6')}" transform="rotate(${r} ${dx} 34)"/>`;
 const fl=`<g transform="translate(${w/2-6} -8)"><g class="sway" style="animation-duration:2.4s">${[0,72,144,216,288].map(a=>`<circle cx="${(4.4*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(4.4*Math.sin(a*Math.PI/180)).toFixed(1)}" r="3.8" fill="${A.g(deco)}" stroke="#fff" stroke-width="1"/>`).join('')}<circle r="2.8" fill="${A.g('#ffd34d')}"/></g></g>`;
 return`<g transform="translate(${x} ${y})" class="signpost"><ellipse cy="36" rx="${w/3}" ry="3.5" fill="${A.shadowG()}"/><rect x="-3" y="18" width="6" height="18" rx="3" fill="${A.g('#e0a878')}"/>${leaf(-2,-10)}${leaf(4,190)}<rect x="${-w/2}" y="-8" width="${w}" height="${s?32:26}" rx="${s?16:13}" fill="${A.lg(c)}" stroke="#fff" stroke-width="2.5"/><rect x="${-w/2}" y="-8" width="${w}" height="${s?32:26}" rx="${s?16:13}" fill="none" stroke="${dc}" stroke-opacity=".35" stroke-width="1"/><rect x="${-w/2+8}" y="-5" width="${w-16}" height="6" rx="3" fill="#fff" opacity=".6"/><circle cx="${-w/2+9}" cy="${s?12:7}" r="3" fill="#ff6f9c" opacity=".45"/><circle cx="${w/2-9}" cy="${s?12:7}" r="3" fill="#ff6f9c" opacity=".45"/><text y="${s?7:9.5}" text-anchor="middle" class="sgn">${esc(t)}</text>${s?`<text y="19" text-anchor="middle" class="sgn2" style="fill:${dc}">${esc(s)}</text>`:''}${fl}</g>`}
function quests(){const st=state(),t=ldate(),q=[['Check in with Self',st.selfchecks.some(s=>String(s.date).startsWith(t)),'self'],['Notice a part',st.sightings.some(s=>String(s.at).startsWith(t)),'log'],['Tend to a part',st.moments.some(m=>String(m.at).startsWith(t)),'garden']];
 const done=q.filter(x=>x[1]).length;
 const opened=meta().gifts?.[t];
 const gift=done===3?(opened?`<p class="giftdone">${A.icon('gift')} Today's gift: +${opened} sunbeams. A new one tomorrow!</p>`:`<button class="btn pink big giftbtn" id="giftOpen">${A.icon('gift')} Open today's gift!</button>`):`<p class="tiny">Finish all three to unlock today's mystery gift ${A.icon('gift','mini')}</p>`;
 return`<div class="panel quests"><div class="row between"><h3>Today's tending</h3><span class="chiptag">${done}/3</span></div><div class="qbar"><i style="width:${done/3*100}%"></i></div>${q.map(([n,d,g])=>`<button class="quest${d?' done':''}" ${g==='garden'?'data-tendnext="1"':`data-go="${g}"`}><span class="check">${d?A.icon('star'):''}</span>${n}<span class="qr">${d?'Done':'+'+({self:10,log:5,garden:'10+'}[g])+' '+A.icon('coin','mini')}</span></button>`).join('')}${St.readOnly?'':gift}</div>`}
function vGarden(){
 const ps=parts(),act=ps.filter(p=>G.activation(p)>=3).sort((a,b)=>G.activation(b)-G.activation(a)),gp=ui.gp||0;
 let h=`<div class="gtabs"><svg viewBox="0 0 100 100" class="gmark" aria-hidden="true">${A.logo()}</svg><div class="pills" role="tablist">${['Garden','Today','Parts'].map((n,k)=>`<button role="tab" data-gp="${k}" aria-selected="${gp===k}">${n}${k===1&&!St.readOnly?questBadge():''}</button>`).join('')}</div><button class="iconbtn" data-go="map" aria-label="Map of your system">${A.icon('map','mini2')}</button></div>`;
 h+=`<div class="swipe" id="swipe">`;
 /* panel 1: the garden */
 h+=`<section class="gp" aria-label="Garden">`;
 if(St.mode==='loading')h+=`<p class="banner">Opening your garden…</p>`;
 if(St.readOnly)h+=`<p class="banner">You're visiting this garden. Only its owner can tend it.</p>`;
 h+=`<div class="stagewrap">${St.readOnly||!ps.length?"":`<button class="sosbtn" data-go="sos">${A.icon("space","mini")} I'm flooded</button>`}${scene()}</div>`;
 if(!ps.length&&!St.readOnly)h+=`<div class="row playrow"><button class="btn pink big" data-go="add">Plant your first part</button></div>`;
 else if(!St.readOnly)h+=`<div class="row playrow"><button class="btn pink big" id="quickTend">${A.icon('heart')} Quick tend · 1 min</button><button class="btn ghost" data-go="log" id="logBtn">+ Showed up</button></div><p class="swipehint">Swipe for today's tending ›</p>`;
 h+=`</section>`;
 /* panel 2: today */
 h+=`<section class="gp" aria-label="Today">`;
 if(act.length&&!St.readOnly)h+=`<div class="panel callout"><div class="mini">${sprite(act[0])}</div><div><b>${esc(act[0].name)} is ${esc(G.MOOD[G.expression(act[0])].toLowerCase())}.</b><p class="small">“${esc(G.line(act[0]))}”</p><button class="btn pink small" data-tend="${esc(act[0].id)}">Tend to it</button></div></div>`;
 h+=noteCard()+quests()+`<button class="panel weekcard" data-go="book" data-from="garden"><span class="wkico vb">${vSprite(visitorToday(),'thumb')}</span><span><b>Visitor Book</b><span class="small">${C.VISITORS.filter(v=>(meta().visitors||{})[v.id]).length} of ${C.VISITORS.length} visitors met</span></span><span class="chev">›</span></button><button class="panel weekcard" data-go="recap" data-from="garden"><svg viewBox="0 0 100 100" class="wkico">${A.sun('joy',.9)}</svg><span><b>Your week in the garden</b><span class="small">Who showed up, where you felt it, and how Self grew</span></span><span class="chev">›</span></button></section>`;
 /* panel 3: parts */
 h+=`<section class="gp" aria-label="Your parts"><div class="row between" style="margin:12px 0 10px"><h3>Your parts</h3>${St.readOnly?'':'<button class="btn small" data-go="add">+ Plant a part</button>'}</div>`;
 h+=ps.length?`<div class="plist">${ps.map(p=>{const li=G.levelInfo(p);return`<button class="pcard" data-part="${esc(p.id)}">${sprite(p)}<span><b>${esc(p.name)}</b><span class="tag t-${typeOf(p)}">${G.TYPE_LABEL[typeOf(p)]}</span><span class="tiny">Lv ${li.l} ${esc(li.name)} · ${esc(G.MOOD[G.expression(p)])}</span></span></button>`}).join('')}</div>`:`<p class="banner">No parts yet. Plant the first one you've been noticing.</p>`;
 h+=`</section></div>`;
 return h}
function questBadge(){const st=state(),t=ldate();const n=[st.selfchecks.some(s=>String(s.date).startsWith(t)),st.sightings.some(s=>String(s.at).startsWith(t)),st.moments.some(m=>String(m.at).startsWith(t))].filter(Boolean).length;const gift=n===3&&!meta().gifts?.[t];return n<3||gift?`<i class="pdot${gift?' gift':''}">${gift?'!':3-n}</i>`:''}
function fitSwipe(){const sw=$('#swipe');if(!sw)return;const top=$('.top').offsetHeight,tabs=$('#tabs').hidden?0:$('#tabs').offsetHeight,gt=$('.gtabs')?.offsetHeight||0;sw.style.height=Math.max(320,innerHeight-top-tabs-gt-10)+'px';sw.scrollLeft=(ui.gp||0)*sw.clientWidth;
 let tm=0;sw.onscroll=()=>{clearTimeout(tm);tm=setTimeout(()=>{const k=Math.round(sw.scrollLeft/sw.clientWidth);if(k!==ui.gp){ui.gp=k;document.querySelectorAll('.pills [data-gp]').forEach(b=>b.setAttribute('aria-selected',+b.dataset.gp===k))}},90)}}
addEventListener('resize',fitSwipe);
/* ---------- plant ---------- */
function vAdd(){const tab=ui.tab||'Manager';
 return`<button class="back" data-go="garden">‹ Garden</button><h2 class="light">Plant a part</h2>
 <div class="panel"><label class="f" for="ownname">Name it yourself<span>Whatever fits, like "The Checker" or "Prickles"</span></label><div class="row nowrap"><input type="text" id="ownname" value="${esc(ui.own||'')}"><button class="btn" id="ownGo">Next</button></div></div>
 <div class="panel"><h3>From the parts list</h3><div class="seg" role="group" aria-label="Kind of part">${['Manager','Firefighter','Exile'].map(t=>`<button data-tab="${t}" aria-pressed="${tab===t}" class="t-${t}">${t}s</button>`).join('')}</div>
 <p class="small">${{Manager:'Look ahead and plan, to keep bad things from happening.',Firefighter:'React fast once something is triggered, to make it stop.',Exile:'Tender, often young parts carrying hurt. Go gently.'}[tab]}</p>
 <div class="chips">${G.LIST[tab].map(n=>{const have=parts().find(p=>p.name.trim().toLowerCase()===n.toLowerCase());return have?`<button class="chip taken" data-part="${esc(have.id)}" aria-label="${esc(n)}, already planted. Open it">${A.icon('star','mini')}${esc(n)}</button>`:`<button class="chip" data-pick="${esc(n)}" data-ptype="${tab}">${esc(n)}</button>`}).join('')}</div><p class="tiny" style="margin-top:10px">${A.icon('star','mini')} Grayed out: already in your garden. Tap one to visit it.</p></div>`}
function vBuild(){const d=ui.draft;if(!d)return vGarden();const editing=d.id&&part(d.id);
 const exs=d.type==='Manager'?['pout','grumpy','anxious','alarm','calm']:d.type==='Firefighter'?['calm','worried','angry','joy']:d.type==='Exile'?['sad','worried','calm','joy']:['calm','worried','joy','alarm'];const ex=exs[(ui.pv||0)%exs.length];
 const cr=(k,a,it)=>A.creature(k,d.color,a,'calm',{cls:'',item:it,delay:0});
 return`<button class="back" ${editing?`data-part="${esc(d.id)}"`:'data-go="add"'}>‹ Back</button><h2>${editing?'Change its look':'Create its sprite'}</h2>
 <div class="panel preview"><button class="pvbtn" id="pvb" aria-label="See another mood">${A.creature(d.creature,d.color,d.acc,ex,{item:d.item})}</button><p class="tiny center">Tap to see its moods · ${esc(G.MOOD[ex]||ex)}</p><button class="btn ghost small" id="surprise">Surprise me</button></div>
 <div class="panel"><label class="f" for="bname">Name</label><input type="text" id="bname" value="${esc(d.name)}">
 <label class="f" for="btype">Kind of part</label><select id="btype">${G.TYPES.map(t=>`<option value="${t}" ${d.type===t?'selected':''}>${G.TYPE_LABEL[t]}</option>`).join('')}</select>
 <label class="f">Creature <span>${CREATURES.length} to choose from. Swipe for more.</span></label><div class="strip">${CREATURES.map(([k,n])=>`<button class="opt" data-bc="${k}" aria-pressed="${d.creature===k}">${cr(k,'none','none')}<span>${n}</span></button>`).join('')}</div>
 <label class="f">Color</label><div class="swatches">${COLORS.map(([c,n])=>`<button class="sw" data-bcol="${c}" aria-pressed="${d.color===c}" aria-label="${n}" title="${n}" style="background:radial-gradient(circle at 35% 30%,${A.shade(c,.55)},${c} 55%,${A.shade(c,-.25)})"></button>`).join('')}</div>
 <label class="f">On its head <span>Swipe for more</span></label><div class="strip">${HEADS.map(([k,n])=>PREM.has(k)&&!owns(k)?`<button class="opt lockd" data-go="shop">${cr(d.creature,k,d.item)}<span>${A.icon('lock','mini')} Shop</span></button>`:`<button class="opt" data-ba="${k}" aria-pressed="${(d.acc||'none')===k}">${cr(d.creature,k,d.item)}<span>${n}</span></button>`).join('')}</div>
 <label class="f">In its paws <span>Swipe for more</span></label><div class="strip">${ITEMS.map(([k,n])=>PREM.has(k)&&!owns(k)?`<button class="opt lockd" data-go="shop">${cr(d.creature,d.acc,k)}<span>${A.icon('lock','mini')} Shop</span></button>`:`<button class="opt" data-bi="${k}" aria-pressed="${(d.item||'none')===k}">${cr(d.creature,d.acc,k)}<span>${n}</span></button>`).join('')}</div></div>
 <button class="btn pink big" id="plant">${editing?'Save its look':'Plant it in the garden'}</button>`}
/* ---------- body map ---------- */
const BODY=[['head','Head'],['jaw','Face & jaw'],['throat','Throat'],['shoulders','Shoulders'],['chest','Chest'],['belly','Belly'],['arms','Arms'],['hands','Hands'],['legs','Legs']];
const BODY_NAME=Object.fromEntries([...BODY,['whole','Whole body']]);
function bodyMap(sel=[],heat=null){const on=k=>sel.includes(k)||sel.includes('whole');const mx=heat?Math.max(1,...Object.values(heat)):1;
 const fill=k=>heat?(heat[k]?`fill="#ff4fa3" fill-opacity="${(.18+.82*heat[k]/mx).toFixed(2)}"`:'fill="#fff"'):on(k)?'fill="url(#bmOn)"':'fill="#fff"';
 const R=(k,shape)=>`<g class="bm${on(k)&&!heat?' on':''}" ${heat?'':`data-bm="${k}" role="button" tabindex="0" aria-pressed="${on(k)}" aria-label="${BODY_NAME[k]}"`}>${shape.replace(/FILL/g,fill(k))}</g>`;
 return`<svg viewBox="0 0 160 222" class="bodymap" role="img" aria-label="Body map"><defs><radialGradient id="bmOn" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffc2df"/><stop offset="1" stop-color="#ff5fa8"/></radialGradient></defs>
 <ellipse cx="80" cy="214" rx="44" ry="5" fill="#2a1f3d" opacity=".08"/>
 ${R('legs','<rect x="58" y="150" width="20" height="58" rx="10" FILL stroke="#c9b8ff" stroke-width="2.4"/><rect x="82" y="150" width="20" height="58" rx="10" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('arms','<rect x="30" y="88" width="16" height="56" rx="8" transform="rotate(12 38 116)" FILL stroke="#c9b8ff" stroke-width="2.4"/><rect x="114" y="88" width="16" height="56" rx="8" transform="rotate(-12 122 116)" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('hands','<circle cx="32" cy="150" r="9" FILL stroke="#c9b8ff" stroke-width="2.4"/><circle cx="128" cy="150" r="9" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('shoulders','<ellipse cx="50" cy="88" rx="16" ry="10" FILL stroke="#c9b8ff" stroke-width="2.4"/><ellipse cx="110" cy="88" rx="16" ry="10" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('belly','<rect x="56" y="118" width="48" height="38" rx="17" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('chest','<rect x="54" y="82" width="52" height="38" rx="16" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('throat','<rect x="70" y="64" width="20" height="16" rx="7" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('head','<circle cx="80" cy="38" r="28" FILL stroke="#c9b8ff" stroke-width="2.4"/>')}
 ${R('jaw','<path d="M54.5 44a26 26 0 0 0 51 0z" FILL stroke="#c9b8ff" stroke-width="1.6" stroke-dasharray="3 3"/>')}
 <g pointer-events="none"><path d="M70 36q3-3 6 0M84 36q3-3 6 0" stroke="#2a1f3d" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="66" cy="44" rx="3.6" ry="2.2" fill="#ff6f9c" opacity=".45"/><ellipse cx="94" cy="44" rx="3.6" ry="2.2" fill="#ff6f9c" opacity=".45"/><path d="M77 48q3 2.4 6 0" stroke="#2a1f3d" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></svg>`}
function bodyPicker(sel,key){return`<div class="bmwrap">${bodyMap(sel)}<div class="chips bmchips">${[...BODY,['whole','Whole body']].map(([k,n])=>`<button class="chip" data-bm="${k}" data-bmk="${key}" aria-pressed="${sel.includes(k)}">${n}</button>`).join('')}</div></div>`}
function bodyHeat(list){const h={};list.forEach(s=>(s.body||[]).forEach(k=>{if(k==='whole')BODY.forEach(([b])=>h[b]=(h[b]||0)+1);else h[k]=(h[k]||0)+1}));return h}

/* ---------- part page ---------- */
function hearts(l){return`<span class="hearts" aria-label="Trust level ${l} of 5">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 24 24" class="${i<=l?'':'off'}">${A.icon('heart').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`).join('')}</span>`}
function pips(a){return`<span class="pips" aria-label="Activation ${a} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=a?'on':''}"></i>`).join('')}</span>`}
function vPart(){
 const p=part(ui.partId);if(!p)return`<button class="back" data-go="garden">‹ Garden</button><p class="banner">That part isn't here anymore.</p>`;
 const li=G.levelInfo(p),a=G.activation(p),ex=parts().filter(x=>x.type==='Exile'),prot=parts().filter(x=>(x.guards||[]).includes(p.id));
 const hist=[...St.all('moments').filter(m=>m.partId===p.id).map(m=>({...m,_t:m.at})),...St.all('sightings').filter(s=>s.partId===p.id).map(s=>({...s,_t:s.at,_s:1}))].sort((x,y)=>String(y._t).localeCompare(x._t));
 let h=`<button class="back" data-go="garden">‹ Garden</button>
 <div class="panel hero"><div class="herosprite">${sprite(p)}</div><div><h2>${esc(p.name)}</h2><span class="tag t-${typeOf(p)}">${G.TYPE_LABEL[typeOf(p)]}</span>${p.free?'<span class="tag t-free">Free</span>':''}
 <div class="stat"><span>Mood</span><b>${esc(G.MOOD[G.expression(p)])}</b></div><div class="stat"><span>Activation</span>${pips(a)}</div><div class="stat"><span>Trust</span>${hearts(li.l)}</div>
 <div class="xpline"><b>Lv ${li.l} ${esc(li.name)}</b><i class="bar"><i style="width:${li.pct}%"></i></i><span class="tiny">${li.toNext?li.toNext+' trust to next level':'Max level'}</span></div></div></div>`;
 if(!St.readOnly)h+=`<button class="btn pink big" data-tend="${esc(p.id)}">${A.icon('heart')} Tend to ${esc(p.name)}</button><div class="row" style="margin:12px 0"><button class="btn ghost small" data-logfor="${esc(p.id)}">It showed up</button><button class="btn ghost small" data-edit="${esc(p.id)}">Change its look</button></div>`;
 {const[n,T]=storyCount(p);h+=`<button class="panel storycard" data-story="${esc(p.id)}"><span class="bookico">${A.icon('learn','mini2')}</span><span><b>Its storybook</b><span class="small">${n} of ${T} pages written</span><i class="bar"><i style="width:${n/T*100}%"></i></i></span><span class="chev">›</span></button>`}
 if(p.type==='Exile')h+=`<p class="banner">Exiles carry the tender stuff. Tend from a gentle distance here. Witnessing and unburdening go best with your therapist alongside.</p>`;
 h+=`<div class="panel"><h3>Unlocks</h3><div class="unlocks">${G.actionsFor(p).map(x=>`<span class="ul${li.l>=x.lv?'':' locked'}">${A.icon(li.l>=x.lv?x.icon:'lock')}<span>${esc(x.name)}${li.l>=x.lv?'':`<em>Lv ${x.lv}</em>`}</span></span>`).join('')}</div></div>`;
 h+=`<div class="panel"><h3>Ask Claude</h3><p class="small">A few curious questions you could bring to ${esc(p.name)}.</p><button class="btn ghost small" data-ask="part">Curious questions</button><div class="claude" id="askOut" hidden></div></div>`;
 h+=`<details class="panel" ${ui.openProfile?'open':''} id="prof"><summary><h3>Its profile</h3></summary>${fieldsFor(p).filter(f=>f[0]!=='newRole'||p.newRole||p.type!=='Exile').map(([k,n,hint])=>`<label class="f" for="f-${k}">${n}${hint?`<span>${esc(hint)}</span>`:''}</label><textarea id="f-${k}" data-field="${k}" ${St.readOnly?'readonly':''}>${esc(p[k]||'')}</textarea>`).join('')}</details>`;
 if(p.type==='Exile')h+=`<div class="panel"><h3>Protected by</h3>${prot.length?`<div class="chips">${prot.map(x=>`<button class="chip" data-part="${esc(x.id)}">${sprite(x,'av')}${esc(x.name)}</button>`).join('')}</div>`:'<p class="small">No protectors linked yet. A protector can tell you who it guards once it trusts you (Lv 3).</p>'}</div>`;
 else h+=`<div class="panel"><h3>Who it protects</h3>${ex.length?`<div class="chips">${ex.map(x=>`<button class="chip" data-guard="${esc(x.id)}" aria-pressed="${(p.guards||[]).includes(x.id)}" ${St.readOnly?'disabled':''}>${sprite(x,'av')}${esc(x.name)}</button>`).join('')}</div>`:'<p class="small">No exiles planted yet.</p>'}</div>`;
 if(p.type!=='Exile'){const others=parts().filter(x=>x.id!==p.id&&x.type!=='Exile'),pol=(p.polar||[]).map(part).filter(Boolean);h+=`<div class="panel"><h3>Pulls against</h3><p class="small">Protectors sometimes tug in opposite directions, like one pushing you to work and one pushing you to rest. Tap any part that pulls against ${esc(p.name)}.</p>${others.length?`<div class="chips">${others.map(x=>`<button class="chip" data-polar="${esc(x.id)}" aria-pressed="${(p.polar||[]).includes(x.id)}" ${St.readOnly?'disabled':''}>${sprite(x,'av')}${esc(x.name)}</button>`).join('')}</div>`:'<p class="small">Plant another protector to link them.</p>'}${pol.length&&!St.readOnly?`<div class="col" style="margin-top:10px">${pol.map(x=>`<button class="btn mint" data-polvisit="${esc(x.id)}">${A.icon('heart','mini2')} Sit with ${esc(p.name)} and ${esc(x.name)}</button>`).join('')}</div>`:''}</div>`}
 {const sl=St.all('sightings').filter(x=>x.partId===p.id&&(x.body||[]).length),heat=bodyHeat(sl);h+=`<div class="panel"><h3>Where it lives in your body</h3>${sl.length?`<div class="bmwrap heat">${bodyMap([],heat)}<div><p class="small">From ${sl.length} sighting${sl.length===1?'':'s'}. Darker means more often.</p>${Object.entries(heat).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>`<span class="tag t-Exile">${BODY_NAME[k]} · ${n}</span>`).join(' ')}</div></div>`:'<p class="small">When you log a sighting, tap where you feel it. A map of where this part lives will grow here.</p>'}</div>`}
 h+=`<div class="panel"><h3>History</h3>${hist.length?hist.slice(0,10).map(entry).join(''):'<p class="small">Nothing yet.</p>'}</div>`;
 if(!St.readOnly)h+=`<p class="center"><button class="btn ghost small" id="delPart">${ui.confirm==='part'?'Tap again to remove '+esc(p.name):'Remove this part'}</button></p>`;
 return h}
function entry(e){const p=part(e.partId),pr=p||{creature:'wisp',color:'#c9b8e8',acc:'none'};
 if(e._s||e.situation!==undefined&&!e.actions){return`<div class="entry">${A.creature(pr.creature,pr.color,pr.acc,'worried',{cls:'cr',item:pr.item})}<div><p><b>${esc(label(p))}</b> showed up <span class="tiny">${esc(fshort(e.at))} ${esc(ftime(e.at))}</span></p>${e.situation?`<p>${esc(e.situation)}</p>`:''}${e.noticed?`<p class="small">${esc(e.noticed)}</p>`:''}${(e.body||[]).length?`<p class="tiny">Felt in: ${esc(e.body.map(k=>BODY_NAME[k]||k).join(', '))}</p>`:''}<p class="tiny">${e.lead?esc(LEADS.find(l=>l[0]===e.lead)?.[1]||e.lead)+' · ':''}${e.intensity?'Intensity '+esc(e.intensity)+'/5':''}</p></div>${St.readOnly?'':`<button class="x" data-delsight="${esc(e.id)}" aria-label="Delete">${ui.confirm===e.id?'Delete?':'✕'}</button>`}</div>`}
 const acts=(e.actions||[]).map(k=>G.ACTIONS[k]?.name).filter(Boolean);
 return`<div class="entry moment">${A.creature(pr.creature,pr.color,pr.acc,e.endAct===0?'calm':'neutral',{cls:'cr',free:pr.free,item:pr.item})}<div><p><b>Tended ${esc(label(p))}</b> <span class="tiny">${esc(fshort(e.at))} ${esc(ftime(e.at))}</span></p><p class="small">${acts.length?esc(acts.join(' · ')):'Checked in'}</p><p class="tiny">Activation ${esc(e.startAct)} → ${esc(e.endAct)} · +${esc(e.xp)} trust${e.unblended?' · unblended first':''}</p>${Object.entries(e.answers||{}).map(([q,a])=>`<p class="small"><i>${esc(q)}</i> ${esc(a)}</p>`).join('')}</div></div>`}

/* ---------- encounter ---------- */
function startTend(id){const p=part(id);if(!p)return;ui={view:'encounter',enc:{partId:id,phase:'check',feel:[],used:[],xp:0,startAct:G.activation(p),startLv:G.level(p),answers:{},asked:[],unblended:false,bubble:G.line(p),badgesBefore:[...badgesEarned()]}};render();scrollTo({top:0})}
function vEncounter(){
 const e=ui.enc,p=e&&part(e.partId);if(!p)return vGarden();
 const li=G.levelInfo(p),a=G.activation(p),sc=G.scale(p);
 const exprOverride=e.phase==='blended'||e.phase==='breathe'?'worried':undefined;
 let h=`<div class="enc"><div class="enctop"><button class="back light" id="encExit">‹ ${e.phase==='end'?'Done':'Leave'}</button><span class="tiny light">Lv ${li.l} ${esc(li.name)}</span></div>
 <div class="stage" id="stage"><div class="bubble">${esc(e.reply||e.bubble)}</div><div class="bigsprite${a>=4?' shake':''}" style="--sc:${sc.toFixed(2)}">${sprite(p,'cr',exprOverride)}</div>${e.phase==='blended'||e.phase==='breathe'?`<div class="shadow">${A.creature('wisp','#5b4a7a','none','angry')}</div>`:''}<div class="namebar"><b>${esc(p.name)}</b><span>${esc(G.MOOD[G.expression(p)])}</span></div></div>
 <div class="meters panel"><div class="stat"><span>Activation</span>${pips(a)}</div><div class="stat"><span>Trust</span>${hearts(li.l)}</div><div class="xpline"><i class="bar"><i style="width:${li.pct}%"></i></i></div></div>`;
 switch(e.phase){
 case'check':h+=`<div class="panel"><h3>First, check in</h3><p>How do you feel toward ${esc(p.name)} right now?</p><div class="chips">${G.FEEL.map(([w])=>`<button class="chip" data-feel="${esc(w)}" aria-pressed="${e.feel.includes(w)}">${esc(w)}</button>`).join('')}</div><button class="btn big" id="feelGo" ${e.feel.length?'':'disabled'}>Continue</button></div>`;break;
 case'blended':{const re=e.feel.filter(w=>!G.isSelfLike(w));h+=`<div class="panel"><h3>Another part has blended</h3><p>Feeling ${esc(re.join(', '))} toward ${esc(p.name)} means another part is stepping in. That's okay. It's protecting you too.</p><p>See if it's willing to give you a little room, just for now, so you can be with ${esc(p.name)}.</p><button class="btn mint big" id="breathe">Ask it to step back</button><div class="row" style="margin-top:10px"><button class="btn ghost small" id="meetOther">Get to know that part instead</button><button class="btn ghost small" id="encExit2">Stop for now</button></div></div>`;break}
 case'breathe':h+=`<div class="panel center"><h3>Breathe with it</h3><div class="breath" aria-hidden="true"></div><p id="brText">Breathe in…</p><div id="brDone" hidden><p>Did it step back, even a little?</p><div class="row center"><button class="btn mint" id="brYes">Yes, a little</button><button class="btn ghost" id="brNo">Not really</button></div></div></div>`;break;
 case'tend':{const acts=G.actionsFor(p);
  h+=`<div class="panel"><div class="row between"><h3>${e.used.length?'What next?':'What would you like to offer?'}</h3>${e.used.length>=2?`<span class="combo">Self combo ×${e.used.length}</span>`:''}</div>${a===0&&e.startAct>0?`<p class="win">${esc(p.name)} has settled. You can keep visiting, or finish.</p>`:''}<div class="cards">${acts.map(x=>{const locked=li.l<x.lv,used=e.used.includes(x.key);return`<button class="card${locked?' locked':''}${used?' used':''}" data-act="${x.key}" ${locked||used?'disabled':''}>${A.icon(locked?'lock':x.icon)}<b>${esc(x.name)}</b><span>${locked?`Unlocks at Lv ${x.lv}`:used?'Offered':esc(x.desc)}</span></button>`}).join('')}</div><button class="btn big" id="finish" ${e.used.length?'':'disabled'}>Finish visit</button></div>`;break}
 case'question':h+=`<div class="panel"><h3>Ask: “${esc(e.q[1])}”</h3><p class="small">Ask it inside, then wait. Write what comes, or just notice.</p><textarea id="qa" aria-label="What it said">${esc(e.qa||'')}</textarea><div class="row"><button class="btn" id="qDone">It answered</button><button class="btn ghost" id="qSkip">Just noticed</button></div></div>`;break;
 case'protects':{const ex=parts().filter(x=>x.type==='Exile');h+=`<div class="panel"><h3>Who are you protecting?</h3><p class="small">Let it show you who or what it guards. Choose, or name a new one.</p>${ex.length?`<div class="chips">${ex.map(x=>`<button class="chip" data-pg="${esc(x.id)}" aria-pressed="${(e.pg||[]).includes(x.id)}">${sprite(x,'av')}${esc(x.name)}</button>`).join('')}</div>`:''}<label class="f" for="newEx">A new exile it showed you</label><input type="text" id="newEx" placeholder="e.g. The one who felt alone"><div class="row" style="margin-top:12px"><button class="btn" id="pgDone">Done</button><button class="btn ghost" id="pgSkip">It's not ready to say</button></div></div>`;break}
 case'witness':h+=`<div class="panel"><h3>Witness it</h3><p>Let ${esc(p.name)} show you what it wants you to know. Only as much as feels okay. You can stop any time.</p><textarea id="wit" aria-label="What it showed you">${esc(e.wit||'')}</textarea><p class="small">This is often best done with your therapist alongside.</p><div class="row"><button class="btn" id="witDone">I saw it</button><button class="btn ghost" id="witSkip">Not today</button></div></div>`;break;
 case'unburden':h+=`<div class="panel"><h3>Unburdening</h3><p>This is usually done with your therapist present, after ${esc(p.name)} has been fully witnessed.</p><label class="cb"><input type="checkbox" id="ubOk" ${e.ubOk?'checked':''}> I've done this work with my therapist, or she's with me now</label><p><b>Where would it like to release what it carries?</b></p><div class="cards el">${G.ELEMENTS.map(([k,n,d])=>`<button class="card${e.el===k?' sel':''}" data-el="${k}">${A.icon(k)}<b>${n}</b><span>${d}</span></button>`).join('')}</div><label class="f" for="ubWhat">What it's letting go of</label><input type="text" id="ubWhat" value="${esc(e.ubWhat||p.burden||'')}"><div class="row" style="margin-top:12px"><button class="btn pink" id="ubGo" ${e.ubOk&&e.el?'':'disabled'}>Release it</button><button class="btn ghost" id="ubSkip">Not yet</button></div></div>`;break;
 case'role':h+=`<div class="panel"><h3>A new role</h3><p>Now that it doesn't have to work so hard, what would ${esc(p.name)} love to do instead?</p><textarea id="roleT">${esc(p.newRole||'')}</textarea><div class="row"><button class="btn" id="roleDone">Save its new role</button><button class="btn ghost" id="roleSkip">Not yet</button></div></div>`;break;
 case'end':{const nb=[...badgesEarned()].filter(b=>!e.badgesBefore.includes(b));const lvUp=G.level(p)>e.startLv;
  h+=`<div class="panel center end"><h3>Visit complete</h3>${lvUp?`<div class="levelup">${A.icon('star')}<b>Level up! ${esc(p.name)} is now ${esc(G.levelInfo(p).name)}</b></div>`:''}<div class="sumrow"><span><b>+${e.xp}</b>trust</span><span><b>${e.startAct} → ${a}</b>activation</span><span class="gold"><b>+${e.xp+(e.bonus||0)}</b>sunbeams</span></div>${e.bonus?`<p class="bonusline">${A.icon('coin','mini')} Bonus +${e.bonus}: ${esc(e.bonusWhy||'')}</p>`:''}${nb.map(k=>{const b=G.BADGES.find(x=>x[0]===k);return`<div class="badge new">${A.icon('star')}<span><b>${esc(b[1])}</b>${esc(b[2])}</span></div>`}).join('')}<p>Before you go, thank ${esc(p.name)} for letting you visit.</p><div class="row center"><button class="btn pink" id="endDone">Back to the garden</button><button class="btn ghost" data-part="${esc(p.id)}">See ${esc(p.name)}</button></div><button class="btn ghost small" data-ask="visit" style="margin-top:12px">Reflect with Claude</button><div class="claude" id="askOut" hidden></div></div>`;break}}
 return h+'</div>'}
function burst(kind,xp){const st=$('#stage');if(st&&xp){const t=document.createElement('span');t.className='floattxt';t.textContent=`+${xp} trust`;st.appendChild(t);setTimeout(()=>t.remove(),1600)}if(!st)return;const ic={compassion:'heart',warmth:'warm',thanks:'star',curious:'search',space:'space',protects:'key',witness:'eye',unburden:'feather',role:'role'}[kind]||'heart';
 for(let i=0;i<9;i++){const s=document.createElement('span');s.className='particle';s.innerHTML=A.icon(ic);s.style.left=(20+Math.random()*60)+'%';s.style.animationDelay=(i*70)+'ms';st.appendChild(s);setTimeout(()=>s.remove(),1800)}
 st.querySelector('.bigsprite')?.classList.add('squish');buzz(20)}
async function applyAction(k,extra={}){
 const e=ui.enc;let p=part(e.partId);const x=G.ACTIONS[k];const before=G.activation(p),lvB=G.level(p);
 let calm=x.calm,xp=x.xp,reply='';
 if(k==='space'&&(G.level(p)<2||(before>=4&&G.level(p)<3))){calm=0;xp=3;reply=G.REPLY.space.refuse}
 const na=Math.max(0,before-calm);
 const f={activation:na,activatedAt:isoNow(),trust:G.trust(p)+xp};Object.assign(f,extra.fields||{});
 p=await savePart(p,f);
 if(!reply){const r=G.REPLY[k];reply=r?(r.ok&&(na<=2||!r.lo)?r.ok:r.lo||r.ok):G.line(p)}
 if(k==='curious'||k==='compassion'||k==='thanks'||k==='warmth')reply=(G.REPLY[k]?.[na<=2?'ok':'lo']?G.REPLY[k][na<=2?'ok':'lo']+' ':'')+G.line(p);
 e.used.push(k);e.xp+=xp;e.reply=reply;e.phase='tend';
 if(G.level(p)>lvB){e.reply='✨ '+reply;toast(`${p.name} trusts you more: Lv ${G.level(p)}`)}
 render();scrollTo({top:0,behavior:'smooth'});requestAnimationFrame(()=>{burst(k,xp);sfx(calm?'pop':'soft');if(G.level(p)>lvB){sfx('fanfare');confetti(50)}})}
async function finishVisit(){const e=ui.enc,p=part(e.partId),lvB=selfLvNow(),end=G.activation(p);
 const why=[];let bonus=0;if(e.used.length>=2){bonus+=e.used.length*4;why.push(`combo ×${e.used.length}`)}if(end===0&&e.startAct>0){bonus+=10;why.push('settled it')}if(e.unblended){bonus+=5;why.push('unblended first')}
 {const n=noteToday();if(n&&n.partId===e.partId&&!n.answered){bonus+=10;why.push('answered its note');await markNote({read:true,answered:true})}}
 e.bonus=bonus;e.bonusWhy=why.join(', ');
 await St.put('moments',{id:uid(),at:ldt(),partId:e.partId,kind:'encounter',feel:e.feel,actions:e.used,startAct:e.startAct,endAct:end,xp:e.xp,bonus,unblended:e.unblended,answers:e.answers});
 e.phase='end';render();scrollTo({top:0});
 requestAnimationFrame(()=>{const r=$('.sumrow .gold')?.getBoundingClientRect();reward(r,e.xp+bonus,lvB);if(end===0&&e.startAct>0)confetti(70)})}

/* ---------- "I'm flooded": a one-minute unblend ---------- */
function vSos(){const o=ui.sos||(ui.sos={step:0,partId:'',body:[],int:4});const p=o.partId&&part(o.partId);
 const steps=5,dots=`<div class="steps sosdots">${Array.from({length:steps},(_,k)=>`<i class="${k<=o.step?'on':''}"></i>`).join('')}</div>`;
 let h=`<button class="back" data-go="garden">‹ Garden</button>${dots}`;
 if(o.step===0)h+=`<div class="panel center sos"><h2>Let's slow down together</h2><p>Something big is here. That's okay. You don't have to fix anything right now.</p><div class="breath big2" aria-hidden="true"></div><p class="brtxt" id="sosBr">Breathe in…</p><button class="btn mint big" data-sos="next">I'm a little steadier</button></div>`;
 else if(o.step===1)h+=`<div class="panel sos"><h2>Who's here?</h2><p>Which part feels loudest right now? Just a guess is fine.</p><div class="chips">${parts().filter(x=>!x.free).map(x=>`<button class="chip" data-sosp="${esc(x.id)}" aria-pressed="${o.partId===x.id}">${sprite(x,'av')}${esc(x.name)}</button>`).join('')}<button class="chip" data-sosp="" aria-pressed="${!o.partId}">Not sure who</button></div><button class="btn big" data-sos="next">Next</button></div>`;
 else if(o.step===2)h+=`<div class="panel sos"><h2>Where do you feel it?</h2><p>Notice it in your body. Tap where it lives right now.</p>${bodyPicker(o.body,'sos')}<label class="f">How big is it?</label><div class="dots">${[1,2,3,4,5].map(n=>`<button data-sosi="${n}" aria-pressed="${o.int===n}" aria-label="Size ${n}">${n}</button>`).join('')}</div><button class="btn big" data-sos="next">Next</button></div>`;
 else if(o.step===3)h+=`<div class="panel center sos"><h2>Talk to it</h2>${p?`<div class="sosspr">${sprite(p,'cr','worried')}</div>`:''}<div class="say"><p>Say to it, inside:</p><b>“I see you. You're working so hard. Could you give me a little room, just for now?”</b></div><p class="small">Then wait a few breaths and notice what happens.</p><button class="btn mint big" data-sos="soft">It softened a little</button><button class="btn ghost big" data-sos="notyet">Not yet</button></div>`;
 else{const ok=o.soft;h+=`<div class="panel center sos"><h2>${ok?'Nice unblending':'That\'s okay'}</h2>${p?`<div class="sosspr">${sprite(p,'cr',ok?'calm':'worried')}</div>`:''}<p>${ok?`You noticed a part, found it in your body and asked it for room. That's the whole skill.`:`${p?esc(p.name):'This part'} is still protecting you, and it doesn't trust that it can step back yet. Noticing it is already a big deal.`}</p><p class="small">${p?'It\'s in your journal now. When you have a few minutes, a visit can help it feel heard.':'It\'s in your journal now. You can figure out who it was later.'}</p>${p?`<button class="btn pink big" data-tend="${esc(p.id)}">Visit ${esc(p.name)} now</button>`:''}<button class="btn ghost big" data-go="garden">Back to the garden</button></div>`}
 return h}
let sosT=[];function runSosBreath(){sosT.forEach(clearTimeout);sosT=[];['Breathe in…','Breathe out…'].concat(['Breathe in…','Breathe out…','Breathe in…','Breathe out…']).forEach((t,i)=>sosT.push(setTimeout(()=>{const el=$('#sosBr');if(el)el.textContent=t},i*4000)));sosT.push(setTimeout(()=>{const el=$('#sosBr');if(el)el.textContent='Good. Notice your feet on the ground.'},24000))}
async function finishSos(soft){const o=ui.sos,p=o.partId&&part(o.partId),lvB=selfLvNow();o.soft=soft;o.step=4;
 await St.put('sightings',{id:uid(),created:isoNow(),partId:o.partId||'',at:ldt(),situation:'A flooded moment',noticed:soft?'Asked it for room, and it softened a little':'Asked it for room. Not yet.',lead:'Blended',intensity:o.int,body:o.body,sos:true});
 let amt=C.EARN.sighting;
 if(p){const a=Math.max(G.activation(p),o.int);await savePart(p,{activation:soft?Math.max(0,a-1):a,activatedAt:isoNow(),trust:G.trust(p)+(soft?8:3)});
  if(soft){await St.put('moments',{id:uid(),at:ldt(),partId:p.id,kind:'sos',feel:[],actions:['space'],startAct:a,endAct:Math.max(0,a-1),xp:8,bonus:5,unblended:true,answers:{}});amt+=13}}
 render();requestAnimationFrame(()=>{reward($('.sos h2')?.getBoundingClientRect(),amt,lvB);if(soft){confetti(60);sfx('chime')}})}

/* ---------- weekly recap ---------- */
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const TOD=[['Morning',5,12],['Afternoon',12,17],['Evening',17,21],['Night',21,29]];
const todOf=at=>{const h=+String(at).slice(11,13)||0,hh=h<5?h+24:h;return(TOD.find(([,a,b])=>hh>=a&&hh<b)||TOD[3])[0]};
function rangeData(from,to){const inR=d=>{const x=String(d).slice(0,10);return x>=from&&x<=to};
 const st=state();return{from,to,ss:st.sightings.filter(x=>inR(x.at)).sort((a,b)=>String(a.at).localeCompare(b.at)),ms:st.moments.filter(x=>inR(x.at)).sort((a,b)=>String(a.at).localeCompare(b.at)),sc:st.selfchecks.filter(x=>inR(x.date)),qs:st.questions.filter(q=>!q.done)}}
function weekRange(off=0){const end=new Date();end.setDate(end.getDate()-7*off);const start=new Date(end);start.setDate(end.getDate()-6);return[ldate(start),ldate(end)]}
function avgCs(sc){if(!sc.length)return null;const o={};G.CS.forEach(([k])=>o[k]=sc.reduce((a,x)=>a+(+x.scores?.[k]||0),0)/sc.length);return o}
function countBy(list,f){const m=new Map();list.forEach(x=>{const k=f(x);if(k!=null)m.set(k,(m.get(k)||0)+1)});return[...m].sort((a,b)=>b[1]-a[1])}
function weekStats(from,to){const d=rangeData(from,to),{ss,ms,sc}=d;
 const byPart=countBy(ss,s=>s.partId||''),top=byPart[0]&&part(byPart[0][0]);
 const days=[];for(let t=new Date(from+'T12:00');ldate(t)<=to;t.setDate(t.getDate()+1))days.push(ldate(t));
 const perDay=days.map(x=>[x,ss.filter(s=>String(s.at).startsWith(x)).length+ms.filter(m=>String(m.at).startsWith(x)).length]);
 const tod=TOD.map(([n])=>[n,ss.filter(s=>todOf(s.at)===n).length]);
 const leads=countBy(ss.filter(s=>s.lead),s=>s.lead);const selfLed=ss.filter(s=>s.lead==='Self').length;
 const settled=ms.filter(m=>+m.endAct<+m.startAct).length,trust=ms.reduce((a,m)=>a+(+m.xp||0)+(+m.bonus||0),0);
 const beams=trust+ss.length*C.EARN.sighting+sc.length*C.EARN.selfcheck;
 const heat=bodyHeat(ss),topBody=Object.entries(heat).sort((a,b)=>b[1]-a[1])[0];
 const busy=[...perDay].sort((a,b)=>b[1]-a[1])[0];
 let pattern='';
 if(top){const wd=countBy(ss.filter(s=>s.partId===top.id),s=>new Date(String(s.at).slice(0,10)+'T12:00').getDay())[0];if(wd&&wd[1]>=2)pattern=`${top.name} showed up most on ${WD[wd[0]]}s.`}
 if(!pattern){const t=[...tod].sort((a,b)=>b[1]-a[1])[0];if(t&&t[1]>=2&&t[1]/ss.length>=.5)pattern=`Most of your parts showed up in the ${t[0].toLowerCase()}.`}
 if(!pattern&&topBody&&topBody[1]>=2)pattern=`Your parts kept showing up in your ${BODY_NAME[topBody[0]].toLowerCase()}.`
 if(!pattern&&selfLed)pattern=`You were mostly Self-led in ${selfLed} of ${ss.length} sightings.`;
 if(!pattern)pattern='Every time you noticed a part, you gave it a little room. That adds up.';
 return{...d,days,byPart,top,perDay,tod,leads,selfLed,settled,trust,beams,heat,topBody,busy,pattern,cs:avgCs(sc)}}
function recapText(w){let t=`My week in the garden, ${fday(w.from)} to ${fday(w.to)}\n\n`;
 t+=`${w.ss.length} sightings, ${w.ms.length} visits, ${w.sc.length} Self check-ins\n`;
 if(w.byPart.length)t+=`Who showed up: ${w.byPart.map(([id,n])=>`${label(part(id))} (${n})`).join(', ')}\n`;
 if(w.topBody)t+=`Felt most in: ${Object.entries(w.heat).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>`${BODY_NAME[k]} (${n})`).join(', ')}\n`;
 if(w.ss.length)t+=`Time of day: ${w.tod.filter(x=>x[1]).map(([n,c])=>`${n} ${c}`).join(', ')}\n`;
 if(w.leads.length)t+=`Who was leading: ${w.leads.map(([k,n])=>`${LEADS.find(l=>l[0]===k)?.[1]} ${n}`).join(', ')}\n`;
 if(w.ms.length)t+=`Visits that helped a part settle: ${w.settled} of ${w.ms.length}\n`;
 if(w.cs)t+=`Self energy (avg of 5): ${G.CS.map(([k,n])=>`${n} ${w.cs[k].toFixed(1)}`).join(', ')}\n`;
 return t+`\nPattern: ${w.pattern}\n`}
function vRecap(){const off=ui.woff||0,[from,to]=weekRange(off),w=weekStats(from,to);const mxD=Math.max(1,...w.perDay.map(x=>x[1])),mxT=Math.max(1,...w.tod.map(x=>x[1]));
 const empty=!w.ss.length&&!w.ms.length&&!w.sc.length;
 let h=`<button class="back" data-go="${ui.from||'journal'}">‹ Back</button><div class="wknav"><button class="iconbtn" data-woff="${off+1}" aria-label="Earlier week">‹</button><div class="center"><h2 class="light">Your week in the garden</h2><p class="light small">${esc(fday(from))} to ${esc(fday(to))}</p></div><button class="iconbtn" data-woff="${Math.max(0,off-1)}" aria-label="Later week" ${off?'':'disabled'}>›</button></div>`;
 if(empty)return h+`<div class="panel center"><svg viewBox="0 0 100 100" class="mart">${A.sun('calm',.4)}</svg><h3>A quiet week</h3><p class="small">Nothing logged in these seven days. That's okay. When a part shows up, tap "+ Showed up" and it will appear here.</p></div>`;
 const S=[];
 S.push(['c1',`<p class="wk">This week you</p><div class="bignums"><div><b>${w.ss.length}</b><span>noticed a part</span></div><div><b>${w.ms.length}</b><span>visits</span></div><div><b>${w.sc.length}</b><span>Self check-ins</span></div><div><b>${w.beams}</b><span>sunbeams</span></div></div><p class="wkf">Noticing is the whole practice. Look at you.</p>`]);
 if(w.top)S.push(['c2',`<p class="wk">Your loudest part</p><div class="wkspr">${sprite(w.top)}</div><h3>${esc(w.top.name)}</h3><p>Showed up <b>${w.byPart[0][1]}</b> time${w.byPart[0][1]===1?'':'s'}</p>${w.byPart.length>1?`<div class="wkrest">${w.byPart.slice(1,5).map(([id,n])=>{const p=part(id);return`<span>${p?sprite(p,'av'):''}${esc(label(p))} · ${n}</span>`}).join('')}</div>`:''}<p class="wkf">It works hard. Maybe it needs a visit.</p>`]);
 S.push(['c3',`<p class="wk">When things came up</p><div class="wkbars">${w.perDay.map(([d,n])=>`<div><i style="height:${(n/mxD*100).toFixed(0)}%"></i><span>${WD[new Date(d+'T12:00').getDay()].slice(0,2)}</span></div>`).join('')}</div>${w.busy[1]?`<p>Busiest day: <b>${WD[new Date(w.busy[0]+'T12:00').getDay()]}</b></p>`:''}${w.ss.length?`<div class="wktod">${w.tod.map(([n,c])=>`<div><span>${n}</span><i><i style="width:${(c/mxT*100).toFixed(0)}%"></i></i><b>${c}</b></div>`).join('')}</div>`:''}`]);
 if(w.topBody)S.push(['c4',`<p class="wk">Where you felt it</p><div class="wkbody">${bodyMap([],w.heat)}</div><p>Mostly in your <b>${esc(BODY_NAME[w.topBody[0]].toLowerCase())}</b></p>`]);
 S.push(['c5',`<p class="wk">Self this week</p>${w.cs?`<div class="wkflower">${flower(w.cs,220,true)}</div><p>Strongest: <b>${esc(G.CS.slice().sort((a,b)=>w.cs[b[0]]-w.cs[a[0]])[0][1])}</b></p>`:`<svg viewBox="0 0 100 100" class="mart">${A.sun('calm',.5)}</svg><p>No Self check-ins this week. Tap the sun next week to grow your flower.</p>`}${w.ss.length?`<p class="small">Self-led in <b>${w.selfLed}</b> of ${w.ss.length} sightings</p>`:''}${w.ms.length?`<p class="small"><b>${w.settled}</b> of ${w.ms.length} visits helped a part settle · <b>+${w.trust}</b> trust</p>`:''}`]);
 S.push(['c6',`<p class="wk">Something to notice</p><p class="wkpat">${esc(w.pattern)}</p><div class="col"><button class="btn pink big" data-go="export" data-from="${from}" data-to="${to}">${A.icon('prep','mini2')} Make a therapist summary</button><button class="btn ghost" id="copyRecap">Copy my week</button><button class="btn ghost" data-ask="recap">Reflect with Claude</button></div><div class="claude" id="askOut" hidden></div>`]);
 return h+`<div class="wrapx" id="wrapx">${S.map(([c,x],i)=>`<section class="wcard ${c}" aria-label="Slide ${i+1} of ${S.length}">${x}</section>`).join('')}</div><div class="wkdots">${S.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div><p class="swipehint dark">Swipe through your week ›</p>`}

/* ---------- therapist export ---------- */
const EXS=[['overview','Overview and who showed up'],['body','Body map'],['self','Self energy'],['questions','Things to bring up'],['profiles','Part profiles'],['log','Sightings log'],['visits','Visits and what parts said']];
function exOpts(){if(!ui.ex){const t=ldate(),f=ldate(new Date(Date.now()-13*864e5));ui.ex={from:ui.from2||f,to:ui.to2||t,secs:Object.fromEntries(EXS.map(([k])=>[k,true])),details:true,name:St.setting('exName')||''}}return ui.ex}
function exportData(o){const d=rangeData(o.from,o.to),w=weekStats(o.from,o.to);return{...w,o}}
function exPText(p){if(!p)return'';const li=G.levelInfo(p);return[`${p.name} (${G.TYPE_LABEL[typeOf(p)]}, trust: ${li.name})`,...((p.polar||[]).length?[`  Pulls against: ${p.polar.map(id=>label(part(id))).join(', ')}`]:[]),...fieldsFor(p).filter(([k])=>p[k]).map(([k,n])=>`  ${n}: ${p[k]}`)].join('\n')}
function exportText(o){const x=exportData(o),S=o.secs,det=o.details;let t=`PARTS WORK SUMMARY${o.name?` · ${o.name}`:''}\n${fday(o.from)} to ${fday(o.to)}\n\n`;
 if(S.overview){t+=`OVERVIEW\n${x.ss.length} sightings · ${x.ms.length} visits · ${x.sc.length} Self check-ins\n`;if(x.leads.length)t+=`Who was leading: ${x.leads.map(([k,n])=>`${LEADS.find(l=>l[0]===k)?.[1]} ${n}`).join(', ')}\n`;if(x.ms.length)t+=`Visits that helped a part settle: ${x.settled} of ${x.ms.length}\n`;t+=`Pattern: ${x.pattern}\n\nWHO SHOWED UP\n`;
  t+=(x.byPart.map(([id,n])=>{const p=part(id),a=x.ss.filter(s=>(s.partId||'')===id),avg=a.reduce((q,s)=>q+(+s.intensity||0),0)/a.length;return`- ${label(p)}${p?` (${G.TYPE_LABEL[typeOf(p)]})`:''}: ${n} time${n===1?'':'s'}, avg activation ${avg.toFixed(1)}/5`}).join('\n')||'- No sightings')+'\n\n'}
 if(S.body&&x.topBody)t+=`BODY\nFelt most in: ${Object.entries(x.heat).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${BODY_NAME[k]} (${n})`).join(', ')}\n\n`;
 if(S.self&&x.cs)t+=`SELF ENERGY (avg of ${x.sc.length} check-in${x.sc.length===1?'':'s'}, out of 5)\n${G.CS.map(([k,n])=>`- ${n}: ${x.cs[k].toFixed(1)}`).join('\n')}\n\n`;
 if(S.questions&&x.qs.length)t+=`THINGS I WANT TO BRING UP\n${x.qs.map(q=>'- '+q.text).join('\n')}\n\n`;
 if(S.profiles){const ps=parts();if(ps.length)t+=`PART PROFILES\n${ps.map(exPText).join('\n\n')}\n\n`}
 if(S.log&&x.ss.length)t+=`SIGHTINGS LOG\n${x.ss.map(s=>`- ${fday(s.at)} ${String(s.at).slice(11,16)} · ${label(part(s.partId))} · activation ${s.intensity||'?'}/5${s.lead?` · ${LEADS.find(l=>l[0]===s.lead)?.[1]}`:''}${(s.body||[]).length?` · felt in ${s.body.map(k=>BODY_NAME[k]).join(', ')}`:''}${s.sos?' · flooded moment':''}${det&&s.situation?`\n    Happening: ${s.situation}`:''}${det&&s.noticed?`\n    Noticed: ${s.noticed}`:''}`).join('\n')}\n\n`;
 if(S.visits&&x.ms.length)t+=`VISITS\n${x.ms.map(m=>`- ${fday(m.at)} · ${label(part(m.partId))} · activation ${m.startAct} to ${m.endAct}${m.unblended?' · unblended first':''}${(m.feel||[]).length?` · felt ${m.feel.join(', ')}`:''}${det?Object.entries(m.answers||{}).map(([q,a])=>`\n    ${q} ${a}`).join(''):''}`).join('\n')}\n`;
 return t.trim()+'\n'}
function vExport(){const o=exOpts(),x=exportData(o),pr=[[7,'1 week'],[14,'2 weeks'],[30,'1 month'],[90,'3 months']];
 return`<button class="back" data-go="journal">‹ Journal</button><h2 class="light">Share with your therapist</h2><p class="light small">Make a clean summary to send or print. You choose what goes in.</p>
 <div class="panel"><h3>Time span</h3><div class="chips">${pr.map(([n,l])=>`<button class="chip" data-exr="${n}" aria-pressed="${o.from===ldate(new Date(Date.now()-(n-1)*864e5))&&o.to===ldate()}">${l}</button>`).join('')}</div>
 <div class="row nowrap" style="margin-top:10px"><div><label class="f" for="exFrom">From</label><input type="date" id="exFrom" value="${esc(o.from)}"></div><div><label class="f" for="exTo">To</label><input type="date" id="exTo" value="${esc(o.to)}"></div></div>
 <p class="tiny">${x.ss.length} sightings · ${x.ms.length} visits · ${x.sc.length} Self check-ins in this span</p></div>
 <div class="panel"><h3>What to include</h3><div class="qlist">${EXS.map(([k,n])=>`<label class="cb"><input type="checkbox" data-exs="${k}" ${o.secs[k]?'checked':''}><span>${n}</span></label>`).join('')}</div>
 <label class="cb" style="margin-top:8px"><input type="checkbox" id="exDet" ${o.details?'checked':''}><span>Include what I wrote <span class="tiny">(situations, what I noticed, what parts said)</span></span></label>
 <label class="f" for="exName">Your name on it <span>Optional</span></label><input type="text" id="exName" value="${esc(o.name)}" placeholder="Leave blank to skip"></div>
 <div class="panel"><div class="col"><button class="btn pink big" id="exPdf">${A.icon('prep','mini2')} Make PDF</button><div id="exReady"></div><button class="btn ghost" id="exCopy">Copy as text</button></div><details><summary>Preview the text</summary><pre class="claude">${esc(exportText(o))}</pre></details><p class="tiny">Your notes stay on your phone until you choose to send them.</p></div>`}
let jspdfP=null;function loadJsPDF(){if(window.jspdf)return Promise.resolve(window.jspdf);return jspdfP||(jspdfP=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';sc.onload=()=>ok(window.jspdf);sc.onerror=()=>{jspdfP=null;no(new Error('load'))};document.head.appendChild(sc)}))}
function svgPng(svg,w,h){const defs=[...document.querySelectorAll('svg[aria-hidden="true"][width="0"] defs')].map(d=>d.innerHTML).join('');
 const s=svg.replace(/^<svg([^>]*)>/,(m,a)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"${a.replace(/\s(width|height|class)="[^"]*"/g,'')}><defs>${defs}</defs>`);
 return new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w*3;c.height=h*3;c.getContext('2d').drawImage(im,0,0,w*3,h*3);ok(c.toDataURL('image/png'))};im.onerror=()=>ok(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})}
const pdfSafe=t=>String(t??'').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/\u2192/g,'to').replace(/[^\x09\x0a\x20-\x7e\xa0-\xff]/g,'');
async function makePdf(o){const{jsPDF}=await loadJsPDF(),x=exportData(o),S=o.secs,det=o.details;
 const doc=new jsPDF({unit:'pt',format:'letter'}),W=612,H=792,M=50,CW=W-2*M;let y=M;
 const INKC=[42,31,61],PINK=[230,60,140],LIL=[150,120,220],GREY=[110,100,130];
 const col=c=>doc.setTextColor(...c),font=(st,sz)=>{doc.setFont('helvetica',st);doc.setFontSize(sz)};
 const need=h=>{if(y+h>H-M){doc.addPage();y=M}};
 const para=(t,sz=10,st='normal',c=INKC,ind=0,gap=3)=>{font(st,sz);col(c);doc.splitTextToSize(pdfSafe(t),CW-ind).forEach(l=>{need(sz+gap);doc.text(l,M+ind,y+sz);y+=sz+gap})};
 const head=t=>{need(40);y+=10;font('bold',13);col(PINK);doc.text(pdfSafe(t).toUpperCase(),M,y+13);y+=19;doc.setDrawColor(...LIL);doc.setLineWidth(.8);doc.line(M,y,M+CW,y);y+=10};
 const icons={};for(const p of parts())icons[p.id]=await svgPng(sprite(p,'cr'),100,100);
 const sun=await svgPng(`<svg viewBox="0 0 100 100">${A.sun('joy',.8)}</svg>`,100,100);
 /* title */
 if(sun)doc.addImage(sun,'PNG',M,y-4,44,44);font('bold',22);col(INKC);doc.text('Parts work summary',M+54,y+18);font('normal',11);col(GREY);doc.text(pdfSafe(`${o.name?o.name+'  ·  ':''}${fday(o.from)} to ${fday(o.to)}`),M+54,y+35);y+=54;
 doc.setDrawColor(...PINK);doc.setLineWidth(2);doc.line(M,y,M+CW,y);y+=16;
 if(S.overview){const stats=[[x.ss.length,'sightings'],[x.ms.length,'visits'],[x.sc.length,'Self check-ins'],[x.ss.length?Math.round(x.selfLed/x.ss.length*100)+'%':'-','Self-led']];const bw=(CW-30)/4;
  stats.forEach(([n,l],i)=>{const bx=M+i*(bw+10);doc.setFillColor(246,240,255);doc.roundedRect(bx,y,bw,54,10,10,'F');font('bold',20);col(PINK);doc.text(String(n),bx+bw/2,y+26,{align:'center'});font('normal',9);col(GREY);doc.text(l,bx+bw/2,y+42,{align:'center'})});y+=66;
  para(`Pattern: ${x.pattern}`,10,'italic',GREY);if(x.ms.length)para(`${x.settled} of ${x.ms.length} visits helped a part settle.`,10,'normal',GREY);
  head('Who showed up');
  if(!x.byPart.length)para('No sightings in this span.');
  x.byPart.forEach(([id,n])=>{const p=part(id),a=x.ss.filter(s=>(s.partId||'')===id),avg=a.reduce((q,s)=>q+(+s.intensity||0),0)/a.length,hb=Object.entries(bodyHeat(a)).sort((q,r)=>r[1]-q[1]).slice(0,3).map(([k])=>BODY_NAME[k]).join(', ');need(40);
   if(p&&icons[id])doc.addImage(icons[id],'PNG',M,y,32,32);font('bold',11);col(INKC);doc.text(pdfSafe(label(p)),M+42,y+13);font('normal',9);col(GREY);doc.text(pdfSafe(`${p?G.TYPE_LABEL[typeOf(p)]+' · trust: '+G.levelInfo(p).name:''}${hb?'  ·  felt in '+hb:''}`),M+42,y+26);
   font('bold',11);col(INKC);doc.text(`${n}x`,M+CW-70,y+13,{align:'right'});font('normal',9);col(GREY);doc.text(`avg ${avg.toFixed(1)}/5`,M+CW,y+13,{align:'right'});
   doc.setFillColor(240,234,250);doc.roundedRect(M+CW-130,y+20,130,6,3,3,'F');doc.setFillColor(...PINK);doc.roundedRect(M+CW-130,y+20,130*n/x.byPart[0][1],6,3,3,'F');y+=40});
  if(x.leads.length)para(`Who was leading: ${x.leads.map(([k,n])=>`${LEADS.find(l=>l[0]===k)?.[1]} ${n}`).join('  ·  ')}`,10,'normal',GREY)}
 if(S.body&&x.topBody){head('Where it was felt in the body');need(170);const img=await svgPng(bodyMap([],x.heat),130,180);if(img)doc.addImage(img,'PNG',M,y,115,160);const y0=y;y+=10;
  Object.entries(x.heat).sort((a,b)=>b[1]-a[1]).forEach(([k,n])=>{font('normal',10);col(INKC);doc.text(pdfSafe(BODY_NAME[k]),M+140,y+10);doc.setFillColor(...PINK);doc.roundedRect(M+240,y+3,160*n/x.topBody[1],8,4,4,'F');col(GREY);doc.text(String(n),M+410,y+10);y+=17});y=Math.max(y,y0+166)}
 if(S.self&&x.cs){head(`Self energy (average of ${x.sc.length} check-in${x.sc.length===1?'':'s'}, out of 5)`);G.CS.forEach(([k,n,c])=>{need(18);font('normal',10);col(INKC);doc.text(n,M,y+10);doc.setFillColor(240,234,250);doc.roundedRect(M+90,y+3,250,8,4,4,'F');const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));doc.setFillColor(...rgb);doc.roundedRect(M+90,y+3,Math.max(8,250*x.cs[k]/5),8,4,4,'F');col(GREY);doc.text(x.cs[k].toFixed(1),M+350,y+10);y+=17})}
 if(S.questions&&x.qs.length){head('Things I want to bring up');x.qs.forEach(q=>para('-  '+q.text,10.5))}
 if(S.profiles&&parts().length){head('Part profiles');for(const p of parts()){const f=fieldsFor(p).filter(([k])=>p[k]);need(44);if(icons[p.id])doc.addImage(icons[p.id],'PNG',M,y,30,30);font('bold',11.5);col(INKC);doc.text(pdfSafe(p.name),M+40,y+13);font('normal',9);col(GREY);doc.text(pdfSafe(`${G.TYPE_LABEL[typeOf(p)]} · trust: ${G.levelInfo(p).name}${p.free?' · unburdened':''}`),M+40,y+26);y+=36;f.forEach(([k,n])=>{para(n,9,'bold',LIL,40,2);para(p[k],10,'normal',INKC,40,3)});y+=6}}
 if(S.log&&x.ss.length){head('Sightings log');x.ss.forEach(s=>{need(30);para(`${fday(s.at)} ${String(s.at).slice(11,16)}  ·  ${label(part(s.partId))}`,10,'bold');para(`Activation ${s.intensity||'?'}/5${s.lead?'  ·  '+LEADS.find(l=>l[0]===s.lead)?.[1]:''}${(s.body||[]).length?'  ·  felt in '+s.body.map(k=>BODY_NAME[k]).join(', '):''}${s.sos?'  ·  flooded moment':''}`,9,'normal',GREY,12);if(det&&s.situation)para('Happening: '+s.situation,10,'normal',INKC,12);if(det&&s.noticed)para('Noticed: '+s.noticed,10,'normal',INKC,12);y+=5})}
 if(S.visits&&x.ms.length){head('Visits with parts');x.ms.forEach(m=>{need(30);para(`${fday(m.at)}  ·  ${label(part(m.partId))}`,10,'bold');para(`Activation ${m.startAct} to ${m.endAct}${m.unblended?'  ·  unblended first':''}${(m.feel||[]).length?'  ·  felt '+m.feel.join(', '):''}`,9,'normal',GREY,12);if(det)Object.entries(m.answers||{}).forEach(([q,a])=>{para(q,9,'bold',LIL,12,2);para(a,10,'normal',INKC,12)});y+=5})}
 const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);font('normal',8);col(GREY);doc.text('The Parts Garden  ·  personal notes, shared by choice',M,H-26);doc.text(`${i} of ${n}`,W-M,H-26,{align:'right'})}
 return doc.output('blob')}
let exFile=null;
async function doExport(btn){const o=exOpts();if(!Object.values(o.secs).some(Boolean)){toast('Pick at least one thing to include');return}
 btn.disabled=true;const lbl=btn.innerHTML;btn.textContent='Making your PDF…';
 try{const blob=await makePdf(o);const name=`Parts summary ${o.from} to ${o.to}.pdf`;exFile=new File([blob],name,{type:'application/pdf'});const url=URL.createObjectURL(blob);
  const canShare=!!(navigator.canShare&&navigator.canShare({files:[exFile]}));
  $('#exReady').innerHTML=`<div class="exready">${A.icon('star','mini2')}<b>Your PDF is ready</b>${canShare?'<button class="btn mint big" id="exShare">Share or save PDF</button>':''}<a class="btn ${canShare?'ghost':'mint big'}" href="${url}" download="${esc(name)}" id="exDl">Download PDF</a><a class="tiny" href="${url}" target="_blank" rel="noopener">Open it in a new tab</a></div>`;sfx('chime');confetti(40)}
 catch(e){console.warn(e);toast('Couldn\'t make the PDF here. Copy as text instead.')}
 btn.disabled=false;btn.innerHTML=lbl}

/* ---------- polarization visit ---------- */
function vPolar(){const o=ui.pol,a=part(o?.a),b=part(o?.b);if(!a||!b)return vGarden();const st=o.step||0;
 const duo=(ea,eb)=>`<div class="polduo"><div>${sprite(a,'cr',ea)}<b>${esc(a.name)}</b></div><svg viewBox="0 0 60 30" class="polzig" aria-hidden="true"><path d="M4 15l8-8 8 16 8-16 8 16 8-16 8 8" fill="none" stroke="${st>=4&&o.ok?'#3fd8a6':'#ff5fa8'}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><div>${sprite(b,'cr',eb)}<b>${esc(b.name)}</b></div></div>`;
 const dots=`<div class="steps sosdots">${[0,1,2,3,4].map(k=>`<i class="${k<=st?'on':''}"></i>`).join('')}</div>`;
 let h=`<button class="back" data-part="${esc(a.id)}">‹ ${esc(a.name)}</button>${dots}`;
 if(st===0)h+=`<div class="panel center">${duo()}<h2>A tug of war</h2><p>These two pull in different directions. Each one is sure it's protecting you. Neither is wrong, and you don't have to pick a winner.</p><button class="btn pink big" data-pol="next">Let's listen to both</button></div>`;
 else if(st===1)h+=`<div class="panel center">${duo()}<h2>How do you feel toward them?</h2><p class="small">Pick what's true right now.</p><div class="chips center">${['Curious about both','Calm','Siding with one','Annoyed at one','Tired of the fight'].map(x=>`<button class="chip" data-polfeel="${x}" aria-pressed="${o.feel===x}">${x}</button>`).join('')}</div>${o.feel&&!['Curious about both','Calm'].includes(o.feel)?`<div class="say"><p>That's a part too. Ask it gently:</p><b>“Could you step back a little, so I can hear both of them?”</b></div>`:''}<button class="btn big" data-pol="next" ${o.feel?'':'disabled'}>Next</button></div>`;
 else if(st===2||st===3){const me=st===2?a:b,other=st===2?b:a,k=st===2?'qa':'qb';h+=`<div class="panel center"><div class="sosspr">${sprite(me,'cr')}</div><h2>Ask ${esc(me.name)}</h2><div class="say"><b>“What are you afraid would happen if ${esc(other.name)} got its way?”</b></div><textarea id="polAns" data-polk="${k}" placeholder="Whatever comes. A word is enough.">${esc(o[k]||'')}</textarea><button class="btn big" data-pol="next">Next</button></div>`}
 else if(st===4)h+=`<div class="panel center">${duo('calm','calm')}<h2>Self can hold both</h2><div class="say"><p>Say to them both, inside:</p><b>“I hear you, both of you. You're each trying to keep us safe. I don't need either of you to win. Can you let me lead, just for a moment?”</b></div><p class="small">Then notice. Do they soften, even a little?</p><button class="btn mint big" data-polend="1">They're listening</button><button class="btn ghost big" data-polend="0">Still tugging</button></div>`;
 else h+=`<div class="panel center">${duo(o.ok?'joy':'calm',o.ok?'joy':'calm')}<h2>${o.ok?'Nice. Self is leading.':'That\'s okay'}</h2><p>${o.ok?`When Self holds both sides, the fight doesn't have to be won. ${esc(a.name)} and ${esc(b.name)} each trust you a little more.`:`They've been pulling for a long time. Listening to both is how it starts. They each trust you a little more for it.`}</p><p class="small">This is a great one to bring to your therapist.</p><button class="btn pink big" data-part="${esc(a.id)}">Back to ${esc(a.name)}</button><button class="btn ghost big" data-go="garden">Back to the garden</button></div>`;
 return h}
async function finishPolar(ok){const o=ui.pol,a=part(o.a),b=part(o.b),lvB=selfLvNow();o.ok=ok;o.step=5;const xp=ok?14:9;
 const qa=`What are you afraid would happen if ${b.name} got its way?`,qb=`What are you afraid would happen if ${a.name} got its way?`;
 for(const[p,q,ans,w]of[[a,qa,o.qa,b],[b,qb,o.qb,a]]){const act=G.activation(p);await St.put('moments',{id:uid(),at:ldt(),partId:p.id,kind:'polar',with:w.id,feel:o.feel?[o.feel.toLowerCase()]:[],actions:['listen'],startAct:act,endAct:ok?Math.max(0,act-1):act,xp,bonus:0,answers:ans?{[q]:ans}:{}});await savePart(p,{trust:G.trust(p)+xp,activation:ok?Math.max(0,act-1):act,activatedAt:isoNow()})}
 render();requestAnimationFrame(()=>{reward($('.polduo')?.getBoundingClientRect(),xp*2,lvB);if(ok){confetti(60);sfx('chime')}})}

/* ---------- reminder ---------- */
function remDates(){const t=St.setting('remTime')||'20:00',[hh,mm]=t.split(':').map(Number),d=new Date();d.setHours(hh,mm,0,0);if(d<new Date())d.setDate(d.getDate()+1);const P=n=>String(n).padStart(2,'0'),loc=x=>`${x.getFullYear()}${P(x.getMonth()+1)}${P(x.getDate())}T${P(x.getHours())}${P(x.getMinutes())}00`,e=new Date(d.getTime()+5*6e4);return{s:loc(d),e:loc(e)}}
const APPURL='https://bbryanthmh.github.io/partsgarden/';
function remIcs(){const{s:st,e}=remDates(),now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Parts Garden//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${uid()}@partsgarden`,`DTSTAMP:${now}`,`DTSTART:${st}`,`DTEND:${e}`,'RRULE:FREQ=DAILY','SUMMARY:Tend your Parts Garden',`DESCRIPTION:One minute with your parts. Who's here today?\\n${APPURL}`,`URL:${APPURL}`,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Tend your Parts Garden','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n'}
function remLinks(){const a=$('#remIcs'),g=$('#remGcal');if(!a)return;try{URL.revokeObjectURL(a.dataset.u||'')}catch(e){}const u=URL.createObjectURL(new Blob([remIcs()],{type:'text/calendar'}));a.href=u;a.dataset.u=u;const{s:st,e}=remDates();g.href=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Tend your Parts Garden')}&dates=${st}/${e}&recur=${encodeURIComponent('RRULE:FREQ=DAILY')}&details=${encodeURIComponent("One minute with your parts. Who's here today?\n"+APPURL)}`}

/* ---------- daily notes from parts ---------- */
const NOTE_LINES={
 Manager:["I've been keeping a list of everything that could go wrong today. Could you sit with me for a minute?","I'm working so hard. Would you tell me I'm doing okay?","Can I show you what I'm watching out for? It would help to not hold it alone.","I noticed I got a little bossy lately. Can we talk?","Everything is under control. Mostly. Okay, could you come check on me?"],
 Firefighter:["Things felt like a LOT yesterday. Want to hang out for a sec?","I have so much energy right now. Come see me?","I jumped in fast last time. Can I tell you why?","I'm not in trouble, right? Just wanted to say hi.","Bored. Restless. Would love some company!"],
 Exile:["I made you a little drawing. Will you come look?","Sometimes I feel a little forgotten. Could you visit, just for a minute?","I like it when you check on me. It feels warm.","I had a small, quiet feeling today. Want to know what it was?","You don't have to fix anything. Just sit with me?"],
 Unsure:["I'm still figuring out who I am. Want to find out together?","I've been hiding in the clearing. Come say hi?","I think I have a job, but I'm not sure what it is yet. Help me?"]};
const lc=t=>String(t||'').trim().replace(/^./,c=>c.toLowerCase()).replace(/[.!?]+$/,'');
function noteToday(){const t=ldate(),m=meta(),ps=parts().filter(p=>!p.free);if(!ps.length)return null;
 const saved=(m.notes||{})[t];if(saved&&part(saved.partId))return{...saved,day:t};
 const r=C.seeded('note'+t),last=p=>{const ms=St.all('moments').filter(x=>x.partId===p.id).map(x=>String(x.at)).sort();return ms.length?ms[ms.length-1]:''};
 const scored=ps.map(p=>({p,w:1+G.activation(p)*2+(last(p)<ldate(new Date(Date.now()-3*864e5))?3:0)+r()*3})).sort((a,b)=>b.w-a.w);
 return{partId:scored[0].p.id,day:t,read:false,answered:false}}
function noteText(n){const p=part(n.partId),ty=typeOf(p),L=NOTE_LINES[ty]||NOTE_LINES.Unsure,r=C.seeded('notetext'+n.day+p.id);
 let t=L[Math.floor(r()*L.length)];const extra=[];
 if(p.fears&&ty!=='Exile')extra.push(`I keep worrying that ${lc(p.fears)}.`);if(p.wants&&ty==='Exile')extra.push(`What I really want is ${lc(p.wants)}.`);if(G.level(p)>=3)extra.push('I trust you more than I used to, you know.');
 if(extra.length&&r()<.6)t+=' '+extra[Math.floor(r()*extra.length)];return t}
async function markNote(f){const n=noteToday();if(!n)return;const m=meta();await saveMeta({notes:{...(m.notes||{}),[n.day]:{partId:n.partId,read:n.read,answered:n.answered,...f}}})}
function noteCard(){const n=noteToday();if(!n||St.readOnly)return'';const p=part(n.partId);if(n.answered)return`<div class="panel notecard done">${A.icon('heart','mini2')}<span><b>You answered ${esc(p.name)}'s note</b><span class="small">A new note tomorrow</span></span></div>`;
 return`<button class="panel notecard" data-note="1"><span class="env">${envelope()}</span><span><b>${n.read?'Note':'A note'} from ${esc(p.name)}</b><span class="small">${n.read?'Tap to read it again':'Tap to open it'}</span></span><span class="chev">›</span></button>`}
const envelope=()=>`<svg viewBox="0 0 40 30" class="envsvg" aria-hidden="true"><rect x="2" y="3" width="36" height="24" rx="5" fill="#fff" stroke="#ff5fa8" stroke-width="2.4"/><path d="M4 6l16 12L36 6" fill="none" stroke="#ff5fa8" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 22c-3-2.4-5-4-5-6a2.5 2.5 0 0 1 5-1a2.5 2.5 0 0 1 5 1c0 2-2 3.6-5 6z" fill="#ff5fa8"/></svg>`;
async function openNote(){const n=noteToday();if(!n)return;const p=part(n.partId);if(!n.read)await markNote({read:true});sfx('pop');
 modal(`<div class="letter"><div class="lsprite">${sprite(p,'cr')}</div><p class="ldear">Dear ${esc(St.setting('exName')||'you')},</p><p class="lbody">${esc(noteText(n))}</p><p class="lsign">Love, ${esc(p.name)}</p></div>${n.answered?'':`<button class="btn pink big" data-notevisit="1">${A.icon('heart')} Visit ${esc(p.name)}</button><p class="tiny center">Answering its note adds +10 bonus sunbeams</p><button class="btn ghost big" data-notelater="1">Not today, thank you</button>`}<button class="btn ghost small" data-close>Close</button>`)}

/* ---------- welcome back: the garden never dies ---------- */
let wbChecked=false,wbForce=false;
function lastActiveDay(){const st=state(),d=[...st.moments.map(m=>String(m.at)),...st.sightings.map(x=>String(x.at)),...st.selfchecks.map(x=>String(x.date))].map(x=>x.slice(0,10)).sort();return d[d.length-1]||''}
async function maybeWelcome(){if(wbChecked||St.readOnly||St.mode==='loading'||ui.view==='intro')return;if(!parts().length&&!wbForce)return;wbChecked=true;
 const t=ldate(),m=meta(),last=m.lastSeen||lastActiveDay();await saveMeta({lastSeen:t});if(!last||!parts().length)return;
 const gap=Math.round((new Date(t+'T12:00')-new Date(last+'T12:00'))/864e5);if(gap<2||m.gifts?.['wb-'+t])return;
 const amt=30+10*Math.min(gap-1,5);ui.napping=true;ui.wbAmt=amt;if(ui.view==='garden')render();
 setTimeout(()=>modal(`<div class="wbz">${parts().slice(0,3).map(p=>`<div>${sprite(p,'cr','calm')}<span class="zz">z<i>z</i><b>z</b></span></div>`).join('')}</div><h2>Welcome back!</h2><p>Your parts took a cozy nap while you were away. Nothing wilted. Nothing was lost. Your garden just waited for you.</p><button class="btn pink big" id="wbWake">${A.icon('sun')} Wake them up (+${amt})</button>`),700)}

/* ---------- daily visitor + visitor book ---------- */
function visitorToday(){return C.visitorFor(ldate())}
function visitorMet(){return!!(meta().visitors||{})[visitorToday().id]?.days?.includes(ldate())}
const vSprite=(v,cls='')=>A.creature(v.cr,v.c,v.acc,'joy',{cls:cls||'cr',item:v.item,delay:0});
async function openVisitor(){const v=visitorToday(),R=C.RARITY[v.rar],m=meta(),met=visitorMet(),book=m.visitors||{},first=!book[v.id];sfx('pop');
 modal(`<div class="vtag" style="--rc:${R.c}">${R.n} visitor</div><div class="lsprite vis">${vSprite(v)}</div><h2>${esc(v.name)}</h2><p class="vline">“${esc(v.line)}”</p>${met?`<p class="small">You already said hi today. It's just enjoying your garden now.</p><button class="btn ghost big" data-close>Back to the garden</button>`:`<p class="small">${first?'A new friend for your Visitor Book!':'It came back to see you!'}</p><button class="btn pink big" id="visitAdd">${A.icon('star')} ${first?'Add to my Visitor Book':'Say hi again'} (+${R.pay})</button>`}<button class="btn ghost small" data-go="book">Open the Visitor Book</button>`)}
function vBook(){const book=meta().visitors||{},n=C.VISITORS.filter(v=>book[v.id]).length;
 return`<button class="back" data-go="${ui.from||'garden'}">‹ Back</button><h2 class="light">Visitor Book</h2><p class="light small">A new visitor wanders into your garden every day. Rare ones are, well, rare. ${n} of ${C.VISITORS.length} met.</p><div class="qbar"><i style="width:${n/C.VISITORS.length*100}%"></i></div>
 ${Object.entries(C.RARITY).map(([k,R])=>`<h3 class="sect" style="color:${R.c}">${R.n}</h3><div class="vgrid">${C.VISITORS.filter(v=>v.rar===k).map(v=>{const b=book[v.id];return b?`<div class="vcard">${vSprite(v,'thumb')}<b>${esc(v.name)}</b><span class="tiny">Seen ${b.days.length} time${b.days.length===1?'':'s'}</span><span class="vq">“${esc(v.line)}”</span></div>`:`<div class="vcard unk">${vSprite(v,'thumb')}<b>???</b><span class="tiny">Not met yet</span></div>`}).join('')}</div>`).join('')}`}

/* ---------- part storybooks ---------- */
function ansFor(p,re){const ms=St.all('moments').filter(m=>m.partId===p.id);for(const m of ms.slice().reverse())for(const[q,a]of Object.entries(m.answers||{}))if(re.test(q)&&a)return a;return''}
function storyPages(p){const ex=p.type==='Exile',sl=St.all('sightings').filter(x=>x.partId===p.id),heat=bodyHeat(sl),hb=Object.entries(heat).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>BODY_NAME[k].toLowerCase()),li=G.levelInfo(p);
 const guards=(p.guards||[]).map(part).filter(Boolean),prot=parts().filter(x=>(x.guards||[]).includes(p.id)),pol=(p.polar||[]).map(part).filter(Boolean);
 const bonds=[...guards.map(x=>`It protects ${x.name}.`),...prot.map(x=>`${x.name} protects it.`),...pol.map(x=>`It pulls against ${x.name}.`)].join(' ');
 const lastSit=[...sl].sort((a,b)=>String(b.at).localeCompare(a.at)).find(x=>x.situation);
 return[
  ['meet',`Meet ${p.name}`,`A ${G.TYPE_LABEL[typeOf(p)].toLowerCase().replace(/s$/,'')} who lives in your garden.${p.created?` Planted ${fday(p.created)}.`:''}`,''],
  ex?['burden','What it carries',p.burden||ansFor(p,/carry|believe/i),'Fill in "What it carries" on its profile.']:['job','Its job',p.job||ansFor(p,/job|trying to do/i),'Ask "What\'s your job?" on a visit, or add it to its profile.'],
  ex?['wants','What it longs for',p.wants||ansFor(p,/need|want|long/i),'Fill in "What it longs for" on its profile.']:['fears','What it fears',p.fears||ansFor(p,/afraid|fear|worr/i),'Ask "What are you afraid would happen?" on a visit.'],
  ['says','What it says',p.says?`“${p.says}”`:'','Write down its words, tone or favorite lines on its profile.'],
  ['when','When it shows up',p.triggers||(lastSit?`Last time: ${lastSit.situation}`:''),'Log a sighting when it shows up.'],
  ['body','Where it lives in you',p.body||(hb.length?`Mostly in your ${hb.join(' and ')}.`:''),'Tap the body map when you log a sighting.'],
  ['age','How old it feels',p.age||ansFor(p,/old|age/i),'Ask it how old it is, or how old it thinks you are.'],
  ['bonds','Its connections',bonds,'Link it to the parts it protects or pulls against.'],
  ['trust','Your friendship',li.l>=3?`It's at ${li.name}. It lets you see more of its story now.`:'','Keep visiting. This page opens at Trust level 3.'],
  ['gift',ex?'What it is like when free':'Its gift',p.gift||'','Imagine what it could do if it didn\'t have to work so hard. Add it to its profile.']]}
const storyCount=p=>{const pg=storyPages(p);return[pg.filter(x=>x[2]).length,pg.length]};
function vStory(){const p=part(ui.partId);if(!p)return vGarden();const pg=storyPages(p),[n,T]=storyCount(p);
 return`<button class="back" data-part="${esc(p.id)}">‹ ${esc(p.name)}</button><h2 class="light">${esc(p.name)}'s storybook</h2><p class="light small">${n} of ${T} pages written. Each thing you learn about it fills a page.</p><div class="qbar"><i style="width:${n/T*100}%"></i></div>
 <div class="wrapx book" id="wrapx">${pg.map(([k,t,v,hint],i)=>`<section class="bpage${v?'':' locked'}" aria-label="Page ${i+1}"><span class="pnum">${i+1}</span>${i===0?`<div class="bspr">${sprite(p,'cr')}</div>`:''}<h3>${esc(t)}</h3>${v?`<p class="btext">${esc(v)}</p>`:`<div class="bq">?</div><p class="small">${esc(hint)}</p>${['trust','bonds','when','body'].includes(k)?'':`<button class="btn ghost small" data-storyfill="${k}">Fill it in</button>`}`}</section>`).join('')}</div><div class="wkdots">${pg.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>${!St.readOnly?`<button class="btn pink big" data-tend="${esc(p.id)}">${A.icon('heart')} Visit ${esc(p.name)} to learn more</button>`:''}`}

/* ---------- journal ---------- */
function vJournal(){
 const f=ui.filter||'';const items=[...St.all('sightings').map(s=>({...s,_t:s.at,_s:1})),...St.all('moments').map(m=>({...m,_t:m.at}))].filter(x=>!f||x.partId===f).sort((a,b)=>String(b._t).localeCompare(a._t));
 let h=`<h2 class="light">Journal</h2><p class="light small">Every sighting and every visit. Patterns show up over time.</p><div class="row">${St.readOnly?'':'<button class="btn pink" data-go="log">+ A part showed up</button>'}<button class="btn ghost" data-go="prep">${A.icon('prep','mini2')} Therapy prep</button></div><div class="row" style="margin-top:8px"><button class="btn ghost small" data-go="recap">${A.icon('star','mini2')} Your week</button><button class="btn ghost small" data-go="export">Share with therapist</button></div>
 <div class="chips" style="margin:14px 0"><button class="chip" data-filter="" aria-pressed="${!f}">All</button>${parts().map(p=>`<button class="chip" data-filter="${esc(p.id)}" aria-pressed="${f===p.id}">${sprite(p,'av')}${esc(p.name)}</button>`).join('')}</div>`;
 if(items.length>=3)h+=`<div class="panel"><h3>Notice patterns</h3><p class="small">Claude looks across your recent entries and reflects back what stands out.</p><button class="btn ghost small" data-ask="patterns">Look for patterns</button><div class="claude" id="askOut" hidden></div></div>`;
 if(!items.length)return h+`<p class="banner">Nothing yet. When a part shows up, log it here.</p>`;
 let day='';for(const it of items){const d=String(it._t).slice(0,10);if(d!==day){day=d;h+=`<p class="day">${esc(fday(it._t))}</p>`}h+=entry(it)}
 return h}
function vLog(){
 const d=ui.sd||(ui.sd={partId:ui.forPart||'',at:ldt(),situation:'',noticed:'',lead:'',intensity:3,body:[]});
 return`<button class="back" data-go="journal">‹ Journal</button><h2 class="light">A part showed up</h2><div class="panel">
 <label class="f">Which part?</label><div class="chips">${parts().map(p=>`<button class="chip" data-sp="${esc(p.id)}" aria-pressed="${d.partId===p.id}">${sprite(p,'av')}${esc(p.name)}</button>`).join('')}<button class="chip" data-sp="" aria-pressed="${!d.partId}">Not sure which</button></div>
 <label class="f" for="s-at">When</label><input type="datetime-local" id="s-at" data-sd="at" value="${esc(d.at)}">
 <label class="f" for="s-sit">What was happening?</label><textarea id="s-sit" data-sd="situation">${esc(d.situation)}</textarea>
 <label class="f" for="s-not">What did you notice?<span>Body, thoughts, urges, words</span></label><textarea id="s-not" data-sd="noticed">${esc(d.noticed)}</textarea>
 <label class="f">Where did you feel it?<span>Tap the body or the words. Pick as many as fit.</span></label>${bodyPicker(d.body||[],'sd')}
 <label class="f">Who was leading?</label><div class="chips">${LEADS.map(([k,n])=>`<button class="chip" data-lead="${k}" aria-pressed="${d.lead===k}">${n}</button>`).join('')}</div>
 <label class="f">How activated was it?</label><div class="dots">${[1,2,3,4,5].map(n=>`<button data-int="${n}" aria-pressed="${d.intensity===n}" aria-label="Activation ${n}">${n}</button>`).join('')}</div></div>
 <button class="btn pink big" id="saveSight">Save</button>`}

/* ---------- map ---------- */
function vMap(){
 const ps=parts(),ex=ps.filter(p=>p.type==='Exile'),pr=ps.filter(p=>p.type==='Manager'||p.type==='Firefighter'),un=ps.filter(p=>!['Exile','Manager','Firefighter'].includes(p.type));
 let h=`<button class="back" data-go="garden">‹ Garden</button><h2 class="light">Your system</h2><p class="light small">Who protects whom, with Self above it all. Protectors reveal who they guard once they trust you.</p>`;
 if(!ps.length)return h+`<p class="banner">Plant a few parts and your map will grow here.</p>`;
 const W=400,S=62,PER=4,RG=104,pos=new Map(),Y={self:56};
 const place=(arr,y0)=>{for(let r=0;r*PER<arr.length;r++){const row=arr.slice(r*PER,r*PER+PER),n=row.length,sp=W/PER,x0=W/2-sp*(n-1)/2;row.forEach((p,i)=>pos.set(p.id,{x:x0+i*sp+(r%2&&n===PER?0:0),y:y0+r*RG}))}return y0+Math.max(0,Math.ceil(arr.length/PER)-1)*RG};
 Y.pr=170;let yEnd=pr.length?place(pr,Y.pr):Y.pr-RG;Y.ex=yEnd+(pr.length?150:120);yEnd=ex.length?place(ex,Y.ex):Y.ex-RG;Y.un=yEnd+(ex.length?130:110);yEnd=un.length?place(un,Y.un):yEnd;const Hh=yEnd+S/2+40;
 let s=`<svg class="scene mapsvg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Map of protectors and exiles"><rect width="${W}" height="${Hh}" fill="#e9fbfd"/>`;
 for(const p of pr)s+=`<path d="M200 ${Y.self+26}L${pos.get(p.id).x} ${Y.pr-S/2}" stroke="#ffb347" stroke-width="2.5" opacity=".8" stroke-dasharray="3 5"/>`;
 for(const p of pr)for(const g of(p.guards||[])){const a=pos.get(p.id),b=pos.get(g);if(!a||!b)continue;const sp=W/PER,side=a.x>W-sp?-1:1,r=Math.round((a.y-Y.pr)/RG),gx=a.x+side*(sp/2)+(r-1)*4*side,ty=b.y-S/2-4,my=Y.ex-S/2-34;s+=`<path d="M${a.x+side*S*.3} ${a.y+10}Q${gx} ${a.y+10} ${gx} ${a.y+34}L${gx} ${my}Q${gx} ${ty-6} ${b.x} ${ty}" fill="none" stroke="${p.type==='Firefighter'?'#ff9e6b':'#a98bff'}" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>`}
 {const done=new Set();for(const p of[...pr,...un])for(const q of(p.polar||[])){const k=[p.id,q].sort().join('|');if(done.has(k))continue;done.add(k);const a=pos.get(p.id),b=pos.get(q);if(!a||!b)continue;const my=Math.max(a.y,b.y)+S/2+22+(done.size%2)*10,mx=(a.x+b.x)/2;s+=`<path d="M${a.x} ${a.y+S/2-6}Q${mx} ${my+18} ${b.x} ${b.y+S/2-6}" fill="none" stroke="#ff5fa8" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/><g transform="translate(${mx} ${my+4})"><rect x="-13" y="-9" width="26" height="18" rx="9" fill="#fff" stroke="#ff5fa8" stroke-width="2"/><path d="M-6 0h12M-6 0l3-3M-6 0l3 3M6 0l-3-3M6 0l-3 3" stroke="#ff5fa8" stroke-width="1.8" stroke-linecap="round" fill="none"/></g>`}}
 s+=`<svg x="168" y="${Y.self-32}" width="64" height="64" viewBox="0 0 100 100">${A.sun('calm',G.selfGlow(state()))}</svg>`;
 [[pr,'Protectors',Y.pr],[ex,'Exiles',Y.ex],[un,'Not sure yet',Y.un]].forEach(([arr,t,y])=>{if(arr.length)s+=`<text x="12" y="${y-S/2-8}" class="maplbl">${t}</text>`});
 for(const p of[...pr,...ex,...un]){const o=pos.get(p.id),nm=p.name.length>12?p.name.slice(0,11)+'…':p.name;s+=`<g class="tap" role="button" tabindex="0" data-part="${esc(p.id)}" aria-label="${esc(p.name)}"><svg x="${o.x-S/2}" y="${o.y-S/2}" width="${S}" height="${S}" viewBox="0 0 100 100">${sprite(p,'').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg><text x="${o.x}" y="${o.y+S/2+12}" text-anchor="middle" class="maplbl c">${esc(nm)}</text></g>`}
 h+=s+'</svg><p class="light tiny">Lilac lines: managers. Peach lines: firefighters. Pink dashes: parts that pull against each other.</p>';
 if(!pr.some(p=>(p.guards||[]).length))h+=`<p class="banner">No links yet. Link them from a protector's page, or wait until a protector trusts you (Lv 3) and ask “What do you protect?” during a visit.</p>`;
 return h}

/* ---------- self ---------- */
function flower(sc,size=300,mini=false){const c=size/2;let s=`<svg viewBox="0 0 ${size} ${size}" class="${mini?'':'flower'}" role="img" aria-label="Self energy flower">`;
 G.CS.forEach(([k,n,col],i)=>{const a=i*45-90,v=+(sc?.[k]||0),L=size*.12+size*.3*(v/5),w=size*.075+size*.025*(v/5);s+=`<g transform="rotate(${a} ${c} ${c})"><ellipse cx="${c+L/2+size*.07}" cy="${c}" rx="${L/2+2}" ry="${w}" fill="${col}" stroke="${INK}" stroke-width="${mini?2:3}" opacity="${v?1:.3}"/></g>`});
 return s+`<svg x="${c-size*.13}" y="${c-size*.13}" width="${size*.26}" height="${size*.26}" viewBox="0 0 100 100">${A.sun('joy',0).replace(/<circle cx="50" cy="50" r="4[^>]*>/,'')}</svg></svg>`}
function vSelf(){
 const sc=ui.sc||(ui.sc={scores:{},note:''}),st=state(),sl=G.selfLevel(G.selfXP(st)),earned=badgesEarned(),hist=[...st.selfchecks].sort((a,b)=>String(b.date).localeCompare(a.date));
 let h=`<h2 class="light">Self energy</h2><div class="panel selfhead"><svg viewBox="0 0 100 100" class="bigsun">${A.sun('joy',G.selfGlow(st))}</svg><div><b class="lvl">Self Lv ${sl.l}</b><i class="bar"><i style="width:${sl.pct}%"></i></i><p class="tiny">${sl.toNext} XP to Lv ${sl.l+1}. Earned by noticing, tending and checking in.</p></div></div>
 <div class="panel"><h3>The 8 Cs, right now</h3><p class="small">No right answer. Just notice how much of each is here.</p>${flower(sc.scores)}
 ${G.CS.map(([k,n])=>`<div class="crow"><b>${n}</b><div class="dots" role="group" aria-label="${n}">${[1,2,3,4,5].map(v=>`<button data-c="${k}" data-v="${v}" aria-pressed="${(sc.scores[k]||0)>=v}" aria-label="${n} ${v}">${v}</button>`).join('')}</div></div>`).join('')}
 <label class="f" for="c-note">A note<span>What's helping Self be here, or what's in the way?</span></label><textarea id="c-note" data-scn="1">${esc(sc.note)}</textarea>${St.readOnly?'':'<button class="btn pink big" id="saveSelf">Save check-in</button>'}</div>`;
 if(hist.length)h+=`<div class="panel"><h3>Your Self garden</h3><div class="minis">${hist.slice(0,30).map(x=>`<figure>${flower(x.scores,100,true)}<figcaption>${esc(fshort(x.date))}</figcaption></figure>`).join('')}</div></div>`;
 h+=`<div class="panel"><h3>Badges</h3><div class="badges">${G.BADGES.map(([k,n,d])=>`<div class="badge${earned.has(k)?'':' off'}">${A.icon(earned.has(k)?'star':'lock')}<span><b>${esc(n)}</b>${esc(d)}</span></div>`).join('')}</div></div>`;
 return h}

/* ---------- prep ---------- */
function prepData(){const since=ui.since||ldate(new Date(Date.now()-7*864e5));const ss=St.all('sightings').filter(s=>String(s.at).slice(0,10)>=since).sort((a,b)=>String(a.at).localeCompare(b.at));const ms=St.all('moments').filter(m=>String(m.at).slice(0,10)>=since);const sc=St.all('selfchecks').filter(s=>String(s.date).slice(0,10)>=since);const qs=St.all('questions').filter(q=>!q.done);return{since,ss,ms,sc,qs}}
function prepText(){const{since,ss,ms,sc,qs}=prepData();const by=new Map();ss.forEach(s=>{const k=label(part(s.partId));by.set(k,[...(by.get(k)||[]),s])});
 let t=`Parts notes since ${fday(since)}\n\n`;
 if(by.size){t+='Who showed up\n';for(const[k,a]of by){t+=`\n${k} (${a.length})\n`;a.forEach(s=>t+=`- ${fday(s.at)}: ${[s.situation,s.noticed,(s.body||[]).length?'Felt in '+s.body.map(k=>BODY_NAME[k]||k).join(', '):''].filter(Boolean).join('. ')}${s.lead?` [${LEADS.find(l=>l[0]===s.lead)?.[1]}]`:''}\n`)}}else t+='No sightings logged.\n';
 if(ms.length){t+='\nVisits with parts\n';ms.forEach(m=>{t+=`- ${fday(m.at)}: ${label(part(m.partId))}, activation ${m.startAct} to ${m.endAct}${m.unblended?', had to unblend first':''}${(m.feel||[]).length?`, felt ${m.feel.join(', ')}`:''}\n`;Object.entries(m.answers||{}).forEach(([q,a])=>t+=`    ${q} ${a}\n`)})}
 if(sc.length)t+='\nSelf energy (average out of 5)\n'+G.CS.map(([k,n])=>`- ${n}: ${(sc.reduce((a,x)=>a+(+x.scores?.[k]||0),0)/sc.length).toFixed(1)}`).join('\n')+'\n';
 if(qs.length)t+='\nThings I want to bring up\n'+qs.map(q=>'- '+q.text).join('\n')+'\n';return t}
function vPrep(){const{since,ss,ms}=prepData(),allq=St.all('questions').sort((a,b)=>String(a.created||'').localeCompare(b.created||''));
 const counts=new Map();ss.forEach(s=>counts.set(s.partId||'',(counts.get(s.partId||'')||0)+1));const mx=Math.max(1,...counts.values());
 return`<button class="back" data-go="journal">‹ Journal</button><h2 class="light">Therapy prep</h2><p class="light small">Gather what came up so you walk into session with it in hand.</p>
 <div class="panel"><label class="f" for="since">Since</label><input type="date" id="since" value="${esc(since)}" style="max-width:220px">
 <h3 style="margin-top:16px">Who showed up</h3>${counts.size?[...counts].sort((a,b)=>b[1]-a[1]).map(([id,n])=>{const p=part(id);return`<div class="barrow">${p?sprite(p,'av'):'<span class="av"></span>'}<span class="bn">${esc(label(p))}</span><span class="track"><i style="width:${(n/mx*100).toFixed(0)}%"></i></span><b>${n}</b></div>`}).join(''):'<p class="small">No sightings in this stretch.</p>'}<p class="tiny">${ms.length} visit${ms.length===1?'':'s'} with parts in this stretch.</p></div>
 <div class="panel"><h3>Things to bring up</h3><div class="qlist">${allq.map(q=>`<label class="cb"><input type="checkbox" data-q="${esc(q.id)}" ${q.done?'checked':''} ${St.readOnly?'disabled':''}><span style="${q.done?'text-decoration:line-through;opacity:.6':''}">${esc(q.text)}</span></label>`).join('')||'<p class="small">Nothing yet.</p>'}</div>
 ${St.readOnly?'':`<div class="row nowrap" style="margin-top:10px"><input type="text" id="newq" placeholder="A question or something to explore" aria-label="New thing to bring up"><button class="btn small" id="addq">Add</button></div>`}</div>
 <div class="panel"><h3>Your summary</h3><div class="row"><button class="btn small" id="copyPrep">Copy summary</button><button class="btn pink small" data-go="export">Make a PDF</button><button class="btn ghost small" data-ask="prep">Draft with Claude</button></div><div class="claude" id="askOut" hidden></div><details><summary>See the full summary</summary><pre class="claude" id="prepRaw"></pre></details></div>`}

/* ---------- settings ---------- */
function vSettings(){const cloud=St.mode==='cloud';
 return`<button class="back" data-go="garden">‹ Garden</button><h2 class="light">Settings</h2>
 <div class="panel"><h3>Where your garden is saved</h3><p>${cloud?'In your private Claude artifact. It follows you on any device where you open it in Claude, and you can share a view-only copy with your therapist from Share.':'On this device only, in this browser. Nothing is sent anywhere. On iPhone, Safari and the home-screen app each keep their own garden, so use Move your garden below to bring it across. Back it up now and then, too.'}</p></div>
 <div class="panel transfer"><h3>Move your garden</h3><p class="small">Moving between Safari and your home-screen app, or to a new phone? Copy your garden here, then paste it in the other place.</p>
 <button class="btn pink big" id="copyGarden">${A.icon('gift')} Copy my garden</button><textarea id="gardenOut" hidden readonly aria-label="Your garden code"></textarea>
 <label class="f" for="gardenIn">Paste a garden code<span>Tap and hold in the box, then Paste. Adding a garden keeps what's already here.</span></label><textarea id="gardenIn" placeholder="PARTSGARDEN…" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><button class="btn big" id="pasteGarden">Bring it in</button></div>
 <div class="panel"><h3>Backup</h3><p class="small">Save a backup file, or bring one in. Importing adds to what's here and updates matching items.</p><div class="row"><button class="btn" id="exp">Save a backup</button><label class="btn ghost" for="imp">Import a backup</label><input type="file" id="imp" accept="application/json,.json" hidden></div><textarea id="expText" hidden readonly aria-label="Backup text"></textarea></div>
 ${cloud?'':`<div class="panel"><h3>Put it on your home screen</h3><p><b>iPhone:</b> in Safari, tap Share, then “Add to Home Screen.”<br><b>Android:</b> in Chrome, tap the menu, then “Install app” or “Add to Home screen.”</p></div>`}
 <div class="panel"><h3>Night garden</h3><p class="small">After sunset your garden turns moonlit and Self becomes the moon.</p><div class="chips">${[['auto','Follow the clock'],['day','Always day'],['night','Always night']].map(([k,n])=>`<button class="chip" data-night="${k}" aria-pressed="${(St.setting('nightMode')||'auto')===k}">${n}</button>`).join('')}</div></div>
 <div class="panel" id="remPanel"><h3>Daily reminder</h3><p class="small">Add a gentle daily nudge to your phone's calendar. It repeats every day and pops up at the time you pick.</p><label class="f" for="remTime">What time?</label><input type="time" id="remTime" value="${esc(St.setting('remTime')||'20:00')}" style="max-width:160px">
 <div class="col" style="margin-top:12px"><a class="btn pink big" id="remIcs" href="#" download="Parts Garden reminder.ics">${A.icon('sprout','mini2')} Add to my calendar</a><a class="btn ghost" id="remGcal" href="#" target="_blank" rel="noopener">Use Google Calendar instead</a></div><p class="tiny">On iPhone, if nothing happens in the home-screen app, open the garden in Safari and tap it there. Your calendar keeps the reminder, so it works even when the app is closed.</p></div>
 <div class="panel"><h3>Sounds</h3><label class="cb"><input type="checkbox" id="soundTog" ${St.setting('sound')===false?'':'checked'}> Play little sounds for rewards and level-ups</label></div>
 <div class="panel"><div class="brandrow"><svg viewBox="0 0 100 100" class="lmark" aria-hidden="true">${A.logo()}</svg><div class="wm"><span class="t">The</span><span class="p">Parts <em>Garden</em></span></div></div><p class="small">The Parts Garden is a companion for IFS-informed self-exploration. It isn't therapy and doesn't replace your therapist.</p><button class="btn ghost small" id="replayIntro">Replay the welcome</button></div>`}
function vIntro(){const i=ui.step||0;const pages=[
 ['Welcome to The Parts Garden','You are Self: the sun. Calm, curious, compassionate. Every part of you lives in this forest, and every one has a good reason for being here.',A.logo()],
 ['Parts get activated','When a part shows up, it grows big and loud. Managers guard the mushroom gate, firefighters rush to the well, and exiles rest inside the hollow tree.',A.creature('dragon','#ff6b5a','none','angry')],
 ['Tend, don\'t fight','Visit a part from Self. Offer compassion, curiosity and thanks. Watch it settle, and earn its trust over time. Trust unlocks deeper work.',A.creature('gnome','#a98bff','glasses','pout',{item:'clipboard'})]];
 const[t,b,art]=pages[i];
 return`<div class="intro panel center"><svg viewBox="0 0 100 100" class="introart">${art.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg><h2>${t}</h2><p>${b}</p><div class="steps">${pages.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><button class="btn pink big" id="introNext">${i<2?'Next':'Start tending'}</button></div>`}


/* ---------- learn ---------- */
function linfo(){const st=state(),types={};st.parts.forEach(p=>types[p.type]=1);return{selfLv:selfLvNow(),maxPartLv:Math.max(0,...st.parts.map(G.level)),sightings:st.sightings.length,visits:st.moments.length,unblended:st.moments.some(m=>m.unblended),selfchecks:st.selfchecks.length,types}}
function vLearn(){const m=meta(),i=linfo(),st=state(),L=C.LESSONS,got=L.filter(l=>m.lessons[l.id]).length,stars=L.filter(l=>m.lessons[l.id]==='correct').length;
 return`<h2>Learn IFS</h2><p class="small">Quick cards that unlock as you play. Read one for +${C.EARN.lesson}, ace its question for +${C.EARN.quiz} more.</p>
 <div class="panel collect"><div class="row between"><b>${got} of ${L.length} collected</b><span class="chiptag">${A.icon('star','mini')} ${stars}</span></div><div class="qbar"><i style="width:${got/L.length*100}%"></i></div></div>
 <div class="lgrid">${L.map((l,k)=>{const open=l.unlock(st,i),done=m.lessons[l.id];return open?`<button class="lcard${done?' done':' fresh'}" data-lesson="${l.id}"><span class="lnum">${k+1}</span><b>${esc(l.title)}</b><span class="ltag">${esc(l.tag)}</span>${done?`<span class="lstate">${done==='correct'?A.icon('star','mini')+' Aced':'Read'}</span>`:`<span class="lstate new">New!</span>`}</button>`:`<div class="lcard locked"><span class="lnum">${k+1}</span>${A.icon('lock')}<b>???</b><span class="ltag">${esc(l.hint)}</span></div>`}).join('')}</div>`}
function vLesson(){const l=C.LESSONS.find(x=>x.id===ui.lid);if(!l)return vLearn();const m=meta(),res=m.lessons[l.id];
 let h=`<button class="back" data-go="learn">‹ Learn</button><div class="panel lesson"><span class="ltag">${esc(l.tag)}</span><h2>${esc(l.title)}</h2>${l.body.map(t=>`<p>${esc(t)}</p>`).join('')}`;
 if(ui.page!=='quiz')h+=`<button class="btn pink big" id="lessonRead">Got it ${res?'':`· +${C.EARN.lesson} ${A.icon('coin','mini')}`}</button>`;
 else{const q=l.quiz,ans=ui.ans;h+=`<div class="quiz"><h3>${esc(q.q)}</h3>${q.a.map((t,k)=>`<button class="qopt${ans!=null?(k===q.c?' right':k===ans?' wrong':''):''}" data-ans="${k}" ${ans!=null?'disabled':''}>${esc(t)}</button>`).join('')}${ans!=null?`<p class="qres">${ans===q.c?`${A.icon('star','mini')} Yes! ${res==='correct'&&!ui.fresh?'':`+${C.EARN.quiz} sunbeams`}`:'Not quite. The highlighted answer is the one IFS uses.'}</p><button class="btn big" data-go="learn">Back to my cards</button>`:''}</div>`}
 return h+'</div>'}
/* ---------- shop ---------- */
function themeThumb(t){return`<svg viewBox="0 0 100 80" class="thumb" aria-hidden="true"><defs><linearGradient id="tt${t.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[2]}"/></linearGradient><linearGradient id="tm${t.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.moss[0]}"/><stop offset="1" stop-color="${t.moss[2]}"/></linearGradient></defs><rect width="100" height="80" rx="14" fill="url(#tt${t.id})"/><path d="M0 46C20 30 40 40 55 34S85 30 100 40V60H0Z" fill="${t.mid[0]}"/><path d="M0 54C30 46 60 52 100 48V80H0Z" fill="url(#tm${t.id})"/><rect x="6" y="18" width="9" height="40" fill="${t.trunk[1]}"/><rect x="85" y="18" width="9" height="40" fill="${t.trunk[1]}"/>${[[10,16,14,0],[22,8,10,1],[90,16,14,2],[78,8,10,1]].map(([x,y,r,k])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${t.leaf[k]}"/>`).join('')}<circle cx="50" cy="18" r="9" fill="#ffe27a"/>${t.fx==='snow'?[20,40,62,74,30,56].map((x,i)=>`<circle cx="${x}" cy="${10+i*9}" r="1.8" fill="#fff"/>`).join(''):t.fx==='petals'?[24,44,66,36,58].map((x,i)=>`<ellipse cx="${x}" cy="${14+i*10}" rx="2.6" ry="1.6" fill="#ff9fc8"/>`).join(''):t.fx?[26,46,70,38].map((x,i)=>`<circle cx="${x}" cy="${12+i*11}" r="1.6" fill="#fff6b0"/>`).join(''):''}</svg>`}
function vShop(){const bal=coins(),m=meta();
 const item=(id,name,cost,desc,thumb)=>{const own=m.owned.includes(id),can=bal>=cost,conf=ui.confirmBuy===id;return`<div class="shopcard${own?' owned':''}">${thumb}<b>${esc(name)}</b><span class="tiny">${esc(desc)}</span>${own?`<span class="ownedtag">${A.icon('star','mini')} Yours</span>`:`<button class="btn small ${can?'pink':'ghost'}" data-buy="${id}" ${can?'':'disabled'}>${conf?'Tap to confirm':can?`${A.icon('coin','mini')} ${cost}`:`Need ${cost-bal} more`}</button>`}</div>`};
 return`<h2>Shop</h2><div class="panel wallet">${A.icon('coin','big')}<div><b class="bal">${bal}</b><span class="small">sunbeams to spend</span><p class="tiny">Earned by noticing parts, visiting them, checking in with Self, reading cards and opening daily gifts.</p></div></div>
 <h3 class="sect">Garden themes</h3><div class="shopgrid">${C.THEMES.map(t=>{const own=t.cost===0||m.owned.includes('th-'+t.id),cur=(m.theme||'forest')===t.id,can=bal>=t.cost,conf=ui.confirmBuy==='th-'+t.id;return`<div class="shopcard${own?' owned':''}">${themeThumb(t)}<b>${esc(t.name)}</b><span class="tiny">${esc(t.desc)}</span>${cur?`<span class="ownedtag">${A.icon('star','mini')} In use</span>`:own?`<button class="btn small mint" data-tuse="${t.id}">Use it</button>`:`<button class="btn small ${can?'pink':'ghost'}" data-tbuy="${t.id}" ${can?'':'disabled'}>${conf?'Tap to confirm':can?`${A.icon('coin','mini')} ${t.cost}`:`Need ${t.cost-bal} more`}</button>`}</div>`}).join('')}</div>
 <h3 class="sect">For your garden</h3><div class="shopgrid">${C.DECOR.map(d=>item(d.id,d.name,d.cost,d.desc,decoThumb(d.id))).join('')}</div>
 <h3 class="sect">For your parts</h3><div class="shopgrid">${C.PREMIUM.map(d=>item(d.id,d.name,d.cost,d.slot==='head'?'Something to wear':'Something to hold',A.creature('bear','#ffb3c7',d.slot==='head'?d.id:'none','joy',{cls:'thumb',item:d.slot==='item'?d.id:'none',delay:0}))).join('')}</div>`}

/* ---------- juice: sounds, confetti, rewards, modals ---------- */
let AC=null;function sfx(kind){if(St.setting('sound')===false)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t0=AC.currentTime;
 const N={pop:[[880,.0,.08]],soft:[[520,0,.12]],coin:[[988,0,.07],[1319,.07,.14]],chime:[[660,0,.12],[880,.1,.12],[1320,.2,.25]],fanfare:[[523,0,.12],[659,.11,.12],[784,.22,.12],[1047,.33,.35]],buy:[[784,0,.08],[1047,.08,.08],[1568,.16,.22]],gift:[[392,0,.1],[523,.1,.1],[659,.2,.1],[784,.3,.1],[1047,.4,.4]]}[kind]||[[660,0,.1]];
 N.forEach(([f,st,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t0+st);g.gain.linearRampToValueAtTime(.09,t0+st+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+st+d);o.connect(g).connect(AC.destination);o.start(t0+st);o.stop(t0+st+d+.02)})}catch(e){}}
function confetti(n=60){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const box=document.createElement('div');box.className='confetti';const cols=['#ff4fa3','#2fd0e0','#ffe14d','#9b7bff','#3fe0a6','#ff9e6b'];
 for(let i=0;i<n;i++){const c=document.createElement('i');c.style.left=Math.random()*100+'%';c.style.background=cols[i%cols.length];c.style.animationDelay=(Math.random()*.3)+'s';c.style.animationDuration=(1.4+Math.random()*1.2)+'s';c.style.setProperty('--x',(Math.random()*160-80)+'px');c.style.setProperty('--r',(Math.random()*720-360)+'deg');if(i%3===0)c.style.borderRadius='50%';box.appendChild(c)}
 document.body.appendChild(box);setTimeout(()=>box.remove(),3200)}
function reward(rect,amount,lvB){if(!amount)return;const target=$('#coins')?.getBoundingClientRect();const x=rect?rect.left+rect.width/2:innerWidth/2,y=rect?rect.top+rect.height/2:innerHeight/2;
 const pop=document.createElement('div');pop.className='rpop';pop.innerHTML=`${A.icon('coin')}<b>+${amount}</b>`;pop.style.left=x+'px';pop.style.top=y+'px';document.body.appendChild(pop);setTimeout(()=>pop.remove(),1500);
 if(target)for(let i=0;i<Math.min(8,2+Math.floor(amount/8));i++){const c=document.createElement('span');c.className='flycoin';c.innerHTML=A.icon('coin');c.style.left=x+'px';c.style.top=y+'px';document.body.appendChild(c);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transitionDelay=(i*60)+'ms';c.style.transform=`translate(${target.left+target.width/2-x+(Math.random()*10-5)}px,${target.top+target.height/2-y}px) scale(.6)`;c.style.opacity='.2'}));setTimeout(()=>c.remove(),1300)}
 sfx('coin');setTimeout(()=>{hud();$('#coins')?.classList.add('bump');setTimeout(()=>$('#coins')?.classList.remove('bump'),500)},900);
 if(lvB&&selfLvNow()>lvB)setTimeout(()=>levelUp(selfLvNow()),1100)}
function modal(html){const m=$('#modal');m.innerHTML=`<div class="mcard panel" role="dialog" aria-modal="true">${html}</div>`;m.hidden=false;m.querySelector('button')?.focus()}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML=''}
function levelUp(l){sfx('fanfare');confetti(90);modal(`<svg viewBox="0 0 100 100" class="mart">${A.sun('joy',1)}</svg><h2>Self level ${l}!</h2><p>The sun in your garden just got a little brighter. Every visit, check-in and noticing counts.</p><button class="btn pink big" data-close="1">Yay!</button>`)}

const VIEWS={garden:vGarden,add:vAdd,build:vBuild,part:vPart,encounter:vEncounter,sos:vSos,journal:vJournal,book:vBook,story:vStory,polar:vPolar,recap:vRecap,export:vExport,learn:vLearn,lesson:vLesson,shop:vShop,log:vLog,map:vMap,self:vSelf,prep:vPrep,settings:vSettings,intro:vIntro};
let lastPhase='';function render(){hud();tabs();document.body.classList.toggle('gview',ui.view==='garden');const ph=ui.view==='encounter'?ui.enc?.phase:'';if(ph&&ph!==lastPhase)scrollTo({top:0});lastPhase=ph;$('#main').innerHTML=(VIEWS[ui.view]||vGarden)();const r=$('#prepRaw');if(r)r.textContent=prepText();if(ui.view==='garden')fitSwipe();if(ui.view==='encounter'&&ui.enc?.phase==='breathe')runBreath();if(ui.view==='sos'&&ui.sos?.step===0)runSosBreath();if(ui.view==='settings')remLinks();if(ui.view==='export')loadJsPDF().catch(()=>{});if(ui.view==='story'){const p=part(ui.partId),[n,T]=p?storyCount(p):[0,1],m=meta();if(p&&n===T&&!m.gifts?.['book-'+p.id]){const lvB=selfLvNow();saveMeta({gifts:{...m.gifts,['book-'+p.id]:50}}).then(()=>{confetti(120);sfx('gift');toast(`${p.name}'s storybook is complete!`);reward(null,50,lvB)})}}if(ui.view==='recap'||ui.view==='story'){const w=$('#wrapx');if(w)w.onscroll=()=>{const i=Math.round(w.scrollLeft/(w.firstElementChild.offsetWidth+12));document.querySelectorAll('.wkdots i').forEach((d,k)=>d.classList.toggle('on',k===i))}}}
function softRender(){const a=document.activeElement;if(a&&$('#main').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){dirty=true;hud();return}if(ui.view==='encounter'&&ui.enc?.phase==='breathe'){hud();return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(dirty&&!(a&&$('#main').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))){dirty=false;render()}},60));
let brT=[];function runBreath(){brT.forEach(clearTimeout);brT=[];const seq=['Breathe in…','Breathe out…','Breathe in…','Breathe out…'];seq.forEach((t,i)=>brT.push(setTimeout(()=>{const el=$('#brText');if(el)el.textContent=t},i*4000)));brT.push(setTimeout(()=>{const d=$('#brDone'),t=$('#brText');if(d)d.hidden=false;if(t)t.textContent='Gently ask it to give you some room.'},16000))}

/* ---------- Claude ---------- */
const VOICE='You are a warm, grounded companion helping a psychologist explore her own parts using Internal Family Systems. Speak to her as "you". Warm, direct, conversational, non-preachy. Never use em dashes. Do not diagnose. Every part has a positive intent. Do not push her toward exile work on her own; suggest bringing tender material to her therapist. Keep it short.';
const pText=p=>[['Name',p.name],['Type',G.TYPE_LABEL[typeOf(p)]],['Trust level',G.levelInfo(p).name],['Current mood',G.MOOD[G.expression(p)]],...fieldsFor(p).map(f=>[f[1],p[f[0]]])].filter(x=>x[1]).map(x=>x[0]+': '+x[1]).join('\n');
const sText=s=>`${String(s.at).replace('T',' ')} | ${label(part(s.partId))} | leading: ${s.lead||'?'} | activation ${s.intensity||'?'}/5 | ${s.situation||''} | ${s.noticed||''}`;
const mText=m=>`${String(m.at).replace('T',' ')} | visited ${label(part(m.partId))} | felt ${(m.feel||[]).join(', ')} | offered ${(m.actions||[]).join(', ')} | activation ${m.startAct}->${m.endAct}${m.unblended?' | unblended first':''} | ${Object.entries(m.answers||{}).map(([q,a])=>q+' '+a).join(' / ')}`;
function promptFor(k){
 if(k==='part'){const p=part(ui.partId);return`Here is one of her parts:\n${pText(p)}\n\nRecent entries:\n${St.all('sightings').filter(s=>s.partId===p.id).slice(-6).map(sText).join('\n')}\n${St.all('moments').filter(m=>m.partId===p.id).slice(-4).map(mText).join('\n')}\n\nOffer 4 short, gentle, curious questions she could ask this part from Self. ${p.type==='Exile'?'This is an exile: keep them very gentle and about connection, and add one line that deeper work is best with her therapist.':''} Number them, with one short intro line.`}
 if(k==='visit'){const e=ui.enc,p=part(e.partId);return`She just visited this part:\n${pText(p)}\n\nThe visit: felt ${e.feel.join(', ')}; ${e.unblended?'had to ask a blended part to step back first; ':''}offered ${e.used.map(x=>G.ACTIONS[x].name).join(', ')}; activation went from ${e.startAct} to ${G.activation(p)}. What it said: ${Object.entries(e.answers).map(([q,a])=>q+' '+a).join(' / ')||'nothing written'}\n\nReflect back in 3 or 4 sentences what seems meaningful about this visit, and offer one thing she might be curious about next time.`}
 if(k==='patterns'){const all=[...St.all('sightings').map(sText),...St.all('moments').map(mText)].sort().reverse().slice(0,40);return`Her parts: ${parts().map(p=>`${p.name} (${G.TYPE_LABEL[typeOf(p)]})`).join(', ')}\n\nRecent entries, newest first:\n${all.join('\n')}\n\nReflect back 3 or 4 short patterns (times, situations, parts that travel together, when Self was leading). Then one curious question to sit with. Only describe what the entries show.`}
 if(k==='recap'){const[f,t]=weekRange(ui.woff||0);return`Here is her week of parts work:\n\n${recapText(weekStats(f,t))}\n\nReflect back in 4 to 6 warm, short sentences: what stands out about this week, one thing to appreciate about how she showed up, and one gentle curiosity to carry into next week. Plain text, no lists.`}
 if(k==='prep')return`She has therapy soon. Her notes:\n\n${prepText()}\n\nDraft a short summary (under 150 words) in first person as her own notes: which parts were most active and when, how Self showed up, and 2 or 3 threads worth bringing up. Plain text.`}
async function askClaude(k,btn){const out=$('#askOut');if(!out)return;const prompt=VOICE+'\n\n'+promptFor(k);out.hidden=false;
 if(!St.canAsk()){let copied=false;try{await navigator.clipboard.writeText(prompt);copied=true}catch(e){}
  const enc=encodeURIComponent(prompt),url='https://claude.ai/new'+(enc.length<7000?'?q='+enc:'');
  out.classList.add('handoff');out.innerHTML=`<div class="hand"><svg viewBox="0 0 100 100" class="hmark" aria-hidden="true">${A.logo()}</svg><div><b>Your reflection is ready</b><p class="small">${copied?'It\'s copied, too.':''} Tap below to open Claude. If the message isn't already filled in, press and hold the message box and tap Paste, then send.</p></div></div><a class="btn pink big" href="${esc(url)}" target="_blank" rel="noopener" id="openClaude">Open in Claude ›</a><button class="btn ghost small" id="copyPrompt" style="margin-top:10px">Copy it again</button><details><summary class="tiny">See what Claude will get</summary><pre class="claude"></pre></details>`;
  out.querySelector('pre').textContent=prompt;out.dataset.prompt=prompt;sfx('chime');return}
 btn.disabled=true;out.textContent='Thinking…';
 try{const t=await St.ask(prompt,t=>{out.textContent=t});out.textContent=t??'Asking Claude isn\'t available right now.'}catch(e){out.textContent=e?.code==='rate_limited'?'Claude needs a short breather. Try again in a minute.':e?.code==='not_granted'?'Asking Claude wasn\'t allowed.':'Something went wrong asking Claude.'}
 btn.disabled=false}

/* ---------- garden transfer code ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function gardenCode(){const raw=new TextEncoder().encode(St.exportJSON());
 if(window.CompressionStream){try{const z=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());return'PARTSGARDEN.z.'+b64(z)}catch(e){}}
 return'PARTSGARDEN.j.'+b64(raw)}
async function readGardenCode(code){code=code.replace(/\s+/g,'');
 if(code.startsWith('{'))return code;
 const m=code.match(/^PARTSGARDEN\.([zj])\.(.+)$/);if(!m)throw new Error('That doesn\'t look like a garden code. Copy it again from Settings.');
 let bytes;try{bytes=unb64(m[2])}catch(e){throw new Error('The code looks cut off. Copy it again.')}
 if(m[1]==='z'){if(!window.DecompressionStream)throw new Error('This browser is too old to open that code. Try a backup file instead.');bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
 return new TextDecoder().decode(bytes)}

/* ---------- events ---------- */
const TYPE_LOOK={Manager:{cr:['gnome','owl','hedgehog','mushroom','bear'],col:['#a98bff','#c9b8ff','#8a5ad8','#8fa8ff','#5ec8ff','#2fc6c6']},Firefighter:{cr:['dragon','firefly','bee','kitty','wisp'],col:['#ff6b5a','#ff9e6b','#ffc75f','#ffd34d','#ff6f9c']},Exile:{cr:['bunny','fairy','mochi','ghost','cloud','snail'],col:['#ffb3c7','#ff8fc0','#c9b8ff','#f1efff','#5ec8ff','#3fd8a6']},Unsure:{cr:['wisp','mochi','cloud'],col:['#3fd8a6','#b8f06a','#5ec8ff']}};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function newDraft(name,type){const L=TYPE_LOOK[type]||TYPE_LOOK.Unsure;go('build',{draft:{name,type,creature:rnd(L.cr),color:rnd(L.col),acc:'none',item:DEF_ITEM[type]||'none'}})}
const pick=a=>a[Math.floor(Math.random()*a.length)][0];
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied');return true}catch(e){toast('Couldn\'t copy. Select the text instead.');return false}}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('button,[data-note],[data-visitor],[data-go],[data-part],[data-bm],label[for=imp],#giftTap');if(!b)return;const d=b.dataset,e=ui.enc;
 if(d.go){if(!$('#modal').hidden)closeModal();go(d.go,d.go==='log'?{forPart:''}:d.go==='recap'||d.go==='book'?{from:d.from||ui.view}:d.go==='export'?{from2:d.from,to2:d.to}:{});if(d.go==='sos')sfx('soft');return}

 if(d.gp!==undefined){const sw=$('#swipe'),k=+d.gp;ui.gp=k;document.querySelectorAll('.pills [data-gp]').forEach(x=>x.setAttribute('aria-selected',+x.dataset.gp===k));sw?.scrollTo({left:k*sw.clientWidth,behavior:'smooth'});return}
 if(d.bm){const k=d.bm,tgt=ui.view==='sos'?ui.sos:ui.sd;if(!tgt)return;const L=tgt.body=tgt.body||[];if(k==='whole'){tgt.body=L.includes('whole')?[]:['whole']}else{const w=L.indexOf('whole');if(w>=0)L.splice(w,1);const i=L.indexOf(k);i<0?L.push(k):L.splice(i,1)}sfx('pop');render();return}
 if(d.sosp!==undefined){ui.sos.partId=d.sosp;render();return}
 if(d.sosi){ui.sos.int=+d.sosi;render();return}
 if(d.sos){if(d.sos==='next'){sosT.forEach(clearTimeout);ui.sos.step++;render();scrollTo({top:0});return}if(d.sos==='soft'||d.sos==='notyet'){await finishSos(d.sos==='soft');return}}
 if(d.woff!==undefined){ui.woff=+d.woff;render();return}
 if(d.exr){const o=exOpts();o.from=ldate(new Date(Date.now()-(+d.exr-1)*864e5));o.to=ldate();exFile=null;render();return}
 if(b.id==='exPdf'){await doExport(b);return}
 if(b.id==='exShare'&&exFile){try{await navigator.share({files:[exFile],title:'Parts summary'})}catch(e){}return}
 if(b.id==='exCopy'){copy(exportText(exOpts()));return}
 if(b.id==='copyRecap'){const[f,t]=weekRange(ui.woff||0);copy(recapText(weekStats(f,t)));return}
 if(d.night){St.setting('nightMode',d.night);sfx('pop');render();return}
 if(d.tuse){await saveMeta({theme:d.tuse});sfx('chime');toast(`${C.THEMES.find(t=>t.id===d.tuse).name} is on. Go see your garden!`);render();return}
 if(d.tbuy){const id='th-'+d.tbuy,t=C.THEMES.find(x=>x.id===d.tbuy),m=meta();if(ui.confirmBuy!==id){ui.confirmBuy=id;render();return}if(!t||coins()<t.cost)return;ui.confirmBuy=null;await saveMeta({spent:(+m.spent||0)+t.cost,owned:[...m.owned,id],theme:t.id});sfx('buy');confetti(80);toast(`${t.name} unlocked! Your garden has changed.`);render();return}
 if(d.polar){const p=part(ui.partId),q=part(d.polar);if(!p||!q)return;const on=!(p.polar||[]).includes(q.id);const tog=(x,id)=>{const s2=new Set(x.polar||[]);on?s2.add(id):s2.delete(id);return[...s2]};await savePart(p,{polar:tog(p,q.id)});await savePart(q,{polar:tog(q,p.id)});sfx('pop');render();return}
 if(d.polvisit){ui={view:'polar',pol:{a:ui.partId,b:d.polvisit,step:0}};sfx('soft');render();scrollTo({top:0});return}
 if(d.polfeel){ui.pol.feel=d.polfeel;render();return}
 if(d.pol==='next'){const t=$('#polAns');if(t)ui.pol[t.dataset.polk]=t.value.trim();ui.pol.step++;render();scrollTo({top:0});return}
 if(d.polend!==undefined){await finishPolar(d.polend==='1');return}
 if(d.note){await openNote();return}
 if(d.notevisit){const n=noteToday();closeModal();ui.noteFor=n.partId;startTend(n.partId);return}
 if(d.notelater){const n=noteToday(),p=part(n.partId);closeModal();toast(`${p.name}: That's okay. I'll be here.`);render();return}
 if(d.visitor){await openVisitor();return}
 if(b.id==='visitAdd'){const v=visitorToday(),R=C.RARITY[v.rar],m=meta(),t=ldate(),lvB=selfLvNow(),bk={...(m.visitors||{})},e=bk[v.id]||{first:t,days:[]};if(e.days.includes(t)){closeModal();return}bk[v.id]={...e,days:[...e.days,t]};await saveMeta({visitors:bk,gifts:{...m.gifts,['v-'+t]:R.pay}});closeModal();sfx(v.rar==='legendary'||v.rar==='rare'?'gift':'chime');confetti(v.rar==='legendary'?160:v.rar==='rare'?100:50);render();reward(null,R.pay,lvB);if(e.days.length===0)toast(`${v.name} added to your Visitor Book!`);return}
 if(b.id==='wbWake'){const m=meta(),t=ldate(),lvB=selfLvNow(),amt=ui.wbAmt||40;ui.napping=false;await saveMeta({gifts:{...m.gifts,['wb-'+t]:amt}});closeModal();sfx('gift');confetti(90);render();reward(null,amt,lvB);return}
 if(d.story){go('story',{partId:d.story});return}
 if(d.storyfill){const id=ui.partId;go('part',{partId:id,openProfile:true});setTimeout(()=>{const k=d.storyfill==='says'||d.storyfill==='age'||d.storyfill==='gift'||d.storyfill==='job'||d.storyfill==='fears'||d.storyfill==='wants'||d.storyfill==='burden'?d.storyfill:'';const el=k&&document.getElementById('f-'+k);if(el){el.scrollIntoView({block:'center'});el.focus()}},150);return}
 if(d.close){closeModal();return}
 if(b.id==='quickTend'){const ps=parts().filter(p=>!p.free);const top=ps.sort((x,y)=>G.activation(y)-G.activation(x))[0];const pk=top&&G.activation(top)>0?top:rnd(ps.length?ps:parts());if(pk)startTend(pk.id);return}
 if(d.lesson){go('lesson',{lid:d.lesson,page:'read'});return}
 if(b.id==='lessonRead'){const m=meta(),r=b.getBoundingClientRect(),lvB=selfLvNow();if(!m.lessons[ui.lid]){m.lessons[ui.lid]='read';await saveMeta({lessons:m.lessons});reward(r,C.EARN.lesson,lvB)}ui.page='quiz';ui.ans=null;render();return}
 if(d.ans!==undefined){const l=C.LESSONS.find(x=>x.id===ui.lid),k=+d.ans,m=meta(),r=b.getBoundingClientRect(),lvB=selfLvNow();ui.ans=k;ui.fresh=false;
  if(k===l.quiz.c){if(m.lessons[l.id]!=='correct'){m.lessons[l.id]='correct';ui.fresh=true;await saveMeta({lessons:m.lessons});reward(r,C.EARN.quiz,lvB)}sfx('chime');confetti(40)}else{if(!m.lessons[l.id]){m.lessons[l.id]='tried';await saveMeta({lessons:m.lessons})}sfx('soft')}render();return}
 if(d.buy){if(ui.confirmBuy!==d.buy){ui.confirmBuy=d.buy;render();return}const it=[...C.DECOR,...C.PREMIUM].find(x=>x.id===d.buy),m=meta();if(!it||coins()<it.cost)return;ui.confirmBuy=null;
  await saveMeta({spent:(+m.spent||0)+it.cost,owned:[...m.owned,it.id]});sfx('buy');confetti(60);toast(C.DECOR.some(x=>x.id===it.id)?`${it.name} added to your garden!`:`${it.name} unlocked in the sprite builder!`);render();return}
 if(b.id==='giftOpen'){sfx('pop');modal(`<div class="giftbox" id="giftTap" role="button" tabindex="0" aria-label="Tap to open">${A.icon('gift','gbig')}</div><h2>Today's gift</h2><p>Tap the box to open it.</p><button class="btn pink big" id="giftGo">Open it!</button>`);return}
 if(b.id==='giftGo'||b.id==='giftTap'){const t=ldate(),m=meta();if(m.gifts[t]){closeModal();return}const amt=C.giftRoll(),lvB=selfLvNow();ui.giftAmt=amt;ui.lvAtGift=lvB;m.gifts[t]=amt;await saveMeta({gifts:m.gifts});sfx('gift');confetti(100);
  modal(`<svg viewBox="0 0 24 24" class="mart">${A.icon('coin').replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg><h2>+${amt} sunbeams!</h2><p>${amt>=100?'Jackpot! A rare golden gift.':amt>=50?'A big one today.':'Nice. Come back tomorrow for another.'}</p><button class="btn pink big" id="giftDone">Collect</button>`);return}
 if(b.id==='giftDone'){closeModal();render();reward(null,ui.giftAmt||0,ui.lvAtGift||0);return}
 if(d.tend){startTend(d.tend);return}
 if(d.tendnext){const a=parts().sort((x,y)=>G.activation(y)-G.activation(x))[0];a?startTend(a.id):go('add');return}
 if(d.part!==undefined&&!d.guard&&!d.pg){go('part',{partId:d.part});return}
 if(d.ask){askClaude(d.ask,b);return}
 if(b.id==='copyPrompt'){copy($('#askOut').dataset.prompt);return}
 if(b.id==='openClaude'){return}
 /* plant */
 if(d.tab){ui.tab=d.tab;ui.own=$('#ownname')?.value||'';render();return}
 if(d.pick){newDraft(d.pick,d.ptype);return}
 if(b.id==='ownGo'){const n=$('#ownname').value.trim();if(!n){$('#ownname').focus();return}newDraft(n,'Unsure');return}
 if(b.id==='pvb'){ui.pv=(ui.pv||0)+1;render();return}
 if(d.bc){ui.draft.creature=d.bc;render();return}
 if(d.bcol){ui.draft.color=d.bcol;render();return}
 if(d.ba){ui.draft.acc=d.ba;render();return}
 if(d.bi){ui.draft.item=d.bi;render();return}
 if(b.id==='surprise'){const okH=HEADS.filter(x=>!PREM.has(x[0])||owns(x[0])),okI=ITEMS.filter(x=>!PREM.has(x[0])||owns(x[0]));Object.assign(ui.draft,{creature:pick(CREATURES),color:pick(COLORS),acc:Math.random()<.7?pick(okH):'none',item:Math.random()<.8?pick(okI):'none'});sfx('pop');ui.pv=0;render();return}
 if(b.id==='plant'){const dr=ui.draft;dr.name=($('#bname').value||'').trim()||'New part';dr.type=$('#btype').value;const old=dr.id&&part(dr.id);
  const p=old?Object.assign({},old,{name:dr.name,type:dr.type,creature:dr.creature,color:dr.color,acc:dr.acc,item:dr.item||'none',updated:isoNow()}):{id:uid(),name:dr.name,type:dr.type,creature:dr.creature,color:dr.color,acc:dr.acc,item:dr.item||'none',trust:0,activation:0,guards:[],created:ldt()};
  await St.put('parts',p);toast(old?'Saved':`${p.name} is planted`);buzz(30);if(!old){sfx('chime');confetti(40)}go('part',{partId:p.id});return}
 if(d.edit){const p=part(d.edit);let acc=p.acc||'none',item=p.item||'none';if(ITEM_KEYS.has(acc)&&item==='none'){item=acc;acc='none'}go('build',{draft:{id:p.id,name:p.name,type:p.type,creature:p.creature,color:p.color,acc,item}});return}
 if(d.guard){const p=part(ui.partId),gs=new Set(p.guards||[]);gs.has(d.guard)?gs.delete(d.guard):gs.add(d.guard);await savePart(p,{guards:[...gs]});render();return}
 if(d.logfor){ui.sd=null;go('log',{forPart:d.logfor});return}
 if(b.id==='delPart'){if(ui.confirm!=='part'){ui.confirm='part';render();return}const id=ui.partId;for(const x of parts())if((x.guards||[]).includes(id))await savePart(x,{guards:x.guards.filter(g=>g!==id)});await St.del('parts',id);toast('Removed');go('garden');return}
 if(d.delsight){if(ui.confirm!==d.delsight){ui.confirm=d.delsight;render();return}ui.confirm=null;await St.del('sightings',d.delsight);render();return}
 /* journal + log */
 if(d.filter!==undefined){ui.filter=d.filter;render();return}
 if(d.sp!==undefined){ui.sd.partId=d.sp;render();return}
 if(d.lead){ui.sd.lead=ui.sd.lead===d.lead?'':d.lead;render();return}
 if(d.int){ui.sd.intensity=+d.int;render();return}
 if(b.id==='saveSight'){const s=Object.assign({id:uid(),created:isoNow()},ui.sd);if(!s.situation&&!s.noticed&&!s.partId){toast('Pick a part or add a note');return}const r=b.getBoundingClientRect(),lvB=selfLvNow();await St.put('sightings',s);setTimeout(()=>reward(r,C.EARN.sighting,lvB),50);
  const p=part(s.partId);if(p&&s.intensity)await savePart(p,{activation:Math.max(G.activation(p),+s.intensity),activatedAt:isoNow()});
  toast('Logged');ui.sd=null;if(p&&s.intensity>=2&&!St.readOnly){go('part',{partId:p.id});toast(`${p.name} could use a visit`)}else go('journal');return}
 /* self */
 if(d.c){const v=+d.v;ui.sc.scores[d.c]=ui.sc.scores[d.c]===v?v-1:v;render();return}
 if(b.id==='saveSelf'){if(!Object.keys(ui.sc.scores).length){toast('Tap a few numbers first');return}const r=b.getBoundingClientRect(),lvB=selfLvNow();await St.put('selfchecks',{id:uid(),date:ldt(),scores:ui.sc.scores,note:ui.sc.note});setTimeout(()=>reward(r,C.EARN.selfcheck,lvB),50);ui.sc=null;toast('Check-in saved. The sun shines a little brighter.');render();return}
 /* prep */
 if(b.id==='addq'){const t=$('#newq').value.trim();if(!t)return;await St.put('questions',{id:uid(),text:t,done:false,created:isoNow()});render();$('#newq')?.focus();return}
 if(b.id==='copyPrep'){copy(prepText());return}
 /* settings */
 if(b.id==='copyGarden'){const code=await gardenCode();const out=$('#gardenOut');let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){}
  out.value=code;out.hidden=false;if(!ok){out.focus();out.select()}sfx('chime');toast(ok?'Copied! Now open the other app and paste it in Settings.':'Select all the text in the box and copy it.');return}
 if(b.id==='pasteGarden'){const raw=($('#gardenIn').value||'').trim();if(!raw){$('#gardenIn').focus();toast('Paste your garden code first');return}
  try{const json=await readGardenCode(raw);const n=await St.importJSON(json);sfx('fanfare');confetti(80);toast(`Welcome home! Brought in ${n} items.`);go('garden',{gp:0})}catch(e){toast(e.message||'That code didn\'t work. Try copying it again.')}return}
 if(b.id==='exp'){const txt=St.exportJSON(),name=`parts-garden-backup-${ldate()}.json`;
  if(St.mode==='device'){try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast('Backup saved');return}catch(e){}}
  const ta=$('#expText');ta.hidden=false;ta.value=txt;await copy(txt);toast('Backup copied. Paste it into a note or file.');return}
 if(b.id==='replayIntro'){go('intro',{step:0});return}
 if(b.id==='introNext'){if((ui.step||0)<2){ui.step=(ui.step||0)+1;render()}else{St.setting('seenIntro',1);go(parts().length?'garden':'add')}return}
 /* encounter */
 if(!e)return;
 if(b.id==='encExit'||b.id==='encExit2'){if(e.phase!=='end'&&e.used.length){await finishVisit();return}brT.forEach(clearTimeout);go('part',{partId:e.partId});return}
 if(d.feel){const i=e.feel.indexOf(d.feel);i<0?e.feel.push(d.feel):e.feel.splice(i,1);render();return}
 if(b.id==='feelGo'){if(e.feel.some(w=>!G.isSelfLike(w))){e.phase='blended'}else{e.phase='tend';e.reply=e.bubble}render();return}
 if(b.id==='breathe'){e.phase='breathe';render();return}
 if(b.id==='brYes'){e.unblended=true;e.feel=e.feel.filter(G.isSelfLike);e.phase='check';e.reply='Okay… you seem a little more here now.';toast('Nice unblending');render();return}
 if(b.id==='brNo'){e.phase='blended';e.reply='';render();return}
 if(b.id==='meetOther'){go('add',{own:''});toast('Name the part that showed up');return}
 if(d.act){const k=d.act;if(k==='curious'){e.q=G.question(part(e.partId),e.asked);e.qa='';e.phase='question'}else if(k==='protects'){e.pg=[...(part(e.partId).guards||[])];e.phase='protects'}else if(k==='witness'){e.phase='witness'}else if(k==='unburden'){e.phase='unburden'}else if(k==='role'){e.phase='role'}else{applyAction(k);return}render();return}
 if(b.id==='qDone'||b.id==='qSkip'){const ans=b.id==='qDone'?($('#qa').value||'').trim():'';e.asked.push(e.q[1]);const f={};if(ans){e.answers[e.q[1]]=ans;if(e.q[2]){const p=part(e.partId),cur=p[e.q[2]];f[e.q[2]]=cur?cur+'\n'+ans:ans}}await applyAction('curious',{fields:f});return}
 if(d.pg){const i=(e.pg||[]).indexOf(d.pg);i<0?e.pg.push(d.pg):e.pg.splice(i,1);render();return}
 if(b.id==='pgDone'){const nm=($('#newEx').value||'').trim();if(nm){const ex={id:uid(),name:nm,type:'Exile',creature:'fairy',color:'#ff8fc0',acc:'none',trust:0,activation:0,guards:[],created:ldt()};await St.put('parts',ex);e.pg.push(ex.id);toast(`${nm} planted in the greenhouse`)}e.answers['Who do you protect?']=e.pg.map(id=>label(part(id))).join(', ')||'(not ready to say)';await applyAction('protects',{fields:{guards:[...new Set(e.pg)]}});return}
 if(b.id==='pgSkip'){e.phase='tend';e.reply='Not yet. I need to know you more first.';e.used.push('protects');render();return}
 if(b.id==='witDone'){const w=($('#wit').value||'').trim();if(w)e.answers['What it showed me']=w;await applyAction('witness');return}
 if(b.id==='witSkip'){e.phase='tend';render();return}
 if(d.el){e.el=d.el;e.ubWhat=$('#ubWhat')?.value||'';render();return}
 if(b.id==='ubGo'){const what=($('#ubWhat').value||'').trim();e.answers['Released to '+e.el]=what||'its burden';await applyAction('unburden',{fields:{free:true,freedAt:isoNow(),releasedTo:e.el}});toast('It\'s free');return}
 if(b.id==='ubSkip'){e.phase='tend';render();return}
 if(b.id==='roleDone'){const r=($('#roleT').value||'').trim();const p=part(e.partId);const freeAll=(p.guards||[]).length&&(p.guards||[]).every(g=>part(g)?.free);await applyAction('role',{fields:Object.assign({newRole:r},freeAll&&r?{free:true}:{})});return}
 if(b.id==='roleSkip'){e.phase='tend';render();return}
 if(b.id==='finish'){await finishVisit();return}
 if(b.id==='endDone'){go('garden');return}
});
document.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('g[role=button],g[data-bm]')){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
 if(ev.key==='Enter'&&ev.target.id==='newq'){ev.preventDefault();$('#addq')?.click()}if(ev.key==='Enter'&&ev.target.id==='ownname'){ev.preventDefault();$('#ownGo')?.click()}});
document.addEventListener('input',ev=>{const t=ev.target,d=t.dataset;
 if(d.sd&&ui.sd)ui.sd[d.sd]=t.value;if(d.scn&&ui.sc)ui.sc.note=t.value;if(t.id==='ownname')ui.own=t.value;if(t.id==='bname'&&ui.draft)ui.draft.name=t.value;
 if(ui.enc){if(t.id==='qa')ui.enc.qa=t.value;if(t.id==='wit')ui.enc.wit=t.value;if(t.id==='ubWhat')ui.enc.ubWhat=t.value}});
document.addEventListener('change',async ev=>{const t=ev.target,d=t.dataset;
 if(t.id==='remTime'){St.setting('remTime',t.value||'20:00');remLinks();toast('Reminder time saved');return}
 if(ui.view==='export'){const o=exOpts();if(d.exs){o.secs[d.exs]=t.checked;render();return}if(t.id==='exDet'){o.details=t.checked;render();return}if(t.id==='exFrom'||t.id==='exTo'){if(t.value)o[t.id==='exFrom'?'from':'to']=t.value;render();return}if(t.id==='exName'){o.name=t.value.trim();St.setting('exName',o.name);render();return}}
 if(d.field){const p=part(ui.partId);if(p&&(p[d.field]||'')!==t.value){ui.openProfile=true;await savePart(p,{[d.field]:t.value});toast('Saved')}}
 if(t.id==='btype'&&ui.draft){const dr=ui.draft;if(dr.creature===DEF_CREATURE[dr.type])dr.creature=DEF_CREATURE[t.value];dr.type=t.value;render()}
 if(t.id==='since'){ui.since=t.value;render()}
 if(t.id==='soundTog'){St.setting('sound',t.checked);sfx('chime')}
 if(t.id==='ubOk'&&ui.enc){ui.enc.ubOk=t.checked;ui.enc.ubWhat=$('#ubWhat')?.value||'';render()}
 if(d.q){const q=St.get('questions',d.q);if(q){await St.put('questions',Object.assign({},q,{done:t.checked}));render()}}
 if(t.id==='imp'&&t.files?.[0]){try{const n=await St.importJSON(await t.files[0].text());toast(`Imported ${n} items`);go('garden')}catch(e){toast(e.message||'Couldn\'t read that file')}}});
document.addEventListener('toggle',ev=>{if(ev.target.id==='prof')ui.openProfile=ev.target.open},true);
$('#fab').addEventListener('click',()=>{ui.sd=null;go('log',{forPart:ui.view==='part'?ui.partId:''})});

/* ---------- parallax ---------- */
let parT=0;addEventListener('scroll',()=>{if(parT)return;parT=requestAnimationFrame(()=>{parT=0;const sc=document.querySelector('.stagewrap .scene');if(!sc)return;const y=Math.min(scrollY,500);sc.style.setProperty('--p1',(y*.22).toFixed(1));sc.style.setProperty('--p2',(y*.1).toFixed(1))})},{passive:true});
/* ---------- boot ---------- */
St.on(softRender);St.on(()=>setTimeout(maybeWelcome,500));setTimeout(()=>{wbForce=true;maybeWelcome()},3000);
function start(saved){if(saved&&saved.view)ui=saved;else if(!St.setting('seenIntro'))ui={view:'intro',step:0};render();H?.snapshot?.(()=>ui);St.init()}
H?.ready?H.ready(start):start(H?.data??{});
if('serviceWorker'in navigator&&!window.claude&&location.protocol==='https:'){const hadSW=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW&&!reloaded&&ui.view!=='encounter'&&ui.view!=='log'){reloaded=true;location.reload()}})}
}
