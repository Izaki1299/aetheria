/* Aetheria : grands décors, rendu amélioré et nouveaux chapitres */
'use strict';
{
const rock=mat(0x6a6478,{roughness:.9,map:grain,flatShading:true}),moss=mat(0x4f8a48,{roughness:1,flatShading:true}),bark=mat(0x5a4038,{roughness:.95,map:grain});
const leaf=mat(0x7fe8c8,{emissive:0x2aa890,emissiveIntensity:.7,flatShading:true}),rune=glow(0x8fdcff,2.2);
const fx=(frag,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:{time:U.time,night:U.night},transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:'uniform float time;varying vec2 v;void main(){v=uv;vec3 p=position;p.y+=sin(p.x*.012+time*.3)*12.*step(300.,length(p.xz));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform float time,night;varying vec2 v;void main(){'+frag+'}'},o));
/* aurores boréales */
const aur=fx('float b=sin(v.x*90.+sin(v.x*23.+time*.4)*4.)*.5+.5;vec3 c=mix(vec3(.1,1.,.6),vec3(.55,.25,1.),v.y);float a=smoothstep(0.,.15,v.y)*(1.-v.y)*(.35+.65*b);gl_FragColor=vec4(c,a*(.12+.6*night));',{blending:THREE.AdditiveBlending,fog:false});
for(const[r,y]of[[1300,330],[1500,420]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,260,160,1,true),aur);m.position.y=y;m.frustumCulled=false;scene.add(m)}
/* îles flottantes et cascades */
const fall=fx('float s=sin(v.x*40.)*.5+.5;float f=fract(v.y*5.+time*.9+s*2.);gl_FragColor=vec4(.75,.92,1.,(.25+.5*f*s)*smoothstep(0.,.5,v.y));');
const isles=[[-190,115,-210,30],[240,140,-90,38],[-270,95,170,24],[170,100,260,28],[0,175,-520,55],[-430,130,-60,34],[430,120,60,30]].map(([x,y,z,r])=>{
  const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
  const add=(geo,m,a,b,c)=>{const o=new THREE.Mesh(geo,m);o.position.set(a,b,c);o.castShadow=m!==fall;g.add(o);return o};
  const c=new THREE.ConeGeometry(r,r*1.7,11,5);rough(c,.35);add(c,rock,0,-r*.85,0).rotation.x=Math.PI;
  add(cyl(r*1.04,r,3,11),moss,0,1,0);
  for(let i=0;i<7;i++){const a=i*2.4,d=r*(.2+i*.1);add(cyl(.4,.7,6,6),bark,Math.cos(a)*d,5,Math.sin(a)*d);add(new THREE.IcosahedronGeometry(3+i%3,1),leaf,Math.cos(a)*d,10,Math.sin(a)*d)}
  add(new THREE.OctahedronGeometry(r*.14),rune,0,r*.55,0);
  add(new THREE.PlaneGeometry(r*.3,y,1,1),fall,0,-y/2+1,r*1.03);
  return g});
/* arbre-monde */
{const x=60,z=430,y=Math.max(H(x,z),SEA)-3;mesh(cyl(7,16,110,14),bark,x,y+55,z);
for(let i=0;i<9;i++){const a=i*.7,m=mesh(cyl(1,3,48,7),bark,x+Math.cos(a)*18,y+85+i*3,z+Math.sin(a)*18);m.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9)}
for(let i=0;i<40;i++){const a=i*2.4,d=8+i*1.2;mesh(new THREE.IcosahedronGeometry(11+i%5*2,1),leaf,x+Math.cos(a)*d,y+132-d*.5+i%4*4,z+Math.sin(a)*d)}}
/* arches anciennes sur les routes */
for(const q of ZONES)for(const t of[.14,.3,.46]){const x=q.x*t,z=q.z*t,y=H(x,z);if(y<SEA+1)continue;
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.atan2(q.x,q.z);scene.add(g);
  for(const[geo,m,a,b]of[[cyl(.9,1.3,13,8),rock,-7,5.5],[cyl(.9,1.3,13,8),rock,7,5.5],[new THREE.TorusGeometry(7,.9,8,24,Math.PI),rock,0,12],[new THREE.OctahedronGeometry(1.1),rune,0,19]]){const o=new THREE.Mesh(geo,m);o.position.set(a,b,0);o.castShadow=true;g.add(o)}}
