/* Aetheria : vraies conversations animées avec les villageois */
'use strict';
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#chat{position:absolute;inset:0;z-index:6}
#chat .bar{position:absolute;left:0;right:0;height:8%;background:#000;animation:barIn .4s ease}
#chat .vignette{position:absolute;inset:8% 0;background:radial-gradient(ellipse at center,transparent 40%,#05030d66 100%);pointer-events:none}
#chat .shot{position:absolute;top:calc(8% + 10px);left:16px;color:#fff9;font:700 .6rem Nunito,sans-serif;letter-spacing:.2em}
#chat .box{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(8% + 10px);width:min(680px,calc(100% - 24px));box-sizing:border-box;background:#0f1130eF;border:1px solid #ffd27a88;border-radius:14px;padding:12px 16px;backdrop-filter:blur(12px);box-shadow:0 12px 50px #0008;animation:chatRise .4s cubic-bezier(.2,.8,.2,1) both}
@keyframes chatRise{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
#chat b{font:700 1.1rem Cinzel,serif;color:var(--gold)}
#chat p{color:var(--text);font-size:1rem;margin:6px 0 10px;min-height:3em}
#chat .row button{flex:1 1 160px;pointer-events:auto}
`}));
/* [salutation, question de Lyséa, réponse, confidence après une amitié] */
const TALES=[
 ['Ah, la Veilleuse ! Tu tombes bien, la première fournée sort à peine.','Comment se passe la vie au village ?','Depuis que le ciel s\'est fendu, les gens achètent du pain comme avant un long hiver. Alors je pétris deux fois plus.','Ma femme disait que la nuit faisait lever la pâte. J\'ai hâte de vérifier.'],
 ['Regarde celles-ci, elles se sont ouvertes ce matin.','Tu as remarqué quelque chose d\'étrange ?','Mes belles-de-nuit ont bourgeonné. Elles n\'avaient jamais fleuri de ma vie.','Je les gardais pour ma grand-mère. Elle jurait qu\'un soir, elles s\'ouvriraient.'],
 ['Attention aux étincelles. Qu\'est-ce qu\'il te faut ?','Que sais-tu des chaînes des sceaux ?','Aucun forgeron ne fait un métal pareil. Ces chaînes chantent quand on les frappe, comme si elles avaient mal.','Mon aïeul a aidé à les forger. Il n\'a plus jamais dormi tranquille.'],
 ['Tu boites un peu. Non ? Alors c\'est la fatigue.','Comment vont les malades ?','On dort mal ici. Sans vraie nuit, le corps oublie comment se reposer.','Prends soin de toi avant de prendre soin du monde.'],
 ['Chut… tu vas effrayer les poissons.','Le lac a-t-il changé ?','Il ne chante plus. Avant, je ramenais mes filets au son de sa berceuse.','Quand j\'étais petit, je croyais que c\'était ma mère qui chantait sous l\'eau.'],
 ['Approche. J\'ai une histoire qui te concerne.','Raconte-moi la nuit.','Le noir n\'était pas vide. Il y avait des milliers de lumières, et chacune avait un nom.','La dernière à me le demander fut ta mère. Elle a pleuré à la fin.'],
 ['Tu n\'aurais pas vu un mouton avec l\'air coupable ?','Tes bêtes vont bien ?','Elles lèvent la tête vers le nord et bêlent. Elles sentent quelque chose que nous ne sentons pas.','Entre nous, je leur parle. Elles répondent rarement, mais elles écoutent.'],
 ['Ne bouge pas, tu es sur ma carte.','Que manque-t-il à tes cartes ?','La citadelle. Chaque fois que je la dessine, l\'encre s\'efface.','Un jour je dessinerai le ciel, avec toutes ses étoiles.'],
 ['Écoute ça… non, attends, la fin est encore fausse.','Qu\'est-ce que tu composes ?','Une berceuse. Personne n\'en joue plus, alors je dois l\'inventer.','Quand la nuit reviendra, je la jouerai pour tout le village.'],
 ['Te voilà, ma grande. Tu as mangé au moins ?','Tu connaissais ma mère ?','Elle s\'asseyait là, à ta place. Elle posait les mêmes questions, avec le même menton têtu.','Elle serait fière de toi. Je le suis déjà.']];
let chat=null;
const questTalk=talkTo;
function mouthOf(g){return g.userData.mouth||null}
talkTo=function(f){
  if(chat||window.cine)return;if(flying)toggleDragon();
  const p=hero.position,v=VILLAGERS[f.i],fem=!!v[3].dress,tale=TALES[f.i],name=f.name.split(' ')[0];
  let ang=Math.atan2(p.x-f.x,p.z-f.z);if(houseAt(f.x,f.z))ang=0;
  p.set(f.x+Math.sin(ang)*2.4,0,f.z+Math.cos(ang)*2.4);p.y=H(p.x,p.z);
  hero.rotation.y=ang+Math.PI;f.g.rotation.y=ang;body.rotation.x=0;legL.rotation.x=legR.rotation.x=0;
  window.cine=true;$('game').classList.add('incine');box_.hidden=true;
  const root=gEl('div',{id:'chat'});gEl('div',{className:'bar'},root).style.top=0;gEl('div',{className:'bar'},root).style.bottom=0;gEl('div',{className:'vignette'},root);const shot=gEl('div',{className:'shot',textContent:'CHAMP / CONTRECHAMP'},root);
  const b=gEl('div',{className:'box'},root),who=gEl('b',{},b),text=gEl('p',{},b),row=gEl('div',{className:'row'},b);
  chat={f,root,who,text,row,shot,full:'',n:0,speaker:'npc',shotTime:0,camLook:new THREE.Vector3(),camReady:false,baseFov:cam.fov,end(){cam.fov=chat.baseFov;cam.updateProjectionMatrix();chat.root.remove();chat=null;window.cine=false;$('game').classList.remove('incine');const m=mouthOf(f.g);if(m)m.scale.y=1;yaw=ang+Math.PI;hush()}};
  const say_=(speaker,line,choices)=>{chat.speaker=speaker;chat.full=line;chat.n=0;chat.shotTime=0;chat.camReady=false;chat.shot.textContent=/[!?…]/.test(line)?'GROS PLAN · ÉMOTION':'CHAMP / CONTRECHAMP';who.textContent=speaker==='hero'?'Lyséa':f.name;row.textContent='';
    speak(speaker==='hero'?'hero':'v'+f.i,line,'village'+f.i,speaker==='hero'?1.15:fem?1.25:.75);
    for(const[label,go]of choices)gEl('button',{textContent:label,onclick:go},row)};
  const menu=(line)=>say_('npc',line,[[tale[1],ask],['Besoin d\'aide ?',quest],['Au revoir',bye]]);
  const ask=()=>say_('hero',tale[1],[['Continuer',()=>say_('npc',tale[2],[['Merci de me le dire',()=>menu(life.friends[f.i]?tale[3]:'De rien. Reviens quand tu veux.')]])]]);
  const quest=()=>{chat.end();questTalk(f)};
  const bye=()=>say_('npc',`Bonne route, ${life.friends[f.i]?'ma chère amie':'Veilleuse'}.`,[['À bientôt',()=>chat.end()]]);
  menu(tale[0])};
function chatTick(dt){if(!chat)return;const f=chat.f,p=hero.position,c=chat;
  for(const k in keys)keys[k]=0;
  c.n=Math.min(c.full.length,c.n+dt*45);c.text.textContent=c.full.slice(0,Math.floor(c.n));
  const talking=c.n<c.full.length,mine=c.speaker==='hero',u=f.g.userData;
  const s=mine?p:f.g.position,o=mine?f.g.position:p,dir=o.clone().sub(s).setY(0).normalize(),side=new THREE.Vector3(-dir.z,0,dir.x).multiplyScalar(mine?-1:1);
  /* Caméra qui alterne doucement entre le personnage qui parle et sa réaction. */
  c.shotTime+=dt;const reaction=!talking&&c.shotTime>.55,focus=reaction?o:s,reverse=reaction?dir.clone().negate():dir;
  const close=/[!?…]/.test(c.full),distance=close?2.0:2.8,offset=reaction?-.7:1.05;
  const desired=focus.clone().addScaledVector(reverse,distance).addScaledVector(side,offset);desired.y=focus.y+(close?2.15:2.45);
  const smooth=1-Math.exp(-dt*(c.camReady?4:10));if(!c.camReady){cam.position.copy(desired);c.camReady=true}else cam.position.lerp(desired,smooth);
  const aim=focus.clone();aim.y+=1.95;if(c.shotTime<dt*1.5)c.camLook.copy(aim);else c.camLook.lerp(aim,smooth);cam.lookAt(c.camLook);cam.fov=(close?35:42);cam.updateProjectionMatrix();
  const m=mouthOf(f.g),phase=time*5.4,emph=/[!?…]/.test(c.full),question=/\?/.test(c.full),soft=/merci|aime|pardon|peur|souvenir/i.test(c.full);
  if(m)m.scale.y=(!mine&&talking)?1+Math.abs(Math.sin(time*17)+Math.sin(time*27))*.95:1;
  const actor=mine?{head,armR,armL,torso:body}:u;
  const k=Math.min(1,dt*9),on=talking?1:0,accent=emph?Math.max(0,Math.sin(time*8)):0;
  if(actor.head){actor.head.rotation.x+=(((on?Math.sin(phase)*.045+accent*.035:Math.sin(time*.9)*.012))-actor.head.rotation.x)*k;
    actor.head.rotation.z+=(((on?(soft?-.045:.025):0)-actor.head.rotation.z)*k);
    actor.head.rotation.y+=(((on&&question?Math.sin(time*1.7)*.055:0)-actor.head.rotation.y)*k)}
  if(actor.armR){actor.armR.rotation.x+=(((on?-.32-Math.sin(time*2.5)*.18-accent*.12:0)-actor.armR.rotation.x)*k);
    actor.armR.rotation.z+=(((on?.16+Math.sin(time*2)*.08:0)-actor.armR.rotation.z)*k)}
  if(actor.armL){actor.armL.rotation.x+=(((on&&emph?-.22-accent*.2:0)-actor.armL.rotation.x)*k);
    actor.armL.rotation.z+=(((on&&question?-.1:0)-actor.armL.rotation.z)*k)}
  if(actor.torso){actor.torso.rotation.x+=(((on?Math.sin(time*2)*.018:0)-actor.torso.rotation.x)*k);
    actor.torso.rotation.y+=(((on?Math.sin(time*1.6)*.025:0)-actor.torso.rotation.y)*k)}
}
const beforeChat=storyCamera;
let chatAt=performance.now();
storyCamera=function(dt){beforeChat(dt);const now=performance.now();chatTick(Math.min(.2,(now-chatAt)/1000));chatAt=now};
/* parler : clic sur le villageois, touche E ou Entrée */
const nearFolk=()=>folk.find(f=>Math.hypot(f.x-hero.position.x,f.z-hero.position.z)<4.5);
addEventListener('keydown',e=>{if(!playing||e.repeat)return;
  if(chat){if(e.code==='Escape')chat.end();else if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(chat.n<chat.full.length)chat.n=chat.full.length;else chat.row.querySelector('button')?.click()}return}
  if(e.code==='KeyE'&&!window.cine){const f=nearFolk();if(f){e.stopImmediatePropagation();talkTo(f)}}},true);
{const ray=new THREE.Raycaster(),at=new THREE.Vector2();let dx=0,dy=0;
  R.domElement.addEventListener('pointerdown',e=>{dx=e.clientX;dy=e.clientY});
  R.domElement.addEventListener('pointerup',e=>{if(!playing||window.cine||Math.hypot(e.clientX-dx,e.clientY-dy)>8)return;const r=R.domElement.getBoundingClientRect();at.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(at,cam);
    const f=folk.find(f=>ray.intersectObject(f.g,true).length&&Math.hypot(f.x-hero.position.x,f.z-hero.position.z)<9);if(f)talkTo(f)})}
const stopStart=start;start=function(on){if(chat)chat.end();stopStart(on)};
