/* visages manga, boutique illustrée, villages, correctifs */
{const T=THREE;
/* boutique : photos des modèles 3D */
const tr=new T.WebGLRenderer({alpha:true,antialias:true});tr.setSize(260,260);tr.outputEncoding=T.sRGBEncoding;tr.toneMapping=T.ACESFilmicToneMapping;
const ts=new T.Scene(),tc=new T.PerspectiveCamera(30,1,.05,60),cache={};ts.add(new T.HemisphereLight(0xffffff,0x403050,1));
for(const[c,x,z]of[[0xfff0d0,2,4],[0x60a0ff,-4,-3]]){const l=new T.DirectionalLight(c,1.7);l.position.set(x,3,z);ts.add(l)}
const shot=(key,make)=>{if(!cache[key]){const[o,c,d]=make();ts.add(o);tc.position.set(c.x,c.y,c.z+d);tc.lookAt(c);tr.render(ts,tc);cache[key]=tr.domElement.toDataURL();ts.remove(o)}return cache[key]};
const oc=card;card=(title,...a)=>{const el=oc(title,...a);let src,i=WEAPONS.findIndex(w=>w.n===title);
if(i>=0)src=shot('w'+i,()=>{const w=WEAPONS[i].m.clone(),P=new T.Group();w.visible=true;P.add(w);P.rotation.z=-.7;P.updateMatrixWorld(true);const b=new T.Box3().setFromObject(P);return[P,b.getCenter(new T.Vector3()),b.getSize(new T.Vector3()).length()*1.8]});
else if((i=SKINS.findIndex(s=>s.n===title))>=0)src=shot(['s',i,look.outfit,look.hair,look.style,look.weapon].join(),()=>{const h=avatar([look.outfit,look.hair,look.style,look.weapon,i]);scene.remove(h);h.position.set(0,0,0);h.rotation.set(0,-.35,0);h.visible=true;return[h,new T.Vector3(0,1.25,0),5.2]});
if(src){const im=new Image();im.src=src;im.alt=title;im.style.cssText='width:100%;aspect-ratio:1;border-radius:12px;background:radial-gradient(circle,#7a5ab0,#120a22 70%)';el.prepend(im)}return el};
/* villages : nom, x, z, murs, toits, feuillage */
const VIL=[['Village Sakura',300,0,0xf3e6d8,0x9a1f2a,0xf7a8c8],['Village nordique',-390,-400,0x6a4a34,0xe8f0fa,0x2f5a48],['Village sur pilotis',440,-410,0x8a6a48,0x2a6a8a,0x4d8a3c],['Forge des cendres',300,340,0x4a3a36,0x2a1a18,0x6a4a30],['Village féérique',-420,440,0xf4ecd8,0xc83048,0x8a6ad0],['Hameau des blés',-300,30,0xe8d8b0,0xb07a30,0x86983a],['Bourg du sud',60,330,0xf0ead8,0x3a6ab0,0x4f7a2a],['Relais royal',-90,-330,0xd8d0c8,0x5a3a7a,0x3a7040],['Val des cerisiers',230,-230,0,0,0xf7a8c8],['Port aux vents',-230,-200,0,0,0x4f7a2a],['Clairière d\'or',200,210,0,0,0xd8b040],['Les Hauts Prés',-210,220,0,0,0x6c9434]];
const H0=H,deck=SEA+1.1;H=(x,z)=>Math.hypot(x-440,z+410)<46?Math.max(H0(x,z),deck):H0(x,z);
VIL.forEach(v=>v.base=Math.max(H(v[1],v[2]),SEA+2));const H1=H;H=(x,z)=>{let h=H1(x,z);for(const v of VIL){if(v===VIL[2])continue;const l=Math.hypot(x-v[1],z-v[2]);if(l<62)h+=(v.base-h)*(1-smooth(44,62,l))}return h};
for(const t of tiles){const g=t.objs[0].geometry,a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,H(a.getX(i),a.getZ(i)));a.needsUpdate=true;g.computeVertexNormals()}
const d=new T.Object3D(),M=(x,y,z,r=0,s=1)=>{d.position.set(x,y,z);d.rotation.set(0,r,0);d.scale.setScalar(s);d.updateMatrix();return d.matrix.clone()};
const Z=new T.Matrix4().makeScale(0,0,0),m4=new T.Matrix4(),inV=(x,z,r=60)=>VIL.some(v=>Math.hypot(x-v[1],z-v[2])<r);
for(const t of tiles)for(const o of t.objs)if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);if(inV(m4.elements[12],m4.elements[14]))o.setMatrixAt(i,Z)}o.instanceMatrix.needsUpdate=true}
const towns=VIL.map(([n,cx,cz],vi)=>{const G=new T.Group();scene.add(G);
for(let i=0;i<30;i++){const a=i<10?i/10*6.283+.4:(i-10)/20*6.283,l=i<10?25:47,x=cx+Math.cos(a)*l,z=cz+Math.sin(a)*l;maison(x,z,Math.atan2(cx-x,cz-z),vi+i,G)}
const y=H(cx,cz);if(!vi){const red=mat(0xc0202a);for(const s of[-3,3])mesh(cyl(.35,.4,7),red,cx+s,y+3.5,cz,G);mesh(box(9.5,.6,.8),red,cx,y+7,cz,G);mesh(box(7.5,.4,.5),red,cx,y+5.6,cz,G)}else{mesh(cyl(.2,.3,5),bark,cx,y+2.5,cz,G);mesh(ball(.7),glow(vi==3?0xff5a10:0xffd27a,2),cx,y+5.4,cz,G)}
if(vi==2){mesh(cyl(46,46,.4,48),mat(0x7a5434,{map:grain}),cx,deck-.25,cz,G);for(let i=0;i<24;i++)mesh(cyl(.4,.4,14,8),bark,cx+Math.cos(i/3.82)*44,deck-7,cz+Math.sin(i/3.82)*44,G)}
const folk_=[0,1].map(i=>{const g=person(VILLAGERS[(vi*2+i)%VILLAGERS.length][3]);g.userData.hat.visible=false;scene.add(g);return g});return{n,x:cx,z:cz,G,folk:folk_}});
/* ---------- places monumentales et architecture héroïque des douze cités ---------- */
for(const [v,vi] of towns.map((v,i)=>[v,i])){
  const cx=v.x,cz=v.z,y=H(cx,cz),G=v.G;
  const stone=mat(VIL[vi][3]||0xd8d0c8,{roughness:.72}),trim=mat(VIL[vi][4]||0x9a6a7a,{metalness:.22,roughness:.38}),gold=mat(0xffd27a,{metalness:.62,roughness:.24,emissive:0x805020,emissiveIntensity:.28});
  const disk=(r,yy,depth,m)=>mesh(cyl(r,r,depth,64),m,cx,yy,cz,G);
  disk(13,y+.08,.28,stone);disk(10.5,y+.24,.12,trim);disk(8.7,y+.32,.1,stone);
  for(let k=0;k<16;k++){const a=k*Math.PI/8,x=cx+Math.cos(a)*11.8,z=cz+Math.sin(a)*11.8;
    mesh(cyl(.22,.3,2.4,10),trim,x,y+1.4,z,G);mesh(new T.SphereGeometry(.34,16,12),gold,x,y+2.75,z,G)}
  // Fontaine à gradins, bassin et cristal central
  mesh(cyl(4.2,4.7,.55,48),trim,cx,y+.55,cz,G);mesh(cyl(3.55,3.8,.22,48),stone,cx,y+.88,cz,G);
  mesh(cyl(2.15,2.15,.38,40),trim,cx,y+1.15,cz,G);mesh(cyl(.42,.7,2.6,16),stone,cx,y+2.45,cz,G);
  const crystal=mesh(new T.OctahedronGeometry(1.05,1),glow(vi===3?0xff6538:vi===2?0x63dfff:0xffc7ec,1.35),cx,y+4.05,cz,G);crystal.scale.y=1.6;
  const halo=mesh(new T.TorusGeometry(1.55,.055,8,64),gold,cx,y+3.7,cz,G);halo.rotation.x=Math.PI/2;
  // Porte d'entrée cérémonielle : deux tours et un arc lumineux
  const gateZ=cz+58,gateY=H(cx,gateZ);
  for(const side of[-1,1]){const x=cx+side*8;
    mesh(box(3.2,13,3.2),stone,x,gateY+6.5,gateZ,G);
    mesh(new T.ConeGeometry(2.45,3.8,8),trim,x,gateY+14.8,gateZ,G);
    mesh(box(3.6,.5,3.6),gold,x,gateY+12.9,gateZ,G);
    {const lamp=new T.PointLight(vi===3?0xff7040:0xffd58a,1.1,24);lamp.position.set(x,gateY+10,gateZ);G.add(lamp)}
  }
  mesh(box(19,1.1,2.5),trim,cx,gateY+12.2,gateZ,G);
  mesh(box(13,.45,2.8),gold,cx,gateY+13,gateZ,G);
  // Parvis rayonnant et lanternes d'allée
  for(let k=-4;k<=4;k++){
    const x=cx+k*3.1,z=cz+18;
    mesh(box(2.7,.09,2.7),k%2?stone:trim,x,y+.48,z,G);
    if(Math.abs(k)%2===0){mesh(cyl(.12,.18,2.6,10),trim,x,y+1.35,z+2.1,G);mesh(new T.OctahedronGeometry(.34),glow(0xffd18a,1.1),x,y+2.85,z+2.1,G)}
  }
}

