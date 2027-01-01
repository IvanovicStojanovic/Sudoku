// Zuerst aus dem Speicher, neue Fassung im Hintergrund holen (gilt ab dem nächsten Start)
const CACHE='sudoku-2',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','font-500.woff2','font-700.woff2','font-900.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sudoku-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const key=e.request.mode==='navigate'?self.registration.scope:e.request;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key);
    const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
