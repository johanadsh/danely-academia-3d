/* Browser-native installation, with exactly one primary action. */
(()=>{
 let promptEvent=null,installed=false,busy=false;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;});
 window.addEventListener('appinstalled',()=>{promptEvent=null;installed=true;});
 function init(){
  const b=document.getElementById('installNow'),s=document.getElementById('installationStatus');
  if(!b)return;
  function render(){b.textContent=installed||standalone()?'Abrir multiverso':'Instalar aplicación';b.disabled=busy;}
  render();
  window.addEventListener('appinstalled',render);
  window.addEventListener('beforeinstallprompt',()=>{s.textContent='';render();});
  b.addEventListener('click',async()=>{
   if(installed||standalone()){location.href='inicio.html';return;}
   if(!promptEvent){const ua=navigator.userAgent||'',ios=/iPad|iPhone|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
    s.textContent=ios?'En Safari: Compartir → Añadir a pantalla de inicio.':/Android/i.test(ua)?'En Chrome: ⋮ → Instalar aplicación (o Añadir a pantalla de inicio). Si ya está instalada, abre su icono.':'En Chrome: ⋮ → Enviar, guardar y compartir → Instalar página como aplicación. Si tu TV no permite instalar, abre el portal en su navegador.';const link=document.createElement('a');link.href='inicio.html';link.textContent=' Abrir multiverso en línea';link.style.cssText='color:#ffe4a7;display:block;margin-top:14px';s.append(link);return;}
   const e=promptEvent;promptEvent=null;busy=true;render();
   try{await e.prompt();const choice=await e.userChoice;if(choice?.outcome==='accepted')s.textContent='¡Listo! Abre el icono de Danely en tu dispositivo.';else s.textContent='Puedes instalarla cuando quieras.';}
   catch(err){s.textContent='No se pudo iniciar la instalación. Usa Instalar aplicación en el menú del navegador.';}
   finally{busy=false;render();}
  });
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
