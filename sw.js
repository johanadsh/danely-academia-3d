/* The installable shell is small; the 3D academy and private videos do not block installation. */
const VERSION='danely-multiverso-v27.3';
const CORE=['instalar.html','install-easy.js','inicio.html','local-rpc.js','offline-db.js','transfer-receiver.js','manifest.webmanifest','favicon.ico','icon-192.png','icon-512.png','icon-maskable.png'];
const EXTRA=['pwa.js','index.html','arte-01.js','arte-02.js','arte-03.js','arte-04.js'];
const FILES=[...CORE,...EXTRA];
const UNCHANGED=new Set(['local-rpc.js','offline-db.js','manifest.webmanifest','favicon.ico','icon-192.png','icon-512.png','icon-maskable.png','index.html','arte-01.js','arte-02.js','arte-03.js','arte-04.js']);
const PREVIOUS=['danely-multiverso-v27.2','danely-multiverso-v27.1'];
const scope=new URL(self.registration.scope),url=f=>new URL(f,scope).href;
let repairing=null;
const subscribers=new Set();
async function validResponse(f,r){if(!r?.ok)return false;const type=r.headers.get('content-type')||'';if(/\.(js|png|ico|webmanifest)$/.test(f)&&type.includes('text/html'))return false;return true;}
async function storeFile(f){
 const c=await caches.open(VERSION),key=url(f);if(await c.match(key))return true;
 if(UNCHANGED.has(f)){const keys=await caches.keys();for(const old of PREVIOUS){if(!keys.includes(old))continue;const hit=await (await caches.open(old)).match(key);if(await validResponse(f,hit)){await c.put(key,hit);return true;}}}
 try{const response=await fetch(new Request(key,{cache:'reload'}));if(!await validResponse(f,response))return false;await c.put(key,response);return true;}catch(e){return false;}
}
async function snapshot(repairingNow=Boolean(repairing)){const c=await caches.open(VERSION);const checks=await Promise.all(FILES.map(f=>c.match(url(f))));const missing=FILES.filter((f,i)=>!checks[i]);return {version:VERSION,ready:missing.length===0,missing,cached:FILES.length-missing.length,total:FILES.length,repairing:repairingNow};}
async function broadcast(repairingNow=true){const state=await snapshot(repairingNow);for(const p of subscribers){try{p.postMessage(state)}catch(e){subscribers.delete(p)}}return state;}
async function populate(list,notify=false){let next=0;async function worker(){while(next<list.length){const f=list[next++];try{await storeFile(f)}catch(e){}if(notify)await broadcast(true);}}await Promise.all(Array.from({length:Math.min(3,list.length)},worker));}
function repair(){
 if(!repairing)repairing=(async()=>{await populate(CORE,true);await populate(EXTRA,true);const state=await broadcast(false);
  // Retain the previous cache until every new resource has arrived. Site data and IndexedDB never change.
  if(state.ready)for(const k of await caches.keys())if(k.startsWith('danely-multiverso-')&&k!==VERSION)await caches.delete(k);
  return state;
 })().finally(()=>{repairing=null;subscribers.clear()});
 return repairing;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{await populate(CORE);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const f=u.pathname.slice(scope.pathname.length)||'index.html';if(!FILES.includes(f))return;
 e.respondWith((async()=>{const c=await caches.open(VERSION);let hit=await c.match(url(f));if(hit)return hit;
  if(await storeFile(f)){hit=await c.match(url(f));if(hit)return hit;}
  return fetch(e.request);
 })());
});
self.addEventListener('message',e=>{
 if(e.data?.type!=='CHECK_CACHE')return;
 e.waitUntil((async()=>{const port=e.ports?.[0];if(port&&e.data.repair)subscribers.add(port);
  port?.postMessage(await snapshot(Boolean(e.data.repair)||Boolean(repairing)));
  if(e.data.repair)await repair();
 })());
});
