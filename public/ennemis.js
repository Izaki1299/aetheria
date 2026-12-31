/* Ennemis façon action-RPG anime : personnages 3D (squelette VRoid) avec masques, cornes, armes et élément.
   Un fichier models/monstres/<type>.glb garde la priorité (voir plus.js). Boss final : « Azeroth ». */
'use strict';
(()=>{
const V=THREE.Vector3,mobile=matchMedia('(pointer:coarse)').matches,MAXI=mobile?9:18,PORTEE=mobile?60:80;
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));
const lum=(c,i=1.6)=>std(c,{emissive:c,emissiveIntensity:i,roughness:.3});
const M=(geo,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(p)p.add(o);return o};
const cone=(r,h,n=8)=>new THREE.ConeGeometry(r,h,n),cyl_=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),
  boule=r=>new THREE.SphereGeometry(r,18,14),cube=(a,b,c)=>new THREE.BoxGeometry(a,b,c),tore=(r,t,a=6.2832)=>new THREE.TorusGeometry(r,t,8,32,a),gemme=r=>new THREE.OctahedronGeometry(r);
const metal=std(0x3a3f52,{metalness:.8,roughness:.35}),or_=std(0xc9a24a,{metalness:.85,roughness:.3}),bois=std(0x5a3a24,{roughness:.9}),
  noir=std(0x14101c,{roughness:.5}),os_=std(0xece4d4,{roughness:.5}),rouge=std(0xa81e2e);

/* ces modèles regardent vers -z : « devant » crée un repère retourné (visage vers +z) posé sur un os */
const devant=os=>{const g=new THREE.Group();g.rotation.y=Math.PI;os.add(g);return g};
/* masques et coiffes (repère : la tête, visage vers +z) */
function masque(p,fond,trait,oreilles){const g=new THREE.Group();g.position.set(0,.085,.105);p.add(g);
  const f=M(boule(.105),std(fond,{roughness:.55}),0,0,0,g);f.scale.set(1,1.12,.42);
  for(const s of[-1,1]){M(boule(.022),lum(trait,2.2),s*.038,.018,.04,g).scale.set(1.3,.55,.5);M(cube(.012,.075,.008),std(trait),s*.066,-.02,.034,g).rotation.z=s*.5;
    if(oreilles){const o=M(cone(.038,.11,4),std(fond),s*.072,.135,0,g);o.rotation.z=-s*.35}}
  return g}
const cornes=(p,c,n=1)=>{for(const s of[-1,1])for(let i=0;i<n;i++){const o=M(cone(.028-i*.007,.2-i*.06,8),c,s*(.07+i*.04),.22-i*.035,.02,p);o.rotation.set(-.15,0,-s*(.45+i*.35))}};
const couronne=(p,m,g)=>{M(tore(.095,.012),m,0,.2,0,p).rotation.x=Math.PI/2;for(let i=0;i<7;i++){const a=i*.897;M(cone(.018,i%2?.08:.13,5),g,Math.sin(a)*.095,.25,Math.cos(a)*.095,p)}};
const chapeau=(p,c,g)=>{M(cyl_(.3,.32,.015,24),c,0,.19,-.01,p);const k=M(cone(.15,.34,18),c,0,.36,-.03,p);k.rotation.x=-.25;M(tore(.14,.018),g,0,.21,-.01,p).rotation.x=Math.PI/2};
const capuche=(p,c)=>{const h=M(new THREE.SphereGeometry(.17,20,14,0,6.2832,0,2),c,0,.095,-.025,p);h.rotation.x=-.55;h.scale.set(1,1.1,1.1)};

