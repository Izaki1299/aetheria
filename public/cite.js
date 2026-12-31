/* Cités japonaises : architecture 3D instanciée, un style par monde (Hikari, Yukihana, Asahi, Midori, Enkazan) */
'use strict';
(()=>{
const mobile=matchMedia('(pointer:coarse)').matches,V=THREE.Vector3,COL=new THREE.Color();
const TH={
 hikari:{mur:0xe8dcc0,bois:0x4a2c1c,toit:0x28335c,rive:0xc9a24a,rouge:0xb02a2a,lum:0xffc870,pierre:0x7c7a82,feuille:0xffa8c8},
 yuki:{mur:0xd8e6f4,bois:0x3c4458,toit:0x4a78a8,rive:0xbfe8ff,rouge:0x3a6ab0,lum:0x9fe8ff,pierre:0x8c9cb4,feuille:0xf2f8ff,neige:0xf4f9ff},
 asahi:{mur:0xf0e4cc,bois:0x6a4628,toit:0x14707a,rive:0xf0c060,rouge:0xc0452a,lum:0xffd890,pierre:0x6c8088,feuille:0x58c890},
 midori:{mur:0x9a7a50,bois:0x46301c,toit:0x3c6a34,rive:0x9ac060,rouge:0x8a4a2a,lum:0xc8ff90,pierre:0x66705c,feuille:0x3aa860},
 enkazan:{mur:0x3a2c2a,bois:0x1c1210,toit:0x8a1c14,rive:0xff9a30,rouge:0x5a0c08,lum:0xff6a18,pierre:0x2c262a,feuille:0x7a2a18}};

/* ---------- assemblage d'un bâtiment en deux maillages (matière et lumière) ---------- */
let simple=false; /* version lointaine : seulement les grandes formes */
function atelier(){const a={p:[],n:[],c:[]},l={p:[],n:[],c:[]};
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new V(),nm=new THREE.Matrix3(),un=new V(1,1,1);
  const add=(geo,coul,x=0,y=0,z=0,ry=0,rx=0,rz=0,dest=a)=>{if(simple&&geo.type!=='BufferGeometry'){geo.computeBoundingSphere();if(geo.boundingSphere.radius<1.5)return}const g=geo.index?geo.toNonIndexed():geo;m.compose(new V(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),un);nm.getNormalMatrix(m);
    const P=g.attributes.position,N=g.attributes.normal;COL.set(coul).convertSRGBToLinear();
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);dest.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();dest.n.push(v.x,v.y,v.z);dest.c.push(COL.r,COL.g,COL.b)}};
  const B=(w,h,d,c,x,y,z,ry,rx,rz)=>(!simple||Math.min(w,d)>1||(h>3&&w+d>.6))&&add(new THREE.BoxGeometry(w,h,d),c,x,y,z,ry,rx,rz);
  const L=(w,h,d,c,x,y,z,ry)=>!simple&&add(new THREE.BoxGeometry(w,h,d),c,x,y,z,ry,0,0,l);
  const C=(r1,r2,h,c,x,y,z,n=8)=>add(new THREE.CylinderGeometry(r1,r2,h,n),c,x,y,z);
  const fin=o=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));return o.p.length?g:null};
  return{add,B,L,C,l,fin:()=>[fin(a),fin(l)]}}

