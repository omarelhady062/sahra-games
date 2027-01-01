/* network first, saved copy when there is no internet */
const C='boom-1',F=['./','boom.js','cats.js','icon.png','manifest.json','../lib/ui.js','../lib/net.js','../lib/ui.css','../lib/alexandria-arabic-wght-normal.woff2','../lib/alexandria-latin-wght-normal.woff2','../lib/art/bomb.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
