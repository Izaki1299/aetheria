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

const pose=(n,x,z,o={})=>L_.load('models/plus/'+n+'.glb',f=>{const m=f.scene;let b=new THREE.Box3().setFromObject(m);const d=b.getSize(new V()),k=o.h?o.h/d.y:(o.k||1.4);m.scale.setScalar(k);const g=new THREE.Group();m.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);g.add(m);g.position.set(x,Math.max(H(x,z),SEA)+.15,z);g.rotation.y=o.a??Math.atan2(-x,-z);scene.add(g);loin.push(g)},undefined,e=>console.warn(n,e));
[0,1,2,3,4,5,6,7].forEach(i=>{const a=i*.785+.4,r=i%2?42:63;pose('s'+i,Math.cos(a)*r,Math.sin(a)*r)});
pose('s1',-488,360);pose('s0',470,320);pose('s0',-480,-330);pose('s3',480,-250);pose('village',-420,-60,{k:1.4,a:0});
pose('house',190,170,{h:9});pose('house',-210,80,{h:9});pose('samurai',8,-12,{h:2.5});pose('kimono',-9,-11,{h:2.4});pose('masque',0,-16,{h:1.5});pose('plage',455,-250,{h:6});
for(let i=0;i<14;i++){const a=i*.449;pose('sakura',Math.cos(a)*26,Math.sin(a)*26,{h:6})}
/* katana à la place de la première épée */
L_.load('models/plus/katana.glb',f=>{const m=f.scene,d=new THREE.Box3().setFromObject(m).getSize(new V()),g=new THREE.Group();g.add(m);if(d.x>=d.y&&d.x>=d.z)m.rotation.z=Math.PI/2;else if(d.z>d.y)m.rotation.x=-Math.PI/2;g.scale.setScalar(1.6/Math.max(d.x,d.y,d.z));const c=new THREE.Box3().setFromObject(g).getCenter(new V());g.position.set(-c.x,.6-c.y,-c.z);const w=WEAPONS[0];w.m.children.forEach(o=>o.visible=false);w.m.add(g);w.n='Katana'});
/* Kori : Sakurada Fumiriya */
L_.load('models/plus/kori.glb',f=>{const g=CAST.kori.g,m=f.scene,b=new THREE.Box3().setFromObject(m),k=2.4/(b.max.y-b.min.y);g.children.forEach(c=>c.visible=false);m.scale.setScalar(k);m.position.y=-b.min.y*k;m.rotation.y=Math.PI;m.traverse(o=>{o.frustumCulled=false;const r=o.name.match(/^J_Bip_([LR])_UpperArm$/);if(r)o.rotation.z=(r[1]==='L'?1:-1)*1.25});g.add(m)});
/* musiques */
const son=new Audio();son.loop=true;son.volume=.4;let cour=0,resto=false,combat=false,victoire=0;
const ent=window.entrerResto;if(ent)window.entrerResto=cb=>{resto=true;ent(()=>{resto=false;cb&&cb()})};
const lieux=[[-500,-338,8],[500,-278,16],[-488,378,9],[488,333,17],[-420,-60,14]];
setInterval(()=>{if(look.music){son.pause();return}if(AC&&musicBus)musicBus.gain.value=0;const p=hero.position,now=Date.now();
 const c=playing&&slimes.some(o=>!o.dead&&Math.hypot(o.x-p.x,o.z-p.z)<14);if(combat&&!c&&!resto)victoire=now+8000;combat=c;
 const l=lieux.find(([x,z])=>Math.hypot(p.x-x,p.z-z)<130),k=CAST.kori.g.position;
 const n=!playing?1:resto?10:presBoss()?20:c?18:now<victoire?19:window.cine&&Math.hypot(p.x-k.x,p.z-k.z)<8?4:l?l[2]:Math.hypot(p.x,p.z)<150?7:12;
 if(n!==cour){cour=n;son.src='musique/t'+n+'.mp3'}if(son.paused)son.play().catch(()=>{})},700);
/* derniers packs */
fetch('models/plus2/liste.json').then(r=>r.json()).then(L=>L.forEach(([n,x,z,k])=>pose('../plus2/'+n,x,z,{k,a:0})));
})();
