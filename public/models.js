/* Aetheria : refonte visuelle. Lumière de contour, matières en relief, animaux, villageois et maisons. */
'use strict';

/* ---------- textures en relief (couleur + carte de normales) ---------- */
function surface(size,draw,strength=2.5){const c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=size;
  const g=c.getContext('2d'),k=h.getContext('2d');k.fillStyle='#808080';k.fillRect(0,0,size,size);draw(g,k,size);
  const src=k.getImageData(0,0,size,size).data,n=document.createElement('canvas');n.width=n.height=size;const ng=n.getContext('2d'),im=ng.createImageData(size,size);
  const at=(x,y)=>src[(((y+size)%size)*size+(x+size)%size)*4]/255;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(at(x-1,y)-at(x+1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(dx,dy,1),i=(y*size+x)*4;
    im.data[i]=128+dx/l*127;im.data[i+1]=128+dy/l*127;im.data[i+2]=128+127/l;im.data[i+3]=255}
  ng.putImageData(im,0,0);const tex=t=>{const o=new THREE.CanvasTexture(t);o.wrapS=o.wrapT=THREE.RepeatWrapping;o.anisotropy=8;return o};return{map:tex(c),normal:tex(n)}}
const grey=v=>`rgb(${v|0},${v|0},${v|0})`;
function speckle(g,k,S,n,base,range,bump){for(let i=0;i<n;i++){const x=hash(i,101)*S,y=hash(i,102)*S,r=.6+hash(i,103)*2.2,v=hash(i,104);
  g.fillStyle=`rgba(${grey(base+v*range).slice(4,-1)},.5)`;g.fillRect(x,y,r,r);if(bump){k.fillStyle=grey(128+(v-.5)*bump);k.fillRect(x,y,r,r)}}}
const TX={
 plaster:surface(256,(g,k,S)=>{g.fillStyle='#e8e2d4';g.fillRect(0,0,S,S);speckle(g,k,S,6000,150,105,90)},1.6),
 brick:surface(256,(g,k,S)=>{g.fillStyle='#6f685e';g.fillRect(0,0,S,S);k.fillStyle='#303030';k.fillRect(0,0,S,S);
   for(let r=0;r<6;r++)for(let i=-1;i<4;i++){const x=i*64+(r%2)*32+3,y=r*42.66+3,v=150+hash(r,i+9)*70;for(const[c,col]of[[g,`rgb(${v},${v-6},${v-16})`],[k,grey(170+hash(i,r)*50)]]){c.fillStyle=col;c.beginPath();c.moveTo(x+6,y);c.lineTo(x+52,y+1);c.quadraticCurveTo(x+59,y+6,x+58,y+30);c.quadraticCurveTo(x+54,y+37,x+8,y+36);c.quadraticCurveTo(x,y+32,x+1,y+8);c.closePath();c.fill()}}
   speckle(g,k,S,2500,90,120,60)},4),
 planks:surface(256,(g,k,S)=>{for(let i=0;i<6;i++){const x=i*42.66,v=150+hash(i,5)*70;g.fillStyle=`rgb(${v},${v*.86},${v*.7})`;g.fillRect(x,0,43,S);k.fillStyle=grey(175);k.fillRect(x,0,43,S);
     for(let j=0;j<22;j++){const px=x+2+hash(i,j)*38;for(const[c,col]of[[g,'rgba(60,35,15,.28)'],[k,'rgba(60,60,60,.45)']]){c.strokeStyle=col;c.lineWidth=.6+hash(j,i)*1.4;c.beginPath();c.moveTo(px,0);c.bezierCurveTo(px+6,80,px-6,170,px,S);c.stroke()}}
     g.fillStyle='rgba(30,15,5,.6)';g.fillRect(x,0,2,S);k.fillStyle='#202020';k.fillRect(x,0,3,S)}},3),
 tiles:surface(256,(g,k,S)=>{g.fillStyle='#777';g.fillRect(0,0,S,S);for(let r=0;r<8;r++){for(let i=-1;i<8;i++){const x=i*32+(r%2)*16,y=r*32,v=175+hash(r,i+3)*75;
     g.fillStyle=grey(v);g.beginPath();g.moveTo(x+1,y);g.lineTo(x+31,y);g.lineTo(x+31,y+22);g.quadraticCurveTo(x+16,y+40,x+1,y+22);g.closePath();g.fill();
     const gr=k.createLinearGradient(0,y,0,y+34);gr.addColorStop(0,'#404040');gr.addColorStop(1,'#e8e8e8');k.fillStyle=gr;k.beginPath();k.moveTo(x+2,y);k.lineTo(x+30,y);k.lineTo(x+30,y+22);k.quadraticCurveTo(x+16,y+38,x+2,y+22);k.closePath();k.fill()}}},3.5),
 fur:surface(256,(g,k,S)=>{g.fillStyle='#e4e4e4';g.fillRect(0,0,S,S);for(let i=0;i<4200;i++){const x=hash(i,111)*S,y=hash(i,112)*S,v=hash(i,113),l=4+hash(i,114)*9;
     for(const[c,col]of[[g,v<.5?'rgba(120,110,100,.35)':'rgba(255,255,255,.55)'],[k,grey(60+v*190)]]){c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(v-.5)*3,y+l);c.stroke()}}},2),
 cloth:surface(128,(g,k,S)=>{g.fillStyle='#eee';g.fillRect(0,0,S,S);for(let i=0;i<S;i+=4){g.fillStyle='rgba(0,0,0,.09)';g.fillRect(i,0,2,S);g.fillRect(0,i,S,2);k.fillStyle='#b8b8b8';k.fillRect(i,0,2,S);k.fillStyle='#505050';k.fillRect(0,i,S,2)}},1.4)};
