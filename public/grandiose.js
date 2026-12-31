/* Mondes denses, maisons japonaises variées, rendu des monstres et nouveau boss */
'use strict';
(()=>{
const S=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));
let graine=7;const alea=()=>(graine=graine*16807%2147483647)/2147483647;
const B=(w,h,d,y,x=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const toit=(w,h,d,y)=>new THREE.CylinderGeometry(.18,1,1,4).rotateY(Math.PI/4).scale(w*.72,h,d*.72).translate(0,y+h/2,0);
/* chaque type : [géométrie, rôle] ; rôles : 0 murs, 1 bois, 2 toit, 3 lumière */
const etage=(w,d,y,h)=>[[B(w,h,d,y+h/2),0],[B(w+.3,.25,d+.3,y+h),1],[B(w*.7,h*.45,.15,y+h*.5,0,d/2+.03),3],[B(.22,h,.22,y+h/2,-w/2,d/2),1],[B(.22,h,.22,y+h/2,w/2,d/2),1]];
const TYPES=[
 {w:6,d:5,p:[...etage(6,5,0,3),[toit(8,1,7,3),2],...etage(4.6,4,3.9,2.4),[toit(6.6,1.8,6,6.3),2]]},/* machiya */
 {w:8,d:5,p:[...etage(8,5,0,2.8),[toit(10.5,3.2,7.5,2.8),2]]},/* minka */
 {w:5,d:5,p:[[B(6,.5,6,.25),1],...etage(4,4,.5,2.4),[toit(7,1.6,7,2.9),2]]},/* maison de thé */
 {w:6,d:6,p:[0,1,2,3].flatMap(i=>[...etage(5-i,5-i,i*3,2.1),[toit(8.2-i*1.3,.9,8.2-i*1.3,i*3+2.1),2]]).concat([[B(.2,3,.2,13),3]])}/* pagode */
];
/* palettes : [murs, toit, bois, lumière] */
const PAL={ville:[0xefe2c4,0x2c3a5c,0x4a2c1c,0xffb050],neige:[0xdfe8f4,0xe8f4ff,0x3a3f5c,0x8fe8ff],lac:[0xf2ead8,0x1f7f8c,0x6a3a28,0x7ff0ff],
 foret:[0xd8d0a8,0x3f6a3a,0x4a3018,0xc8ff90],volcan:[0x4a3434,0x8a1c14,0x1c1014,0xff6a20]};
const boites=window.boites=window.boites||[];
const libre=(x,z,r)=>{const y=H(x,z);return y>SEA+1&&!nearArrival(x,z)&&Math.abs(H(x+r,z+r)-y)<2&&Math.abs(H(x-r,z-r)-y)<2&&!boites.some(b=>Math.hypot(b.x-x,b.z-z)<r+Math.max(b.w,b.d))};
const o=new THREE.Object3D();
function lot(geo,m,pts){if(!pts.length)return;const l=new THREE.InstancedMesh(geo,m,pts.length);
 pts.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.a||0,0);o.scale.setScalar(p.k||1);o.updateMatrix();l.setMatrixAt(i,o.matrix)});
 l.frustumCulled=false;scene.add(l)}
function quartier(nom,cx,cz,rmin,rmax,n){
 const c=PAL[nom],mats=[S(c[0]),S(c[2]),S(c[1],{flatShading:true,roughness:.55}),S(c[3],{emissive:c[3],emissiveIntensity:.9})];
 const pts=TYPES.map(()=>[]),lampes=[],arbres=[];
 for(let i=0,fait=0;i<n*8&&fait<n;i++){const a=alea()*6.283,r=rmin+alea()*(rmax-rmin),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
  if(Math.abs(x-cx)<6||Math.abs(z-cz)<6||!libre(x,z,4.5))continue;/* quatre avenues */
  const t=fait%19===0?3:fait%3,q={x,y:H(x,z)-.15,z,a:Math.atan2(cx-x,cz-z)};pts[t].push(q);fait++;
  boites.push({x,z,a:q.a,w:TYPES[t].w/2,d:TYPES[t].d/2});
  const dx=Math.sin(q.a),dz=Math.cos(q.a);lampes.push({x:x+dx*5,y:H(x+dx*5,z+dz*5),z:z+dz*5});
  if(fait%3===0){const X=x-dz*6,Z=z+dx*6;if(H(X,Z)>SEA+1&&!nearArrival(X,Z))arbres.push({x:X,y:H(X,Z),z:Z,k:.8+alea()*.6})}}
 TYPES.forEach((T,t)=>T.p.forEach(([g,r])=>lot(g,mats[r],pts[t])));
 lot(B(.18,2,.18,1),mats[1],lampes);lot(B(.55,.7,.55,2.3),mats[3],lampes);
 lot(new THREE.CylinderGeometry(.2,.35,3,6).translate(0,1.5,0),mats[1],arbres);
 const feuille=S({ville:0xffa8c8,neige:0xf4fbff,lac:0xffb8d8,foret:0x58b060,volcan:0xd8401c}[nom],{flatShading:true});
 [[0,4,0,2.2],[1.3,3.4,.4,1.4],[-1.2,3.6,-.5,1.5]].forEach(([x,y,z,r])=>lot(new THREE.IcosahedronGeometry(r,1).translate(x,y,z),feuille,arbres));
 /* portiques torii sur l'avenue et grande pagode visible de loin */
 const torii=[];for(let r=rmin+6;r<rmax;r+=14){const z=cz+r;if(H(cx,z)>SEA+1&&!nearArrival(cx,z))torii.push({x:cx,y:H(cx,z),z})}
 const rouge=S(0xc0281c);[B(.6,7,.6,3.5,-4),B(.6,7,.6,3.5,4),B(11,.6,.8,7),B(9,.4,.5,5.8)].forEach(g=>lot(g,rouge,torii));
 for(let a=.8;a<7;a+=.5){const x=cx+Math.cos(a)*(rmax+18),z=cz+Math.sin(a)*(rmax+18);if(!libre(x,z,9))continue;
  TYPES[3].p.forEach(([g,r])=>lot(g,mats[r],[{x,y:H(x,z),z,k:3.2}]));boites.push({x,z,a:0,w:8,d:8});break}
}
const batir=()=>{quartier('ville',hero.position.x,hero.position.z,35,190,420);
ZONES.forEach(q=>quartier(PAL[q.id]?q.id:'ville',q.x,q.z,60,175,220));};
let essais=0;const attente=setInterval(()=>{if(boites.length>100||++essais>30){clearInterval(attente);batir();window.apresBatir&&window.apresBatir()}},500);
})();
