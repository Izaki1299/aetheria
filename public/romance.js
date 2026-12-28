/* Romance du mode histoire : Lyséa et Kori, une scène à la fin de chaque acte */
'use strict';
(()=>{
const VILLAGE=[7,14];
const g=person({skin:0,hair:0,top:0x2f4a7a,pants:0x2a2a35});scene.add(g);
const u=g.userData;if(u.hat)u.hat.visible=false;
CAST.kori={n:'Kori, le porteur de lanternes',pitch:.7,at:VILLAGE,g,head:u.head,armL:u.armL,armR:u.armR,mat:{map:null},faces:{base:null,blink:null,open:null}};
g.position.set(VILLAGE[0],H(...VILLAGE),VILLAGE[1]);
const scene_=(at,...l)=>Object.assign(talk('kori',l.map(([w,t])=>L(w,t))),{at});
const K='kori',Y='hero';
const SCENES=[
 scene_(VILLAGE,[K,'Attends ! Tu pars sans lumière ? Tiens, prends ma lanterne.'],[Y,'Ça fait mille ans qu\'il ne fait plus nuit. À quoi sert une lanterne ?'],[K,'Mon père disait qu\'un jour, quelqu\'un en aurait besoin. Je crois que c\'est toi.'],[Y,'… Merci, Kori. Je te la rapporterai.'],[K,'Alors ça m\'oblige à te revoir.']),
 scene_([-500,-338],[Y,'Kori ? Tu m\'as suivie jusque dans la neige ?'],[K,'Ta lanterne manquait d\'huile. Bon… c\'est une excuse.'],[Y,'Tu trembles.'],[K,'Un peu. Reste près de moi une minute, le temps que ça passe.']),
 scene_([500,-278],[K,'Écoute. Le lac chante à nouveau.'],[Y,'Ma mère fredonnait quelque chose comme ça.'],[K,'Tu peux pleurer, tu sais. Je regarde ailleurs.'],[Y,'Non. Regarde-moi. Ça va mieux quand tu es là.']),
 scene_([-488,378],[Y,'Et si je me trompais ? Et si libérer la nuit détruisait tout ?'],[K,'Alors on se trompera ensemble. Je ne te laisse pas seule.'],[Y,'Pourquoi tu fais tout ça ?'],[K,'Je te le dirai quand le soleil se couchera.']),
 scene_([488,333],[K,'Ta main est brûlée. Donne.'],[Y,'Ce n\'est rien.'],[K,'Pour moi, ce n\'est pas rien.'],[Y,'… Kori. Après la citadelle, je veux que tu sois là.'],[K,'J\'y serai. Avec la lanterne.']),
 scene_(VILLAGE,[K,'Le soleil s\'est couché. J\'avais promis de te répondre.'],[Y,'Je t\'écoute.'],[K,'Je t\'aime, Lyséa. Depuis le jour où tu as accepté ma lanterne.'],[Y,'Moi aussi, je t\'aime. Allume-la, Kori. C\'est notre première nuit.'])];
SCENES.forEach((s,i)=>{const a=ACTS[i].steps;i<5?a.push(s):a.splice(a.findIndex(e=>e.type==='credits'),0,s)});
/* Kori rejoint l'endroit de sa prochaine scène */
let ici=VILLAGE;
(function suivre(){requestAnimationFrame(suivre);if(window.cine)return;const s=ACTS[story.a]?.steps[story.s],but=s&&s.npc==='kori'?s.at:VILLAGE;
  if(but!==ici){ici=CAST.kori.at=but;g.position.set(but[0],H(...but),but[1])}})();
})();