function relief(m,t,repeat,strength=1){const a=t.map.clone(),b=t.normal.clone();for(const x of[a,b]){x.repeat.set(repeat,repeat);x.needsUpdate=true}
  m.map=a;m.normalMap=b;m.normalScale=new THREE.Vector2(strength,strength);m.needsUpdate=true}
relief(plaster,TX.plaster,1,.7);relief(wood,TX.planks,1);relief(floorM,TX.planks,1);relief(stoneW,TX.brick,1,1.2);relief(darkStone,TX.brick,1,1.4);
for(const r of roofs){relief(r,TX.tiles,1,1.2);r.flatShading=false}
relief(marble,TX.plaster,2,.6);relief(bark,TX.planks,2,1.6);relief(stoneM,TX.plaster,3,2);
/* les textures gardent la même échelle quelle que soit la taille des blocs */
const UVSET=new Set([plaster,wood,floorM,stoneW,darkStone]);
scene.traverse(o=>{if(!o.isMesh||o.geometry.type!=='BoxGeometry'||!UVSET.has(o.material))return;const{width:w,height:h,depth:d}=o.geometry.parameters,uv=o.geometry.attributes.uv,S=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;uv.setXY(i,uv.getX(i)*S[f][0]/2.4,uv.getY(i)*S[f][1]/2.4)}uv.needsUpdate=true});

/* ---------- lumière de contour, à l'opposé du soleil, pour détacher les volumes ---------- */
const rim=new THREE.DirectionalLight(0xbfd4ff,.45);scene.add(rim,rim.target);
const rimBase=storyCamera;
storyCamera=function(dt){rimBase(dt);const p=hero.position;rim.position.set(p.x-sunOff.x,p.y+sunOff.y*.7,p.z-sunOff.z);rim.target.position.copy(p);rim.intensity=(SKIES[look.sky]||SKIES[0]).night?.25:.45};

/* ---------- formes organiques ---------- */
const pbr=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0},o));
function furry(c,rough=.9){const m=pbr(c,{roughness:rough});relief(m,TX.fur,2,.8);return m}
/* corps d'un seul tenant : anneaux [z, y, rayon x, rayon y, couleur dessus, couleur dessous] */
function loft(rings,parent,mat_,seg=22){const P=[],C=[],UV=[],I=[],col=new THREE.Color(),lo=new THREE.Color();
  rings.forEach(([z,y,rx,ry,top,bot],i)=>{for(let j=0;j<=seg;j++){const a=j/seg*6.2832,s=Math.sin(a),c=Math.cos(a);P.push(s*rx,y+c*ry,z);UV.push(j/seg*2,i/rings.length*2);
      col.set(top).lerp(lo.set(bot??top),smooth(.05,.7,-c));C.push(col.r,col.g,col.b)}});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
  const m=mat_.clone();m.vertexColors=true;m.color.set(0xffffff);m.side=THREE.DoubleSide;return mesh(g,m,0,0,0,parent)}
/* membre effilé entre deux points */
function bone(a,b,ra,rb,m,p){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=mesh(cyl(rb,ra,d.length(),12),m,0,0,0,p);
  o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(up,d.normalize());mesh(ball(rb),m,...b,p);return o}
function eye(x,y,z,r,iris,p){const s=mesh(ball(r),pbr(0xf4efe8,{roughness:.15}),x,y,z,p);const d=new THREE.Vector3(Math.sign(x)*.45,0,1).normalize();
  mesh(ball(r*.72),pbr(iris,{roughness:.05}),x+d.x*r*.5,y,z+d.z*r*.5,p);mesh(ball(r*.42),pbr(0x050308,{roughness:.02}),x+d.x*r*.85,y,z+d.z*r*.85,p);
  mesh(ball(r*.16),glow(0xffffff,1.4),x+d.x*r*1.2+r*.2,y+r*.3,z+d.z*r*1.2,p);return s}

