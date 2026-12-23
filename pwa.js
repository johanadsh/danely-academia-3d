/* Academy runs online and never requires an offline package. */
(()=>{
 const status=document.getElementById('offlineStatus'),button=document.getElementById('installApp');
 if(status){status.textContent='';status.hidden=true;status.style.display='none';}
 if(!button)return;
 if(window.self!==window.top){button.hidden=true;button.style.display='none';return;}
 button.textContent='Abrir multiverso';button.addEventListener('click',()=>location.href=new URL('inicio.html',document.baseURI).href);
})();
