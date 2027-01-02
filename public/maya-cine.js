/* MAYA — cinématiques temps réel, ambiances (lumière, pétales, pluie) et photos */
'use strict';
(()=>{
const V=THREE.Vector3,mem=window.MEM,lieu=window.lieuMaya;
const css=document.createElement('style');css.textContent=`
#amb{position:fixed;inset:0;pointer-events:none;z-index:1;transition:background 1.2s}
#cine{position:fixed;inset:0;z-index:40;color:#fff;font-family:Nunito,system-ui,sans-serif}
#cine .b{position:absolute;left:0;right:0;height:11vh;background:#000}#cine p{position:absolute;left:8%;right:8%;bottom:13vh;text-align:center;font-size:1.05rem;line-height:1.5;text-shadow:0 2px 8px #000,0 0 3px #000;margin:0}
#cine button{position:absolute;right:12px;top:calc(11vh + 8px);font:800 .9rem Nunito,system-ui,sans-serif;color:#fff;background:#3a1c66cc;border:1px solid #ff9fe0;border-radius:10px;padding:8px 14px}
#cine .noir{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 1.2s;pointer-events:none}
#photoBtn{position:fixed;right:12px;top:42%;z-index:6;width:52px;height:52px;border-radius:50%;border:1px solid #ff9fe0;background:#2a1450cc;font-size:1.4rem;color:#fff}
#photoBtn.cible{background:#ff9fe0;box-shadow:0 0 18px #ff9fe0}
#flash{position:fixed;inset:0;background:#fff;z-index:45;pointer-events:none;opacity:0}
#pola{position:fixed;left:50%;top:18%;transform:translateX(-50%) rotate(-3deg);z-index:44;background:#fff;color:#222;padding:8px 8px 6px;box-shadow:0 8px 30px #000a;font:700 .85rem Nunito,system-ui,sans-serif;text-align:center;pointer-events:none}
#pola img{display:block;width:min(260px,60vw)}`;document.head.append(css);
const el=(t,id,p,txt)=>{const e=document.createElement(t);if(id)e.id=id;if(txt!=null)e.textContent=txt;(p||document.body).append(e);return e};
/* ---------- ambiances ---------- */
const voile=el('div','amb');
const TEINTES={quotidien:'radial-gradient(#ffb34700 40%,#ff9a3c2e)',romance:'linear-gradient(#ffd27a33,#ff7ab022)',mystere:'linear-gradient(#0b1e4a66,#2a4a8a2e)',boucle:'radial-gradient(#0000 45%,#ff4fa03a)',boss:'radial-gradient(#0000 40%,#4a1a80 130%)',fin:'linear-gradient(#ffd27a22,#0000)'};
function points(n,taille,dessin){const c=document.createElement('canvas');c.width=c.height=32;dessin(c.getContext('2d'));
  const a=new Float32Array(n*3);for(let i=0;i<a.length;i+=3){a[i]=(Math.random()-.5)*50;a[i+1]=Math.random()*18;a[i+2]=(Math.random()-.5)*50}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:taille,transparent:true,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m}
const petales=points(260,.32,x=>{x.fillStyle='#ffc4dc';x.beginPath();x.ellipse(16,16,14,8,.7,0,7);x.fill()});
const pluie=points(700,.7,x=>{x.strokeStyle='#cfe2ffcc';x.lineWidth=2;x.beginPath();x.moveTo(17,2);x.lineTo(15,30);x.stroke()});
let meteo='',sature='';
window.ambiance=(mood,pl)=>{voile.style.background=TEINTES[mood]||'transparent';
  const s=mood==='boucle'?'saturate(1.5) contrast(1.05)':mood==='mystere'?'saturate(.8)':'';if(s!==sature){sature=s;$('game').style.filter=s}
  meteo=pl?'pluie':mood==='boucle'?'fige':mood?'petales':'';petales.visible=meteo==='petales'||meteo==='fige';pluie.visible=meteo==='pluie'};
let avant=performance.now();
function chute(){requestAnimationFrame(chute);const now=performance.now(),dt=Math.min(.1,(now-avant)/1000);avant=now;if(!meteo)return;
  const m=meteo==='pluie'?pluie:petales,a=m.geometry.attributes.position;
  m.position.set(cam.position.x,Math.max(H(cam.position.x,cam.position.z),SEA)-1,cam.position.z);if(meteo==='fige')return; /* les pétales d'un jour gardé ne tombent pas */
  const v=meteo==='pluie'?22:1.1,w=meteo==='pluie'?0:1;
  for(let i=0;i<a.count;i++){let y=a.getY(i)-v*dt;if(y<0)y+=18;a.setY(i,y);if(w)a.setX(i,a.getX(i)+Math.sin(now/900+i)*dt*.9)}
  a.needsUpdate=true}
chute();
/* ---------- cinématiques ---------- */
/* plan : {l:lieu, vue:'large'|'contre'|'recul'|'orbite', d:durée, txt, qui, cloche, noir} */
window.cinematique=(plans,done)=>{
  if(flying)toggleDragon();if(cine)endDialogue();freeze(true);
  const root=el('div','cine');el('div','',root).className='b';el('div','',root).className='b';root.children[0].style.top=0;root.children[1].style.bottom=0;
  const noir=el('div','',root);noir.className='noir';const p=el('p','',root),passer=el('button','',root,'Passer ⏭');
  const acteurs={};const d={npc:'recit',plans,i:-1,t:0,root,acteurs,done};
  const plan=()=>{const q=plans[++d.i];if(!q)return endDialogue();d.t=0;p.textContent=q.txt||'';noir.style.opacity=q.noir?1:0;if(q.cloche)sonCloche();
    for(const a of Object.values(acteurs))a.g.visible=false;const[x,z]=lieu(q.l);d.c=new V(x,H(x,z),z);
    if(q.qui){const a=acteurs[q.qui]||(acteurs[q.qui]=acteurMaya(q.qui));a.g.position.copy(d.c);a.g.rotation.y=0;a.g.visible=true;scene.add(a.g)}
    hero.position.set(x,H(x,z+6),z+6);if(window.speak&&q.voix)try{speak(q.voix,q.txt,'maya',.9)}catch(e){}};
  d.tick=dt=>{const q=plans[d.i];if(!q)return;d.t+=dt;const k=Math.min(1,d.t/q.d),c=d.c;for(const a of Object.values(acteurs))animerMaya(a,time,false);
    const regard=new V(c.x,c.y+2,c.z);
    if(q.vue==='large'){const a=.6+k*.5;cam.position.set(c.x+Math.cos(a)*48,c.y+26-k*6,c.z+Math.sin(a)*48)}
    else if(q.vue==='contre'){cam.position.set(c.x+1.6-k*.8,c.y+.5,c.z+4.6-k*.8);regard.y=c.y+1.9}
    else if(q.vue==='recul'){const r=4+k*k*36;cam.position.set(c.x+r*.25,c.y+2+k*k*18,c.z+r);regard.y=c.y+1.8}
    else{const a=1.2+k*1.4;cam.position.set(c.x+Math.cos(a)*9,c.y+3.5,c.z+Math.sin(a)*9)}
    cam.lookAt(regard);if(cam.fov!==52){cam.fov=52;cam.updateProjectionMatrix()}if(d.t>q.d)plan()};
  passer.onclick=e=>{e.stopPropagation();endDialogue()};
  cine=d;plan()};
/* ---------- photos ---------- */
const btn=el('button','photoBtn',null,'📷');btn.title='Prendre une photo';btn.hidden=true;const flash=el('div','flash');
window.cibles=[];
window.photographier=()=>{composer.render();const s=R.domElement,c=document.createElement('canvas');c.width=320;c.height=Math.round(320*s.height/s.width);c.getContext('2d').drawImage(s,0,0,c.width,c.height);const url=c.toDataURL('image/jpeg',.6);
  const p=hero.position,vise=window.cibles.filter(o=>!o.pris).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  const pres=vise&&Math.hypot(vise.x-p.x,vise.z-p.z)<9,titre=pres?vise.n:'Hoshimi';
  sfx('click');flash.style.transition='none';flash.style.opacity=.9;requestAnimationFrame(()=>{flash.style.transition='opacity .6s';flash.style.opacity=0});
  const po=el('div','pola');el('img','',po).src=url;el('span','',po,titre);setTimeout(()=>po.remove(),1800);
  (mem.album||(mem.album=[])).unshift({n:titre,url});mem.album.length=Math.min(9,mem.album.length);garderMaya();if(pres)vise.pris=true;return titre};
btn.onclick=()=>{btn.blur();window.photographier()};
setInterval(()=>{btn.hidden=!playing||!!window.cine;const p=hero.position;btn.classList.toggle('cible',window.cibles.some(o=>!o.pris&&Math.hypot(o.x-p.x,o.z-p.z)<9))},300);
})();