/* quadrupèdes : tronc, encolure, tête et museau continus, pattes articulées */
critter=function(o){const g=new THREE.Group(),m=furry(o.c),pale=o.c2??o.c,legs=[],H_=o.h,W=o.w,L=o.l,hr=o.head,
  hy=H_+W*.9+(o.horn?hr*1.5:hr*.15),hz=L*1.05+(o.horn?hr*.6:hr*.1),dk=new THREE.Color(o.c).multiplyScalar(.8).getHex(),sheep=o.c===0xf2eee4,bird=o.ear===.12&&o.head===.13;
  loft([[-L*1.12,H_+W*.2,.01,.01,o.c],[-L,H_+W*.18,W*.62,W*.66,o.c,pale],[-L*.6,H_+W*.12,W*.98,W,dk,pale],[0,H_,W*.86,W*.88,dk,pale],[L*.55,H_+W*.08,W*.95,W*1.05,dk,pale],[L*.95,H_+W*.25,W*.62,W*.72,o.c,pale],[L*1.12,H_+W*.3,.01,.01,o.c]],g,m);
  bone([0,H_+W*.35,L*.75],[0,hy-hr*.2,hz-hr*.3],W*.55,hr*.62,sheep?furry(pale):m,g);
  const headC=sheep?pale:o.c;
  loft([[hz-hr*.95,hy,.01,.01,headC],[hz-hr*.65,hy,hr*.72,hr*.76,headC],[hz,hy+hr*.05,hr*.95,hr*.9,headC,pale],[hz+hr*.6,hy-hr*.12,hr*.66,hr*.62,headC,pale],
        [hz+hr*1.15,hy-hr*.28,hr*.4,hr*.36,pale],[hz+hr*1.5,hy-hr*.3,hr*.24,hr*.22,pale],[hz+hr*1.58,hy-hr*.3,.01,.01,pale]],g,furry(o.c));
  if(bird){const beak=mesh(new THREE.ConeGeometry(hr*.3,hr*.8,10),pbr(0xf0a020,{roughness:.4}),0,hy-hr*.25,hz+hr*1.7,g);beak.rotation.x=1.57;for(let i=0;i<3;i++)mesh(ball(hr*.22),pbr(0xd02820),0,hy+hr*(1-i*.08),hz+hr*(.3-i*.35),g).scale.set(.5,1.3,1)}
  else{mesh(ball(hr*.16),pbr(0x1a1012,{roughness:.25}),0,hy-hr*.2,hz+hr*1.56,g).scale.set(1.3,.85,.8)}
  for(const s of[-1,1]){eye(s*hr*.55,hy+hr*.18,hz+hr*.55,hr*.17,o.horn||sheep?0x3a2410:0x8a6a18,g);
    const ear=new THREE.Group();ear.position.set(s*hr*.55,hy+hr*.72,hz-hr*.15);ear.rotation.z=-s*(sheep?1.4:.32);g.add(ear);
    const e=mesh(new THREE.ConeGeometry(o.ear*.42,o.ear*1.15,14),m,0,o.ear*.45,0,ear);e.scale.z=.4;mesh(new THREE.ConeGeometry(o.ear*.24,o.ear*.8,10),pbr(0xd89088),0,o.ear*.36,o.ear*.1,ear).scale.z=.3;
    for(const f of[-1,1]){const j=new THREE.Group(),r=W*(f>0?.3:.38);j.position.set(s*W*.58,H_,f*L*.66);g.add(j);const knee=[0,-H_*.52,f>0?H_*.04:-H_*.12],foot=[0,-H_+r*.3,H_*.03];
      bone([0,W*.1,0],knee,r,r*.55,sheep?furry(pale):m,j);bone(knee,foot,r*.52,r*.36,sheep||o.horn?furry(dk):furry(pale),j);
      mesh(ball(r*.5),o.horn||sheep?pbr(0x241a14,{roughness:.4}):furry(pale),0,-H_+r*.3,H_*.03+r*.2,j).scale.set(1,.65,1.35);legs.push([j,s*f])}}
  if(sheep)for(let i=0;i<90;i++){const a=hash(i,121)*6.28,z=(hash(i,122)-.5)*L*1.9,t=1-Math.pow(Math.abs(z)/L,2)*.4;mesh(ball(W*(.22+hash(i,123)*.14)),m,Math.sin(a)*W*.85*t,H_+W*.12+Math.cos(a)*W*.85*t,z,g)}
  const tail=new THREE.Group();tail.position.set(0,H_+W*.45,-L*.98);g.add(tail);const T=o.tail,bushy=T>.6;
  loft([[-T,T*.18,.01,.01,pale],[-T*.8,T*.13,W*(bushy?.34:.1),W*(bushy?.34:.1),bushy?pale:o.c],[-T*.45,T*.05,W*(bushy?.48:.14),W*(bushy?.46:.14),o.c],[0,0,W*.16,W*.16,o.c]],tail,m);
  if(o.horn)for(const s of[-1,1]){const horn_=pbr(0x6a5038,{roughness:.6}),a=[s*hr*.35,hy+hr*.75,hz-hr*.2],b=[s*.3,hy+hr+.3,hz-.22],c=[s*.45,hy+hr+.62,hz-.12];bone(a,b,.04,.03,horn_,g);bone(b,c,.03,.012,horn_,g);bone(b,[s*.34,hy+hr+.55,hz+.14],.025,.01,horn_,g);bone(c,[s*.3,hy+hr+.82,hz-.04],.016,.008,horn_,g)}
  g.userData={legs,tail};return g};

