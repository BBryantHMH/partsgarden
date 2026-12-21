/* The Parts Garden: storage.
   Inside Claude (as an artifact) it saves to the artifact's private database.
   Anywhere else (GitHub Pages, installed on a phone) it saves on the device. */
(function(){
const COLS=['parts','sightings','selfchecks','questions','moments','meta'];
const KEY='parts-garden:v1';
const S={mode:'loading',data:{},listeners:[],db:null,readOnly:false,sample:null};
COLS.forEach(c=>S.data[c]=new Map());
const emit=()=>S.listeners.forEach(f=>{try{f()}catch(e){console.error(e)}});
const use=n=>window.claude?.use?Promise.race([window.claude.use(n),new Promise(r=>setTimeout(()=>r(null),12000))]):Promise.resolve(null);

function loadLocal(){try{const raw=localStorage.getItem(KEY);if(!raw)return;const j=JSON.parse(raw);COLS.forEach(c=>{S.data[c]=new Map(Object.entries(j[c]||{}))})}catch(e){}}
function saveLocal(){try{const o={};COLS.forEach(c=>o[c]=Object.fromEntries(S.data[c]));localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}

async function init(){
 if(window.claude?.use){
  const db=await use('db');
  if(db){S.db=db;S.mode='cloud';
   try{const u=await use('user');if(u){const w=await u.can?.('data.write');if(w===false)S.readOnly=true}}catch(e){}
   COLS.forEach(c=>{let first=true;db.collection(c).onSnapshot(snap=>{S.data[c]=new Map(snap.docs.map(d=>[d.id,Object.assign({},d.data(),{id:d.id})]));if(first){first=false}emit()},()=>emit())});
   emit();return}
 }
 S.mode='device';loadLocal();
 try{navigator.storage?.persist?.()}catch(e){}
 emit();
}
async function put(col,obj){
 if(S.readOnly)return false;
 S.data[col].set(obj.id,obj);emit();
 if(S.mode==='cloud'){try{await S.db.doc(col+'/'+obj.id).set(obj);return true}catch(e){return false}}
 return saveLocal()}
async function del(col,id){
 if(S.readOnly)return;S.data[col].delete(id);emit();
 if(S.mode==='cloud'){try{await S.db.doc(col+'/'+id).delete()}catch(e){}}else saveLocal()}
function all(col){return[...S.data[col].values()]}
function get(col,id){return S.data[col].get(id)}
function exportJSON(){const o={app:'parts-garden',version:1,exported:new Date().toISOString()};COLS.forEach(c=>o[c]=all(c));return JSON.stringify(o,null,1)}
async function importJSON(text){const j=JSON.parse(text);if(j.app!=='parts-garden')throw new Error('That file is not a Parts Garden backup.');let n=0;for(const c of COLS)for(const r of(j[c]||[])){if(r&&r.id){await put(c,r);n++}}return n}
async function ask(prompt,onText){
 if(S.sample===null&&window.claude?.use)S.sample=await use('sample');
 if(!S.sample)return null;
 const r=await S.sample(prompt,{modelTier:'default',cache:false,onText:onText?({text})=>onText(text):undefined});
 return r.text}
const canAsk=()=>!!window.claude?.use;
/* small per-device settings, never synced */
function setting(k,v){try{const o=JSON.parse(localStorage.getItem(KEY+':settings')||'{}');if(v===undefined)return o[k];o[k]=v;localStorage.setItem(KEY+':settings',JSON.stringify(o))}catch(e){return undefined}}
window.PGStore={init,put,del,all,get,exportJSON,importJSON,ask,canAsk,setting,on:f=>S.listeners.push(f),get mode(){return S.mode},get readOnly(){return S.readOnly}};
})();
