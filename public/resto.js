/* Shop street food, et restaurant izakaya avec scène d'entrée animée (salle affichée à part : la cuisine reste inaccessible) */
'use strict';
(()=>{
const charger=u=>new Promise((ok,ko)=>new THREE.GLTFLoader().load(u,ok,undefined,ko));
const el=(t,css,par,txt)=>{const e=document.createElement(t);e.style.cssText=css;if(txt)e.textContent=txt;(par||document.body).appendChild(e);return e};
const BTN='font:inherit;margin:4px;padding:8px 14px;border-radius:10px;border:2px solid #ffd27f;background:#2b2450;color:#fff;cursor:pointer';
const BOITE='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(560px,92%);background:#171330ee;color:#fff;border:2px solid #ffd27f;border-radius:14px;padding:10px;text-align:center;z-index:';
/* voix enregistrées : public/voix/<nom>.mp3, .ogg ou .wav ; sinon voix du navigateur */
const NOMS={'Irasshaimase ! Bienvenue !':'bienvenue','Suivez-moi, voici votre place.':'place','Tout de suite !':'toutdesuite','Miam !':'miam','Que désirez-vous manger ?':'commande','Bonjour ! Que voulez-vous manger ?':'stand'};
let voix=null;
const synthese=t=>{try{const v=new SpeechSynthesisUtterance(t);v.lang='fr-FR';v.pitch=1.35;speechSynthesis.speak(v)}catch(e){}};
const dire=t=>{try{speechSynthesis.cancel()}catch(e){}if(voix)voix.pause();voix=null;const n=NOMS[t];if(!n)return synthese(t);
  const essayer=[...['mp3','ogg','wav']],suivant=()=>{const x=essayer.shift();if(!x)return synthese(t);const a=voix=new Audio('voix/'+n+'.'+x);a.play().catch(()=>{if(voix===a)suivant()})};suivant()};
function panneau(b,texte,choix){b.textContent='';el('p','margin:4px 0',b,texte);choix.forEach(([n,f])=>el('button',BTN,b,n).onclick=f);b.hidden=false}
/* ---------- sac de nourriture ---------- */
const PV={Takoyaki:20,Taiyaki:15,Yakitori:25,Okonomiyaki:35,Dango:15,'Ramen tonkotsu':50,Sushis:35,Gyoza:30,Tempura:35,'Matcha et dango':25};
const ICO={Takoyaki:'🐙',Taiyaki:'🐟',Yakitori:'🍢',Okonomiyaki:'🥞',Dango:'🍡','Ramen tonkotsu':'🍜',Sushis:'🍣',Gyoza:'🥟',Tempura:'🍤','Matcha et dango':'🍵'};
let sac={};try{sac=JSON.parse(localStorage.getItem('aetheria-sac'))||{}}catch(e){}
const garder=()=>{try{localStorage.setItem('aetheria-sac',JSON.stringify(sac))}catch(e){}};
const ajouter=p=>{sac[p]=Math.min(9,(sac[p]||0)+1);garder()};
const manger=p=>{if(!sac[p])return false;if(--sac[p]<1)delete sac[p];garder();hp=Math.min(maxHp(),hp+PV[p]);dire('Miam !');return true};
const fenetre=el('div',BOITE+'70');fenetre.hidden=true;
function ouvrirSac(){fenetre.textContent='';el('p','margin:4px 0',fenetre,'🎒 Mon sac · PV '+Math.ceil(hp)+' / '+maxHp());
  const l=Object.keys(sac);if(!l.length)el('p','margin:4px 0',fenetre,'Vide : achète à manger au stand ou au restaurant.');
  l.forEach(p=>el('button',BTN,fenetre,ICO[p]+' '+p+' ×'+sac[p]+' (+'+PV[p]+' PV)').onclick=()=>{manger(p);ouvrirSac()});
  el('button',BTN,fenetre,'Fermer').onclick=()=>fenetre.hidden=true;fenetre.hidden=false}
const bouton=el('button','',document.getElementById('shortcuts'),'🎒 Sac');bouton.onclick=()=>{bouton.blur();ouvrirSac()};
/* personnage VRoid : bras le long du corps, os rangés par nom */
async function fille(i,teinte){const f=await charger('models/hab'+i+'.glb'),m=f.scene,b=new THREE.Box3().setFromObject(m),h=2.3/(b.max.y-b.min.y),g=new THREE.Group(),os={};
  m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;g.add(m);
  m.traverse(n=>{n.frustumCulled=false;if(n.isMesh){n.material=[].concat(n.material).map(x=>{const c=x.clone();if(/_CLOTH/.test(x.name))c.color.set(teinte);return c});if(n.material.length===1)n.material=n.material[0]}
    const r=n.name.match(/^J_Bip_(?:([LRC])_)(UpperArm|LowerArm|UpperLeg|LowerLeg|Spine)$/);if(r)os[(r[1]==='C'?'':r[1])+r[2]]=n});
  if(os.LUpperArm)os.LUpperArm.rotation.z=1.38;if(os.RUpperArm)os.RUpperArm.rotation.z=-1.38;g.userData.os=os;return g}

/* ---------- animations : [x, z, direction pendant la pause] ---------- */
const RONDES=[[[-3.45,-5.8,1.57],[-3.45,-1.8,-1.57],[-3.45,2,1.57]],[[1.05,3,-1.57],[1.05,-1,-1.57],[1.05,-5.8,-1.57]],[[-7.7,-5.8,1.57],[-7.7,-2,1.57],[-7.7,1,1.57]],[[-5.6,-6.7,0],[-1.3,-6.7,0],[1,-6.7,0]]];
const POSTES=[[[5.45,-3,-1.57],[5.45,-.8,1.57],[5.45,1.6,-1.57]],[[7.25,1.5,1.57],[7.25,-.5,1.57],[7.25,-3.5,1.57]]];
/* déplace un personnage vers un point, jambes et bras animés ; renvoie vrai s'il marche */
function aller(g,x,z,cap,dt,t,plateau){const o=g.userData.os,dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz),marche=d>.03;
  if(marche){const p=Math.min(d,dt*1.3);g.position.x+=dx/d*p;g.position.z+=dz/d*p;cap=Math.atan2(dx,dz)}
  g.rotation.y+=Math.atan2(Math.sin(cap-g.rotation.y),Math.cos(cap-g.rotation.y))*Math.min(1,dt*8);
  const a=marche?Math.sin(t*6)*.45:0;g.position.y=marche?Math.abs(Math.cos(t*6))*.04:0;
  if(o.LUpperLeg){o.LUpperLeg.rotation.x=a;o.RUpperLeg.rotation.x=-a;o.LLowerLeg.rotation.x=-Math.max(0,-a)*1.6;o.RLowerLeg.rotation.x=-Math.max(0,a)*1.6}
  if(o.LUpperArm){o.LUpperArm.rotation.set(plateau?0:-a*.7,0,1.38);o.RUpperArm.rotation.set(plateau?0:a*.7,0,-1.38);o.LLowerArm.rotation.y=plateau?-1.5:0;o.RLowerArm.rotation.y=plateau?1.5:0}
  return marche}
const etape=(pts,t,duree)=>pts[Math.floor(t/duree)%pts.length];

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
  const cuisinieres=await Promise.all([perso(0,'#ffffff',5.45,-3,-1.57),perso(4,'#ffffff',7.25,1.5,1.57)]);
  const maille=(geo,c,par,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:.6}));m.position.set(x,y,z);par.add(m);return m};
  [0,2].forEach(n=>{const g=serveuses[n];maille(new THREE.CylinderGeometry(.3,.3,.04,20),0x5a3320,g,0,1.36,.42);maille(new THREE.SphereGeometry(.12,16,8,0,6.3,1.57,1.57),0xf4f0e8,g,.08,1.5,.42)});
  cuisinieres.forEach((g,n)=>{const bras=g.userData.os.RLowerArm;if(bras)maille(new THREE.BoxGeometry(.2,.015,.05),n?0x8a5a2b:0xd8dde2,bras,.3,0,0)});
  const vapeur=[[8.2,0],[4.4,-.8],[6.35,1.2]].flatMap(([x,z])=>[0,1,2].map(i=>{const m=maille(new THREE.SphereGeometry(.14,8,6),0xffffff,s,x,1.4,z);m.material.transparent=true;m.userData.phase=i/3;return m}));
  /* l'héroïne, assise */
  let heroine=null;const src=(await charger('models/perso.glb')).scene,parts=RIG.geometries(src.getObjectByName('DeerElf_Root_124')||src,'perso');
  const r=RIG.instance(parts,'perso',m=>{const x=m.clone();x.skinning=true;return x});RIG.pose(r,RIG.assis(),1);r.g.scale.setScalar(2.45);
  heroine=new THREE.Group();heroine.add(r.g);heroine.position.set(-2.4,-.4,3.3);heroine.rotation.y=Math.PI/2;heroine.visible=false;s.add(heroine);
  chargement.remove();
  /* un plat visible sur la table pour chaque commande */
  const servir=p=>{const y=sur(-1.5,3.3);if(p.startsWith('Ramen'))return poser('ramen',.55,-1.5,y,3.3);
    const g=new THREE.Group();g.position.set(-1.5,y,3.3);s.add(g);maille(new THREE.CylinderGeometry(.3,.24,.05,24),0xf4f0e8,g,0,.03,0);
    const c={Sushis:0xff8a65,Gyoza:0xf3d9a4,Tempura:0xe8a33d,Yakitori:0x8a4a1f,'Matcha et dango':0x8bc34a}[p];
    for(let i=0;i<5;i++)maille(new THREE.SphereGeometry(.07,12,10),c,g,Math.cos(i*1.386)*.15,.11,Math.sin(i*1.386)*.15);return g};
  /* nourriture 3D sur les tables et dans les assiettes commandées */
  const mets=async(n,x,y,z,parent=s)=>{const m=(await charger('models/'+(n.includes('/')?n:'food/'+n)+'.glb')).scene.clone(true),b=new THREE.Box3().setFromObject(m),d=b.getSize(new THREE.Vector3()),k=.45/Math.max(d.x,d.z);m.scale.setScalar(k);m.position.set(x-(b.min.x+b.max.x)/2*k,y-b.min.y*k,z-(b.min.z+b.max.z)/2*k);parent.add(m)};
  const N=['takoyaki','taiyaki','maki_roll','tempura','rice_bowl','curry_plate','dango'];
  [[-1.3,-3.8],[-1.3,-1.8],[-1.3,.2],[-1.3,2.2],[-5.6,-3.5],[-5.6,0],[3.1,-3.3]].forEach(([x,z],i)=>mets(N[i],x,sur(x,z),z).catch(()=>{}));
  /* les plats autrefois posés par terre en ville sont sur les tables */
  const TABLES=[[-1.3,-3.8],[-1.3,-1.8],[-1.3,.2],[-1.3,2.2],[-5.6,-3.5],[-5.6,0],[3.1,-3.3]];
  [51,52,54,55,59,60,62,67,71,75,77,79,80,84].forEach((m,i)=>{const[x,z]=TABLES[i%7],dz=i<7?.45:-.45;mets('plus2/m'+m,x,sur(x,z+dz),z+dz).catch(()=>{})});
  const plat={Takoyaki:['takoyaki'],Taiyaki:['plus2/m79'],'Ramen tonkotsu':['plus2/m63'],Sushis:['plus2/m61'],Gyoza:['plus2/m58'],Tempura:['tempura'],Dango:['plus2/m56'],'Matcha et dango':['plus2/m68','plus2/m56']};
  const servir3D=p=>{if(!plat[p])return servir(p);const g=new THREE.Group();g.position.set(-1.5,sur(-1.5,3.3),3.3);s.add(g);plat[p].forEach((n,i)=>mets(n,0,.02,i*.5,g).catch(e=>console.warn(n,e)));return g};
  return {ui,R3,s,cam,titre,bulle,serveuses,cuisinieres,heroine,vapeur,servir:servir3D,taille};
}
const PLACES=[[-3.6,.5],[.9,-1],[-3.6,-3.5],[.9,3]];
const PLANS=[ /* début (s), caméra, cible, texte */
 [0,[-3.6,3.4,7.5],[-2,1.4,0],'居酒屋 — Izakaya Sakura'],[5,[-3.6,2.8,4],[-1,1.4,-1],'« Irasshaimase ! » Bienvenue !'],[10,[.9,2.9,4.5],[-3,1.3,-2],'Nos serveuses : Hana, Yuki, Mei et Sora'],
 [15,[2.4,4,2],[6,1,-1],'En cuisine, les bouillons mijotent…'],[20,[1,2.6,-3],[3.2,1.3,-1],'Le ramen de la maison'],[25,[-4.6,3.8,5.5],[-1,1,-1],'Ce soir, la table est à vous.'],[30,[-3.9,3.1,5.3],[-1.5,1.2,2],'']];
