(()=>{
  const panel=document.getElementById('maya-cinema');
  const video=document.getElementById('maya-cinema-video');
  const label=document.getElementById('maya-cinema-label');
  const items=[
    {src:'cinematiques/maya-hikari-01.mp4',name:'Acte I — Hikari, séquence 1'},
    {src:'cinematiques/maya-hikari-02.mp4',name:'Acte I — Hikari, séquence 2'}
  ];
  let current=0;
  function show(index,autoplay=true){
    current=(index+items.length)%items.length;
    video.pause();
    video.src=items[current].src;
    video.load();
    label.textContent=items[current].name+' ('+(current+1)+'/'+items.length+')';
    if(autoplay) video.play().catch(()=>{});
  }
  function playSequence(onFinish){
    panel.hidden=false;
    video.onended=null;
    video.onended=()=>{
      if(current<items.length-1) show(current+1,true);
      else {
        video.pause();
        panel.hidden=true;
        video.removeAttribute('src');
        video.load();
        if(typeof onFinish==='function') onFinish();
      }
    };
    show(0,true);
  }

  // Au clic sur « Jouer », les deux cinématiques passent avant le démarrage du jeu.
  const playButton=document.getElementById('play');
  if(playButton){
    playButton.onclick=()=>{
      playButton.blur();
      playSequence(()=>{ if(typeof start==='function') start(true); });
    };
  }

  document.getElementById('maya-cinematics')?.addEventListener('click',()=>{
    playSequence(null);
  });
  document.getElementById('maya-cinema-prev')?.addEventListener('click',()=>show(current-1,true));
  document.getElementById('maya-cinema-next')?.addEventListener('click',()=>show(current+1,true));
  document.getElementById('maya-cinema-close')?.addEventListener('click',()=>{
    video.pause(); panel.hidden=true; video.removeAttribute('src'); video.load();
  });
  video.addEventListener('ended',()=>{ if(current<items.length-1) show(current+1,true); });
})();
