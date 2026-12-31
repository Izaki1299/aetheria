/* Monstres façon Genshin, maisons GLB en masse, décors géants et boss final « dragon céleste » */
'use strict';
(()=>{
const V=THREE.Vector3,mobile=matchMedia('(pointer:coarse)').matches;
const rampe=new THREE.DataTexture(new Uint8Array([90,90,90,170,170,170,255,255,255]),3,1,THREE.RGBFormat);rampe.needsUpdate=true;
const T=(c,e=0)=>new THREE.MeshToonMaterial({color:c,gradientMap:rampe,emissive:c,emissiveIntensity:e});
const trait=new THREE.MeshBasicMaterial({color:0x140c18,side:THREE.BackSide});
const M=(p,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,contour=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);
 if(contour){const c=new THREE.Mesh(g,trait);c.scale.setScalar(1.06);o.add(c)}return o};
const G=()=>new THREE.Group(),bo=new THREE.SphereGeometry(1,20,14),co=new THREE.ConeGeometry(1,1,7),cy=new THREE.CylinderGeometry(.8,1,1,8),oc=new THREE.OctahedronGeometry(1),
 to=new THREE.TorusGeometry(1,.07,8,32),bx=new THREE.BoxGeometry(1,1,1);
const os_=T(0xf2ead8),noir=T(0x241a2c),cuir=T(0x5a3a2a),or_=T(0xf0c050,.25),pierre=T(0x8a8478),sombre=T(0x3c3a48);

/* chaque fabrique renvoie {g, anim(t, vitesse, attaque)} */
const F={
 gelee(c){const g=G(),b=G(),m=T(c,.35);g.add(b);M(b,bo,m,0,.62,0,.75,.62,.75);M(b,bo,T(0xffffff,.8),-.28,.95,.45,.13,.09,.05,false);
  for(const s of[-1,1])M(b,bo,noir,s*.25,.68,.71,.09,.16,.05,false);const f=M(b,oc,T(c,1),0,1.45,0,.16,.32,.16);
  return{g,anim(t){const k=Math.abs(Math.sin(t*4));b.position.y=k*.5;b.scale.set(1.15-k*.2,.8+k*.3,1.15-k*.2);f.rotation.y=t*2}}},
 masque(c,grand){const g=G(),torse=G(),peau=T(grand?0x6a5060:0x8a5c4a),m=T(c,.6);torse.position.y=1;g.add(torse);
  M(torse,bo,peau,0,.3,0,.42,.5,.3);M(torse,co,cuir,0,-.08,0,.5,.55,.4);M(torse,bo,T(c),0,.62,0,.5,.2,.42);
  const tete=G();tete.position.y=1.02;torse.add(tete);M(tete,bo,T(0xf4e8d0),0,0,0,.38);M(tete,bo,os_,0,-.02,.26,.33,.4,.16);
  for(const s of[-1,1]){M(tete,bo,m,s*.13,.05,.42,.075,.04,.03,false);M(tete,bx,T(c),s*.2,-.12,.4,.04,.18,.03,false);M(tete,co,cuir,s*.32,.34,0,.09,.45,.09).rotation.z=-s*.6}
  const bras=[],jambes=[];for(const s of[-1,1]){const a=G();a.position.set(s*.52,.55,0);torse.add(a);M(a,cy,peau,0,-.35,0,.13,.7,.13);M(a,bo,peau,0,-.75,0,.17);bras.push(a);
   const j=G();j.position.set(s*.2,.9,0);g.add(j);M(j,cy,noir,0,-.4,0,.15,.75,.15);M(j,bx,cuir,0,-.82,.08,.26,.18,.42);jambes.push(j)}
  const arme=G();arme.position.y=-.78;bras[1].add(arme);M(arme,cy,cuir,0,0,.45,.07,1.3,.07).rotation.x=Math.PI/2;M(arme,oc,pierre,0,0,1.15,.3,.3,.42);
  if(grand){M(bras[0],bx,sombre,-.2,-.6,.3,.12,1.3,1);M(torse,oc,m,0,.3,.32,.14)}
  return{g,anim(t,v,a){jambes.forEach((j,i)=>j.rotation.x=Math.sin(t*8+i*3.14)*.7*v);bras[0].rotation.x=-Math.sin(t*8)*.5*v;bras[1].rotation.x=a?-2.6+Math.sin(t*9)*1.6:-.35;torse.rotation.x=.18+v*.12;torse.position.y=1+Math.sin(t*3)*.03}}},
 mage(c){const g=G(),h=G(),m=T(c,.7),robe=T(new THREE.Color(c).multiplyScalar(.35).getHex());g.add(h);
  M(h,co,robe,0,.85,0,.6,1.3,.6);M(h,bo,robe,0,1.55,0,.55,.25,.4);M(h,bo,noir,0,1.95,0,.3);M(h,co,robe,0,2.3,-.08,.42,.7,.42).rotation.x=-.25;
  for(const s of[-1,1]){M(h,bo,m,s*.11,1.95,.28,.055,.08,.03,false);M(h,co,robe,s*.65,1.3,.1,.17,.7,.17).rotation.z=-s*.7;M(h,bo,os_,s*.92,.98,.15,.1)}
  M(h,to,or_,0,1.55,0,.55).rotation.x=Math.PI/2;const orb=G();orb.position.y=1.4;h.add(orb);for(let i=0;i<4;i++)M(orb,oc,m,Math.cos(i*1.57),0,Math.sin(i*1.57),.13,.34,.13);
  M(h,bo,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false}),0,1.35,0,1.35,1.5,1.35,false);
  return{g,anim(t,v,a){h.position.y=.35+Math.sin(t*2)*.18;orb.rotation.y=t*(a?6:1.6)}}},
 gardien(c){const g=G(),corps=G(),m=T(c,1);g.add(corps);M(corps,bo,pierre,0,2,0,.95,.85,.75);M(corps,to,or_,0,2,0,1).rotation.x=Math.PI/2;
  M(corps,bo,sombre,0,2.85,0,.55,.45,.5);const oeil=M(corps,bo,m,0,2.85,.48,.17,.17,.08,false);M(corps,oc,m,0,2,.76,.28,.4,.12);
  const bras=[],jambes=[];for(const s of[-1,1]){M(corps,bo,sombre,s*1.1,2.45,0,.45);const a=G();a.position.set(s*1.3,2.4,0);corps.add(a);M(a,cy,pierre,0,-.6,0,.22,1,.22);M(a,bx,sombre,0,-1.35,0,.55,.8,.55);M(a,to,m,0,-1.1,0,.38).rotation.x=Math.PI/2;bras.push(a);
   M(corps,co,or_,s*.45,3.35,-.1,.1,.7,.1).rotation.z=-s*.5;const j=G();j.position.set(s*.5,1.4,0);g.add(j);M(j,cy,sombre,0,-.55,0,.25,1,.25);M(j,bx,pierre,0,-1.2,.1,.55,.4,.85);jambes.push(j)}
  return{g,anim(t,v,a){jambes.forEach((j,i)=>j.rotation.x=Math.sin(t*5+i*3.14)*.5*v);bras.forEach((b,i)=>b.rotation.x=a?-1.8+Math.sin(t*7+i)*1.2:Math.sin(t*5+i*3.14)*.4*v);oeil.scale.x=.17+Math.sin(t*4)*.04;corps.position.y=Math.sin(t*2)*.05}}},
 chien(c){const g=G(),corps=G(),m=T(c,.8),poil=T(new THREE.Color(c).multiplyScalar(.4).getHex());g.add(corps);
  M(corps,bo,poil,0,1,.2,.45,.48,.6);M(corps,bo,noir,0,.95,-.55,.32,.34,.55);const tete=G();tete.position.set(0,1.35,.85);corps.add(tete);
  M(tete,bo,noir,0,0,0,.3);M(tete,co,poil,0,-.08,.36,.19,.5,.19).rotation.x=Math.PI/2;for(const s of[-1,1]){M(tete,bo,m,s*.14,.07,.25,.06,.04,.03,false);M(tete,co,m,s*.2,.34,-.08,.09,.42,.09).rotation.z=-s*.35}
  for(let i=0;i<5;i++)M(corps,oc,m,0,1.55-i*.07,.5-i*.3,.09,.3-i*.03,.12);
  const q=G();q.position.set(0,1.05,-1);corps.add(q);for(let i=0;i<5;i++)M(q,oc,m,0,i*.13,-i*.22,.16-i*.02,.16-i*.02,.26);
  const pattes=[];for(const[x,z]of[[-.32,.55],[.32,.55],[-.28,-.7],[.28,-.7]]){const p=G();p.position.set(x,.85,z);g.add(p);M(p,cy,noir,0,-.38,0,.11,.75,.11);M(p,co,m,0,-.78,.12,.13,.3,.13).rotation.x=1.9;pattes.push(p)}
  return{g,anim(t,v,a){pattes.forEach((p,i)=>p.rotation.x=Math.sin(t*10+(i%3?3.14:0))*.8*v);q.rotation.y=Math.sin(t*3)*.4;tete.rotation.x=a?Math.sin(t*9)*.5:0;corps.position.y=Math.sin(t*2.5)*.04}}}
};
/* type : [famille, couleur élémentaire, taille en mètres, géant] */
const TYPES_={slime:['gelee',0x50d8a0,1.5],follet:['mage',0xff7a30,2.4],loup:['chien',0x60c8ff,2.3],givre:['mage',0x90e8ff,2.6],yeti:['masque',0x70d0ff,4.6,1],meduse:['gelee',0x40b0ff,2],
 serpent:['chien',0x30e8c0,2.8],champi:['mage',0xff70c0,2.3],fee:['mage',0xb070ff,2.2],ent:['gardien',0x80ff60,4.8],diablotin:['masque',0xff4030,2.1],salamandre:['chien',0xff7a10,2.6],magma:['gardien',0xff5a10,5]};
