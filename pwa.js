(()=>{
 const status=document.getElementById('offlineStatus'),button=document.getElementById('installApp'),app=new URL('inicio.html',document.baseURI).href,version='danely-multiverso-v27.1';
 const embedded=window.self!==window.top;
 if(button){button.textContent='Portal completo';button.addEventListener('click',()=>{if(embedded){window.open(app,'_blank','noopener');}else location.href=app;});}
 if(embedded){if(status)status.textContent='La descarga completa se prepara desde el portal principal';if(button)button.hidden=true;return;}
 function show(text,ready=false){if(status){status.textContent=text;status.classList.toggle('ready',ready);}}
 if(!('serviceWorker'in navigator)){show('Este navegador no admite descarga offline');return;}
 show('Preparando archivos de la academia…');
 navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
  function check(){if(!reg.active)return;const ch=new MessageChannel();ch.port1.onmessage=e=>{if(e.data?.version!==version)return;show(e.data.ready?'✓ Academia disponible sin internet':'Archivos pendientes: '+e.data.missing.join(', '),e.data.ready);};reg.active.postMessage({type:'CHECK_CACHE',repair:navigator.onLine},[ch.port2]);}
  check();navigator.serviceWorker.addEventListener('controllerchange',check);window.addEventListener('online',check);reg.installing?.addEventListener('statechange',check);
 }).catch(()=>show('No se pudo guardar la academia en este navegador'));
})();
