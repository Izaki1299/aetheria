/* Habitants anime avec squelette complet (modèles d'exemple VRoid, licence CC0) */
'use strict';
(()=>{
const modeles=[],NB=6,loader=new THREE.GLTFLoader(),MAX=matchMedia('(pointer:coarse)').matches?12:24;
for(let i=0;i<NB;i++)loader.load('models/hab'+i+'.glb',g=>{modeles[i]=g.scene},undefined,e=>console.warn('habitant non chargé',i,e));
const CHEV=['#ffffff','#f5d76e','#c0603a','#6b7cff','#5fd3a8','#c98bff','#ff8fc0','#8a6a58','#9a9aa8','#ff6b5a'];
const HABIT=['#ffffff','#ff9a9a','#9ab8ff','#a8e6a0','#d9a8ff','#ffd27f','#8fe0e0','#b0b0c0'];
function copier(src){const c=src.clone(true),a=[],b=[],map=new Map();src.traverse(n=>a.push(n));c.traverse(n=>b.push(n));a.forEach((n,i)=>map.set(n,b[i]));
  a.forEach(n=>{if(n.isSkinnedMesh){const d=map.get(n);d.bind(new THREE.Skeleton(n.skeleton.bones.map(x=>map.get(x)),n.skeleton.boneInverses),n.bindMatrix)}});return c}
function fabriquer(q){
  const i=q.i,theo=typeof folk!=='undefined'&&folk.some(f=>f.g===q.g&&f.name.startsWith('Théo')),
    m=copier(modeles[theo?3:i%modeles.length]), /* Théo : hab3.glb, un garçon */
    w=new THREE.Group(),os={};
  m.traverse(n=>{
    const r=n.name.match(/^J_Bip_([LR])_(UpperLeg|LowerLeg|Foot|UpperArm|LowerArm)$/);if(r)os[r[1]+r[2]]=n;
    const c=n.name.match(/^J_Bip_C_(Hips|Spine)$/);if(c)os[c[1]]=n;
    if(!n.isMesh)return;n.frustumCulled=false;
    const teindre=x=>{const c=x.clone();if(/_HAIR/.test(x.name))c.color.set(CHEV[(i*7+3)%CHEV.length]);else if(/_CLOTH/.test(x.name))c.color.set(HABIT[(i*5+1)%HABIT.length]);return c};
    n.material=Array.isArray(n.material)?n.material.map(teindre):teindre(n.material);
  });
  m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m),h=(2.15+(i*37%30)/100)/(b.max.y-b.min.y);
  m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;w.add(m);q.g.add(w);return{w,os,h:w,av:q.g.position.clone(),t:(i*.37)%1,a:0};
}
/* marche enregistrée sur un humain (voir rig.js) : la cadence suit la distance parcourue, sans glissade */
function marcher(v,g,dt,now){
  const d=Math.hypot(g.position.x-v.av.x,g.position.z-v.av.z);v.av.copy(g.position);
  const vit=d<1&&dt>0?d/dt:0;v.vit=(v.vit||0)+(vit-(v.vit||0))*Math.min(1,dt*8);
  v.a+=((v.vit>.15?1:0)-v.a)*Math.min(1,dt*7);
  const taille=2.25,allure=Math.max(.8,v.vit);
  v.t=(v.t+Math.min(d,.5)/(RIG.foulee(allure)*taille))%1;
  const s=RIG.marche(v.t*6.28318,allure),a=v.a,o=v.os;
  [['L',1],['R',-1]].forEach(([c,sg])=>{const h=s['th'+c]*a,k=s['ge'+c]*a+.04,br=s['br'+c]*a,co=s['co'+c];
    if(o[c+'UpperLeg'])o[c+'UpperLeg'].rotation.x=-h;
    if(o[c+'LowerLeg'])o[c+'LowerLeg'].rotation.x=-k;
    if(o[c+'Foot'])o[c+'Foot'].rotation.x=h+k-.04+(s['pi'+c]*a-h-k)*.35;
    if(o[c+'UpperArm'])o[c+'UpperArm'].rotation.set(-br*.8,0,sg*1.38);
    if(o[c+'LowerArm'])o[c+'LowerArm'].rotation.y=-sg*(.15-co*.55*a)});
  if(o.Hips){o.Hips.rotation.y=s.hanches*.45*a;if(o.Spine)o.Spine.rotation.set(Math.sin(now*.0017+g.id)*.012*(1-a),-s.hanches*.45*a+s.torsion*.5*a,0)}
  v.w.position.y=s.saut*taille*a+Math.sin(now*.002+g.id)*.006*(1-a);
}
/* partagé avec plus.js (kimonos) */
window.habitantsAnime={modeles,NB,copier};
let actifs=[],tri=0,t0=performance.now();
(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,Math.max(0,(now-t0)/1000))||0;t0=now||t0;
  if(Object.keys(modeles).length<NB)return;
  if(now-tri>600){tri=now;
    const proches=(window.habitants||[]).filter(q=>q.g.parent&&q.g.visible&&q.g.position.distanceTo(hero.position)<60)
      .sort((a,b)=>a.g.position.distanceTo(hero.position)-b.g.position.distanceTo(hero.position)).slice(0,MAX);
    actifs.forEach(q=>{if(!proches.includes(q)){q.r.userData.remplace=false;q.v.w.visible=false}});
    let neufs=0;actifs=proches.filter(q=>{if(!q.v){if(neufs>=3)return false;neufs++;q.v=fabriquer(q);}q.v.w.visible=true;q.r.userData.remplace=true;return true});
  }
  for(const q of actifs)marcher(q.v,q.g,dt,now);
})(t0);
})();
