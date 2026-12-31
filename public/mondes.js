/* Sanctuaires, marchés et rues construits avec les modèles 3D du projet, teintés par monde */
'use strict';
(()=>{
const chargeur=new THREE.GLTFLoader(),cache={},V=THREE.Vector3;
const charger=u=>cache[u]||(cache[u]=new Promise(r=>chargeur.load(u,f=>r(f.scene),undefined,()=>r(null))));
const TEINTE={ville:0xffffff,neige:0xc4dcff,lac:0xc8fff0,foret:0xd4ffc4,volcan:0xff9a80};
/* plan d'un sanctuaire : [modèle, x, z, angle, échelle] */
const P=[];const add=(m,x,z,a=0,k=1.4)=>P.push(['plus2/m'+m,x,z,a,k]);
for(let i=0;i<7;i++){add(48,0,i*7,0,1.8);for(const s of[-1,1]){add(35,s*4,i*7+3.5);add(40,s*6,i*7)}}
for(let i=0;i<18;i++)add(34,0,i*2.8-4);
for(const s of[-1,1]){add(39,s*4,-6);add(38,s*7,-6);for(let i=0;i<9;i++)add(47,s*14,i*5-18,1.5708)}
add(30,0,-13,0,2);add(32,0,-24,0,2);add(42,0,-8);add(45,0,-9);add(27,-10,4,1.5708);add(29,11,-14,0,2.4);add(36,10,6,-1.5708);add(37,-10,14,1.5708);
add(28,10,14,-1.5708);add(41,-10,-6,1.5708);add(31,-11,-18);add(43,3,-9);add(49,-9,24,1.5708);add(46,8,-2);
/* allée de stands, à droite du sanctuaire */
for(let i=0;i<6;i++){const z=i*7-12;P.push(['plus/s'+(i%3===2?2:0),24,z,-1.5708,1.3]);add([63,65][i%2],32,z,1.5708);add(64,30,z+1.5);add(66,28,z-2,0,1.6);add(72,32,z-2.5,1.5708)}
[1,3,4,5,6].forEach((n,i)=>P.push(['plus/s'+n,-26,i*9-14,1.5708,1.3]));
for(const s of[-1,1]){add(81,s*3,26,0,1.2);add(83,s*5,28)}add(82,0,-10);
P.push(['japanese_restaurant',-40,10,1.5708,0]);
const groupes=[];
function site(c){const plat=(x,z)=>H(x,z)>SEA+1&&!nearArrival(x,z)&&Math.abs(H(x+25,z)-H(x-25,z))<5&&Math.abs(H(x,z+25)-H(x,z-25))<5;
 for(let d=55;d<200;d+=15)for(let a=0;a<6.28;a+=.5){const x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(plat(x,z))return{x,z}}return{x:c.x+60,z:c.z+60}}
const avant=window.apresBatir;
window.apresBatir=()=>{avant&&avant();
 for(const c of[{id:'ville',x:hero.position.x,z:hero.position.z},...ZONES]){const S=site(c),g=new THREE.Group(),teinte=new THREE.Color(TEINTE[c.id]||0xffffff),mats=new Map();
  scene.add(g);groupes.push({g,S});(window.boites||[]).push({x:S.x,z:S.z-18,a:0,w:8,d:10});
  const teindre=m=>{let v=mats.get(m);if(!v){v=m.clone();if(v.color)v.color.multiply(teinte);mats.set(m,v)}return v};
  for(const[u,x,z,a,k]of P)charger('models/'+u+'.glb').then(src=>{if(!src)return;const o=src.clone(true),jeter=[];
   o.traverse(n=>{if(/convcol/i.test(n.name))jeter.push(n);else if(n.isMesh)n.material=Array.isArray(n.material)?n.material.map(teindre):teindre(n.material)});jeter.forEach(n=>n.parent&&n.parent.remove(n));
   let b=new THREE.Box3().setFromObject(o),d=b.getSize(new V()),mi=b.getCenter(new V()),e=k||16/Math.max(d.x,d.z);
   o.position.set(-mi.x,-b.min.y,-mi.z);const w=new THREE.Group();w.add(o);w.scale.setScalar(e);w.rotation.y=a;w.position.set(S.x+x,H(S.x+x,S.z+z),S.z+z);g.add(w)})}};
setInterval(()=>{for(const{g,S}of groupes)g.visible=Math.hypot(hero.position.x-S.x,hero.position.z-S.z)<260},700);
})();
