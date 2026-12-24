/* volcan, citadelle fermée, menu cinématique */
{const Q=ZONES[3],T=THREE,rand=Math.random,S=250/56;
const gh=(x,z)=>{const x0=Math.floor((x+1000)/S)*S-1000,z0=Math.floor((z+1000)/S)*S-1000,u=(x-x0)/S,v=(z-z0)/S,a=H(x0,z0),b=H(x0,z0+S),c=H(x0+S,z0+S),d=H(x0+S,z0);return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v)};
const LU={time:{value:0},boost:{value:1}};
const LM=new T.ShaderMaterial({uniforms:LU,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,
vertexShader:'attribute float e;varying float E;varying vec2 U;void main(){E=e;U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float time,boost;varying float E;varying vec2 U;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=U-vec2(0.,time*.35);float a=(n(p)+.5*n(p*2.3-time*.2)+.25*n(p*5.))/1.75;
float t=smoothstep(.15,.95,E*.7+(a-.5)*1.8+.2),k=pow(1.-abs(n(p*3.+7.)*2.-1.),6.);
vec3 c=mix(vec3(.06,.02,.015),vec3(.8,.07,0.),smoothstep(.1,.45,t));c=mix(c,vec3(1.6,.45,.02),smoothstep(.45,.72,t));
c=mix(c,vec3(2.3,1.5,.4),smoothstep(.78,1.,t));c+=vec3(1.4,.35,0.)*k*(1.-t);gl_FragColor=vec4(c*boost,1.);}`});
function strip(rows,cols,fn){const P=[],U=[],E=[],I=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const v=fn(i,j/cols);P.push(v[0],v[1],v[2]);U.push(v[3],v[4]);E.push(v[5])}
for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;I.push(a,b,a+1,b,b+1,a+1)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('e',new T.Float32BufferAttribute(E,1));g.setIndex(I);const m=new T.Mesh(g,LM);scene.add(m);return m}
/* coulées plaquées sur le relief */
for(let f=0;f<11;f++){const a0=f/11*6.283+rand()*.3,len=90+rand()*75,w0=2.5+rand()*2,path=[];
for(let i=0;i<=90;i++){const k=i/90,d=21+k*len,a=a0+Math.sin(k*9+f)*.11+Math.sin(k*23+f*3)*.03,x=Q.x+Math.cos(a)*d,z=Q.z+Math.sin(a)*d,w=(w0+k*5)*(k>.9?1-(k-.9)*6:1);path.push([x,z,a,w,d]);if(i%2==0&&i>8)lavaPools.push([x,z,w*.8])}
strip(90,8,(i,c)=>{const[x,z,a,w,d]=path[i],o=(c-.5)*2*w,px=x-Math.sin(a)*o,pz=z+Math.cos(a)*o,e=1-Math.abs(c*2-1);return[px,gh(px,pz)+.3+e*.7,pz,o*.22,d*.09,e]})}
/* lac du cratère */
const lakeY=H(Q.x,Q.z)+10;
strip(16,64,(i,c)=>{const r=i/16*20.5,a=c*6.283,x=Math.cos(a)*r,z=Math.sin(a)*r;return[Q.x+x,lakeY,Q.z+z,x*.14,z*.14,.85-i/16*.3]});
const glowL=new T.PointLight(0xff5a10,4,190,2);glowL.position.set(Q.x,lakeY+14,Q.z);scene.add(glowL);
/* fumée, bombes, éruption */
const spr=(col,add)=>new T.Sprite(new T.SpriteMaterial({map:dot,color:col,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));
const smoke=Array.from({length:70},(_,i)=>{const s=spr(0x241c1c);s.userData.t=i/70;scene.add(s);return s});
const bg=new T.DodecahedronGeometry(1),bm=new T.MeshBasicMaterial({color:new T.Color(2.2,.7,.08)}),bombs=[];
for(let i=0;i<110;i++){const m=new T.Mesh(bg,bm),g=spr(0xff5a10,true);g.scale.setScalar(4.5);m.add(g);m.visible=false;scene.add(m);bombs.push({m,v:new T.Vector3(),w:0})}
const veil=document.createElement('div');veil.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1.5s;background:radial-gradient(ellipse at 50% 30%,#ff5a0030,#3a0500cc)';$('game').insertBefore(veil,R.domElement.nextSibling);
let ac;function rumble(sec){try{ac=ac||new AudioContext();const b=ac.createBuffer(1,ac.sampleRate*sec,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+(rand()*2-1)*.06)/1.02;d[i]=v*3*Math.min(1,i/9000,(d.length-i)/90000)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.7;s.connect(g).connect(ac.destination);s.start()}catch(e){}}
/* citadelle : remparts, dôme, piliers, braseros, visage de Noctharion */
const Y=H(ARENA.x,ARENA.z),wall=mat(0x1b1526,{roughness:.85,map:grain,side:T.DoubleSide});
const at=(g,m,x,y,z)=>{const o=mesh(g,m,ARENA.x+x,Y+y,ARENA.z+z);o.castShadow=false;return o};
at(new T.CylinderGeometry(63,65,30,72,1,true,.22,6.283-.44),wall,0,15,0);
at(new T.SphereGeometry(64,48,16,0,6.29,0,1.571),wall,0,30,0).scale.y=.55;
for(let i=0;i<44;i++){const a=i/44*6.283,x=Math.sin(a)*63,z=Math.cos(a)*63;if(Math.abs(Math.atan2(x,z))<.25)continue;colliders.push([ARENA.x+x,ARENA.z+z,5]);
 if(i%2){at(cyl(1.3,1.8,34,8),darkStone,x*.95,17,z*.95);at(box(.7,9,.7),glow(0x8a3aff,1.6),x*.92,15,z*.92)}else at(new T.ConeGeometry(3,14,6),darkStone,x,37,z)}
for(const s of[-1,1]){at(box(7,30,8),wall,s*17,15,61)}at(box(34,9,8),wall,0,28,61);
const fires=[];for(const[x,z]of[[-30,-30],[30,-30],[-42,18],[42,18]]){at(cyl(2,1,5,8),darkStone,x,2.5,z);const l=new T.PointLight(0xa040ff,2.2,70,2);l.position.set(ARENA.x+x,Y+9,ARENA.z+z);scene.add(l);
 for(let i=0;i<9;i++){const s=spr(i%3?0x8a30ff:0xff40a0,true);scene.add(s);fires.push([s,x,z,i/9])}}
const red=new T.MeshBasicMaterial({color:new T.Color(3,.1,.15)}),eyes=[-1,1].map(s=>{const e=at(new T.SphereGeometry(2.6,20,12),red,s*8,28,-59);e.rotation.z=s*.35;return e});
for(const s of[-1,1]){const h=at(new T.ConeGeometry(3,20,8),darkStone,s*17,40,-58);h.rotation.z=-s*.65}
const jaw=at(box(16,2,1),red,0,17,-59);
const LINES=['Qui ose troubler ma nuit ?','Mille ans de chaînes… et ils envoient une enfant.','Ta mère a supplié, elle aussi.','Approche, petite Veilleuse. Que les ténèbres te dévorent !'];
const sub=document.createElement('div');sub.style.cssText='position:absolute;left:5%;right:5%;bottom:22%;text-align:center;font:700 clamp(18px,3vw,34px) Cinzel,serif;color:#ffb0c0;text-shadow:0 0 14px #c0003a,0 2px 3px #000;pointer-events:none';$('game').append(sub);
let talking=0,said=false;function bossTalk(i){if(i>=LINES.length||!said){sub.textContent='';talking=0;return}sub.textContent=LINES[i];talking=1;rumble(1.6);
 try{const u=new SpeechSynthesisUtterance(LINES[i]);u.lang='fr-FR';u.pitch=.1;u.rate=.75;speechSynthesis.speak(u)}catch(e){}setTimeout(()=>{talking=0},2600);setTimeout(()=>bossTalk(i+1),3600)}
/* boucle */
let t=0,last=0,next=200+rand()*200,erupt=0,seen=false,acc=0;
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||0);last=now;t+=dt;LU.time.value=t;
const p=hero.position,on=$('menu').hidden,d=Math.hypot(p.x-Q.x,p.z-Q.z),near=on&&d<330;
if(near&&!seen){seen=true;next=t+25}
if(t>next&&!erupt&&near){erupt=38;next=t+240+rand()*260;rumble(38)}
if(erupt)erupt=Math.max(0,erupt-dt);const E=erupt?1:0;
LU.boost.value=1+E*(.35+.2*Math.sin(t*9));glowL.intensity=4+E*7+Math.sin(t*7);
veil.style.opacity=near&&E?1:0;
R.domElement.style.transform=near&&E?`scale(1.03) translate(${(rand()-.5)*9}px,${(rand()-.5)*9}px)`:'';
for(const s of smoke){const u=s.userData,k=u.t=(u.t+dt*(E?.11:.035))%1;s.position.set(Q.x+Math.sin(k*9+u.t*20)*8*k+k*k*70,lakeY+8+k*(E?190:90),Q.z+Math.cos(k*7)*9*k);s.scale.setScalar(10+k*(E?95:45));s.material.opacity=(1-k)*(E?.9:.45);s.material.color.setHex(E&&k<.18?0xc0380a:0x241c1c)}
acc+=dt*(E?16:.5);
for(const b of bombs){const m=b.m;if(!m.visible){if(acc<1)continue;acc--;m.visible=true;b.w=0;m.position.set(Q.x+(rand()-.5)*14,lakeY+1,Q.z+(rand()-.5)*14);const a=rand()*6.283,h=4+rand()*(E?30:8);b.v.set(Math.cos(a)*h,(E?34:14)+rand()*(E?36:8),Math.sin(a)*h);m.scale.setScalar(.5+rand()*(E?1.8:.5));continue}
 if(b.w){if((b.w-=dt)<=0)m.visible=false;continue}b.v.y-=22*dt;m.position.addScaledVector(b.v,dt);m.rotation.x+=dt*5;
 const y=gh(m.position.x,m.position.z);if(b.v.y<0&&m.position.y<y){m.position.y=y+.4;b.w=2.5;if(on&&m.position.distanceTo(p)<5)damage(14)}}
for(const[s,x,z,o]of fires){const k=(t*.9+o)%1;s.position.set(ARENA.x+x+Math.sin(k*9+o*30)*.8,Y+5+k*7,ARENA.z+z);s.scale.setScalar(4*(1-k)+.5)}
const inA=on&&Math.hypot(p.x-ARENA.x,p.z-ARENA.z)<56&&p.y<Y+30;
if(inA&&!said){said=true;bossTalk(0)}if(said&&(!on||Math.hypot(p.x-ARENA.x,p.z-ARENA.z)>95)){said=false;sub.textContent='';try{speechSynthesis.cancel()}catch(e){}}
for(const e of eyes)e.scale.set(1.5,.55+talking*.35+Math.sin(t*3)*.06,.4);jaw.scale.y=talking?1+Math.abs(Math.sin(t*13))*3:1}
requestAnimationFrame(tick);}
/* menu façon grand jeu */
{const st=document.createElement('style');st.textContent=`#main,#intro{position:fixed;inset:0;z-index:50;font-family:Cinzel,serif;color:#f3e3bd}
#main{display:flex;flex-direction:column;justify-content:center;gap:6px;padding-left:7vw;background:linear-gradient(90deg,#050308ee,#05030899 35%,transparent 65%)}#main[hidden]{display:none}
#main h1,#intro h1{margin:0 0 26px;font-size:clamp(44px,9vw,104px);letter-spacing:.14em;background:linear-gradient(#fff3c4,#c89432 55%,#6e4310);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px #ff8a2066)}
#main button{font:700 24px Cinzel,serif;color:#f3e3bd;background:none;border:0;border-left:2px solid transparent;text-align:left;padding:10px 18px;cursor:pointer;width:min(340px,80vw)}
#main button:hover,#main button:focus-visible{border-color:#e0a83c;background:linear-gradient(90deg,#e0a83c44,transparent);padding-left:30px}
#intro{z-index:60;background:#000;cursor:pointer;display:grid;place-items:center;text-align:center;transition:opacity 1.4s}#intro canvas{position:absolute;inset:0;width:100%;height:100%}#intro>div{position:relative;padding:20px;font-size:clamp(18px,3vw,30px);animation:in 3s both}@keyframes in{0%{opacity:0;transform:scale(.94);filter:blur(9px)}30%,75%{opacity:1;filter:none}100%{opacity:0;transform:scale(1.05)}}`;document.head.append(st);
const main=document.createElement('div');main.id='main';main.innerHTML='<h1>AETHERIA</h1>';document.body.append(main);
let sub='';const show=()=>{main.hidden=!!sub||$('menu').hidden||!$('panel').hidden};
const btn=(n,f,par=main)=>{const b=document.createElement('button');b.textContent=n;b.onclick=f;par.append(b);return b};
btn('Jouer',()=>$('play').click());btn('Personnage',()=>{sub='perso';show()});btn('Boutique',()=>$('m-shop').click());
btn('Quitter le jeu',()=>{window.close();main.innerHTML='<h1>À bientôt</h1>';btn('Revenir',()=>location.reload())});
const back=btn('← Menu principal',()=>{sub='';show()},$('menu'));$('menu').prepend(back);
const mo=new MutationObserver(show);for(const id of['menu','panel'])mo.observe($(id),{attributes:true,attributeFilter:['hidden']});show();
const intro=document.createElement('div');intro.id='intro';const c=document.createElement('canvas'),txt=document.createElement('div');intro.append(c,txt);document.body.append(intro);
const g=c.getContext('2d');c.width=960;c.height=540;const em=Array.from({length:150},()=>[Math.random()*960,Math.random()*540,.5+Math.random()*2.5]);let done=false;
(function draw(){if(done)return;requestAnimationFrame(draw);g.fillStyle='#0000';g.clearRect(0,0,960,540);const r=g.createLinearGradient(0,240,0,540);r.addColorStop(0,'#0000');r.addColorStop(1,'#5a1600');g.fillStyle=r;g.fillRect(0,0,960,540);
 g.fillStyle='#000';g.beginPath();g.moveTo(0,540);[[0,450],[180,380],[300,440],[450,270],[485,300],[520,268],[690,450],[820,390],[960,440],[960,540]].forEach(q=>g.lineTo(...q));g.fill();
 g.fillStyle='#ff9a30';for(const e of em){e[1]=(e[1]-e[2]*.8+540)%540;e[0]+=Math.sin(e[1]*.02)*.6;g.fillRect(e[0],e[1],e[2],e[2])}})();
const seq=['Il y a mille ans, le monde connaissait la nuit.','La peur enchaîna son gardien.','Les chaînes se brisent…'];let i=0,tm;
const end=()=>{if(done)return;done=true;clearTimeout(tm);intro.style.opacity=0;setTimeout(()=>intro.remove(),1400)};
(function next(){const n=document.createElement('div');intro.lastChild.replaceWith(n);if(i<seq.length){n.textContent=seq[i++];tm=setTimeout(next,3000)}else{n.innerHTML='<h1>AETHERIA</h1>Touchez pour commencer';n.style.animation='none'}})();
intro.onclick=end;}
