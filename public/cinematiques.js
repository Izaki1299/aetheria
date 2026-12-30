(()=>{
  const panel=document.getElementById('maya-cinema');
  const video=document.getElementById('maya-cinema-video');
  const label=document.getElementById('maya-cinema-label');
  const playButton=document.getElementById('play');
  if(!panel||!video||!label) return;

  const items=[
    {src:'/cinematiques/maya-hikari-01.mp4',name:'Acte I — Hikari, séquence 1'},
    {src:'/cinematiques/maya-hikari-02.mp4',name:'Acte I — Hikari, séquence 2'}
  ];
  let current=0, sequence=false, endedHandler=null;

  function stop(){
    sequence=false;
    if(endedHandler){video.removeEventListener('ended',endedHandler);endedHandler=null;}
    video.pause();
    video.removeAttribute('src');
    video.load();
    panel.hidden=true;
  }
  function show(index,autoplay=true){
    current=(index+items.length)%items.length;
    video.pause();
    video.src=items[current].src;
    video.load();
    label.textContent=items[current].name+' ('+(current+1)+'/'+items.length+')';
    document.getElementById('maya-cinema-close').textContent=sequence?'Passer ▶ jouer':'Retour au jeu';
    if(autoplay) video.play().catch(()=>{label.textContent+=' — Appuie sur Lecture si nécessaire';});
  }
  function openPlaylist(autoStartGame){
    stop();
    sequence=!!autoStartGame;
    panel.hidden=false;
    if(sequence){
      endedHandler=()=>{
        if(current<items.length-1) show(current+1,true);
        else { stop(); if(typeof start==='function') start(true); }
      };
      video.addEventListener('ended',endedHandler);
    }
    show(0,true);
  }

  function passer(){const jeu=sequence;stop();if(jeu&&typeof start==='function')start(true);}
  video.addEventListener('error',()=>{if(sequence&&video.getAttribute('src'))passer();});

  if(playButton) playButton.onclick=()=>openPlaylist(true);
  document.getElementById('maya-cinematics')?.addEventListener('click',()=>openPlaylist(false));
  document.getElementById('maya-cinema-prev')?.addEventListener('click',()=>show(current-1,true));
  document.getElementById('maya-cinema-next')?.addEventListener('click',()=>show(current+1,true));
  document.getElementById('maya-cinema-close')?.addEventListener('click',passer);
})();
