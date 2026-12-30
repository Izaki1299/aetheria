/* Dialogues façon anime : bras, tête et bouche des personnages, caméra sans obstacle.
   S'applique à l'histoire et aux conversations avec les villageois. */
'use strict';
(()=>{
const V=THREE.Vector3;
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#cine #dlg{padding:10px 14px}#cine #dlg p{margin:3px 0;line-height:1.35;min-height:2.7em}#cine #dlg small{font-size:.65rem;opacity:.6}
#emote{position:absolute;z-index:7;font:900 2.6rem Nunito,sans-serif;color:#fff;-webkit-text-stroke:5px #d8487a;paint-order:stroke;pointer-events:none;transform:translate(-50%,-50%);animation:emo .35s cubic-bezier(.2,2,.4,1) both}
@keyframes emo{from{scale:0;rotate:-30deg}}
#speed{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 40%,#fff0 0 4deg,#fff9 4.4deg,#fff0 5deg 11deg);mask:radial-gradient(circle at 50% 40%,#0000 35%,#000 70%);-webkit-mask:radial-gradient(circle at 50% 40%,#0000 35%,#000 70%)}
#speed.on{animation:spd .55s steps(6)}@keyframes spd{0%{opacity:.85}100%{opacity:0}}
/* cinématiques plein écran : bandes fines, sous-titres sans boîte */
#cine .bar,#chat .bar{height:5%!important}
#cine::after,#chat::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,#0000 55%,#0008),linear-gradient(#0000 68%,#000b)}
#cine #dlg,#chat .box{z-index:2;background:none;border:0;box-shadow:none;backdrop-filter:none;animation:none;text-align:center;bottom:calc(5% + 6px);width:min(760px,calc(100% - 32px))}
#cine #dlg b,#chat .box b{font:700 .95rem Cinzel,serif;letter-spacing:.16em;color:#e8c77a;text-shadow:0 2px 6px #000;display:inline-block;padding:0 22px 4px;border-bottom:1px solid;border-image:linear-gradient(90deg,#0000,#e8c77a,#0000) 1}
#cine #dlg p,#chat .box p{color:#fff;font-size:clamp(1rem,2.6vh,1.35rem);text-shadow:0 0 4px #000,0 2px 10px #000;min-height:2.8em}
#cine #dlg small{display:block;font-size:.6rem;opacity:.45}
#skip{z-index:3;background:#0006!important;border:1px solid #fff5;font-size:.75rem}
#chat .row{justify-content:center}#chat .row button{flex:0 1 220px;background:#000a;border:1px solid #e8c77a88}
#tourner{position:fixed;top:7%;left:50%;transform:translateX(-50%);z-index:1001;color:#fff;background:#000a;border-radius:99px;padding:6px 14px;font-size:.8rem;white-space:nowrap;pointer-events:none;animation:tour 4s forwards}
@keyframes tour{0%,70%{opacity:1}100%{opacity:0;visibility:hidden}}
/* vidéos sur tout l'écran */
#maya-cinema{padding:0!important;background:#000!important;gap:0!important}
#maya-cinema>h1,#maya-cinema>h2,#maya-cinema>p{display:none}
#maya-cinema-video{position:absolute;inset:0;width:100%!important;height:100%!important;max-height:none!important;object-fit:contain;border:0!important;border-radius:0!important}
#maya-cinema>div{position:absolute;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:2;margin:0!important}
#maya-cinema button{background:#0008!important;border:1px solid #fff6;font-size:.8rem}
`}));

/* ---------- gestes : [bras x,y,z, avant-bras x,y,z] côté gauche, le droit est le miroir ---------- */
const REPOS=[0,0,1.38,0,-.12,0];
const G={
  repos:[REPOS,REPOS],
  explique:[REPOS,[0,.9,1.25,0,-2,0]],
  ouvre:[[0,.5,1.15,0,-1.3,0],[0,.5,1.15,0,-1.3,0]],
  coeur:[REPOS,[0,-.9,1.25,0,-2,0]],
  vif:[[.9,0,1.2,0,-1.3,0],[.9,0,1.2,0,-1.3,0]],
  songe:[REPOS,[.5,0,1.3,0,-2.2,0]],
  serre:[[0,-.55,1.3,0,-1.2,0],[0,-.55,1.3,0,-1.2,0]]};
function choisir(ligne,i){
  if(/merci|pardon|aime|mère|peur|seule|promis|cœur|sommeil/i.test(ligne))return i%2?'coeur':'serre';
  if(/!/.test(ligne))return'vif';
  if(/\?/.test(ligne))return'songe';
  return['explique','ouvre','explique','serre'][i%4]}

/* ---------- bouche : on abaisse les sommets sous la ligne des lèvres ---------- */
const preparerBouche=function(racine){
  let interieur=null;const peaux=[];
  racine.traverse(n=>{if(!n.isMesh)return;const nom=[].concat(n.material)[0].name||'';
    if(/FaceMouth/.test(nom))interieur=n;else if(/Face_00_SKIN|Face_SKIN/.test(nom))peaux.push(n)});
  if(!interieur||!peaux.length)return null;
  const P=interieur.geometry.attributes.position,I=interieur.geometry.index,box=new THREE.Box3(),v=new THREE.Vector3();
  for(let i=0;i<I.count;i++)box.expandByPoint(v.fromBufferAttribute(P,I.getX(i)));
  const c=box.getCenter(new THREE.Vector3()),t=box.getSize(new THREE.Vector3()),parts=[];
  /* ligne des lèvres : le bord supérieur et le bord inférieur, tout juste séparés */
  let levre=-.0035;{const haut=[],bas=[];for(const n of peaux){const a=n.geometry.attributes.position,I=n.geometry.index,E=new Map();
    for(let i=0;i<I.count;i+=3)for(let j=0;j<3;j++){const u=I.getX(i+j),w=I.getX(i+(j+1)%3),k=Math.min(u,w)+'_'+Math.max(u,w),e=E.get(k);if(e)e.n++;else E.set(k,{n:1,u,w,o:I.getX(i+(j+2)%3)})}
    for(const e of E.values()){if(e.n!==1)continue;for(const q of[e.u,e.w]){const x=a.getX(q)-c.x,y=a.getY(q)-c.y;
      if(Math.abs(x)<.008&&y<-.0015&&y>-.0075&&a.getZ(q)<c.z+.01)(a.getY(e.o)>a.getY(q)?haut:bas).push([x,y])}}}
    for(const[x,y]of haut)if(bas.some(([u,v])=>Math.abs(u-x)<.0012&&y-v>.00015&&y-v<.0007)){levre=y-.00018;break}}
  for(const n of [interieur,...peaux]){
    const g=n.geometry.clone();n.geometry=g;const a=g.attributes.position,idx=g.index,vus=new Set(),liste=[];
    for(let i=0;i<idx.count;i++){const k=idx.getX(i);if(vus.has(k))continue;vus.add(k);
      const x=a.getX(k)-c.x,y=a.getY(k)-c.y-levre,z=a.getZ(k);
      if(n===interieur){if(y<0)liste.push([k,1,a.getX(k),a.getY(k),a.getZ(k)]);continue}
      const fx=Math.max(0,1-(x/(t.x*.75))**2),fz=z<box.min.z+t.z*.6?1:0;
      const fy=y>=0?0:y>-.008?1:Math.max(0,1-(-y-.008)/.028);
      if(fx*fy*fz>0)liste.push([k,fx*fy,a.getX(k),a.getY(k),a.getZ(k)]);
    }
    parts.push({a,liste});
  }
  let avant=0;
  return{c,t,levre,ouvrir(o){if(Math.abs(o-avant)<.02&&o!==0)return;avant=o;
    for(const{a,liste}of parts){for(const[k,f,x,y,z]of liste)a.setXYZ(k,x,y-o*.009*f,z);a.needsUpdate=true}}};
};
function corps(g){
  if(g.userData.acteur?.os.LUpperArm)return g.userData.acteur;
  const os={};let visage=false;
  g.traverse(n=>{const r=n.name.match(/^J_Bip_(?:([LRC])_)(UpperArm|LowerArm|Head)$/);if(r)os[(r[1]==='C'?'':r[1])+r[2]]=n;
    if(n.isMesh&&/FaceMouth/.test([].concat(n.material)[0].name)){visage=true;
      if(!n.userData.sombre){n.userData.sombre=true;n.material=[].concat(n.material)[0].clone();n.material.color.multiply(new THREE.Color(0xa85a62))}}});
  const a={os,bouche:visage?preparerBouche(g):null,cur:null};
  if(os.LUpperArm)g.userData.acteur=a;return a}

/* ---------- bouche de l'héroïne : lèvres peintes, on ajoute l'ouverture par-dessus, accrochée à la tête ---------- */
let levresHeros=null;
function boucheHeros(){
  if(levresHeros)return levresHeros;
  hero.updateMatrixWorld(true);
  const peaux=[];hero.traverseVisible(o=>{if(o.isSkinnedMesh)peaux.push(o)});if(!peaux.length)return null;
  const de=hero.localToWorld(new V(.001,1.95,1.2)),vers=hero.localToWorld(new V(.001,1.95,0)).sub(de).normalize();
  const r=new THREE.Raycaster(de,vers,0,2);r.camera=cam;const h=r.intersectObjects(peaux,false)[0];if(!h)return null;
  const poids=h.object.geometry.attributes.skinWeight,qui=h.object.geometry.attributes.skinIndex,i=h.face.a;let m=0;const val=(a,j)=>[a.getX,a.getY,a.getZ,a.getW][j].call(a,i);
  for(let j=1;j<4;j++)if(val(poids,j)>val(poids,m))m=j;
  const os=h.object.skeleton.bones[val(qui,m)];
  const b=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0x3a0710,side:THREE.DoubleSide}));
  b.position.copy(h.point).addScaledVector(vers,-.016);b.position.y+=.011;b.lookAt(de);scene.add(b);os.attach(b);
  b.userData.base=b.scale.clone();b.visible=false;return levresHeros=b}
function parlerHeros(o){
  const b=o?boucheHeros():levresHeros;if(!b)return;b.visible=o>.12;
  const e=b.userData.base;b.scale.set(e.x*.0125,e.y*.0072*o,e.z)}

/* ---------- état de la conversation en cours ---------- */
let S=null;
const rayon=new THREE.Raycaster(),tmp=new V(),camV=new V(),viseV=new V();
function ouvrir(cle,npc){
  fermer();
  S={cle,npc,plan:'',geste:'repos',pas:-1,parle:false,qui:'npc',masques:[],persos:[],t:0,vu:0,bouge:0,
     emote:null,speed:Object.assign(document.createElement('div'),{id:'speed'})};
  $('game').append(S.speed);tourner()}
function fermer(){if(!S)return;S.emote?.remove();S.speed.remove();
  const a=S.npc.userData.acteur;if(a){a.bouche?.ouvrir(0);a.os.Head?.rotation.set(0,0,0);a.cur=null}
  parlerHeros(0);cam.fov=60;cam.updateProjectionMatrix();S=null}
function tete(qui){
  if(qui==='hero')return new V(hero.position.x,hero.position.y+2.12,hero.position.z);
  const o=corps(S.npc).os.Head;
  if(o){S.npc.updateMatrixWorld(true);const p=o.getWorldPosition(new V());p.y+=.1;return p}
  return new V(S.npc.position.x,S.npc.position.y+1.95,S.npc.position.z)}

/* objets qui cachent le visage (colonnes, arbres, murs) : masqués le temps du plan */
const dansSujet=o=>{for(;o;o=o.parent)if(o===hero||o===S.npc)return true;return false};
function cacher(points){
  const liste=[];scene.traverseVisible(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!dansSujet(o))liste.push(o)});
  const out=new Set();
  for(const p of points){const d=p.distanceTo(cam.position);rayon.set(cam.position,tmp.copy(p).sub(cam.position).normalize());rayon.near=.05;rayon.far=d-.25;rayon.camera=cam;
    for(const h of rayon.intersectObjects(liste,false)){if(h.object.geometry.boundingSphere?.radius<60)out.add(h.object)}}
  S.masques=[...out]}
function passants(){
  S.persos=scene.children.filter(o=>{if(o===hero||o===S.npc||o===cam)return false;if(o.position.distanceTo(S.npc.position)>30)return false;
    let s=false;o.traverse(n=>{if(n.isSkinnedMesh)s=true});return s})}

/* ---------- plein écran (comme un jeu) : demandé dès qu'on lance le jeu, l'histoire ou une discussion ---------- */
function pleinEcran(){
  const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;
  if(!f||document.fullscreenElement||document.webkitFullscreenElement)return;
  try{Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch(e){}}
addEventListener('click',e=>{const b=e.target.closest?.('button');
  if(b&&(b.matches('#play,#storyBtn,[data-a=play],[data-a=story],#maya-cinematics')||/Histoire|Recommencer/.test(b.textContent)))pleinEcran()},true);
let conseille=false;
function tourner(){if(conseille||innerWidth>=innerHeight)return;conseille=true;
  const t=Object.assign(document.createElement('div'),{id:'tourner',textContent:'⟳ Tourne ton téléphone pour le grand écran'});document.body.append(t);setTimeout(()=>{t.remove();conseille=false},4200)}

/* ---------- mise en scène : appelée à chaque image ---------- */
function scenariser(cle,npc,qui,ligne,parle,i,dt){
  if(!S||S.cle!==cle){ouvrir(cle,npc)}
  const plan=i+':'+qui+':'+ligne.length,neuf=plan!==S.plan;
  if(neuf){S.plan=plan;S.t=0;S.geste=choisir(ligne,i);S.emote?.remove();S.emote=null;passants();
    if(/!/.test(ligne)){S.speed.classList.remove('on');void S.speed.offsetWidth;S.speed.classList.add('on')}}
  S.t+=dt;if((S.vu+=dt)>.5){S.vu=0;passants()}S.qui=qui==='hero'?'hero':'npc';S.parle=parle;
  const moi=tete(S.qui),autre=tete(S.qui==='hero'?'npc':'hero');
  const dir=autre.clone().sub(moi).setY(0).normalize(),cote=new V(-dir.z,0,dir.x).multiplyScalar(S.qui==='hero'?-1:1);
  const el=R.domElement,asp=el.clientWidth/el.clientHeight,fov=asp<1?52:36,tg=Math.tan(fov*Math.PI/360);
  const large=i===0&&S.t<2.6,serre=!large&&(i%2===1||/[!…]/.test(ligne));
  let dist;
  if(large){const m=moi.clone().add(autre).multiplyScalar(.5);dist=Math.max(5,2.4/(tg*asp));
    camV.copy(m).addScaledVector(cote,dist);camV.y=m.y+.3;viseV.copy(m);viseV.y-=dist*tg*.3}
  else{const h=S.qui==='hero';dist=(h?(serre?1.8:2.2):(serre?2.3:3.1))*(asp>1.2?.82:1)-Math.min(.22,S.t*.05);
    camV.copy(moi).addScaledVector(dir,dist).addScaledVector(cote,serre?.45:.9);camV.y=moi.y+(serre?-.12:.02);
    camV.addScaledVector(cote,(Math.min(S.t,6)-3)*(i%2?.07:-.07));
    viseV.copy(moi);viseV.y-=dist*tg*(h?.24:serre?.34:.42)}
  const change=cam.position.distanceTo(camV)>.6;
  cam.position.copy(camV);cam.lookAt(viseV);cam.fov=fov;cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const mode=plan+(large?'L':'');
  if(change||S.vuPlan!==mode){S.vuPlan=mode;const b=moi.clone();b.y-=.55;
    cacher([moi,b,moi.clone().addScaledVector(cote,.3),moi.clone().addScaledVector(cote,-.3),...(large?[autre,autre.clone().setY(autre.y-.6)]:[])])}
  /* bulle d'émotion au-dessus de la tête */
  if(!S.emote&&S.t>.15&&S.t<.4&&!large){const e=/\?/.test(ligne)?'?':/!/.test(ligne)?'!':/…/.test(ligne)?'…':'';
    if(e){const p=moi.clone().addScaledVector(cote,-.28);p.y+=.22;p.project(cam);
      S.emote=gEl('div',{id:'emote',textContent:e});S.emote.style.left=Math.min(92,Math.max(8,(p.x+1)*50))+'%';S.emote.style.top=Math.min(45,Math.max(14,(1-p.y)*50))+'%'}}
  if(S.emote&&S.t>1.8){S.emote.remove();S.emote=null;S.t=1.8}
}

/* poses à 12 images par seconde, comme un épisode animé */
function jouer(){
  const a=corps(S.npc),o=a.os;if(!o.LUpperArm)return;
  const pas=Math.floor(time*12);
  if(pas!==a.pas||!a.cur){
    a.pas=pas;const actif=S.qui==='npc'&&S.t>.12,cible=G[actif?S.geste:'repos'];
    a.cur=a.cur||[REPOS.slice(),REPOS.slice()];
    for(let c=0;c<2;c++)for(let j=0;j<6;j++)a.cur[c][j]+=(cible[c][j]-a.cur[c][j])*.42;
    const dit=actif&&S.parle;
    a.beat=dit?Math.sin(pas*.9)*.11:0;
    a.tete=[dit?Math.sin(pas*.55)*.06:0,Math.sin(pas*.13)*.05,actif?Math.sin(pas*.21)*.07:Math.sin(pas*.08)*.03];
    a.levres=dit?[.15,.75,.4,.95,.1,.6,.85,.3][(pas*3+(pas>>2))%8]:0}
  ['L','R'].forEach((k,c)=>{const p=a.cur[c],s=c?-1:1,f=a.cur[c][4]<-.6?a.beat:0;
    o[k+'UpperArm'].rotation.set(p[0],s*p[1],s*p[2]);
    o[k+'LowerArm']?.rotation.set(p[3],s*(p[4]+f),s*p[5])});
  o.Head?.rotation.set(...a.tete);
  a.bouche?.ouvrir(a.levres)}

/* héroïne : gestes discrets (son modèle ne supporte pas de grands mouvements de bras) */
const repos0=RIG.repos;
RIG.repos=(t,ph)=>{const p=repos0(t,ph);
  if(S&&ph===undefined){const dit=S.qui==='hero'&&S.parle,q=Math.floor(time*12)/12;
    p.teteX+=dit?Math.sin(q*7)*.07:0;p.teteY=S.qui==='hero'?Math.sin(q*1.6)*.1:0;
    p.brR+=dit?-.12-Math.sin(q*3)*.04:0;p.brL+=dit?Math.sin(q*2.3)*.04:0;p.buste+=Math.sin(q*2)*.012}
  return p};

const rendu=composer.render.bind(composer);
composer.render=(...x)=>{
  if(S&&!cine&&!chat)fermer();
  if(!S)return rendu(...x);
  jouer();
  parlerHeros(S.qui==='hero'&&S.parle?[.2,.8,.45,1,.1,.65,.9,.3][(Math.floor(time*12)*3)%8]:0);
  const off=[];for(const o of[...S.masques,...S.persos,hand])if(o&&o.visible){o.visible=false;off.push(o)}
  rendu(...x);
  for(const o of off)o.visible=true};

/* ---------- histoire ---------- */
dialogueTick=function(dt){
  const d=cine,[who,line]=d.lines[d.i];d.t+=dt;d.n=Math.min(line.length,d.n+dt*42);d.text.textContent=line.slice(0,Math.floor(d.n));
  armR.rotation.x=armL.rotation.x=0;
  scenariser(d,CAST[d.npc].g,who,line,d.n<line.length,d.i,dt)};

/* ---------- villageois ---------- */
chatTick=function(dt){if(!chat)return;const c=chat;
  for(const k in keys)keys[k]=0;
  c.n=Math.min(c.full.length,c.n+dt*42);c.text.textContent=c.full.slice(0,Math.floor(c.n));
  armR.rotation.x=armL.rotation.x=0;
  if(c.dit!==c.full){c.dit=c.full;c.no=(c.no??-1)+1}
  scenariser(c,c.f.g,c.speaker==='hero'?'hero':'npc',c.full,c.n<c.full.length,c.no,dt)};
})();