/* ---------- détails 3D supplémentaires pour chaque visage et silhouette ---------- */
{
 const eyeWhite=pbr(0xfff5ed,{roughness:.18}),shine=new T.MeshBasicMaterial({color:0xffffff}),orn=pbr(0xe8bd68,{metalness:.72,roughness:.22});
 const targets=[hero,...folk.map(f=>f.g),...towns.flatMap(v=>v.folk),...Object.values(CAST).map(c=>c.g).filter(Boolean)];
 for(const root of targets){
   const head=root.getObjectByName('head')||root.userData?.head;
   if(!head||head.userData?.aetheriaDetail)continue;head.userData.aetheriaDetail=true;
   // Reflets oculaires et iris plus lisibles en volume
   for(const side of[-1,1]){
     const glint=mesh(ball(.018),shine,side*.075,.03,.19,head);glint.scale.set(.55,.75,.3);
     const ear=mesh(new T.SphereGeometry(.045,16,12),pbr(0xe9a9a0,{roughness:.6}),side*.195,-.015,0,head);ear.scale.set(.5,1.2,.65);
     if(root.userData?.hat)mesh(new T.TorusGeometry(.045,.012,6,16),orn,side*.22,-.015,.005,head).rotation.y=Math.PI/2;
   }
   // Col, broche et épaulières : détails stylisés, non sexualisés
   const collar=mesh(new T.TorusGeometry(.205,.027,8,32),orn,0,1.88,0,root);collar.rotation.x=Math.PI/2;
   mesh(new T.OctahedronGeometry(.075),glow(0x9deaff,.8),0,1.82,.22,root);
   for(const side of[-1,1]){
     const pa=mesh(new T.SphereGeometry(.12,16,12),orn,side*.31,1.73,0,root);pa.scale.set(1.25,.55,1.1);
   }
 }
}