/* chevaux, licorne et renne */
horse=function(coat,mane,uni){const g=new THREE.Group(),m=furry(coat,.65),legs=[],dk=new THREE.Color(coat).multiplyScalar(.84).getHex(),
  hairM_=pbr(mane,{roughness:.35,emissive:mane,emissiveIntensity:uni?.22:0}),hoof=uni?pbr(0xffd27a,{metalness:.35,roughness:.25}):pbr(0x1e1612,{roughness:.35});
  loft([[-1.18,1.5,.01,.01,coat],[-1.05,1.52,.34,.38,coat],[-.68,1.5,.49,.53,coat,dk],[-.1,1.38,.4,.45,coat,dk],[.45,1.42,.43,.54,coat,dk],[.82,1.55,.34,.46,coat],[1.02,1.6,.01,.01,coat]],g,m,28);
  loft([[.5,1.55,.3,.42,coat],[.86,1.98,.2,.33,coat],[1.12,2.38,.15,.25,coat],[1.27,2.6,.14,.19,coat]],g,m);
  loft([[1.1,2.62,.01,.01,coat],[1.18,2.64,.17,.21,coat],[1.36,2.6,.19,.22,coat],[1.56,2.45,.14,.16,coat],[1.76,2.29,.1,.12,dk],[1.86,2.23,.085,.09,dk],[1.89,2.22,.01,.01,dk]],g,m);
  for(const s of[-1,1]){eye(s*.165,2.66,1.42,.048,uni?0x7a4ad0:0x3a2008,g);mesh(ball(.025),pbr(0x1a0e10),s*.06,2.24,1.86,g);
    const e=mesh(new THREE.ConeGeometry(.072,.27,12),m,s*.11,2.9,1.17,g);e.rotation.z=-s*.22;e.scale.z=.45;
    for(const f of[-1,1]){const j=new THREE.Group();j.position.set(s*.27,1.28,f>0?.56:-.82);g.add(j);
      const hip=f>0?[0,.12,0]:[0,.2,.04],knee=[0,-.5,f>0?.05:-.16],fet=[0,-1.05,f>0?0:-.06],foot=[0,-1.2,f>0?.06:0];
      bone(hip,knee,f>0?.15:.21,.078,m,j);bone(knee,fet,.072,.05,m,j);bone(fet,foot,.05,.062,m,j);mesh(cyl(.075,.1,.13,14),hoof,0,-1.22,foot[2],j);legs.push([j,s*f])}}
  const strand=(pts,r,p)=>{const c=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v))),geo=new THREE.TubeGeometry(c,18,r,7),a=geo.attributes.position,q=new THREE.Vector3(),o=new THREE.Vector3();
    for(let i=0;i<=18;i++){c.getPointAt(i/18,o);for(let j=0;j<=7;j++){const n=i*8+j;q.fromBufferAttribute(a,n).sub(o).multiplyScalar(1-i/20).add(o);a.setXYZ(n,q.x,q.y,q.z)}}geo.computeVertexNormals();return mesh(geo,hairM_,0,0,0,p)};
  for(let i=0;i<34;i++){const t=i/34,z=1.28-t*.82,y=2.88-t*.98,s=i%3?1:-1,h=hash(i,131);strand([[(h-.5)*.08,y,z],[s*(.17+h*.1),y-.12,z-.14],[s*(.22+h*.08),y-.45-h*.2,z-.24-h*.15]],.035,g)}
  for(let i=0;i<4;i++)strand([[0,2.87,1.28],[(i-1.5)*.08,2.86,1.45],[(i-1.5)*.11,2.62,1.6]],.028,g);
  const tail=new THREE.Group();tail.position.set(0,1.66,-1.08);g.add(tail);
  for(let i=0;i<30;i++){const x=(hash(i,132)-.5)*.3,h=hash(i,133);strand([[x*.2,0,0],[x,-.12,-.34-h*.18],[x*1.4,-.65,-.42-h*.2],[x*1.7,-1.15-h*.25,-.3-h*.3]],.038,tail)}
  if(uni){const horn_=pbr(0xfff0c0,{metalness:.3,roughness:.18,emissive:0xffc850,emissiveIntensity:.5});const base=[0,2.82,1.42],tip=[0,3.42,1.72];bone(base,tip,.06,.006,horn_,g);
    for(let i=0;i<9;i++){const t=i/10,r=mesh(new THREE.TorusGeometry(.058*(1-t),.01,6,16),horn_,0,2.82+t*.6,1.42+t*.3,g);r.rotation.x=1.9}}
  else{const h_=pbr(0x7a5a3a,{roughness:.6});for(const s of[-1,1]){const a=[s*.1,2.82,1.22],b=[s*.36,3.18,1.05],c=[s*.55,3.55,1.15];bone(a,b,.05,.036,h_,g);bone(b,c,.036,.014,h_,g);bone(b,[s*.42,3.42,1.42],.028,.01,h_,g);bone(c,[s*.4,3.8,1.2],.018,.008,h_,g)}
    mesh(ball(.09),glow(0xff2a20,2),0,2.22,1.9,g);mesh(new THREE.TorusGeometry(.33,.035,8,30),pbr(0xb01820),0,1.75,.72,g).rotation.x=1.0;mesh(ball(.08),pbr(0xffd040,{metalness:.35,roughness:.2}),0,1.45,.96,g)}
  g.userData={legs,tail};return g};

/* fée : petite silhouette lumineuse aux ailes de libellule. Phénix : oiseau à plumes. */
function wingTex(feather,c1,c2){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  if(feather){for(let row=2;row>=0;row--)for(let i=0;i<9;i++){const x=20+i*25,len=150-row*42-Math.abs(i-5)*5;const gr=g.createLinearGradient(0,40,0,40+len);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.save();g.translate(x,50+row*4);g.rotate(-.25-i*.05);g.beginPath();g.ellipse(0,len/2,13,len/2,0,0,7);g.fill();g.strokeStyle='#fff5';g.beginPath();g.moveTo(0,0);g.lineTo(0,len-8);g.stroke();g.restore()}}
  else{const gr=g.createRadialGradient(20,128,10,128,128,170);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.beginPath();g.ellipse(128,80,122,60,-.3,0,7);g.fill();g.beginPath();g.ellipse(96,178,90,44,.45,0,7);g.fill();
    g.strokeStyle='#ffffffcc';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(4,128);g.quadraticCurveTo(90,40+i*22,230-Math.abs(i-4)*14,20+i*27);g.stroke()}}
  return new THREE.CanvasTexture(c)}
