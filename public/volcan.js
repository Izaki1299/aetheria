/* Volcan : lac de lave, coulées collées au relief, fumée, braises et éruptions rares */
(()=>{const q=ZONES[3],V=(x,y,z)=>new THREE.Vector3(x,y,z),LAKE=53,T={time:U.time,boost:{value:0}};
const lavaS=new THREE.ShaderMaterial({uniforms:T,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float time,boost;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.3)*.3+n(p*5.1)*.15;}
void main(){vec2 p=vec2(v.x*3.,v.y*.22-time*.45);float w=fb(p+fb(p*1.7+time*.1)*1.5);
float crack=pow(1.-abs(w*2.-1.),4.),edge=smoothstep(.55,1.,abs(v.x));
vec3 c=mix(vec3(.09,.02,.01),vec3(1.1,.16,0.),smoothstep(.3,.75,crack+(1.-edge)*.25));
c=mix(c,vec3(1.8,1.05,.25),smoothstep(.72,1.,crack)*(1.-edge));
gl_FragColor=vec4(c*(1.+.12*sin(time*2.+v.y*.1)+boost*.6),1.);}`});
/* lac dans le cratère */
const lake=new THREE.PlaneGeometry(60,60,1,1).rotateX(-Math.PI/2),uv=lake.attributes.uv;
for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*1.1,uv.getY(i)*60);
mesh(lake,lavaS,q.x,LAKE,q.z).castShadow=false;lavaPools.push([q.x,q.z,26]);
/* coulées : chaque sommet suit la hauteur du sol (l'arrivée, côté -z, reste libre) */
[0,.55,1.15,1.9,2.6,3.2,3.8,5.6].forEach((a0,k)=>{const P=[],UV=[],I=[],N=60,M=8;let len=0;
 for(let i=0;i<=N;i++){const d=29+i/N*(95+k*37%55),a=a0+Math.sin(d*.06+k*2)*.11,w=(2.5+i/N*6+Math.sin(i*.4+k)*1.2)*(i>N-6?(N-i+1)/7:1);
  const cx=q.x+Math.cos(a)*d,cz=q.z+Math.sin(a)*d;len=d;
  for(let j=0;j<=M;j++){const s=j/M*2-1,x=cx-Math.sin(a)*s*w,z=cz+Math.cos(a)*s*w;P.push(x,H(x,z)+.55+(1-s*s)*.5,z);UV.push(s,len)}
  if(i%3==0&&!nearArrival(cx,cz))lavaPools.push([cx,cz,w*.8]);
  if(i<N)for(let j=0;j<M;j++){const o=i*(M+1)+j;I.push(o,o+M+1,o+1,o+1,o+M+1,o+M+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);mesh(g,lavaS).castShadow=false});
/* particules */
const sp=document.createElement('canvas');sp.width=sp.height=64;{const c=sp.getContext('2d'),r=c.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.5,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,64,64)}
const tex=new THREE.CanvasTexture(sp);
function cloud(n,color,size,add,opacity){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),l=[];for(let i=0;i<n;i++)l.push({t:Math.random(),v:V(0,0,0)});
 g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:tex,color,size,transparent:true,opacity,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
 p.frustumCulled=false;scene.add(p);return{p,a,l,g}}
const smoke=cloud(220,0x2a2224,24,false,.42),ember=cloud(450,0xff7a20,1.1,true,1),jet=cloud(900,0xff5a10,4,true,.95);jet.p.visible=false;
const light=new THREE.PointLight(0xff5a20,3,240,1.5);light.position.set(q.x,LAKE+14,q.z);scene.add(light);
const bombs=[],rock=new THREE.DodecahedronGeometry(1.6),rockM=new THREE.MeshBasicMaterial({color:0xff6a18});
const warn=document.createElement('div');warn.style.cssText='position:fixed;top:18%;left:0;right:0;text-align:center;font:700 26px serif;color:#ffd0a0;text-shadow:0 0 18px #f30,0 2px 4px #000;pointer-events:none;z-index:40';document.body.appendChild(warn);
function roar(s){if(!(AC&&AC.state==='running'&&!look.fx))return;const b=AC.createBuffer(1,AC.sampleRate*s,AC.sampleRate),d=b.getChannelData(0);let v=0;
 for(let i=0;i<d.length;i++){v=(v+(Math.random()*2-1)*.04)*.985;d[i]=v*Math.min(1,i/AC.sampleRate,(d.length-i)/AC.sampleRate/3)}
 const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=b;f.type='lowpass';f.frequency.value=260;g.gain.value=1.4;n.connect(f).connect(g).connect(AC.destination);n.start()}
let state=0,t=0,wait=120+Math.random()*180,last=performance.now(),spawn=0;
const erupt=()=>{if(state)return;state=1;t=0;roar(30);warn.textContent='La terre tremble… le volcan se réveille !'};
addEventListener('keydown',e=>{if(e.shiftKey&&e.code==='KeyV')erupt()});
(function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||0);last=now;
 const p=hero.position,dist=Math.hypot(p.x-q.x,p.z-q.z),near=playing&&dist<420;
 if(near&&!state&&(wait-=dt)<=0)erupt();
 if(state){t+=dt;if(state==1&&t>6){state=2;t=0;jet.p.visible=true;warn.textContent='Éruption ! Éloigne-toi des roches en feu !'}
  if(state==2){if(t>4)warn.textContent='';if(t>24){state=0;jet.p.visible=false;wait=240+Math.random()*300}}}
 const power=state==2?Math.min(1,t*2,(24-t)/4):0;T.boost.value=power;light.intensity=3+power*7+Math.sin(now*.006)*.5;
 const k=near&&state?(state==1?t/6*5:2+power*9)*Math.max(.15,1-dist/420):0;
 R.domElement.style.transform=k?`translate(${(Math.random()-.5)*k}px,${(Math.random()-.5)*k}px) scale(1.03)`:'';
 smoke.l.forEach((o,i)=>{o.t=(o.t+dt*(.05+power*.09))%1;const s=8+o.t*(45+power*40);smoke.a.set([q.x+Math.sin(i*7.3)*s+o.t*o.t*55,LAKE+6+o.t*(130+power*90),q.z+Math.cos(i*3.1)*s],i*3)});
 ember.l.forEach((o,i)=>{o.t=(o.t+dt*(.12+i%7*.02))%1;ember.a.set([q.x+Math.sin(i*12.9+o.t*3)*(4+i%29+o.t*20),LAKE+o.t*75,q.z+Math.cos(i*4.7+o.t*2)*(4+i%23+o.t*20)],i*3)});
 smoke.g.attributes.position.needsUpdate=ember.g.attributes.position.needsUpdate=true;
 if(state==2){jet.l.forEach((o,i)=>{o.t-=dt;if(o.t<=0){o.t=2+Math.random()*4;o.v.set((Math.random()-.5)*26,35+Math.random()*55,(Math.random()-.5)*26);jet.a.set([q.x,LAKE,q.z],i*3)}
   o.v.y-=22*dt;jet.a[i*3]+=o.v.x*dt;jet.a[i*3+1]+=o.v.y*dt;jet.a[i*3+2]+=o.v.z*dt});jet.g.attributes.position.needsUpdate=true;
  if((spawn-=dt)<=0&&t<20){spawn=.3;const aim=near&&dist<200&&Math.random()<.4,a=Math.random()*6.28,r=40+Math.random()*120;
   const end=aim?V(p.x+(Math.random()-.5)*18,0,p.z+(Math.random()-.5)*18):V(q.x+Math.cos(a)*r,0,q.z+Math.sin(a)*r);end.y=H(end.x,end.z);
   const m=mesh(rock,rockM,q.x,LAKE,q.z),mark=mesh(new THREE.RingGeometry(3,4.5,24).rotateX(-Math.PI/2),rockM,end.x,end.y+.7,end.z);bombs.push({m,mark,end,t:0})}}
 for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];b.t+=dt/3.2;const u=Math.min(1,b.t);
  b.m.position.set(q.x+(b.end.x-q.x)*u,LAKE+(b.end.y-LAKE)*u+Math.sin(u*Math.PI)*70,q.z+(b.end.z-q.z)*u);b.m.rotation.x+=dt*5;spark(b.m.position,0xff6a10,2,2,.5,0);
  if(u==1){spark(b.end,0xffaa30,30,14,1,0);if(Math.hypot(p.x-b.end.x,p.z-b.end.z)<5)damage(3);scene.remove(b.m,b.mark);b.mark.geometry.dispose();bombs.splice(i,1)}}
})(last)})();
