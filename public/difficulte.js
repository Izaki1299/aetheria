/* Choix de la difficulté. pv : vie des boss ; degats : ce que tu subis ; cadence : vitesse des attaques des boss */
'use strict';
(()=>{
const NIVEAUX=[{n:'Facile',pv:1,degats:.8,cadence:1},{n:'Normal',pv:2.5,degats:1.2,cadence:1.15},{n:'Difficile',pv:4,degats:1.8,cadence:1.4},{n:'Cauchemar',pv:7,degats:2.8,cadence:1.8}];
let i=1;try{const v=localStorage.getItem('aetheria-difficulte');if(v!==null&&NIVEAUX[+v])i=+v}catch(e){}
/* plus de vie pour les boss : chaque coup compte pour moins (la barre de vie reste juste) */
const coup=hurt;hurt=function(s,d){coup(s,s.boss?d/NIVEAUX[i].pv:d)};
const subir=damage;damage=function(n){subir(n*NIVEAUX[i].degats)};
let avant=performance.now();(function rythme(now){requestAnimationFrame(rythme);const dt=Math.min(.05,Math.max(0,((now||avant)-avant)/1000));avant=now||avant;
  const o=story.boss;if(o&&playing&&!window.cine)o.acd-=dt*(NIVEAUX[i].cadence-1)})();
const b=document.createElement('button');document.getElementById('shortcuts').appendChild(b);
const ecrire=()=>b.textContent='⚔️ '+NIVEAUX[i].n;ecrire();
b.onclick=()=>{i=(i+1)%NIVEAUX.length;try{localStorage.setItem('aetheria-difficulte',i)}catch(e){}ecrire();b.blur()};
})();
