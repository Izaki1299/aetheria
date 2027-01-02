'use strict';(()=>{
const L_=new THREE.GLTFLoader(),V=THREE.Vector3;
/* Kori : modèle garçon */
/* routes en béton autour des villes */
const villes=[[0,0,145],[-190,60,52],[170,150,52],[120,-210,52],[-200,-240,52],[360,160,52],[-330,200,52],[300,-80,52],[-90,300,52]];
const beton=new THREE.MeshStandardMaterial({color:0x8d8f94,roughness:.95,polygonOffset:true,polygonOffsetFactor:-3});
for(const[x,z,r]of villes){const g=new THREE.RingGeometry(.1,r,72,Math.ceil(r/3)).rotateX(-Math.PI/2),a=g.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i)+x,Z=a.getZ(i)+z;a.setXYZ(i,X,H(X,Z)>SEA+.5?H(X,Z)+.12:SEA-3,Z)}g.computeVertexNormals();const m=new THREE.Mesh(g,beton);m.receiveShadow=true;scene.add(m)}
const M=new THREE.Matrix4(),p=new V();for(let i=0;i<grass.count;i++){grass.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(villes.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r))grass.setMatrixAt(i,M.makeScale(0,0,0))}grass.instanceMatrix.needsUpdate=true;
/* sol réaliste : herbe photo et pavés en relief */
const tl=new THREE.TextureLoader(),tex=(u,n,f)=>tl.load(u,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n,n);t.anisotropy=8;f(t)});
tex('textures/sol.jpg',60,t=>{groundMat.map=groundMat.bumpMap=t;groundMat.bumpScale=.12;groundMat.needsUpdate=true});
for(const o of scene.children)if(o.material===beton){const r=o.geometry.parameters.outerRadius;tex('textures/pave.jpg',r/3,t=>{const m=beton.clone();m.color.set(0xb9b4ac);m.map=m.bumpMap=t;m.bumpScale=.09;m.roughness=.85;o.material=m})}
/* village sur pilotis et ville du volcan */
const bois=new THREE.MeshStandardMaterial({color:0x5a3a22}),loin=[];
const pnj=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);loin.push(g);g.userData.nouveau=true};
L_.load('models/maison0.glb',f=>{const poser=(x,y,z,a)=>{const m=f.scene.clone(true);m.scale.setScalar(.6);m.position.set(x,y,z);m.rotation.y=a;scene.add(m);loin.push(m)};
 for(let i=0;i<12;i++){const a=i*.524,r=i%2?38:22,x=500+Math.cos(a)*r,z=-290+Math.sin(a)*r,y=Math.max(SEA,H(x,z))+1;
  const d=new THREE.Mesh(new THREE.BoxGeometry(14,.5,14),bois);d.position.set(x,y,z);scene.add(d);
  for(const s of[-6,6])for(const t of[-6,6]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,8),bois);c.position.set(x+s,y-4,z+t);scene.add(c)}
  poser(x,y+.25,z,-a-1.57);pnj(x+6,y+.25,z+6)}
 for(const R of[330,370])for(let i=0;i<20;i++){const a=i*.314+R,x=VOL.x+Math.cos(a)*R,z=VOL.z+Math.sin(a)*R,y=H(x,z);if(y<SEA+1||Math.abs(H(x+5,z+5)-y)>3)continue;poser(x,y,z,-a-1.57);colliders.push([x,z,4]);pnj(x+7,H(x+7,z),z)}});
