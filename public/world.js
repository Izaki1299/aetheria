/* Aetheria : village vivant, maisons, animaux, compagnons, quêtes, Noël, cinématiques, musique et intro */
'use strict';
const FINE=matchMedia('(pointer:fine)').matches;
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#game.incine #hud>*,#game.incine #menu{visibility:hidden}
#film{position:absolute;inset:0;z-index:6;cursor:pointer}
#film .bar{position:absolute;left:0;right:0;height:10%;background:#000;animation:barIn .5s ease}
#film .t{top:0}#film .b{bottom:0}
#film .sub{position:absolute;left:5%;right:5%;bottom:13%;text-align:center;font:700 clamp(1rem,2.8vw,1.7rem) Cinzel,serif;text-shadow:0 2px 12px #000,0 0 4px #000}
#film .sub.roar{color:#ff9ab0;letter-spacing:.06em;animation:shake .12s linear infinite}
#film .name{position:absolute;left:6%;bottom:26%;text-shadow:0 3px 16px #000;animation:nameIn .7s ease both}
#film .name b{display:block;font:700 clamp(1.8rem,7vw,4rem) Cinzel,serif;color:var(--gold)}
#film .name span{font-weight:800;letter-spacing:.2em;text-transform:uppercase;font-size:.8rem}
@keyframes nameIn{from{opacity:0;transform:translateX(-60px)}}
@keyframes shake{0%{transform:translate(0,0)}33%{transform:translate(2px,-2px)}66%{transform:translate(-2px,1px)}}
#film button{position:absolute;right:12px;top:calc(10% + 8px)}
#gate{position:absolute;inset:0;z-index:30;background:radial-gradient(circle at 50% 40%,#232a66,#05060f 75%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;cursor:pointer;text-align:center;padding:16px}
#gate b{font:700 clamp(2.4rem,11vw,6rem) Cinzel,serif;color:var(--gold);text-shadow:0 0 30px #ffd27a88}
#gate span{animation:blink 1.6s ease infinite}
@keyframes blink{50%{opacity:.3}}
#logo{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center}
#logo b{font:700 clamp(3rem,15vw,9rem) Cinzel,serif;background:linear-gradient(#fff,#ffd27a 55%,#ff8fb8);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 24px #000a) drop-shadow(0 0 30px #ffd27a99);letter-spacing:.06em;animation:logoIn 2s cubic-bezier(.1,.8,.2,1) both}
#logo i{font:700 clamp(.9rem,3vw,1.6rem) Cinzel,serif;font-style:normal;letter-spacing:.4em;text-shadow:0 2px 10px #000;animation:logoIn 2.6s ease both}
#flare{position:absolute;inset:0;z-index:6;background:#fff;pointer-events:none;animation:flare 1.4s ease both}
@keyframes logoIn{from{opacity:0;transform:scale(1.8);letter-spacing:.5em}}
@keyframes flare{to{opacity:0}}
@media(prefers-reduced-motion:reduce){#film .sub.roar{animation:none}}
[data-key]{position:relative}
@media(pointer:fine){[data-key]::after{content:attr(data-key);position:absolute;top:-9px;left:50%;transform:translateX(-50%);background:#fff;color:#14163a;font:800 10px Nunito,sans-serif;padding:1px 5px;border-radius:5px;white-space:nowrap;box-shadow:0 2px 0 #8886}
#stick{opacity:.25}}
#talkBtn{position:absolute;bottom:170px;left:50%;transform:translateX(-50%);background:var(--gold);color:var(--ink);font-size:1rem}
#side{position:absolute;top:264px;left:max(12px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;align-items:flex-start;gap:8px}
#hearts{color:#ff8fb8}
@media(max-width:600px){#side{top:auto;bottom:270px}#talkBtn{bottom:300px}}
`}));

/* ================= maisons visitables ================= */
const houses=[];
const glassM=mat(0x9fd8ff,{emissive:0xffb040,emissiveIntensity:.5,roughness:.1,transparent:true,opacity:.65});
const clothM=[0xc0405a,0x3a6ab0,0x4a8a5a,0xb07a30].map(c=>mat(c,{roughness:.9}));
const fireM=glow(0xff8a20,2.4),white_=mat(0xf4efe6,{roughness:.9}),floorM=mat(0x8a5c38,{roughness:.8,map:grain});
function buildHouse(x,z,rot,i){
  const W=9,D=8,T=.3,h=4,door=1.9,g=new THREE.Group(),y=H(x,z);g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);
  const walls=[],wall=(cx,cz,w,d)=>{mesh(box(w,h,d),plaster,cx,h/2,cz,g);walls.push([cx,cz,w/2,d/2])};
  mesh(box(W,.12,D),floorM,0,.04,0,g).castShadow=false;
  wall(0,-D/2,W,T);wall(-W/2,0,T,D);wall(W/2,0,T,D);
  const side=(W-door)/2;wall(-(door/2+side/2),D/2,side,T);wall(door/2+side/2,D/2,side,T);
  mesh(box(door,h-2.9,T),plaster,0,2.9+(h-2.9)/2,D/2,g);
  for(const sx of[-W/2,-door/2-.1,door/2+.1,W/2])mesh(box(.26,h,.4),wood,sx,h/2,D/2,g);
  mesh(box(W+.3,.28,.42),wood,0,h,D/2,g);
  const panel=mesh(box(door-.1,2.85,.1),wood,-door/2-.1,1.45,D/2+.75,g);panel.rotation.y=-1.9;
  for(const s of[-1,1]){mesh(box(1.3,1.2,.38),glassM,s*3,2.2,D/2,g);mesh(box(.1,1.2,.42),wood,s*3,2.2,D/2,g);mesh(box(1.6,.16,.6),wood,s*3,1.55,D/2,g);
    for(let k=-1;k<=1;k++)mesh(ball(.14),clothM[(i+k+4)%4],s*3+k*.4,1.75,D/2+.3,g);mesh(box(.38,1.2,1.6),glassM,s*W/2,2.2,0,g)}
  const roof=new THREE.Group();g.add(roof);
  const cone=mesh(new THREE.ConeGeometry(W*.78,3.4,4),roofs[i%3],0,h+1.7,0,roof);cone.rotation.y=Math.PI/4;cone.scale.z=.92;
  mesh(box(.9,2.6,.9),stoneW,2.4,h+2,-1.6,roof);
  /* mobilier : lit, table, chaises, cheminée, étagère, tapis, lanterne */
  mesh(box(2.2,.5,3),wood,-3,.35,-2.2,g);mesh(box(2,.3,2.8),white_,-3,.7,-2.2,g);mesh(box(2.05,.2,1.8),clothM[i%4],-3,.88,-1.7,g);mesh(box(1.4,.22,.6),white_,-3,.95,-3.2,g);
  mesh(cyl(1,1,.12,24),wood,2,1.05,.6,g);mesh(cyl(.12,.18,1,8),wood,2,.55,.6,g);
  for(const[cx,cz]of[[.7,.6],[3.3,.6]]){mesh(box(.7,.1,.7),wood,cx,.65,cz,g);mesh(box(.12,.65,.12),wood,cx,.33,cz,g);mesh(box(.1,.9,.7),wood,cx+(cx<2?-.3:.3),1.15,cz,g)}
  mesh(ball(.13),clothM[0],1.8,1.24,.5,g);mesh(ball(.13),clothM[2],2.25,1.24,.75,g);mesh(cyl(.1,.08,.3,12),stoneW,2.1,1.26,.3,g);
  mesh(box(2.4,1.9,.7),stoneW,1,.95,-3.45,g);mesh(box(1.3,1,.2),darkStone,1,.7,-3.1,g);const flames=[0,1,2].map(k=>mesh(new THREE.ConeGeometry(.16,.6,8),fireM,.65+k*.35,.6,-2.98,g));
  mesh(box(2.7,.16,.9),wood,1,1.95,-3.4,g);
  for(let r=0;r<3;r++){mesh(box(.5,.1,2.2),wood,4.1,1+r*.75,-2,g);for(let k=0;k<6;k++)mesh(box(.34,.45+(k%3)*.08,.24),clothM[(k+r)%4],4.1,1.3+r*.75,-2.8+k*.32,g)}
  mesh(cyl(1.6,1.6,.03,32),clothM[(i+2)%4],0,.12,.2,g).castShadow=false;
  mesh(ball(.22),winM,0,h-.6,0,g);mesh(cyl(.02,.02,.5,6),dark,0,h-.25,0,g);
  const light=new THREE.PointLight(0xffb060,0,11);light.position.set(0,3,-1);g.add(light);
  houses.push({x,z,y,rot,roof,walls,flames,light,W,D})}
const toLocal=(q,x,z)=>{const dx=x-q.x,dz=z-q.z,c=Math.cos(q.rot),s=Math.sin(q.rot);return[dx*c-dz*s,dx*s+dz*c]};
const toWorld=(q,x,z)=>{const c=Math.cos(q.rot),s=Math.sin(q.rot);return[q.x+x*c+z*s,q.z-x*s+z*c]};
const houseAt=(x,z)=>houses.find(q=>{if(Math.abs(x-q.x)>8||Math.abs(z-q.z)>8)return false;const[a,b]=toLocal(q,x,z);return Math.abs(a)<q.W/2&&Math.abs(b)<q.D/2});
function inHouse(x,z){return!!houseAt(x,z)}
[[-22,38,1.57],[-27,58,1.57],[-18,79,2.5],[16,81,-2.5],[29,60,-1.57],[23,38,-1.57]].forEach((v,i)=>buildHouse(...v,i));
gx=1e9;
function houseTick(){const p=hero.position,inside=houseAt(p.x,p.z);
  for(const q of houses){const near=Math.hypot(q.x-p.x,q.z-p.z)<45;q.roof.visible=q!==inside;q.light.intensity=near?(q===inside?1.3:.6):0;
    if(near)q.flames.forEach((f,k)=>f.scale.set(1,.8+Math.sin(time*11+k*2)*.25,1));
    if(!near||flying||window.cine)continue;const[a,b]=toLocal(q,p.x,p.z),R_=.45;
    for(const[cx,cz,hw,hd]of q.walls){const dx=a-cx,dz=b-cz,ox=hw+R_-Math.abs(dx),oz=hd+R_-Math.abs(dz);
      if(ox>0&&oz>0&&p.y<q.y+4){const[na,nb]=ox<oz?[cx+Math.sign(dx||1)*(hw+R_),b]:[a,cz+Math.sign(dz||1)*(hd+R_)];const[wx,wz]=toWorld(q,na,nb);p.x=wx;p.z=wz}}}
  if(inside&&playing&&!window.cine){const[a,b]=toLocal(inside,p.x-Math.sin(yaw)*4.6,p.z-Math.cos(yaw)*4.6);const[cx,cz]=toWorld(inside,clamp(a,-4,4),clamp(b,-3.5,3.5));
    cam.position.set(cx,p.y+4.6,cz);cam.lookAt(p.x,p.y+1.6,p.z)}}

/* ================= villageois et animaux ================= */
const skinC=[0xffd9c0,0xe8b08a,0xb87a55],hairC=[0x3a2418,0xc89a50,0x8a8a92,0xa8442a,0x1c1a22];
const tm=c=>toon(c,{},.35,.3);
function person(o){const g=new THREE.Group(),sk=tm(skinC[o.skin]),shirt=tm(o.top),legC=tm(o.pants),hair=tm(hairC[o.hair]),parts_={};
  const limb=(name,x,y,len,r,m,end)=>{const j=new THREE.Group();j.position.set(x,y,0);g.add(j);mesh(cyl(r,r*.8,len,10),m,0,-len/2,0,j);if(end)mesh(ball(r*1.05),end,0,-len,end===sk?0:.05,j);parts_[name]=j;return j};
  limb('legL',-.16,1.05,1,.12,legC,dark);limb('legR',.16,1.05,1,.12,legC,dark);
  mesh(cyl(.24,o.dress?.5:.28,o.dress?1.15:.8,16),shirt,0,o.dress?1.2:1.38,0,g);mesh(ball(.25),shirt,0,1.75,0,g).scale.set(1.15,.7,.8);
  limb('armL',-.36,1.76,.7,.085,shirt,sk);limb('armR',.36,1.76,.7,.085,shirt,sk);parts_.armL.rotation.z=-.12;parts_.armR.rotation.z=.12;
  const head_=new THREE.Group();head_.position.y=2.17;g.add(head_);parts_.head=head_;
  mesh(ball(.29),sk,0,0,0,head_);
  for(const s of[-1,1]){mesh(ball(.055),dark,s*.11,0,.26,head_).scale.set(.8,1.2,.5);mesh(ball(.018),white_,s*.095,.025,.295,head_)}
  mesh(box(.1,.018,.02),clothM[0],0,-.12,.27,head_);
  mesh(new THREE.SphereGeometry(.315,24,16,0,6.29,0,1.35),hair,0,.02,-.02,head_).rotation.x=-.3;
  if(o.dress)mesh(cyl(.27,.2,.55,16),hair,0,-.18,-.14,head_);
  if(o.beard)mesh(ball(.17),hair,0,-.22,.14,head_).scale.set(1.1,1,.7);
  const hat=new THREE.Group();head_.add(hat);mesh(new THREE.ConeGeometry(.27,.5,20),clothM[0],0,.47,-.03,hat).rotation.z=.25;mesh(new THREE.TorusGeometry(.25,.06,8,24),white_,0,.26,-.02,hat).rotation.x=1.45;mesh(ball(.07),white_,-.07,.73,-.04,hat);parts_.hat=hat;
  g.userData=parts_;return g}
const VILLAGERS=[
 ['Marius le boulanger',-8,44,{skin:0,hair:0,top:0xf0e6d0,pants:0x6a4a30,beard:1,role:'boulanger',hairStyle:0},'Le pain sort du four. Tu veux sentir ?'],
 ['Sélène la fleuriste',9,42,{skin:0,hair:1,hairC:0xffa77f,top:0xe9a4b8,pants:0x68465b,dress:1,role:'fleuriste',hairStyle:1,ribbon:0xffd5df},'Les fleurs poussent mieux depuis que tu es là.'],
 ['Bastien le forgeron',-12,62,{skin:2,hair:4,top:0x66534a,pants:0x302a2b,beard:1,role:'forgeron'},'Une bonne lame, ça se mérite.'],
 ['Olga la guérisseuse',12,66,{skin:1,hair:2,top:0x6a9c83,pants:0x355a4b,dress:1,role:'guérisseuse',hairStyle:2},'Assieds-toi, tu as l\'air épuisée.'],
 ['Théo le pêcheur',-4,72,{skin:1,hair:3,top:0x527fa5,pants:0x4a4a5a,role:'pêcheur'},'J\'ai raté un poisson grand comme ça.'],
 ['Iris la conteuse',7,30,{skin:2,hair:4,top:0x8865b4,pants:0x45345d,dress:1,role:'conteuse',hairStyle:2},'Chaque étoile a une histoire, si on sait attendre.'],
 ['Gaspard le fermier',-34,48,{skin:0,hair:1,top:0x8a9a40,pants:0x5a4030,role:'fermier'},'Mes moutons n\'en font qu\'à leur tête.'],
 ['Noor la cartographe',34,48,{skin:1,hair:0,top:0xc58a4d,pants:0x3a3050,role:'cartographe'},'Il reste des coins que je n\'ai pas dessinés.'],
 ['Hugo le musicien',0,88,{skin:0,hair:3,top:0xb85b69,pants:0x30294c,role:'musicien'},'Écoute, j\'ai trouvé un nouvel air.'],
 ['Mamie Rosa',5,69,{skin:0,hair:2,top:0x9a7892,pants:0x4a3a4a,dress:1,role:'grand-mère',hairStyle:2},'Viens là, que je te regarde.']];
const folk=VILLAGERS.map(([name,x,z,o,line],i)=>{const g=person(o);g.position.set(x,H(x,z),z);scene.add(g);return{i,name,g,line,x,z,hx:x,hz:z,tx:x,tz:z,wait:i%4,ph:i*1.7}});
function critter(o){const g=new THREE.Group(),m=tm(o.c),m2=tm(o.c2??o.c),legs=[];
  oval(m,0,o.h,0,o.w,o.w*.95,o.l,g);oval(m,0,o.h+o.w*.9,o.l*.95,o.head,o.head,o.head,g);oval(m2,0,o.h+o.w*.72,o.l*.95+o.head*.75,o.head*.55,o.head*.45,o.head*.55,g);
  for(const s of[-1,1]){mesh(ball(o.head*.16),dark,s*o.head*.45,o.h+o.w*.9+o.head*.2,o.l*.95+o.head*.85,g);
    const e=mesh(new THREE.ConeGeometry(o.head*.35,o.ear,4),m,s*o.head*.6,o.h+o.w*.9+o.head*.85,o.l*.9,g);e.rotation.z=-s*.35;
    for(const f of[-1,1]){const j=new THREE.Group();j.position.set(s*o.w*.6,o.h,f*o.l*.6);g.add(j);mesh(cyl(o.w*.18,o.w*.13,o.h,8),m2,0,-o.h/2,0,j);legs.push([j,s*f])}}
  const tail=mesh(new THREE.ConeGeometry(o.w*.28,o.tail,8),m,0,o.h+o.w*.5,-o.l-o.tail*.35,g);tail.rotation.x=-2;
  if(o.horn)for(const s of[-1,1]){const a=mesh(cyl(.02,.045,.55,6),wood,s*.14,o.h+o.w*.9+o.head+.25,o.l*.9,g);a.rotation.z=-s*.5;const b=mesh(cyl(.015,.03,.3,6),wood,s*.32,o.h+o.w*.9+o.head+.38,o.l*.9,g);b.rotation.z=s*.6}
  g.userData={legs,tail};return g}
const BEASTS={chat:{c:0xd88a40,c2:0xfff0e0,h:.32,w:.2,l:.32,head:.19,ear:.18,tail:.55},chien:{c:0x9a6a40,c2:0xf0dcc0,h:.5,w:.28,l:.5,head:.26,ear:.24,tail:.45},
  mouton:{c:0xf2eee4,c2:0x3a3030,h:.55,w:.48,l:.6,head:.24,ear:.18,tail:.2},poule:{c:0xf8f4ee,c2:0xe0902a,h:.25,w:.2,l:.22,head:.13,ear:.12,tail:.3},
  lapin:{c:0xcfc4b8,c2:0xffffff,h:.2,w:.18,l:.23,head:.16,ear:.42,tail:.12},cerf:{c:0xa0703c,c2:0xe8d4b0,h:1.1,w:.38,l:.72,head:.27,ear:.26,tail:.2,horn:1},
  renard:{c:0xe8701c,c2:0xfff4e8,h:.42,w:.24,l:.46,head:.25,ear:.34,tail:.85}};
const animals=[];
function animal(kind,x,z,speed=1.3){const g=critter(BEASTS[kind]);g.position.set(x,H(x,z),z);scene.add(g);animals.push({g,kind,x,z,hx:x,hz:z,tx:x,tz:z,wait:Math.random()*4,speed,ph:Math.random()*6})}
[['chat',4,48],['chat',-20,40],['chien',-6,66],['chien',18,50]].forEach(a=>animal(...a));
for(let i=0;i<6;i++)animal('poule',-32+i%3*2,66+i*1.3,1);
for(let i=0;i<5;i++)animal('mouton',-40+i*3,36+(i%2)*4,.7);
for(let i=0;i<5;i++)animal('lapin',24+i*5,86+(i%3)*6,2.2);
for(let i=0;i<4;i++)animal('cerf',-60-i*9,90+i*13,1.6);
for(let i=0;i<3;i++)animal('renard',55+i*14,-40-i*9,2);
function wander(a,dt,range,isFolk){const p=hero.position,d=Math.hypot(a.x-p.x,a.z-p.z);a.g.visible=d<200;if(!a.g.visible)return;
  let moving=false;const u=a.g.userData;
  if(isFolk&&d<6){a.g.rotation.y=Math.atan2(p.x-a.x,p.z-a.z)}
  else if((a.wait-=dt)<0){const dx=a.tx-a.x,dz=a.tz-a.z,l=Math.hypot(dx,dz);
    if(l<.3){a.wait=2+Math.random()*5;a.tx=a.hx+(Math.random()-.5)*range;a.tz=a.hz+(Math.random()-.5)*range}
    else{const sp=(a.speed||1.2)*dt,nx=a.x+dx/l*sp,nz=a.z+dz/l*sp;if(inHouse(nx,nz)||H(nx,nz)<SEA+1||Math.hypot(nx,nz-56)<4.8){a.tx=a.x;a.tz=a.z}else{a.x=nx;a.z=nz;a.g.rotation.y=Math.atan2(dx,dz);moving=true}}}
  a.g.position.set(a.x,H(a.x,a.z),a.z);const s=moving?Math.sin(time*7+a.ph)*.55:0;
  if(isFolk){u.legL.rotation.x=s;u.legR.rotation.x=-s;u.armL.rotation.x=-s*.7;u.armR.rotation.x=d<6&&!moving?-1.9+Math.sin(time*6)*.4*(d<3.5?0:1):s*.7;u.head.rotation.z=Math.sin(time*.9+a.ph)*.06}
  else{for(const[j,k]of u.legs)j.rotation.x=s*k;u.tail.rotation.z=Math.sin(time*(moving?8:2)+a.ph)*.3;if(a.kind==='lapin'&&moving)a.g.position.y+=Math.abs(Math.sin(time*8+a.ph))*.35}}

/* ================= compagnons ================= */
const PETS=[
 {id:'fee',n:'Lumi, la fée',d:'Vole près de toi et soigne peu à peu',price:0},
 {id:'renard',n:'Kitsu, le renard',d:'Te suit et indique les cristaux proches',price:150},
 {id:'chat',n:'Ombre, le chat étoilé',d:'+5 éclats à chaque monstre vaincu',price:200},
 {id:'licorne',n:'Aurore, la licorne',d:'Monture : course bien plus rapide',price:300},
 {id:'phenix',n:'Pyra, le phénix',d:'Lance des flammes sur les monstres proches',price:500},
 {id:'renne',n:'Flocon, le renne de Noël',d:'Récompense de l\'événement : monture de Noël',price:-1}];
const life={pets:['fee'],pet:'',friends:{},quest:{},gifts:[],noel:false};
try{Object.assign(life,JSON.parse(localStorage.getItem('aetheria-life'))||{})}catch(e){}
const keep=()=>{try{localStorage.setItem('aetheria-life',JSON.stringify(life))}catch(e){}};
function horse(coat,mane,uni){const g=new THREE.Group(),m=tm(coat),mm=toon(mane,{emissive:mane,emissiveIntensity:.4}),legs=[];
  oval(m,0,1.35,0,.48,.52,.95,g);oval(m,0,1.55,.6,.38,.45,.45,g);
  const neck=mesh(cyl(.2,.32,.95,14),m,0,2,.95,g);neck.rotation.x=.55;
  oval(m,0,2.45,1.3,.24,.26,.34,g);oval(m,0,2.34,1.62,.16,.15,.24,g);
  for(const s of[-1,1]){mesh(ball(.055),dark,s*.2,2.52,1.45,g);mesh(new THREE.ConeGeometry(.08,.26,6),m,s*.13,2.76,1.2,g);
    for(const f of[-1,1]){const j=new THREE.Group();j.position.set(s*.28,1.15,f*.6);g.add(j);mesh(cyl(.13,.08,1.1,10),m,0,-.55,0,j);mesh(cyl(.1,.12,.16,10),uni?trim:dark,0,-1.1,0,j);legs.push([j,s*f])}}
  for(let i=0;i<7;i++)oval(mm,0,2.72-i*.17,1.12-i*.13,.12,.2,.17,g);
  const tail=new THREE.Group();tail.position.set(0,1.55,-.9);g.add(tail);for(let i=0;i<6;i++)oval(mm,Math.sin(i)*.05,-i*.17,-.1-i*.1,.14-i*.012,.2,.17,tail);
  if(uni)mesh(new THREE.ConeGeometry(.07,.62,10),glow(0xffe27a,1.6),0,2.95,1.45,g).rotation.x=.4;
  else for(const s of[-1,1]){const a=mesh(cyl(.025,.05,.7,6),wood,s*.22,3,1.15,g);a.rotation.z=-s*.55;const b=mesh(cyl(.02,.035,.35,6),wood,s*.46,3.2,1.15,g);b.rotation.z=s*.5;mesh(ball(.1),glow(0xff2a20,2),0,2.34,1.85,g)}
  g.userData={legs,tail};return g}
function flyer(body_,wing,em){const g=new THREE.Group(),m=glow(body_,1.5),wm=new THREE.MeshBasicMaterial({color:wing,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}),ws=[];
  mesh(ball(.17),m,0,0,0,g);mesh(ball(.12),m,0,.22,.04,g);
  const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.2,.55,.7,.45);sh.quadraticCurveTo(.55,.15,.6,-.05);sh.quadraticCurveTo(.3,-.35,0,-.1);
  for(const s of[-1,1]){const w=new THREE.Group();w.scale.x=s;g.add(w);mesh(new THREE.ShapeGeometry(sh),wm,0,0,-.05,w);ws.push([w,s])}
  if(em)for(let i=0;i<4;i++)mesh(new THREE.ConeGeometry(.06,.3,6),m,(i-1.5)*.07,-.15-Math.abs(i-1.5)*.02,-.25,g).rotation.x=-1.9;
  g.userData={ws};return g}
const petModel={fee:()=>flyer(0xbff4ff,0x8fe8ff),renard:()=>critter(BEASTS.renard),chat:()=>critter({...BEASTS.chat,c:0x241c48,c2:0x8a70ff}),
  licorne:()=>horse(0xfdfbff,0xff9fd8,true),phenix:()=>flyer(0xff7a20,0xffb030,true),renne:()=>horse(0x8a5a34,0xf0e4d0,false)};
let pet=null,petKind='',petCd=0;
const riding=()=>(petKind==='licorne'||petKind==='renne')&&!flying&&!swim;
function setPet(id){if(pet)scene.remove(pet);pet=null;petKind=id;life.pet=id;keep();if(!id)return;pet=petModel[id]();scene.add(pet);pet.position.copy(hero.position);spark(hero.position.clone().setY(hero.position.y+1),0xffd27a,40,9,.8,0);sfx('crystal')}
const prevPos=new THREE.Vector3();
function petTick(dt){const p=hero.position,moved=Math.hypot(p.x-prevPos.x,p.z-prevPos.z);
  if(pet&&playing){const mount=riding()&&!window.cine;
    if(mount&&moved>.01&&moved<2){const nx=p.x+(p.x-prevPos.x)*.8,nz=p.z+(p.z-prevPos.z)*.8;if(Math.abs(nx)<LIMIT&&Math.abs(nz)<LIMIT){p.x=nx;p.z=nz}}
    const u=pet.userData;
    if(petKind==='licorne'||petKind==='renne'){const s=moved>.02?Math.sin(time*13)*.7:0;for(const[j,k]of u.legs)j.rotation.x=s*k;u.tail.rotation.x=-.3*(s?1:0)+Math.sin(time*3)*.08;
      if(mount){pet.position.set(p.x,p.y+(s?Math.abs(Math.sin(time*13))*.12:0),p.z);pet.rotation.y=hero.rotation.y;body.position.y=.55+(s?Math.abs(Math.sin(time*13))*.12:0);legL.rotation.x=legR.rotation.x=-1.25;legL.rotation.z=-.55;legR.rotation.z=.55;if(s&&Math.random()<.4)spark(pet.position,petKind==='renne'?0xffffff:0xff9fd8,1,2,.6,0)}
      pet.visible=mount}
    else{pet.visible=true;const air_=petKind==='fee'||petKind==='phenix',off=new THREE.Vector3(Math.cos(hero.rotation.y)*1.6-Math.sin(hero.rotation.y)*.9,0,-Math.sin(hero.rotation.y)*1.6-Math.cos(hero.rotation.y)*.9).add(p);
      off.y=air_?p.y+2.4+Math.sin(time*2.5)*.3:Math.max(H(off.x,off.z),SEA);const d=pet.position.distanceTo(off);if(d>30)pet.position.copy(off);else pet.position.lerp(off,Math.min(1,dt*(air_?4:3)));
      if(d>.4)pet.rotation.y=Math.atan2(off.x-pet.position.x,off.z-pet.position.z);else pet.rotation.y=hero.rotation.y;
      if(air_){for(const[w,s]of u.ws)w.rotation.y=s*(.3+Math.sin(time*14)*.6);if(Math.random()<.4)spark(pet.position,petKind==='fee'?0x8fe8ff:0xff8a20,1,1,.45,0)}
      else{const s=d>.4?Math.sin(time*10)*.6:0;for(const[j,k]of u.legs)j.rotation.x=s*k;u.tail.rotation.z=Math.sin(time*4)*.3}
      if(!window.cine){if(petKind==='fee'&&hp>0)hp=Math.min(maxHp(),hp+dt*.8);
        if(petKind==='phenix'&&(petCd-=dt)<0){const t=slimes.find(o=>!o.dead&&Math.hypot(o.x-p.x,o.z-p.z)<18+o.r);if(t){petCd=2.2;spark(t.m.position,0xff7a20,30,10,1,0);hurt(t,2)}}
        if(petKind==='renard'&&(petCd-=dt)<0){petCd=1.2;const c=gems.filter(c=>c.visible).sort((a,b)=>a.position.distanceTo(p)-b.position.distanceTo(p))[0];if(c){const dir=c.position.clone().sub(p).setY(0).normalize();for(let i=2;i<7;i++)spark(p.clone().addScaledVector(dir,i).setY(p.y+.8),0x7ff6ff,1,.2,.5,0)}}}}}
  prevPos.copy(p)}

/* ================= panneaux, quêtes, amitié ================= */
const box_=gEl('div',{id:'panel2',hidden:true});box_.style.cssText='position:absolute;inset:0;z-index:9;overflow-y:auto;touch-action:pan-y;background:#0d0f2cf5;padding:16px;box-sizing:border-box';
function sheet(title,cards){box_.innerHTML='';box_.hidden=false;const top=gEl('div',{className:'row'},box_);gEl('h1',{textContent:title},top).style.cssText='flex:1;font-size:1.5rem';gEl('button',{textContent:'Fermer',onclick:()=>box_.hidden=true},top);
  const grid=gEl('div',{className:'grid'},box_);grid.style.marginTop='12px';for(const c of cards){const e=gEl('div',{className:'card'},grid);gEl('b',{textContent:c.t},e);gEl('span',{textContent:c.d},e);if(c.btn){const b=gEl('button',{textContent:c.btn,disabled:!!c.off,onclick:c.go},e)}}}
function openPets(){sheet(`Compagnons (${save.coins} éclats)`,PETS.map(q=>{const own=life.pets.includes(q.id),on=life.pet===q.id;return{t:q.n,d:q.d,
  btn:on?'Renvoyer':own?'Appeler':q.price<0?'Trouve les 10 cadeaux':`Adopter : ${q.price} éclats`,off:!own&&(q.price<0||save.coins<q.price),
  go:()=>{if(on)setPet('');else{if(!own){save.coins-=q.price;persist();wallet();life.pets.push(q.id)}setPet(q.id)}openPets()}}}))}
const Q=(type,text,n,extra)=>Object.assign({type,text,n},extra);
const ITEMS={fleur:['fleurs',0xff7ab8],champi:['champignons',0xff6a50],pomme:['pommes',0xff3a30],bois:['fagots',0xb07a40],coquille:['coquillages',0xbfe8ff],minerai:['minerais',0x9a8aff],laine:['pelotes de laine',0xffffff],page:['pages envolées',0xfff0a0]};
const CHAINS=[
 [Q('get','La farine s\'est envolée avec les fagots. Rapporte du bois pour le four.',5,{item:'bois'}),Q('give','Porte cette brioche chaude à Mamie Rosa.',1,{to:9}),Q('get','Je veux faire une tarte pour la fête. Trouve-moi des pommes.',7,{item:'pomme'})],
 [Q('get','Aide-moi à composer un bouquet.',6,{item:'fleur'}),Q('kill','Des slimes piétinent mon jardin. Chasses-en trois.',3,{kind:'slime'}),Q('give','Offre ce bouquet à Hugo, mais ne dis pas que c\'est moi.',1,{to:8})],
 [Q('get','Il me faut du minerai lunaire.',5,{item:'minerai'}),Q('kill','Teste ta lame : bats quatre monstres.',4,{}),Q('kill','Un colosse rôde dans les régions. Abats un grand monstre.',1,{big:true})],
 [Q('get','Il me faut des champignons pour une potion.',6,{item:'champi'}),Q('give','Porte ce remède à Gaspard, il tousse depuis hier.',1,{to:6}),Q('pet','Reviens me voir avec un compagnon à tes côtés.',1)],
 [Q('get','Ramasse des coquillages pour mes filets.',5,{item:'coquille'}),Q('go','Va voir le lac d\'azur et raconte-moi.',1,{at:[500,-290]}),Q('kill','Une créature des eaux abîme mes barques.',2,{kind:'serpent'})],
 [Q('get','Le vent a emporté les pages de mon livre.',6,{item:'page'}),Q('go','Va écouter le silence des Pics enneigés.',1,{at:[-500,-350]}),Q('friends','Fais-toi trois amis au village.',3)],
 [Q('get','La laine de mes moutons traîne partout.',6,{item:'laine'}),Q('go','Un mouton dit avoir vu des lumières dans la forêt. Va voir.',1,{at:[-500,370]}),Q('kill','Protège mon troupeau : cinq monstres.',5,{})],
 [Q('go','Cartographie le pied du volcan.',1,{at:[500,325]}),Q('go','Monte sur le dragon et vole au-dessus de la citadelle.',1,{at:[0,-640],fly:true}),Q('get','Retrouve mes pages de croquis.',5,{item:'page'})],
 [Q('give','Invite Sélène à m\'écouter ce soir.',1,{to:1}),Q('get','Pour une nouvelle flûte, il me faut du bois.',4,{item:'bois'}),Q('friends','Trouve-moi un public : six amis au village.',6)],
 [Q('get','Mes genoux ne me portent plus. Des fleurs, pour mon vase ?',4,{item:'fleur'}),Q('give','Dis à Marius que je garde sa recette secrète.',1,{to:0}),Q('friends','Je veux te savoir bien entourée. Huit amis.',8)]];
const spots={fleur:[12,26],champi:[-70,20],pomme:[-55,55],bois:[60,70],coquille:[70,-60],minerai:[-45,-55],laine:[-40,45],page:[35,25]};
const pickups=[];
function spawnItems(vi,q){clearItems(vi);const[cx,cz]=spots[q.item];for(let i=0;i<q.n+1;i++){let x=cx+(hash(vi*7+i,3)-.5)*34,z=cz+(hash(i,vi+9)-.5)*34;if(inHouse(x,z)||H(x,z)<SEA+.5){x=cx+i;z=cz}
  const m=mesh(new THREE.OctahedronGeometry(.32),glow(ITEMS[q.item][1],1.3),x,H(x,z)+.8,z);pickups.push({m,vi})}}
function clearItems(vi){for(let i=pickups.length-1;i>=0;i--)if(pickups[i].vi===vi){scene.remove(pickups[i].m);pickups.splice(i,1)}}
const friends=()=>Object.values(life.friends).filter(v=>v>0).length;
const hearts=i=>'♥'.repeat(life.friends[i]||0)+'♡'.repeat(3-(life.friends[i]||0));
const stateOf=i=>life.quest[i];
const done=(i)=>{const s=stateOf(i);if(!s)return false;const q=CHAINS[i][life.friends[i]||0];return q.type==='friends'?friends()>=q.n:q.type==='pet'?!!life.pet:s.c>=q.n};
function progress(filter,n=1){let any=false;for(const i in life.quest){const s=life.quest[i],q=CHAINS[i][life.friends[i]||0];if(filter(q,+i)&&s.c<q.n){s.c+=n;any=true;if(s.c>=q.n)say(`Quête prête : retourne voir ${VILLAGERS[i][0].split(' ')[0]}`)}}if(any)keep()}
function talkTo(f){const i=f.i,lvl=life.friends[i]||0;progress((q)=>q.type==='give'&&q.to===i);
  if(window.speak)speak('v'+i,f.line,'village'+i,VILLAGERS[i][3].dress?1.25:.8);
  if(lvl>=3)return sheet(`${f.name} ${hearts(i)}`,[{t:'Meilleure amie',d:`« ${f.line} Tu seras toujours chez toi ici. »`,btn:'Faire un câlin au revoir',go:()=>{box_.hidden=true;hp=maxHp();spark(f.g.position.clone().setY(f.g.position.y+2),0xff8fb8,30,4,.6,-2)}}]);
  const q=CHAINS[i][lvl],s=stateOf(i);
  if(!s)return sheet(`${f.name} ${hearts(i)}`,[{t:`Quête ${lvl+1} sur 3`,d:`« ${f.line} » ${q.text}`,btn:'Accepter',go:()=>{life.quest[i]={c:0};keep();if(q.type==='get')spawnItems(i,q);box_.hidden=true;say('Quête ajoutée au journal')}}]);
  if(!done(i))return sheet(`${f.name} ${hearts(i)}`,[{t:'En cours',d:`${q.text} (${q.type==='friends'?friends():s.c}/${q.n})`}]);
  const coins=60+lvl*50;delete life.quest[i];life.friends[i]=lvl+1;keep();clearItems(i);reward(1+lvl,coins);sfx('victory');spark(f.g.position.clone().setY(f.g.position.y+2.4),0xff6fa8,60,7,.8,-3);
  sheet(`${f.name} ${hearts(i)}`,[{t:'Quête réussie',d:`Votre amitié grandit. +${coins} éclats, +${1+lvl} point(s).`,btn:'Merci !',go:()=>box_.hidden=true}])}
function openJournal(){const cards=folk.map(f=>{const s=stateOf(f.i),lvl=life.friends[f.i]||0,q=CHAINS[f.i][lvl];return{t:`${f.name} ${hearts(f.i)}`,d:lvl>=3?'Amitié complète':s?`${q.text} (${q.type==='friends'?friends():q.type==='pet'?(life.pet?1:0):s.c}/${q.n})`:'Une nouvelle quête t\'attend au village',
    btn:s?'Me conduire':'Aller le voir',go:()=>{box_.hidden=true;if(window.cine)return;if(flying)toggleDragon();let t=[f.x,f.z+3];if(s&&!done(f.i)){if(q.type==='get'){const k=pickups.find(k=>k.vi===f.i);if(k)t=[k.m.position.x,k.m.position.z+3]}else if(q.type==='go')t=[q.at[0],q.at[1]+12];else if(q.type==='give')t=[folk[q.to].x,folk[q.to].z+3]}
      hero.position.set(t[0],H(...t),t[1]);job=-1;gx=1e9;ready=false;sfx('portal')}}});
  if(noelOn)cards.unshift({t:'Événement de Noël',d:`Trouve les 10 cadeaux cachés autour du village : ${life.gifts.length}/10. Récompense : 500 éclats et le renne Flocon.`});
  sheet(`Journal (${Object.values(life.friends).reduce((a,b)=>a+b,0)}/30 quêtes)`,cards)}
/* suivi des combats */
const baseHurt=hurt;hurt=function(s,d){const alive=!s.dead;baseHurt(s,d);if(alive&&s.dead>0){progress(q=>q.type==='kill'&&(!q.kind||q.kind===s.type)&&(!q.big||s.big));if(petKind==='chat'){save.coins+=5;persist();wallet()}}};

/* ================= événement de Noël ================= */
const month=new Date().getMonth(),noelOn=month===11||month===0&&new Date().getDate()<7;
const gifts=[],snow=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:1800},(_,i)=>(hash(i,91)-.5)*(i%3===1?24:60)),3));
  const s=new THREE.Points(g,new THREE.PointsMaterial({map:dot,size:.22,color:0xffffff,transparent:true,depthWrite:false}));s.visible=false;scene.add(s);return s})();
if(noelOn){const tx=0,tz=34,y=H(tx,tz),green=mat(0x1f6a38,{roughness:.9,flatShading:true});
  mesh(cyl(.5,.7,1.6,12),wood,tx,y+.8,tz);for(let i=0;i<4;i++)mesh(new THREE.ConeGeometry(3.6-i*.7,2.8,14),green,tx,y+2.6+i*1.5,tz);
  mesh(new THREE.OctahedronGeometry(.55),glow(0xffe27a,2.6),tx,y+9.1,tz);
  const bulbs=[0xff3040,0xffd040,0x40c0ff,0x60ff80].map(c=>glow(c,2));
  for(let i=0;i<60;i++){const t=i/60,a=i*1.1,r=3.4*(1-t)+.25;mesh(ball(.11),bulbs[i%4],tx+Math.cos(a)*r,y+1.6+t*6.6,tz+Math.sin(a)*r).castShadow=false}
  for(let k=0;k<4;k++)for(const sx of[-6,6])for(let i=1;i<12;i++){const z=22+k*13+i*13/12,h_=3.1-Math.sin(i/12*Math.PI)*.7;mesh(ball(.09),bulbs[i%4],sx,H(sx,z)+h_,z).castShadow=false}
  colliders.push([tx,tz,1.4]);
  [[3,32],[-18,39],[-34,62],[20,90],[40,40],[-10,92],[55,75],[-52,28],[18,18],[-22,-30]].forEach(([x,z],i)=>{if(life.gifts.includes(i))return;const g=new THREE.Group();g.position.set(x,H(x,z),z);scene.add(g);
    mesh(box(.8,.7,.8),clothM[i%4],0,.55,0,g);mesh(box(.84,.74,.18),trim,0,.55,0,g);mesh(box(.18,.74,.84),trim,0,.55,0,g);mesh(new THREE.TorusGeometry(.16,.05,8,16),trim,0,1,0,g);gifts.push({g,i})})}
for(const f of folk)f.g.userData.hat.visible=noelOn;
function noelTick(dt){const p=hero.position,near=noelOn&&Math.hypot(p.x,p.z-55)<130&&!houseAt(p.x,p.z);snow.visible=near;
  if(near){snow.position.set(p.x,p.y+8,p.z);const a=snow.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*2.2;if(y<-9)y+=18;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(time+i)*dt*.3)}a.needsUpdate=true}
  for(let k=gifts.length-1;k>=0;k--){const q=gifts[k];q.g.rotation.y+=dt;if(playing&&!window.cine&&q.g.position.distanceTo(p)<1.8){life.gifts.push(q.i);spark(q.g.position,0xffd27a,60,10,1,6);scene.remove(q.g);gifts.splice(k,1);reward(1,40);sfx('crystal');
    if(life.gifts.length>=10&&!life.noel){life.noel=true;life.pets.push('renne');reward(5,500);say('Joyeux Noël ! Flocon le renne te rejoint')}else say(`Cadeau trouvé : ${life.gifts.length}/10`);keep()}}}

/* ================= cinématiques ================= */
let film=null;
function play(dur,tick,end){if(film)film.finish();window.cine=true;$('game').classList.add('incine');for(const b of foes.splice(0))scene.remove(b.m);
  const root=gEl('div',{id:'film'});gEl('div',{className:'bar t'},root);gEl('div',{className:'bar b'},root);
  const sub=gEl('div',{className:'sub'},root),skip=gEl('button',{textContent:'Passer'},root);
  const f={t:0,dur,tick,root,sub,said:'',finish(){if(film!==f)return;film=null;root.remove();window.cine=false;$('game').classList.remove('incine');cam.up.set(0,1,0);if(window.hush)hush();if(end)end()}};
  skip.onclick=e=>{e.stopPropagation();f.finish()};film=f}
function caption(f,text,roar){if(f.said===text)return;f.said=text;f.sub.textContent=text;f.sub.className='sub'+(roar?' roar':'')}
const v3=(x,y,z)=>new THREE.Vector3(x,y,z),ease=t=>t*t*(3-2*t);
function orbit(c,dist,ang,h,look_){cam.position.set(c.x+Math.sin(ang)*dist,c.y+h,c.z+Math.cos(ang)*dist);const floor=H(cam.position.x,cam.position.z)+1;if(cam.position.y<floor)cam.position.y=floor;cam.lookAt(c.x,c.y+look_,c.z)}
function quake(k){cam.position.x+=(Math.random()-.5)*k;cam.position.y+=(Math.random()-.5)*k}
function bossIntro(o){const s=o.titan?1:.42,base=v3(o.x,H(o.x,o.z),o.z),toHero=Math.atan2(hero.position.x-o.x,hero.position.z-o.z),lines=o.cfg.intro||[],start=o.titan?5.2:4,dur=start+lines.length*3;
  o.m.rotation.y=toHero;if(o.titan)o.m.rotation.y=toHero;let named=false,roared=false;
  play(dur,(f,t,dt)=>{const k=ease(Math.min(1,t/2.4)),oy=base.y-(o.titan?32:6)*(1-k);o.m.position.set(o.x,oy,o.z);o.m.visible=true;
    if(t<2.4){orbit(base,30*s+6,toHero+1.2-t*.3,3*s+2,6*s);quake(.5*s+.1);if(Math.random()<.9)spark(base.clone().add(v3((Math.random()-.5)*14*s,1,(Math.random()-.5)*14*s)),o.color,4,9,1.6*s+.5,-6)}
    else if(t<start){const u=(t-2.4)/(start-2.4);orbit(base,(44-u*10)*s+4,toHero-.5+u*.7,4*s+1+u*4*s,13*s+1);
      if(!roared){roared=true;if(window.growl)growl(o.titan?38:62,1.8);const m=mesh(new THREE.TorusGeometry(1,.3,8,72),glow(o.color,2.4),o.x,base.y+1,o.z);m.rotation.x=Math.PI/2;f.ring=m}
      if(t<3.6)quake(.8*s);if(o.titan){o.titan.roar=Math.max(0,1.1*Math.sin(u*Math.PI));for(const[w,sd]of o.titan.wings)w.rotation.y=sd*(.55-Math.sin(u*Math.PI)*.75)}
      if(!named){named=true;const n=gEl('div',{className:'name'},f.root);gEl('b',{textContent:o.cfg.name.split(',')[0]},n);gEl('span',{textContent:o.cfg.title},n)}}
    else{const i=Math.min(lines.length-1,Math.floor((t-start)/3)),u=(t-start)%3/3;orbit(base,(o.titan?26:20)-u*3,toHero+(i%2?-.45:.4),o.titan?14+u*3:6,o.titan?18:4.6);
      if(f.line!==i){f.line=i;if(window.growl)growl(o.titan?42:70,2.4,true);const n=f.root.querySelector('.name');if(n)n.remove()}caption(f,lines[i].slice(0,Math.floor(u*3*34)),true);if(u<.25)quake(.3*s+.05);if(o.titan)o.titan.roar=u<.4?1.1*Math.sin(u*2.5*Math.PI):0}
    if(f.ring){const r=1+(t-2.4)*24*s;f.ring.scale.set(r,r,1);if(r>40){scene.remove(f.ring);f.ring=null}}
    if(t>dur-.05&&f.ring)scene.remove(f.ring)},()=>{o.m.position.set(o.x,base.y,o.z);o.acd=1.5;if(film===null)yaw=Math.atan2(o.x-hero.position.x,o.z-hero.position.z)})}
function bossRage(o){const s=o.titan?1:.42,base=v3(o.x,H(o.x,o.z),o.z),a=Math.atan2(hero.position.x-o.x,hero.position.z-o.z);if(window.growl)growl(o.titan?34:58,2,false);
  play(2.6,(f,t)=>{orbit(base,30*s+5-t*3,a+t*.35,6*s+2,o.titan?17:3);quake(t<1.8?.6*s+.1:0);caption(f,o.phase===2?'JE REFUSE DE M\'ÉTEINDRE !':'TU VEUX MA COLÈRE ? LA VOILÀ !',true);
    spark(base.clone().add(v3(Math.cos(t*9)*6*s,t*5*s,Math.sin(t*9)*6*s)),o.phase===2?0xff2a50:o.color,5,6,1.4,-2);if(o.titan)o.titan.roar=1.1*Math.sin(Math.min(1,t/2)*Math.PI);else o.m.scale.setScalar(1.7+.18*Math.sin(t*14))},()=>{if(!o.titan)o.m.scale.setScalar(o.phase===2?1.95:1.8)})}
function bossDeath(o,then){const s=o.titan?1:.42,base=v3(o.x,H(o.x,o.z),o.z),a=Math.atan2(hero.position.x-o.x,hero.position.z-o.z),scale=o.m.scale.x;let burst=false;if(window.growl)growl(o.titan?30:52,3);
  play(7,(f,t)=>{if(t<4.6){orbit(base,32*s+6-t*2*s,a+.6-t*.25,3*s+2+t*s,o.titan?14:2.5);o.m.visible=true;o.m.position.set(o.x+(Math.random()-.5)*s,base.y-t*t*.18*s,o.z+(Math.random()-.5)*s);o.m.rotation.z=Math.sin(t*1.7)*.09*(t/4);
      for(let i=0;i<3;i++)spark(base.clone().add(v3((Math.random()-.5)*12*s,Math.random()*24*s,(Math.random()-.5)*8*s)),i?o.color:0xfff0c0,1,5,1.5*s+.4,-4);if(t>1.2)caption(f,o.cfg.last||'',false)}
    else{if(!burst){burst=true;o.m.visible=false;for(let i=0;i<5;i++)spark(base.clone().setY(base.y+(3+i*4)*s),i%2?0xffffff:o.color,60,30,2.4,2);sfx('victory');const fl=gEl('div',{id:'flare'},f.root)}
      orbit(base,32*s+8,a-.6,6,o.titan?12:4);caption(f,o.titan?'La nuit revient, douce et calme.':`${o.name} est libéré.`)}},()=>{o.m.visible=false;o.m.scale.setScalar(scale);o.m.rotation.z=0;if(then)then()})}
/* monter sur le dragon */
const baseDragon=toggleDragon;
toggleDragon=function(){if(!playing||window.cine)return;if(flying)return baseDragon();
  const p=hero.position,from=p.clone(),ground=Math.max(H(p.x,p.z),SEA),face=hero.rotation.y,fwd=v3(Math.sin(face),0,Math.cos(face)),side=v3(fwd.z,0,-fwd.x);let roared=false;dragon.visible=true;
  play(3.6,(f,t,dt)=>{const beat=Math.sin(time*(t<2.6?7:12));for(const[w,s]of wings)w.rotation.z=s*beat*.65;
    if(t<1.8){const u=ease(t/1.8),a=(1-u)*3.6;dragon.position.copy(from).addScaledVector(side,Math.sin(a)*26).addScaledVector(fwd,-Math.cos(a)*(1-u)*30);dragon.position.y=ground+1.7+(1-u)*24;dragon.rotation.set(-(1-u)*.3,face+a*.8,Math.sin(a)*.5);
      cam.position.copy(from).addScaledVector(fwd,8).addScaledVector(side,3);cam.position.y=ground+1.4;cam.lookAt(dragon.position);p.copy(from)}
    else{dragon.position.set(from.x,ground+1.7,from.z);dragon.rotation.set(0,face,0);
      if(!roared){roared=true;if(window.growl)growl(95,1.1);spark(dragon.position,0x80d0ff,80,16,1.2,4)}
      const u=Math.min(1,(t-1.8)/.9);if(t<2.7){p.copy(from);p.y=ground+ease(u)*1.5+Math.sin(u*Math.PI)*3;body.rotation.x=-u*6.283;orbit(from,8,face+1.3+u*.6,3,2.6)}
      else{const w=(t-2.7)/.9;body.rotation.x=0;const lift=w*w*9;p.set(from.x,ground+1.5+lift,from.z);dragon.position.y=ground+1.7+lift;body.position.y=-.55;legL.rotation.x=legR.rotation.x=-1.35;
        orbit(from,11-w*2,face+2.4+w*.7,1.2,2+lift);if(Math.random()<.9)spark(dragon.position,0x80d0ff,3,8,1,2)}}},
  ()=>{p.set(from.x,from.y,from.z);dragon.rotation.set(0,face,0);body.rotation.x=0;yaw=face;baseDragon()})};

/* ================= voix ================= */
let voiceFile=null,murmur=[];
function hush(){try{speechSynthesis.cancel()}catch(e){}if(voiceFile){voiceFile.pause();voiceFile=null}murmur.splice(0).forEach(clearTimeout)}
/* murmures chantés : une petite voix douce par syllabe, sans synthèse vocale */
function syllables(text,pitch){const n=Math.min(22,Math.ceil(text.length/5));for(let i=0;i<n;i++)murmur.push(setTimeout(()=>{if(!AC||AC.state!=='running'||look.fx)return;
  const f=230*pitch*Math.pow(2,[0,2,4,7,9,4,2][(text.charCodeAt(i*3%text.length)+i)%7]/12),end=i===n-1?(text.includes('?')?1.25:.85):1.03;
  tone(f,.14,{type:'sine',to:f*end,vol:.07,attack:.03});tone(f*2,.1,{type:'triangle',to:f*2*end,vol:.018,attack:.03})},i*105))}
function speak(who,text,id,pitch){hush();if(look.voice===2||look.fx)return;
  if(look.voice===1){try{const fr=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('fr')),u=new SpeechSynthesisUtterance(text);u.voice=fr.find(v=>/natural|neural|premium|enhanced|online|google/i.test(v.name))||fr[0]||null;u.lang='fr-FR';u.pitch=pitch;speechSynthesis.speak(u)}catch(e){}return}
  const a=new Audio(`voix/${id}.mp3`);voiceFile=a;a.play().then(()=>{},()=>{if(voiceFile===a){voiceFile=null;syllables(text,pitch)}})}
function growl(base,dur,talking){if(!AC||AC.state!=='running'||look.fx)return;const t=AC.currentTime,out=AC.createGain(),f=AC.createBiquadFilter(),lfo=AC.createOscillator(),depth=AC.createGain();
  f.type='lowpass';f.Q.value=9;f.frequency.value=420;lfo.frequency.value=talking?6.5:17;depth.gain.value=talking?330:180;lfo.connect(depth);depth.connect(f.frequency);
  out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.42,t+.18);out.gain.exponentialRampToValueAtTime(.0001,t+dur);f.connect(out);out.connect(fxBus);
  for(const m of[1,1.02,.5,1.5]){const o=AC.createOscillator();o.type=m===1.5?'square':'sawtooth';o.frequency.setValueAtTime(base*m*1.25,t);o.frequency.exponentialRampToValueAtTime(base*m*.8,t+dur);o.connect(f);o.start(t);o.stop(t+dur)}
  lfo.start(t);lfo.stop(t+dur);noiseHit(dur,500,90,.25,'lowpass')}

/* ================= musique calme façon monde ouvert ================= */
const ambience=audioTick;
mix=function(){if(!AC)return;musicBus.gain.value=look.music?0:.32;fxBus.gain.value=look.fx?0:.75};
const CH=[[0,4,7,11],[9,12,16,19],[5,9,12,16],[7,11,14,17]],MEL=[[12,null,16,19,null,16,14,null],[16,null,14,12,null,9,null,null],[12,14,16,null,21,null,19,null],[19,null,16,14,null,null,null,null]];
let step=0,next=0;
function note(f,at,dur,vol,type='sine',attack=.02){tone(f,dur,{type,at,vol,attack,bus:musicBus})}
audioTick=function(wet,wind){const m=look.music;look.music=1;ambience(wet,wind*.7);look.music=m;
  if(!AC||AC.state!=='running'||m||opening)return;const now=AC.currentTime,fight=story.on&&story.boss&&story.boss.met&&!story.boss.dead,night=look.sky===3;
  const len=fight?.21:night?.46:.36,root=fight?196:[233,262,220,196][look.sky]||262;if(next<now)next=now+.06;
  while(next<now+.3){const at=next-now,bar=Math.floor(step/8)%4,i=step%8,c=CH[bar];
    if(i===0){for(const n of c)note(semi(root/2,n),at,len*9,.035,'sine',len*3);note(semi(root/4,c[0]),at,len*7,.09,'sine',.2)}
    note(semi(root,c[[0,1,2,3,2,1,2,1][i]]),at,len*2.4,fight?.06:.038,'triangle');
    const mel=MEL[(bar+Math.floor(step/32))%4][i];if(mel!=null&&Math.floor(step/32)%3!==2){note(semi(root,mel),at,len*2.6,.075,'sine',.09);note(semi(root,mel)*2.003,at,len*1.6,.012,'sine',.09)}
    if(fight){if(i%2===0)note(70,at,.2,.22,'sine',.005);note(semi(root/4,c[0]),at,len*.9,.06,'sawtooth')}else if(i%2===1&&!night)note(3200+i*90,at,.035,.006,'triangle',.004);
    step++;next+=len}};

/* ================= touches, boutons et dialogues avec le village ================= */
const hint=(el,key)=>{if(el)el.setAttribute('data-key',key)};
hint($('atk'),'J / clic');hint($('jump'),'Espace');hint($('dragonBtn'),'F');hint($('shopBtn'),'B');hint($('skillBtn'),'K');hint($('novaBtn'),'R');hint($('soinBtn'),'E');hint($('down'),'C');hint($('mini'),'M');
for(const s of SPELLS)hint(s.btn,s.key.slice(3));
[...$('weapons').children].forEach((b,i)=>hint(b,String(i+1)));
const side_=gEl('div',{id:'side'},$('hud'));
const petBtn=gEl('button',{textContent:'Compagnons'},side_),logBtn=gEl('button',{textContent:'Journal'},side_);hint(petBtn,'P');hint(logBtn,'L');
petBtn.onclick=()=>{petBtn.blur();openPets()};logBtn.onclick=()=>{logBtn.blur();openJournal()};
const talkBtn=gEl('button',{id:'talkBtn',hidden:true},$('hud'));hint(talkBtn,'Entrée');let near_=null;
talkBtn.onclick=()=>{talkBtn.blur();if(near_)talkTo(near_)};
addEventListener('keydown',e=>{if(!playing||window.cine||e.repeat)return;
  if(e.code==='KeyP')box_.hidden?openPets():box_.hidden=true;if(e.code==='KeyL')box_.hidden?openJournal():box_.hidden=true;
  if(e.code==='Enter'&&near_&&box_.hidden){e.preventDefault();talkTo(near_)}if(e.code==='Escape')box_.hidden=true});
addEventListener('keydown',e=>{if(film&&(e.code==='Space'||e.code==='Enter'||e.code==='Escape')){e.preventDefault();e.stopImmediatePropagation();film.finish()}},true);
const baseDamage=damage;damage=function(n){if(!box_.hidden)return;baseDamage(n)};
const baseStart=start;start=function(on){baseStart(on);box_.hidden=true};

/* ================= ouverture animée ================= */
let opening=false;
function openingTheme(){if(!AC||look.music)return;const b=60/150,root=294,at=i=>i*b/2;
  const chords=[[9,12,16],[5,9,12],[0,4,7],[7,11,14]],lead=[21,null,19,21,24,null,21,19,17,null,16,17,21,null,null,null,16,19,24,null,23,19,null,16,19,null,21,23,26,null,28,null];
  for(let i=0;i<128;i++){const c=chords[Math.floor(i/8)%4],soft=i<24;
    if(i%8===0)for(const n of c)note(semi(root/2,n),at(i),b*4.4,.06,'triangle',.3);
    note(semi(root,c[i%3]),at(i),b,.04,'triangle');
    if(!soft){note(semi(root/4,c[0]),at(i),b*.45,.13,'sawtooth');if(i%4===0)tone(120,.22,{at:at(i),to:40,vol:.32,bus:musicBus});if(i%4===2)tone(1900,.09,{at:at(i),to:300,type:'square',vol:.035,bus:musicBus});note(6000,at(i),.03,.008,'square',.003)}
    const n=lead[i%32];if(!soft&&n!=null){note(semi(root,n),at(i),b*1.1,.11,'square',.02);note(semi(root,n)*1.004,at(i),b*1.3,.07,'triangle')}}
  for(let i=0;i<5;i++)note(semi(root,[9,16,21,24,28][i]),at(128)+i*.09,4,.1,'triangle',.05)}
function intro(){initAudio();opening=true;const p=hero.position,home=p.clone(),sky0=look.sky;
  setSky(0);let shot=-1,logo=null;
  /* [héroïne placée en, centre, distance, angle de départ, hauteur, visée, légende] */
  const SHOTS=[[[0,40],[0,0],60,.2,26,4,'Il y a mille ans, le monde d\'Aetheria connaissait le jour et la nuit.'],
    [[-500,-350],[-500,-500],190,.3,75,35,'Puis les hommes eurent peur du noir.'],
    [[500,-290],[500,-460],150,-.4,30,0,'Ils enchaînèrent la nuit pour garder une aurore éternelle.'],
    [[500,320],[500,500],200,3.3,60,45,'Mais aucune chaîne ne tient pour toujours.'],
    [[0,-590],[0,-670],95,0,16,22,'Aujourd\'hui, le ciel se fend.'],
    [[0,0],[0,0],6.5,-.5,2.2,1.7,'Et la dernière Veilleuse s\'éveille.']];
  openingTheme();
  play(27,(f,t)=>{const i=Math.min(SHOTS.length-1,Math.floor(t/3.6));const[hp_,c,dist,ang,h,look_,text]=SHOTS[i],u=(t-i*3.6)/3.6;
    if(i!==shot){shot=i;p.set(hp_[0],H(...hp_),hp_[1]);job=-1;gx=1e9;ready=false;gEl('div',{id:'flare'},f.root);hero.visible=i===5;if(i===4)setSky(2);if(i===5){setSky(0);hero.rotation.y=0}}
    const base=v3(c[0],Math.max(H(...c),SEA),c[1]);
    if(t<21.6){if(i===5){orbit(base,dist-u*1.8,ang+u*.9,h,look_);waveCape(time,.6)}else orbit(base,dist*(1-u*.22),ang+u*.45,h*(1-u*.2),look_);caption(f,text)}
    else{orbit(base,9+(t-21.6)*1.6,.1+(t-21.6)*.12,3+(t-21.6)*.8,2.6);caption(f,'');waveCape(time,.8);armR.rotation.x=-2.4;
      if(!logo){logo=gEl('div',{id:'logo'},f.root);gEl('b',{textContent:'AETHERIA'},logo);gEl('i',{textContent:'La paix de la nuit'},logo);gEl('div',{id:'flare'},f.root);for(let k=0;k<6;k++)spark(p.clone().add(v3((k-2.5)*1.4,2,-1)),k%2?0xffd27a:0xff8fb8,40,12,1,1)}
      if(Math.random()<.6)spark(p.clone().add(v3((Math.random()-.5)*8,Math.random()*5,(Math.random()-.5)*4)),0xffe9a0,1,1,.5,-1)}},
  ()=>{opening=false;next=0;hero.visible=true;armR.rotation.x=0;p.copy(home);job=-1;gx=1e9;ready=false;setSky(sky0);apply();musicBus&&(musicBus.gain.cancelScheduledValues(0),mix())})}
/* couper le thème d'ouverture si on passe : nouveau bus de musique */
function freshMusicBus(){if(!AC)return;musicBus.disconnect();musicBus=AC.createGain();musicBus.connect(master);mix()}
{const gate=gEl('div',{id:'gate'});gEl('b',{textContent:'AETHERIA'},gate);gEl('span',{textContent:FINE?'Clique ou appuie sur Entrée pour commencer':'Touche l\'écran pour commencer'},gate);
  const go=()=>{if(!gate.isConnected)return;gate.remove();removeEventListener('keydown',key,true);intro();const end=film.finish.bind(film);const f=film;f.finish=()=>{if(f.t<26.5)freshMusicBus();end()}};
  const key=e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();go()}};
  gate.onclick=go;addEventListener('keydown',key,true)}
if(life.pet&&life.pets.includes(life.pet))setPet(life.pet);
for(const i in life.quest){const q=CHAINS[i][life.friends[i]||0];if(q&&q.type==='get')spawnItems(+i,q)}

/* ================= boucle ================= */
let tickAt=performance.now();
const baseCamera=storyCamera;
storyCamera=function(dt){
  baseCamera(dt);const p=hero.position;
  for(const f of folk)wander(f,dt,9,true);for(const a of animals)wander(a,dt,a.kind==='poule'?7:18,false);
  petTick(dt);houseTick();noelTick(dt);
  for(const k of pickups){k.m.rotation.y+=dt*2;k.m.position.y=H(k.m.position.x,k.m.position.z)+.8+Math.sin(time*3+k.m.position.x)*.15}
  if(playing&&!window.cine){
    for(let i=pickups.length-1;i>=0;i--){const k=pickups[i];if(Math.hypot(k.m.position.x-p.x,k.m.position.z-p.z)<1.7){scene.remove(k.m);pickups.splice(i,1);spark(k.m.position,k.m.material.color.getHex(),20,6,.6,4);sfx('crystal');progress((q,vi)=>q.type==='get'&&vi===k.vi)}}
    progress(q=>q.type==='go'&&(!q.fly||flying)&&Math.hypot(p.x-q.at[0],p.z-q.at[1])<30);
    near_=flying?null:folk.find(f=>Math.hypot(f.x-p.x,f.z-p.z)<3.6)||null}
  talkBtn.hidden=!near_||!box_.hidden||!!window.cine;if(near_){const t=`Parler à ${near_.name.split(' ')[0]}`;if(talkBtn.textContent!==t)talkBtn.textContent=t}
  if(film){for(const k in keys)keys[k]=0;const now=performance.now(),step_=Math.min(.5,(now-tickAt)/1000);film.t+=step_;const f=film;f.tick(f,Math.min(f.t,f.dur),step_);if(f.t>=f.dur)f.finish()}
  tickAt=performance.now()};