flyer=function(main,wingCol,isBird){const g=new THREE.Group(),ws=[];
  const wm=new THREE.MeshBasicMaterial({map:isBird?wingTex(true,'#ffe060','#e02808'):wingTex(false,'#e8ffff','#70b8ff88'),transparent:true,depthWrite:false,side:THREE.DoubleSide,alphaTest:.02});
  if(isBird){const m=furry(0xe84010,.6);m.emissive.set(0xa02000);m.emissiveIntensity=.55;
    loft([[-.42,0,.01,.01,0xff8a10],[-.26,0,.14,.14,0xe83808,0xffb020],[.02,0,.19,.2,0xd82808,0xffc030],[.24,.06,.13,.14,0xe84010,0xffb020],[.34,.14,.01,.01,0xe84010]],g,m);
    bone([0,.05,.2],[0,.34,.34],.09,.075,m,g);mesh(ball(.11),m,0,.38,.36,g);mesh(new THREE.ConeGeometry(.05,.2,10),pbr(0xffd040,{metalness:.25,roughness:.25}),0,.36,.54,g).rotation.x=1.75;
    for(const s of[-1,1])eye(s*.072,.41,.42,.028,0xffc010,g);
    for(let i=0;i<5;i++){const a=(i-2)*.22;bone([0,.46,.32],[a*.3,.68-Math.abs(a)*.15,.14-i*.01],.018,.004,glow(0xffc030,1.6),g);
      const pts=[[a*.1,-.02,-.36],[a*.45,-.14,-.72],[a*.75,-.1-Math.abs(a)*.2,-1.15]];const c=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));mesh(new THREE.TubeGeometry(c,16,.028,6),glow(i%2?0xffb020:0xff4010,1.3),0,0,0,g);mesh(ball(.06),glow(0xffe060,2),...pts[2],g).scale.set(.7,.4,1.8)}}
  else{const sk=pbr(0xffe0d0,{roughness:.55,emissive:0x403830}),dressM=pbr(0x50c8e8,{roughness:.4,emissive:0x1878a0,emissiveIntensity:.6,side:THREE.DoubleSide}),hairF=pbr(0xfff0a8,{roughness:.35,emissive:0x806820});
    mesh(new THREE.LatheGeometry([[.001,.14],[.055,.12],[.035,.04],[.07,-.06],[.13,-.17]].map(v=>new THREE.Vector2(...v)),20),dressM,0,0,0,g);
    for(const s of[-1,1]){bone([s*.03,-.12,0],[s*.045,-.36,-.04],.024,.012,sk,g);bone([s*.055,.1,0],[s*.14,-.04,.04],.016,.01,sk,g)}
    mesh(ball(.085),sk,0,.23,0,g);mesh(new THREE.SphereGeometry(.095,20,14,0,6.29,0,1.7),hairF,0,.24,-.012,g).rotation.x=-.45;bone([0,.25,-.06],[0,.05,-.15],.055,.012,hairF,g);
    for(const s of[-1,1]){mesh(ball(.014),pbr(0x203860,{roughness:.05}),s*.03,.235,.078,g)}
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0x80e8ff,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}));halo.scale.setScalar(1.1);g.add(halo)}
  for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*(isBird?.13:.03),.06,-.04);w.scale.x=s;g.add(w);const W=isBird?1.25:.62;const q=mesh(new THREE.PlaneGeometry(W,W).translate(W/2,0,0),wm,0,0,0,w);q.castShadow=false;if(isBird)q.rotation.x=-1.25;ws.push([w,s])}
  g.userData={ws};return g};