/* milliers d'arbres en plus */
const bins={},tree_=(x,z,col,pine)=>{const y=H(x,z);if(y<SEA+1.5||y>40||inV(x,z)||nearArrival(x,z)||(zoneAt(x,z)||{}).id==='volcan')return;const i=tileOf(x,z),b=bins[i]||(bins[i]=[[],[],[]]),q=[M(x,y-.2,z,rnd()*6,.7+rnd()*.8),col];b[pine?1:2].push(q);b[0].push(q)};
for(const v of VIL)for(let i=0;i<170;i++){const a=rnd()*6.283,r=48+rnd()*65;tree_(v[1]+Math.cos(a)*r,v[2]+Math.sin(a)*r,v[5],v[2]<-350)}
for(let i=0;i<5000;i++){const[x,z]=spot(60);const p=i%3==0;tree_(x,z,p?0x2a5c34:0x5a8a30,p)}
const kit=[[trunkG,bark],[LOD[1],leafMat(needles)],[LOD[2],leafMat(broad)]];
for(const i in bins)kit.forEach(([g,m],j)=>{const l=bins[i][j];if(!l.length)return;const geo=g.clone(),t=tiles[i];geo.boundingSphere=new T.Sphere(new T.Vector3(t.x,30,t.z),TILE);const im=new T.InstancedMesh(geo,m,l.length);l.forEach(([q,c],n)=>{im.setMatrixAt(n,q);if(j)im.setColorAt(n,C(c).convertSRGBToLinear())});scene.add(im);t.objs.push(im)});
gx=1e9;
/* correctifs */
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
lavaPools.push([500,500,19]);
const br=scene.onBeforeRender;scene.onBeforeRender=function(r,s,c,rt){br.call(this,r,s,c,rt);const p=hero.position;if(c!==cam||Math.hypot(p.x-ARENA.x,p.z-ARENA.z)>60||p.y>H(ARENA.x,ARENA.z)+30)return;const dx=c.position.x-ARENA.x,dz=c.position.z-ARENA.z,l=Math.hypot(dx,dz);if(l>60){c.position.x=ARENA.x+dx*60/l;c.position.z=ARENA.z+dz*60/l;c.updateMatrixWorld()}};
let cur='';const step=now=>{requestAnimationFrame(step);const p=hero.position;for(const v of towns){const l=Math.hypot(p.x-v.x,p.z-v.z);v.G.visible=l<(look.quality?260:520);
v.folk.forEach((g,i)=>{if(!(g.visible=l<90))return;const a=now/7000+i*3.1,x=v.x+Math.cos(a)*9,z=v.z+Math.sin(a)*9,w=Math.sin(now/170+i)*.5,u=g.userData;g.position.set(x,H(x,z),z);g.rotation.y=-a;u.legL.rotation.x=u.armR.rotation.x=w;u.legR.rotation.x=u.armL.rotation.x=-w});
if(l<40&&cur!==v.n&&$('menu').hidden){cur=v.n;say('🏘️ '+v.n)}}};requestAnimationFrame(step)}