/* dragon : 7 orbes à trouver dans toute la carte */
const orbes=[[-500,-400],[520,-300],[-510,390],[500,350],[60,450],[-60,-410],[430,50]];
let pris=[];try{pris=JSON.parse(localStorage.getItem('orbes'))||[]}catch(e){}
const om=orbes.map(([x,z],i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1.2),new THREE.MeshStandardMaterial({color:0xffd060,emissive:0xffa000}));m.position.set(x,Math.max(H(x,z),SEA)+2,z);m.visible=!pris.includes(i);scene.add(m);return m});
const vol=toggleDragon;toggleDragon=()=>{if(!flying&&pris.length<7)return say('Dragon scellé : trouve les 7 orbes ('+pris.length+'/7)');vol()};
/* musique d'ambiance japonaise + feux d'artifice du Nouvel An */
setInterval(()=>{if(!playing)return;const q=hero.position.clone().add(new V((Math.random()-.5)*80,28+Math.random()*15,(Math.random()-.5)*80));spark(q,[0xff4060,0xffd040,0x60d0ff,0x90ff70][Math.random()*4|0],70,16,1.4,5)},2500);
setTimeout(()=>say('Bonne année ! Le festival du Nouvel An 2027 commence'),4000);
/* armes à taille normale, menu chef masqué */
const s=new V(),wp=new V();document.head.insertAdjacentHTML('beforeend','<style>#aetheria-chef-banner,#chef-mod-btn{display:none!important}</style>');
(function t(){requestAnimationFrame(t);
 if(hand.parent){hand.getWorldScale(s);if(s.x>0&&Math.abs(s.x-1)>.05)hand.scale.multiplyScalar(1/s.x)}
 for(const o of loin){o.visible=o.position.distanceTo(hero.position)<160;if(o.userData.nouveau&&o.visible&&window.remplacerPNJ){o.userData.nouveau=false;window.remplacerPNJ(o,true)}}
 om.forEach((m,i)=>{if(m.visible&&hero.position.distanceTo(m.position)<4){m.visible=false;pris.push(i);try{localStorage.setItem('orbes',JSON.stringify(pris))}catch(e){}say('Orbe trouvé '+pris.length+'/7')}})})();

const occ=[[0,0,13],[0,56,8],[0,34,11]];
/* cherche un emplacement libre et plat près de (x,z), pour éviter les chevauchements et les maisons dans le vide */
function place(x,z,r){for(let d=0;d<90;d+=3)for(let a=0;a<6.28;a+=d?Math.max(.2,4/d):7){const X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,h=[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([i,j])=>H(X+i,Z+j));
 if(Math.min(...h)<SEA+.8||Math.max(...h)-Math.min(...h)>1.6||Math.hypot(X,Z-9)<r+9)continue;
 if(occ.some(([u,v,w])=>Math.hypot(X-u,Z-v)<r+w)||(window.boites||[]).some(q=>Math.hypot(X-q.x,Z-q.z)<r+Math.max(q.w,q.d)))continue;return[X,Math.min(...h),Z]}return null}
let file=new Promise(ok=>setTimeout(ok,6000));
const pose=(n,x,z,o={})=>{const charge=new Promise(ok=>L_.load('models/plus/'+n+'.glb',ok,undefined,e=>{console.warn(n,e);ok(null)}));
 file=Promise.all([charge,file]).then(([f])=>{if(!f)return;const m=f.scene,b=new THREE.Box3().setFromObject(m),d=b.getSize(new V()),k=o.h?o.h/d.y:(o.k||1.4);m.scale.setScalar(k);
  const g=new THREE.Group();m.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);g.add(m);const w=d.x*k/2,p=d.z*k/2,r=Math.min(14,Math.max(w,p));
  let q=[x,Math.max(H(x,z),SEA),z];const grand=r>2.2&&n!=='plage';if(grand){q=place(x,z,r);if(!q)return;occ.push([q[0],q[2],r])}
  g.position.set(q[0],q[1]+.05,q[2]);const vers=Math.atan2(-q[0],-q[2]);g.rotation.y=o.a??vers;if(grand&&d.y*k>3)(window.boites=window.boites||[]).push({x:q[0],z:q[2],a:g.rotation.y,w:w*.85,d:p*.85});scene.add(g);loin.push(g)})};