const PLATS=['Ramen tonkotsu','Sushis','Gyoza','Tempura','Yakitori','Matcha et dango'];
let actif=false;
async function entrer(apres){
  if(actif)return;actif=true;const jouait=playing;playing=false;
  let S;try{S=salle||(salle=await construire())}catch(e){console.warn('restaurant',e);actif=false;playing=jouait;return}
  S.ui.hidden=false;S.heroine.visible=false;let t0=performance.now(),plan=-1,fini=false,bol=null,raf=0;
  const sortir=()=>{cancelAnimationFrame(raf);S.ui.hidden=true;if(bol)S.s.remove(bol);bol=null;speechSynthesis?.cancel();if(voix)voix.pause();voix=null;playing=jouait;apres?.();setTimeout(()=>actif=false,100)};
  S.titre.textContent='';
  const retirer=()=>{if(bol){S.s.remove(bol);bol=null}};
  const commander=()=>(dire('Que désirez-vous manger ?'),panneau(S.bulle,'Serveuse : « Que désirez-vous manger ? »',PLATS.map(p=>[ICO[p]+' '+p,()=>{retirer();bol=S.servir(p);ajouter(p);dire('Tout de suite !');
    const suite=[['Commander autre chose',commander],['Quitter le restaurant',sortir]];
    panneau(S.bulle,'« Voici votre '+p.toLowerCase()+'. Bon appétit ! » (ajouté au sac)',[['Manger maintenant (+'+PV[p]+' PV)',()=>{manger(p);retirer();panneau(S.bulle,'Miam ! PV '+Math.ceil(hp)+' / '+maxHp(),suite)}],['Garder pour plus tard',()=>{retirer();commander()}],...suite])}]).concat([['Quitter',sortir]])));
  const placer=()=>{fini=true;S.titre.textContent='';panneau(S.bulle,'Serveuse : « Suivez-moi, voici votre place. »',[['S’asseoir',()=>{S.heroine.visible=true;commander()}],['Quitter',sortir]]);dire('Suivez-moi, voici votre place.')};
  panneau(S.bulle,'',[['Passer la scène',()=>{t0-=3e4}]]);
  let avant=performance.now();
  (function image(now){raf=requestAnimationFrame(image);const h=now||performance.now(),dt=Math.min(.05,Math.max(0,(h-avant)/1000)),temps=h/1000;avant=h;const t=((now||t0)-t0)/1000,v=new THREE.Vector3(),c=new THREE.Vector3();
    let i=0;while(i<PLANS.length-1&&t>=PLANS[i+1][0])i++;const a=PLANS[i],b=PLANS[Math.min(i+1,PLANS.length-1)],k=THREE.MathUtils.smoothstep((t-a[0])/5,0,1);
    if(!fini){S.cam.position.set(...a[1]).lerp(v.set(...b[1]),k);c.set(...a[2]).lerp(v.set(...b[2]),k);if(i!==plan){plan=i;S.titre.textContent=a[3];if(i===1)dire('Irasshaimase ! Bienvenue !')}if(t>=30)placer()}
    else{S.cam.position.set(-3.9,3.1,5.3);c.set(-1.4,1.2,2.4)}
    S.cam.lookAt(c);
    const salut=t>5&&t<9?Math.sin((t-5)/4*Math.PI):0;
    S.serveuses.forEach((g,n)=>{const guide=fini&&n===0,plateau=n===0||n===2;let[x,z,cap]=guide?[-3.45,3.3,1.57]:etape(RONDES[n],temps+n*2,6);
      if(salut){x=g.position.x;z=g.position.z;cap=0}
      aller(g,x,z,cap,dt,temps+n,plateau);const o=g.userData.os;if(o.Spine)o.Spine.rotation.x=-salut*.55});
    S.cuisinieres.forEach((g,n)=>{const[x,z,cap]=etape(POSTES[n],temps+n*3,7),o=g.userData.os;
      if(!aller(g,x,z,cap,dt,temps,false)&&o.RUpperArm){const vite=n?5:13; /* l'une remue, l'autre découpe */
        o.RUpperArm.rotation.set(0,.9+Math.sin(temps*vite)*(n?.3:.06),-1.1);o.RLowerArm.rotation.y=.5+Math.cos(temps*vite)*.35;
        o.LUpperArm.rotation.set(0,-.8,1.1);o.LLowerArm.rotation.y=-.6}
      if(o.Spine)o.Spine.rotation.x=-.12});
    S.vapeur.forEach(m=>{const k=(temps*.5+m.userData.phase)%1;m.position.y=1.35+k*1.1;m.scale.setScalar(.5+k);m.material.opacity=.35*(1-k)});
    S.R3.render(S.s,S.cam)})();
}
window.entrerResto=entrer; /* appelé par ville.js quand on entre dans le grand restaurant */
/* ---------- dans la ville : le shop et la façade du restaurant ---------- */
const STREET=['Takoyaki','Taiyaki','Yakitori','Okonomiyaki','Dango'];
setTimeout(async()=>{
  const C=hero.position.clone(),pris=[],libre=()=>{for(let r=20;r<80;r+=5)for(let a=0;a<6.28;a+=.35){const x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;
    if(H(x,z)>SEA+1&&[...(window.boites||[]),...pris].every(b=>Math.hypot(b.x-x,b.z-z)>15))return{x,z,y:H(x,z),a:Math.atan2(C.x-x,C.z-z)}}return{x:C.x+30,z:C.z,y:H(C.x+30,C.z),a:0}};
  const placer=async(url,k)=>{const q=libre();pris.push(q);const g=(await charger(url)).scene.clone(true);g.position.set(q.x,q.y,q.z);g.rotation.y=q.a;g.scale.setScalar(k);scene.add(g);
    const b=new THREE.Box3().setFromObject((await charger(url)).scene),w=(b.max.x-b.min.x)*k/2*.85,d=(b.max.z-b.min.z)*k/2*.85;window.boites.push({x:q.x,z:q.z,a:q.a,w,d});
    q.devant=[q.x+Math.sin(q.a)*(d+2),q.z+Math.cos(q.a)*(d+2)];return q};
  const shop=await placer('models/shop.glb',.7),resto=await placer('models/maison0.glb',.9);
  const v=await fille(2,'#ff9ec4');/* derrière le comptoir : position dans le repère de la boutique (échelle .7) */
  const lx=1.26,lz=.2,co=Math.cos(shop.a),si=Math.sin(shop.a);v.position.set(shop.x+lx*co+lz*si,shop.y+.15,shop.z-lx*si+lz*co);v.rotation.y=shop.a;scene.add(v);
  /* elle prépare les plats : une main remue, l'autre tient le bol */
  (function cuisine(now){requestAnimationFrame(cuisine);const o=v.userData.os,t=(now||0)/1000;if(!o||!o.RUpperArm)return;
    o.RUpperArm.rotation.set(0,.9+Math.sin(t*6)*.25,-1.1);o.RLowerArm.rotation.y=.5+Math.cos(t*6)*.35;o.LUpperArm.rotation.set(0,-.8,1.1);o.LLowerArm.rotation.y=-.6})();
  const bulle=el('div',BOITE+'40');bulle.hidden=true;let pres='';window.restos={shop,resto,entrer};
  setInterval(()=>{if(actif)return;const d=q=>Math.hypot(hero.position.x-q.devant[0],hero.position.z-q.devant[1]);
    const ou=!playing||flying?'':d(shop)<5?'shop':'';if(ou===pres)return;pres=ou;bulle.hidden=true;
    if(ou==='shop'){dire('Bonjour ! Que voulez-vous manger ?');panneau(bulle,'Vendeuse : « Bonjour ! Que voulez-vous manger ? »',STREET.map(p=>[ICO[p]+' '+p,()=>{ajouter(p);panneau(bulle,'« Un '+p.toLowerCase()+', tout chaud ! » (ajouté au sac)',[['Manger maintenant',()=>{manger(p);bulle.hidden=true}],['Garder',()=>bulle.hidden=true]])}]))}},300);
},9000);
})();
document.getElementById('mm')?.insertAdjacentHTML('beforeend','<small style="position:relative;z-index:2;opacity:.6;font-size:10px">« Japanese Restaurant » par annzep (CC BY 4.0) · Izakaya Asset Pack par YumeForge (yumeforge.itch.io) · Voix : あみたろの声素材工房 (https://amitaro.net/)</small>');
