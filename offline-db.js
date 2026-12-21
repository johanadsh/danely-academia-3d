/* Private offline library. Nothing in this database is uploaded to GitHub. */
window.DanelyDB=(()=>{
 const NAME='danely-multiverso-private-v1',CHUNK=2097152;
 let opening;
 function db(){return opening||=(new Promise((ok,no)=>{const r=indexedDB.open(NAME,1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('meta');d.createObjectStore('chunks');};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));}
 async function op(store,mode,fn){const d=await db();return new Promise((ok,no)=>{const tx=d.transaction(store,mode),s=tx.objectStore(store);let req;try{req=fn(s)}catch(e){tx.abort();no(e);return;}tx.oncomplete=()=>ok(req?.result);tx.onerror=()=>no(tx.error||req?.error||new Error('No se pudo guardar'));tx.onabort=()=>no(tx.error||new Error('Almacenamiento cancelado'));});}
 const get=(s,k)=>op(s,'readonly',a=>a.get(k)),put=(s,k,v)=>op(s,'readwrite',a=>a.put(v,k));
 const key=(g,id,offset)=>[g,id,offset];
 async function cleanup(keep){const d=await db();await new Promise((ok,no)=>{const tx=d.transaction('chunks','readwrite'),req=tx.objectStore('chunks').openCursor();req.onsuccess=()=>{const c=req.result;if(c){if(c.key[0]!==keep)c.delete();c.continue()}};tx.oncomplete=ok;tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error)});}
 const current=()=>get('meta','current');
 async function chunk(g,id,offset,data){if(!(data instanceof ArrayBuffer)||data.byteLength>CHUNK)throw Error('Bloque inválido');await put('chunks',key(g,id,offset),data);}
 async function part(s,id,offset){if(!s)throw Error('No hay copia local');const m=s.media.find(x=>x.id===id);if(!m||m.failed)throw Error('Archivo no descargado: '+id);if(offset<0||offset>=m.size||offset%CHUNK)throw Error('Bloque inválido');const b=await get('chunks',key(s.generation,id,offset));if(!b||b.byteLength!==Math.min(CHUNK,m.size-offset))throw Error('La copia local perdió un bloque');return new Uint8Array(b);}
 function b64(bytes){let str='';for(let i=0;i<bytes.length;i+=32768)str+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(str);}
 async function blob(s,id){const m=s?.media.find(x=>x.id===id);if(!m||m.failed)throw Error('Archivo no descargado');const parts=[];for(let o=0;o<m.size;o+=CHUNK)parts.push(await part(s,id,o));return new Blob(parts,{type:m.mime});}
 async function digest(pin,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:150000,salt:new TextEncoder().encode(salt)},key,256);return b64(new Uint8Array(b));}
 return {CHUNK,db,get,put,current,chunk,part,blob,b64,digest,cleanup};
})();