const actifs=[];
setInterval(()=>{for(const o of slimes){const d=TYPES_[o.type];if(!d||o.titan||o.modele||!o.skin)continue;o.modele=true;
 o.skin.children.forEach(c=>c.visible=false);o.flap.length=0;o.spin.length=0;
 const f=F[d[0]](d[1],d[3]),h=new THREE.Box3().setFromObject(f.g).getSize(new V()).y;f.g.scale.setScalar(d[2]/h);o.skin.add(f.g);
 for(const c of o.m.children)if(c.isSprite)c.position.y=d[2]+.4;actifs.push({o,f,av:o.m.position.clone(),v:0,ph:Math.random()*9})}},400);

/* boss final : dragon céleste, serpent de 40 segments, couronne d'or, ailes de cristal */
let drake=null;
makeTitan=function(){const g=G(),ecaille=T(0x2a1c58,.25),ventre=T(0xe8d8ff,.3),violet=T(0xb060ff,1.2),rose=T(0xff4088,1.2);
 const corps=[];for(let i=0;i<40;i++){const s=G(),r=2.3*(1-i/48);g.add(s);M(s,bo,ecaille,0,0,0,r,r,r*1.15);M(s,bo,ventre,0,-r*.35,.2,r*.7,r*.7,r*.9,false);
  if(i%2===0)M(s,oc,i%4?rose:violet,0,r*1.25,0,r*.18,r*.8,r*.3);corps.push(s)}
 const head=G();g.add(head);M(head,bo,ecaille,0,0,0,2.9,2.4,3);M(head,bo,ecaille,0,-.2,3.3,1.8,1.2,2.4);const machoire=M(head,bo,ventre,0,-1.5,2.8,1.5,.6,2.2);
 for(const s of[-1,1]){M(head,bo,rose,s*1.6,.7,2.4,.55,.3,.3,false);M(head,co,or_,s*2,3.4,-1,.6,5.5,.6).rotation.set(-.6,0,-s*.5);M(head,co,or_,s*3,1.8,-1.4,.4,3.4,.4).rotation.set(-.8,0,-s*1.1);
  M(head,cy,or_,s*2.6,-.6,4.4,.14,5,.14).rotation.set(.5,0,-s*1.3);for(let i=0;i<3;i++)M(head,co,os_,s*(.5+i*.35),-1.1,4.8-i*.9,.18,.8,.18).rotation.x=Math.PI}
 const core=M(g,oc,violet,0,11,6,1.3,2,1.3);
 const rings=[8,10].map((r,i)=>{const h=G();h.position.set(0,22,-7-i);g.add(h);M(h,to,i?rose:or_,0,0,0,r);for(let k=0;k<12;k++){const a=k*.5236,q=M(h,oc,i?rose:violet,Math.cos(a)*r,Math.sin(a)*r,0,.45,i?2.2:1.4,.3);q.rotation.z=a-1.5708}return h});
 const wings=[];for(const s of[-1,1]){const w=G();w.position.set(s*3,15,-3);g.add(w);wings.push([w,s]);for(let i=0;i<7;i++){const a=1.15-i*.32,l=17-i*1.6,q=G();q.rotation.z=s*(a-1.5708);w.add(q);M(q,oc,i%2?rose:violet,0,l/2+2,-i*.2,.9,l/2,.15)}}
 for(let i=0;i<12;i++){const a=i*.5236,x=Math.cos(a)*32,z=Math.sin(a)*32;M(g,cy,sombre,x,7,z,1.2,14,1.2);M(g,oc,i%2?rose:violet,x,17,z,1,2.2,1);M(g,to,or_,x,14.5,z,2).rotation.x=Math.PI/2}
 const light=new THREE.PointLight(0x9a40ff,2.5,100);light.position.set(0,18,12);g.add(light);
 const t={g,core,rings,head,arms:[],wings,light};drake={t,corps,machoire};return t};