/* lucioles autour de l'héroïne */
const pos=new Float32Array(1200).map((_,i)=>i%3===1?Math.random()*14:(Math.random()-.5)*70),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const motes=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffe6a0,size:.22,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));motes.frustumCulled=false;scene.add(motes);
/* reflets d'environnement (PBR) */
const pm=new THREE.PMREMGenerator(R),envS=new THREE.Scene();envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,12),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor;varying vec3 d;void main(){float h=normalize(d).y;gl_FragColor=vec4(h>0.?mix(hor,top,h):hor*.35,1.);}'})));
let env;const relight=()=>{if(env)env.dispose();env=pm.fromScene(envS);scene.environment=env.texture;hemi.intensity*=.6;scene.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=.4})};
const baseSky=setSky;setSky=i=>{baseSky(i);relight()};setSky(look.sky);
/* rayons du soleil (mode « Élevés ») */
const rays=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},sp:{value:new THREE.Vector2()},k:{value:0}},vertexShader:THREE.CopyShader.vertexShader,
  fragmentShader:'uniform sampler2D tDiffuse;uniform vec2 sp;uniform float k;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb,s=vec3(0.);vec2 u=vUv,d=(sp-vUv)/32.;float w=1.;for(int i=0;i<32;i++){u+=d;vec3 t=texture2D(tDiffuse,u).rgb;s+=t*smoothstep(.7,1.,dot(t,vec3(.33)))*w;w*=.94;}gl_FragColor=vec4(c+s*k*.07,1.);}'});
composer.insertPass(rays,2);
const sp=new THREE.Vector3(),fwd=new THREE.Vector3();
(function tick(){requestAnimationFrame(tick);const t=U.time.value;
  isles.forEach((g,i)=>g.position.y+=Math.sin(t*.4+i*2)*.012);
  motes.position.set(hero.position.x,hero.position.y+Math.sin(t*.5),hero.position.z);motes.rotation.y=t*.02;
  cam.getWorldDirection(fwd);const face=fwd.dot(U.sunDir.value);sp.copy(U.sunDir.value).multiplyScalar(1000).add(cam.position).project(cam);
  rays.uniforms.sp.value.set(sp.x*.5+.5,sp.y*.5+.5);rays.uniforms.k.value=Math.max(0,face)*(1-.7*U.night.value)})();

/* ---------- histoire : nouveaux chapitres ---------- */
const h=t=>L('hero',t),e=t=>L('elya',t),n=t=>L('nyx',t),k=t=>L('kaela',t);
const more=(a,s,lines)=>ACTS[a].steps[s].lines.push(...lines);
more(0,2,[h('Si elles ont peur, qu\'est-ce qui peut bien effrayer une ombre ?'),e('…Je t\'ai préparé du pain pour la route. Ne me demande pas le reste ce soir.'),h('Il n\'y a pas de « ce soir », Elya.'),e('Non. Il n\'y en a plus depuis très longtemps.')]);
more(1,2,[k('Ta mère s\'asseyait juste là. Elle chantait à la montagne, faux, très faux.'),h('Elle chantait faux ?'),k('Affreusement. La neige en tombait des branches. Et le colosse, lui, se calmait.')]);
more(3,0,[h('Avant les chaînes, une question. Toi, tu la connaissais, n\'est-ce pas ?'),n('Aline ? Elle me volait mes champignons et me laissait des poèmes en échange.'),n('De très mauvais poèmes. Je les ai tous gardés.')]);
const A=(t,name,steps,unlock)=>({t,n:name,steps,unlock});
const veille=A('Chapitre caché','La maison qui ne ferme pas les yeux',[
  talk('elya',[e('Avant de partir, regarde le village. Personne ne dort vraiment, ici.'),e('Le boulanger pétrit sans fin. Les enfants ne savent pas ce qu\'est un rêve.'),h('Et toi, Elya ?'),e('Moi, je ferme les volets et je fais semblant. Ta mère riait de moi.'),e('Attends… des loups de givre sur la route. Ils ne descendent jamais si bas !')]),
  {type:'kill',text:'Repousse la meute descendue des Pics',list:[['loup',-48,-44],['loup',-60,-30],['givre',-52,-62],['loup',-38,-58]]},
  talk('elya',[h('Ils avaient du gel sur les pattes, comme des bracelets.'),e('Comme des chaînes.'),h('Quelque chose là-haut souffre, et ça déborde jusqu\'ici.'),e('Alors monte. Mais reviens. J\'ai déjà attendu une Veilleuse qui n\'est pas revenue.')])]);
