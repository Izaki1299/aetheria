/* Multijoueur pour le site hébergé : fournit la même "room" que la page Claude. */
(()=>{
  const salon=new URLSearchParams(location.search).get('salon')||'public';
  const url=`${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws?salon=${encodeURIComponent(salon)}`;
  let ws=null,me=null,handler=null,state=null,wait=1000;
  function connect(){
    ws=new WebSocket(url);
    ws.onopen=()=>{wait=1000;if(state)ws.send(JSON.stringify(state))};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
      if(m.you)me=m.you;
      if(m.peers&&handler)handler({peers:m.peers.map(p=>({peer:p.id,sameTab:p.id===me,presence:p.d}))})};
    ws.onclose=()=>{if(handler)handler({peers:[]});setTimeout(connect,wait);wait=Math.min(15000,wait*2)};
  }
  const room={
    presence(patch){state=Object.assign(state||{},patch);if(ws&&ws.readyState===1)ws.send(JSON.stringify(state));return Promise.resolve()},
    onPeers(fn){handler=fn;if(!ws)connect()}
  };
  window.claude={use:async n=>n==='room'&&location.host?room:null};
})();