function animerDrake(s){const{t,corps,machoire}=drake,p=story.boss,phase=p&&p.titan===t?p.phase:0,v=1+phase*.6,r=Math.max(0,t.roar||0)/1.1;
 t.head.position.set(Math.sin(s*.7*v)*3,17+Math.sin(s*1.1*v)*1.2+r*3,6);machoire.position.y=-1.5-r*1.6;
 let prec=t.head.position;corps.forEach((c,i)=>{const k=i/40,a=i*.27+s*.35*v,R=3+Math.sin(k*3.14)*9;
  c.position.set(i<4?prec.x*.8:Math.sin(a)*R,Math.max(1.5,16.5-k*15+Math.sin(i*.4-s*2*v)*1.2),i<4?5-i*2.6:-3-Math.cos(a)*R*.7);c.lookAt(t.g.localToWorld(prec.clone()));prec=c.position});
 t.light.color.setHex(phase===2?0xff2050:0x9a40ff)}

let avant=0;(function boucle(now){requestAnimationFrame(boucle);const dt=Math.min(.05,(now-avant)/1000)||0;avant=now;const s=now/1000||0;
 if(drake&&drake.t.g.parent)animerDrake(s);
 for(const a of actifs){const{o}=a;if(o.dead||Math.hypot(o.x-hero.position.x,o.z-hero.position.z)>90)continue;
  const d=o.m.position.distanceTo(a.av);a.av.copy(o.m.position);a.v+=((dt&&d<2?Math.min(1,d/dt/1.5):0)-a.v)*Math.min(1,dt*8);
  a.f.anim(s+a.ph,a.v,Math.hypot(o.x-hero.position.x,o.z-hero.position.z)<o.r+2.5)}})(0);

