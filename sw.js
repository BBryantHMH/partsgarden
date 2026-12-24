/* Offline support. Always try the network first so updates show right away;
   fall back to the saved copy only when offline. */
const CACHE='parts-garden-v22';
const SHELL=['./','index.html','manifest.webmanifest','js/sprites.js','js/visitors.js','js/game.js','js/content.js','js/store.js','js/app.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const r=await fetch(same?new Request(e.request,{cache:'no-cache'}):e.request);
      if(r.ok&&(same||e.request.url.includes('fonts.')))c.put(e.request,r.clone());
      return r;
    }catch(err){return(await c.match(e.request))||(await c.match('index.html'))||Response.error()}
  })());
});
