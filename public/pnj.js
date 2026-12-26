/* Habitants articulés : hanches, genoux, épaules, coudes, et une apparence propre à chacun */
'use strict';
(()=>{
const mats={},M=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.75}));
const boule=new THREE.SphereGeometry(1,12,9),tube=new THREE.CylinderGeometry(1,.8,1,8),jupe=new THREE.CylinderGeometry(.22,.5,.65,12),cone=new THREE.ConeGeometry(1,1,12),boite=new THREE.BoxGeometry(1,1,1);
const P=(par,geo,c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m};
const G=(par,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
const PEAU=['#f6d3bd','#e8b48f','#c98d63','#9c6644','#6f4630'];
const CHEV=['#f5d76e','#1b1724','#8b4a24','#c0392b','#f4f4fb','#3b82f6','#10b981','#a855f7','#ec4899','#f97316','#8b8f99','#5b3a29','#14b8a6'];
const HABIT=['#9a1426','#1d4ed8','#15803d','#7c2d92','#b45309','#0f766e','#be185d','#334155','#ca8a04','#d9d4c7','#7f1d1d','#4338ca','#65a30d','#0369a1','#db2777'];
const BAS=['#2b2f3a','#4a3426','#1e3a5f','#3f4a2f','#5b1f2a','#6b6257'];
/* courbes du cycle de marche humain, t de 0 à 1 (0 = le talon touche le sol) */
const pic=(t,c,l)=>{let d=Math.abs(t-c);d=Math.min(d,1-d);return Math.exp(-d*d/(l*l))};
const hanche=t=>.17+.36*Math.cos(t*6.2832),genou=t=>.06+.3*pic(t,.15,.09)+1.02*pic(t,.72,.13);
let n=0;
window.creerHabitant=g=>{
  const i=n++,h=k=>{const v=Math.sin((i+1)*k)*43758.5453;return v-Math.floor(v)},pick=(a,k)=>a[Math.floor(h(k)*a.length)];
  g.traverse(o=>{if(o.isMesh)o.visible=false});
  const robe=h(3.1)<.45,peau=pick(PEAU,12.9),chev=pick(CHEV,78.2),haut=pick(HABIT,37.7),bas=pick(BAS,4.2),r=G(g,0,0,0),bassin=G(r,0,1.12,0);
  r.scale.setScalar(.86+h(9.7)*.24);
  const jambes=[-1,1].map(s=>{const c=G(bassin,s*.14,0,0);P(c,tube,robe?peau:bas,0,-.27,0,.12,.56,.12);
    const k=G(c,0,-.54,0);P(k,tube,robe?peau:bas,0,-.27,0,.095,.54,.095);P(k,boite,'#2a1c14',0,-.53,.07,.18,.12,.34);return{c,k}});
  const buste=G(bassin,0,0,0);
  P(buste,tube,haut,0,.34,0,.25+h(5.5)*.05,.66,.18);P(buste,tube,'#3b2a1a',0,.04,0,.23,.09,.19);
  if(robe)P(buste,jupe,haut,0,-.22,0,1,1,.8);
  const bras=[-1,1].map(s=>{const e=G(buste,s*.33,.6,0);P(e,tube,haut,0,-.2,0,.09,.42,.09);
    const c=G(e,0,-.4,0);P(c,tube,peau,0,-.18,0,.065,.36,.065);P(c,boule,peau,0,-.38,0,.075,.085,.075);return{e,c,s}});
  const tete=G(buste,0,.93,0);P(tete,boule,peau,0,0,0,.24,.26,.23);
  [-.085,.085].forEach(x=>P(tete,boule,'#1a1a24',x,.01,.215,.03,.04,.02));
  P(tete,boule,chev,0,.07,-.04,.265,.25,.25);
  const coupe=Math.floor(h(21.3)*4);
  if(coupe===1)P(tete,boule,chev,0,-.14,-.13,.24,.34,.13);          /* cheveux longs */
  if(coupe===2)P(tete,boule,chev,0,.28,-.09,.13,.13,.13);           /* chignon */
  if(coupe===3){const q=P(tete,cone,chev,0,-.14,-.33,.11,.55,.11);q.rotation.x=.5;} /* queue de cheval */
  const coif=h(33.1);
  if(coif<.14){P(tete,tube,'#6b4a2a',0,.22,0,.42,.05,.42);P(tete,cone,'#6b4a2a',0,.34,0,.22,.24,.22);}
  else if(coif<.22)P(tete,cone,haut,0,.4,-.03,.25,.45,.25);
  if(h(61.7)<.3)P(buste,boite,pick(HABIT,8.8),0,.28,-.23,.46,.62,.05); /* cape */
  let av=g.position.clone(),t=h(2.2),a=0,av_t=performance.now();
  (function vie(now){requestAnimationFrame(vie);const dt=Math.min(.05,Math.max(0,(now-av_t)/1000))||0;av_t=now||av_t;
    if(!g.parent)return;r.visible=g.position.distanceTo(hero.position)<75;
    const d=Math.hypot(g.position.x-av.x,g.position.z-av.z);av.copy(g.position);if(!r.visible)return;
    a+=((d>.002?1:0)-a)*Math.min(1,dt*7);
    t=(t+Math.min(d,.3)/(1.75*r.scale.x))%1; /* le pas suit la distance : pas de glissade */
    let appui=0;
    jambes.forEach((j,s)=>{const u=(t+s*.5)%1,H_=hanche(u)*a,K=genou(u)*a;j.c.rotation.x=-H_;j.k.rotation.x=K;
      appui=Math.max(appui,.54*Math.cos(H_)+.59*Math.cos(H_-K))});
    bassin.position.y=appui;
    bras.forEach((b,s)=>{const c=Math.cos((t+s*.5)*6.2832);b.e.rotation.x=.45*c*a;b.e.rotation.z=b.s*.08;b.c.rotation.x=-.12-(.3-.2*c)*a});
    buste.rotation.y=.09*Math.cos(t*6.2832)*a;buste.rotation.x=.05*a+Math.sin((now||0)*.002+i)*.012;
    tete.rotation.y=Math.sin((now||0)*.0006+i*7)*.35*(1-a);
  })(av_t);
};
})();
