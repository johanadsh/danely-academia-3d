/* Installation and offline status, top-level PWA with fallback from Apps Script iframe. */
(()=>{
 const button=document.getElementById("installApp"),status=document.getElementById("offlineStatus");
 const URL_APP=new URL("./",document.baseURI).href,VERSION="danely-multiverso-v27.0";
 let pending=null,cacheReady=false;
 const installed=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 function setStatus(){if(!status)return;status.textContent=cacheReady?"✓ Disponible sin internet":navigator.onLine?"Preparando modo sin conexión…":"Sin conexión · descarga pendiente";status.classList.toggle("ready",cacheReady);}
 async function requestStatus(){
  try{const reg=await navigator.serviceWorker.ready;
   const worker=reg.active;
   if(!worker)return;
   const c=new MessageChannel();c.port1.onmessage=e=>{if(e.data?.version===VERSION){cacheReady=!!e.data.ready;setStatus();}};worker.postMessage({type:"CHECK_CACHE"},[c.port2]);
  }catch(e){setStatus();}
 }
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();pending=e;});
 window.addEventListener("appinstalled",()=>{pending=null;button.textContent="✓ Instalada";setStatus();});
 button?.addEventListener("click",async()=>{
  if(window.self!==window.top){window.open(URL_APP,"_blank","noopener");return;}
  if(navigator.storage?.persist)try{await navigator.storage.persist();}catch(e){}
  if(installed()){alert(cacheReady?"El multiverso ya está instalado y disponible sin conexión.":"La aplicación está instalada. Espera a que se descarguen todos los recursos.");return;}
  if(pending){const p=pending;pending=null;await p.prompt();return;}
  alert("Para instalar El multiverso de Danely, abre el menú de tu navegador y selecciona Instalar aplicación o Agregar a la pantalla de inicio. En iPhone/iPad, usa Safari → Compartir → Agregar a inicio. Espera a que aparezca «Disponible sin internet».");
 });
 if(installed()&&button)button.textContent="✓ Instalada";
 if("serviceWorker" in navigator&&window.isSecureContext){
  navigator.serviceWorker.register(new URL("sw.js",URL_APP),{scope:URL_APP}).then(reg=>{
   requestStatus();reg.addEventListener("updatefound",()=>{const w=reg.installing;if(w)w.addEventListener("statechange",()=>{if(w.state==="activated")requestStatus();if(w.state==="redundant"&&!cacheReady&&status)status.textContent="Descarga incompleta · recarga con internet";});});
  }).catch(()=>{if(status)status.textContent="Offline no disponible en este navegador";});
  navigator.serviceWorker.addEventListener("controllerchange",requestStatus);
 }else if(status)status.textContent="Instala desde GitHub para activar el modo offline";
 window.addEventListener("online",()=>{setStatus();if("serviceWorker" in navigator)requestStatus();});
 window.addEventListener("offline",setStatus);setStatus();
})();