/* festivaliers en kimono : danse en rond autour du sapin et passants */
L_.load('models/plus/kimono.glb',f=>{const b=new THREE.Box3().setFromObject(f.scene),d=b.getSize(new V()),k=2.25/d.y,danse=[],peau=new THREE.MeshStandardMaterial({color:0xffd9c0,roughness:.6});
 const teintes=[0xffffff,0xffb0c8,0xb8ffd0,0xffe0a0,0xd0b8ff,0xa8d8ff],poil=[0x1c1418,0x4a2a18,0x2a1a3e,0x6a3a20];
 for(let i=0;i<16;i++){const g=new THREE.Group(),m=f.scene.clone(true);m.scale.setScalar(k);m.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);
  m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiply(new THREE.Color(teintes[i%6]))}});g.add(m);
  const tete=new THREE.Mesh(new THREE.SphereGeometry(.17,20,16),peau);tete.position.y=2.34;g.add(tete);
  const h=new THREE.MeshStandardMaterial({color:poil[i%4],roughness:.5}),c=new THREE.Mesh(new THREE.SphereGeometry(.195,20,14,0,6.29,0,1.75),h);c.position.set(0,2.37,-.025);c.rotation.x=-.5;g.add(c);
  const ch=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),h);ch.position.set(0,2.5,-.13);g.add(ch);
  for(const s of[-1,1]){const oeil=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),new THREE.MeshBasicMaterial({color:0x201018}));oeil.position.set(s*.06,2.35,.16);g.add(oeil)}
  scene.add(g);danse.push(g)}
 /* remplace les têtes rondes par les visages anime */
 (function visages(){const A=window.habitantsAnime;if(!A||Object.keys(A.modeles).length<A.NB||A.modeles.includes(undefined))return setTimeout(visages,500);
  danse.forEach((g,i)=>{const t=A.copier(A.modeles[i%A.modeles.length]);let os=null;
   t.traverse(o=>{if(o.name==='J_Bip_C_Head')os=o;if(o.isMesh){o.frustumCulled=false;const mats=[].concat(o.material);if(mats.every(x=>/_CLOTH|_Body_/.test(x.name)))o.visible=false}});
   if(!os)return;t.updateMatrixWorld(true);const bt=new THREE.Box3().setFromObject(t),s=2.45/(bt.max.y-bt.min.y),y=os.getWorldPosition(new V()).y;
   g.children.slice(1).forEach(c=>c.visible=false);t.scale.setScalar(s);t.rotation.y=Math.PI;t.position.y=2.17-y*s;g.add(t);
   const cou=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.22,12),peau);cou.position.y=2.12;g.add(cou)})})();
 (function bal(now){requestAnimationFrame(bal);const t=(now||0)/1000;danse.forEach((g,i)=>{const rond=i<10,a=i*(rond?.628:1.05)+t*(rond?.18:.04),r=rond?8:20+i%3*3,x=Math.cos(a)*r,z=(rond?34:28)+Math.sin(a)*r;
  g.visible=Math.hypot(x-hero.position.x,z-hero.position.z)<110;g.position.set(x,H(x,z)+.05+Math.abs(Math.sin(t*3+i))*.08,z);g.rotation.y=rond?Math.atan2(-x,34-z)+Math.sin(t*2+i)*.6:-a;g.rotation.z=Math.sin(t*3+i)*.05})})()});
/* toutes les armes sont disponibles dans la barre */
WEAPONS.forEach((w,i)=>{if(!save.weapons.includes(i))save.weapons.push(i)});persist();apply();
[0,1,2,3,4,5,6,7].forEach(i=>{const a=i*.785+.4,r=i%2?42:63;pose('s'+i,Math.cos(a)*r,Math.sin(a)*r)});
pose('s1',-488,360);pose('s0',470,320);pose('s0',-480,-330);pose('s3',480,-250);pose('village',-420,-60,{k:1.4,a:0});
pose('house',190,170,{h:9});pose('house',-210,80,{h:9});pose('samurai',8,-12,{h:2.5});pose('masque',0,-16,{h:1.5});pose('plage',455,-250,{h:6});
for(let i=0;i<14;i++){const a=i*.449;pose('sakura',Math.cos(a)*26,Math.sin(a)*26,{h:6})}
/* katana à la place de la première épée */
L_.load('models/plus/katana.glb',f=>{const m=f.scene,d=new THREE.Box3().setFromObject(m).getSize(new V()),g=new THREE.Group();g.add(m);if(d.x>=d.y&&d.x>=d.z)m.rotation.z=Math.PI/2;else if(d.z>d.y)m.rotation.x=-Math.PI/2;g.scale.setScalar(1.6/Math.max(d.x,d.y,d.z));const c=new THREE.Box3().setFromObject(g).getCenter(new V());g.position.set(-c.x,.6-c.y,-c.z);const w=WEAPONS[0];w.m.children.forEach(o=>o.visible=false);w.m.add(g);w.n='Katana'});
/* Kori : Sakurada Fumiriya */
L_.load('models/plus/kori.glb',f=>{if(!CAST.kori)return;const g=CAST.kori.g,m=f.scene,b=new THREE.Box3().setFromObject(m),k=2.4/(b.max.y-b.min.y);g.children.forEach(c=>c.visible=false);m.scale.setScalar(k);m.position.y=-b.min.y*k;m.rotation.y=Math.PI;m.traverse(o=>{o.frustumCulled=false;const r=o.name.match(/^J_Bip_([LR])_UpperArm$/);if(r)o.rotation.z=(r[1]==='L'?1:-1)*1.38});g.add(m)});
/* monstres personnalisés : models/monstres/<type>.glb remplace le monstre de ce type */
const LM=new THREE.GLTFLoader(),perso={},HAUT={big:4.8,beast:2.4,autre:1.9};
const cloner=src=>{const c=src.clone(true),a=[],b=[],map=new Map();src.traverse(n=>a.push(n));c.traverse(n=>b.push(n));a.forEach((n,i)=>map.set(n,b[i]));
 a.forEach(n=>{if(n.isSkinnedMesh)map.get(n).bind(new THREE.Skeleton(n.skeleton.bones.map(x=>map.get(x)),n.skeleton.boneInverses),n.bindMatrix)});return c};
