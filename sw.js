const C='frigotelling-2',FILES=['./','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('frigotelling-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* Eerst het net (nieuwste versie), anders de bewaarde kopie. */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(new URL(e.request.url).hostname);
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    if(font&&old)return old;
    try{const r=await fetch(e.request,{signal:AbortSignal.timeout(old?4000:30000)});if(r.ok||r.type==='opaque')c.put(key,r.clone());return r}
    catch(x){if(old)return old;throw x}
  })());
});
