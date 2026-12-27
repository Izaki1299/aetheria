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
/* emplacements réservés aux grandes maisons 3D : les petites maisons voisines sont retirées */
const sites=window.sitesJaponais=[];for(const m of maisons){const d=Math.hypot(m.x-C.x,m.z-C.z);if(sites.length<16&&d>45&&sites.every(s=>Math.hypot(s.x-m.x,s.z-m.z)>30))sites.push({x:m.x,y:m.y,z:m.z,a:m.a})}
for(let i=maisons.length-1;i>=0;i--)if(sites.some(s=>Math.hypot(s.x-maisons[i].x,s.z-maisons[i].z)<15))maisons.splice(i,1);

/* toutes les maisons et le château utilisent le modèle 3D « Japan House » (ExparG, CC BY 4.0) */
new THREE.GLTFLoader().load('models/maison1.glb',g=>{
 g.scene.updateMatrixWorld(true);const parts=[];g.scene.traverse(n=>{if(n.isMesh)parts.push(n)});
 const p=new THREE.Object3D(),m4=new THREE.Matrix4();
 const bb=new THREE.Box3().setFromObject(g.scene),boites=window.boites=window.boites||[];
 maisons.forEach(m=>{const k=.45*(m.h>1?1.15:1);boites.push({x:m.x,z:m.z,a:m.a,w:(bb.max.x-bb.min.x)*k/2*.85,d:(bb.max.z-bb.min.z)*k/2*.85})});
 parts.forEach(q=>{const lot=new THREE.InstancedMesh(q.geometry,q.material,Math.max(1,maisons.length));lot.count=maisons.length;lot.receiveShadow=true;lot.frustumCulled=false;
  maisons.forEach((m,i)=>{p.position.set(m.x,m.y,m.z);p.rotation.y=m.a;p.scale.setScalar(.45*(m.h>1?1.15:1));p.updateMatrix();lot.setMatrixAt(i,m4.multiplyMatrices(p.matrix,q.matrixWorld))});scene.add(lot)});
 /* grand château : le même modèle en très grand, avec quatre pavillons */
 for(let i=0;i<32;i++){const a=-1.57+i*.196,X=C.x+Math.cos(a)*215,Z=C.z+Math.sin(a)*215;if(!(libre(X,Z)&&H(X+25,Z)>SEA+1&&H(X-25,Z)>SEA+1))continue;
  [[0,0,3.2],[-32,18,1.1],[32,18,1.1],[-32,-18,1.1],[32,-18,1.1]].forEach(([dx,dz,k])=>{const c=g.scene.clone(true);c.scale.setScalar(k);c.position.set(X+dx,H(X+dx,Z+dz),Z+dz);c.rotation.y=Math.atan2(C.x-X,C.z-Z);scene.add(c);colliders.push([X+dx,Z+dz,8*k])});break}
});
/* habitants qui se promènent */
const gens=habitants.map(([cx,cz,r,a])=>{const g=new THREE.Group();g.position.set(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r);g.position.y=H(g.position.x,g.position.z);scene.add(g);return{g,cx,cz,r,a,s:(a%2<1?1:-1)*(1.3+a%1)/r,actif:false}});
let t=performance.now();(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,(now-t)/1000||0);t=now;
 for(const q of gens){const d=q.g.position.distanceTo(hero.position);q.g.visible=d<90;
  if(!q.actif){if(d<75&&window.remplacerPNJ){q.actif=true;window.remplacerPNJ(q.g,true)}continue}
  if(d>75||Math.sin(now*.0003+q.r+q.a)>.6)continue; /* pauses */
  q.a+=q.s*dt;const x=q.cx+Math.cos(q.a)*q.r,z=q.cz+Math.sin(q.a)*q.r;q.g.position.set(x,H(x,z),z);
  q.g.rotation.y=Math.atan2(-Math.sin(q.a)*q.s,Math.cos(q.a)*q.s)}})(t);
})();