/* toit à croupe aux avant-toits retroussés ; W, D : demi-largeurs ; h : hauteur ; r : demi-faîtage */
function pan(W,D,h,r,lift,de=0,a=1){const pos=[],idx=[],N=simple?1:6,K=simple?1:4;let base=0;
  const point=(face,s,v)=>{const w=W+(r-W)*v,d=D*(1-v)+.04*v,y=h*Math.pow(v,1.55)+lift*Math.pow(Math.abs(s),3)*(1-v)*(1-v);
    return face===0?[s*w,y,d]:face===1?[w,y,-s*d]:face===2?[-s*w,y,-d]:[-w,y,s*d]};
  for(let f=0;f<4;f++){for(let k=0;k<=K;k++){const v=de+(a-de)*k/K;for(let i=0;i<=N;i++)pos.push(...point(f,i/N*2-1,v))}
    for(let k=0;k<K;k++)for(let i=0;i<N;i++){const p=base+k*(N+1)+i,u=p+N+1;idx.push(p,p+1,u+1,p,u+1,u)}base+=(K+1)*(N+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
function toit(A,t,W,D,y,h,lift=.55){const r=Math.max(.15,W-D);
  A.add(pan(W,D,h,r,lift),t.toit,0,y,0);
  A.add(pan(W*.985,D*.985,h*.88,r,lift),t.bois,0,y-.14,0);              /* dessous de l'avant-toit */
  if(t.neige)A.add(pan(W,D,h,r,lift,.34,1),t.neige,0,y+.09,0);
  A.B(r*2+.3,.28,.32,t.neige||t.rive,0,y+h+.05,0);for(const s of[-1,1])A.B(.24,.6,.34,t.rive,s*(r+.2),y+h+.3,0,0,0,-s*.35);
  for(const x of[-1,1])for(const z of[-1,1]){const k=Math.hypot(W-r,D);A.B(.16,.16,k*.62,t.toit,x*(r+(W-r)*.66),y+h*.3+lift*.2,z*D*.66,Math.atan2(x*(W-r),z*D),.42)}}
/* un étage : murs, poteaux, poutres, shoji éclairés */
function etage(A,t,w,d,h,y,porte){A.B(w*2,h,d*2,t.mur,0,y+h/2,0);
  for(const yy of[.08,h-.12])A.B(w*2+.16,.18,d*2+.16,t.bois,0,y+yy,0);
  const nx=Math.max(2,Math.round(w*2/1.9)),nz=Math.max(1,Math.round(d*2/1.9));
  for(let i=0;i<=nx;i++){const x=-w+i*w*2/nx;for(const z of[-d,d])A.B(.18,h,.18,t.bois,x,y+h/2,z)}
  for(let i=1;i<nz;i++){const z=-d+i*d*2/nz;for(const x of[-w,w])A.B(.18,h,.18,t.bois,x,y+h/2,z)}
  const baie=(x,z,larg,cote)=>{const hh=h*.48;A.L(cote?.05:larg,hh,cote?larg:.05,t.lum,x,y+h*.52,z);
    for(const k of[-.25,0,.25]){A.B(cote?.09:.045,hh,cote?.045:.09,t.bois,x+(cote?0:k*larg),y+h*.52,z+(cote?k*larg:0))}
    for(const k of[-.5,.5])A.B(cote?.1:larg+.08,.08,cote?larg+.08:.1,t.bois,x,y+h*.52+k*hh,z)};
  for(let i=0;i<nx;i++){const x=-w+(i+.5)*w*2/nx;if(porte&&i===(nx>>1)){A.B(w*2/nx-.3,h*.82,.09,t.bois,x,y+h*.41,d+.03);
      for(const k of[-.3,0,.3])A.B(.42,.6,.05,t.rouge,x+k*1.5,y+h*.8,d+.14)}else if(i%2===0||!porte)baie(x,d+.04,w*2/nx*.6);
    if(i%2===0)baie(x,-d-.04,w*2/nx*.55)}
  for(let i=0;i<nz;i++)if(i%2===0){const z=-d+(i+.5)*d*2/nz;baie(w+.04,z,d*2/nz*.55,true);baie(-w-.04,z,d*2/nz*.55,true)}}
function lanterne(A,t,x,y,z){A.add(new THREE.SphereGeometry(.24,10,8).scale(1,1.35,1),t.lum,x,y,z,0,0,0,A.l);A.C(.13,.13,.08,t.bois,x,y+.33,z);A.C(.13,.13,.08,t.bois,x,y-.33,z)}
function terrasse(A,t,w,d){A.B(w*2+1.4,.35,d*2+1.4,t.bois,0,.55,0);A.B(w*2+1.6,3.4,d*2+1.6,t.pierre,0,-1.35,0);
  for(let x=-w-.6;x<=w+.6;x+=1.1)if(Math.abs(x)>1){A.B(.09,.7,.09,t.rouge,x,1.05,d+.65)}
  for(const s of[-1,1])A.B(w-.4,.09,.09,t.rouge,s*(w/2+.5),1.4,d+.65);A.B(1.6,.25,.6,t.pierre,0,.2,d+1)}
const BAT={
  machiya(A,t){const w=3.4,d=2.6;terrasse(A,t,w,d);etage(A,t,w,d,2.9,.7,true);toit(A,t,w+1.3,d+1.3,3.55,2.3);for(const s of[-1,1])lanterne(A,t,s*2.1,2.9,d+.75);return[w+.5,d+.5]},
  etages(A,t){const w=4,d=3;terrasse(A,t,w,d);etage(A,t,w,d,3,.7,true);toit(A,t,w+1.2,d+1.2,3.6,1.1,.4);etage(A,t,w-.7,d-.6,2.6,4.3);toit(A,t,w+.4,d+.6,6.85,2.4);
    for(const s of[-1,0,1])lanterne(A,t,s*2.6,3.05,d+.9);A.B(.9,1.8,.1,t.rouge,w-.4,2.2,d+.6);return[w+.5,d+.5]},
  the(A,t){const w=2.3,d=2;terrasse(A,t,w+.8,d+.5);etage(A,t,w,d,2.5,.7,true);toit(A,t,w+1.7,d+1.6,3.15,1.9,.75);lanterne(A,t,w+.8,2.4,d+.8);
    A.C(.05,.05,2.6,t.bois,-w-1,2,d+.3);A.C(0,1.1,.45,t.rouge,-w-1,3.35,d+.3,12);return[w+.4,d+.4]},
  pagode(A,t){A.B(9,4,9,t.pierre,0,-1,0);let y=1,w=3.2;for(let i=0;i<5;i++){etage(A,t,w,w,2.4,y,i===0);toit(A,t,w+1.7,w+1.7,y+2.4,1.25,.65);y+=3.15;w*=.86}
    A.C(.09,.14,4.4,t.rive,0,y+2,0);for(let i=0;i<6;i++)A.C(.5-i*.05,.5-i*.05,.1,t.rive,0,y+1+i*.45,0,12);return[4,4]},
  temple(A,t){const w=6,d=4.2;A.B(w*2+3,5,d*2+3,t.pierre,0,-1.2,0);for(let i=0;i<4;i++)A.B(4,.34,.6,t.pierre,0,1.15-i*.33,d+1.6+i*.55);
    etage(A,t,w-1,d-1,3.8,1.3,true);for(let x=-w;x<=w;x+=3)for(const z of[-d,d])A.C(.24,.28,3.9,t.rouge,x,3.25,z);
    for(const z of[-d,d])A.B(w*2+.5,.35,.4,t.rouge,0,5.1,z);toit(A,t,w+1.8,d+2,5.25,3.6,1.1);for(const s of[-1,1])lanterne(A,t,s*2.4,4.2,d+.4);return[w,d]},
  tour(A,t){for(const x of[-1.6,1.6])for(const z of[-1.6,1.6])A.C(.17,.26,8,t.bois,x,3.4,z);
    for(const y of[2,4.5])for(const s of[-1,1]){A.B(3.4,.14,.14,t.bois,0,y,s*1.6);A.B(.14,.14,3.4,t.bois,s*1.6,y,0)}
    A.B(4.4,.3,4.4,t.bois,0,7.4,0);for(const s of[-1,1]){A.B(4.4,.5,.12,t.rouge,0,7.9,s*2.15);A.B(.12,.5,4.4,t.rouge,s*2.15,7.9,0)}
    for(const x of[-1.5,1.5])for(const z of[-1.5,1.5])A.B(.2,2.6,.2,t.bois,x,8.8,z);toit(A,t,2.9,2.9,10.1,1.9,.7);lanterne(A,t,0,9.2,0);return[1.9,1.9]},
  chateau(A,t){const base=(w,h,y)=>A.add(new THREE.CylinderGeometry(w*1.414,(w+3)*1.414,h,4,1).rotateY(Math.PI/4),t.pierre,0,y,0);
    base(14,13,2);let y=8.5,w=12,d=10;for(let i=0;i<5;i++){etage(A,t,w,d,3.6,y,i===0);toit(A,t,w+2.6,d+2.6,y+3.6,i===4?5:2.2,1.2);
      if(i%2===1)for(const s of[-1,1])A.add(pan(3.4,2.4,2.4,1,.6),t.toit,0,y+3.9,s*(d+1.2));y+=5;w-=2.1;d-=1.8}
    for(const s of[-1,1]){A.B(.6,1.9,.6,t.rive,s*1.9,y+2.4,0,0,0,-s*.4)}for(const s of[-1,1])for(const x of[-9,-3,3,9])lanterne(A,t,x,10.6,s*11);return[16,15]},
  /* maisons sur pilotis et cabanes dans les arbres */
  pilotis(A,t){const w=3.2,d=2.6;for(const x of[-w-.4,0,w+.4])for(const z of[-d-.4,d+.4])A.C(.2,.26,14,t.bois,x,-6.4,z);
    A.B(w*2+2.4,.35,d*2+2.4,t.bois,0,.55,0);etage(A,t,w,d,2.8,.7,true);toit(A,t,w+1.3,d+1.3,3.5,2.3,.8);
    for(const s of[-1,1]){A.B(.09,.09,d*2+2.2,t.rouge,s*(w+1.1),1.5,0);for(let z=-d-1;z<=d+1;z+=1.1)A.B(.09,.9,.09,t.rouge,s*(w+1.1),1.1,z);lanterne(A,t,s*2,2.8,d+.8)}return[w+.9,d+.9]},
  arbre(A,t){A.C(1.2,2.2,26,t.bois,0,11,0,10);for(let i=0;i<5;i++){const a=i*1.257;A.add(new THREE.ConeGeometry(.9,5,6),t.bois,Math.cos(a)*2,.8,Math.sin(a)*2,0,Math.sin(a)*.7,-Math.cos(a)*.7)}
    A.C(5.6,4.4,.45,t.bois,0,9,0,14);for(let i=0;i<14;i++){const a=i*.449;A.B(.14,1.1,.14,t.rouge,Math.cos(a)*5.4,9.7,Math.sin(a)*5.4);lanterne(A,t,Math.cos(a*3)*5.2,8.3,Math.sin(a*3)*5.2)}
    const s=atelier();etage(s,t,2,1.8,2.4,0,true);toit(s,t,3.2,3,2.4,1.9,.7);const[g,l]=s.fin();A.add(g,0,0,0,0);
    for(let i=0;i<9;i++){const a=i*2.4,r=i?4+i%3*2:0;A.add(new THREE.IcosahedronGeometry(4.5+i%3,1),i%2?t.feuille:t.toit,Math.cos(a)*r,24+i%4*1.6,Math.sin(a)*r)}
    return[2,2]},
  /* petits décors */
  lampe(A,t){A.C(.35,.45,.25,t.pierre,0,.12,0,6);A.C(.13,.16,1.3,t.pierre,0,.85,0,6);A.B(.7,.12,.7,t.pierre,0,1.55,0);A.L(.42,.42,.42,t.lum,0,1.83,0);
    for(const x of[-.22,.22])for(const z of[-.22,.22])A.B(.07,.45,.07,t.pierre,x,1.83,z);A.C(0,.66,.4,t.neige||t.pierre,0,2.26,0,4);return[.3,.3]},
  torii(A,t){for(const s of[-1,1]){A.C(.34,.42,7.4,t.rouge,s*3.4,3.2,0,10);A.C(.55,.6,.6,t.pierre,s*3.4,.2,0,10);lanterne(A,t,s*2.4,4.4,0)}
    A.B(8,.42,.4,t.rouge,0,5.5,0);A.B(9,.4,.55,t.rouge,0,6.7,0);A.B(9.8,.34,.75,t.neige||t.bois,0,7.1,0);for(const s of[-1,1])A.B(1.3,.34,.75,t.neige||t.bois,s*5.2,7.34,0,0,0,s*.3);return null},
  cerisier(A,t){A.C(.22,.42,3.4,t.bois,0,1.5,0);for(let i=0;i<4;i++){const a=i*1.571;A.add(new THREE.CylinderGeometry(.07,.14,2.2,5),t.bois,Math.cos(a)*.7,3.4,Math.sin(a)*.7,0,Math.sin(a)*.7,-Math.cos(a)*.7)}
    for(let i=0;i<8;i++){const a=i*2.4,r=i?1.6:0;A.add(new THREE.IcosahedronGeometry(1.25+i%3*.25,1).scale(1,.75,1),i%3?t.feuille:t.neige||t.feuille,Math.cos(a)*r,4.1+i%3*.6,Math.sin(a)*r)}return[.4,.4]},
  bambou(A,t){for(let i=0;i<7;i++){const a=i*2.4,r=.25+i*.16,h=5+i%4;A.C(.08,.11,h,i%2?0x6a9a3a:0x86b048,Math.cos(a)*r,h/2,Math.sin(a)*r,6);
      for(let k=1;k<4;k++)A.add(new THREE.ConeGeometry(.5,.9,4).scale(1,1,.3),t.feuille,Math.cos(a)*r+.2,h*.55+k*.8,Math.sin(a)*r,a*k,0,1.1)}return[.7,.7]}};

/* ---------- placement ---------- */
const matiere=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide}),lueur=new THREE.MeshBasicMaterial({vertexColors:true});
const TAILLE=mobile?120:140,quartiers=[],places=[],ilots=[],boites=window.boites=window.boites||[];
/* graine fixe : la ville est identique à chaque partie et pour tous les joueurs */
let graine=7;const hasard=()=>(graine=(graine*48271)%2147483647)/2147483647;
function libre(x,z,r){
  if(Math.abs(x)>915||Math.abs(z)>915||nearArrival(x,z)||Math.hypot(x,z+640)<120||Math.hypot(x,z-60)<50)return false;
  for(const p of places)if(Math.hypot(p[0]-x,p[1]-z)<p[2]+r)return false;
  for(const b of boites)if(Math.hypot(b.x-x,b.z-z)<Math.max(b.w,b.d)+r)return false;
  for(const c of colliders)if(Math.hypot(c[0]-x,c[1]-z)<c[2]+r)return false;
  if(window.sitesJaponais)for(const s of window.sitesJaponais)if(Math.hypot(s.x-x,s.z-z)<13+r)return false;
  return true}
function sol(x,z,w){const h=[H(x,z),H(x+w,z+w),H(x-w,z+w),H(x+w,z-w),H(x-w,z-w)];return{y:h[0],min:Math.min(...h),max:Math.max(...h)}}
function quartier(nom,cx,cz,theme){const q={nom,cx,cz,t:TH[theme],lots:{},g:new THREE.Group()};scene.add(q.g);quartiers.push(q);return q}
function poser(q,type,x,z,a,o={}){const r=o.r??{machiya:4.6,etages:5.3,the:4,pagode:5.5,temple:8.5,tour:2.8,chateau:21,pilotis:5.2,arbre:6.5,lampe:.8,torii:4.5,cerisier:2,bambou:1.3}[type];
  if(!o.force&&!libre(x,z,r))return false;
  const s=sol(x,z,r*.7);let y=s.y;
  if(type==='pilotis'){if(s.y>SEA+1.2||s.y<-11.5)return false;y=SEA+.7}
  else{if(s.min<SEA+.5||s.max-s.min>(o.pente??(r>6?4.5:3)))return false;if(r>2.5)y=(s.y+s.max)/2}
  if(o.sec&&lavaDist(x,z)<o.sec+r)return false;
  (q.lots[type]=q.lots[type]||[]).push([x,y,z,a,o.k||1]);if(type!=='torii')places.push([x,z,r*(o.serre||1)]);return true}
/* des rues en anneaux autour d'un centre, avec quatre grandes avenues */
function anneaux(q,rayons,choix,o={}){const{cx,cz}=q;for(const R of rayons){const pas=(o.pas||13.5)/R;
  for(let a=hasard()*pas;a<6.283;a+=pas){const av=Math.abs(angGap(a,Math.round(a/1.5708)*1.5708))*R;if(av<7)continue;
    const x=cx+Math.cos(a)*R+(hasard()-.5)*2,z=cz+Math.sin(a)*R+(hasard()-.5)*2,face=Math.atan2(cx-x,cz-z),type=choix[(hasard()*choix.length)|0];
    if(poser(q,type,x,z,face,o)&&hasard()<.55){const dx=Math.cos(a+pas/2)*(R-6.5),dz=Math.sin(a+pas/2)*(R-6.5);poser(q,o.petit&&hasard()<.5?o.petit:'lampe',cx+dx,cz+dz,face,o)}}}
}
function avenues(q,de,a,pas=26){for(let k=0;k<4;k++){const c=Math.cos(k*1.5708),s=Math.sin(k*1.5708);for(let d=de;d<a;d+=pas){
  const x=q.cx+c*d,z=q.cz+s*d;if(H(x,z)>SEA+1&&libre(x,z,2))poser(q,'torii',x,z,Math.atan2(c,s),{r:3,force:true});
  for(const e of[-1,1])poser(q,'lampe',x+c*pas/2-s*e*5,z+s*pas/2+c*e*5,0)}}}
function semer(q,type,n,r1,r2,o){for(let i=0,k=0;i<n*4&&k<n;i++){const a=hasard()*6.283,d=r1+Math.sqrt(hasard())*(r2-r1);if(poser(q,type,q.cx+Math.cos(a)*d,q.cz+Math.sin(a)*d,hasard()*6.283,o))k++}}
function monument(q,type,dist,angles,o={}){for(const d of[dist,dist+25,dist-25,dist+50])for(const a of angles){const x=q.cx+Math.cos(a)*d,z=q.cz+Math.sin(a)*d;
  if(poser(q,type,x,z,Math.atan2(q.cx-x,q.cz-z),Object.assign({pente:9},o)))return true}return false}

function batir(){
  const Z=Object.fromEntries(ZONES.map(z=>[z.id,z])),centre=quartier('Hikari',0,60,'hikari');
  monument(centre,'chateau',265,[1.57,2.2,.95,3.3,-.15,3.9,5.5]);
  for(const a of[.55,2.6,3.75,5.7])monument(centre,'pagode',185,[a,a+.25,a-.25]);
  for(const a of[1.1,2.05,4.2,5.2])monument(centre,'temple',150,[a,a+.3,a-.3]);
  avenues(centre,45,330,30);
  anneaux(centre,[62,83,105,127,149,171,196,222,250,278,306],['machiya','machiya','etages','etages','the','machiya','tour'],{petit:'cerisier'});
  semer(centre,'cerisier',160,45,340);

  const y=quartier('Yukihana',Z.neige.x,Z.neige.z,'yuki');
  monument(y,'chateau',95,[4.2,3.4,5,2.5]);monument(y,'temple',48,[0,3.14,4.7]);for(const a of[.8,2.4,4.9])monument(y,'pagode',128,[a,a+.3]);
  avenues(y,22,170);anneaux(y,[30,52,73,94,116,138,160],['machiya','etages','machiya','the','tour'],{petit:'cerisier'});semer(y,'cerisier',70,20,230);

  const l=quartier('Asahi',Z.lac.x,Z.lac.z,'asahi');
  anneaux(l,[62,80,98,116,134],['pilotis'],{pas:17,petit:null});
  monument(l,'temple',176,[0,3.14,4.3,1]);for(const a of[2.2,5.3])monument(l,'pagode',190,[a,a+.3]);
  anneaux(l,[160,182,205,228,252],['machiya','etages','the','the','machiya'],{petit:'cerisier'});semer(l,'cerisier',80,150,270);semer(l,'bambou',60,160,280);

  const f=quartier('Midori',Z.foret.x,Z.foret.z,'midori');
  monument(f,'temple',55,[1.57,0,3.14]);for(const a of[.7,2.5,4.1])monument(f,'pagode',125,[a,a+.3]);
  anneaux(f,[34,78,128],['arbre'],{pas:36});anneaux(f,[55,100,152,176,200],['the','machiya','the','etages'],{petit:'bambou'});
  semer(f,'bambou',150,20,240);semer(f,'arbre',14,60,250);

  const v=quartier('Enkazan',Z.volcan.x,Z.volcan.z,'enkazan'),o={sec:7,pente:5};
  for(const a of[3.9,4.7,3.1])if(monument(v,'chateau',272,[a],{sec:10,pente:11}))break;
  for(const a of[2.6,3.5,4.3,5.2,1.9])monument(v,'tour',222,[a,a+.2],o);for(const a of[3.3,5,1.5])monument(v,'pagode',260,[a,a+.3],o);
  anneaux(v,[232,252,272,292,312],['machiya','etages','machiya','tour','the'],Object.assign({petit:'lampe'},o));semer(v,'cerisier',50,230,330,o);

  /* hameaux le long des routes entre la capitale et les mondes */
  for(const z of ZONES){const h=quartier('Route '+z.id,z.x*.55,z.z*.55,{neige:'yuki',lac:'asahi',foret:'midori',volcan:'enkazan'}[z.id]);
    anneaux(h,[16,34,52],['machiya','the','etages','machiya'],{petit:'cerisier'});monument(h,'pagode',70,[0,1.6,3.2,4.8]);avenues(h,12,75,28)}

  /* rues découpées en îlots : chaque îlot n'est dessiné que s'il est visible, en détail de près et simplifié de loin */
  const m=new THREE.Object3D(),formes={};let total=0;
  const forme=(type,t)=>{const nom=type+t.toit;if(!formes[nom]){const f={};for(const loin of[false,true]){simple=loin;const A=atelier(),dim=BAT[type](A,t);f[loin?'loin':'pres']=A.fin();if(!loin)f.dim=dim}simple=false;formes[nom]=f}return formes[nom]};
  for(const q of quartiers)for(const type in q.lots){const liste=q.lots[type],F=forme(type,q.t),parIlot=new Map();total+=liste.length;
    for(const l of liste){const k=Math.floor(l[0]/TAILLE)+','+Math.floor(l[2]/TAILLE);(parIlot.get(k)||parIlot.set(k,[]).get(k)).push(l)}
    for(const groupe of parIlot.values()){const xs=groupe.map(l=>l[0]),ys=groupe.map(l=>l[1]),zs=groupe.map(l=>l[2]),
        c=new V((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2+10,(Math.min(...zs)+Math.max(...zs))/2),
        rayon=Math.max(...groupe.map(l=>Math.hypot(l[0]-c.x,l[2]-c.z)))+(type==='chateau'?45:type==='arbre'||type==='pagode'?28:14);
      const ilot={c,r:rayon,pres:[],loin:[],type};ilots.push(ilot);
      for(const niveau of['pres','loin'])F[niveau].forEach((geo,j)=>{if(!geo)return;
        const g2=new THREE.BufferGeometry();for(const n in geo.attributes)g2.setAttribute(n,geo.attributes[n]);g2.boundingSphere=new THREE.Sphere(c.clone(),rayon+12);
        const mat=j?lueur:matiere,lot=new THREE.InstancedMesh(g2,mat,groupe.length);lot.receiveShadow=!j;lot.userData.cite=true;lot.visible=false;
        groupe.forEach(([x,y2,z,a,k],i)=>{m.position.set(x,y2,z);m.rotation.y=a;m.scale.setScalar(k);m.updateMatrix();lot.setMatrixAt(i,m.matrix)});q.g.add(lot);ilot[niveau].push(lot)})}
    if(F.dim)for(const[x,y2,z,a,k]of liste){
      if(type==='torii')continue;
      if(type==='arbre')colliders.push([x,z,2.4*k]);else if(F.dim[0]<1)colliders.push([x,z,F.dim[0]*k+.3]);else boites.push({x,z,a,w:F.dim[0]*k,d:F.dim[1]*k})}}
  degager();
  console.info('cités japonaises :',total,'constructions,',ilots.length,'îlots')}

/* retire les arbres, rochers et herbes déjà présents à l'intérieur des nouvelles constructions */
function degager(){const grille=new Map(),clef=(x,z)=>(x>>5)+','+(z>>5);
  for(const[x,z,r]of places){if(r<3)continue;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=clef(x+i*32,z+j*32);(grille.get(k)||grille.set(k,[]).get(k)).push([x,z,r*.95])}}
  const m=new THREE.Matrix4(),p=new V(),zero=new THREE.Matrix4().makeScale(0,0,0);
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.cite||o.count<40)return;o.updateMatrixWorld();let n=0;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);const l=grille.get(clef(p.x,p.z));
      if(l&&l.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r)){o.setMatrixAt(i,zero);n++}}
    if(n)o.instanceMatrix.needsUpdate=true})}

/* on attend que les maisons déjà prévues soient posées, pour ne rien superposer */
let essais=0;const attente=setInterval(()=>{if(boites.length<60&&++essais<40)return;clearInterval(attente);setTimeout(()=>{batir();voir()},600)},500);
const DETAIL=mobile?34:90,HORIZON=mobile?190:380,PETITS=['lampe','cerisier','bambou','torii'];
function voir(){const p=cam.position;for(const k of ilots){const d=Math.hypot(p.x-k.c.x,p.z-k.c.z)-k.r,grand=k.type==='chateau'||k.type==='pagode';
    const pres=d<(grand?DETAIL*2:DETAIL),loin=!pres&&d<(grand?(mobile?500:900):PETITS.includes(k.type)?HORIZON*.5:HORIZON);
    for(const o of k.pres)o.visible=pres;for(const o of k.loin)o.visible=loin}}
setInterval(voir,400);
window.cites=quartiers;
})();
