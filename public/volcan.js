/* Aetheria : lave, fumée et éruptions du volcan */
(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const LAVA={time:U.time,boost:{value:0},fogC:{value:scene.fog.color},fogD:{value:scene.fog.density}};
const lavaGLSL=`uniform float time,boost,fogD,speed,swell;uniform vec3 fogC;varying vec2 fuv;varying float heat,edge,dist;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const lavaMat=(speed,swell)=>new THREE.ShaderMaterial({uniforms:Object.assign({speed:{value:speed},swell:{value:swell}},LAVA),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
vertexShader:lavaGLSL+`attribute vec3 flow;void main(){fuv=flow.xy;heat=flow.z;edge=uv.x;vec4 w=modelMatrix*vec4(position,1.);
  w.y+=swell*(1.-edge*edge)*((n2(w.xz*.16+time*.45)-.5)*1.6+(n2(w.xz*.6-time*.9)-.5)*.5);
  vec4 mv=viewMatrix*w;dist=-mv.z;gl_Position=projectionMatrix*mv;}`,
fragmentShader:lavaGLSL+`vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float crack(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=h2(n+g),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
void main(){
  vec2 q=vec2(fuv.x-time*speed,fuv.y);q+=vec2(n2(q*.17+time*.03),n2(q*.17+7.))*2.8;
  float c=crack(q*.38),c2=crack(q*1.15+3.),m=n2(q*.11-time*.04)*.7+n2(q*.45+time*.1)*.3;
  float hot=1.-smoothstep(.0,.2+heat*.28+boost*.2,c);
  hot=max(hot,smoothstep(.5,.74,m+heat*.2+boost*.15-edge*.12));
  hot=max(hot,(1.-smoothstep(0.,.09,c2))*.55);
  vec3 col=mix(vec3(.04,.015,.012),vec3(.2,.055,.025),n2(q*1.9));
  col=mix(col,vec3(.72,.06,.0),smoothstep(.02,.42,hot));
  col=mix(col,vec3(1.,.36,.0),smoothstep(.42,.72,hot));
  col=mix(col,vec3(1.,.74,.08),smoothstep(.7,.92,hot));
  col=mix(col,vec3(1.,.97,.72),smoothstep(.9,1.,hot)*(.45+.55*heat));
  col*=mix(1.,.4,smoothstep(.72,1.,edge)*(1.-boost*.6));
  col+=vec3(.22,.06,0.)*boost*(1.-edge);
  col*=.94+.06*sin(time*3.+fuv.x*.3);
  float f=1.-exp(-fogD*fogD*dist*dist);
  gl_FragColor=vec4(mix(col,fogC,f*.55),1.);}`});
const haloMat=new THREE.ShaderMaterial({uniforms:Object.assign({speed:{value:0},swell:{value:0}},LAVA),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
vertexShader:lavaGLSL+'attribute vec3 flow;void main(){fuv=flow.xy;heat=flow.z;edge=uv.x;vec4 mv=modelViewMatrix*vec4(position,1.);dist=-mv.z;gl_Position=projectionMatrix*mv;}',
fragmentShader:lavaGLSL+'void main(){float k=pow(max(1.-edge,0.),2.2)*(.24+.1*n2(vec2(fuv.x*.08-time*.7,fuv.y*.1))+boost*.3);gl_FragColor=vec4(vec3(1.,.3,.02)*k*exp(-fogD*fogD*dist*dist*.45),1.);}'});
/* grille : lignes(i,j) donne [x,y,z,u,v,chaleur,bord] */
function sheet_(nu,nv,fn,m){const P=[],F=[],UV=[],I=[];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=fn(i/nu,j/nv);P.push(a[0],a[1],a[2]);F.push(a[3],a[4],a[5]);UV.push(a[6],0)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('flow',new THREE.Float32BufferAttribute(F,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeBoundingSphere();
  const o=new THREE.Mesh(g,m);scene.add(o);return o}
const flowM=lavaMat(3.2,0),poolM=lavaMat(.55,.8),lakeM=lavaMat(.4,2.2);
const flowPoints=[];
for(const f of FLOWS){const r0=VOL.rim-14,len=f.len-r0;
  const at=(u,v,wide)=>{const r=r0+len*u,w=flowW(f,r)*wide,a=flowAng(f,r)+(v*2-1)*w/r;return{r,w,x:VOL.x+Math.cos(a)*r,z:VOL.z+Math.sin(a)*r}};
  sheet_(Math.ceil(len/1.1),10,(u,v)=>{const q=at(u,v,1.14),s=v*2-1;let y=meshH(q.x,q.z)+.35+.45*(1-s*s);if(q.r<VOL.rim)y=Math.min(y,VOL.lake+.1);
    return[q.x,y,q.z,q.r,s*q.w,clamp(1-u*1.05,0,1)*.7+.2,Math.abs(s)]},flowM);
  sheet_(Math.ceil(len/4),8,(u,v)=>{const q=at(u,v,3.1),s=v*2-1;return[q.x,Math.max(meshH(q.x,q.z),H(q.x,q.z))+.75,q.z,q.r,s*q.w,0,Math.abs(s)]},haloMat);
  for(let r=VOL.rim;r<f.len;r+=4){const a=flowAng(f,r),x=VOL.x+Math.cos(a)*r,z=VOL.z+Math.sin(a)*r;flowPoints.push([x,meshH(x,z)+1,z,flowW(f,r)])}
  /* lac au bout de la coulée */
  const disc=(R,wide,y,m,ht)=>sheet_(14,48,(u,v)=>{const rr=R*u*wide,a=v*6.283185,k=1+(noise(Math.cos(a)*3+f.i,Math.sin(a)*3)-.5)*.3,x=f.px+Math.cos(a)*rr*k,z=f.pz+Math.sin(a)*rr*k;
    return[x,y(x,z),z,x,z,ht,u]},m);
  disc(f.pool,1.14,()=>f.lev+1.15,poolM,.45);disc(f.pool,1.9,()=>f.lev+3.3,haloMat,0);
  flowPoints.push([f.px,f.lev+1.5,f.pz,f.pool])}
/* grand lac du cratère */
sheet_(30,96,(u,v)=>{const r=u*35,a=v*6.283185,x=VOL.x+Math.cos(a)*r,z=VOL.z+Math.sin(a)*r;return[x,VOL.lake,z,x,z,.85,u*.55]},lakeM);
const craterLight=new THREE.PointLight(0xff5a10,2.4,240,1.6);craterLight.position.set(VOL.x,VOL.lake+16,VOL.z);scene.add(craterLight);
/* lueur au-dessus du cratère, visible de loin */
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.35,'#fff8');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff5a14,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
aura.position.set(VOL.x,VOL.lake+26,VOL.z);aura.scale.set(120,75,1);scene.add(aura);
/* panache de fumée et de cendres */
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  for(let i=0;i<46;i++){const x=64+(hash(i,201)-.5)*70,y=64+(hash(i,202)-.5)*70,r=10+hash(i,203)*24,q=g.createRadialGradient(x,y,0,x,y,r),v=120+hash(i,204)*110|0;
    q.addColorStop(0,`rgba(${v},${v},${v},.34)`);q.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}return new THREE.CanvasTexture(c)})();
const SMOKE=70,puffs=[];
for(let i=0;i<SMOKE;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:0x4a3a38,transparent:true,opacity:0,depthWrite:false,fog:false,rotation:hash(i,205)*6.28}));
  scene.add(s);puffs.push({s,u:i/SMOKE,ox:(hash(i,206)-.5)*30,oz:(hash(i,207)-.5)*30,spin:(hash(i,208)-.5)*.25,warm:hash(i,209)})}
function puffTick(dt,k,near){const calm=new THREE.Color(0x574846),angry=new THREE.Color(0x1d1414),hot=new THREE.Color(0xa8481a);
  for(const q of puffs){q.u+=dt*(.022+.075*k);if(q.u>1)q.u-=1;const u=q.u,s=q.s;
    s.position.set(VOL.x+q.ox*(.4+u)+u*u*150,VOL.lake+10+u*(170+200*k),VOL.z+q.oz*(.4+u)+Math.sin(u*7+q.ox)*9);
    s.scale.setScalar(24+u*(105+120*k));s.material.rotation+=q.spin*dt;
    s.material.color.copy(calm).lerp(angry,k).lerp(hot,clamp(1-u*5,0,1)*(.45+.55*k));
    s.material.opacity=Math.min(1,u*9)*(1-u)*(.5+.45*k)*near}}
/* braises qui montent des coulées, cendres qui retombent */
function points(n,size,color,blend,op){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({map:dot,color,size,transparent:true,opacity:op,blending:blend,depthWrite:false}));o.frustumCulled=false;o.visible=false;scene.add(o);return o}
const EMB=520,embers=points(EMB,.55,0xff8a20,THREE.AdditiveBlending,.95),emb=Array.from({length:EMB},()=>({x:0,y:-999,z:0,t:0,v:1}));
const ASHN=700,ash=points(ASHN,.32,0x6a5c58,THREE.NormalBlending,.85);
{const a=ash.geometry.attributes.position;for(let i=0;i<ASHN;i++)a.setXYZ(i,(Math.random()-.5)*90,Math.random()*45,(Math.random()-.5)*90)}
function emberTick(dt,p,k){const near=flowPoints.filter(q=>Math.hypot(q[0]-p.x,q[2]-p.z)<90),a=embers.geometry.attributes.position;
  emb.forEach((e,i)=>{e.t-=dt;if(e.t<0&&near.length){const q=near[Math.random()*near.length|0];e.x=q[0]+(Math.random()-.5)*q[3]*1.6;e.y=q[1];e.z=q[2]+(Math.random()-.5)*q[3]*1.6;e.t=1+Math.random()*3;e.v=1.5+Math.random()*4}
    else{e.y+=e.v*dt*(1+2*k);e.x+=Math.sin(time*1.7+i)*dt*1.4;e.z+=Math.cos(time*1.3+i)*dt*1.4}
    a.setXYZ(i,e.x,e.y,e.z)});a.needsUpdate=true}
/* ---------- éruption ---------- */
const FN=2600,fg=new THREE.BufferGeometry();
for(const[n,s]of[['position',3],['color',3],['size',1]])fg.setAttribute(n,new THREE.BufferAttribute(new Float32Array(FN*s),s).setUsage(THREE.DynamicDrawUsage));
const fountain=new THREE.Points(fg,new THREE.ShaderMaterial({uniforms:{map:{value:dot},scale:{value:600}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'attribute float size;attribute vec3 color;varying vec3 c;uniform float scale;void main(){c=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(90.,size*scale/-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D map;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(map,gl_PointCoord);}'}));
fountain.frustumCulled=false;fountain.visible=false;scene.add(fountain);
const drops=Array.from({length:FN},()=>({t:0,life:1,x:0,y:-999,z:0,vx:0,vy:0,vz:0,s:1}));let dropAt=0;
function emit(n,k){for(let i=0;i<n;i++){const e=drops[dropAt=(dropAt+1)%FN],a=Math.random()*6.283,r=Math.random()*16,sp=Math.pow(Math.random(),1.6)*(14+20*k);
  Object.assign(e,{x:VOL.x+Math.cos(a)*r,y:VOL.lake+2,z:VOL.z+Math.sin(a)*r,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:30+Math.random()*(30+38*k),life:2+Math.random()*3.4,s:2+Math.random()*(Math.random()<.04?10:4)});e.t=e.life}}
function dropTick(dt){const P=fg.attributes.position,C_=fg.attributes.color,S=fg.attributes.size;let live=0;
  drops.forEach((e,i)=>{if(e.t>0){e.t-=dt;e.vy-=24*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;if(e.vy<0&&e.y<coneAt(Math.hypot(e.x-VOL.x,e.z-VOL.z))*.98)e.t=0;live++}
    const u=Math.max(0,e.t/e.life);P.setXYZ(i,e.x,e.y,e.z);C_.setXYZ(i,u>0?1:0,u>0?.12+u*u*.85:0,u>0?Math.pow(u,4)*.5:0);S.setX(i,u>0?e.s*(.45+.55*u):0)});
  P.needsUpdate=C_.needsUpdate=S.needsUpdate=true;fountain.visible=live>0}
const rockM=glow(0xff5a10,1.5);rockM.color.setHex(0x2a0e06);
const bombG=new THREE.DodecahedronGeometry(1,0);
const bombs=Array.from({length:26},()=>{const m=mesh(bombG,rockM,0,-999,0);m.visible=false;m.castShadow=false;
  const ring_=new THREE.Mesh(new THREE.RingGeometry(3.4,4.6,36).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2a10,transparent:true,side:THREE.DoubleSide,depthWrite:false}));ring_.visible=false;scene.add(ring_);
  const pud=new THREE.Mesh(new THREE.CircleGeometry(3.2,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0xff6a10,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pud.visible=false;scene.add(pud);
  return{m,ring:ring_,pud,t:0,T:0,burn:0}});
function launch(){const b=bombs.find(b=>!b.T&&b.burn<=0);if(!b)return;const p=hero.position,hd=Math.hypot(p.x-VOL.x,p.z-VOL.z);let x,z;
  if(hd<300&&Math.random()<.55){x=p.x+(Math.random()-.5)*56;z=p.z+(Math.random()-.5)*56}else{const a=Math.random()*6.283,r=60+Math.random()*190;x=VOL.x+Math.cos(a)*r;z=VOL.z+Math.sin(a)*r}
  b.from=V3(VOL.x+(Math.random()-.5)*20,VOL.lake+4,VOL.z+(Math.random()-.5)*20);b.to=V3(x,H(x,z),z);b.T=3+Math.random()*1.6;b.t=0;b.arc=70+Math.random()*60;b.size=1+Math.random()*1.8;
  b.m.visible=true;b.m.scale.setScalar(b.size);b.ring.visible=Math.hypot(x-p.x,z-p.z)<90;b.ring.position.set(x,b.to.y+.6,z)}
function bombTick(dt){const p=hero.position;for(const b of bombs){
  if(b.T){b.t+=dt;const u=Math.min(1,b.t/b.T);b.m.position.lerpVectors(b.from,b.to,u).y+=Math.sin(u*Math.PI)*b.arc;b.m.rotation.x+=dt*4;b.m.rotation.z+=dt*3;
    if(Math.random()<.8)spark(b.m.position,Math.random()<.5?0xff7a10:0xffc040,1,2,b.size*2.2,-1);
    b.ring.material.opacity=.35+.6*Math.abs(Math.sin(time*11));b.ring.scale.setScalar(1.5-u*.5);
    if(u>=1){b.T=0;b.m.visible=b.ring.visible=false;spark(b.to.clone().setY(b.to.y+.6),0xff6a10,26,18,1.8,14);spark(b.to,0xffd060,10,9,2.6,4);
      const d=Math.hypot(p.x-b.to.x,p.z-b.to.z);if(d<80){boom(1-d/80);shake=Math.max(shake,(1-d/80)*1.4)}
      if(d<4.8&&p.y<b.to.y+6)damage(22);b.burn=6;b.pud.visible=true;b.pud.position.set(b.to.x,b.to.y+.5,b.to.z)}}
  else if(b.burn>0){b.burn-=dt;b.pud.material.opacity=Math.min(1,b.burn/3);if(Math.hypot(p.x-b.pud.position.x,p.z-b.pud.position.z)<2.4&&!flying&&p.y<b.pud.position.y+.6)damage(9*dt);if(b.burn<=0)b.pud.visible=false}}}
function boom(v){if(!AC||AC.state!=='running'||look.fx)return;noiseHit(1.1,420,40,.55*v,'lowpass');tone(70,.9,{to:28,vol:.5*v,type:'sine'})}
/* éclairs dans le panache */
const boltG=new THREE.BufferGeometry();boltG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(16*3),3));
const bolt=new THREE.Line(boltG,new THREE.LineBasicMaterial({color:0xd8c8ff,fog:false,transparent:true}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);let boltT=0;
function lightning(){const a=boltG.attributes.position;let x=VOL.x+(Math.random()-.5)*60,y=VOL.lake+190,z=VOL.z+(Math.random()-.5)*60;
  for(let i=0;i<16;i++){a.setXYZ(i,x,y,z);x+=(Math.random()-.5)*26;y-=8+Math.random()*7;z+=(Math.random()-.5)*26}a.needsUpdate=true;bolt.visible=true;boltT=.16}
const ER={state:'calm',t:0,wait:0,dur:30,k:0,seen:false};let shake=0,shot=null,tinted=false,rumbleAt=0;
try{ER.seen=!!localStorage.getItem('aetheria-eruption')}catch(e){}
ER.wait=18;
const banner_=Object.assign(document.createElement('div'),{id:'erupt',hidden:true});$('hud').append(banner_);
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#erupt{position:absolute;left:50%;top:96px;transform:translateX(-50%);font:900 clamp(1rem,3.6vw,1.6rem) Cinzel,serif;color:#ffd0a0;letter-spacing:.12em;text-shadow:0 0 12px #ff3a00,0 2px 4px #000;white-space:nowrap;animation:erupt 1s ease infinite alternate;pointer-events:none}
#ercap{position:absolute;left:0;right:0;bottom:12%;text-align:center;padding:0 24px;font:700 1.15rem Cinzel,serif;color:#ffe0c0;text-shadow:0 2px 8px #000;z-index:20;pointer-events:none}
@keyframes erupt{to{color:#fff;text-shadow:0 0 28px #ff5a00,0 2px 4px #000}}`}));
function startWarning(){ER.state='warn';ER.t=0;banner_.textContent='LE VOLCAN GRONDE…';boom(.7)}
function startEruption(){ER.state='erupt';ER.t=0;banner_.textContent='ÉRUPTION ! FUIS LES BOMBES DE LAVE';boom(1);boom(1);
  const p=hero.position,d=Math.hypot(p.x-VOL.x,p.z-VOL.z);
  if(d<420&&playing&&!window.cine&&!story.boss&&!flying&&!remotes.size){
    const a=Math.atan2(p.x-VOL.x,p.z-VOL.z),back=Math.max(230,d+60),cap=document.createElement('div');cap.id='ercap';cap.textContent='Ignar s’éveille. La montagne crache sa colère.';$('game').append(cap);
    shot={t:0,a,back,cap};freeze(true)}}
