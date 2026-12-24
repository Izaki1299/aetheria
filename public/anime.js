/* personnages style anime (adultes) et maisons où l'on peut entrer */
{const T=THREE,R2=Math.random;
const faceTex=(iris,mode)=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),o=(x,y,a,b,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},line=(w,col,...p)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()};
for(const s of[-1,1]){const x=256+s*98;
if(mode==='blink')line(12,'#2a1420',x-44,262,x,292,x+44,262);else{o(x,262,43,39,'#fff');const gr=g.createLinearGradient(0,230,0,300);gr.addColorStop(0,'#160a18');gr.addColorStop(1,iris);o(x,266,28,35,gr);o(x,264,11,16,'#0c0610');o(x-10,248,10,12,'#fff');o(x+10,284,5,6,'#fff');
line(13,'#22101c',x-46,246,x,204,x+48,238);line(7,'#22101c',x+s*42,234,x+s*52,230,x+s*60,216);line(4,'#8a5a50',x-30,298,x,308,x+30,298)}
line(6,'#4a2a22',x-42,170,x,146,x+44,164);o(x+s*16,338,30,13,'#ff7a8a38')}
line(5,'#c07a68',258,322,266,334,252,338);if(mode==='open'){o(256,400,20,15,'#7a2238');o(256,408,11,6,'#f08890')}else{line(7,'#a83c50',226,394,256,410,286,394);line(9,'#e07082',240,408,256,416,272,408)}
const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const chin=g=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const t=a.getY(i)/.19;if(t<0){a.setX(i,a.getX(i)*(1-.38*t*t));a.setY(i,a.getY(i)*1.1);if(a.getZ(i)<0)a.setZ(i,a.getZ(i)*(1-.3*t*t))}}g.computeVertexNormals();return g};
const headG=chin(new T.SphereGeometry(.19,40,30)),faceG=new T.PlaneGeometry(.34,.34),cache={};
let n_=0;const anime=(o,iris)=>{const g=new T.Group(),u={},f=!!o.dress,sc=skinC[o.skin]??skinC[0],skin=toon(sc,{},.13,.7),top=toon(o.top),low=toon(o.pants,{side:T.DoubleSide}),hc=o.hairC??hairC[o.hair],hair=toon(hc,{},.25,.48),gold=toon(0xffd27a),boot=toon(0x3a2018);
for(const[nm,s]of[['legL',-1],['legR',1]]){const j=new T.Group();j.position.set(s*.105,1.2,0);g.add(j);u[nm]=j;lathe(f?[[.001,-1.17],[.04,-1.12],[.045,-.98],[.078,-.78],[.056,-.6],[.07,-.45],[.105,-.14],[.1,.03],[.001,.06]]:[[.001,-1.17],[.058,-1.12],[.064,-.98],[.09,-.76],[.075,-.58],[.09,-.42],[.118,-.14],[.11,.03],[.001,.06]],f?skin:low,0,j);const bt=lathe([[.001,-1.18],[.052,-1.14],[.052,-1],[.09,-.76],[.068,-.62],[.001,-.61]],boot,0,j);if(!f)bt.scale.set(1.25,1,1.25);mesh(ball(.065),boot,0,-1.15,.05,j).scale.set(1,.7,1.7)}
lathe_(f?[[.001,1.13],[.2,1.2],[.14,1.4],[.115,1.5],[.14,1.6],[.165,1.74],[.15,1.84],[.06,1.9],[.001,1.91]]:[[.001,1.13],[.17,1.18],[.15,1.4],[.2,1.62],[.26,1.77],[.21,1.88],[.07,1.93],[.001,1.94]],top,0,g,.72);
if(f){for(const s of[-1,1])mesh(ball(.088),top,s*.072,1.66,.072,g).scale.set(1,.95,.95);const sk=new T.CylinderGeometry(.155,.46,.86,48,5,true),a=sk.attributes.position;for(let i=0;i<a.count;i++){const t=.5-a.getY(i)/.86,q=Math.atan2(a.getZ(i),a.getX(i)),k=1+Math.sin(q*14)*.09*t;a.setXYZ(i,a.getX(i)*k,a.getY(i),a.getZ(i)*k*.85)}sk.computeVertexNormals();mesh(sk,low,0,.93,0,g);mesh(new T.TorusGeometry(.45,.018,8,48),gold,0,.5,0,g).rotation.x=1.57}
mesh(new T.TorusGeometry(f?.135:.17,.028,8,32),gold,0,1.37,0,g).rotation.x=1.57;mesh(new T.OctahedronGeometry(.032),pbr(0x50d0ff,{emissive:0x2080c0}),0,1.8,f?.135:.19,g);
for(const[nm,s]of[['armL',-1],['armR',1]]){const j=new T.Group();j.position.set(s*(f?.2:.29),1.79,0);g.add(j);u[nm]=j;const w=f?1:1.35;j.rotation.z=s*.14;lathe([[.001,-.36],[.036,-.33],[.044,-.2],[.07,-.06],[.06,.04],[.001,.07]],top,0,j).scale.set(w,1,w);lathe([[.001,-.66],[.026,-.62],[.045,-.46],[.034,-.33],[.001,-.31]],skin,0,j).scale.set(w,1,w);mesh(ball(.042),skin,0,-.69,0,j).scale.set(.7,1.3,.9)}
bone([0,1.86,0],[0,2.04,0],f?.052:.075,f?.05:.07,skin,g);const h=new T.Group();h.position.y=2.17;g.add(h);u.head=h;mesh(headG,skin,0,0,0,h);
const col=iris||['#7a4fe0','#2a8ae0','#18a878','#d0507a','#c88a20'][n_++%5],F=cache[col]||(cache[col]={base:faceTex(col),open:faceTex(col,'open'),blink:faceTex(col,'blink')});
u.faceMat=new T.MeshBasicMaterial({map:F.base,transparent:true,depthWrite:false,toneMapped:false,color:0xffffff,side:T.DoubleSide});u.faces=F;mesh(faceG,u.faceMat,0,0,.184,h).castShadow=false;
const cap=mesh(new T.SphereGeometry(.208,40,24,0,6.29,0,1.32),hair,0,.02,-.014,h);cap.rotation.x=-.45;mesh(new T.SphereGeometry(.202,32,20,Math.PI,Math.PI,0,2.2),hair,0,0,-.014,h);
for(let i=0;i<7;i++){const x=(i-3)*.047;bone([x*.6,.2,.09],[x,.13,.188],.034,.02,hair,h);bone([x,.13,.188],[x*1.12+.02,.06-Math.abs(i-3)*.008,.19],.02,.003,hair,h)}
if(f)for(let i=0;i<19;i++){const q=1.75+i/18*2.8,x=Math.sin(q),z=Math.cos(q),w=(i%3)*.07,a=[x*.17,.12,z*.17],b=[x*.25,-.22,z*.23],c=[x*.2,-.6-w,z*.24-.03];bone(a,b,.05,.042,hair,h);bone(b,c,.042,.004,hair,h)}
if(f)for(const s of[-1,1]){bone([s*.16,.1,.1],[s*.19,-.14,.1],.03,.022,hair,h);bone([s*.19,-.14,.1],[s*.15,-.38,.13],.022,.002,hair,h)}
else for(let i=0;i<16;i++){const q=i*2.4,r=.13+(i%3)*.025;bone([Math.sin(q)*.1,.14,Math.cos(q)*.1-.03],[Math.sin(q)*r*1.6,.17+(i%4)*.035,Math.cos(q)*r*1.3-.07],.06,.003,hair,h)}
/* coiffures différenciées : queue-de-cheval, doubles mèches ou chignon */
if(f&&o.hairStyle===1){const pony=new T.Group();pony.position.set(.13,.02,-.1);pony.rotation.z=-.22;h.add(pony);for(let i=0;i<9;i++){const x=(i-4)*.018;bone([x,.02,0],[x*1.4,-.23,-.12],.035,.025,hair,pony);bone([x*1.4,-.23,-.12],[x*1.7,-.52-(i%3)*.04,-.2],.025,.002,hair,pony)}mesh(new T.TorusGeometry(.045,.012,6,16),toon(o.ribbon||0xffc1d5),.13,.02,-.1,h)}
if(f&&o.hairStyle===2){for(const side of[-1,1]){const bun=mesh(new T.SphereGeometry(.085,18,14),hair,side*.17,.12,-.045,h);bun.scale.set(1,.8,.9);mesh(new T.TorusGeometry(.07,.012,6,18),gold,side*.17,.12,-.045,h)}}
if(o.beard)for(let i=-3;i<=3;i++)mesh(ball(.028),hair,i*.028,-.17+i*i*.006,.14-i*i*.006,h);
/* Visage : les yeux sont dessinés une seule fois dans la texture faciale.
   Ne pas superposer de globes 3D : cela créait le défaut de regard/double-yeux. */
/* col, galons, ceinture et finitions du costume */
mesh(new T.TorusGeometry(.105,.018,8,32),gold,0,1.865,.015,g).rotation.x=1.48;
mesh(new T.TorusGeometry(.145,.012,8,32),gold,0,1.34,.005,g).rotation.x=1.52;
mesh(new T.OctahedronGeometry(.045),gold,0,1.28,.17,g).rotation.z=.2;
for(const side of[-1,1]){
  mesh(new T.TorusGeometry(.047,.009,6,20),gold,side*.205,1.79,0,g).rotation.y=Math.PI/2;
  mesh(new T.SphereGeometry(.025,12,8),gold,side*.205,1.79,.018,g);
  mesh(new T.TorusGeometry(.052,.012,6,20),gold,side*.105,.78,0,g).rotation.x=1.55;
  /* petits ornements de cheveux */
  mesh(new T.SphereGeometry(.025,12,8),gold,side*.155,.11,.14,h);
}
/* mèches latérales modelées individuellement pour une silhouette anime plus lisible */
for(const side of[-1,1]){
  const lock=mesh(new T.SphereGeometry(.075,16,12),hair,side*.145,-.055,.075,h);lock.scale.set(.58,2.1,.72);lock.rotation.z=side*.16;
  const tip=mesh(new T.ConeGeometry(.045,.19,12),hair,side*.155,-.27,.09,h);tip.rotation.z=side*.12;
}
/* accessoires de métier : silhouettes immédiatement reconnaissables */
const role=o.role;
if(role==='fleuriste'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;mesh(new T.SphereGeometry(.035,10,8),toon(i%2?0xff8fb1:0xffd66b),Math.cos(a)*.045,1.88+Math.sin(a)*.045,.16,h)}mesh(new T.SphereGeometry(.025,10,8),toon(0xffe9a6),0,1.88,.18,h)}
if(role==='boulanger'){const apron=mesh(new T.BoxGeometry(.27,.42,.025),toon(0xf4dfbd),0,1.45,.19,g);apron.rotation.x=-.08;mesh(new T.TorusGeometry(.11,.018,6,18),toon(0x9b6a3b),0,1.72,.13,g)}
if(role==='forgeron'){mesh(new T.TorusGeometry(.16,.035,8,24),toon(0x4b3430),0,1.99,0,h);mesh(new T.BoxGeometry(.18,.12,.08),toon(0x4b3430),0,1.91,.13,h)}
if(role==='guérisseuse'){mesh(new T.TorusGeometry(.14,.012,6,24),toon(0x9fe0c0),0,1.84,.12,h);mesh(new T.SphereGeometry(.045,12,8),toon(0x72cfa3),0,1.73,.18,h)}
if(role==='pêcheur'){const cap=mesh(new T.ConeGeometry(.19,.12,20),toon(0x4c83a8),0,.19,-.015,h);cap.rotation.x=.12;mesh(new T.CylinderGeometry(.2,.2,.025,24),toon(0x315b78),0,.13,0,h)}
if(role==='conteuse'||role==='grand-mère'){mesh(new T.TorusGeometry(.105,.014,6,24),toon(0xc9a7df),0,1.88,.12,h);mesh(new T.SphereGeometry(.025,10,8),toon(0xf5d58b),-.12,.13,.12,h)}
if(role==='fermier'){mesh(new T.CylinderGeometry(.22,.2,.055,24),toon(0x9b7442),0,.16,0,h);mesh(new T.ConeGeometry(.15,.16,24),toon(0xb68b50),0,.26,0,h)}
if(role==='cartographe'){mesh(new T.TorusGeometry(.105,.018,6,24),toon(0xd6ad64),0,1.85,.13,h);mesh(new T.BoxGeometry(.19,.24,.035),toon(0x6d563e),.23,1.42,.12,g)}
if(role==='musicien'){mesh(new T.TorusGeometry(.14,.018,6,24),toon(0xd7b56d),0,1.84,.12,h);mesh(new T.SphereGeometry(.035,12,8),toon(0xd7b56d),.14,1.81,.12,h)}
const ink=[];g.traverse(q=>{if(q.isMesh&&q.material!==u.faceMat&&q.material.side!==T.DoubleSide)ink.push(q)});for(const q of ink)q.add(new T.Mesh(q.geometry,inkM));
u.mouth=new T.Group();h.add(u.mouth);u.hat=new T.Group();h.add(u.hat);
/* bonnet d'hiver festif : rouge, bordure ivoire et pompon ; masqué hors événement */
const santa= new T.Group();santa.position.y=.17;u.hat.add(santa);
mesh(new T.ConeGeometry(.105,.24,18),toon(0xc92f48),0,.105,-.005,santa).rotation.z=.18;
mesh(new T.TorusGeometry(.105,.022,8,24),toon(0xfff1dc),0,.018,0,santa).rotation.x=1.55;
mesh(new T.SphereGeometry(.035,12,10),toon(0xfff5e8),.025,.23,0,santa);
u.hat.userData.santa=santa;g.userData=u;return g};
person=o=>anime(o);
for(const f of folk){const n=anime(VILLAGERS[f.i][3]);n.position.copy(f.g.position);n.rotation.copy(f.g.rotation);n.userData.hat.visible=!!noelOn;scene.remove(f.g);scene.add(n);f.g=n}
/* les héroïnes de l'histoire utilisent elles aussi les personnages anime 3D */
if(typeof CAST!=='undefined')for(const [key,c] of Object.entries(CAST))if(key!=='hero'&&c.look){
  const old=c.g,idx=Object.keys(CAST).indexOf(key),palette=[0x8a5ac8,0x4f8fd0,0x42a88a,0x9b477e,0xc58a42];
  const n=anime({skin:[0,1,2,0,1][idx%5],hair:[1,3,0,4,2][idx%5],hairC:[0x30213f,0x7b3828,0x263e59,0x382b22,0x9a542d][idx%5],top:palette[idx%5],pants:0x302b49,dress:true});
  n.position.copy(old.position);n.rotation.copy(old.rotation);n.userData.hat.visible=!!noelOn;scene.remove(old);scene.add(n);
  c.g=n;c.faces=n.userData.faces;c.mat=n.userData.faceMat;c.head=n.userData.head;c.armL=n.userData.armL;c.armR=n.userData.armR;c.legL=n.userData.legL;c.legR=n.userData.legR;
}
/* maisons */
const tx=(r,fn)=>{const c=document.createElement('canvas');c.width=c.height=256;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=8;return t};
const speck=(g,base)=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<1400;i++){g.fillStyle=`rgba(90,70,50,${R2()*.18})`;g.fillRect(R2()*256,R2()*256,3,3)}};
const plasterT=tx(1,g=>{speck(g,'#f8f1e4');g.strokeStyle='#5a3820';g.lineWidth=16;g.strokeRect(0,0,256,256);g.lineWidth=9;g.beginPath();g.moveTo(0,256);g.lineTo(128,0);g.lineTo(256,256);g.moveTo(0,128);g.lineTo(256,128);g.stroke()});
const roofT=tx(3,g=>{speck(g,'#bbb');for(let y=0;y<256;y+=32)for(let x=(y/32%2)*16-32;x<256;x+=32){g.fillStyle=`hsl(30,8%,${68+R2()*30}%)`;g.strokeStyle='#444';g.lineWidth=4;g.beginPath();g.arc(x+16,y+14,17,0,Math.PI);g.lineTo(x-1,y);g.lineTo(x+33,y);g.closePath();g.fill();g.stroke()}});
const brickT=tx(2,g=>{speck(g,'#555');for(let y=0;y<256;y+=32)for(let x=(y/32%2)*32-64;x<256;x+=64){g.fillStyle=`hsl(35,9%,${60+R2()*25}%)`;g.fillRect(x+3,y+3,58,26)}});
const plankT=tx(2,g=>{for(let x=0;x<256;x+=32){g.fillStyle=`hsl(28,40%,${52+R2()*18}%)`;g.fillRect(x,0,30,256);g.fillStyle='#3a220f';g.fillRect(x+30,0,2,256)}});
const B=(w,h,d,x,y,z,rx=0,ry=0)=>new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).translate(x,y,z),S=(r,x,y,z)=>new T.SphereGeometry(r,8,6).translate(x,y,z);
const join=(list,m,p)=>{const P=[],N=[],U=[];for(let g of list){g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));return mesh(o,m,0,0,0,p)};
const protos=[[0xfff2e0,0xc0303a],[0xf0e6d0,0x2a6ab0],[0xfde0e8,0x7a3aa0],[0xe8f4e0,0x2f8a5a],[0xd8c8b0,0x6a4030],[0xffffff,0xd87a20]].map(([wc,rc])=>{const G=new T.Group(),roof=new T.Group();roof.name='toit';
const wall=mat(wc,{map:plasterT,roughness:.9,side:T.DoubleSide}),h=3.6,q=[-1,1];
join([B(9,h,.3,0,1.8,-4),B(.3,h,8,-4.5,1.8,0),B(.3,h,8,4.5,1.8,0),B(3.55,h,.3,-2.72,1.8,4),B(3.55,h,.3,2.72,1.8,4),B(1.9,.9,.3,0,3.15,4)],wall,G);
join([B(9.4,3,.4,0,-1.35,-4),B(.4,3,8,-4.5,-1.35,0),B(.4,3,8,4.5,-1.35,0),...q.map(s=>B(3.7,3,.4,s*2.8,-1.35,4)),B(2.4,.2,1.2,0,0,4.6),B(2.4,1.9,.6,1,.95,-3.55)],mat(0xb0a89c,{map:brickT}),G);
const wood=[B(9,.12,8,0,.04,0),B(9.4,.25,.45,0,h,4),B(9.4,.25,.45,0,h,-4),B(.1,2.6,1.8,-1.02,1.35,4.95),B(2.2,.5,3,-3,.35,-2.2),B(1.8,.12,1.1,2,1.05,.6),B(.5,.1,2.2,4.1,1.6,-1.2),B(2.6,.15,.8,1,1.95,-3.45)];
for(const x of q){for(const z of q)wood.push(B(.35,h,.35,x*4.5,1.8,z*4),B(.12,1,.12,2+x*.75,.55,.6+z*.4));wood.push(B(.7,.12,.7,2+x*1.35,.65,.6),B(.1,.9,.7,2+x*1.68,1.1,.6),B(1.8,.15,.5,x*3,1.42,4.3),B(1.6,.3,.35,x*3,1.22,4.4));for(const e of q)wood.push(B(.5,1.3,.1,x*3+e*1,2.15,4.2))}
join(wood,mat(0x9a6a44,{map:plankT}),G);
join([B(2.1,.3,2,-3,.7,-1.7),B(3,.04,2.4,0,.13,.4)],mat(rc),G);join([B(1.5,.3,.6,-3,.75,-3.2)],mat(0xf4efe6),G);
join([...q.map(s=>B(1.4,1.25,.1,s*3,2.15,4.17)),...q.map(s=>B(.36,1.2,1.5,s*4.5,2.2,0)),B(1.1,.7,.1,1,.55,-3.22)],mat(0xffd9a0,{emissive:0xffa030,emissiveIntensity:.8}),G);
const fl=[],lv=[];for(const s of q)for(let i=-3;i<=3;i++){fl.push(S(.12,s*3+i*.22,1.52,4.45));lv.push(S(.17,s*3+i*.22,1.39,4.42))}join(fl,mat(rc===0xc0303a?0xffd040:0xff6fa8),G);join(lv,mat(0x3f8a3a),G);
const run=4.8,rise=2.9,len=Math.hypot(run,rise)+.2,a=Math.atan2(rise,run);
join([...q.map(s=>B(10.4,.22,len,0,h+rise/2,s*run/2,s*a)),B(10.5,.28,.4,0,h+rise+.12,0)],mat(rc,{map:roofT,roughness:.6}),roof);join([B(.9,2.6,.9,2.4,h+2,-1.6)],mat(0xb0a89c,{map:brickT}),roof);
for(const s of q){const P=[[-4,h],[4,h],[4,h+.48],[-4,h],[4,h+.48],[-4,h+.48],[-4,h+.48],[4,h+.48],[0,h+rise]],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(([z,y])=>[s*4.5,y,z]),3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap(([z,y])=>[z/8+.5,(y-h)/rise]),2));g.computeVertexNormals();mesh(g,wall,0,0,0,roof)}
G.add(roof);return G});
const walls=[[0,-4,4.5,.15],[-4.5,0,.15,4],[4.5,0,.15,4],[-2.72,4,1.78,.15],[2.72,4,1.78,.15]];
window.maison=(x,z,rot,s,parent=scene)=>{const y=H(x,z),c=Math.cos(rot),n=Math.sin(rot);if(y<SEA+.8||houses.some(q=>Math.hypot(q.x-x,q.z-z)<11))return;
for(const[a,b]of[[-4,-3.5],[4,-3.5],[-4,3.5],[4,3.5]])if(H(x+a*c+b*n,z-a*n+b*c)-y>.45)return;
const g=protos[s%6].clone();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);houses.push({x,z,y,rot,roof:g.getObjectByName('toit'),walls,flames:[],light:{},W:9,D:8})};
for(const q of houses)scene.remove(q.roof.parent);houses.length=0;
[[-22,38,1.57],[-27,58,1.57],[-18,79,2.5],[16,81,-2.5],[29,60,-1.57],[23,38,-1.57]].forEach((v,i)=>maison(...v,i));}
