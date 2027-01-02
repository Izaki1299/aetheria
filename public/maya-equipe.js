/* MAYA — compagnons au combat, photos du récit, cinématiques d'actes et ambiance de chaque étape */
'use strict';
(()=>{
const mem=window.MEM,lieu=window.lieuMaya;
const etape=()=>story.on?ACTS[story.a]?.steps[story.s]:null;
/* ---------- qui se bat à tes côtés ---------- */
const EQUIPE=[[],['kaela'],['ondine','kaela'],['nyx','ondine'],['kori','ondine','rhea'],[],['kaela','ondine','rhea','nyx','kori'],['kaela','nyx'],['kaela','ondine','nyx','rhea','kori']];
const STYLE={kaela:{portee:3.2,deg:3,rythme:1.3,txt:'Kaëla'},ondine:{portee:18,deg:1.4,rythme:1.6,coul:0x80c8ff},nyx:{portee:20,deg:2,rythme:2.2,coul:0xb070ff},
  rhea:{portee:24,deg:2.2,rythme:1.9,coul:0xffa040},kori:{portee:3.2,deg:2.6,rythme:1.2,coul:0x7040c0},elya:{portee:0,soin:6,rythme:4}};
/* les absents ne combattent pas */
function equipe(){const a=story.a,f=mem.f;let l=EQUIPE[a]||[];
  if(a===3&&!f.groupe)l=[];if(a>=6){if(f.colere)l=l.filter(r=>r!=='kori');if(f.fuite)l=l.filter(r=>r!=='nyx')}
  if(a===8&&(f.verite||f.elya))l=[...l,'elya'];return l}
let amis=[];
const renvoyer=()=>{for(const a of amis)scene.remove(a.g);amis=[]};
function appeler(){renvoyer();const p=hero.position;equipe().slice(0,4).forEach((r,i)=>{const a=acteurMaya(r);a.off=[(i%2?1:-1)*(2.2+Math.floor(i/2)*1.6),1.5+i*.5];a.recharge=1+i*.4;a.g.position.set(p.x+a.off[0],p.y,p.z+a.off[1]);scene.add(a.g);amis.push(a)})}
let avant=performance.now();
function combattre(){requestAnimationFrame(combattre);const now=performance.now(),dt=Math.min(.1,(now-avant)/1000);avant=now;
  if(!amis.length||!playing||window.cine)return;const p=hero.position;
  for(const a of amis){const st=STYLE[a.role],q=a.g.position;let cible=null,d=28;
    if(st.deg)for(const o of slimes){if(o.dead)continue;const k=Math.hypot(o.x-p.x,o.z-p.z);if(k<d){d=k;cible=o}}
    let tx=p.x+a.off[0],tz=p.z+a.off[1],stop=.6,loin=0;
    if(cible){loin=Math.hypot(cible.x-q.x,cible.z-q.z)-(cible.r||1);if(st.portee<5){tx=cible.x;tz=cible.z;stop=(cible.r||1)+2}}
    const dx=tx-q.x,dz=tz-q.z,l=Math.hypot(dx,dz);if(Math.hypot(p.x-q.x,p.z-q.z)>45){q.x=p.x+a.off[0];q.z=p.z+a.off[1]}
    a.marche=l>stop?1:0;if(a.marche){const v=Math.min(l-stop,dt*11);q.x+=dx/l*v;q.z+=dz/l*v}
    q.y=Math.max(H(q.x,q.z),SEA);a.g.rotation.y=cible?Math.atan2(cible.x-q.x,cible.z-q.z):a.marche?Math.atan2(dx,dz):hero.rotation.y;
    a.recharge-=dt;let frappe=false;
    if(a.recharge<0){if(st.soin){if(hp<maxHp()){hp=Math.min(maxHp(),hp+st.soin);spark(p,0x90ffb0,14,6,.8,0);a.recharge=st.rythme}}
      else if(cible&&loin<st.portee){hurt(cible,st.deg);a.recharge=st.rythme;a.coup=.35;frappe=true}}
    animerMaya(a,time,false);
    a.coup=Math.max(0,(a.coup||0)-dt);if(a.coup&&a.os.RUpperArm)a.os.RUpperArm.rotation.set(-1.9+a.coup*3,0,-.7);
    if(frappe&&st.coul)for(let k=1;k<6;k++)spark(q.clone().lerp(cible.m.position,k/6).setY(q.y+1.6),st.coul,3,2,.4,0)}}
combattre();
/* ---------- photos du récit ---------- */
let scenePhoto=[];
const ranger=()=>{for(const g of scenePhoto)scene.remove(g);scenePhoto=[];window.cibles=[]};
const chargeur=new THREE.GLTFLoader();
function installer(s){ranger();const[x,z]=lieu(s.lieu);s.at=[x,z];
  for(const[n,quoi,dx,dz]of s.src.cibles){const[px,pz]=libreMaya(x+dx,z+dz),g=new THREE.Group();g.position.set(px,H(px,pz),pz);scene.add(g);scenePhoto.push(g);
    if(quoi.startsWith('modele:'))chargeur.load(quoi.slice(7),m=>{const o=m.scene,b=new THREE.Box3().setFromObject(o),k=2.4/((b.max.y-b.min.y)||1);o.scale.setScalar(k);o.position.y=-b.min.y*k;g.add(o)});
    else{const a=acteurMaya(quoi);g.add(a.g)}
    window.cibles.push({n,x:px,z:pz})}}
const questBase=questAt;
questAt=()=>{const s=etape();if(s?.type==='photo'){const o=window.cibles.find(o=>!o.pris);return o?[o.x,o.z]:s.at}return questBase()};
setInterval(()=>{const s=etape();if(s?.type!=='photo'||window.cine||!window.cibles.length)return;
  const reste=window.cibles.filter(o=>!o.pris);s.text=reste.length?`📷 Photographie : ${reste[0].n} (${3-reste.length}/3)`:s.src.txt;
  if(!reste.length){ranger();say('Les trois photos sont prises');nextStep()}},600);
/* ---------- cinématiques ---------- */
const MENEUR=['elya','kaela','ondine','kaela','nyx','kori','elya','nyx','kori'];
const vus={};
const entree=enterStep;
enterStep=()=>{const s=current();if(!s)return;const act=ACTS[story.a];
  /* chaque acte s'ouvre sur sa ville, puis sur celui ou celle qui le porte */
  if(story.s===0&&!vus[story.a]){vus[story.a]=1;const l=act.steps.find(x=>x.src?.lieu)?.src.lieu||'parc';
    return cinematique([{l:story.a?l:'plage',vue:'large',d:5,txt:story.a?act.resume:'Hoshimi, une ville au bord du lac. Le printemps commence. Encore.'},
      {l,vue:'contre',d:4,qui:MENEUR[story.a],txt:`${act.t} — ${act.n}`}],()=>enterStep())}
  ranger();
  if(s.type==='cine'){clearStory();return cinematique(s.src.plans,nextStep)}
  entree();
  if(s.type==='photo'){installer(s);say('Touche 📷 près des sujets qui brillent sur la carte')}
  if(['kill','mini','final'].includes(s.type))appeler();else renvoyer()};
const fresh=storyStart;storyStart=f=>{if(f)for(const k in vus)delete vus[k];fresh(f)};
const stop=storyStop;storyStop=()=>{renvoyer();ranger();partition(null);ambiance('');stop()};
/* ---------- le duel contre Kori peut se perdre ---------- */
const defaite=window.onDefeat;
window.onDefeat=()=>{const o=story.boss;if(story.on&&o&&o.name.startsWith('Kori')){clearStory();mem.f.duel_perdu=1;garderMaya();hp=maxHp();
    return scene3dMaya(['*|Lyséa tombe. Kori lâche son arme avant elle.','K|Relève-toi. S’il te plaît. Je ne sais pas gagner contre toi.','H|Alors arrête de te battre et parle.'],nextStep,lieu('sanctuaire'))}
  defaite&&defaite()};
/* ---------- trois phases pour le dernier boss, ambiance et musique ---------- */
let phaseVue=-1;
setInterval(()=>{const o=story.boss;
  if(o?.titan&&o.met&&o.phase!==phaseVue&&!window.cine){phaseVue=o.phase;say(['Les jours','Les regrets','L’adieu'][o.phase]||'')}else if(!o)phaseVue=-1;
  if(!playing){partition(window.cine&&cine?.fin?'fin':document.querySelector('#mu:not([hidden])')?'romance':null);ambiance('');return}
  const s=etape();let m=null,pluie=false;
  if(cine?.mood){m=cine.mood;pluie=cine.pluie}
  else if(s){if(o&&(o.met||o.titan))m='boss';
    else if(s.type==='cine')m='mystere';
    else if(s.src?.lieu==='sanctuaire'||s.src?.lieu==='bibliotheque')m='mystere';
    else if(story.a===4)m='boucle';
    else if(s.type!=='kill')m='quotidien';else m='boss';
    pluie=!!s.src?.pluie}
  partition(m);ambiance(m,pluie)},700);
})();
