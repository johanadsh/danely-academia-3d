const VERSION='danely-multiverso-v27.1';
const FILES=["arte-01.js","arte-02.js","arte-03.js","arte-04.js","favicon.ico","icon-192.png","icon-512.png","icon-maskable.png","index.html","inicio.html","local-rpc.js","manifest.webmanifest","offline-db.js","pwa.js","transfer-receiver.js"];
const scope=new URL(self.registration.scope), url=f=>new URL(f,scope).href;
let repairing=null;
async function fill(){
 const c=await caches.open(VERSION);
 const missing=[];
 for(const f of FILES){if(await c.match(url(f)))continue;
  try{const r=await fetch(new Request(url(f),{cache:'reload'}));if(!r.ok)throw Error(f);const type=r.headers.get('content-type')||'';
   if(f.endsWith('.js')&&type.includes('text/html'))throw Error('El servidor devolvió HTML en vez de JS');
   if(/\.(png|ico)$/.test(f)&&type.includes('text/html'))throw Error('Icono no disponible');
   if(f.endsWith('.webmanifest')&&type.includes('text/html'))throw Error('Manifest no disponible');
   await c.put(url(f),r);
  }catch(e){missing.push(f);}
 }
 return missing;
}
function repair(){return repairing||=(fill().finally(()=>repairing=null));}
self.addEventListener('install',e=>e.waitUntil((async()=>{await repair();await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 let rel=u.pathname.slice(scope.pathname.length);if(!rel)rel='index.html';
 if(!FILES.includes(rel))return;
 e.respondWith((async()=>{const c=await caches.open(VERSION),hit=await c.match(url(rel));if(hit)return hit;const r=await fetch(e.request);if(r.ok)await c.put(url(rel),r.clone());return r;})());
});
self.addEventListener('message',e=>{if(e.data?.type!=='CHECK_CACHE')return;
 e.waitUntil((async()=>{if(e.data.repair)await repair();const c=await caches.open(VERSION),missing=[];
 for(const f of FILES)if(!(await c.match(url(f))))missing.push(f);
 if(!missing.length){for(const key of await caches.keys())if(key.startsWith('danely-multiverso-')&&key!==VERSION)await caches.delete(key);}
 e.ports[0]?.postMessage({version:VERSION,ready:missing.length===0,missing});
 })());
});