function shotTick(dt){const q=shot,t=q.t+=dt,p=hero.position,x=VOL.x+Math.sin(q.a+t*.03)*(q.back-t*9),z=VOL.z+Math.cos(q.a+t*.03)*(q.back-t*9);
  cam.position.set(x+(Math.random()-.5)*1.4,Math.max(H(x,z)+8,68-t*2)+(Math.random()-.5)*1.4,z);cam.lookAt(VOL.x,VOL.lake+30+t*5,VOL.z);
  if(t>6.5){q.cap.remove();shot=null;freeze(false);yaw=Math.atan2(VOL.x-p.x,VOL.z-p.z);pitch=.1}}
const baseSky=new THREE.Color();
function volcanoTick(dt){
  const p=hero.position,d=Math.hypot(p.x-VOL.x,p.z-VOL.z),prox=clamp(1-(d-240)/420,0,1),visible=d<900;
  LAVA.fogD.value=scene.fog.density;
  if(playing&&!window.cine){
    if(ER.state==='calm'&&d<330){ER.wait-=dt;if(ER.wait<0)startWarning()}
    else if(ER.state==='warn'){ER.t+=dt;shake=Math.max(shake,ER.t/6*.35*prox);if((rumbleAt-=dt)<0){rumbleAt=1.2;boom(.45*prox)}if(ER.t>5.5)startEruption()}}
  if(ER.state==='erupt'){ER.t+=dt;ER.k=Math.min(1,ER.t/3)*clamp((ER.dur-ER.t)/6,0,1);
    const n=Math.ceil(dt*720*ER.k);emit(n,ER.k);
    if(playing&&Math.random()<dt*5.5*ER.k)launch();
    if(Math.random()<dt*.9*ER.k){lightning();if(prox>.3&&!look.quality){const f=$('flash');f.style.transition='none';f.style.background='#cbbcff';f.style.opacity=.3*prox;setTimeout(()=>{f.style.transition='opacity .35s';f.style.opacity=0},60)}setTimeout(()=>boom(.5*prox),350)}
    shake=Math.max(shake,.55*ER.k*prox);if((rumbleAt-=dt)<0){rumbleAt=.7;boom(.6*ER.k*prox)}
    if(ER.t>ER.dur){ER.state='calm';ER.k=0;ER.wait=200+Math.random()*260;try{localStorage.setItem('aetheria-eruption','1')}catch(e){}}}
  banner_.hidden=ER.state==='calm'||prox<.1||!playing||!!window.cine;
  const k=ER.k;LAVA.boost.value=k;
  if(boltT>0&&(boltT-=dt)<=0)bolt.visible=false;
  if(visible){puffTick(dt,k,1);aura.material.opacity=.36+.12*Math.sin(time*2.3)+k*.45;aura.scale.set(120+k*150,75+k*190,1);craterLight.intensity=2.2+Math.sin(time*7)*.5+k*5}
  for(const q of puffs)q.s.visible=visible;aura.visible=visible;
  const inside=d<310;embers.visible=inside;if(inside)emberTick(dt,p,k);
  dropTick(dt);bombTick(dt);fountain.material.uniforms.scale.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));
  ash.visible=k>.1&&prox>.2;if(ash.visible){const a=ash.geometry.attributes.position;for(let i=0;i<ASHN;i++){let y=a.getY(i)-dt*(4+i%5);if(y<0)y+=45;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(time+i)*dt)}a.needsUpdate=true;ash.position.set(p.x,p.y-4,p.z)}
  /* ciel rouge sang pendant l'éruption */
  const tint=k*prox,skyNow=SKIES[look.sky]||SKIES[0];
  if(tint>.01){tinted=true;U.top.value.setHex(skyNow.top).lerp(baseSky.setHex(0x140404),tint*.85);U.hor.value.setHex(skyNow.hor).lerp(baseSky.setHex(0x8a2a0c),tint*.85);
    scene.fog.color.copy(U.hor.value).convertSRGBToLinear();sun.intensity=skyNow.li*(1-.5*tint);hemi.intensity=skyNow.hemi*(1-.25*tint);hemi.color.setHex(0xcfe4ff).lerp(baseSky.setHex(0xff7a40),tint)}
  else if(tinted){tinted=false;setSky(look.sky);hemi.color.setHex(0xcfe4ff)}
  if(shake>.01){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;cam.position.z+=(Math.random()-.5)*shake*.5}
  shake*=Math.pow(.02,dt);if(shot)shotTick(dt)}
{const prev=storyCamera;storyCamera=function(dt){prev(dt);volcanoTick(dt)}}

addEventListener('keydown',e=>{if(e.shiftKey&&e.code==='KeyV'&&ER.state==='calm')startWarning()});
window.volcan={eruption:()=>ER.state==='calm'&&startWarning(),etat:ER,exploser:startEruption};
})();
