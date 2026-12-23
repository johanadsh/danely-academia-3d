/* Online app: cache only the small launch/install screens, never private media. */
const VERSION='danely-multiverso-online-v28.1';
const CORE=['inicio.html','instalar.html','install-easy.js','manifest.webmanifest','favicon.ico','icon-192.png','icon-512.png','icon-maskable.png','pwa.js'];
const scope=new URL(self.registration.scope),url=f=>new URL(f,scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();const cache=await caches.open(VERSION);await Promise.allSettled(CORE.map(async f=>{try{const r=await fetch(new Request(url(f),{cache:'reload'}));if(r.ok)await cache.put(url(f),r);}catch(e){}}));})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const f=u.pathname.slice(scope.pathname.length);if(!CORE.includes(f))return;
 e.respondWith((async()=>{const c=await caches.open(VERSION);try{const r=await fetch(new Request(e.request,{cache:'no-cache'}));if(r.ok){await c.put(url(f),r.clone());return r;}const cached=await c.match(url(f));return cached||r;}catch(err){const cached=await c.match(url(f));if(cached)return cached;throw err;}})());
});
