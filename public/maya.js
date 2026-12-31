/* MAYA : cinq actes, choix, lien avec Kori et trois fins */
'use strict';
(()=>{
let e={lien:0,foi:'',vu:{}};try{e=Object.assign(e,JSON.parse(localStorage.getItem('maya-actes')))}catch(x){}
const garder=()=>{try{localStorage.setItem('maya-actes',JSON.stringify(e))}catch(x){}};
function scene_(lignes,choix){window.cine=true;const d=document.createElement('div');
 d.style.cssText='position:absolute;left:4%;right:4%;bottom:6%;z-index:12;background:#0d0f2cee;border:2px solid #ffd27a;border-radius:16px;padding:16px;color:#fff;font:700 1rem Nunito,sans-serif;max-height:60%;overflow:auto';
 document.getElementById('game').appendChild(d);let i=0;
 const bouton=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='display:block;margin:10px 0 0;width:100%';b.onclick=f;d.appendChild(b)};
 const fin=()=>{d.remove();window.cine=false;garder()};
 (function suite(){d.textContent=lignes[i];if(++i<lignes.length)bouton('Continuer',suite);else if(choix)for(const[t,f]of choix)bouton(t,()=>{f();fin()});else bouton('Continuer',fin)})()}
const ACTES={
 ville:()=>scene_(['Acte I — Hikari. Une étrange lumière traverse le ciel. Des monstres attaquent.','Kori : « Reste derrière moi. Tu comptais les affronter seule ? »','Sous la ville, le premier fragment te montre un homme dans un château. « Elle est enfin revenue… »','Un habitant supplie : sa famille est en danger, mais le sanctuaire aussi.'],
  [['Sauver la famille',()=>{e.famille=true;e.lien++}],['Protéger le sanctuaire',()=>{e.famille=false;save.coins+=150;persist();wallet()}]]),
 neige:()=>scene_(['Acte II — Yukihana. La Reine des Glaces ne détruit pas ce royaume : elle protège quelque chose.','Au chalet, pendant la tempête. Kori : « J’ai peur de perdre encore quelqu’un d’important. »'],
  [['« Je suis là. »',()=>e.lien+=2],['« Toi, avoir peur ? »',()=>e.lien++],['Rester silencieuse',()=>{}]]),
 foret:()=>scene_(['Acte III — Midori. La forêt sacrée est reliée au grand lac d’Asahi.',e.famille?'La famille que tu as sauvée vit ici et t’ouvre un passage.':'Les gardiens du sanctuaire te confient leur carte.','Miyu : « Si on reste ensemble, personne ne disparaît. D’accord ? »']),
 lac:()=>scene_(['Asahi. Dans les ruines, un message d’Azeroth : il ne voulait que réparer son passé.','Selene : « Le pouvoir de Kori vient du roi. Demande-lui. »'],
  [['Protéger Kori',()=>{e.foi='kori';e.lien+=2}],['Écouter Selene',()=>e.foi='selene']]),
 volcan:()=>scene_(['Acte IV — Enkazan. Les fragments s’embrasent dans le volcan.',e.foi==='selene'?'Kori : « Tu as douté de moi… Je viens quand même. »':'Kori : « Tu m’as cru. Je ne l’oublierai pas. »','Le dernier gardien s’éveille. La forteresse d’Azeroth t’attend.'])};
function epilogue(){e.fini=true;
 scene_(e.lien>=4&&e.foi==='kori'?['Acte V — Fin « Les mondes réunis ».','Azeroth accepte de laisser partir son passé. Kori prend ta main : « Cette fois, je reste. »']
  :e.lien>=2?['Acte V — Fin « La promesse ».','Les royaumes renaissent. Kori part chercher ses souvenirs et promet de revenir.']:['Acte V — Fin « La lumière seule ».','Le monde est sauvé, mais Kori disparaît avec les ombres.'],
  [['Terminer',()=>{}],['Recommencer les choix',()=>e={lien:0,foi:'',vu:{}}]])}
let boss=null;
setInterval(()=>{if(!playing||window.cine)return;const p=hero.position;
 const t=slimes.find(o=>o.titan);if(t)boss=t;if(boss&&boss.dead){boss=null;return epilogue()}
 if(slimes.some(o=>!o.dead&&Math.hypot(o.x-p.x,o.z-p.z)<16))return;
 const z=ZONES.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<170),id=z?z.id:Math.hypot(p.x,p.z)<150?'ville':'';
 if(ACTES[id]&&!e.vu[id]){e.vu[id]=1;ACTES[id]()}},1500);
})();
