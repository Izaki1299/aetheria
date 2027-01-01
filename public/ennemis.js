/* Ennemis façon action-RPG anime : personnages 3D (squelette VRoid) avec masques, cornes, armes et élément.
   Un fichier models/monstres/<type>.glb garde la priorité (voir plus.js). Boss final : « Azeroth ». */
'use strict';
(()=>{
const V=THREE.Vector3,mobile=matchMedia('(pointer:coarse)').matches,MAXI=mobile?9:18,PORTEE=mobile?60:80;
/* ces modèles regardent vers -z : « devant » crée un repère retourné (visage vers +z) posé sur un os */
const devant=os=>{const g=new THREE.Group();g.rotation.y=Math.PI;os.add(g);return g};
/* type -> modèle, teintes et équipement. vol : lévite ; h : taille en mètres */
const T={
 slime:{n:'Maraudeur masqué',m:3,h:2.15,poil:'#5a3a22',habit:'#8fae6a',e:0x7dff8a,masque:.24},
 follet:{n:'Acolyte de braise',m:4,h:1.5,poil:'#ffb070',habit:'#6a1c14',e:0xff7a20,masque:.24,vol:.7},
 loup:{n:'Lame du renard blanc',m:7,h:2.2,poil:'#eaf4ff',habit:'#3c4c78',e:0x50d0ff,masque:.24,arme:.8,double:true},
 givre:{n:'Prêtresse du givre',m:7,h:2.25,poil:'#bfe8ff',habit:'#a8ccff',e:0x8fe8ff,vol:.45},
 yeti:{n:'Colosse oni des neiges',m:6,h:4.6,poil:'#dfeaff',habit:'#54607c',e:0x60d0ff,arme:1.1},
 meduse:{n:'Sorcière des marées',m:6,h:2.1,poil:'#48d8e8',habit:'#60a8d0',e:0x40e0ff,vol:1.1},
 serpent:{n:'Lancière des abysses',m:7,h:2.7,poil:'#1ad0b0',habit:'#2a6878',e:0x40ffd8,arme:1},
 champi:{n:'Sorcière des spores',m:6,h:2.2,poil:'#e86a9a',habit:'#8a4a70',e:0xff70c0},
 fee:{n:'Fée déchue',m:7,h:1.55,poil:'#c090ff',habit:'#5a3a90',e:0xc070ff,vol:1.6},
 ent:{n:'Gardien des bois anciens',m:3,h:4.6,poil:'#3a6a30',habit:'#5a4a30',e:0x70ff90,masque:.24,arme:1.1},
 diablotin:{n:'Démone écarlate',m:6,h:2,poil:'#ff3a3a',habit:'#4a0c14',e:0xff4020,vol:.6,arme:.7},
 salamandre:{n:'Duelliste des flammes',m:6,h:2.4,poil:'#ff8a20',habit:'#7a2a14',e:0xff6a10,arme:1},
 magma:{n:'Général de magma',m:3,h:4.8,poil:'#ff5a10',habit:'#2a1a18',e:0xff5a10,masque:.24,arme:1.25}
};
for(const k in T)if(KINDS[k])KINDS[k].name=T[k].n;

/* 6 : « oni » de nanami (booth.pm) ; 7 : AvatarSample_D Darkness (VRoid, CC0) */
const extra=[],chargeur=new THREE.GLTFLoader();
for(const i of[6,7])chargeur.load('models/hab'+i+'.glb',g=>extra[i]=g.scene,undefined,e=>console.warn('ennemi',i,e));
const source=i=>i<6?window.habitantsAnime.modeles[i]:extra[i]||window.habitantsAnime.modeles[i%3];
const pret=i=>i<6||!!extra[i];
const caches=new Map();
function teinter(x,d){const c=x.clone();if(/_HAIR/.test(x.name)){if(d.poil)c.color.set(d.poil)}else if(/_CLOTH/.test(x.name)){if(d.habit)c.color.set(d.habit)}
  else if(/EyeIris/i.test(x.name)){c.color.set(d.e);if(c.emissive){c.emissive.set(d.e);c.emissiveIntensity=.8}}return c}
/* construit un personnage équipé ; renvoie le groupe et les os à animer */
function fabriquer(d){const A=window.habitantsAnime,m=A.copier(source(d.m)),w=new THREE.Group(),os={};
  m.traverse(n=>{const r=n.name.match(/^J_Bip_([LR])_(UpperLeg|LowerLeg|Foot|UpperArm|LowerArm|Hand)$/);if(r)os[r[1]+r[2]]=n;
    const c=n.name.match(/^J_Bip_C_(Hips|Spine|Head|UpperChest)$/);if(c)os[c[1]]=n;
    if(!n.isMesh)return;n.frustumCulled=false;const k=n.material;
    const t=x=>{let v=caches.get(x.uuid+d.habit+d.poil+d.e);if(!v)caches.set(x.uuid+d.habit+d.poil+d.e,v=teinter(x,d));return v};n.material=Array.isArray(k)?k.map(t):t(k)});
  m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),h=d.h/(b.max.y-b.min.y);
  /* uniquement de vrais fichiers 3D : le personnage, et le masque ou le katana fournis avec le jeu */
  const out={w,os,h,arme:[]};
  if(d.masque&&os.Head)objet('masque',d.masque,devant(os.Head),o=>o.position.set(0,.075,.1));
  if(d.arme)for(const s of d.double?['L','R']:['R']){const main=os[s+'Hand'];if(!main)continue;
    objet('katana',d.arme,main,o=>o.position.set(s==='L'?-.07:.07,-.02,-.3))}
  m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;w.add(m);
  return out}
/* objet d'un fichier .glb, centré et mis à la taille voulue (grande dimension, en unités du personnage) */
const fichiers={};
function objet(nom,taille,parent,placer){
  (fichiers[nom]||(fichiers[nom]=new Promise(ok=>chargeur.load('models/plus/'+nom+'.glb',g=>ok(g.scene),undefined,()=>ok(null))))).then(src=>{if(!src)return;
    const o=src.clone(true),b=new THREE.Box3().setFromObject(o),dim=b.getSize(new V()),c=b.getCenter(new V()),grand=Math.max(dim.x,dim.y,dim.z),pivot=new THREE.Group(),porteur=new THREE.Group();
    o.position.sub(c);pivot.add(o);
    /* le katana est couché le long de +z, lame vers l'avant de la main */
    if(nom==='katana'){if(grand===dim.y)pivot.rotation.x=Math.PI/2;else if(grand===dim.x)pivot.rotation.y=Math.PI/2}
    porteur.add(pivot);porteur.scale.setScalar(taille/grand);placer(porteur);parent.add(porteur)})}

/* pose : repos, marche, garde armée et coup */
function animer(o,v,d,dt,now){
  const g=o.m.position,av=v.av||(v.av=g.clone()),dist=Math.hypot(g.x-av.x,g.z-av.z);av.copy(g);
  const vit=dist<2&&dt>0?dist/dt:0;v.vit=(v.vit||0)+(vit-(v.vit||0))*Math.min(1,dt*8);
  const a=d.vol?0:Math.min(1,v.vit/1.2),allure=Math.max(.8,Math.min(5,v.vit)),t=now/1000+(v.ph||(v.ph=Math.random()*9));
  v.t=((v.t||0)+Math.min(dist,.5)/(RIG.foulee(allure)*Math.min(d.h,3.2)))%1;const s=RIG.marche(v.t*6.28318,allure),os=v.os;
  const near=Math.hypot(hero.position.x-o.x,hero.position.z-o.z),portee=(o.shoot?20:o.r+2.2);
  if(!v.coup&&near<portee&&(v.rep=(v.rep||1)-dt)<0){v.coup=.001;v.rep=o.shoot?2.4:1.5}
  let k=0;if(v.coup){v.coup+=dt/.6;if(v.coup>=1)v.coup=0;else k=v.coup<.4?v.coup/.4:v.coup<.65?1-(v.coup-.4)/.25*2:-1+(v.coup-.65)/.35}
  for(const[c,sg]of[['L',1],['R',-1]]){
    if(os[c+'UpperLeg'])os[c+'UpperLeg'].rotation.x=d.vol?(c==='L'?.35:.05):-s['th'+c]*a+(1-a)*.05;
    if(os[c+'LowerLeg'])os[c+'LowerLeg'].rotation.x=d.vol?-(c==='L'?.9:.35):-(s['ge'+c]*a+.05);
    if(os[c+'Foot'])os[c+'Foot'].rotation.x=d.vol?.4:(s['th'+c]+s['ge'+c])*a*.6;
    const lance=c==='R'||d.double||o.shoot;
    if(os[c+'UpperArm'])os[c+'UpperArm'].rotation.set((-s['br'+c]*.8*a)-(lance?k*2.1:0),0,sg*(d.vol?.95:1.22)-(lance?sg*Math.max(0,k)*.25:0));
    if(os[c+'LowerArm'])os[c+'LowerArm'].rotation.y=-sg*((d.arme?.55:.2)+Math.max(0,k)*.5)}
  if(os.Spine)os.Spine.rotation.set(.1*a+Math.max(0,-k)*.3+Math.sin(t*1.7)*.015,k*.45,0);
  if(os.Head)os.Head.rotation.y=Math.sin(t*.7)*.12*(1-a);
  v.w.position.y=d.vol?Math.sin(t*2)*.12:s.saut*d.h*a;
}

/* ---------- boss final refait : Noctharion, roi déchu (géant anime de 26 m) ---------- */
function corps(t){const d={m:5,h:23,poil:'#efeaff',habit:'#1a0e2c',e:0xd050ff,arme:1.25};
  const v=fabriquer(d);v.d=d;t.g.add(v.w);v.w.position.y=1.5;t.v=v}
makeTitan=function(){const g=new THREE.Group(),vide=()=>new THREE.Group();
  const core=vide();core.position.set(0,19.5,2.6);g.add(core);
  /* le dragon (fichier 3D du jeu) tourne autour du roi */
  const bete=new THREE.Group();g.add(bete);
  chargeur.load('models/dragon.glb',f=>{const o=f.scene,porteur=new THREE.Group(),corps=new THREE.Group();porteur.add(o);
    if(f.animations.length){const mix=new THREE.AnimationMixer(o);mix.clipAction(f.animations[0]).play();mix.update(0);g.userData.mix=mix}
    /* modèle articulé : la taille se mesure sur les sommets déformés par le squelette */
    porteur.updateMatrixWorld(true);const pts=[],v=new V();o.traverse(n=>{if(!n.isMesh)return;n.frustumCulled=false;const p=n.geometry.attributes.position;
      for(let i=0;i<p.count;i+=7){if(n.isSkinnedMesh)n.boneTransform(i,v);else v.fromBufferAttribute(p,i);pts.push(v.clone().applyMatrix4(n.matrixWorld))}});
    const b=new THREE.Box3().setFromPoints(pts),dim=b.getSize(new V());porteur.position.sub(b.getCenter(new V()));corps.add(porteur);
    corps.scale.setScalar(22/Math.max(dim.x,dim.y,dim.z));if(dim.x>dim.z)corps.rotation.y=-Math.PI/2;corps.position.x=14;bete.add(corps)});
  const light=new THREE.PointLight(0xa040ff,2.5,90);light.position.set(0,18,10);g.add(light);
  const t={g,core,rings:[],head:vide(),arms:[[vide(),1],[vide(),-1]],wings:[],bete,light};roi=t;return t};
let roi=null;
function animerRoi(t,now){const o=story.boss;if(!t.g.parent){roi=null;return}
  if(t.g.userData.mix){t.g.userData.mix.update(Math.min(.05,(now-(t.avant||now))/1000));t.avant=now}
  if(!t.v){if(window.habitantsAnime&&window.habitantsAnime.modeles[5])corps(t);else return}
  const v=t.v,os=v.os,s=now/1000,r=Math.sin(Math.min(1,(t.roar||0)/1.1)*Math.PI);
  for(const[c,sg]of[['L',1],['R',-1]]){
    if(os[c+'UpperArm'])os[c+'UpperArm'].rotation.set(c==='R'?-r*2.6-.25:-r*.9,0,sg*(1.12-r*.45));
    if(os[c+'LowerArm'])os[c+'LowerArm'].rotation.y=-sg*(c==='R'?.5+r*.5:.3);
    if(os[c+'UpperLeg'])os[c+'UpperLeg'].rotation.x=c==='L'?.22:.02;
    if(os[c+'LowerLeg'])os[c+'LowerLeg'].rotation.x=c==='L'?-.5:-.12;
    if(os[c+'Foot'])os[c+'Foot'].rotation.x=.35}
  if(os.Spine)os.Spine.rotation.set(Math.sin(s*1.3)*.025+r*.12,-r*.2,0);
  if(os.Head)os.Head.rotation.x=r*.18;
  v.w.position.y=1.5+Math.sin(s*1.2)*.6+r*1.2;
  const phase=o&&o.titan===t?o.phase:0;t.bete.rotation.y=s*(.35+phase*.35);t.bete.position.y=13+Math.sin(s*1.4)*3;
  t.light.color.setHex(phase===2?0xff2050:0xa040ff)}

let tri=0,avant=performance.now(),vus=[];
(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,Math.max(0,(now-avant)/1000))||0;avant=now||avant;
  const A=window.habitantsAnime;if(!A||Object.keys(A.modeles).length<A.NB)return;
  if(roi)animerRoi(roi,now);
  if(now-tri>500){tri=now;const p=hero.position;
    const l=slimes.filter(o=>T[o.type]&&!o.titan&&!o.modele);
    for(const o of l)if(!o.anime){o.anime=true;const d=T[o.type];o.skin.children.forEach(c=>c.visible=false);o.flap.length=0;o.spin.length=0;
      o.shape='beast';o.hover=d.vol||0;if(!o.boss)o.name=d.n;
      /* barre de vie au-dessus de la tête */
      for(const c of o.m.children)if(c.isSprite)c.position.y=d.h+.35}
    const proches=l.filter(o=>!o.dead&&Math.hypot(o.x-p.x,o.z-p.z)<PORTEE).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,MAXI);
    for(const o of vus)if(o.perso&&!proches.includes(o))o.perso.w.visible=false;
    let neufs=0;vus=proches.filter(o=>{if(!o.perso){if(neufs>=2||!pret(T[o.type].m))return false;neufs++;o.perso=fabriquer(T[o.type]);o.skin.add(o.perso.w)}o.perso.w.visible=!o.modele;return true});
    for(const o of slimes)if(o.anime)o.m.children.forEach(c=>{if(c.isSprite)c.visible=vus.includes(o)&&!o.boss})}
  for(const o of vus)if(!o.dead&&!o.modele)animer(o,o.perso,T[o.type],dt,now);
})(avant);
})();
