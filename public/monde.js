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
for(let i=0;i<(depart?18:5);i++)habitants.push([cx,cz,(depart?10:8)+i%6*5,i*2.4]);}
village(C.x,C.z,[32,52,72],.02,true);
[[-190,60],[170,150],[120,-210],[-200,-240],[360,160],[-330,200]].forEach(([x,z],i)=>village(x,z,[18,32],i/6,false));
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
/* habitants qui se promènent */
const gens=habitants.map(([cx,cz,r,a])=>{const g=new THREE.Group();g.position.set(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r);g.position.y=H(g.position.x,g.position.z);scene.add(g);return{g,cx,cz,r,a,s:(a%2<1?1:-1)*1.4/r,actif:false}});
let t=performance.now();(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,(now-t)/1000||0);t=now;
 for(const q of gens){const d=q.g.position.distanceTo(hero.position);q.g.visible=d<90;
  if(!q.actif){if(d<90&&window.remplacerPNJ){q.actif=true;window.remplacerPNJ(q.g,true)}continue}
  if(d>90||Math.sin(now*.0003+q.r+q.a)>.6)continue; /* pauses */
  q.a+=q.s*dt;const x=q.cx+Math.cos(q.a)*q.r,z=q.cz+Math.sin(q.a)*q.r;q.g.position.set(x,H(x,z),z);
  q.g.rotation.y=Math.atan2(-Math.sin(q.a)*q.s,Math.cos(q.a)*q.s)}})(t);
})();