/* armes (repère : la poignée à l'origine, lame vers +y) */
const armes={
  massue(c){const g=new THREE.Group();M(cyl_(.025,.032,.55),bois,0,.2,0,g);M(cyl_(.1,.05,.36),bois,0,.62,0,g);for(let i=0;i<8;i++){const a=i*.785;M(cone(.022,.08,5),c,Math.cos(a)*.1,.66+(i%2)*.08,Math.sin(a)*.1,g).rotation.set(Math.sin(a)*1.57,0,-Math.cos(a)*1.57)}return g},
  dague(c){const g=new THREE.Group();M(cyl_(.018,.018,.13),noir,0,0,0,g);M(cube(.1,.022,.035),or_,0,.075,0,g);const l=M(cone(.035,.36,4),c,0,.27,0,g);l.scale.z=.3;return g},
  katana(c){const g=new THREE.Group();M(cyl_(.018,.02,.24),noir,0,-.02,0,g);M(cyl_(.055,.055,.014),or_,0,.11,0,g);M(cube(.035,.78,.008),metal,0,.51,0,g);M(cube(.012,.78,.012),c,.022,.51,0,g);return g},
  epee(c){const g=new THREE.Group();M(cyl_(.03,.03,.3),noir,0,0,0,g);M(cube(.34,.05,.06),or_,0,.18,0,g);M(cube(.15,.95,.025),metal,0,.68,0,g);M(cube(.04,.9,.032),c,0,.66,0,g);const t=M(cone(.106,.2,4),metal,0,1.25,0,g);t.scale.z=.2;t.rotation.y=.785;return g},
  lance(c){const g=new THREE.Group();M(cyl_(.018,.018,1.5),bois,0,.25,0,g);for(const x of[-.09,0,.09]){M(cone(.028,x?.24:.34,4),c,x,x?1.1:1.17,0,g)}M(cube(.22,.035,.035),or_,0,.99,0,g);return g},
  sceptre(c){const g=new THREE.Group();M(cyl_(.016,.022,1.15),noir,0,.2,0,g);M(tore(.11,.012,4.8),or_,0,.88,0,g).rotation.z=-2.4+1.57;const q=M(gemme(.075),c,0,.89,0,g);q.scale.y=1.4;g.userData.gemme=q;return g}
};
const ailes=(p,c)=>{const l=[];for(const s of[-1,1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.25,.42,.75,.4);sh.quadraticCurveTo(.56,.2,.66,.02);sh.quadraticCurveTo(.42,.06,.4,-.26);sh.quadraticCurveTo(.22,-.06,0,-.12);
  const w=new THREE.Group();w.position.set(s*.06,.05,-.12);w.scale.x=s;p.add(w);M(new THREE.ShapeGeometry(sh,10),std(c,{emissive:c,emissiveIntensity:.9,side:THREE.DoubleSide,transparent:true,opacity:.8}),0,0,0,w);l.push([w,s])}return l};
const queue=(p,c,bout,poil)=>{const g=new THREE.Group();g.position.set(0,0,-.1);p.add(g);let prec=g;for(let i=0;i<7;i++){const s=new THREE.Group();s.position.set(0,i?-.085:0,i?-.03:0);prec.add(s);s.rotation.x=i<3?.25:-.22;
  M(boule(poil?.05+Math.sin(i*.5)*.035:.028-i*.002),i>4?bout:c,0,0,0,s).scale.y=1.8;prec=s}return g};
const epaules=(o,c,g)=>{for(const s of['L','R']){const u=o[s+'UpperArm'];if(!u)continue;const sg=s==='L'?-1:1;const e=M(new THREE.SphereGeometry(.095,14,10,0,6.2832,0,1.7),c,sg*.04,.025,0,u);e.scale.set(1.25,1,1.15);M(cone(.028,.13,6),g,sg*.05,.14,0,u).rotation.z=-sg*.35}};

