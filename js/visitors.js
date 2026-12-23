/* The Parts Garden: daily visitors.
   These whimsical characters only ever visit; none of them can be chosen as a part.
   Drawn at 100x100 in the same vinyl-toy style as the part creatures. */
(function(){
const A=window.PGArt,{g,lg,hl,glowG,shadowG,face,shade,INK}=A;
const oc=c=>shade(c,-.5);
const st=(c,w=2.2)=>`stroke="${oc(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const gloss=(cx,cy,rx,ry,rot=-20)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${hl()}"/>`;
const F=(ey,ex,cx=50,sp=8)=>`<g class="facewrap">${face(ey,ex,cx,sp)}</g>`;
const star=(x,y,r,c='#ffd34d')=>{let p='';for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p+=`${i?'L':'M'}${(x+rr*Math.cos(a)).toFixed(1)} ${(y+rr*Math.sin(a)).toFixed(1)}`}return`<path d="${p}Z" fill="${g(c)}" ${st(c,1.2)}/>`};

const ART={
 /* a little turtle whose shell is a teacup */
 teacup:ex=>`<g class="vsteam"><path d="M40 20q-5-6 0-11M50 18q-5-6 0-11M60 20q-5-6 0-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/></g>
  <ellipse cx="50" cy="88" rx="36" ry="7.5" fill="${g('#ffffff')}" ${st('#e7dcf2')}/>
  <ellipse cx="22" cy="81" rx="8" ry="5" fill="${g('#8fe3a8')}" ${st('#8fe3a8')}/><ellipse cx="78" cy="81" rx="8" ry="5" fill="${g('#8fe3a8')}" ${st('#8fe3a8')}/>
  <circle cx="50" cy="40" r="16" fill="${g('#8fe3a8')}" ${st('#8fe3a8')}/>${gloss(44,33,6,4)}
  <path d="M78 58q16-2 14 10t-16 8" fill="none" stroke="${oc('#ffb3d1')}" stroke-width="7.5" stroke-linecap="round"/><path d="M78 58q16-2 14 10t-16 8" fill="none" stroke="#ffc6dd" stroke-width="4" stroke-linecap="round"/>
  <path d="M20 52h60q0 32-30 34q-30-2-30-34z" fill="${g('#ffb3d1')}" ${st('#ffb3d1')}/>
  <ellipse cx="50" cy="52" rx="30" ry="5.5" fill="#ffe3ef" ${st('#ffb3d1',2)}/>
  ${[[33,64],[50,70],[67,64],[41,78],[59,78]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="#fff" opacity=".9"/>`).join('')}${gloss(30,62,5,9,10)}
  ${F(40,ex,50,7)}`,
 /* a floating dandelion clock with a face */
 dandelion:ex=>`<path d="M50 70Q48 82 52 94" fill="none" stroke="#4fbf7f" stroke-width="3.4" stroke-linecap="round"/><path d="M51 84q-12-2-16-10q10 0 16 10zM51 88q12-3 15-11q-10 1-15 11z" fill="${g('#7fe0a6')}" ${st('#7fe0a6',1.6)}/>
  <g class="vspin">${Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,x1=50+24*Math.cos(a),y1=44+24*Math.sin(a),x2=50+33*Math.cos(a),y2=44+33*Math.sin(a);return`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#e8dcc0" stroke-width="1.4"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.4" fill="#fff" stroke="#efe4cc" stroke-width="1"/>`}).join('')}</g>
  <circle cx="50" cy="44" r="25" fill="${g('#fff7e0')}" ${st('#f2e3bd')}/>${gloss(42,35,8,5)}
  <g class="vfloat2"><path d="M84 18l6-6" stroke="#e8dcc0" stroke-width="1.2"/><circle cx="91" cy="11" r="2.6" fill="#fff" stroke="#efe4cc"/><path d="M14 30l-6-4" stroke="#e8dcc0" stroke-width="1.2"/><circle cx="7" cy="25" r="2.4" fill="#fff" stroke="#efe4cc"/></g>
  ${F(45,ex,50,7.5)}`,
 /* a mouse napping in a silver thimble */
 thimble:ex=>`<path d="M74 84q16 4 14-10" fill="none" stroke="#ffb3c7" stroke-width="3" stroke-linecap="round"/>
  <circle cx="32" cy="30" r="11" fill="${g('#e6ddf3')}" ${st('#cfc3e3')}/><circle cx="32" cy="30" r="6" fill="#ffc6d9"/><circle cx="68" cy="30" r="11" fill="${g('#e6ddf3')}" ${st('#cfc3e3')}/><circle cx="68" cy="30" r="6" fill="#ffc6d9"/>
  <ellipse cx="50" cy="47" rx="19" ry="17" fill="${g('#ece5f6')}" ${st('#cfc3e3')}/>${gloss(43,39,6,4)}
  <path d="M30 52h-9M30 55l-8 3M70 52h9M70 55l8 3" stroke="#b8a9d0" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="50" cy="53" rx="2.6" ry="2" fill="#ff8fb3"/>
  <path d="M27 60h46l4 32H23z" fill="${lg('#c9d6ea')}" ${st('#b9c6dc')}/>
  <rect x="25" y="57" width="50" height="7" rx="3.5" fill="${g('#e3ebf7')}" ${st('#b9c6dc',1.8)}/>
  ${Array.from({length:12},(_,i)=>`<circle cx="${32+(i%4)*12+(Math.floor(i/4)%2)*6}" cy="${70+Math.floor(i/4)*7}" r="1.6" fill="#a7b6cf"/>`).join('')}${gloss(32,74,3,8,0)}
  <ellipse cx="40" cy="60" rx="5" ry="3.6" fill="${g('#ece5f6')}" ${st('#cfc3e3',1.6)}/><ellipse cx="60" cy="60" rx="5" ry="3.6" fill="${g('#ece5f6')}" ${st('#cfc3e3',1.6)}/>
  ${F(46,ex,50,7)}`,
 /* a tiny acorn with twig arms, holding a leaf */
 acorn:ex=>`<path d="M40 84l-4 10M60 84l4 10" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/>
  <path d="M30 62l-12-8M70 62l10-12" stroke="#8a5a3c" stroke-width="2.6" stroke-linecap="round"/><g class="vsway"><path d="M80 50q12-10 8-22q-12 4-8 22z" fill="${g('#ffb347')}" ${st('#ffb347',1.6)}/><path d="M80 50q4-10 6-18" stroke="#d9822b" stroke-width="1.2" fill="none"/></g>
  <ellipse cx="50" cy="64" rx="22" ry="25" fill="${g('#f0b27a')}" ${st('#e09a5c')}/>${gloss(41,56,6,9,10)}
  <path d="M26 44q0-20 24-20t24 20q-4 6-24 6t-24-6z" fill="${g('#a5734f')}" ${st('#a5734f')}/>
  <path d="M30 40l8-12M40 44l8-18M52 46l6-20M64 44l4-14M34 34l30 6M30 42l40 2" stroke="#8a5a3c" stroke-width="1.2" opacity=".6"/>
  <path d="M50 24q2-8 8-10" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round" fill="none"/>
  ${F(64,ex,50,7.5)}`,
 /* a sugar-dusted gumdrop on tiny feet */
 gumdrop:ex=>`<ellipse cx="38" cy="90" rx="7" ry="4" fill="${g('#3fbf9e')}" ${st('#3fbf9e',1.6)}/><ellipse cx="62" cy="90" rx="7" ry="4" fill="${g('#3fbf9e')}" ${st('#3fbf9e',1.6)}/>
  <path d="M22 88Q20 40 50 26Q80 40 78 88Q50 94 22 88z" fill="${g('#7fe8c8')}" ${st('#5fd2b0')}/>${gloss(38,46,7,12,15)}
  ${[[34,72,20],[64,62,-30],[44,40,60],[60,80,10],[70,46,-60],[30,56,40],[52,52,80]].map(([x,y,r])=>`<rect x="${x-2}" y="${y-2}" width="4" height="4" rx="1" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".9"/>`).join('')}
  <path d="M20 62q-10-4-12 4M80 62q10-4 12 4" stroke="#5fd2b0" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <circle cx="50" cy="24" r="4" fill="${g('#ff8fc0')}" ${st('#ff8fc0',1.4)}/>
  ${F(62,ex,50,8)}`,
 /* a hamster flying a tiny striped hot-air balloon */
 balloon:ex=>`<g class="vfloat"><path d="M30 34Q50 70 36 70M70 34Q50 70 64 70" fill="none" stroke="#a5734f" stroke-width="1.4"/>
  <circle cx="50" cy="28" r="24" fill="${g('#ff9fc8')}" ${st('#ff9fc8')}/><path d="M50 4q-12 24 0 48M50 4q12 24 0 48M38 7q-22 21-4 43M62 7q22 21 4 43" fill="none" stroke="#ffe27a" stroke-width="5" opacity=".85"/>${gloss(40,18,7,5)}
  <circle cx="50" cy="62" r="12" fill="${g('#ffc98a')}" ${st('#ffb36b')}/><circle cx="41" cy="52" r="4.5" fill="${g('#ffc98a')}" ${st('#ffb36b',1.6)}/><circle cx="59" cy="52" r="4.5" fill="${g('#ffc98a')}" ${st('#ffb36b',1.6)}/>
  <ellipse cx="50" cy="66" rx="7" ry="4.5" fill="#fff3e4"/>
  <path d="M33 68h34l-3 20H36z" fill="${g('#d9a066')}" ${st('#c88b52')}/><path d="M35 74h30M35 80h30M42 69v18M50 69v18M58 69v18" stroke="#b07a46" stroke-width="1.1" opacity=".7"/>
  <rect x="32" y="66" width="36" height="5" rx="2.5" fill="${g('#e8b47a')}" ${st('#c88b52',1.4)}/>
  ${F(61,ex,50,5.5)}</g>`,
 /* a softly glowing jellyfish that carries its own light */
 jelly:ex=>`<g class="vfloat"><circle cx="50" cy="42" r="34" fill="${glowG('#fff1a8')}" opacity=".7"/>
  <g class="vsway">${[30,40,50,60,70].map((x,i)=>`<path d="M${x} 54q${i%2?6:-6} 10 0 20t0 18" fill="none" stroke="${i%2?'#d7c6ff':'#ffc6e0'}" stroke-width="3.2" stroke-linecap="round"/>`).join('')}</g>
  <path d="M22 54Q22 16 50 16Q78 16 78 54q-5 4-9.3 0-4.6 4-9.3 0-4.6 4-9.4 0-4.6 4-9.3 0-4.6 4-9.4 0-4.6 4-9.3 0z" fill="${g('#c4b0ff')}" ${st('#a98bff')} opacity=".95"/>
  <ellipse cx="50" cy="38" rx="12" ry="10" fill="${glowG('#fff6b0')}"/>${gloss(38,28,8,5)}
  ${F(40,ex,50,8)}</g>`,
 /* three mossy pebbles stacked into a friend */
 pebble:ex=>`<ellipse cx="50" cy="78" rx="28" ry="16" fill="${g('#b8c4d6')}" ${st('#9eabc0')}/>${gloss(38,72,7,4)}
  <ellipse cx="22" cy="58" rx="6" ry="8" fill="${g('#c8d2e2')}" ${st('#9eabc0',1.8)}/><ellipse cx="78" cy="58" rx="6" ry="8" fill="${g('#c8d2e2')}" ${st('#9eabc0',1.8)}/>
  <ellipse cx="50" cy="54" rx="22" ry="15" fill="${g('#d2dae8')}" ${st('#9eabc0')}/>${gloss(41,47,6,3.6)}
  <ellipse cx="53" cy="33" rx="13" ry="9" fill="${g('#c3cddd')}" ${st('#9eabc0')}/>
  <path d="M42 28q4-6 10-4q4-6 10 0q6 0 4 6q-12-4-24-2z" fill="${g('#6fdca0')}" ${st('#4fbf7f',1.4)}/><g class="sway"><path d="M54 24V14M54 18c-5 0-7-3-7-5 3 0 7 1 7 5zM54 16c5 0 7-3 7-5-3 0-7 1-7 5z" fill="${g('#3fe0a6')}" stroke="#2f9e6b" stroke-width="1.4"/></g>
  <path d="M32 82q4-3 8 0M60 86q4-3 8 0" stroke="#6fdca0" stroke-width="3" stroke-linecap="round"/>
  ${F(54,ex,50,7.5)}`,
 /* a pocket-sized whale that swims through the sky */
 whale:ex=>`<g class="vfloat"><g class="vsteam"><path d="M38 22q-4-8-10-8M38 22q0-9 4-12M38 22q4-8 10-8" fill="none" stroke="#9fe8ff" stroke-width="3" stroke-linecap="round"/></g>
  <g class="tail"><path d="M78 50q10-4 14-14q-2 12 4 16q-10 0-14 8z" fill="${g('#7fc8ff')}" ${st('#5fb0ec')}/></g>
  <path d="M14 54Q14 28 44 28Q78 28 82 54Q78 76 46 76Q14 76 14 54z" fill="${g('#7fc8ff')}" ${st('#5fb0ec')}/>
  <path d="M20 62Q44 80 76 62Q70 74 46 75Q26 74 20 62z" fill="#e3f6ff"/><path d="M28 66h4M38 69h4M48 70h4M58 69h4" stroke="#b5e2f7" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M48 64q6 10 14 8q-4-8-14-8z" fill="${g('#5fb0ec')}" ${st('#5fb0ec',1.4)}/>${gloss(30,38,9,5)}
  <g fill="#fff">${[[20,88,9],[32,90,11],[46,88,8],[60,90,9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
  ${F(50,ex,36,7)}</g>`,
 /* a fuzzy moth with moon-patterned wings */
 moth:ex=>`<path d="M44 34q-6-14-16-16M56 34q6-14 16-16" fill="none" stroke="#b9a6e8" stroke-width="2" stroke-linecap="round"/>${[[28,18],[72,18]].map(([x,y])=>`<path d="M${x} ${y}m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0" fill="${g('#e6dcff')}"/>`).join('')}
  <g class="wl"><path d="M44 50Q20 22 8 40Q2 62 30 64Q38 64 44 58z" fill="${g('#e2d6ff')}" ${st('#c2b0f0')}/><path d="M42 62Q24 70 22 88Q34 92 44 70z" fill="${g('#d6c8ff')}" ${st('#c2b0f0')}/><path d="M22 46a7 7 0 1 0 0.1 0zM26 46a6 6 0 1 1-.1 0z" fill="#ffd34d"/><circle cx="30" cy="80" r="3" fill="#ffd34d"/></g>
  <g class="wr"><path d="M56 50Q80 22 92 40Q98 62 70 64Q62 64 56 58z" fill="${g('#e2d6ff')}" ${st('#c2b0f0')}/><path d="M58 62Q76 70 78 88Q66 92 56 70z" fill="${g('#d6c8ff')}" ${st('#c2b0f0')}/><path d="M78 46a7 7 0 1 0 0.1 0zM74 46a6 6 0 1 1-.1 0z" fill="#ffd34d"/><circle cx="70" cy="80" r="3" fill="#ffd34d"/></g>
  <ellipse cx="50" cy="64" rx="10" ry="20" fill="${g('#f3ecff')}" ${st('#c2b0f0')}/><path d="M42 60h16M42 68h16M44 76h12" stroke="#d6c8ff" stroke-width="2"/>
  <circle cx="50" cy="42" r="12" fill="${g('#fbf7ff')}" ${st('#c2b0f0')}/>${gloss(45,37,4,3)}
  ${F(43,ex,50,5.5)}`,
 /* a frilly axolotl riding in a soap bubble */
 axolotl:ex=>`<g class="vfloat"><circle cx="50" cy="52" r="40" fill="#e9f8ff" opacity=".35"/><circle cx="50" cy="52" r="40" fill="none" stroke="#b8ecff" stroke-width="2.4"/>
  <path d="M60 70q20 8 18-8" fill="none" stroke="${oc('#ffb3d1')}" stroke-width="7" stroke-linecap="round"/><path d="M60 70q20 8 18-8" fill="none" stroke="#ffc6dd" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="50" cy="70" rx="14" ry="9" fill="${g('#ffb3d1')}" ${st('#ff9fc4')}/>
  ${[-1,1].map(s=>[0,1,2].map(i=>`<path d="M${50+s*15} ${44+i*6}q${s*12} ${-6+i*3} ${s*14} ${-2+i*4}" fill="none" stroke="${['#ff6fa8','#ff8fb8','#ff6fa8'][i]}" stroke-width="4.4" stroke-linecap="round"/>`).join('')).join('')}
  <ellipse cx="50" cy="52" rx="17" ry="14" fill="${g('#ffc4dc')}" ${st('#ff9fc4')}/>${gloss(44,45,5,3)}
  <path d="M28 26a20 20 0 0 1 14-10" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/><circle cx="76" cy="30" r="3" fill="#fff" opacity=".8"/>
  ${F(52,ex,50,7)}</g>`,
 /* a very small, very fluffy yeti with a snow cone */
 yeti:ex=>`<path d="M30 30l-4-12 10 8M70 30l4-12-10 8" fill="${g('#d6e6f7')}" ${st('#b5cbe0',1.8)}/>
  <path d="M24 86q-6-12 0-22q-8-10 2-22q-2-14 14-18q10-8 20 0q16 4 14 18q10 12 2 22q6 10 0 22q-8 6-14 0q-6 6-12 0q-6 6-12 0q-8 6-14 0z" fill="${g('#f4faff')}" ${st('#c5d6e8')}/>${gloss(36,38,7,5)}
  <ellipse cx="50" cy="50" rx="15" ry="13" fill="${g('#a8dcf7')}" ${st('#86c4e6',1.8)}/>
  <g transform="rotate(-14 78 70)"><path d="M72 70l6 18 6-18z" fill="${g('#e8b07a')}" ${st('#c88b52',1.4)}/><circle cx="78" cy="66" r="7" fill="${g('#ff9fc8')}" ${st('#ff8fc0',1.4)}/><circle cx="80" cy="60" r="2.4" fill="#ff5f8f"/></g>
  <ellipse cx="38" cy="90" rx="8" ry="4" fill="${g('#d6e6f7')}" ${st('#b5cbe0',1.6)}/><ellipse cx="62" cy="90" rx="8" ry="4" fill="${g('#d6e6f7')}" ${st('#b5cbe0',1.6)}/>
  ${F(50,ex,50,6.5)}`,
 /* a round narwhal with a rainbow horn, bobbing on a wave */
 narwhal:ex=>`<g class="vfloat"><path d="M8 86q10-8 21 0t21 0 21 0 21 0" fill="none" stroke="#7fd6ff" stroke-width="4" stroke-linecap="round"/>
  <g class="tail"><path d="M78 62q12-2 14-14q2 12 6 14q-8 4-18 8z" fill="${g('#9fd8ff')}" ${st('#7cc0ee')}/></g>
  <ellipse cx="48" cy="60" rx="32" ry="22" fill="${g('#9fd8ff')}" ${st('#7cc0ee')}/><path d="M22 68q26 14 52 0q-8 12-26 12t-26-12z" fill="#e6f7ff"/>
  <path d="M40 40L60 8L46 42z" fill="${g('#ffe27a')}" ${st('#f0c040',1.6)}/><path d="M43 34l9-3M46 27l8-3M49 20l7-3M53 13l5-2" stroke="#ff8fc0" stroke-width="2.4" stroke-linecap="round"/><path d="M42 37l10-3M45 30l8-3M48 23l7-3" stroke="#7fd6ff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
  <path d="M56 70q8 10 16 6q-6-8-16-6z" fill="${g('#7cc0ee')}" ${st('#7cc0ee',1.4)}/>${gloss(34,48,9,5)}
  <circle cx="68" cy="50" r="2.4" fill="#fff"/><circle cx="74" cy="56" r="1.6" fill="#fff"/>
  ${F(58,ex,40,7)}</g>`,
 /* a starry fox spirit with glowing tails */
 kitsune:ex=>`<circle cx="50" cy="52" r="46" fill="${glowG('#c9b8ff')}" opacity=".6"/>
  <g class="tail">${[-48,-22,22,48].map(r=>`<g transform="rotate(${r} 50 78)"><path d="M50 78Q36 52 44 24Q50 14 56 24Q64 52 50 78z" fill="${g('#7d78ee')}" ${st('#5f5ad0')}/><path d="M44 30Q50 16 56 30Q50 26 44 30z" fill="#fff6d8"/></g>`).join('')}</g>
  <ellipse cx="50" cy="78" rx="18" ry="14" fill="${g('#7d78ee')}" ${st('#5f5ad0')}/><ellipse cx="50" cy="82" rx="9" ry="8" fill="#f3efff"/>
  <path d="M30 46L26 20L44 34zM70 46L74 20L56 34z" fill="${g('#7d78ee')}" ${st('#5f5ad0')}/><path d="M31 38L29 25L39 33zM69 38L71 25L61 33z" fill="#ffd1e6"/>
  <path d="M28 46Q28 30 50 30Q72 30 72 46Q72 62 50 66Q28 62 28 46z" fill="${g('#8a86f2')}" ${st('#5f5ad0')}/>
  <path d="M34 52Q50 72 66 52Q62 64 50 66Q38 64 34 52z" fill="#f3efff"/>${gloss(40,38,6,4)}
  ${star(50,36,3.4,'#ffd34d')}${star(22,62,3,'#ffe680')}${star(80,64,3,'#ffe680')}<g class="vtwink">${star(14,30,2.4,'#fff6b0')}${star(88,26,2.6,'#fff6b0')}</g>
  ${F(48,ex,50,7.5)}`,
 /* a fluffy chick with a flickering flame crest */
 phoenix:ex=>`<circle cx="50" cy="56" r="42" fill="${glowG('#ffb347')}" opacity=".55"/>
  <g class="flame"><path d="M50 36Q38 22 46 8Q48 18 54 12Q52 22 60 18Q62 30 50 36z" fill="${g('#ff7a3d')}" ${st('#e8572a',1.6)}/><path d="M50 34Q45 26 49 18Q51 24 54 22Q55 30 50 34z" fill="#ffe27a"/></g>
  <g class="tail"><path d="M70 74q18 0 22-14q-4 16 6 18q-14 8-26 4z" fill="${g('#ff7a3d')}" ${st('#e8572a',1.6)}/></g>
  <circle cx="50" cy="62" r="26" fill="${g('#ffb04d')}" ${st('#f08a2a')}/><ellipse cx="50" cy="72" rx="15" ry="11" fill="#ffe9b8"/>${gloss(40,50,8,5)}
  <g class="wl"><path d="M26 62q-14-6-16 6q8 6 18 2z" fill="${g('#ff7a3d')}" ${st('#e8572a',1.6)}/></g><g class="wr"><path d="M74 62q14-6 16 6q-8 6-18 2z" fill="${g('#ff7a3d')}" ${st('#e8572a',1.6)}/></g>
  <path d="M46 64l4 5 4-5z" fill="#ff8f3d" ${st('#ff8f3d',1.2)}/>
  <path d="M42 88l-2 6M58 88l2 6" stroke="#e8572a" stroke-width="2.6" stroke-linecap="round"/>
  ${F(57,ex,50,8)}`,
 /* a spotted fawn with glowing crystal antlers */
 fawn:ex=>`<g class="vtwink"><path d="M26 22l3-8 3 8-3 8z" fill="#fff6b0"/><path d="M84 30l2-5 2 5-2 5z" fill="#e6f7ff"/></g>
  <path d="M42 80v12M50 82v11M64 82v11M72 80v12" stroke="#c08a62" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse cx="58" cy="72" rx="24" ry="14" fill="${g('#f2c6a0')}" ${st('#d9a57a')}/>${[[52,66],[62,64],[70,70],[58,74]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2.6" ry="2" fill="#fff6ec"/>`).join('')}
  <g class="tail"><ellipse cx="82" cy="66" rx="5" ry="4" fill="#fff6ec" ${st('#d9a57a',1.4)}/></g>
  <path d="M30 34l-6-20 10 10-2-14 8 14 4-16 2 18z" fill="${g('#a8f0ff')}" ${st('#7fd6ef',1.4)}/><path d="M50 34l6-20-10 10 2-14-8 14-4-16-2 18z" fill="${g('#d6c2ff')}" ${st('#b596ff',1.4)}/>
  <path d="M24 40q-10-4-12 2q6 6 14 4zM56 40q10-4 12 2q-6 6-14 4z" fill="${g('#f2c6a0')}" ${st('#d9a57a',1.6)}/>
  <ellipse cx="40" cy="48" rx="16" ry="15" fill="${g('#f6d0ae')}" ${st('#d9a57a')}/><ellipse cx="40" cy="57" rx="8" ry="5.5" fill="#fff3e6"/>${gloss(34,41,5,3.4)}
  <ellipse cx="40" cy="56" rx="2.4" ry="1.8" fill="#6b4a3a"/>
  ${F(47,ex,40,6.5)}`};

function visitor(id,ex='joy',o={}){const art=ART[id]||ART.dandelion,dl=(o.delay??-(Math.random()*3)).toFixed(2);
 const inner=`<g class="spr vis ex-${ex}" style="--d:${dl}s"><ellipse class="gshadow" cx="50" cy="96" rx="24" ry="4" fill="${shadowG()}"/><g class="hop">${art(ex)}</g></g>`;
 if(o.inner)return inner;
 return`<svg viewBox="0 0 100 100" class="${o.cls??'cr'}" aria-hidden="true">${inner}</svg>`}
A.visitor=visitor;A.VISITOR_ART=Object.keys(ART);
})();
