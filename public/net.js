/* Synchronisation multijoueur sécurisée + Interface Modérateur Extrême (Chef) avec sauvegarde de session */
(()=>{
const CLEAN_KEYS=new Set(['__proto__','constructor','prototype']);
const STORAGE_KEY='aetheria_chef_pass_v1';

function getSavedChefPass(){
  try{return localStorage.getItem(STORAGE_KEY)||'';}catch(e){return '';}
}
function setSavedChefPass(pass){
  try{
    if(pass)localStorage.setItem(STORAGE_KEY,pass);
    else localStorage.removeItem(STORAGE_KEY);
  }catch(e){}
}

function cleanPeerData(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const out={};
  for(const[k,v]of Object.entries(raw)){
    if(CLEAN_KEYS.has(k)||typeof k!=='string'||k.length>32)continue;
    if(typeof v==='number'&&Number.isFinite(v)){
      out[k]=Math.max(-10000,Math.min(10000,v));
    }else if(typeof v==='boolean'){
      out[k]=v;
    }else if(typeof v==='string'){
      out[k]=v.replace(/[\u0000-\u001F\u007F<>"'&]/g,'').slice(0,48);
    }
  }
  return out;
}

/* ============================================================================
   1. INTERFACE MODÉRATEUR EXTRÊME (CHEF)
   ============================================================================ */
let wsRef=null,isChef=false,panelOpen=false,playersList=[],roomLocked=false,bannedTotal=0;
let isFrozenByChef=false,pendingPassAttempt='',lastPendingCmd=null;

function showGiantBanner(msg,color='#ffd166'){
  if(!document.body)return;
  let banner=document.getElementById('aetheria-chef-banner');
  if(!banner){
    banner=document.createElement('div');
    banner.id='aetheria-chef-banner';
    Object.assign(banner.style,{
      position:'fixed',top:'14%',left:'50%',transform:'translateX(-50%)',
      background:'linear-gradient(135deg, rgba(15,18,34,0.94), rgba(45,20,75,0.94))',
      border:'2px solid '+color,borderRadius:'14px',padding:'14px 28px',
      color:'#fff',fontFamily:'system-ui, sans-serif',fontWeight:'800',
      fontSize:'20px',letterSpacing:'0.5px',zIndex:'999999',
      boxShadow:'0 10px 35px rgba(0,0,0,0.65)',textAlign:'center',
      pointerEvents:'none',transition:'opacity 0.35s ease'
    });
    document.body.appendChild(banner);
  }
  banner.style.borderColor=color;
  banner.textContent=msg;
  banner.style.opacity='1';
  clearTimeout(banner._timer);
  banner._timer=setTimeout(()=>{banner.style.opacity='0';},4500);
}

function showBlockedScreen(title,reason){
  if(!document.body)return;
  const overlay=document.createElement('div');
  Object.assign(overlay.style,{
    position:'fixed',inset:'0',background:'rgba(8,10,18,0.97)',
    display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
    color:'#fff',fontFamily:'system-ui, sans-serif',zIndex:'1000000',padding:'24px',textAlign:'center'
  });
  const h1=document.createElement('h1');
  h1.textContent=title;
  h1.style.color='#ff4d6d';
  h1.style.fontSize='34px';
  h1.style.marginBottom='12px';
  const p=document.createElement('p');
  p.textContent=reason||'Décision du Chef du serveur.';
  p.style.fontSize='18px';
  p.style.color='#cbd5e1';
  overlay.append(h1,p);
  document.body.appendChild(overlay);
}

function sendAdminCmd(cmd,extra){
  if(!wsRef||wsRef.readyState!==1)return;
  const savedPass=getSavedChefPass();
  lastPendingCmd={cmd,extra};
  const payload=Object.assign({t:'admin_cmd',cmd:cmd,pass:savedPass},extra||{});
  wsRef.send(JSON.stringify(payload));
}

function buildChefUI(){
  if(!document.body||document.getElementById('chef-mod-btn'))return;

  const btn=document.createElement('button');
  btn.id='chef-mod-btn';
  btn.textContent='👑 Chef';
  Object.assign(btn.style,{
    position:'fixed',top:'12px',right:'12px',zIndex:'99990',
    background:'linear-gradient(135deg,#1e1b4b,#4c1d95)',color:'#fde047',
    border:'1.5px solid #facc15',borderRadius:'10px',padding:'7px 14px',
    fontWeight:'700',fontSize:'13px',cursor:'pointer',
    boxShadow:'0 4px 14px rgba(0,0,0,0.45)',fontFamily:'system-ui,sans-serif'
  });
  document.body.appendChild(btn);

  const panel=document.createElement('div');
  panel.id='chef-mod-panel';
  Object.assign(panel.style,{
    position:'fixed',top:'52px',right:'12px',width:'390px',maxHeight:'82vh',
    overflowY:'auto',zIndex:'99995',display:'none',
    background:'rgba(13,16,30,0.96)',color:'#f8fafc',
    border:'2px solid #facc15',borderRadius:'14px',padding:'16px',
    fontFamily:'system-ui,sans-serif',boxShadow:'0 16px 48px rgba(0,0,0,0.75)'
  });
  document.body.appendChild(panel);

  function renderPanel(){
    panel.innerHTML='';
    const header=document.createElement('div');
    Object.assign(header.style,{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px',borderBottom:'1px solid rgba(250,204,21,0.3)',paddingBottom:'8px'});
    const title=document.createElement('span');
    title.textContent='👑 MODÉRATEUR EXTRÊME (CHEF)';
    title.style.fontWeight='800';
    title.style.color='#fde047';
    title.style.fontSize='14px';
    const closeBtn=document.createElement('button');
    closeBtn.textContent='✕';
    Object.assign(closeBtn.style,{background:'transparent',border:'none',color:'#94a3b8',fontSize:'16px',cursor:'pointer'});
    closeBtn.onclick=()=>{panelOpen=false;panel.style.display='none';};
    header.append(title,closeBtn);
    panel.appendChild(header);

    if(!isChef){
      const info=document.createElement('p');
      info.textContent='Entrez le mot de passe Chef pour débloquer les pouvoirs d’administration (sauvegardé automatiquement) :';
      info.style.fontSize='12.5px';
      info.style.color='#cbd5e1';
      info.style.marginBottom='10px';

      const input=document.createElement('input');
      input.type='password';
      input.placeholder='Mot de passe Chef...';
      input.value=getSavedChefPass();
      Object.assign(input.style,{
        width:'100%',boxSizing:'border-box',padding:'9px 12px',borderRadius:'8px',
        border:'1px solid #475569',background:'#0f172a',color:'#fff',marginBottom:'10px',fontSize:'13px'
      });

      const loginBtn=document.createElement('button');
      loginBtn.textContent='🔓 Activer le Mode Chef';
      Object.assign(loginBtn.style,{
        width:'100%',padding:'9px',borderRadius:'8px',border:'none',
        background:'linear-gradient(135deg,#eab308,#ca8a04)',color:'#090d16',
        fontWeight:'800',cursor:'pointer',fontSize:'13px'
      });
      const doAuth=()=>{
        const cleanPass=input.value.trim();
        if(!cleanPass)return;
        pendingPassAttempt=cleanPass;
        if(wsRef&&wsRef.readyState===1){
          wsRef.send(JSON.stringify({t:'admin_auth',pass:cleanPass}));
        }else{
          setSavedChefPass(cleanPass);
          showGiantBanner('⏳ Reconnexion au serveur...','#f97316');
        }
      };
      loginBtn.onclick=doAuth;
      input.onkeydown=e=>{if(e.key==='Enter')doAuth();};
      panel.append(info,input,loginBtn);
      return;
    }

    const globalTitle=document.createElement('div');
    globalTitle.textContent='⚡ POUVOIRS GLOBAUX DU SERVEUR';
    Object.assign(globalTitle.style,{fontSize:'11px',fontWeight:'700',color:'#94a3b8',marginBottom:'8px'});
    panel.appendChild(globalTitle);

    const grid=document.createElement('div');
    Object.assign(grid.style,{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px',marginBottom:'12px'});

    function makeActionBtn(label,bg,onClick){
      const b=document.createElement('button');
      b.textContent=label;
      Object.assign(b.style,{
        padding:'7px 8px',borderRadius:'8px',border:'none',background:bg,
        color:'#fff',fontWeight:'700',fontSize:'11.5px',cursor:'pointer'
      });
      b.onclick=onClick;
      return b;
    }

    grid.append(
      makeActionBtn('🌀 Rassembler tous','#2563eb',()=>sendAdminCmd('tp_all')),
      makeActionBtn(roomLocked?'🔓 Déverrouiller salon':'🔒 Verrouiller salon',roomLocked?'#16a34a':'#d97706',()=>sendAdminCmd('toggle_lock')),
      makeActionBtn('🔄 Actualiser liste','#475569',()=>sendAdminCmd('list')),
      makeActionBtn(`🕊️ Débannir IP (${bannedTotal})`,'#0d9488',()=>{sendAdminCmd('unban_all');sendAdminCmd('list');})
    );
    panel.appendChild(grid);

    const annBox=document.createElement('div');
    Object.assign(annBox.style,{display:'flex',gap:'6px',marginBottom:'14px'});
    const annInput=document.createElement('input');
    annInput.type='text';
    annInput.placeholder='Annonce géante à tous les joueurs...';
    Object.assign(annInput.style,{
      flex:'1',padding:'7px 10px',borderRadius:'8px',border:'1px solid #475569',
      background:'#0f172a',color:'#fff',fontSize:'12px'
    });
    const annBtn=makeActionBtn('📢 Diffuser','#7c3aed',()=>{
      if(annInput.value.trim()){
        sendAdminCmd('announce',{text:annInput.value.trim()});
        annInput.value='';
      }
    });
    annBox.append(annInput,annBtn);
    panel.appendChild(annBox);

    const listTitle=document.createElement('div');
    listTitle.textContent=`👥 JOUEURS EN LIGNE (${playersList.length})`;
    Object.assign(listTitle.style,{fontSize:'11px',fontWeight:'700',color:'#94a3b8',marginBottom:'8px'});
    panel.appendChild(listTitle);

    playersList.forEach(p=>{
      const card=document.createElement('div');
      Object.assign(card.style,{
        background:'rgba(30,41,59,0.75)',border:'1px solid rgba(148,163,184,0.2)',
        borderRadius:'10px',padding:'9px',marginBottom:'8px'
      });

      const topRow=document.createElement('div');
      Object.assign(topRow.style,{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'6px'});
      const nameSpan=document.createElement('span');
      nameSpan.textContent=(p.isAdmin?'👑 ':'')+p.name+' (#'+p.id+')';
      nameSpan.style.fontWeight='700';
      nameSpan.style.fontSize='12.5px';
      nameSpan.style.color=p.isAdmin?'#fde047':'#f1f5f9';

      const posSpan=document.createElement('span');
      posSpan.textContent=`[${p.x}, ${p.z}]`;
      posSpan.style.fontSize='11px';
      posSpan.style.color='#94a3b8';
      topRow.append(nameSpan,posSpan);
      card.appendChild(topRow);

      if(!p.isAdmin){
        const acts=document.createElement('div');
        Object.assign(acts.style,{display:'flex',flexWrap:'wrap',gap:'4px'});
        acts.append(
          makeActionBtn('👢 Virer','#ea580c',()=>{sendAdminCmd('kick',{target:p.id});setTimeout(()=>sendAdminCmd('list'),200);}),
          makeActionBtn('🔨 Bannir IP','#dc2626',()=>{sendAdminCmd('ban',{target:p.id});setTimeout(()=>sendAdminCmd('list'),200);}),
          makeActionBtn(p.frozen?'🔥 Libérer':'❄️ Figer','#0284c7',()=>sendAdminCmd('freeze',{target:p.id})),
          makeActionBtn('🌩️ Foudroyer','#9333ea',()=>sendAdminCmd('smite',{target:p.id})),
          makeActionBtn('🧲 Amener ici','#059669',()=>sendAdminCmd('tp_to_me',{target:p.id}))
        );
        card.appendChild(acts);
      }
      panel.appendChild(card);
    });

    const logoutBtn=document.createElement('button');
    logoutBtn.textContent='🚪 Verrouiller / Oublier le mot de passe Chef';
    Object.assign(logoutBtn.style,{
      width:'100%',marginTop:'8px',padding:'7px',borderRadius:'8px',
      border:'1px solid #475569',background:'transparent',color:'#94a3b8',
      fontSize:'11px',cursor:'pointer'
    });
    logoutBtn.onclick=()=>{
      setSavedChefPass('');
      isChef=false;
      pendingPassAttempt='';
      renderPanel();
    };
    panel.appendChild(logoutBtn);
  }

  window._refreshChefPanel=renderPanel;

  const togglePanel=()=>{
    panelOpen=!panelOpen;
    panel.style.display=panelOpen?'block':'none';
    if(panelOpen){
      renderPanel();
      if(isChef)sendAdminCmd('list');
    }
  };
  btn.onclick=togglePanel;
  window.addEventListener('keydown',e=>{
    if(e.key==='F9'){e.preventDefault();togglePanel();}
  });
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildChefUI);
else buildChefUI();

/* ============================================================================
   2. CONNEXION MULTIJOUEUR SÉCURISÉE + RÉ-AUTHENTIFICATION AUTO RENDER
   ============================================================================ */
if(location.protocol==='file:')return;
const rawSalon=new URLSearchParams(location.search).get('salon')||'monde';
const salon=rawSalon.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24)||'monde';
const proto=location.protocol==='https:'?'wss:':'ws:';
const pairs=new Map();
let ws,dernier=0,deco=1000;

function envoyer(obj){
  if(ws&&ws.readyState===1){
    try{ws.send(JSON.stringify(obj));}catch(e){}
  }
}

function majPair(id,d){
  if(typeof id!=='string'||id.length>24||pairs.size>40)return;
  const clean=cleanPeerData(d);
  if(!clean)return;
  let p=pairs.get(id);
  if(!p){
    if(typeof creerPerso!=='function'||typeof scene==='undefined')return;
    const look={
      peau:clean.peau||0,
      cheveux:clean.cheveux||0,
      yeux:clean.yeux||0,
      tenue:clean.tenue||0
    };
    const g=creerPerso(look);
    scene.add(g);
    p={g,cible:new THREE.Vector3(clean.x||0,clean.y||0,clean.z||0),ry:clean.ry||0,t:0};
    g.position.copy(p.cible);
    pairs.set(id,p);
  }
  if(typeof clean.x==='number'&&typeof clean.y==='number'&&typeof clean.z==='number'){
    p.cible.set(clean.x,clean.y,clean.z);
  }
  if(typeof clean.ry==='number')p.ry=clean.ry;
  p.t=performance.now();
}

function retirerPair(id){
  const p=pairs.get(id);
  if(p){
    if(typeof scene!=='undefined')scene.remove(p.g);
    pairs.delete(id);
  }
}

function connecter(){
  try{
    const wsUrl=proto+'//'+location.host+'/?salon='+encodeURIComponent(salon);
    ws=new WebSocket(wsUrl);
  }catch(e){
    setTimeout(connecter,2000);
    return;
  }
  wsRef=ws;
  ws.onopen=()=>{
    deco=1000;
    const saved=getSavedChefPass();
    if(saved){
      pendingPassAttempt=saved;
      envoyer({t:'admin_auth',pass:saved,silent:true});
    }
    if(typeof hero!=='undefined'&&hero){
      envoyer({t:'state',d:{
        x:+hero.position.x.toFixed(2),
        y:+hero.position.y.toFixed(2),
        z:+hero.position.z.toFixed(2),
        ry:+hero.rotation.y.toFixed(2)
      }});
    }
  };
  ws.onmessage=e=>{
    if(typeof e.data!=='string'||e.data.length>16384)return;
    let m;
    try{m=JSON.parse(e.data);}catch(err){return;}
    if(!m||typeof m!=='object')return;

    if(m.t==='state')majPair(m.id,m.d);
    else if(m.t==='leave')retirerPair(m.id);
    else if(m.t==='admin_ok'){
      isChef=true;
      if(pendingPassAttempt)setSavedChefPass(pendingPassAttempt);
      roomLocked=!!m.locked;
      bannedTotal=m.bannedCount||0;
      playersList=Array.isArray(m.players)?m.players:[];
      if(!m.silent)showGiantBanner('👑 Mode Modérateur Extrême activé !','#fde047');
      if(window._refreshChefPanel)window._refreshChefPanel();
      if(lastPendingCmd){
        const c=lastPendingCmd;
        lastPendingCmd=null;
        sendAdminCmd(c.cmd,c.extra);
      }
    }else if(m.t==='admin_reauth'){
      const saved=getSavedChefPass();
      if(saved){
        envoyer({t:'admin_auth',pass:saved,silent:true});
      }else{
        isChef=false;
        if(window._refreshChefPanel)window._refreshChefPanel();
      }
    }else if(m.t==='admin_err'){
      isChef=false;
      setSavedChefPass('');
      showGiantBanner('⛔ '+(m.msg||'Mot de passe Chef incorrect'),'#ff4d6d');
      if(window._refreshChefPanel)window._refreshChefPanel();
    }else if(m.t==='admin_players'){
      roomLocked=!!m.locked;
      bannedTotal=m.bannedCount||0;
      playersList=Array.isArray(m.players)?m.players:[];
      if(window._refreshChefPanel)window._refreshChefPanel();
    }else if(m.t==='mod_announce'){
      showGiantBanner(String(m.text||''),'#fde047');
    }else if(m.t==='mod_action'){
      if(m.action==='kick'){
        showBlockedScreen('👢 VOUS AVEZ ÉTÉ EXPULSÉ',m.reason);
      }else if(m.action==='ban'){
        showBlockedScreen('🔨 VOUS AVEZ ÉTÉ BANNI',m.reason);
      }else if(m.action==='freeze'){
        isFrozenByChef=true;
        showGiantBanner('❄️ Vous avez été figé par le Chef !','#38bdf8');
      }else if(m.action==='unfreeze'){
        isFrozenByChef=false;
        showGiantBanner('🔥 Le Chef vous a libéré !','#4ade80');
      }else if(m.action==='smite'){
        showGiantBanner('🌩️ LE CHEF VOUS A FOUDROYÉ !','#c084fc');
        if(typeof hero!=='undefined'&&hero)hero.position.y+=6;
      }else if(m.action==='tp'&&typeof m.x==='number'&&typeof m.z==='number'){
        if(typeof hero!=='undefined'&&hero){
          hero.position.set(m.x,typeof m.y==='number'?m.y:hero.position.y,m.z);
        }
        showGiantBanner('🌀 Téléporté par le Chef !','#60a5fa');
      }
    }
  };
  ws.onclose=()=>{
    for(const id of [...pairs.keys()])retirerPair(id);
    setTimeout(connecter,deco);
    deco=Math.min(deco*2,15000);
  };
  ws.onerror=()=>{try{ws.close();}catch(e){}};
}
connecter();

let posGelee=null;
(function boucle(){
  requestAnimationFrame(boucle);
  const now=performance.now();

  if(isFrozenByChef&&typeof hero!=='undefined'&&hero){
    if(!posGelee)posGelee=hero.position.clone();
    hero.position.copy(posGelee);
  }else{
    posGelee=null;
  }

  for(const p of pairs.values()){
    p.g.position.lerp(p.cible,.25);
    p.g.rotation.y=p.ry;
  }
  if(now-dernier>60&&typeof hero!=='undefined'&&hero){
    dernier=now;
    const etat={
      x:+hero.position.x.toFixed(2),
      y:+hero.position.y.toFixed(2),
      z:+hero.position.z.toFixed(2),
      ry:+hero.rotation.y.toFixed(2)
    };
    try{
      if(typeof playerName==='string'&&playerName)etat.name=playerName;
      if(typeof nomJoueur==='string'&&nomJoueur)etat.name=nomJoueur;
    }catch(e){}
    try{
      if(typeof apparence!=='undefined'&&apparence&&typeof apparence==='object'){
        for(const k of['peau','cheveux','yeux','tenue']){
          if(apparence[k]!==undefined)etat[k]=apparence[k];
        }
      }
    }catch(e){}
    envoyer({t:'state',d:etat});
  }
})();
})();
