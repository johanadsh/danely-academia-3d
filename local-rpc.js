/* Read-only offline Apps Script adapter. Only local PIN, published model and media. */
window.DanelyLocal=(()=>{
 const DB=window.DanelyDB;let snapPromise=null;
 const get=()=>snapPromise||=(DB.current());let unlocked=false;
 function reset(){snapPromise=null;unlocked=false;}
 async function rpc(name,...args){
  const s=await get();if(!s)throw Error('Descarga primero el multiverso desde el portal original.');
  switch(name){
   case 'login':if(args[1]!=='child'||await DB.digest(String(args[0]),s.salt)!==s.pinHash)throw Error('PIN local incorrecto');unlocked=true;return 'local-danely-v1';
   case 'load':if(args[0]!=='local-danely-v1'||args[1])throw Error('Solo lectura local');return structuredClone(s.model);
   case 'progress':{if(args[0]!=='local-danely-v1')throw Error('Activa el dispositivo');const n=Number(localStorage.getItem('danelyPortalStarsOffline271')??s.stars??0)+Math.max(0,Number(args[1])||0);localStorage.setItem('danelyPortalStarsOffline271',String(n));return {stars:n};}
   case 'mediaInfo153':{const f=s.media.find(f=>f.id===args[1]&&!f.failed);if(!f)throw Error('Archivo no descargado');return {size:f.size,mime:f.mime};}
   case 'mediaPart153':return DB.b64(await DB.part(s,args[1],Number(args[2])));
   case 'getMedia':{const f=s.media.find(f=>f.id===args[1]&&!f.failed);if(!f||f.size>8388608)throw Error('Usar descarga por bloques');const b=await DB.blob(s,args[1]);return {mime:f.mime,base64:DB.b64(new Uint8Array(await b.arrayBuffer()))};}
   default:throw Error('Esta copia es de lectura. Edita y publica desde Google Apps Script.');
  }
 }
 return {rpc,reset};
})();
