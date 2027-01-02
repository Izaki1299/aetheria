/* MAYA — l'histoire jouable : lieux, personnages 3D, dialogues à choix, combats, romances et fins */
'use strict';
(()=>{
const V=THREE.Vector3,Q=(...c)=>({c});
const mem=window.MEM={aff:{},f:{},obj:{potion:2},vus:{},rdv:{},quete:{}};
try{Object.assign(mem,JSON.parse(localStorage.getItem('maya-memoire'))||{})}catch(e){}
const garder=window.garderMaya=()=>{try{localStorage.setItem('maya-memoire',JSON.stringify(mem))}catch(e){}};
/* l'ancienne sauvegarde d'histoire ne correspond plus à celle-ci */
if(!mem.v){mem.v=1;story.a=0;story.s=0;saveStory();garder()}
const NOMS={H:['hero','Lyséa'],K:['kori','Kori'],E:['elya','Elya'],A:['kaela','Kaëla'],O:['ondine','Ondine'],N:['nyx','Nyx'],R:['rhea','Rhéa'],T:['noctharion','Noctharion'],'*':['recit','']};
const NOM_DE={};for(const[id,n]of Object.values(NOMS))NOM_DE[id]=n;
/* ---------- lieux ---------- */
const LIEUX=window.LIEUX={maison:['Quartier résidentiel',-46,42,'Chez Lyséa et Elya.'],cafe:['Café Komorebi',-30,94,'Le café où Kori rate ses pancakes.'],gare:['Centre-ville',42,98,'La rue de la gare et son horloge.'],
  academie:['Académie',74,22,'L’académie de Hoshimi, pleine de souvenirs.'],parc:['Parc',0,100,'Les cerisiers et la scène d’Ondine.'],dojo:['Dojo',-74,10,'Le club de kendo de Kaëla.'],
  bibliotheque:['Bibliothèque',56,132,'Les archives de Nyx.'],sanctuaire:['Sanctuaire',0,24,'La Cloche des Adieux.'],hopital:['Hôpital',60,62,'L’hôpital de Hoshimi.'],port:['Port',230,40,'Les bateaux de Hoshimi.'],plage:['Plage',-190,150,'Le bord du lac.'],
  foret:['Forêt',-420,360,'La forêt sacrée.'],toit:['Toit de l’académie',86,-14,'La ville vue d’en haut.']};
const place=(x,z)=>H(x,z)>SEA+.8&&!(window.boites||[]).some(b=>Math.hypot(b.x-x,b.z-z)<Math.max(b.w,b.d)+4)&&!colliders.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+3);
const trouve={};
function lieu(id){if(trouve[id])return trouve[id];const[,x0,z0]=LIEUX[id];
  for(let r=0;r<140;r+=5)for(let a=0;a<6.28;a+=r?5/r:7){const x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;
    if(place(x,z)&&place(x,z+5)&&place(x-4,z)&&place(x+4,z))return trouve[id]=[x,z]}
  return trouve[id]=[x0,z0]}
window.lieuMaya=lieu;
/* point libre (ni eau ni bâtiment) le plus proche */
window.libreMaya=(x0,z0)=>{for(let r=0;r<60;r+=2)for(let a=0;a<6.28;a+=r?2/r:7){const x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;if(place(x,z)&&place(x,z+4))return[x,z]}return[x0,z0]};
window.acteurMaya=r=>acteur(r);window.animerMaya=(a,t,p)=>animer(a,t,p);window.NOMS_MAYA=NOMS;window.scene3dMaya=(l,done,c)=>scene3d(l,done,c);
/* ---------- personnages 3D ---------- */
const ROLES={kori:['hab5'],elya:['hab2','#6a4a58','#d9ffd8'],kaela:['hab0','#ffd873','#ff8a8a'],ondine:['hab4','#dfeaff','#bfe0ff'],nyx:['hab7','#2a1a48','#c8a8ff'],
  rhea:['meiko'],noctharion:['hab3','#1a2250','#5a4a90'],lysea:['hab1','#ff8fc4','#ffffff'],etudiante:['hab2','#8a5a30','#ffd0a0']};
const chargeur=new THREE.GLTFLoader(),sources={};
const charger=n=>sources[n]||(sources[n]=new Promise(ok=>chargeur.load('models/'+n+'.glb',g=>ok(g.scene),undefined,()=>ok(null))));
function acteur(role){const[f,poil,habit]=ROLES[role],g=new THREE.Group(),a={g,os:{},role,t:Math.random()*9};
  charger(f).then(src=>{if(!src)return;const m=window.habitantsAnime.copier(src);
    m.traverse(n=>{const r=n.name.match(/^J_Bip_(?:([LR])_(UpperArm|LowerArm)|C_(Head|Spine))$|^J_Bip_(?:([LR])_(UpperLeg|LowerLeg))$/);if(r)a.os[r[3]||(r[4]?r[4]+r[5]:r[1]+r[2])]=n;if(!n.isMesh)return;n.frustumCulled=false;
      const t=x=>{const c=x.clone();if(poil&&/HAIR/i.test(x.name))c.color.set(poil);else if(habit&&/CLOTH/i.test(x.name))c.color.set(habit);return c};
      n.material=Array.isArray(n.material)?n.material.map(t):t(n.material)});
    const b=new THREE.Box3().setFromObject(m),k=(role==='kori'||role==='noctharion'?2.45:2.25)/(b.max.y-b.min.y);
    m.scale.setScalar(k);m.position.y=-b.min.y*k;if(f!=='meiko')m.rotation.y=Math.PI;g.add(m);a.face=window.visage?.(m);animer(a,0,false)});
  return a}
/* [bras, avant, écart, pli du coude, tête] */
const GESTES={kori:['R',-.5,.5,2.3,.14],kaela:['L',-.9,.7,2.2,0],ondine:['R',-.45,1.15,2.35,.05],nyx:['R',-.65,1.05,2.35,.08],rhea:['L',-.55,1.2,1.7,.16],elya:['R',-.8,1.05,.9,0]};
function animer(a,t,parle){const o=a.os,s=t+a.t;for(const[c,sg]of[['L',1],['R',-1]]){if(o[c+'UpperArm'])o[c+'UpperArm'].rotation.set(parle&&c==='R'?-.35-Math.sin(s*2.4)*.18:0,0,sg*(1.32+Math.sin(s*1.4)*.02));
    if(o[c+'LowerArm'])o[c+'LowerArm'].rotation.y=-sg*(parle&&c==='R'?1.1:.18)}
  a.face?.maj(t,parle,a.emotion||0);
  /* marche, quand le personnage se déplace */
  const pas=a.marche||0;a.phase=(a.phase||0)+pas*.14;for(const[c,sg]of[['L',1],['R',-1]]){const v=pas?Math.sin(a.phase)*sg:0;if(o[c+'UpperLeg'])o[c+'UpperLeg'].rotation.x=v*.6;if(o[c+'LowerLeg'])o[c+'LowerLeg'].rotation.x=pas?-Math.max(0,Math.cos(a.phase)*sg)*.8:0;if(pas&&o[c+'UpperArm'])o[c+'UpperArm'].rotation.x=-v*.45}
  /* geste signature : Kori se frotte la nuque, Ondine bat la mesure sur sa gorge… */
  const G=parle&&GESTES[a.role];if(G){const k=Math.max(0,Math.min(1,Math.sin(s*.8)*2.2-1));if(k>0){const[c,ux,uz,ly,tete]=G,sg=c==='L'?1:-1,u=o[c+'UpperArm'],l=o[c+'LowerArm'];
    if(u&&l){u.rotation.x+=(ux-u.rotation.x)*k;u.rotation.z+=(sg*uz-u.rotation.z)*k;l.rotation.y+=(-sg*ly-l.rotation.y)*k}if(tete&&o.Head)a.penche=tete*k}}else a.penche=0;
  if(o.Head)o.Head.rotation.set((parle?Math.sin(s*5)*.04:0)+(a.penche||0),0,Math.sin(s*.9)*.05);if(o.Spine)o.Spine.rotation.x=Math.sin(s*1.6)*.015}
/* préchargement, pour que les personnages soient là dès la première réplique */
setTimeout(()=>{for(const[f]of Object.values(ROLES))charger(f)},3000);
/* les anciennes silhouettes de l'histoire ne servent plus */
const personnage=(id)=>{const c=CAST[id]||(CAST[id]={});const g=new THREE.Group();if(c.g)scene.remove(c.g);
  Object.assign(c,{n:NOM_DE[id]||id,at:[0,0],pitch:1,g,head:new THREE.Object3D(),armL:new THREE.Object3D(),armR:new THREE.Object3D(),mat:{map:null},faces:{}})};
const nettoyer=()=>{for(const id of['kori','elya','kaela','ondine','nyx','rhea','noctharion','recit'])personnage(id)};
/* ---------- dialogues ---------- */
const css=document.createElement('style');css.textContent=`
#md{position:fixed;inset:0;z-index:40;color:#fff;font-family:Nunito,system-ui,sans-serif}
#md .bande{position:absolute;left:0;right:0;height:7vh;background:#000}#md .boite{box-sizing:border-box;position:absolute;left:50%;transform:translateX(-50%);bottom:calc(7vh + 6px);width:min(820px,96%);background:#1c0f38ee;border:1px solid #d59bff;border-radius:16px;padding:12px 16px 14px;display:flex;gap:14px;box-shadow:0 0 30px #8a3fd066}
#md img{width:84px;height:122px;object-fit:cover;border-radius:10px;border:1px solid #ff9fe0;flex:none}#md b{color:#ff9fe0;font-size:1.05rem}#md p{margin:6px 0 0;line-height:1.45;font-size:1.02rem;color:#fff}
#md .choix{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(7vh + 170px);width:min(560px,92%);display:flex;flex-direction:column;gap:8px;max-height:55vh;overflow:auto}
#md button{font:800 .95rem Nunito,system-ui,sans-serif;color:#fff;background:#3a1c66f2;border:1px solid #ff9fe0;border-radius:10px;padding:11px}#md .passer{position:absolute;right:12px;top:calc(7vh + 8px);padding:6px 14px}
@media(max-width:600px),(max-height:520px){#md img{width:56px;height:80px}#md .boite{padding:8px 12px;min-height:98px}#md p{font-size:.95rem;margin-top:3px}#md .choix{bottom:calc(7vh + 112px)}}`;document.head.append(css);
const el=(t,c,p,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;p&&p.append(e);return e};
function effets(s){for(const e of s.split(',')){const m=e.match(/^(\w+?)([+-]\d+)$/);if(m)mem.aff[m[1]]=(mem.aff[m[1]]||0)+ +m[2];else mem.f[e]=1}garder()}
const aPlat=l=>l.flatMap(x=>x.si?aPlat(mem.f[x.si]?x.l:x.sinon):[x]);
/* scène : les acteurs se placent en arc devant Lyséa, la caméra suit celui qui parle */
function scene3d(l,done,centre){
  if(flying)toggleDragon();if(cine)endDialogue();
  const p=hero.position,[x,z]=centre||[p.x,p.z];p.set(x,H(x,z+5),z+5);hero.rotation.y=Math.PI;body.rotation.x=0;freeze(true);
  const textes=[];(function voir(a){for(const t of a){if(typeof t==='string')textes.push(t);else if(t.si){voir(t.l);voir(t.sinon)}else for(const c of t.c)voir(c[2])}})(l);
  const roles=[...new Set(textes.map(t=>NOMS[t[0]][0]))].filter(r=>ROLES[r]&&r!=='lysea');
  const acteurs={};roles.forEach((r,i)=>{const a=acteur(r),dx=(i-(roles.length-1)/2)*1.6,az=z+Math.abs(dx)*.25;a.g.position.set(x+dx,H(x+dx,az),az);a.g.rotation.y=Math.atan2(-dx,5);scene.add(a.g);acteurs[r]=a});
  const root=el('div','',document.body);root.id='md';el('div','bande',root).style.top=0;el('div','bande',root).style.bottom=0;
  const choix=el('div','choix',root),boite=el('div','boite',root),img=el('img','',boite),col=el('div','',boite),nom=el('b','',col),texte=el('p','',col);
  const passer=el('button','passer',root,'Passer ⏭');
  const d={npc:'recit',lines:[],i:0,n:0,t:0,root,done,acteurs,file:aPlat(l).slice(),qui:'recit',ligne:'',centre:[x,z]};
  const montrer=t=>{const[id,n]=NOMS[t[0]];d.qui=id;d.ligne=t.slice(2);if(d.acteurs[id])d.acteurs[id].emotion=/…|mort|perd|peur|seul|pleur|désolé|oubli/i.test(d.ligne)?-1:0;d.n=0;d.t=0;nom.textContent=n;texte.textContent='';
    img.hidden=id==='recit';if(!img.hidden)img.src=`img/p_${id==='hero'?'lysea':id}.jpg`;texte.style.fontStyle=id==='recit'?'italic':'';
    if(id!=='recit'&&window.speak)try{speak(id==='hero'?'hero':id,d.ligne,'maya',id==='noctharion'?.6:id==='kori'?.8:1.1)}catch(e){}};
  const suite=()=>{if(cine!==d||choix.childElementCount)return;if(d.n<d.ligne.length){d.n=d.ligne.length;return}
    const t=d.file.shift();if(t===undefined)return endDialogue();
    if(typeof t==='string')return montrer(t);
    for(const[libelle,e,rep]of t.c){el('button','',choix,libelle).onclick=ev=>{ev.stopPropagation();effets(e);choix.textContent='';d.file.unshift(...aPlat(rep));d.n=d.ligne.length;suite()}}
    /* les choix restent au-dessus de la boîte, quelle que soit sa hauteur */
    choix.style.bottom=(root.clientHeight-boite.offsetTop+8)+'px'};
  d.next=suite;cine=d;root.onclick=suite;
  /* passer saute les répliques, jamais les choix */
  passer.onclick=e=>{e.stopPropagation();if(choix.childElementCount)return;while(d.file.length&&typeof d.file[0]==='string')d.file.shift();d.n=d.ligne.length;suite()};
  suite()}
dialogue=(npc,lines,done)=>scene3d(lines,done,CAST[npc].at.slice());
endDialogue=()=>{if(!cine)return;const d=cine;cine=null;d.root.remove();if(window.hush)hush();for(const a of Object.values(d.acteurs||{}))scene.remove(a.g);freeze(false);yaw=Math.PI;cam.fov=58;cam.clearViewOffset();cam.updateProjectionMatrix();d.done&&d.done()};
const cible=new V(),regard=new V();
dialogueTick=dt=>{const d=cine;if(d.plans)return d.tick(dt);d.t+=dt;d.n=Math.min(d.ligne.length,d.n+dt*45);const t=d.ligne.slice(0,Math.floor(d.n)),p=d.root.querySelector('p');if(p.textContent!==t)p.textContent=t;
  const[x,z]=d.centre,parle=d.n<d.ligne.length;for(const[r,a]of Object.entries(d.acteurs))animer(a,time,r===d.qui&&parle);
  const a=d.acteurs[d.qui];
  if(a){const q=a.g.position;cible.set(q.x*.9+x*.1+.6,q.y+2.15,q.z+4.4-Math.min(.5,d.t*.08));regard.set(q.x,q.y+1.75,q.z)}
  else if(d.qui==='hero'){const q=hero.position;cible.set(q.x+1.2,q.y+2.4,q.z-3.4);regard.set(q.x,q.y+1.7,q.z)}
  else{cible.set(x+Math.sin(d.t*.15)*3,H(x,z)+3.4,z+11);regard.set(x,H(x,z)+1.5,z)}
  if(!d.pos)d.pos=cible.clone();d.pos.lerp(cible,Math.min(1,dt*5));cam.position.copy(d.pos);cam.lookAt(regard);
  /* l'image est remontée pour que les visages restent au-dessus de la boîte de dialogue */
  const f=innerWidth<innerHeight?62:42,w=$('game').clientWidth,h=$('game').clientHeight,dy=Math.round(h*(w>h?.15:.08));
  if(cam.fov!==f||!cam.view||!cam.view.enabled||cam.view.fullHeight!==h||cam.view.fullWidth!==w){cam.fov=f;cam.aspect=w/h;cam.setViewOffset(w,h,0,dy,w,h);cam.updateProjectionMatrix()}};
/* ---------- actes ---------- */
function etape(s){const e=conv(s);e.src=s;return e}
function conv(s){
  if(s.t==='photo')return{type:'photo',text:s.txt,lieu:s.lieu};
  if(s.t==='cine')return{type:'cine',lieu:s.plans[0].l};
  if(s.t==='scene'){const autre=s.l.map(t=>typeof t==='string'&&NOMS[t[0]][0]).find(r=>r&&ROLES[r]);return{type:'talk',npc:autre||'kori',lines:s.l,lieu:s.lieu}}
  if(s.t==='combat')return{type:'kill',text:s.txt,brut:s.list};
  if(s.t==='boss')return{type:'mini',text:'Affronte '+s.name,name:s.name,title:s.title,model:s.model,lieu:s.lieu,hp:s.hp,attacks:s.attacks,color:s.color,intro:s.intro,last:s.last};
  if(s.t==='final')return{type:'final',text:'Apaise Noctharion',intro:s.intro,last:s.last};
  return{type:'fin'}}
ACTS.length=0;for(const a of HISTOIRE)ACTS.push({t:a.t,n:a.n,resume:a.resume,steps:a.steps.map(etape)});
nettoyer();
/* un combat se déroule près de la dernière scène jouée */
function centreDe(act,i){for(let k=i;k>=0;k--){const l=act.steps[k].lieu;if(l)return lieu(l)}return lieu('parc')}
const avant={enterStep,nextStep,storyStop};
enterStep=()=>{const s=current();if(!s)return;const act=ACTS[story.a];
  if(s.type==='talk'){clearStory();const q=lieu(s.lieu);CAST[s.npc].at=s.at=q;CAST[s.npc].g.position.set(q[0],H(...q),q[1]);qt.textContent=`${act.t} : ${act.n} · ${LIEUX[s.lieu][0]}`;return}
  if(s.type==='fin'){clearStory();return fin()}
  if(s.type==='kill'){const[x,z]=centreDe(act,story.s);s.list=s.brut.map(([t,dx,dz])=>[t,x+dx,z+dz])}
  const spectre=s.type==='mini'&&!KINDS[s.model];
  if(s.type==='mini'){s.at=lieu(s.lieu);if(spectre)s.model='follet'}
  if(spectre)s.spectre=s.name.startsWith('Kori')?'kori':'lysea';
  avant.enterStep();
  /* Kori et la Lyséa d'autrefois gardent leur visage pendant leur duel */
  if(s.spectre&&story.boss){const o=story.boss,a=acteur(s.spectre);o.modele=true;o.skin.children.forEach(c=>c.visible=false);o.skin.add(a.g);o.flap.length=0;o.spin.length=0;o.hover=0;
    a.g.scale.setScalar(1/o.m.scale.x*1.25);a.g.position.y=-o.hover;animer(a,0,false)}};
nextStep=()=>{const a=story.a;avant.nextStep();if(story.a>a){mem.obj.petale=(mem.obj.petale||0)+3;if(a===0){mem.obj.lettre=1;mem.obj.photo=1}mem.obj.potion=(mem.obj.potion||0)+1;garder()}};
storyStop=()=>{if(cine)endDialogue();avant.storyStop()};
/* les scènes d'arrivée des boss parlent aussi avec les nouveaux portraits */
storyStart=fresh=>{if(fresh||story.a>=ACTS.length){story.a=0;story.s=0;saveStory();Object.assign(mem,{aff:{},f:{},rdv:{},lien:{}});garder()}
  initAudio();start(true);story.on=true;hp=maxHp();const[x,z]=lieu('maison');hero.position.set(x,H(x,z+10),z+10);yaw=Math.PI;
  if(!story.s)showAct();else{enterStep();say('Reprise de l’histoire. Suis la lumière dorée.')}};
/* ---------- fin ---------- */
function fin(){
  const jouer=(cle,suite=[])=>{const[titre,,l]=FINS[cle];mem.f['fin_'+cle]=1;garder();
    scene3d([`*|Fin : « ${titre} ».`,...l,...suite],()=>{story.a=ACTS.length;story.s=0;story.on=false;saveStory();window.ecranMaya?.('fin',titre)},lieu('sanctuaire'))};
  const amour=Object.keys(mem.rdv).find(k=>mem.f['amour_'+k]);
  const epilogue=amour?[`*|La promesse : ${NOM_DE[amour]} attend Lyséa sur la colline, le premier soir de juin.`,`${Object.keys(NOMS).find(c=>NOMS[c][0]===amour)}|Tu es venue. Cette fois, il y a un après.`]:[];
  scene3d(['N|La cloche est devant toi. Il faut choisir maintenant.',Q(
    ['Briser la cloche','briser',[]],['La sonner moi-même','sonner',[]],['La confier à Elya','confier',[]])],()=>{
    const f=mem.f,quel=f.sonner?'huit':f.confier?'adieu':f.crue&&f.groupe&&!f.colere&&!f.fuite?'juin':'reste';delete f.briser;delete f.sonner;delete f.confier;jouer(quel,epilogue)},lieu('sanctuaire'))}
/* ---------- rendez-vous ---------- */
window.rdvPossible=k=>{const r=ROMANCES[k];return!mem.rdv[k]&&(mem.lien?.[k]||0)>=LIENS[k].length&&story.a>=r.apres&&(mem.aff[k]||0)>=2&&!Object.keys(mem.rdv).some(x=>mem.f['amour_'+x])};
window.jouerRdv=k=>{const r=ROMANCES[k],c=Object.keys(NOMS).find(x=>NOMS[x][0]===k);if(!playing){start(true);story.on=story.a<ACTS.length;if(story.on)enterStep()}
  scene3d([...r.l,Q([r.oui,'amour_'+k+','+k+'+3',[c+'|Alors c’est promis.']],['Rester amis','ami',[c+'|D’accord. Je garde quand même ce moment.']])],()=>{mem.rdv[k]=1;garder();say('Rendez-vous terminé')},lieu(r.lieu));cine.mood='romance';cine.pluie=k==='kori'};
/* les moments qui précèdent le rendez-vous : complicité, confiance, gêne, désaccord */
const ETAPES=['Complicité','Confiance','Un moment gênant','Désaccord'];
window.lienSuivant=k=>{const i=mem.lien?.[k]||0,c=LIENS[k]?.[i];return c&&story.a>=c[0]?{i,nom:ETAPES[i]}:null};
window.jouerLien=k=>{const i=mem.lien?.[k]||0,[,ou,l]=LIENS[k][i];if(!playing){start(true);story.on=story.a<ACTS.length;if(story.on)enterStep()}
  scene3d(l,()=>{(mem.lien||(mem.lien={}))[k]=i+1;garder();say(`${NOM_DE[k]} — ${ETAPES[i]}`)},lieu(ou));cine.mood='romance'};
window.allerA=id=>{const[x,z]=lieu(id);if(window.cine)return;if(!playing){start(true);story.on=story.a<ACTS.length;if(story.on)enterStep()}if(flying)toggleDragon();hero.position.set(x,H(x,z+9),z+9);yaw=Math.PI;job=-1;gx=1e9;ready=false;sfx('portal')};
/* quêtes annexes : se rendre sur place */
const ANNEXES=window.ANNEXES={chat:['Le chat du marchand','Retrouve-le près du centre-ville.','gare',60],micro:['Un micro pour Ondine','Apporte-le au parc.','parc',80],livre:['Le livre en retard','Rapporte-le à la bibliothèque.','bibliotheque',80],
  sabre:['Le sabre oublié','Il est resté à la plage.','plage',100],tour:['Photos de Hoshimi','Photographie le port.','port',120]};
setInterval(()=>{if(!playing||window.cine)return;const p=hero.position;for(const[k,[n,,l,gain]]of Object.entries(ANNEXES)){if(mem.quete[k]!==1)continue;const[x,z]=lieu(l);
  if(Math.hypot(p.x-x,p.z-z)<9){mem.quete[k]=2;reward(1,gain);mem.obj.petale=(mem.obj.petale||0)+1;garder();say(`${n} : terminée, +${gain} éclats`)}}},700);
})();
