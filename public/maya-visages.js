/* MAYA — visages vivants : clignements, lèvres et sourcils.
   Les modèles n'ont pas de formes faciales : on les calcule à partir des yeux et de la bouche de chaque visage. */
'use strict';
(()=>{
const lisse=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const faits=new WeakMap();
function zone(pos,index,cote){const b={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};let n=0;
  for(let k=0;k<index.count;k++){const i=index.getX(k),x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);if(cote&&Math.sign(x)!==cote)continue;n++;
    b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y);b.z0=Math.min(b.z0,z);b.z1=Math.max(b.z1,z)}
  return n?b:null}
/* trois déformations : yeux fermés, bouche ouverte, sourcils inquiets */
function formes(pos,blanc,bouche,sourcil){
  let f=faits.get(pos);if(f)return f;
  const n=pos.count,cli=new Float32Array(pos.array.length),ouv=new Float32Array(pos.array.length),sou=new Float32Array(pos.array.length);
  const yeux=[zone(pos,blanc,1),zone(pos,blanc,-1)].filter(Boolean),m=bouche&&zone(pos,bouche,0);
  const sour=new Set();if(sourcil)for(let k=0;k<sourcil.count;k++)sour.add(sourcil.getX(k));
  for(let i=0;i<n;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);let cy=y,oy=y,sy=y;
    for(const e of yeux){const cx=(e.x0+e.x1)/2,rx=(e.x1-e.x0)/2,h=e.y1-e.y0,ligne=e.y0+h*.28;
      if(z>e.z1+.012)continue;
      const dx=Math.abs(x-cx)/(rx*1.7),dy=y>e.y1?(y-e.y1)/(h*.9):y<e.y0?(e.y0-y)/(h*.5):0;
      if(!sour.has(i)){const w=(1-lisse((dx-.68)/.32))*(1-lisse(dy));if(w>0)cy=y+(ligne+(y-ligne)*.06-y)*w}
      else if(Math.sign(x)===Math.sign(cx)){const dedans=1-lisse(Math.abs(x)/(Math.abs(cx)+rx));sy=y+h*(.34*dedans-.06)}}
    if(m&&z<m.z1+.012){const cx=(m.x0+m.x1)/2,cm=(m.y0+m.y1)/2,rx=Math.max(.012,(m.x1-m.x0)/2),h=.016;
      const dx=Math.abs(x-cx)/(rx*1.25);
      if(dx<1&&y<cm+.002&&y>cm-.05){const w=(1-dx*dx)*(y>cm-.012?1:1-lisse((cm-.012-y)/.038));oy=y-h*w}}
    const o=i*3;cli.set([x,cy,z],o);ouv.set([x,oy,z],o);sou.set([x,sy,z],o)}
  f=[cli,ouv,sou].map(a=>new THREE.BufferAttribute(a,3));faits.set(pos,f);return f}
/* prépare le visage d'un personnage et renvoie sa commande, ou null si le modèle ne s'y prête pas */
window.visage=racine=>{
  const groupes=new Map();
  racine.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;const nom=[].concat(o.material)[0].name||'';
    if(!/Face|Eye/i.test(nom))return;const pos=o.geometry.attributes.position;if(pos.isInterleavedBufferAttribute)return;
    let g=groupes.get(pos);if(!g)groupes.set(pos,g={meshes:[]});g.meshes.push(o);
    if(/EyeWhite/i.test(nom))g.blanc=o.geometry.index;if(/FaceMouth/i.test(nom))g.bouche=o.geometry.index;if(/Brow/i.test(nom))g.sourcil=o.geometry.index});
  const liste=[];
  for(const[pos,g]of groupes){if(!g.blanc)continue;const f=formes(pos,g.blanc,g.bouche,g.sourcil);
    for(const o of g.meshes){o.geometry.morphAttributes.position=f;o.material=[].concat(o.material)[0].clone();o.material.morphTargets=true;o.updateMorphTargets();liste.push(o)}}
  if(!liste.length)return null;
  let prochain=1+Math.random()*3,t0=0;
  return{meshes:liste,
    maj(t,parle,emotion=0){if(t>prochain){t0=t;prochain=t+2+Math.random()*3.5}
      const c=t-t0<.16?Math.sin((t-t0)/.16*Math.PI):0,b=parle?Math.max(0,Math.sin(t*15)*.6+Math.sin(t*9.7)*.4):0;
      for(const o of liste){const i=o.morphTargetInfluences;i[0]=Math.max(c,emotion<0?.22:0);i[1]=b;i[2]=emotion<0?1:0}},
    regler(c,b,s){for(const o of liste){const i=o.morphTargetInfluences;i[0]=c;i[1]=b;i[2]=s}}}};
})();