/* ---------- villageois ---------- */
function lathe_(pts,m,y,p,sz=1){const o=mesh(new THREE.LatheGeometry(pts.map(v=>new THREE.Vector2(...v)),32),m,0,y,0,p);o.scale.z=sz;return o}
function fabric(c){const m=pbr(c,{roughness:.92,side:THREE.DoubleSide});relief(m,TX.cloth,4,.9);return m}
person=function(o){const g=new THREE.Group(),u={},fem=!!o.dress,sc=skinC[o.skin],skin_=pbr(sc,{roughness:.55,emissive:sc,emissiveIntensity:.1}),shirt=fabric(o.top),pants=fabric(o.pants),
  hairP=pbr(hairC[o.hair],{roughness:.4});relief(hairP,TX.fur,1,1);const leather=pbr(0x3a2416,{roughness:.45}),metal=pbr(0xd8b060,{metalness:.35,roughness:.28});
  for(const[name,s]of[['legL',-1],['legR',1]]){const j=new THREE.Group();j.position.set(s*.13,1.08,0);g.add(j);u[name]=j;
    bone([0,0,0],[0,-.5,.01],.125,.082,pants,j);bone([0,-.5,.01],[0,-.95,0],.08,.062,pants,j);bone([0,-.72,0],[0,-.98,0],.085,.074,leather,j);mesh(ball(.09),leather,0,-1.01,.07,j).scale.set(.95,.68,1.6)}
  lathe_(fem?[[.001,1],[.2,1.04],[.16,1.3],[.185,1.5],[.23,1.66],[.22,1.8],[.09,1.9],[.001,1.91]]:[[.001,.98],[.21,1.02],[.19,1.28],[.24,1.55],[.29,1.74],[.24,1.85],[.09,1.92],[.001,1.93]],shirt,0,g,.68);
  if(fem){const sk=new THREE.CylinderGeometry(.18,.46,.82,48,6,true),a=sk.attributes.position;for(let i=0;i<a.count;i++){const t=.5-a.getY(i)/.82,q=Math.atan2(a.getZ(i),a.getX(i)),f=1+Math.sin(q*13)*.085*t;a.setXYZ(i,a.getX(i)*f,a.getY(i),a.getZ(i)*f*.88)}sk.computeVertexNormals();mesh(sk,fabric(o.pants),0,.82,0,g);
    lathe_([[.19,.62],[.205,1.05],[.175,1.22]],fabric(0xf2ead8),0,g,.72).scale.x=.72}
  mesh(new THREE.TorusGeometry(fem?.175:.2,.028,10,36),leather,0,1.19,0,g).rotation.x=1.5708;mesh(box(.09,.07,.03),metal,0,1.19,fem?.135:.15,g);
  for(let i=0;i<4;i++)mesh(ball(.018),metal,0,1.32+i*.13,fem?.14+i*.008:.155+i*.01,g);
  mesh(new THREE.TorusGeometry(.085,.024,8,24),fabric(0xf2ead8),0,1.9,0,g).rotation.x=1.45;
  for(const[name,s]of[['armL',-1],['armR',1]]){const j=new THREE.Group(),w=fem?.27:.33;j.position.set(s*w,1.76,0);g.add(j);u[name]=j;j.rotation.z=s*.09;
    mesh(ball(.1),shirt,0,0,0,j).scale.set(1,.9,.85);bone([0,0,0],[s*.02,-.34,0],.088,.062,shirt,j);bone([s*.02,-.34,0],[s*.03,-.63,.03],.058,.038,skin_,j);
    mesh(cyl(.062,.066,.07,14),shirt,s*.02,-.36,0,j);mesh(ball(.052),skin_,s*.03,-.69,.035,j).scale.set(.7,1.15,.95);
    for(let f=0;f<4;f++)bone([s*.03,-.73,-.005+f*.027],[s*.028,-.79,.0+f*.03],.0125,.009,skin_,j);bone([s*.012,-.68,.075],[s*0,-.73,.105],.016,.01,skin_,j)}
  bone([0,1.86,0],[0,2.03,0],.075,.07,skin_,g);
  const h=new THREE.Group();h.position.y=2.17;g.add(h);u.head=h;
  const hg_=new THREE.SphereGeometry(.2,48,36),a=hg_.attributes.position;
  for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);const t=y/.2;if(t<0){x*=1-(fem?.34:.22)*t*t;z*=z>0?1-.12*t*t:1-.38*t*t;y*=fem?1.08:1.12}if(z>0){z*=.94;for(const s of[-1,1])z-=.022*Math.exp(-((x-s*.072)**2+(y-.015)**2)/.0016)}a.setXYZ(i,x,y,z)}
  hg_.computeVertexNormals();mesh(hg_,skin_,0,0,0,h);
  const iris=[0x3a6a9a,0x4a7a40,0x6a4020][(o.hair+o.skin)%3];
  for(const s of[-1,1]){eye(s*.072,.018,.155,.028,iris,h);
    bone([s*.035,.072,.19],[s*.11,.078,.172],.0085,.005,hairP,h);mesh(new THREE.TorusGeometry(.03,.006,6,14,2.6),hairP,s*.072,.025,.182,h).rotation.z=.27;
    mesh(ball(.042),skin_,s*.198,-.005,-.005,h).scale.set(.45,1.1,.8)}
  bone([0,.04,.185],[0,-.038,.222],.012,.022,skin_,h);for(const s of[-1,1])mesh(ball(.014),skin_,s*.022,-.04,.205,h);
  const mouth=mesh(ball(.03),pbr(fem?0xb04858:0x9a5a50,{roughness:.35}),0,-.092,fem?.168:.176,h);mouth.scale.set(1.35,.32,.45);u.mouth=new THREE.Group();u.mouth.position.copy(mouth.position);h.add(u.mouth);h.remove(mouth);mouth.position.set(0,0,0);u.mouth.add(mouth);
  const cap_=mesh(new THREE.SphereGeometry(.216,40,26,0,6.29,0,1.3),hairP,0,.018,-.012,h);cap_.rotation.x=-.42;mesh(new THREE.SphereGeometry(.21,32,24,Math.PI,Math.PI,0,2.2),hairP,0,0,-.012,h);
  const lock_=(pts,r)=>{const c=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v)));mesh(new THREE.TubeGeometry(c,16,r,8),hairP,0,0,0,h);mesh(ball(r),hairP,...pts[pts.length-1],h)};
  if(fem){for(let i=0;i<17;i++){const q=1.7+i/16*2.9,x=Math.sin(q),z=Math.cos(q);lock_([[x*.17,.12,z*.17],[x*.235,-.08,z*.225],[x*.22,-.33-(i%3)*.04,z*.21]],.04)}for(const s of[-1,1])lock_([[s*.02,.21,.13],[s*.15,.13,.16],[s*.2,-.05,.09]],.028)}
  else for(let i=0;i<7;i++)lock_([[(i-3)*.04,.19,.1],[(i-3)*.052+.02,.145,.185]],.022);
  if(o.beard){for(let i=0;i<60;i++){const q=(hash(i,141)-.5)*2.6,y=-.11-hash(i,142)*.11,r=.17-(-y-.11)*.45;mesh(ball(.03+hash(i,143)*.015),hairP,Math.sin(q)*r,y,Math.cos(q)*r*.95,h)}lock_([[-.06,-.07,.18],[0,-.06,.2],[.06,-.07,.18]],.014)}
  const hat=new THREE.Group();h.add(hat);const red=fabric(0xc01828),white=pbr(0xf8f4ee,{roughness:.95});
  lathe_([[.19,0],[.15,.12],[.09,.22],[.04,.28],[.001,.3]],red,.14,hat).rotation.z=.28;mesh(new THREE.TorusGeometry(.19,.045,10,32),white,0,.14,-.015,hat).rotation.x=1.42;mesh(ball(.055),white,-.09,.43,-.02,hat);u.hat=hat;
  g.userData=u;return g};

