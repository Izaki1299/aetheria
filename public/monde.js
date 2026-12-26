/* Monde agrandi : cité autour du départ, six villages, lanternes et habitants */
'use strict';
(()=>{const C=hero.position.clone(),M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
const libre=(x,z)=>H(x,z)>SEA+1&&!zoneAt(x,z)&&!nearArrival(x,z);
const occupes=scene.children.filter(o=>o!==hero&&(o.isGroup||o.isMesh)&&(o.position.x||o.position.z)).map(o=>o.position);
const maisons=[],lampes=[],habitants=[];
function village(cx,cz,rayons,toit,depart){rayons.forEach((r,n)=>{const nb=Math.floor(r*6.283/15);for(let i=0;i<nb;i++){
  if(i%(nb>>2)===0)continue; /* quatre rues */
  const a=i/nb*6.283+n*.2,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=H(x,z);
  if(!(depart?H(x,z)>SEA+1:libre(x,z))||Math.abs(H(x+4,z+4)-y)>2.5||occupes.some(p=>Math.hypot(p.x-x,p.z-z)<9))continue;
  maisons.push({x,y,z,a:Math.atan2(cx-x,cz-z),h:i%3?1:1.5,toit:toit+(i%3)*.025});
  if(i%2)lampes.push([cx+Math.cos(a+.2)*(r-7),cz+Math.sin(a+.2)*(r-7)]);
}});
for(let i=0;i<(depart?170:16);i++)habitants.push([cx,cz,(depart?6+i%22*6:8+i%7*6),i*2.4]);}
village(C.x,C.z,[32,52,72,94,116,138],.02,true);
[[-190,60],[170,150],[120,-210],[-200,-240],[360,160],[-330,200],[300,-80],[-90,300],[-380,-60],[60,420],[-60,-380],[420,40]].forEach(([x,z],i)=>village(x,z,[18,32,48],i/12,false));
/* maisons instanciées : très peu coûteux même par centaines */
const n=maisons.length,o=new THREE.Object3D(),col=new THREE.Color(),p=new THREE.Object3D();
const lot=(geo,mat,nb)=>{const m=new THREE.InstancedMesh(geo,mat,Math.max(1,nb));m.count=nb;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m};
const vitre=M(0xffc870,{emissive:0xff9a30,emissiveIntensity:.8}),bois=M(0x4a2e1a);
const socle=lot(new THREE.BoxGeometry(7.6,3,6.6),M(0x77716a),n),murs=lot(new THREE.BoxGeometry(7,1,6),M(0xf1e6cf),n),
 toits=lot(new THREE.ConeGeometry(5.9,3.8,4).rotateY(.785),M(0xffffff,{roughness:.6}),n),porte=lot(new THREE.BoxGeometry(1.4,2.4,.15),bois,n),
 fen=lot(new THREE.BoxGeometry(1.1,1.1,.15),vitre,n*4),poutres=lot(new THREE.BoxGeometry(7.2,.22,6.2),bois,n*2),chem=lot(new THREE.BoxGeometry(.8,2.4,.8),M(0x8a5a48),n);
maisons.forEach((m,i)=>{p.position.set(m.x,m.y,m.z);p.rotation.y=m.a;p.updateMatrix();const H_=4*m.h;
 const put=(lm,k,x,y,z,sy=1)=>{o.position.set(x,y,z);o.scale.set(1,sy,1);o.updateMatrix();o.matrix.premultiply(p.matrix);lm.setMatrixAt(k,o.matrix)};
 put(socle,i,0,-1,0);put(murs,i,0,.5+H_/2,0,H_);put(toits,i,0,.5+H_+1.9,0);put(porte,i,0,1.7,3.05);put(chem,i,2,H_+2.6,-1);
 put(poutres,i*2,0,.6,0);put(poutres,i*2+1,0,H_+.45,0);
 [-2.3,2.3].forEach((x,j)=>{put(fen,i*4+j*2,x,2.4,3.05);put(fen,i*4+j*2+1,x,H_-.8,3.05)});
 toits.setColorAt(i,col.setHSL(m.toit%1,.55,.38))});
const mats=lot(new THREE.CylinderGeometry(.09,.13,3.4,6),bois,lampes.length),feux=lot(new THREE.SphereGeometry(.32,10,8),M(0xffd58a,{emissive:0xffa840,emissiveIntensity:1.6}),lampes.length);
o.scale.set(1,1,1);o.rotation.set(0,0,0);lampes.forEach(([x,z],i)=>{const y=H(x,z);o.position.set(x,y+1.7,z);o.updateMatrix();mats.setMatrixAt(i,o.matrix);o.position.y=y+3.6;o.updateMatrix();feux.setMatrixAt(i,o.matrix)});
/* remparts et tours de la cité */
const mur=[],tours=[];for(let i=0;i<120;i++){const a=i/120*6.2832,x=C.x+Math.cos(a)*156,z=C.z+Math.sin(a)*156;
 if(i%30<2||H(x,z)<SEA+1)continue;(i%10===5?tours:mur).push([x,H(x,z),z,a])}
const rem=lot(new THREE.BoxGeometry(2,9,8.6),M(0x9a948a),mur.length),tt=lot(new THREE.CylinderGeometry(3.4,4,18,12),M(0x8d877d),tours.length),tc=lot(new THREE.ConeGeometry(4.6,7,12),M(0x8c2f39),tours.length);
mur.forEach(([x,y,z,a],i)=>{o.position.set(x,y+2.5,z);o.rotation.y=-a;o.updateMatrix();rem.setMatrixAt(i,o.matrix)});o.rotation.y=0;
tours.forEach(([x,y,z],i)=>{o.position.set(x,y+6,z);o.updateMatrix();tt.setMatrixAt(i,o.matrix);o.position.y=y+18.5;o.updateMatrix();tc.setMatrixAt(i,o.matrix)});
/* on ne traverse plus les maisons, les tours ni les remparts (moteur de collision du jeu) */
maisons.forEach(m=>colliders.push([m.x,m.z,3.8]));tours.forEach(([x,y,z])=>colliders.push([x,z,4.2]));mur.forEach(([x,y,z])=>colliders.push([x,z,4.4]));
/* grand château royal, visible depuis toute la cité */
(()=>{let X,Z;for(let i=0;i<32;i++){const a=-1.57+i*.196,x=C.x+Math.cos(a)*215,z=C.z+Math.sin(a)*215;if(libre(x,z)&&H(x+25,z)>SEA+1&&H(x-25,z)>SEA+1){X=x;Z=z;break}}
if(X===undefined)return;const Y=H(X,Z),pierre=M(0xe8e1d5),tuile=M(0x2f4a9c,{roughness:.45}),or=M(0xffd766,{emissive:0xb8860b,emissiveIntensity:.5});
const P=(geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(X+x,Y+y,Z+z);q.castShadow=q.receiveShadow=true;scene.add(q)};
const tour=(x,z,r,h)=>{P(new THREE.CylinderGeometry(r,r*1.12,h,16),pierre,x,h/2-3,z);P(new THREE.ConeGeometry(r*1.35,r*3,16),tuile,x,h-3+r*1.5,z);P(new THREE.SphereGeometry(r*.18,10,8),or,x,h-3+r*3,z);
 for(let k=0;k<6;k++)P(new THREE.BoxGeometry(.9,1.8,.9),vitre,x+Math.sin(k*1.05)*r,h*.65,z+Math.cos(k*1.05)*r);colliders.push([X+x,Z+z,r*1.15])};
P(new THREE.BoxGeometry(30,26,22),pierre,0,10,0);P(new THREE.ConeGeometry(21,14,4).rotateY(.785),tuile,0,30,0);
tour(0,0,6,58);[[-19,-14],[19,-14],[-19,14],[19,14]].forEach(([x,z])=>tour(x,z,4.5,34));[[-9,12],[9,12]].forEach(([x,z])=>tour(x,z,3,44));
colliders.push([X,Z,17]);})();
/* habitants qui se promènent */
const gens=habitants.map(([cx,cz,r,a])=>{const g=new THREE.Group();g.position.set(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r);g.position.y=H(g.position.x,g.position.z);scene.add(g);return{g,cx,cz,r,a,s:(a%2<1?1:-1)*(1.3+a%1)/r,actif:false}});
let t=performance.now();(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,(now-t)/1000||0);t=now;
 for(const q of gens){const d=q.g.position.distanceTo(hero.position);q.g.visible=d<90;
  if(!q.actif){if(d<75&&window.remplacerPNJ){q.actif=true;window.remplacerPNJ(q.g,true)}continue}
  if(d>75||Math.sin(now*.0003+q.r+q.a)>.6)continue; /* pauses */
  q.a+=q.s*dt;const x=q.cx+Math.cos(q.a)*q.r,z=q.cz+Math.sin(q.a)*q.r;q.g.position.set(x,H(x,z),z);
  q.g.rotation.y=Math.atan2(-Math.sin(q.a)*q.s,Math.cos(q.a)*q.s)}})(t);
})();