for(const type of Object.keys(KINDS))LM.load('models/monstres/'+type+'.glb',f=>{perso[type]=f.scene},undefined,()=>{});
setInterval(()=>{for(const o of slimes){const src=perso[o.type];if(!src||o.modele)continue;o.modele=true;
 const m=cloner(src),b=new THREE.Box3().setFromObject(m),k=(o.big?HAUT.big:o.shape==='beast'?HAUT.beast:HAUT.autre)/(b.max.y-b.min.y);
 m.traverse(n=>{n.frustumCulled=false;const r=n.name.match(/^J_Bip_([LR])_UpperArm$/);if(r)n.rotation.z=(r[1]==='L'?1:-1)*1.38});
 o.skin.children.forEach(c=>c.visible=false);o.flap.length=0;o.spin.length=0;m.scale.setScalar(k);m.position.y=-b.min.y*k;
 const g=new THREE.Group();g.add(m);if(src.getObjectByName('J_Bip_C_Hips'))g.rotation.y=Math.PI;o.skin.add(g)}},1000);
/* musiques */
const son=new Audio();son.loop=true;son.volume=.4;son.addEventListener('pause',()=>{if(!look.music&&!document.hidden)son.play().catch(()=>{})});son.addEventListener('ended',()=>{son.currentTime=0;son.play().catch(()=>{})});let cour=0,resto=false,combat=false,victoire=0;
const ent=window.entrerResto;if(ent)window.entrerResto=cb=>{resto=true;ent(()=>{resto=false;cb&&cb()})};
const lieux=[[-500,-338,8],[500,-278,16],[-488,378,9],[488,333,17],[-420,-60,14]];
setInterval(()=>{if(look.music||window.partitionNom||document.getElementById('maya-cinema')?.hidden===false){son.pause();return}if(AC&&musicBus)musicBus.gain.value=0;const p=hero.position,now=Date.now();
 const c=playing&&slimes.some(o=>!o.dead&&Math.hypot(o.x-p.x,o.z-p.z)<14);if(combat&&!c&&!resto)victoire=now+8000;combat=c;
 const l=lieux.find(([x,z])=>Math.hypot(p.x-x,p.z-z)<130),k=CAST.kori?CAST.kori.g.position:hero.position;
 const ville=abri(p.x,p.z);
 const n=resto?10:!playing?1:ville&&!presBoss()?(l?l[2]:7):presBoss()?20:c?18:now<victoire?19:window.cine&&Math.hypot(p.x-k.x,p.z-k.z)<8?4:l?l[2]:Math.hypot(p.x,p.z)<150?7:12;
 if(n!==cour){cour=n;son.src='musique/t'+n+'.mp3'}if(son.paused)son.play().catch(()=>{})},700);
/* derniers packs */
fetch('models/plus2/liste.json').then(r=>r.json()).then(L=>L.forEach(([n,x,z,k])=>pose('../plus2/'+n,x,z,{k,a:0})));
})();
