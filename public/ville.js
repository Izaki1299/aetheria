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
/* grand restaurant : façade fermée (murs, toit, porte). L'intérieur n'existe que dans la scène d'entrée. */
const RW=9,RD=8.15; /* demi-largeur et demi-profondeur */
function facade(s){
  const g=new THREE.Group();g.position.set(s.x,s.y,s.z);g.rotation.y=s.a;scene.add(g);vivants.push({o:g,d:150});
  const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
  const platre=M(0xd9c7a3),bois=M(0x3a2317),tuile=M(0x26304a,{roughness:.6,flatShading:true}),
    papier=M(0xffe2a8,{emissive:0xffa640,emissiveIntensity:.7}),rouge=M(0xa8202a,{side:THREE.DoubleSide}),lanterne=M(0xff5a3c,{emissive:0xff3a1a,emissiveIntensity:.9});
  const bloc=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  bloc(RW*2,7.6,RD*2,0,.8,0,platre);                      /* murs, qui descendent sous le sol si le terrain penche */
  bloc(RW*2+.3,.5,RD*2+.3,0,.25,0,bois);bloc(RW*2+.3,.35,RD*2+.3,0,4.6,0,bois);
  for(let x=-RW;x<=RW;x+=4.5)for(const z of[-RD,RD])bloc(.35,4.6,.35,x,2.3,z,bois);
  for(let z=-RD/2;z<=RD/2;z+=RD/2)for(const x of[-RW,RW])bloc(.35,4.6,.35,x,2.3,z,bois);
  const fenetre=(x,z,cote)=>{bloc(cote?.1:2.6,1.7,cote?2.6:.1,x,2.4,z,papier);bloc(cote?.14:.1,1.7,cote?.1:.14,x,2.4,z,bois);bloc(cote?.14:2.6,.1,cote?2.6:.14,x,2.4,z,bois)};
  for(const x of[-6.75,-2.25,2.25,6.75])fenetre(x,-RD-.05);
  for(const x of[-6.75,6.75])fenetre(x,RD+.05);
  for(const z of[-6,-2,2,6])for(const x of[-RW-.05,RW+.05])fenetre(x,z,true);
  const toit=new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT2,1,4).rotateY(Math.PI/4),tuile);toit.scale.set(RW+1.4,3.6,RD+1.4);toit.position.y=6.55;toit.castShadow=true;g.add(toit);
  bloc(2.8,3.3,.2,0,1.65,RD+.05,bois);bloc(2.3,2.9,.1,0,1.45,RD+.18,papier);bloc(.1,2.9,.14,0,1.45,RD+.22,bois); /* porte */
  for(const x of[-.9,0,.9])bloc(.85,.9,.06,x,2.75,RD+.4,rouge); /* rideau noren */
  bloc(4,.2,1.4,0,3.45,RD+.6,bois);
  for(const x of[-2.1,2.1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),lanterne);l.scale.y=1.35;l.position.set(x,2.7,RD+.55);g.add(l)}
}
const village=(window.village||[]).map(([x,z,a],i)=>({x,z,a,y:H(x,z),k:i%2?3:1}));
for(const k of[0,1,3])loader.load('models/maison'+k+'.glb',g=>{const bb=new THREE.Box3().setFromObject(g.scene);
  const poser=(s,echelle)=>{const m=g.scene.clone(true);m.position.set(s.x,s.y,s.z);m.rotation.y=s.a;m.scale.setScalar(echelle);scene.add(m);vivants.push({o:m,d:150});
    const w=(bb.max.x-bb.min.x)*echelle/2*.88,d=(bb.max.z-bb.min.z)*echelle/2*.88;mur(s,0,0,w,d)};
  sites.forEach((s,i)=>{if(i%4===k)poser(s,1)});village.forEach(s=>{if(s.k===k)poser(s,.62)});
},undefined,e=>console.warn('maison non chargée',k,e));
/* serveuses et accueil */
const local=(s,lx,lz)=>[s.x+lx*Math.cos(s.a)+lz*Math.sin(s.a),s.z-lx*Math.sin(s.a)+lz*Math.cos(s.a)];
sites.forEach((s,i)=>{if(i%4!==2)return;
  facade(s);mur(s,0,0,RW,RD);restos.push({s,etat:0});
  const g=new THREE.Group(),os={};const[x,z]=local(s,2.9,RD+1.3);g.position.set(x,H(x,z),z);g.rotation.y=s.a;scene.add(g);vivants.push({o:g,d:60});s.serveuse={g,os};
  loader.load('models/hab'+(i%8?2:1)+'.glb',f=>{const m=f.scene,b=new THREE.Box3().setFromObject(m),h=2.3/(b.max.y-b.min.y);
    m.scale.setScalar(h);m.position.y=-b.min.y*h;m.rotation.y=Math.PI;g.add(m);
    m.traverse(n=>{n.frustumCulled=false;const r=n.name.match(/^J_Bip_([LR])_(UpperArm|UpperLeg|LowerLeg)$/);if(r){os[r[1]+r[2]]=n;if(r[2]==='UpperArm')n.rotation.z=(r[1]==='L'?1:-1)*1.25}});
  });
});
function accueil(){for(const r of restos){const s=r.s,dx=hero.position.x-s.x,dz=hero.position.z-s.z,x=dx*Math.cos(s.a)-dz*Math.sin(s.a),z=dx*Math.sin(s.a)+dz*Math.cos(s.a),
    porte=Math.abs(x)<1.4&&z>RD&&z<RD+1.4&&!flying; /* juste devant la porte */
  if(porte&&!r.etat&&playing&&!window.cine&&window.entrerResto){r.etat=1;window.entrerResto(()=>{const[px,pz]=local(s,0,RD+3);hero.position.set(px,H(px,pz),pz)})}
  if(!porte)r.etat=0;
}}
let t=performance.now();(function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,Math.max(0,(now-t)/1000))||0;t=now||t;
  accueil();for(const v of vivants){v.o.visible=v.o.position.distanceTo(hero.position)<v.d;}})(t);
document.getElementById('mm')?.insertAdjacentHTML('beforeend','<small style="position:relative;z-index:2;opacity:.6;font-size:10px;max-width:90%;text-align:center">Maisons (CC BY 4.0, Sketchfab) : « Japan House Restaurant by night » hervecastaing · « Japan House » ExparG · « Resto ni Teo » LowPolyBoy · « Japanese house 2.0 » annzep — modèles optimisés</small>');
})();