/* ---------- remplacer les personnages déjà en place ---------- */
for(const f of folk){const old=f.g,n=person(VILLAGERS[f.i][3]);n.position.copy(old.position);n.rotation.copy(old.rotation);n.userData.hat.visible=noelOn;scene.remove(old);scene.add(n);f.g=n}
for(const a of animals){const n=critter(BEASTS[a.kind]);n.position.copy(a.g.position);scene.remove(a.g);scene.add(n);a.g=n}
if(petKind)setPet(petKind);

/* ---------- maisons : toit à deux pans, poutres, volets, soubassement ---------- */
houses.forEach((q,i)=>{const g=q.roof.parent,W=q.W,D=q.D,h=4,rise=2.7,over=.7;
  for(const c of[...q.roof.children])q.roof.remove(c);
  const rm=roofs[i%3],run=D/2+over,len=Math.hypot(run,rise*run/(D/2)),ang=Math.atan2(rise,D/2);
  for(const s of[-1,1]){const slab=mesh(box(W+1.1,.2,len),rm,0,h+rise-Math.sin(ang)*len/2+.08,s*Math.cos(ang)*len/2,q.roof);slab.rotation.x=s*ang;
    const uv=slab.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*4,uv.getY(k)*3);
    for(const x of[-W/2-.55,W/2+.55]){const rake=mesh(box(.18,.3,len),wood,x,slab.position.y,slab.position.z,q.roof);rake.rotation.x=s*ang}}
  mesh(cyl(.16,.16,W+1.2,10),wood,0,h+rise+.12,0,q.roof).rotation.z=1.5708;
  const sh=new THREE.Shape();sh.moveTo(-D/2,0);sh.lineTo(D/2,0);sh.lineTo(0,rise);sh.closePath();
  for(const s of[-1,1]){const gable=mesh(new THREE.ExtrudeGeometry(sh,{depth:.28,bevelEnabled:false}),plaster,s*W/2-.14,h,0,q.roof);gable.rotation.y=1.5708;
    mesh(box(.12,rise,.18),wood,s*(W/2+.17),h+rise/2,0,q.roof);for(const t of[-1,1]){const br=mesh(box(.12,.16,2.6),wood,s*(W/2+.17),h+.75,t*1.3,q.roof);br.rotation.x=t*.62}
    mesh(cyl(.45,.45,.1,24),winM,s*(W/2+.17),h+1.45,0,q.roof).rotation.z=1.5708;mesh(new THREE.TorusGeometry(.48,.07,8,24),wood,s*(W/2+.23),h+1.45,0,q.roof).rotation.y=1.5708}
  for(let k=0;k<6;k++){mesh(box(.9,.42,.9),stoneW,2.5,h+.6+k*.43,-1.8,q.roof)}mesh(box(1.12,.18,1.12),stoneW,2.5,h+3.25,-1.8,q.roof);for(const x of[2.3,2.7])mesh(cyl(.13,.16,.35,12),pbr(0xa04a30),x,h+3.5,-1.8,q.roof);
  /* soubassement, colombages, volets, fenêtres à croisillons, seuil, lanterne */
  const deco=(w,hh,d,m,x,y,z)=>mesh(box(w,hh,d),m,x,y,z,g);
  deco(W+.35,.55,.2,stoneW,0,.25,-D/2-.16);for(const s of[-1,1]){deco(.2,.55,D+.35,stoneW,s*(W/2+.16),.25,0);deco(3.55,.55,.2,stoneW,s*2.78,.25,D/2+.16);
    deco(.26,h,.26,wood,s*(W/2+.08),h/2,-D/2-.08);deco(.14,.22,D+.2,wood,s*(W/2+.16),h-.12,0);deco(.14,.14,D+.2,wood,s*(W/2+.16),1.35,0);
    for(const z of[-2.4,2.4])deco(.12,h,.18,wood,s*(W/2+.17),h/2,z);for(const z of[-3.15,3.15]){const br=deco(.1,.15,2.4,wood,s*(W/2+.18),2.6,z);br.rotation.x=(z>0?1:-1)*.95}
    deco(3.5,.2,.1,wood,s*2.78,3.15,D/2+.2);deco(3.5,.16,.1,wood,s*2.78,1.15,D/2+.2);
    for(const t of[-1,1]){const x=s*3+t*1.02;deco(.6,1.3,.1,clothM[(i+1)%4],x,2.2,D/2+.3);for(let k=0;k<5;k++)deco(.52,.05,.04,wood,x,1.7+k*.25,D/2+.37)}
    deco(1.42,.1,.46,wood,s*3,2.85,D/2+.08);deco(1.42,.1,.46,wood,s*3,1.6,D/2+.08);deco(1.3,.06,.44,wood,s*3,2.22,D/2+.06);
    deco(1.55,.26,.34,wood,s*3,1.36,D/2+.4);for(let k=0;k<14;k++){mesh(ball(.09),clothM[(i+k)%4],s*3+(k-6.5)*.1,1.56+hash(k,i)*.12,D/2+.4+hash(i,k)*.14,g);mesh(ball(.08),mat(0x3a7a30),s*3+(k-6.5)*.1,1.47,D/2+.46,g)}
    deco(.1,1.7,D*.2,wood,s*(W/2+.2),2.2,0).scale.z=.08}
  deco(2.7,.18,1.3,stoneW,0,.06,D/2+.75);deco(3.4,.12,1.9,stoneW,0,.02,D/2+1);
  deco(.08,.08,.5,dark,1.45,3.05,D/2+.42);mesh(box(.26,.36,.26),winM,1.45,2.8,D/2+.62,g);mesh(new THREE.ConeGeometry(.24,.2,4),dark,1.45,3.08,D/2+.62,g).rotation.y=.785;
  for(let k=-1;k<=1;k++)mesh(box(W-.4,.2,.24),wood,0,h-.18,k*2.4,q.roof);
  for(let k=0;k<22;k++){const a=hash(k,i+151),x=(a-.5)*(W+1),z=k%2?D/2+.55:-D/2-.6;if(Math.abs(x)<1.8&&z>0)continue;const s_=.18+hash(k,152)*.3;const bush=mesh(rockG,mat(k%3?0x3f6e2a:0x55863a,{roughness:1}),x,s_*.5,z,g);bush.scale.set(s_,s_*.85,s_)}});
