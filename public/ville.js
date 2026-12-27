/* Maisons japonaises en 3D (modèles Sketchfab CC BY 4.0) et serveuses */
'use strict';
(()=>{
const loader=new THREE.GLTFLoader(),sites=window.sitesJaponais||[],vivants=[];
const boites=window.boites=window.boites||[],restos=[];
/* murs solides : rectangles orientés, on repousse le joueur par le côté le plus proche */
window.mursSolides=p=>{for(const b of boites){const dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(dx)>25||Math.abs(dz)>25)continue;
  const c=Math.cos(b.a),sn=Math.sin(b.a);let x=dx*c-dz*sn,z=dx*sn+dz*c;const px=b.w+.5-Math.abs(x),pz=b.d+.5-Math.abs(z);if(px<=0||pz<=0||p.y>H(b.x,b.z)+9)continue;
  if(px<pz)x+=Math.sign(x||1)*px;else z+=Math.sign(z||1)*pz;p.x=b.x+x*c+z*sn;p.z=b.z-x*sn+z*c}};
const mur=(s,lx,lz,w,d)=>boites.push({x:s.x+lx*Math.cos(s.a)+lz*Math.sin(s.a),z:s.z-lx*Math.sin(s.a)+lz*Math.cos(s.a),a:s.a,w,d});
const village=(window.village||[]).map(([x,z,a],i)=>({x,z,a,y:H(x,z),k:i%2?3:1}));
for(let k=0;k<4;k++)loader.load('models/maison'+k+'.glb',g=>{const bb=new THREE.Box3().setFromObject(g.scene);
  const poser=(s,echelle)=>{const m=g.scene.clone(true);m.position.set(s.x,s.y,s.z);m.rotation.y=s.a;m.scale.setScalar(echelle);scene.add(m);vivants.push({o:m,d:150});
    const w=(bb.max.x-bb.min.x)*echelle/2*.88,d=(bb.max.z-bb.min.z)*echelle/2*.88;
    if(k===2){ /* restaurant : on entre par la façade, les trois autres côtés sont fermés */
      mur(s,0,-d,w,.4);mur(s,-w,0,.4,d);mur(s,w,0,.4,d);
      const mats=[],plan=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4);m.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.clippingPlanes=[plan];mats.push(n.material)}});
      restos.push({s,w,d,plan,etat:0});
    }else mur(s,0,0,w,d);};
  sites.forEach((s,i)=>{if(i%4===k)poser(s,1)});village.forEach(s=>{if(s.k===k)poser(s,.62)});
},undefined,e=>console.warn('maison non chargée',k,e));
R.localClippingEnabled=true;
/* serveuses et accueil */
const local=(s,lx,lz)=>[s.x+lx*Math.cos(s.a)+lz*Math.sin(s.a),s.z-lx*Math.sin(s.a)+lz*Math.cos(s.a)];
sites.forEach((s,i)=>{if(i%4!==2)return;
  const g=new THREE.Group(),os={};const[x,z]=local(s,1.5,3);g.position.set(x,H(x,z),z);g.rotation.y=s.a;scene.add(g);vivants.push({o:g,d:60});s.serveuse={g,os};
  loader.load('models/hab'+(i%8?2:1)+'.glb',f=>{const m=f.scene,b=new THREE.Box3().setFromObject(m),h=2.3/(b.max.y-b.min.y);
    m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;g.add(m);
    m.traverse(n=>{n.frustumCulled=false;const r=n.name.match(/^J_Bip_([LR])_(UpperArm|UpperLeg|LowerLeg)$/);if(r){os[r[1]+r[2]]=n;if(r[2]==='UpperArm')n.rotation.z=(r[1]==='L'?1:-1)*1.25}});
  });
});
const bulle=document.createElement('div');bulle.hidden=true;bulle.style.cssText='position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:40;max-width:88%;background:#1c1836ee;color:#fff;border:2px solid #ffd27f;border-radius:14px;padding:12px 16px;text-align:center';
bulle.innerHTML='<p style="margin:0 0 8px"></p><button style="font:inherit;padding:8px 18px;border-radius:10px"></button>';document.body.appendChild(bulle);
const texte=bulle.querySelector('p'),bouton=bulle.querySelector('button');
function dire(t,action,libelle){texte.textContent='Serveuse : « '+t+' »';bouton.hidden=!action;bouton.textContent=libelle||'';bouton.onclick=action;bulle.hidden=false;
  try{const v=new SpeechSynthesisUtterance(t);v.lang='fr-FR';v.pitch=1.3;speechSynthesis.cancel();speechSynthesis.speak(v)}catch(e){}}
function accueil(now,dt){for(const r of restos){const s=r.s,dx=hero.position.x-s.x,dz=hero.position.z-s.z,x=dx*Math.cos(s.a)-dz*Math.sin(s.a),z=dx*Math.sin(s.a)+dz*Math.cos(s.a),
    dedans=Math.abs(x)<r.w&&Math.abs(z)<r.d&&!flying,v=s.serveuse;
  r.plan.constant=dedans?s.y+3.3:1e4; /* le toit s'efface quand on est à l'intérieur */
  if(!v)continue;
  if(dedans&&!r.etat){r.etat=1;r.but=local(s,-3,-1);dire('Irasshaimase ! Bienvenue. Suivez-moi, je vous installe à table.')}
  if(!dedans&&r.etat){r.etat=0;window.assisResto=false;bulle.hidden=true;r.but=local(s,1.5,3)}
  let marche=0;if(r.but){const g=v.g,ex=r.but[0]-g.position.x,ez=r.but[1]-g.position.z,d=Math.hypot(ex,ez);
    if(d>.1){const p=Math.min(d,dt*2);g.position.x+=ex/d*p;g.position.z+=ez/d*p;g.rotation.y=Math.atan2(ex,ez);marche=1}
    else{r.but=null;g.rotation.y=Math.atan2(hero.position.x-g.position.x,hero.position.z-g.position.z);
      if(r.etat===1){r.etat=2;dire('Voici votre table. Installez-vous, je vous en prie.',()=>{const[cx,cz]=local(s,-3,.6);hero.position.set(cx,H(cx,cz),cz);r.siege=[cx,cz];window.assisResto=true;r.etat=3;dire('Très bien ! Je reviens prendre votre commande.',()=>{window.assisResto=false;bulle.hidden=true},'Se lever')},'S’asseoir')}}}
  if(window.assisResto&&r.siege&&Math.hypot(hero.position.x-r.siege[0],hero.position.z-r.siege[1])>.4){window.assisResto=false;bulle.hidden=true}
  const a=marche*Math.sin(now*.008)*.45,o=v.os;if(o.LUpperLeg){o.LUpperLeg.rotation.x=a;o.RUpperLeg.rotation.x=-a;o.LLowerLeg.rotation.x=-Math.max(0,-a)*1.6;o.RLowerLeg.rotation.x=-Math.max(0,a)*1.6}
}}
let t=performance.now();(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,Math.max(0,(now-t)/1000))||0;t=now||t;
  accueil(now||0,dt);for(const v of vivants){v.o.visible=v.o.position.distanceTo(hero.position)<v.d;}})(t);
document.getElementById('mm')?.insertAdjacentHTML('beforeend','<small style="position:relative;z-index:2;opacity:.6;font-size:10px;max-width:90%;text-align:center">Maisons (CC BY 4.0, Sketchfab) : « Japan House Restaurant by night » hervecastaing · « Japan House » ExparG · « Resto ni Teo » LowPolyBoy · « Japanese house 2.0 » annzep — modèles optimisés</small>');
})();