/* maisons 3D du projet (instanciées) et décors grandioses, affichés selon la distance */
const groupes=[];
window.apresBatir=()=>{const centres=[{id:'ville',x:hero.position.x,z:hero.position.z},...ZONES].map(c=>{const g=G();scene.add(g);groupes.push({g,c});return{c,g}});
 const boites=window.boites,libre=(x,z,r)=>H(x,z)>SEA+1&&!nearArrival(x,z)&&Math.abs(H(x+r,z+r)-H(x-r,z-r))<3&&!boites.some(b=>Math.hypot(b.x-x,b.z-z)<r+Math.max(b.w,b.d));
 const places=(c,n,rmin,rmax,r)=>{const l=[];for(let i=0;i<n*25&&l.length<n;i++){const a=Math.random()*6.283,d=rmin+Math.random()*(rmax-rmin),x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;
  if(Math.abs(x-c.x)<7||Math.abs(z-c.z)<7||!libre(x,z,r))continue;boites.push({x,z,a:0,w:r*.8,d:r*.8});l.push({x,y:H(x,z)-.1,z,a:Math.atan2(c.x-x,c.z-z)})}return l};
 const chargeur=new THREE.GLTFLoader(),o=new THREE.Object3D();
 for(const[url,n,large]of[['models/maison2.glb',2,13],['models/maison0.glb',4,11],['models/plus/house.glb',8,10],['models/maison1.glb',30,9]])
  chargeur.load(url,f=>{const src=f.scene;src.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(src),dim=b.getSize(new V()),mi=b.getCenter(new V()),k=large/Math.max(dim.x,dim.z);
   const base=new THREE.Matrix4().makeScale(k,k,k).multiply(new THREE.Matrix4().makeTranslation(-mi.x,-b.min.y,-mi.z));
   for(const{c,g}of centres){const pts=places(c,mobile?Math.ceil(n/2):n,22,185,large*.55);if(!pts.length)continue;
    src.traverse(m=>{if(!m.isMesh)return;const conv=x=>x.isMeshStandardMaterial?x:new THREE.MeshStandardMaterial({map:x.map,color:x.color,roughness:.8,side:x.side,transparent:x.transparent,alphaTest:x.alphaTest});
     const l=new THREE.InstancedMesh(m.geometry,Array.isArray(m.material)?m.material.map(conv):conv(m.material),pts.length);
     pts.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.a,0);o.updateMatrix();l.setMatrixAt(i,o.matrix.clone().multiply(base).multiply(m.matrixWorld))});l.frustumCulled=false;g.add(l)})}},undefined,e=>console.warn(url,e));
 /* arbres sacrés géants, cristaux et îles flottantes */
 const teintes={ville:0xffa8cc,neige:0xd8f4ff,lac:0x70e8e0,foret:0x60d070,volcan:0xff6a28},tronc=T(0x5a3a2c),roc=T(0x6a6478),eau=T(0x9fe8ff,.8);
 for(const{c,g}of centres){const f=T(teintes[c.id]||teintes.ville,.25),x=c.x+95,z=c.z-95,y=H(x,z);
  M(g,cy,tronc,x,y+24,z,6,50,6,false);for(let i=0;i<14;i++){const a=i*2.4,d=i?8+i*1.3:0;M(g,bo,f,x+Math.cos(a)*d,y+52+(i%4)*4-d*.3,z+Math.sin(a)*d,13-i*.4,8,13-i*.4,false)}
  for(let i=0;i<7;i++){const a=i*.9+.4,d=110+(i%3)*45,X=c.x+Math.cos(a)*d,Z=c.z+Math.sin(a)*d,Y=Math.max(H(X,Z),SEA)+55+(i%4)*14,r=7+(i%3)*4;
   M(g,co,roc,X,Y-r*.8,Z,r,r*1.8,r,false).rotation.x=Math.PI;M(g,cy,f,X,Y+.8,Z,r,2,r,false);M(g,oc,f,X,Y+9,Z,2,5,2,false);M(g,cy,eau,X+r*.85,Y-9,Z,.7,18,.4,false)}
  for(const p of places(c,40,30,200,2))M(g,oc,f,p.x,p.y+1.2,p.z,.7,1.6+Math.random()*2,.7,false)}};
setInterval(()=>{for(const{g,c}of groupes)g.visible=Math.hypot(hero.position.x-c.x,hero.position.z-c.z)<(mobile?280:420)},800);
})();