/* type -> modèle, teintes et équipement. vol : lévite ; h : taille en mètres */
const T={
 slime:{n:'Maraudeur masqué',m:3,h:2.15,poil:'#5a3a22',habit:'#8fae6a',e:0x7dff8a,tete:(p,e)=>{masque(p,0x8a6a44,e,false);cornes(p,os_)},arme:'massue'},
 follet:{n:'Acolyte de braise',m:4,h:1.5,poil:'#ffb070',habit:'#6a1c14',e:0xff7a20,vol:.7,bulle:true,tete:(p,e)=>{masque(p,0x1c1218,e,false);capuche(p,rouge)},arme:'sceptre'},
 loup:{n:'Lame du renard blanc',m:7,h:2.2,poil:'#eaf4ff',habit:'#3c4c78',e:0x50d0ff,tete:(p,e)=>masque(p,0xf4f6ff,0xd02040,true),arme:'dague',double:true,queue:0xeef4ff},
 givre:{n:'Prêtresse du givre',m:7,h:2.25,poil:'#bfe8ff',habit:'#a8ccff',e:0x8fe8ff,vol:.45,tete:(p,e)=>couronne(p,lum(e,.7),lum(e,1.4)),arme:'sceptre',eclats:true},
 yeti:{n:'Colosse oni des neiges',m:6,h:4.6,poil:'#dfeaff',habit:'#54607c',e:0x60d0ff,tete:(p,e)=>{masque(p,0x2a3048,e,false);cornes(p,lum(e,.8),2)},arme:'massue',armure:true},
 meduse:{n:'Sorcière des marées',m:6,h:2.1,poil:'#48d8e8',habit:'#60a8d0',e:0x40e0ff,vol:1.1,bulle:true,tete:(p,e)=>chapeau(p,std(0x123a58),lum(e,.8)),eclats:true},
 serpent:{n:'Lancière des abysses',m:7,h:2.7,poil:'#1ad0b0',habit:'#2a6878',e:0x40ffd8,tete:(p,e)=>{couronne(p,or_,lum(e,1.2));cornes(p,lum(e,.5))},arme:'lance',armure:true,queue:0x1f8fa8},
 champi:{n:'Sorcière des spores',m:6,h:2.2,poil:'#e86a9a',habit:'#8a4a70',e:0xff70c0,tete:(p,e)=>chapeau(p,std(0x7a1c48),lum(e,.9)),arme:'sceptre',eclats:true},
 fee:{n:'Fée déchue',m:7,h:1.55,poil:'#c090ff',habit:'#5a3a90',e:0xc070ff,vol:1.6,tete:(p,e)=>{couronne(p,noir,lum(e,1.4))},ailes:0xa060ff},
 ent:{n:'Gardien des bois anciens',m:3,h:4.6,poil:'#3a6a30',habit:'#5a4a30',e:0x70ff90,tete:(p,e)=>{masque(p,0x6a4a2c,e,false);cornes(p,bois,3)},arme:'lance',armure:true},
 diablotin:{n:'Démone écarlate',m:6,h:2,poil:'#ff3a3a',habit:'#4a0c14',e:0xff4020,vol:.6,tete:(p,e)=>cornes(p,std(0x1c0c10)),ailes:0xd01830,queue:0x6a0c18,arme:'dague'},
 salamandre:{n:'Duelliste des flammes',m:6,h:2.4,poil:'#ff8a20',habit:'#7a2a14',e:0xff6a10,tete:(p,e)=>masque(p,0xb01c20,e,true),arme:'katana'},
 magma:{n:'Général de magma',m:3,h:4.8,poil:'#ff5a10',habit:'#2a1a18',e:0xff5a10,tete:(p,e)=>{masque(p,0x1a1014,e,false);cornes(p,lum(e,1),2)},arme:'epee',armure:true,aura:true}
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
  /* les accessoires sont posés dans les repères du modèle au repos (os alignés sur les axes) */
  if(os.Head&&d.tete)d.tete(devant(os.Head),d.e);
  const os_poitrine=os.UpperChest||os.Spine,poitrine=os_poitrine&&devant(os_poitrine),out={w,os,h,ailes:null,arme:[],eclats:null,queue:null,gemme:null};
  if(d.armure){epaules(os,metal,lum(d.e,.9));if(poitrine){const g=M(gemme(.05),lum(d.e,2),0,.04,.135,poitrine);g.scale.y=1.5}}
  if(d.ailes&&poitrine)out.ailes=ailes(poitrine,d.ailes);
  if(d.queue&&os.Hips)out.queue=queue(devant(os.Hips),std(d.queue),lum(d.e,.5),d.n.includes('renard'));
  if(d.arme)for(const s of d.double?['L','R']:['R']){const main=os[s+'Hand'];if(!main)continue;const a=armes[d.arme](lum(d.e,1.3));
    /* bras le long du corps : la main pointe sur ±x au repos, la lame part donc vers l'avant */
    a.position.set(s==='L'?-.07:.07,-.02,-.01);a.rotation.x=-Math.PI/2;main.add(a);out.arme.push(a);if(a.userData.gemme)out.gemme=a.userData.gemme}
  m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;w.add(m);
  if(d.bulle)M(boule(d.h*.62),new THREE.MeshBasicMaterial({color:d.e,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false}),0,d.h*.5,0,w);
  if(d.eclats){const g=new THREE.Group();g.position.y=d.h*.65;w.add(g);for(let i=0;i<4;i++){const c=M(gemme(.09),lum(d.e,1.8),Math.cos(i*1.571)*.8,0,Math.sin(i*1.571)*.8,g);c.scale.y=2}out.eclats=g}
  if(d.aura){const r=M(tore(d.h*.22,.05),lum(d.e,2),0,d.h*.72,-d.h*.12,w);out.aura=r}
  const sol=M(new THREE.RingGeometry(d.h*.2,d.h*.26,32),new THREE.MeshBasicMaterial({color:d.e,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}),0,.06,0,w);sol.rotation.x=-Math.PI/2;out.sol=sol;
  return out}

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
  if(v.ailes)for(const[w,sd]of v.ailes)w.rotation.y=sd*(.25+Math.sin(t*9)*.35);
  if(v.eclats){v.eclats.rotation.y=t*1.6;v.eclats.children.forEach((c,i)=>c.position.y=Math.sin(t*2+i)*.2)}
  if(v.queue)v.queue.rotation.y=Math.sin(t*2.2)*.3;
  if(v.gemme)v.gemme.rotation.y=t*2;if(v.aura){v.aura.rotation.z=t;v.aura.rotation.y=Math.sin(t)*.3}
  v.sol.rotation.z=t*.5;v.sol.position.y=.06-v.w.position.y-(d.vol?d.vol:0);v.sol.visible=near<28}


