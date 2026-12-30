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
/* tous les boutons de gauche dans une seule grille, pour qu'ils ne se recouvrent plus */
const barre=document.getElementById('shortcuts'),cote=document.getElementById('side');
if(cote)barre.append(...cote.children);
barre.style.display='grid';barre.style.gridTemplateColumns='auto auto';barre.style.justifyItems='start';
/* à la première partie, on demande la difficulté */
let choisi=false;try{choisi=localStorage.getItem('aetheria-difficulte')!==null}catch(e){}
if(!choisi)(function attendre(){if(!playing||window.cine)return requestAnimationFrame(attendre);
  const f=document.createElement('div');f.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:80;background:#171330f2;color:#fff;border:2px solid #ffd27f;border-radius:14px;padding:16px;text-align:center;width:min(360px,90%)';
  f.textContent='Choisis ta difficulté';
  NIVEAUX.forEach((v,n)=>{const c=document.createElement('button');c.textContent=v.n;c.style.cssText='display:block;width:100%;margin-top:8px';c.onclick=()=>{i=n;try{localStorage.setItem('aetheria-difficulte',n)}catch(e){}ecrire();f.remove();c.blur()};f.appendChild(c)});
  document.body.appendChild(f);
  (function masquer(){if(!f.isConnected)return;f.hidden=!!window.cine;requestAnimationFrame(masquer)})()})();
})();
