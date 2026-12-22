/* Capture Chrome/Edge's real install event before the rest of the app loads. */
(()=>{
 let pending=null,installed=false,prompting=false;
 const listeners=new Set();
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
 const snapshot=()=>({installed:installed||standalone(),ready:Boolean(pending),prompting});
 const notify=()=>{const state=snapshot();for(const fn of listeners)try{fn(state)}catch(e){}};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;notify();});
 window.addEventListener('appinstalled',()=>{installed=true;pending=null;notify();});
 window.matchMedia('(display-mode: standalone)').addEventListener?.('change',notify);
 function instructions(){
  const ua=navigator.userAgent||'';
  const ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  if(ios)return 'En Safari, toca Compartir y selecciona Añadir a pantalla de inicio. Si usas otro navegador, abre esta misma dirección en Safari.';
  if(/Android/i.test(ua))return 'En Chrome, toca los tres puntos → Instalar aplicación (o Instalar y crear acceso directo) → Instalar. Usa una pestaña normal, no incógnita.';
  return 'En Chrome: menú de tres puntos → Enviar, guardar y compartir → Instalar página como aplicación. En Edge: menú → Aplicaciones → Instalar este sitio como aplicación. Usa una ventana normal, no incógnita.';
 }
 function showHelp(){
  let d=document.getElementById('easyInstallHelp274');
  if(!d){d=document.createElement('dialog');d.id='easyInstallHelp274';d.style.cssText='background:#27204e;color:#fff;border:1px solid #b693e6;border-radius:18px;width:min(480px,calc(100% - 32px));padding:24px;font:16px/1.55 system-ui;box-shadow:0 18px 70px #0008';
   const title=document.createElement('h2');title.textContent='Instalar en este dispositivo';title.style.cssText='margin:0 0 10px;color:#f9dcff';
   const p=document.createElement('p');p.id='easyInstallText274';
   const note=document.createElement('p');note.textContent='Si ya instalaste el multiverso, búscalo entre tus aplicaciones.';
   const b=document.createElement('button');b.type='button';b.textContent='Entendido';b.style.cssText='background:#8a50ca;border:0;border-radius:10px;padding:12px 20px;color:white;font:inherit';b.onclick=()=>d.close();
   d.append(title,p,note,b);document.body.append(d);}
  d.querySelector('#easyInstallText274').textContent=instructions();
  if(!d.open)d.showModal();
 }
 async function request(){
  if(standalone()||installed)return 'installed';
  if(prompting)return 'busy';
  if(!pending){showHelp();return 'help';}
  const e=pending;pending=null;prompting=true;notify();
  try{
   await e.prompt();const choice=await e.userChoice;
   if(choice?.outcome==='accepted')return 'accepted';
   return 'dismissed';
  }catch(err){showHelp();return 'help';}
  finally{prompting=false;notify();}
 }
 window.DanelyInstall={snapshot,subscribe(fn){listeners.add(fn);fn(snapshot());return()=>listeners.delete(fn);},request,instructions};
})();