/* ---------- boss final refait : Noctharion, roi déchu (géant anime de 26 m) ---------- */
function corps(t){const d={n:'roi',m:5,h:23,poil:'#efeaff',habit:'#1a0e2c',e:0xd050ff,arme:'epee',armure:true,tete:(p,e)=>{
    couronne(p,or_,lum(e,2));for(const sd of[-1,1])for(let i=0;i<3;i++){const c=M(cone(.04-i*.008,.42-i*.09,8),i?lum(e,.8):os_,sd*(.1+i*.035),.27-i*.05,-.01-i*.04,p);c.rotation.set(-.2-i*.25,0,-sd*(.5+i*.3))}}};
  const v=fabriquer(d);v.sol.visible=false;v.d=d;t.g.add(v.w);v.w.position.y=1.5;
  const dos=v.os.UpperChest||v.os.Spine;if(dos){const c=devant(dos);
    const geo=new THREE.PlaneGeometry(.62,1.15,10,14).translate(0,-.575,0),a=geo.attributes.position;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*(1-a.getY(i)*.7));
    v.cape=M(geo,std(0x1c0628,{side:THREE.DoubleSide,emissive:0x240840,emissiveIntensity:.4}),0,.1,-.13,c);v.repos=Float32Array.from(a.array);
    for(const sd of[-1,1])M(cube(.035,.5,.012),or_,sd*.07,-.1,.125,c).rotation.z=sd*.22}
  const os=v.os;if(os.Hips){const j=devant(os.Hips);for(let i=0;i<9;i++){if(i===0)continue;const a=i*.698,q=M(cube(.085,.55,.012),std(i%2?0x100818:0x1e0a30,{emissive:0x180430,emissiveIntensity:.4}),Math.sin(a)*.17,-.28,Math.cos(a)*.15,j);q.rotation.set(Math.cos(a)*.16,a,0,'YXZ')}}
  t.v=v}
