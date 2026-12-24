/* Multijoueur sécurisé pour le site hébergé (validation anti-XSS, anti-pollution de prototype, reconnexion protégée). */
(()=>{
  const rawSalon=new URLSearchParams(location.search).get('salon')||'public';
  const salon=rawSalon.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,32)||'public';
  const url=`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws?salon=${encodeURIComponent(salon)}`;
  let ws=null,me=null,handler=null,state=null,wait=1000,lastSend=0;

  function cleanText(s,max=80){
    if(typeof s!=='string')return '';
    return s.replace(/[<>"'&\u0000-\u001f]/g,'').slice(0,max);
  }

  function cleanPeerData(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
    const out=Object.create(null);
    for(const[k,v]of Object.entries(raw)){
      if(k==='__proto__'||k==='constructor'||k==='prototype'||k.length>24)continue;
      if(typeof v==='number'){
        if(!Number.isFinite(v))continue;
        out[k]=Math.max(-10000,Math.min(10000,v));
      }else if(typeof v==='boolean'){
        out[k]=v;
      }else if(typeof v==='string'){
        out[k]=cleanText(v,80);
      }
    }
    return out;
  }

  function connect(){
    ws=new WebSocket(url);
    ws.onopen=()=>{wait=1000;if(state)ws.send(JSON.stringify(state))};
    ws.onmessage=e=>{
      if(typeof e.data!=='string'||e.data.length>65536)return;
      let m;try{m=JSON.parse(e.data)}catch(_){return}
      if(!m||typeof m!=='object')return;
      if(typeof m.you==='number'&&Number.isInteger(m.you))me=m.you;
      if(Array.isArray(m.peers)&&handler){
        const safePeers=[];
        for(const p of m.peers.slice(0,60)){
          if(!p||typeof p!=='object'||typeof p.id!=='number')continue;
          const presence=cleanPeerData(p.d);
          if(presence)safePeers.push({peer:p.id,sameTab:p.id===me,presence});
        }
        handler({peers:safePeers});
      }
    };
    ws.onclose=()=>{if(handler)handler({peers:[]});setTimeout(connect,wait);wait=Math.min(15000,wait*2)};
  }

  const room={
    presence(patch){
      const safePatch=cleanPeerData(patch);
      if(!safePatch)return Promise.resolve();
      state=Object.assign(state||Object.create(null),safePatch);
      const now=performance.now();
      if(ws&&ws.readyState===1&&now-lastSend>=35){
        lastSend=now;
        ws.send(JSON.stringify(state));
      }
      return Promise.resolve();
    },
    onPeers(fn){handler=fn;if(!ws)connect()}
  };
  window.claude={use:async n=>n==='room'&&location.host?room:null};
})();
