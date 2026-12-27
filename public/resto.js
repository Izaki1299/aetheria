/* Shop street food, et restaurant izakaya avec scène d'entrée animée (salle affichée à part : la cuisine reste inaccessible) */
'use strict';
(()=>{
const charger=u=>new Promise((ok,ko)=>new THREE.GLTFLoader().load(u,ok,undefined,ko));
const el=(t,css,par,txt)=>{const e=document.createElement(t);e.style.cssText=css;if(txt)e.textContent=txt;(par||document.body).appendChild(e);return e};
const BTN='font:inherit;margin:4px;padding:8px 14px;border-radius:10px;border:2px solid #ffd27f;background:#2b2450;color:#fff;cursor:pointer';
const BOITE='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(560px,92%);background:#171330ee;color:#fff;border:2px solid #ffd27f;border-radius:14px;padding:10px;text-align:center;z-index:';
const dire=t=>{try{const v=new SpeechSynthesisUtterance(t);v.lang='fr-FR';v.pitch=1.35;speechSynthesis.cancel();speechSynthesis.speak(v)}catch(e){}};
function panneau(b,texte,choix){b.textContent='';el('p','margin:4px 0',b,texte);choix.forEach(([n,f])=>el('button',BTN,b,n).onclick=f);b.hidden=false}
/* personnage VRoid : bras le long du corps, os rangés par nom */
async function fille(i,teinte){const f=await charger('models/hab'+i+'.glb'),m=f.scene,b=new THREE.Box3().setFromObject(m),h=2.3/(b.max.y-b.min.y),g=new THREE.Group(),os={};
  m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;g.add(m);
  m.traverse(n=>{n.frustumCulled=false;if(n.isMesh){n.material=[].concat(n.material).map(x=>{const c=x.clone();if(/_CLOTH/.test(x.name))c.color.set(teinte);return c});if(n.material.length===1)n.material=n.material[0]}
    const r=n.name.match(/^J_Bip_(?:([LRC])_)(UpperArm|LowerArm|Spine)$/);if(r)os[(r[1]==='C'?'':r[1])+r[2]]=n});
  if(os.LUpperArm)os.LUpperArm.rotation.z=1.25;if(os.RUpperArm)os.RUpperArm.rotation.z=-1.25;g.userData.os=os;return g}

/* ---------- salle ---------- */
let salle=null;
async function construire(){
  const ui=el('div','position:fixed;inset:0;z-index:60;background:#140d0a'),R3=new THREE.WebGLRenderer({antialias:true});R3.outputEncoding=THREE.sRGBEncoding;R3.setPixelRatio(Math.min(devicePixelRatio,1.5));ui.appendChild(R3.domElement);
  const titre=el('div','position:fixed;left:0;right:0;top:7%;text-align:center;color:#fff;font:700 26px serif;text-shadow:0 2px 8px #000;z-index:61;pointer-events:none',ui),bulle=el('div',BOITE+'62',ui);
  const chargement=el('p','position:fixed;left:0;right:0;top:45%;text-align:center;color:#ffd27f',ui,'Entrée au restaurant…');
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,200),taille=()=>{R3.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};taille();addEventListener('resize',taille);
  s.background=new THREE.Color(0x140d0a);s.add(new THREE.HemisphereLight(0xfff0dd,0x553322,.85));[[-6,5,-4],[6,5,-4],[0,5,5]].forEach(p=>{const l=new THREE.PointLight(0xffb070,.55,22);l.position.set(...p);s.add(l)});
  const noms=['counter','crate','stove','ramen','tile','light','banner','knife'],M={};
  await Promise.all(noms.map(async n=>M[n]=(await charger('models/izakaya/'+n+'.glb')).scene));
  /* pose une pièce du pack à la taille voulue, posée sur y */
  const poser=(n,t,x,y,z,ry=0)=>{const o=M[n].clone(true),g=new THREE.Group(),b=new THREE.Box3().setFromObject(o),d=b.getSize(new THREE.Vector3()),k=t/Math.max(d.x,d.y,d.z),c=b.getCenter(new THREE.Vector3());
    o.position.set(-c.x,-b.min.y,-c.z);g.add(o);g.scale.setScalar(k);g.position.set(x,y,z);g.rotation.y=ry;s.add(g);return g};
  /* la salle : « Resto ni Teo » (chaises, tables, bar, cuisine), décorée avec le pack izakaya */
  const piece=(await charger('models/maison2.glb')).scene;s.add(piece);s.updateMatrixWorld(true);
  const rayon=new THREE.Raycaster(),sur=(x,z)=>{rayon.set(new THREE.Vector3(x,2.4,z),new THREE.Vector3(0,-1,0));const h=rayon.intersectObject(piece,true)[0];return h?h.point.y:0};
  for(let x=-10;x<=10;x+=4)for(let z=-10;z<=10;z+=4){const g=poser('tile',4.02,x,5.2,z);g.rotation.x=Math.PI}
  [[-1.3,-4.8],[-1.3,-2.8],[-1.3,-.8],[-1.3,1.2],[-5.6,-4.8],[-5.6,1.2],[-5.6,-1.5]].forEach(([x,z])=>poser('ramen',.45,x+.25,sur(x+.25,z),z));
  [-4.6,-2,.6,3].forEach(z=>{poser('ramen',.45,3.1,sur(3.1,z),z);poser('knife',.4,3.4,sur(3.4,z+.7),z+.7)});
  [-7.5,-4.5,1.5].forEach(x=>poser('light',.9,x,2.7,-7.7));[-5,-1,2.6].forEach(z=>poser('light',.9,-8.6,2.7,z,Math.PI/2));
  [[-8,-7],[2.8,-6.8],[-4.6,7.4],[2.8,7.4]].forEach(([x,z])=>poser('banner',3,x,0,z));
  [[-8,3.2],[-7,3.3],[-8,2.2],[-4.4,4.6],[-3.4,4.7],[2.6,5.8]].forEach(([x,z])=>poser('crate',.85,x,0,z));poser('crate',.85,-7.6,.6,3);
  [[5,3.2],[7.3,-6.2]].forEach(([x,z])=>poser('stove',1.9,x,0,z));
  const perso=async(i,t,x,z,ry)=>{const g=await fille(i,t);g.position.set(x,0,z);g.rotation.y=ry;s.add(g);return g};
  const serveuses=await Promise.all([[1,'#ff8a8a'],[2,'#8ab4ff'],[1,'#c79bff'],[2,'#ffd27f']].map(([i,t],n)=>perso(i,t,PLACES[n][0],PLACES[n][1],0)));
  const cuisinieres=await Promise.all([perso(0,'#ffffff',5,-1,-1.57),perso(4,'#ffffff',7,1.5,-1.57)]);
  /* l'héroïne, assise */
  let heroine=null;const src=(await charger('models/perso.glb')).scene,parts=RIG.geometries(src.getObjectByName('DeerElf_Root_124')||src,'perso');
  const r=RIG.instance(parts,'perso',m=>{const x=m.clone();x.skinning=true;return x});RIG.pose(r,RIG.assis(),1);r.g.scale.setScalar(2.45);
  heroine=new THREE.Group();heroine.add(r.g);heroine.position.set(-2.4,-.4,3.3);heroine.rotation.y=Math.PI/2;heroine.visible=false;s.add(heroine);
  chargement.remove();
  return {ui,R3,s,cam,titre,bulle,serveuses,cuisinieres,heroine,poser,taille};
}
const PLACES=[[-3.6,.5],[.9,-1],[-3.6,-3.5],[.9,3]];
const PLANS=[ /* début (s), caméra, cible, texte */
 [0,[-3.6,3.4,7.5],[-2,1.4,0],'居酒屋 — Izakaya Sakura'],[5,[-3.6,2.8,4],[-1,1.4,-1],'« Irasshaimase ! » Bienvenue !'],[10,[.9,2.9,4.5],[-3,1.3,-2],'Nos serveuses : Hana, Yuki, Mei et Sora'],
 [15,[2.4,4,2],[6,1,-1],'En cuisine, les bouillons mijotent…'],[20,[1,2.6,-3],[3.2,1.3,-1],'Le ramen de la maison'],[25,[-4.6,3.8,5.5],[-1,1,-1],'Ce soir, la table est à vous.'],[30,[-3.9,3.1,5.3],[-1.5,1.2,2],'']];
const PLATS=['Ramen tonkotsu','Sushis','Gyoza','Tempura','Yakitori','Matcha et dango'];
let actif=false;
async function entrer(){
  if(actif)return;actif=true;const jouait=playing;playing=false;
  let S;try{S=salle||(salle=await construire())}catch(e){console.warn('restaurant',e);actif=false;playing=jouait;return}
  S.ui.hidden=false;S.heroine.visible=false;let t0=performance.now(),plan=-1,fini=false,bol=null,raf=0;
  const sortir=()=>{cancelAnimationFrame(raf);S.ui.hidden=true;if(bol)S.s.remove(bol);speechSynthesis?.cancel();playing=jouait;setTimeout(()=>actif=false,100)};
  const commander=()=>panneau(S.bulle,'Serveuse : « Que désirez-vous manger ? »',PLATS.map(p=>[p,()=>{if(bol){S.s.remove(bol);bol=null}if(p.startsWith('Ramen'))bol=S.poser('ramen',.55,-1.5,1,3.3);
    dire('Tout de suite !');panneau(S.bulle,'« Voici votre '+p.toLowerCase()+'. Bon appétit ! »',[['Commander autre chose',commander],['Quitter le restaurant',sortir]])}]).concat([['Quitter',sortir]]));
  const placer=()=>{fini=true;S.titre.textContent='';panneau(S.bulle,'Serveuse : « Suivez-moi, voici votre place. »',[['S’asseoir',()=>{S.heroine.visible=true;commander()}],['Quitter',sortir]]);dire('Suivez-moi, voici votre place.')};
  panneau(S.bulle,'',[['Passer la scène',()=>{t0-=3e4}]]);
  (function image(now){raf=requestAnimationFrame(image);const t=((now||t0)-t0)/1000,v=new THREE.Vector3(),c=new THREE.Vector3();
    let i=0;while(i<PLANS.length-1&&t>=PLANS[i+1][0])i++;const a=PLANS[i],b=PLANS[Math.min(i+1,PLANS.length-1)],k=THREE.MathUtils.smoothstep((t-a[0])/5,0,1);
    if(!fini){S.cam.position.set(...a[1]).lerp(v.set(...b[1]),k);c.set(...a[2]).lerp(v.set(...b[2]),k);if(i!==plan){plan=i;S.titre.textContent=a[3];if(i===1)dire('Irasshaimase ! Bienvenue !')}if(t>=30)placer()}
    else{S.cam.position.set(-3.9,3.1,5.3);c.set(-1.4,1.2,2.4)}
    S.cam.lookAt(c);
    S.serveuses.forEach((g,n)=>{const o=g.userData.os,salut=t>5&&t<9?Math.sin((t-5)/4*Math.PI):0;if(o.Spine)o.Spine.rotation.x=-salut*.55;
      const guide=fini&&n===1;g.position.x+=((guide?-3.6:PLACES[n][0])-g.position.x)*.03;g.position.z+=((guide?3.3:PLACES[n][1])-g.position.z)*.03;g.rotation.y=guide?1.57:Math.sin(t+n)*.12});
    S.cuisinieres.forEach((g,n)=>{const o=g.userData.os;if(o.RUpperArm){o.RUpperArm.rotation.set(0,.9+Math.sin(t*5+n)*.3,-1.1)}});
    S.R3.render(S.s,S.cam)})();
}
/* ---------- dans la ville : le shop et la façade du restaurant ---------- */
const STREET=['Takoyaki','Taiyaki','Yakitori','Okonomiyaki','Dango'];
setTimeout(async()=>{
  const C=hero.position.clone(),pris=[],libre=()=>{for(let r=20;r<80;r+=5)for(let a=0;a<6.28;a+=.35){const x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;
    if(H(x,z)>SEA+1&&[...(window.boites||[]),...pris].every(b=>Math.hypot(b.x-x,b.z-z)>15))return{x,z,y:H(x,z),a:Math.atan2(C.x-x,C.z-z)}}return{x:C.x+30,z:C.z,y:H(C.x+30,C.z),a:0}};
  const placer=async(url,k)=>{const q=libre();pris.push(q);const g=(await charger(url)).scene.clone(true);g.position.set(q.x,q.y,q.z);g.rotation.y=q.a;g.scale.setScalar(k);scene.add(g);
    const b=new THREE.Box3().setFromObject((await charger(url)).scene),w=(b.max.x-b.min.x)*k/2*.85,d=(b.max.z-b.min.z)*k/2*.85;window.boites.push({x:q.x,z:q.z,a:q.a,w,d});
    q.devant=[q.x+Math.sin(q.a)*(d+2),q.z+Math.cos(q.a)*(d+2)];return q};
  const shop=await placer('models/shop.glb',.7),resto=await placer('models/maison0.glb',.9);
  const v=await fille(2,'#ff9ec4');v.position.set(shop.devant[0]+1.5,H(...shop.devant),shop.devant[1]);v.rotation.y=shop.a;scene.add(v);
  const bulle=el('div',BOITE+'40');bulle.hidden=true;let pres='';window.restos={shop,resto,entrer};
  setInterval(()=>{if(actif)return;const d=q=>Math.hypot(hero.position.x-q.devant[0],hero.position.z-q.devant[1]);
    const ou=!playing||flying?'':d(shop)<5?'shop':d(resto)<3.5?'porte':'';if(ou===pres)return;pres=ou;bulle.hidden=true;
    if(ou==='shop'){dire('Bonjour ! Que voulez-vous manger ?');panneau(bulle,'Vendeuse : « Bonjour ! Que voulez-vous manger ? »',STREET.map(p=>[p,()=>panneau(bulle,'« Un '+p.toLowerCase()+', tout chaud ! Bon appétit ! »',[['Merci',()=>bulle.hidden=true]])]))}
    if(ou==='porte')panneau(bulle,'🏮 Porte de l’izakaya',[['Entrer',()=>{bulle.hidden=true;entrer()}]]);},300);
},9000);
})();
document.getElementById('mm')?.insertAdjacentHTML('beforeend','<small style="position:relative;z-index:2;opacity:.6;font-size:10px">« Japanese Restaurant » par annzep (CC BY 4.0) · Izakaya Asset Pack par YumeForge (yumeforge.itch.io)</small>');