/* puits, bancs, clôtures et tonneaux dans le village */
{const at=(x,z)=>{const g=new THREE.Group();g.position.set(x,H(x,z),z);scene.add(g);return g},iron=pbr(0x2a2a30,{metalness:.3,roughness:.4});
  const w=at(-9,52);lathe_([[1,0],[1.08,.1],[1.05,1],[.85,1.05],[.82,.1]],stoneW,0,w);mesh(cyl(.82,.82,.05,24),pbr(0x1a4a60,{roughness:.05,metalness:.3}),0,.55,0,w);
  for(const s of[-1,1])mesh(box(.16,2.6,.16),wood,s*.95,1.6,0,w);mesh(cyl(.08,.08,2,10),wood,0,2.45,0,w).rotation.z=1.5708;mesh(new THREE.ConeGeometry(1.5,.8,4),roofs[0],0,3.25,0,w).rotation.y=.785;mesh(cyl(.2,.16,.34,14),wood,.2,1.5,0,w);mesh(cyl(.012,.012,.8,6),iron,.2,2.05,0,w);colliders.push([-9,52,1.25]);
  for(const[x,z,r]of[[8,49,-1.2],[-8,70,1.3],[9,60,-1.6]]){const b=at(x,z);b.rotation.y=r;for(let k=0;k<3;k++){mesh(box(2,.08,.18),wood,0,.55,-.2+k*.2,b);if(k)mesh(box(2,.18,.07),wood,0,.6+k*.26,-.34-k*.03,b)}for(const s of[-.85,.85]){mesh(box(.1,.55,.6),iron,s,.28,0,b)}}
  for(const[x,z]of[[-14,45],[-13.2,45.7],[16,68],[17,68.4],[-16,66]]){const b=at(x,z);lathe_([[.001,0],[.36,0],[.46,.5],[.36,1],[.001,1]],wood,0,b);for(const y of[.14,.5,.86])mesh(new THREE.TorusGeometry(y===.5?.465:.4,.025,8,28),iron,0,y,0,b).rotation.x=1.5708;colliders.push([x,z,.55])}
  for(let k=0;k<22;k++){const x=-46+k*.9,z=30+Math.sin(k)*.1;const p=at(x,z);mesh(box(.14,1,.14),wood,0,.5,0,p);for(const y of[.4,.75])mesh(box(.95,.09,.07),wood,.45,y,0,p)}}
/* sapin de Noël aux branches fournies */
if(noelOn){const y=H(0,34);for(const o of scene.children)if(o.isMesh&&o.geometry.type==='ConeGeometry'&&o.position.x===0&&o.position.z===34)o.visible=false;
  const m=mat(0x2f7a3c,{map:needles,alphaTest:.4,side:THREE.DoubleSide,roughness:.9,emissive:0x0c2a12});
  mesh(cards(420,i=>{const t=i/420,a=i*2.4,r=(1-t)*3.5*(.65+hash(i,161)*.4)+.15;return{p:new THREE.Vector3(Math.cos(a)*r,1.5+t*7.2,Math.sin(a)*r),size:2-t*1.3,c:new THREE.Vector3(0,1+t*7,0)}}),m,0,y,34);
  mesh(new THREE.ConeGeometry(2.3,6.6,20),mat(0x1a4a26,{roughness:1}),0,y+4.9,34)}
gx=1e9;