const lettre=A('Interlude','La lettre d\'Aline',[
  talk('nyx',[n('Assieds-toi. Ta mère m\'a confié une lettre. À ouvrir quand tu douterais.'),h('Tu la gardes depuis tout ce temps ?'),n('Je suis sorcière, pas factrice. Écoute.'),n('« Ma Lyséa. Je t\'écris pendant que tu fais semblant de dormir. »'),n('« J\'ai entendu la voix sous le sceau. Elle ne menace pas. Elle pleure. »'),n('« Si je n\'y arrive pas, ne finis pas mon travail par devoir. Choisis. »'),h('…'),n('Ne pleure pas sur mes champignons, ils sont déjà assez salés.'),h('Les ombres reviennent. Vers le village.'),n('La citadelle a senti que tu hésites. Cours !')]),
  {type:'kill',text:'Défends le village pendant l\'assaut',list:[['follet',-24,26],['slime',26,28],['fee',-34,-6],['fee',36,4],['loup',4,-48],['diablotin',-6,42]]},
  talk('elya',[e('Ils sont tous sains et saufs. Le boulanger a assommé une ombre avec sa pelle.'),h('Elya, j\'ai lu la lettre. Tu savais ?'),e('Je l\'ai vue l\'écrire. J\'avais peur que tu partes comme elle.'),h('Je pars. Mais cette fois, c\'est mon choix.'),e('Alors je garderai la lumière allumée. Juste le temps qu\'il faudra.')])]);
ACTS.splice(1,0,veille);ACTS.splice(5,0,lettre);
/* épilogue avant le générique */
ACTS[ACTS.length-1].steps.splice(-1,0,
  talk('ondine',[L('ondine','Écoute ! Le lac chante. Il se souvient encore de l\'air.'),h('C\'est la chanson de ma mère. En juste.'),L('ondine','Le Léviathan fait les basses. Il ronfle.')]),
  talk('nyx',[n('Première nuit, et je ne trouve plus mes chaussures. Quelle invention.'),h('Tu vas enfin dormir ?'),n('Peut-être. Garde la lettre. La dernière page est blanche : elle est pour toi.')]),
  talk('elya',[e('Le boulanger s\'est endormi sur sa pâte. Il sourit.'),h('Et toi ?'),e('J\'ai laissé les volets ouverts.'),h('Alors bonne nuit, Elya.'),e('Bonne nuit… Je ne l\'avais jamais dit à personne.')]));
/* anciennes sauvegardes : on replace le joueur au bon chapitre */
try{if(!localStorage.getItem('aetheria-v2')){if(story.a||story.s){story.a=[0,2,3,4,6,7,8][story.a]??8;saveStory()}localStorage.setItem('aetheria-v2','1')}}catch(e){}
/* le ciel suit l'histoire */
const mood=[0,1,1,2,2,2,3,3];
const sk=()=>{const i=mood[story.a]??3;look.sky=i;setSky(i)};
const sa=showAct;showAct=()=>{sk();sa()};
}
