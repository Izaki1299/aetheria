/* Aetheria : mode histoire, bâtiments, boss, sorts et générique */
'use strict';
const gEl=(tag,attr,parent)=>{const e=document.createElement(tag);Object.assign(e,attr);(parent||$('game')).append(e);return e};
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#cine{position:absolute;inset:0;z-index:6;pointer-events:auto;cursor:pointer}
#cine .bar{position:absolute;left:0;right:0;height:9%;background:#000;animation:barIn .5s ease}
#cine .top{top:0}#cine .bot{bottom:0}
@keyframes barIn{from{height:0}}
#dlg{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(9% + 12px);width:min(720px,calc(100% - 24px));box-sizing:border-box;background:linear-gradient(#14163ae8,#0b0c24f2);border:1px solid #ffd27a88;border-radius:14px;padding:14px 18px}
#dlg b{font:700 1.15rem Cinzel,serif;color:var(--gold);display:block}
#dlg p{margin:6px 0 0;color:var(--text);font-size:1rem;min-height:3em}
#dlg small{color:var(--muted)}
#skip{position:absolute;top:calc(9% + 8px);right:12px}
#card{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;text-shadow:0 3px 18px #000;padding:16px}
#card h1{font-size:clamp(1.6rem,6vw,3.4rem)}#card div{font-weight:800;letter-spacing:.2em;text-transform:uppercase}
#card.on{animation:cardIn 3.6s ease both}
@keyframes cardIn{0%,100%{opacity:0;transform:scale(.96)}18%,80%{opacity:1;transform:none}}
#quest{position:absolute;top:10px;left:50%;transform:translateX(-50%);max-width:min(380px,calc(100% - 450px));min-width:190px;background:var(--panel);border-left:3px solid var(--gold);border-radius:8px;padding:6px 12px;font-size:.8rem;text-align:center}
#quest b{color:var(--gold);display:block}
#quest button{font-size:.7rem;padding:4px 8px;margin-top:4px}
#bossbar{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:min(520px,60%);text-align:center;font:700 1rem Cinzel,serif;text-shadow:0 2px 6px #000}
#bossbar i{display:block;height:14px;margin-top:4px;background:#000a;border:2px solid #ffd27a;border-radius:8px;overflow:hidden}
#bossbar i s{display:block;height:100%;background:linear-gradient(90deg,#7a1cff,#ff3a6a)}
#credits{position:absolute;inset:0;z-index:20;background:#05060f;overflow:hidden;text-align:center}
#credits .roll{position:absolute;left:0;right:0;top:100%;animation:roll 34s linear forwards}
@keyframes roll{to{top:-190%}}
@media(prefers-reduced-motion:reduce){#credits .roll{animation:none;top:0;overflow:auto;bottom:0}}
#credits h2{font-size:.9rem;margin-top:60px}#credits strong{display:block;font:700 1.7rem Cinzel,serif;color:var(--gold)}
#credits button{position:absolute;right:12px;bottom:12px}
#game.incine #hud>*{visibility:hidden}
#act-cine{position:absolute;inset:0;z-index:8;pointer-events:none;color:#fff;overflow:hidden;background:linear-gradient(180deg,#05071488 0%,transparent 34%,transparent 62%,#050714b8 100%)}
#act-cine .cine-kicker{position:absolute;top:13%;left:7%;font:700 .78rem Cinzel,serif;letter-spacing:.34em;text-transform:uppercase;color:#ffd98b;text-shadow:0 2px 12px #000}
#act-cine .cine-caption{position:absolute;left:7%;right:7%;bottom:15%;font:600 clamp(1.05rem,2.4vw,1.8rem) Cinzel,serif;line-height:1.45;text-shadow:0 3px 14px #000;max-width:980px;opacity:0;transform:translateY(12px);transition:opacity .55s,transform .55s}
#act-cine .cine-caption.on{opacity:1;transform:none}
#act-cine .cine-progress{position:absolute;left:7%;right:7%;bottom:8%;height:2px;background:#ffffff35}
#act-cine .cine-progress i{display:block;width:0;height:100%;background:#ffd27a;box-shadow:0 0 12px #ffd27a}
#act-cine .cine-skip{position:absolute;right:5%;top:12%;pointer-events:auto;background:#11182acc;border:1px solid #ffffff66;color:white;border-radius:20px;padding:8px 15px}
#act-cine:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 48%,#0005 100%)}
#powers{display:grid;grid-template-columns:repeat(3,58px)}
#menu #storyBtn{width:100%;margin-top:16px;font:700 1.25rem Cinzel,serif;padding:14px;background:linear-gradient(90deg,#8a4fe0,#ff6fa8)}
@media(max-width:700px){#quest{top:auto;bottom:250px;max-width:70%}#bossbar{top:200px;width:70%}}
`}));

/* ---------- état ---------- */
const story={on:false,a:0,s:0,enemies:[],boss:null,lock:false};
try{const v=JSON.parse(localStorage.getItem('aetheria-story'));if(v){story.a=v.a|0;story.s=v.s|0}}catch(e){}
const saveStory=()=>{try{localStorage.setItem('aetheria-story',JSON.stringify({a:story.a,s:story.s}))}catch(e){}};
if(look.voice===undefined)look.voice=0;

/* ---------- bâtiments ---------- */
const colliders=[];
const stoneW=mat(0xb8b0a0,{roughness:.9,map:grain}),plaster=mat(0xe9dcc0,{roughness:.95,map:grain}),wood=mat(0x5a3b26,{roughness:.9,map:grain});
const roofs=[0x8a2f3a,0x2f4f8a,0x3f6a4a].map(c=>mat(c,{roughness:.7,map:grain,flatShading:true}));
const winM=mat(0xffd890,{emissive:0xffb040,emissiveIntensity:1.1}),darkStone=mat(0x2b2535,{roughness:.85,map:grain});
function tower(x,z,r,h,m,cap){const y=H(x,z)-.5;mesh(cyl(r*.85,r,h,16),m,x,y+h/2,z);mesh(new THREE.ConeGeometry(r*1.25,r*2.2,16),cap,x,y+h+r*1.1,z);mesh(cyl(r*1.05,r*1.05,.8,16),m,x,y+h,z);
  for(let i=1;i<4;i++)for(let k=0;k<4;k++){const a=k*1.57+i*.4,rr=r*(1-.15*i/4)+.02;const w=mesh(box(.5,1.1,.12),winM,x+Math.sin(a)*rr,y+h*i/4,z+Math.cos(a)*rr);w.rotation.y=a}colliders.push([x,z,r+.4])}
function lamp(x,z){const y=H(x,z);mesh(cyl(.08,.12,3,8),wood,x,y+1.5,z);mesh(ball(.28),winM,x,y+3.1,z)}
for(let i=0;i<5;i++){lamp(-6,22+i*13);lamp(6,22+i*13)}
{const y=H(0,56);mesh(cyl(4,4.3,.9,24),stoneW,0,y+.4,56);mesh(cyl(3.4,3.4,.2,24),mat(0x2aa8d8,{roughness:.1,metalness:.3}),0,y+.82,56);mesh(cyl(.6,.9,3,12),stoneW,0,y+2,56);mesh(new THREE.OctahedronGeometry(.9),glow(0x7ff6ff,1.4),0,y+4.4,56);colliders.push([0,56,4.4])}

/* ruines près de chaque portail de région */
ZONES.forEach(q=>{const x=q.x+q.arr[0],z=q.z+q.arr[1];for(let i=0;i<7;i++){const a=i*.9+.4,px=x+Math.cos(a)*16,pz=z+Math.sin(a)*16;if(H(px,pz)<SEA+1)continue;const h=2+(i*37%5);mesh(cyl(.55,.7,h,8),stoneW,px,H(px,pz)+h/2-.3,pz);colliders.push([px,pz,.9])}});
/* citadelle de la nuit et arène */
const ARENA={x:0,z:-620,r:60};
{const y=H(ARENA.x,ARENA.z);mesh(cyl(ARENA.r,ARENA.r+3,1,72),darkStone,ARENA.x,y-.45,ARENA.z).castShadow=false;
  for(const r of[18,34,50]){const t=mesh(new THREE.TorusGeometry(r,.12,6,96),glow(0x8a3aff,1.4),ARENA.x,y+.1,ARENA.z);t.rotation.x=Math.PI/2}
  for(let i=0;i<16;i++){const a=i/16*6.283,x=ARENA.x+Math.cos(a)*58,z=ARENA.z+Math.sin(a)*58;if(Math.sin(a)>.9)continue;const h=10+(i%3)*4;mesh(cyl(.9,1.4,h,6),darkStone,x,y+h/2,z);mesh(new THREE.OctahedronGeometry(1),glow(0xb060ff,1.6),x,y+h+1.4,z).scale.y=2;colliders.push([x,z,1.7])}
  for(const s of[-1,1]){tower(s*45,-692,7,44,darkStone,roofs[0]);tower(s*20,-700,5,34,darkStone,roofs[0])}
  mesh(box(34,22,6),darkStone,0,y+11,-702);mesh(box(9,13,.5),glow(0x5a1aaa,1.2),0,y+6.5,-698.8)}

/* ---------- visages animés (parole et clignement) ---------- */
function makeFaces(iris){drawFace(iris);
  const copy=fn=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.drawImage(faceC,0,0,1024,512);if(fn)fn(g);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
  const oval=(g,x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
  return{base:copy(),
    open:copy(g=>{oval(g,256,357,22,13,'#ffe6d8');oval(g,256,356,9,9,'#7a2638');oval(g,256,361,6,3,'#f08890')}),
    blink:copy(g=>{for(const s of[-1,1]){const x=256+s*62;oval(g,x+s*5,278,54,42,'#ffe6d8');g.strokeStyle='#2b1220';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(x-s*34,284);g.quadraticCurveTo(x+s*4,306,x+s*40,280);g.stroke()}})}}

/* ---------- personnages ---------- */
const CAST={
  hero:{n:'Lyséa',pitch:1.15},
  elya:{n:'Elya, prêtresse de l\'aurore',pitch:1.0,look:[4,1,0,-1,4],iris:'#8a4fe0',at:[0,7]},
  kaela:{n:'Kaëla, sentinelle du givre',pitch:.85,look:[0,0,2,-1,3],iris:'#2aa8e0',at:[-506,-343]},
  ondine:{n:'Ondine, gardienne du lac',pitch:1.3,look:[2,3,1,-1,0],iris:'#16a070',at:[494,-283]},
  nyx:{n:'Nyx, sorcière sylvestre',pitch:.95,look:[3,3,0,-1,1],iris:'#c8324e',at:[-494,375]},
  rhea:{n:'Rhéa, renarde des cendres',pitch:1.2,look:[1,2,1,-1,2],iris:'#d9901c',at:[494,330]}};
for(const k in CAST){const c=CAST[k];if(k==='hero')continue;
  c.faces=makeFaces(c.iris);const g=avatar(c.look);
  const body_=g.children[0];body_.rotation.set(0,0,0);body_.position.set(0,0,0);
  c.mat=new THREE.MeshBasicMaterial({map:c.faces.base,toneMapped:false,color:0xeeeeee});
  g.traverse(o=>{if(o.isMesh&&o.material===faceM)o.material=c.mat});
  for(const n of['head','armL','armR','legL','legR']){c[n]=g.getObjectByName(n);if(n!=='head')c[n].rotation.x=0}
  g.position.set(c.at[0],H(...c.at),c.at[1]);c.g=g}
apply();
for(const k of['head','armL','armR'])CAST.hero[k]={head,armL,armR}[k];

/* ---------- script ---------- */
const L=(who,text)=>[who,text];
const talk=(npc,lines)=>({type:'talk',npc,lines});
const boss=(o,intro,last)=>Object.assign(o,{intro,last});
const ACTS=[
{t:'Acte I',n:'La nuit qui frappe à la porte',steps:[
  talk('elya',[L('elya','Lyséa… tu ouvres enfin les yeux. Tu dormais au pied de l\'autel depuis que le ciel s\'est fendu.'),L('hero','Je me souviens d\'une voix. Elle m\'appelait par mon nom, et elle avait l\'air de souffrir.'),L('elya','Écoute-moi bien. Il y a mille ans, Aetheria avait un jour et une nuit. Puis les hommes ont pris peur du noir.'),L('elya','Les premières Veilleuses ont enchaîné le gardien de la nuit, Noctharion, sous quatre sceaux. Depuis, l\'aurore ne s\'éteint jamais.'),L('hero','Et les sceaux cèdent.'),L('elya','Oui. Ta mère les a tenus jusqu\'à son dernier souffle. Aujourd\'hui, c\'est toi la Veilleuse.'),L('hero','Alors je les réparerai. Comme elle.'),L('elya','Commence par ces ombres. Elles s\'approchent du village.')]),
  {type:'kill',text:'Protège le village des ombres',list:[['slime',-30,12],['slime',34,8],['follet',-36,-18],['slime',38,-22],['follet',0,-44]]},
  talk('elya',[L('elya','Tu te bats comme elle. Mais ces créatures ne sont que les miettes d\'un cauchemar.'),L('hero','Elles fuyaient quelque chose, Elya. Elles avaient peur.'),L('elya','Peur ? … Va aux Pics enneigés. La sentinelle Kaëla garde le premier sceau.')])]},
{t:'Acte II',n:'Le premier mensonge',steps:[
  talk('kaela',[L('kaela','La fille d\'Aline. Tu as son regard. Elle aussi voulait tout savoir.'),L('hero','Je viens renforcer le sceau du givre.'),L('kaela','Il n\'y a plus de sceau. Le colosse Hrimnir l\'a avalé pour le protéger, et la chaîne lui a gelé le cœur.'),L('hero','La chaîne ? Un sceau ne devrait pas faire de mal.'),L('kaela','Celui-là, si. Sauve-le. Les questions viendront après.')]),
  boss({type:'mini',text:'Libère Hrimnir, le colosse de givre',name:'Hrimnir',title:'Le colosse au cœur gelé',model:'yeti',at:[-485,-395],hp:90,attacks:['wave','volley'],color:0x8fe0ff},['QUI… MARCHE… SUR MA NEIGE ?','FROID ! LA CHAÎNE… BRÛLE DE FROID !'],'…merci… petite flamme…'),
  talk('kaela',[L('kaela','Il respire. Prends ce fragment, sa magie fera rebondir tes traits d\'un ennemi à l\'autre.'),L('hero','Il a dit que la chaîne le brûlait. D\'où vient-elle, cette chaîne ?'),L('kaela','Elle part de la citadelle. Elle est attachée à Noctharion… et elle le brûle aussi.')])],unlock:'ricochet'},
{t:'Acte III',n:'La berceuse oubliée',steps:[
  talk('ondine',[L('ondine','Autrefois, quand la nuit tombait, le lac chantait pour endormir les enfants.'),L('hero','Et maintenant ?'),L('ondine','Sans nuit, plus de sommeil profond, plus de rêves. Le Léviathan n\'a pas dormi depuis mille ans.'),L('ondine','Sa fatigue est devenue de la rage. Si tu peux, ne le tue pas.'),L('hero','Je vais lui offrir un peu de repos.')]),
  boss({type:'mini',text:'Apaise le Léviathan d\'azur',name:'Léviathan d\'azur',title:'Celui qui ne dort jamais',model:'serpent',at:[520,-292],hp:120,attacks:['volley','meteor'],color:0x40d0ff},['SSSSOMMEIL… ON M\'A VOLÉ LE SSSOMMEIL…','TAIS TA LUMIÈRE ! ELLE ME BRÛLE LES YEUX !'],'…la nuit… elle est si douce…'),
  talk('ondine',[L('ondine','Il dort. Regarde comme il sourit.'),L('hero','La nuit n\'était pas un monstre. Elle nous manquait.'),L('ondine','Prends le sceau des marées. Et va voir Nyx : elle, elle n\'a jamais cru la légende.')])],unlock:'chaine'},
{t:'Acte IV',n:'Ce que cachent les racines',steps:[
  talk('nyx',[L('nyx','La petite Veilleuse vient réparer les chaînes. Comme c\'est attendrissant.'),L('hero','Je commence à douter qu\'il faille les réparer.'),L('nyx','Oh ? Alors écoute. Noctharion n\'a jamais attaqué personne. Il a été enchaîné pendant qu\'il endormait le monde.'),L('nyx','Ta mère l\'avait compris. Elle voulait le libérer. Elle n\'en a pas eu le temps.'),L('hero','… Pourquoi personne ne me l\'a dit ?'),L('nyx','Parce que mille ans de peur, ça ne s\'avoue pas. La Reine des spores garde ses dernières paroles. Va les chercher.')]),
  boss({type:'mini',text:'Affronte la Reine des spores',name:'Reine des spores',title:'La mémoire empoisonnée',model:'champi',at:[-482,335],hp:150,attacks:['volley','wave','meteor'],color:0xb060ff},['HIHIHI… ENCORE UNE QUI VEUT SE SOUVENIR…','LES SOUVENIRS FONT MAL ! GARDE-LES DANS LA TERRE !'],'…elle a dit… « pardonne-nous »…'),
  talk('nyx',[L('nyx','« Pardonne-nous. » C\'est ce que ta mère a murmuré à travers le sceau.'),L('hero','Alors c\'est ce que j\'irai lui dire.'),L('nyx','Il ne t\'entendra pas. La douleur a mangé sa raison. Il faudra d\'abord briser sa colère.')])],unlock:'etoiles'},
{t:'Acte V',n:'La dernière chaîne',steps:[
  talk('rhea',[L('rhea','Le volcan gronde. Le golem Ignar tire sur la dernière chaîne pour la maintenir.'),L('rhea','Les anciens l\'ont fabriqué pour ça : ne jamais lâcher.'),L('hero','Et si la chaîne casse, Noctharion sera libre.'),L('rhea','Libre et fou de douleur. Tu es sûre de toi ?'),L('hero','Ma mère l\'était.')]),
  boss({type:'mini',text:'Brise la garde d\'Ignar',name:'Ignar',title:'Le geôlier de braise',model:'magma',at:[482,378],hp:190,attacks:['wave','meteor','volley'],color:0xff6a20},['ORDRE : NE JAMAIS LÂCHER. ORDRE : BRÛLER.','LA CHAÎNE EST MA VIE ! RECULE !'],'…ordre… terminé… je peux… me reposer…'),
  talk('rhea',[L('rhea','La dernière chaîne est tombée. Ce bouclier était dans son cœur, il te protégera.'),L('elya','Lyséa ! La citadelle s\'est ouverte au nord du sanctuaire. Pardonne-moi… je savais, et j\'avais peur.'),L('hero','Moi aussi, j\'ai peur. J\'y vais quand même.')])],unlock:'bouclier'},
{t:'Acte final',n:'La paix de la nuit',steps:[
  boss({type:'final',text:'Calme la colère de Noctharion'},['MILLE ANS. MILLE ANS SANS FERMER LES YEUX.','VOUS AVEZ VOULU LE JOUR ÉTERNEL… JE VAIS VOUS LE REPRENDRE TOUT ENTIER !','VEILLEUSE… TU PORTES L\'ODEUR DE CELLE QUI ME CHANTAIT PARDON. PROUVE-LE !'],'…tu es venue… jusqu\'au bout…'),
  talk('elya',[L('hero','Noctharion, pardonne-nous. Reprends la nuit. Nous n\'avons plus peur.'),L('elya','Regarde… le soleil se couche. Je ne l\'avais jamais vu.'),L('hero','Et là-haut, ce sont des étoiles. Ma mère m\'en parlait.'),L('elya','Ce soir, tout Aetheria va dormir. Et demain, il y aura un vrai matin.'),L('hero','Alors rentrons. Le village nous attend.')]),
  {type:'credits'}]}];

/* ---------- cinématiques ---------- */
let cine=null,banner=null;
function titleCard(sub,title,then){if(banner)banner.remove();banner=gEl('div',{id:'card',className:'on'});gEl('div',{textContent:sub},banner);gEl('h1',{textContent:title},banner);sfx('victory');const c=banner;setTimeout(()=>{c.remove();if(then&&story.on)then()},3500)}

/* ---------- cinématiques d'acte : séquences 3D temps réel de 30 secondes ---------- */
const ACT_CINEMAS=[
 {region:[0,0],guardian:'elya',shots:[
  ['AETHERIA','Depuis mille ans, le soleil refuse de se coucher.'],['HIKARI','Au pied de l’autel, une Veilleuse ouvre les yeux.'],['LE PREMIER SIGNE','Une fissure traverse le ciel. Les ombres gagnent les ruelles.'],['LE SERMENT','Lyséa comprend que l’héritage de sa mère lui appartient désormais.'],['ACTE I','La nuit qui frappe à la porte']]},
 {region:[-500,-338],guardian:'kaela',shots:[
  ['YUKIHANA','Au nord, la neige recouvre les chemins et les souvenirs.'],['LE COL DE GIVRE','Une chaîne ancienne pulse sous la glace.'],['HRIMNIR','Le colosse veille sur le sceau, prisonnier de sa propre douleur.'],['LE DOUTE','Lyséa découvre qu’un sceau peut aussi être une prison.'],['ACTE II','Le premier mensonge']]},
 {region:[500,-278],guardian:'ondine',shots:[
  ['ASAHI','Le grand lac garde le souvenir d’un monde qui savait dormir.'],['LE CHANT','Sous la surface, une mélodie ancienne remonte des profondeurs.'],['LE LÉVIATHAN','Une ombre immense s’éveille dans les eaux bleues.'],['LA COMPASSION','Lyséa choisit d’apaiser plutôt que de détruire.'],['ACTE III','La berceuse oubliée']]},
 {region:[-488,378],guardian:'nyx',shots:[
  ['MIDORI','Dans la forêt, les racines conservent ce que les hommes ont oublié.'],['LES SOUVENIRS','Des spores lumineuses révèlent la dernière parole d’Aline.'],['LA VÉRITÉ','Noctharion n’a jamais été le monstre des légendes.'],['LE CHOIX','Lyséa comprend que réparer les chaînes serait une erreur.'],['ACTE IV','Ce que cachent les racines']]},
 {region:[488,333],guardian:'rhea',shots:[
  ['ENKAZAN','Le volcan gronde autour de la dernière chaîne.'],['IGNAR','Le gardien de braise obéit encore à un ordre oublié.'],['LA DERNIÈRE CHAÎNE','La lave éclaire le bouclier caché dans son cœur.'],['LE DÉPART','La citadelle s’ouvre. Le dernier voyage commence.'],['ACTE V','La dernière chaîne']]},
 {region:[0,-620],guardian:'elya',shots:[
  ['LA CITADELLE','Au-delà des nuages, la forteresse attend la Veilleuse.'],['MILLE ANS','Noctharion n’a connu ni repos, ni nuit, ni pardon.'],['LE GARDIEN','La colère du dieu enchaîné fait trembler les pierres.'],['LE DERNIER CHOIX','Lyséa ne vient pas vaincre la nuit. Elle vient l’écouter.'],['ACTE FINAL','La paix de la nuit']]}
];
let actCine=null;
const smoothC=t=>t*t*(3-2*t);
function playActCinematic(index,done){
  const data=ACT_CINEMAS[index]||ACT_CINEMAS[0],root=gEl('div',{id:'act-cine'}),kick=gEl('div',{className:'cine-kicker',textContent:'AETHERIA  ·  CHRONIQUES DES VEILLEUSES'},root),caption=gEl('div',{className:'cine-caption'},root),progress=gEl('div',{className:'cine-progress'},root),fill=gEl('i',{},progress),skip=gEl('button',{className:'cine-skip',textContent:'Passer  ›'},root);
  const koriBoneNames=['J_Bip_C_Head','J_Bip_L_UpperArm','J_Bip_R_UpperArm','J_Bip_L_ForeArm','J_Bip_R_ForeArm'];
  const old={cam:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov,hero:hero.position.clone(),heroR:hero.rotation.y,kori:CAST.kori?.g.position.clone(),koriR:CAST.kori?.g.rotation.y,koriBones:koriBoneNames.map(n=>{const b=CAST.kori?.g.getObjectByName(n);return b?{name:n,rotation:b.rotation.clone()}:null}).filter(Boolean),guardian:CAST[data.guardian]?.g.position.clone(),guardianR:CAST[data.guardian]?.g.rotation.y};
  const [x,z]=data.region,ground=H(x,z),actors=[hero];
  hero.position.set(x,ground,z+9);hero.rotation.y=0;
  if(CAST.kori){CAST.kori.g.visible=true;CAST.kori.g.position.set(x+2.2,H(x+2.2,z+11),z+11);CAST.kori.g.rotation.y=Math.PI;actors.push(CAST.kori.g)}
  const guard=CAST[data.guardian];if(guard){guard.g.visible=true;guard.g.position.set(x-3.2,H(x-3.2,z+7),z+7);guard.g.rotation.y=0;actors.push(guard.g)}
  if(flying)toggleDragon();freeze(true);
  const shots=data.shots.map((q,i)=>({label:q[0],line:q[1],cx:x+[0,22,-18,12,0][i],cz:z+[42,24,10,-16,-34][i],cy:ground+[26,20,13,9,16][i],tx:x+[0,0,0,0,0][i],tz:z+[0,4,8,7,0][i],ty:ground+[4,3,2,2,5][i]}));
  actCine={root,caption,kick,fill,skip,started:performance.now(),duration:30000,shots,old,actors,guardKey:data.guardian,done,shot:-1,ended:false};
  const finish=()=>{if(!actCine||actCine.ended)return;const d=actCine;d.ended=true;actCine=null;d.root.remove();cam.position.copy(d.old.cam);cam.quaternion.copy(d.old.q);cam.fov=d.old.fov;cam.updateProjectionMatrix();hero.position.copy(d.old.hero);hero.rotation.y=d.old.heroR;if(CAST.kori&&d.old.kori){CAST.kori.g.position.copy(d.old.kori);CAST.kori.g.rotation.y=d.old.koriR;for(const b of d.old.koriBones){const bone=CAST.kori.g.getObjectByName(b.name);if(bone)bone.rotation.copy(b.rotation)}}if(guard&&d.old.guardian){guard.g.position.copy(d.old.guardian);guard.g.rotation.y=d.old.guardianR}freeze(false);yaw=Math.PI;if(d.done&&story.on)d.done()};
  const keyHandler=e=>{if(actCine&&(e.code==='Escape'||e.code==='Space'||e.code==='Enter')){e.preventDefault();finish()}};
  actCine.finish=()=>{removeEventListener('keydown',keyHandler);finish()};skip.onclick=actCine.finish;addEventListener('keydown',keyHandler);
  sfx('portal');
}
function actCinematicTick(){const d=actCine;if(!d)return;const elapsed=Math.min(d.duration,performance.now()-d.started),shotIndex=Math.min(4,Math.floor(elapsed/6000)),local=(elapsed-shotIndex*6000)/6000,q=d.shots[shotIndex];
  if(shotIndex!==d.shot){d.shot=shotIndex;d.caption.classList.remove('on');d.kick.textContent=q.label;d.caption.textContent=q.line;requestAnimationFrame(()=>d.caption.classList.add('on'));sfx('victory');
    const pos=new THREE.Vector3(q.tx, q.ty+1.5,q.tz);if(window.spark&&shotIndex>0)spark(pos,([0xffd27a,0x8fe0ff,0x40d0ff,0xb060ff,0xff6a20,0xb050ff][story.a]||0xffd27a),24,5,.65,2)}
  const next=d.shots[Math.min(4,shotIndex+1)],u=smoothC(local),cx=THREE.MathUtils.lerp(q.cx,next.cx,u),cy=THREE.MathUtils.lerp(q.cy,next.cy,u),cz=THREE.MathUtils.lerp(q.cz,next.cz,u),tx=THREE.MathUtils.lerp(q.tx,next.tx,u),ty=THREE.MathUtils.lerp(q.ty,next.ty,u),tz=THREE.MathUtils.lerp(q.tz,next.tz,u);
  cam.position.set(cx,cy,cz);cam.lookAt(tx,ty,tz);cam.fov=THREE.MathUtils.lerp(48,38,Math.min(1,elapsed/12000));cam.updateProjectionMatrix();
  const pulse=Math.sin(elapsed/1000*2.2);hero.position.y=H(hero.position.x,hero.position.z)+Math.abs(pulse)*.035;hero.rotation.y=Math.sin(elapsed/1000*.35)*.12;
  const h=CAST.hero;if(h.head)h.head.rotation.z=Math.sin(elapsed/1000*.9)*.025;if(h.armR)h.armR.rotation.x=-.08+Math.sin(elapsed/1000*1.25)*.045;if(h.armL)h.armL.rotation.x=.04+Math.sin(elapsed/1000*1.1+1)*.04;
  if(CAST.kori){const k=CAST.kori;k.g.rotation.y=Math.PI+Math.sin(elapsed/1000*.45)*.08;const kh=k.g.getObjectByName('J_Bip_C_Head'),kl=k.g.getObjectByName('J_Bip_L_UpperArm'),kr=k.g.getObjectByName('J_Bip_R_UpperArm');if(kh)kh.rotation.z=Math.sin(elapsed/1000*1.1)*.025;if(kl)kl.rotation.x=Math.sin(elapsed/1000*1.25)*.035;if(kr)kr.rotation.x=-.10+Math.sin(elapsed/1000*1.4)*.07;if(!kh&&k.head)k.head.rotation.z=Math.sin(elapsed/1000*1.1)*.035}
  if(guard){const g=CAST[d.guardKey];if(g?.head)g.head.rotation.x=Math.sin(elapsed/1000*1.5)*.035}
  d.fill.style.width=(elapsed/d.duration*100)+'%';if(elapsed>=d.duration)d.finish();
}
function voice(who,text){if(window.speak)speak(who,text,`a${story.a+1}s${story.s+1}l${cine.i+1}`,CAST[who].pitch)}
function freeze(on){window.cine=on;$('game').classList.toggle('incine',on);for(const k in keys)keys[k]=0;joy.x=joy.y=0;
  if(on){for(const b of foes.splice(0)){scene.remove(b.m)}}}
function dialogue(npc,lines,done){
  if(flying)toggleDragon();
  const c=CAST[npc],p=hero.position,[nx,nz]=c.at;
  p.set(nx,H(nx,nz+3.2),nz+3.2);hero.rotation.y=Math.PI;c.g.rotation.y=0;body.rotation.x=0;
  freeze(true);
  CAST.hero.faces=makeFaces((EYES[look.eyes]||EYES[0])[1]);faceM.map=CAST.hero.faces.base;
  const root=gEl('div',{id:'cine'});gEl('div',{className:'bar top'},root);gEl('div',{className:'bar bot'},root);
  const box_=gEl('div',{id:'dlg'},root),name=gEl('b',{},box_),text=gEl('p',{},box_);gEl('small',{textContent:'Touche l\'écran, Espace ou Entrée pour continuer'},box_);
  const skip=gEl('button',{id:'skip',textContent:'Passer'},root);
  cine={npc,lines,i:-1,n:0,t:0,root,name,text,done};
  cine.next=()=>{if(!cine)return;const d=cine;
    if(d.i>=0&&d.n<d.lines[d.i][1].length){d.n=d.lines[d.i][1].length;return}
    if(++d.i>=d.lines.length)return endDialogue();
    const[who,line]=d.lines[d.i];d.n=0;d.t=0;d.name.textContent=CAST[who].n;d.text.textContent='';voice(who,line)};
  root.onclick=()=>cine&&cine.next();skip.onclick=e=>{e.stopPropagation();endDialogue()};
  cine.next()}
function endDialogue(){if(!cine)return;const d=cine;cine=null;d.root.remove();if(window.hush)hush();
  faceM.map=faceT;CAST[d.npc].mat.map=CAST[d.npc].faces.base;freeze(false);yaw=Math.PI;d.done()}
addEventListener('keydown',e=>{if(cine&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)cine.next()}},true);
const camT=new THREE.Vector3(),look_=new THREE.Vector3();
function dialogueTick(dt){const d=cine,[who,line]=d.lines[d.i];d.t+=dt;d.n=Math.min(line.length,d.n+dt*42);d.text.textContent=line.slice(0,Math.floor(d.n));
  const c=CAST[d.npc],npcPos=c.g.position,hp_=hero.position;
  const remote=who!=='hero'&&who!==d.npc,speaker=who==='hero'?hp_:npcPos,other=who==='hero'?npcPos:hp_;
  const dir=other.clone().sub(speaker).setY(0).normalize(),side=new THREE.Vector3(-dir.z,0,dir.x).multiplyScalar(who==='hero'?-1:1);
  const wide=d.i===0,dist=wide?5.5:remote?3.6:2.5-Math.min(.35,d.t*.06);
  camT.copy(speaker).addScaledVector(dir,dist).addScaledVector(side,wide?3:.95);camT.y=speaker.y+(wide?3:2.45);
  cam.position.copy(camT);look_.copy(speaker);look_.y+=wide?1.7:2.12;cam.lookAt(look_);
  const narrow=$('game').clientWidth<700;cam.fov=narrow?58:40;cam.clearViewOffset();cam.updateProjectionMatrix();
  /* lèvres, clignements, gestes */
  const talking=d.n<line.length;
  for(const key of['hero',d.npc]){const a=CAST[key],speaking=key===who&&talking,m=key==='hero'?faceM:a.mat;
    m.map=(time+(key==='hero'?1.7:0))%3.6<.13?a.faces.blink:speaking&&Math.sin(time*17)+Math.sin(time*29)>.1?a.faces.open:a.faces.base;
    const k=Math.min(1,dt*7),on=key===who?1:0;
    a.head.rotation.x+=((speaking?Math.sin(time*5)*.05:0)-a.head.rotation.x)*k;a.head.rotation.z+=((on?Math.sin(time*1.3)*.07:.03)-a.head.rotation.z)*k;
    a.armR.rotation.x+=((on?-.55-Math.sin(time*2.4)*.22:0)-a.armR.rotation.x)*k;a.armL.rotation.x+=((on&&line.includes('!')?-.9:0)-a.armL.rotation.x)*k}}

/* ---------- ennemis de l'histoire ---------- */
function removeEnemy(o){scene.remove(o.m);const i=slimes.indexOf(o);if(i>=0)slimes.splice(i,1)}
function clearStory(){story.enemies.splice(0).forEach(removeEnemy);story.boss=null;for(const w of waves.splice(0))scene.remove(w.m);for(const w of meteors.splice(0))scene.remove(w.m,w.rock)}
function spawn(type,x,z){monster(type,x,z);const o=slimes[slimes.length-1];o.story=true;o.m.position.set(x,H(x,z),z);story.enemies.push(o);o.onDeath=()=>{o.dead=1e9};return o}

/* Noctharion : titan ailé d'obsidienne, environ 30 m */
function makeTitan(){const g=new THREE.Group();
  const crack=document.createElement('canvas');crack.width=crack.height=512;{const c=crack.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,512,512);
    for(let i=0;i<70;i++){let x=hash(i,81)*512,y=hash(i,82)*512;c.strokeStyle=i%3?'#8a2aff':'#ff3a8a';c.lineWidth=1+hash(i,83)*4;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(hash(i,84+k)-.5)*70;y+=(hash(i,94+k)-.5)*70;c.lineTo(x,y)}c.stroke()}}
  const tex=new THREE.CanvasTexture(crack);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const hide=mat(0x171020,{roughness:.55,metalness:.45,map:grain,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:1.5});
  const bone=mat(0xd8cfe8,{roughness:.35,metalness:.4}),fire=glow(0xc050ff,2.2),eye=glow(0xff2a50,3);
  const part=(geo,m,x,y,z,sx=1,sy=1,sz=1,p=g)=>{const o=mesh(geo,m,x,y,z,p);o.scale.set(sx,sy,sz);return o};
  const ico=new THREE.IcosahedronGeometry(1,2);{const a=ico.attributes.position;for(let i=0;i<a.count;i++){const f=.85+noise(a.getX(i)*3+a.getY(i)*2,a.getZ(i)*3)*.35;a.setXYZ(i,a.getX(i)*f,a.getY(i)*f,a.getZ(i)*f)}ico.computeVertexNormals()}
  part(ico,hide,0,15,0,6,5.5,4);part(ico,hide,0,10,0,3.6,4,2.8);part(ico,hide,0,7,0,4.4,2.6,3.2);
  const core=part(new THREE.OctahedronGeometry(1.5),fire,0,15,4,1,1.4,.8);
  const rings=[3,4.1].map((r,i)=>{const t=mesh(new THREE.TorusGeometry(r,.13,8,64),fire,0,15,4.2+i*.2,g);return t});
  const headG_=new THREE.Group();headG_.position.set(0,22,1.5);g.add(headG_);
  part(ico,hide,0,0,0,2.4,2.6,2.3,headG_);part(ico,hide,0,-1.4,1.4,1.6,.9,1.7,headG_);
  for(const s of[-1,1]){for(let i=0;i<3;i++)part(ball(.26-i*.04),eye,s*(.6+i*.45),.35+i*.35,2.15-i*.25,1.5,.7,1,headG_);
    const horn=(pts,r)=>{const curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(s*v[0],v[1],v[2])));const tg=new THREE.TubeGeometry(curve,24,r,8),a=tg.attributes.position,c=new THREE.Vector3(),v=new THREE.Vector3();
      for(let i=0;i<=24;i++){curve.getPointAt(i/24,c);for(let j=0;j<=8;j++){const n=i*9+j;v.fromBufferAttribute(a,n).sub(c).multiplyScalar(1-i/25).add(c);a.setXYZ(n,v.x,v.y,v.z)}}tg.computeVertexNormals();mesh(tg,bone,0,0,0,headG_)};
    horn([[1.5,1.4,0],[4,3,-.5],[5.2,5.6,.3],[4.3,7.6,1.8]],.7);horn([[1.1,2,-.5],[1.8,4,-1.8],[1.4,5.5,-3.4]],.45);
    for(let i=0;i<4;i++)part(new THREE.ConeGeometry(.17,.9,6),bone,s*(.25+i*.33),-1.6,2.8-i*.28,1,1,1,headG_).rotation.x=Math.PI}
  const arms=[],wingsT=[];
  for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*6,18,0);g.add(a);arms.push([a,s]);
    part(ico,hide,0,0,0,2.6,2.3,2.4,a);part(cyl(1.3,.9,6,10),hide,s*.9,-3.2,0,1,1,1,a).rotation.z=s*.25;part(ico,hide,s*1.8,-6.4,.4,1.5,1.5,1.5,a);
    part(cyl(1.1,1.5,5.5,10),hide,s*2.2,-9,1,1,1,1,a).rotation.x=-.25;part(ico,hide,s*2.3,-12,2,1.9,1.5,1.9,a);
    for(let i=-1;i<=1;i++)part(new THREE.ConeGeometry(.45,2.8,6),bone,s*2.3+i*1.1,-13.6,3,1,1,1,a).rotation.x=Math.PI-.4;
    for(let i=0;i<3;i++)part(new THREE.ConeGeometry(.6,3.4-i*.7,5),bone,s*(i*.9),2.4-i*.4,-.3,1,1,1,a).rotation.z=-s*.3*i;
    part(cyl(1.7,1,7,10),hide,s*2.3,3.6,0,1,1,1).rotation.z=s*.12;part(ico,hide,s*2.8,.6,.8,2,1,2.6);
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(7,12,20,11);sh.quadraticCurveTo(17,6,18,1);sh.quadraticCurveTo(13,3,12,-5);sh.quadraticCurveTo(8,-1,5,-8);sh.quadraticCurveTo(3,-3,0,-4);
    const w=new THREE.Group();w.position.set(s*3,17,-3);w.scale.x=s;g.add(w);wingsT.push([w,s]);
    mesh(new THREE.ShapeGeometry(sh,24),mat(0x2a0a4a,{emissive:0x5a12a0,emissiveIntensity:.9,side:THREE.DoubleSide,transparent:true,opacity:.86}),0,0,0,w);
    for(const[ex,ey]of[[20,11],[18,1],[12,-5],[5,-8]]){const len=Math.hypot(ex,ey),b=mesh(cyl(.08,.34,len,8),bone,ex/2,ey/2,.1,w);b.rotation.z=Math.atan2(ey,ex)-Math.PI/2}}
  for(let i=0;i<9;i++)part(new THREE.ConeGeometry(.7,3.5,5),bone,0,19-i*1.3,-3.6+Math.abs(i-3)*.15,1,1,1).rotation.x=-1.1;
  const light=new THREE.PointLight(0xa040ff,2.5,90);light.position.set(0,15,9);g.add(light);
  return{g,core,rings,head:headG_,arms,wings:wingsT}}

function makeBoss(o,cfg){o.name=cfg.name;o.cfg=cfg;o.met=false;o.phase=0;o.hp=o.max=cfg.hp;o.big=true;o.water=false;o.shoot=0;
  Object.assign(o,{attacks:cfg.attacks,color:cfg.color,acd:2.5,ai:0,boss:true});story.boss=o;o.bar.visible=false;
  o.onDeath=()=>{o.dead=1e9;story.boss=null;o.m.visible=true;reward(o.titan?25:8,o.titan?600:200);
    for(const w of waves.splice(0))scene.remove(w.m);for(const w of meteors.splice(0))scene.remove(w.m,w.rock);bossDeath(o,()=>{if(story.on)nextStep()})};
  return o}
function spawnMini(s){const o=spawn(s.model,...s.at);o.m.scale.setScalar(1.7);o.r*=1.7;o.speed=Math.max(3,o.speed*.8);o.dmg*=.8;return makeBoss(o,s)}
function spawnFinal(){const t=makeTitan(),x=ARENA.x,z=ARENA.z-22;t.g.position.set(x,H(x,z),z);scene.add(t.g);
  const bar={scale:{x:1},visible:false};
  const o={type:'titan',shape:'golem',titan:t,story:true,m:t.g,skin:new THREE.Group(),spin:[],flap:[],bar,w:1,x,z,hx:x,hz:z,r:8,speed:0,dmg:20,hover:0,t:0,dead:0,cd:0};
  slimes.push(o);story.enemies.push(o);return makeBoss(o,{name:'Noctharion, gardien de la nuit',title:'Le dieu enchaîné',intro:current().intro,last:current().last,hp:600,attacks:['volley','wave','meteor','spiral'],color:0xb050ff})}

/* ---------- attaques des boss ---------- */
const waves=[],meteors=[];
function fireball(from,dirv,speed,color,dmg){const m=mesh(ball(.45),glow(color,2.4),from.x,from.y,from.z);m.castShadow=false;foes.push({m,v:dirv.normalize().multiplyScalar(speed),life:3.5,dmg})}
function bossAttack(o){const p=hero.position,hot=o.hp<o.max*.34?2:o.hp<o.max*.67?1:0,list=o.titan?o.attacks.slice(0,2+hot):o.attacks,kind=list[o.ai++%list.length];
  const from=o.m.position.clone();from.y+=o.titan?15:4;const aim=p.clone().setY(p.y+1.3).sub(from);
  if(o.titan){o.titan.roar=1.1}
  if(kind==='volley'){sfx('magic',2);const n=(o.titan?7:3)+hot*2;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.13;fireball(from,aim.clone().applyAxisAngle(up,a),o.titan?26:18,o.color,o.titan?12:9)}}
  else if(kind==='spiral'){sfx('portal');for(let i=0;i<22;i++)setTimeout(()=>{if(story.boss!==o||window.cine)return;const a=i*.57,d=new THREE.Vector3(Math.sin(a),0,Math.cos(a));const s=o.m.position.clone().addScaledVector(d,6);s.y=H(s.x,s.z)+1.4;fireball(s,d,17,0xff3a8a,10)},i*70)}
  else if(kind==='wave'){sfx('swing',1);const m=mesh(new THREE.TorusGeometry(1,.55,8,72),glow(o.color,2),o.x,H(o.x,o.z)+.3,o.z);m.rotation.x=Math.PI/2;m.castShadow=false;waves.push({m,r:o.r,hit:false,max:o.titan?58:30})}
  else{sfx('portal');const n=(o.titan?8:4)+hot*2;for(let i=0;i<n;i++){const x=p.x+(i?(Math.random()-.5)*(o.titan?34:18):0),z=p.z+(i?(Math.random()-.5)*(o.titan?34:18):0),y=H(x,z);
      const m=mesh(new THREE.RingGeometry(3,3.6,40),new THREE.MeshBasicMaterial({color:0xff2a50,transparent:true,side:THREE.DoubleSide,depthWrite:false}),x,y+.25,z);m.rotation.x=-Math.PI/2;m.castShadow=false;
      const rock=mesh(new THREE.OctahedronGeometry(1.3),glow(o.color,1.8),x,y+40,z);meteors.push({m,rock,x,y,z,t:-i*.12})}}}
function bossTick(dt){const o=story.boss,p=hero.position;
  if(o&&!o.dead&&!window.cine){const d=Math.hypot(p.x-o.x,p.z-o.z),reach=o.titan?85:40;
    if(!o.met&&d<(o.titan?60:30)){o.met=true;bossIntro(o);return}
    const ph=o.hp<o.max*.34?2:o.hp<o.max*.67?1:0;if(ph>o.phase){o.phase=ph;bossRage(o);return}
    if(d<reach){o.acd-=dt;if(o.acd<0){o.acd=(o.titan?3:3.4)-(o.hp<o.max*.34?1:0);bossAttack(o)}}
    else o.hp=Math.min(o.max,o.hp+o.max*.04*dt);
    if(o.titan){const t=o.titan;t.roar=Math.max(0,(t.roar||0)-dt);t.g.rotation.y+=(Math.atan2(p.x-o.x,p.z-o.z)-t.g.rotation.y)*Math.min(1,dt*1.5);
      const k=Math.sin(time*1.4);for(const[w,s]of t.wings){w.rotation.y=s*(.25+k*.18);w.rotation.z=s*k*.08}
      for(const[a,s]of t.arms){a.rotation.x=-Math.sin(t.roar/1.1*Math.PI)*1.7+Math.sin(time+s)*.05;a.rotation.z=s*Math.sin(time*.9)*.05}
      t.head.rotation.x=-Math.sin(t.roar/1.1*Math.PI)*.35;t.rings.forEach((r,i)=>r.rotation.z+=dt*(i?-1.6:2.2));t.core.rotation.y+=dt*3;t.core.scale.setScalar(1+Math.sin(time*6)*.12);
      if(Math.random()<.5)spark(o.m.position.clone().add(new THREE.Vector3((Math.random()-.5)*18,3+Math.random()*18,(Math.random()-.5)*8)),0x9030ff,1,4,1.3,-3)}}
  for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.r+=dt*19;w.m.scale.set(w.r,w.r,1);const d=Math.hypot(p.x-w.m.position.x,p.z-w.m.position.z);
    if(!w.hit&&Math.abs(d-w.r)<1.2&&!flying&&p.y<H(p.x,p.z)+.9){w.hit=true;damage(18)}if(w.r>w.max){scene.remove(w.m);w.m.geometry.dispose();waves.splice(i,1)}}
  for(let i=meteors.length-1;i>=0;i--){const k=meteors[i];k.t+=dt;k.m.material.opacity=.4+.5*Math.abs(Math.sin(time*12));k.rock.position.y=k.y+40*Math.max(0,1-Math.max(0,k.t)/1.3);k.rock.rotation.x+=dt*5;
    if(k.t>=1.3){spark(k.rock.position,0xff5a8a,40,18,1.3,8);noiseSafe();if(Math.hypot(p.x-k.x,p.z-k.z)<3.8&&p.y<k.y+4)damage(20);scene.remove(k.m,k.rock);meteors.splice(i,1)}}}
function noiseSafe(){if(AC&&AC.state==='running'&&!look.fx)noiseHit(.5,900,60,.5,'lowpass')}

/* ---------- sorts magiques ---------- */
SKILLS.push({id:'ricochet',n:'Tir ricochet',d:'Touche T : un orbe qui rebondit d\'ennemi en ennemi',max:3,cost:3},
  {id:'chaine',n:'Chaîne d\'éclairs',d:'Touche G : la foudre frappe plusieurs ennemis',max:3,cost:4},
  {id:'etoiles',n:'Pluie d\'étoiles',d:'Touche V : des étoiles tombent sur la cible',max:3,cost:4},
  {id:'bouclier',n:'Bouclier d\'aurore',d:'Touche X : invulnérable quelques secondes',max:3,cost:4});
const orbs=[],bolts=[],stars=[];
const center=o=>o.m.position.clone().add(new THREE.Vector3(0,o.titan?14:o.boss?3:o.big?2.5:.5,0));
const nearest=(from,max,skip)=>{let best=null,bd=max;for(const o of slimes){if(o.dead||skip&&skip.includes(o))continue;const d=Math.hypot(o.x-from.x,o.z-from.z)-o.r;if(d<bd){bd=d;best=o}}return best};
const SPELLS=[
 {id:'ricochet',key:'KeyT',n:'Ricochet',cd:5,cast(l){const t=nearest(hero.position,40);if(!t)return false;const m=mesh(ball(.4),glow(0x40ffd0,2.6),hero.position.x,hero.position.y+1.8,hero.position.z);orbs.push({m,t,hits:[],left:3+l*2,dmg:2+l*2,wait:0});sfx('magic',2);return true}},
 {id:'chaine',key:'KeyG',n:'Foudre',cd:9,cast(l){let from=hero.position.clone().setY(hero.position.y+1.8);const hits=[];for(let i=0;i<2+l;i++){const t=nearest(i?hits[hits.length-1].m.position:hero.position,i?22:32,hits)||(i&&hits[0]);if(!t)break;const to=center(t),pts=[];
     for(let k=0;k<=12;k++){const v=from.clone().lerp(to,k/12);if(k%12)v.add(new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(1.6));pts.push(v)}
     const m=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.13,5),glow(0x9fd0ff,3),0,0,0);m.castShadow=false;bolts.push({m,life:.35});spark(to,0x9fd0ff,20,12,.8,0);hurt(t,3+l*2);if(!hits.includes(t))hits.push(t);from=to}
     if(hits.length){sfx('magic',3);noiseSafe()}return hits.length>0}},
 {id:'etoiles',key:'KeyV',n:'Étoiles',cd:14,cast(l){const t=nearest(hero.position,45);if(!t)return false;for(let i=0;i<8+l*3;i++){const x=t.x+(i?(Math.random()-.5)*12:0),z=t.z+(i?(Math.random()-.5)*12:0),y=Math.max(H(x,z),SEA);const m=mesh(new THREE.OctahedronGeometry(.6),glow(0xffe27a,2.8),x,y+30+i*2,z);stars.push({m,x,y,z,dmg:2+l})}sfx('portal');return true}},
 {id:'bouclier',key:'KeyX',n:'Bouclier',cd:18,cast(l){window.shieldUntil=time+3+l*1.5;shield.visible=true;sfx('crystal');return true}}];
const shield=mesh(ball(2.1),new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}),0,0,0);shield.visible=false;shield.castShadow=shield.receiveShadow=false;
function cast(s){if(!playing||window.cine||!$('panel').hidden||!lv(s.id)||(s.left||0)>0)return;if(s.cast(lv(s.id)))s.left=s.cd;else say('Aucune cible à portée')}
for(const s of SPELLS){s.btn=gEl('button',{hidden:true},$('powers'));s.btn.addEventListener('pointerdown',()=>cast(s))}
addEventListener('keydown',e=>{if(e.repeat)return;const s=SPELLS.find(s=>s.key===e.code);if(s)cast(s)});
function spellTick(dt){
  for(const s of SPELLS){s.left=Math.max(0,(s.left||0)-dt);s.btn.hidden=!lv(s.id);const t=s.left>0?Math.ceil(s.left)+' s':s.n;if(s.btn.textContent!==t)s.btn.textContent=t;s.btn.style.fontSize='.68rem'}
  shield.visible=(window.shieldUntil||0)>time;shield.position.copy(hero.position).y+=1.5;shield.rotation.y+=dt*2;
  for(let i=orbs.length-1;i>=0;i--){const q=orbs[i];let done=q.t.dead>0;if(!done){const to=center(q.t),d=to.sub(q.m.position),len=d.length();q.wait-=dt;
      q.m.position.addScaledVector(d.normalize(),Math.min(len,32*dt));if(q.wait>0)q.m.position.y+=20*dt;spark(q.m.position,0x40ffd0,1,1,.8,0);
      if(q.wait<=0&&len<Math.max(1.2,q.t.r*.6)){hurt(q.t,q.dmg);q.left--;q.hits.push(q.t);const next=nearest(q.t.m.position,28,q.hits);if(next)q.t=next;else{q.hits=[];q.wait=.3}done=q.left<=0}}
    if(done||(q.life=(q.life||0)+dt)>8){scene.remove(q.m);orbs.splice(i,1)}}
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];if((b.life-=dt)<0){scene.remove(b.m);b.m.geometry.dispose();bolts.splice(i,1)}}
  for(let i=stars.length-1;i>=0;i--){const q=stars[i];q.m.position.y-=38*dt;q.m.rotation.y+=dt*8;spark(q.m.position,0xffe27a,1,1,.9,0);
    if(q.m.position.y<=q.y+1){spark(q.m.position,0xffd040,24,14,1,8);for(const o of slimes)if(!o.dead&&Math.hypot(o.x-q.x,o.z-q.z)<o.r+4)hurt(o,q.dmg);scene.remove(q.m);stars.splice(i,1)}}}

/* ---------- quêtes ---------- */
const quest=gEl('div',{id:'quest',hidden:true},$('hud'));
const qt=gEl('b',{},quest),qx=gEl('span',{},quest);gEl('br',{},quest);const travel=gEl('button',{textContent:'Voyage rapide'},quest);
const bossbar=gEl('div',{id:'bossbar',hidden:true},$('hud'));const bn=gEl('span',{},bossbar),bi=gEl('s',{},gEl('i',{},bossbar));
const marker=mesh(cyl(.7,.7,120,10),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),0,0,0);marker.visible=false;marker.castShadow=marker.receiveShadow=false;
const current=()=>ACTS[story.a]&&ACTS[story.a].steps[story.s];
function questAt(){const s=current();if(!s)return null;
  if(s.type==='talk')return CAST[s.npc].at;if(s.type==='mini')return s.at;if(s.type==='final')return[ARENA.x,ARENA.z];
  if(s.type==='kill'){const o=story.enemies.find(o=>!o.dead);return o?[o.x,o.z]:null}return null}
travel.onclick=()=>{const t=questAt();if(!t||window.cine)return;if(flying)toggleDragon();const s=current(),off=s.type==='final'?52:s.type==='talk'?7:18;
  hero.position.set(t[0],H(t[0],t[1]+off),t[1]+off);yaw=Math.PI;job=-1;gx=1e9;ready=false;sfx('portal');spark(hero.position,0xffd27a,60,14,1,0);travel.blur()};
function enterStep(){const s=current(),act=ACTS[story.a];if(!s)return;clearStory();
  if(s.type==='kill')for(const[t,x,z]of s.list)spawn(t,x,z);
  else if(s.type==='mini')spawnMini(s);
  else if(s.type==='final'){spawnFinal();story.intro=false}
  else if(s.type==='credits')credits();
  qt.textContent=`${act.t} : ${act.n}`}
function nextStep(){const act=ACTS[story.a];story.s++;
  if(story.s>=act.steps.length){if(act.unlock){save.sk[act.unlock]=Math.max(1,lv(act.unlock));persist();say(`Nouveau sort : ${SKILLS.find(k=>k.id===act.unlock).n}`)}
    reward(5,150);story.a++;story.s=0;hp=maxHp();
    if(story.a<ACTS.length){saveStory();showAct();return}}
  saveStory();enterStep()}
function showAct(){const act=ACTS[story.a];clearStory();playActCinematic(story.a,()=>titleCard(act.t,act.n,()=>{freeze(false);enterStep()}))}
function storyStart(fresh){
  if(fresh||story.a>=ACTS.length){story.a=0;story.s=0;saveStory()}
  initAudio();start(true);story.on=true;hp=maxHp();hero.position.set(0,H(0,3),3);yaw=Math.PI;
  if(!story.s)showAct();else{enterStep();say('Reprise de l\'aventure. Suis la lumière dorée.')}}
function storyStop(){story.on=false;clearStory();if(actCine)actCine.finish();if(cine){const d=cine;cine=null;d.root.remove();faceM.map=faceT}freeze(false);if(banner)banner.remove();if(window.hush)hush();marker.visible=false;quest.hidden=bossbar.hidden=true}
window.onDefeat=()=>{const o=story.boss;if(!story.on||!o)return;o.hp=o.max;o.acd=3;for(const w of waves.splice(0))scene.remove(w.m);for(const w of meteors.splice(0))scene.remove(w.m,w.rock);
  const z=o.z+(o.titan?62:30);hero.position.set(o.x,H(o.x,z),z);yaw=Math.PI;say(`${o.name} t'a vaincue. Relève-toi !`)};

function credits(){freeze(true);const root=gEl('div',{id:'credits'}),roll=gEl('div',{className:'roll'},root);
  gEl('h1',{textContent:'Aetheria'},roll);gEl('p',{textContent:'Les îles d\'aurore'},roll);
  gEl('h2',{textContent:'Un jeu'},roll);gEl('strong',{textContent:'Fait par Kori, Nines et Hatsuki'},roll);
  for(const[h,v]of[['Héroïne','Lyséa'],['Les gardiennes','Elya · Kaëla · Ondine · Nyx · Rhéa'],['En mémoire','Aline, la Veilleuse'],['Les âmes libérées','Hrimnir · Léviathan d\'azur · Reine des spores · Ignar'],['Le gardien de la nuit','Noctharion'],['Kori, Nines et Hatsuki','Merci d\'avoir rendu la nuit à Aetheria'],['Fin','Bonne nuit, Aetheria']]){gEl('h2',{textContent:h},roll);gEl('strong',{textContent:v},roll)}
  const b=gEl('button',{textContent:'Retour au monde'},root);
  b.onclick=()=>{root.remove();storyStop();story.a=ACTS.length;story.s=0;saveStory();hero.position.set(0,H(0,3),3);say('Aetheria est en paix. Explore librement.')}}

/* ---------- menu ---------- */
{const play=$('play');play.textContent='Monde libre et multijoueur';
  const b=gEl('button',{id:'storyBtn',textContent:story.a||story.s?'Continuer l\'histoire':'Mode histoire'},$('menu'));play.before(b);
  b.onclick=()=>{b.blur();storyStart(false)};
  const again=gEl('button',{textContent:'Recommencer l\'histoire'},$('menu'));play.after(again);again.style.marginTop='8px';again.onclick=()=>{again.blur();storyStart(true)};
  play.onclick=()=>{play.blur();storyStop();start(true)};
  const back=$('back').onclick;$('back').onclick=()=>{storyStop();back();b.textContent=story.a||story.s?'Continuer l\'histoire':'Mode histoire'};
  gEl('h2',{textContent:'Voix des personnages'},$('menu'));const row=gEl('div',{className:'row',id:'o-voice'},$('menu'));
  const h=$('o-music').previousElementSibling;h.before(row.previousElementSibling,row);
  options('o-voice','voice',['Voix douces','Voix du navigateur','Coupées']);apply()}

/* ---------- boucle ---------- */
function storyTick(dt){
  const p=hero.position;
  if(actCine){actCinematicTick();return}
  if(playing&&!flying&&!window.cine){window.mursSolides?.(p);}
  if(playing&&!flying&&!window.cine)for(const[x,z,r]of colliders){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<r&&d>.01&&p.y<H(x,z)+8){p.x=x+dx/d*r;p.z=z+dz/d*r}}
  for(const k in CAST){const c=CAST[k];if(k==='hero'||cine&&cine.npc===k)continue;const d=Math.hypot(c.at[0]-p.x,c.at[1]-p.z);c.g.visible=d<250;
    if(d<14)c.g.rotation.y=Math.atan2(p.x-c.at[0],p.z-c.at[1]);c.head.rotation.z=Math.sin(time*.8+c.pitch*5)*.05;c.mat.map=(time+c.pitch*3)%4<.13?c.faces.blink:c.faces.base}
  spellTick(window.cine?0:dt);
  if(!playing){marker.visible=false;quest.hidden=bossbar.hidden=true;return}
  if(cine){for(const k in keys)keys[k]=0;dialogueTick(dt);return}
  if(!story.on){quest.hidden=bossbar.hidden=true;marker.visible=false;return}
  const s=current();if(window.cine){quest.hidden=true;return}
  const t=questAt();quest.hidden=!s;marker.visible=!!t&&s.type!=='final';
  if(s&&t){const d=Math.round(Math.hypot(t[0]-p.x,t[1]-p.z));
    const left=s.type==='kill'?` (${story.enemies.filter(o=>!o.dead).length} restantes)`:'';
    const label=s.type==='talk'?`Va parler à ${CAST[s.npc].n.split(',')[0]}`:s.text+left;const txt=`${label} · ${d} m`;if(qx.textContent!==txt)qx.textContent=txt;
    marker.position.set(t[0],H(t[0],t[1])+63,t[1]);
    const mc=$('mini').getContext('2d'),k=200/330;let mx=(t[0]-p.x)*k,my=(t[1]-p.z)*k;const ml=Math.hypot(mx,my);if(ml>88){mx*=88/ml;my*=88/ml}mc.fillStyle='#ffd27a';mc.beginPath();mc.arc(100+mx,100+my,8,0,7);mc.fill();
    if(s.type==='talk'&&d<4.8&&!flying)dialogue(s.npc,s.lines,nextStep);
}
  if(s&&s.type==='kill'&&story.enemies.length&&story.enemies.every(o=>o.dead)){say('Zone libérée');nextStep()}
  const o=story.boss;bossbar.hidden=!o||Math.hypot(p.x-o.x,p.z-o.z)>90;if(!bossbar.hidden)quest.hidden=true;if(o){if(bn.textContent!==o.name)bn.textContent=o.name;bi.style.width=Math.max(0,o.hp/o.max)*100+'%'}
  bossTick(dt)}
/* caméra de combat : le boss reste entier à l'écran */
function storyCamera(){const o=story.boss,p=hero.position;if(!o||!o.titan||window.cine||!playing)return;const d=Math.hypot(p.x-o.x,p.z-o.z);if(d>75)return;cam.lookAt(p.x*.55+o.x*.45,p.y+7.5,p.z*.55+o.z*.45)}