makeTitan=function(){const g=new THREE.Group(),vide=()=>new THREE.Group(),feu=lum(0xc050ff,2.4),sang=lum(0xff2a60,2);
  const core=M(gemme(1),feu,0,19.5,2.6,g);
  const rings=[5.2,6.6].map((r,i)=>{const h=new THREE.Group();h.position.set(0,23,-3-i*.4);g.add(h);M(tore(r,.14),i?sang:feu,0,0,0,h);
    for(let k=0;k<(i?12:8);k++){const a=k*6.283/(i?12:8);const q=M(gemme(.4),i?sang:feu,Math.cos(a)*r,Math.sin(a)*r,0,h);q.scale.set(.6,2.4,.6);q.rotation.z=a-1.571}return h});
  const wings=[];const lame=std(0x1a0c2a,{metalness:.6,roughness:.3,emissive:0x5a12a0,emissiveIntensity:.7});
  for(const sd of[-1,1]){const w=new THREE.Group();w.position.set(sd*2.5,18,-2.6);g.add(w);wings.push([w,sd]);
    for(let i=0;i<6;i++){const a=1.05-i*.36,l=13-i*1.1,q=new THREE.Group();q.position.set(sd*Math.cos(a)*3,Math.sin(a)*3,-i*.12);q.rotation.z=sd*(a-1.571);w.add(q);
      const c=M(cone(.75,l,4),lame,0,l/2+1,0,q);c.scale.z=.18;M(cube(.14,l*.8,.14),i%2?sang:feu,0,l*.45+1,.1,q)}}
  /* épées d'ombre qui apparaissent quand il s'enrage */
  const orbite=new THREE.Group();g.add(orbite);for(let i=0;i<8;i++){const e=armes.epee(sang);e.scale.setScalar(4);e.rotation.x=Math.PI;const q=new THREE.Group(),a=i*.785;q.position.set(Math.cos(a)*11,12,Math.sin(a)*11);q.add(e);orbite.add(q)}
  orbite.visible=false;
  const sol=M(new THREE.RingGeometry(6.5,8,64),new THREE.MeshBasicMaterial({color:0xb040ff,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}),0,.4,0,g);sol.rotation.x=-Math.PI/2;
  const light=new THREE.PointLight(0xa040ff,2.5,90);light.position.set(0,18,10);g.add(light);
  const t={g,core,rings,head:vide(),arms:[[vide(),1],[vide(),-1]],wings,orbite,sol,light};roi=t;return t};
let roi=null;
function animerRoi(t,now){const o=story.boss;if(!t.g.parent){roi=null;return}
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
  if(v.cape){const a=v.cape.geometry.attributes.position,b=v.repos;for(let i=0;i<a.count;i++){const y=-b[i*3+1];a.setZ(i,-y*.22-Math.sin(s*2.4+y*5+b[i*3]*4)*.07*y)}a.needsUpdate=true}
  const phase=o&&o.titan===t?o.phase:0;t.orbite.visible=phase>0;t.orbite.rotation.y=s*(.5+phase*.4);t.orbite.children.forEach((q,i)=>q.position.y=10+Math.sin(s*2+i)*2);
  t.light.color.setHex(phase===2?0xff2050:0xa040ff);t.sol.material.color.setHex(phase===2?0xff2050:0xb040ff);t.sol.rotation.z=s*.4}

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
