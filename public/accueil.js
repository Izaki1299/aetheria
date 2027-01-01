/* Écran d'accueil MAYA : remplace l'habillage du menu principal (à charger après maya.js) */
(()=>{const m=document.getElementById('mm');if(!m)return;
const ancien=m.onclick,credit=m.querySelector('small');
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}};
const css=document.createElement('style');css.textContent=`
#mm.ac{display:block;padding:0;overflow:hidden;font-family:Nunito,system-ui,sans-serif;color:#fff;background:linear-gradient(90deg,#1a0b33f2,#2b104bb0 34%,transparent 66%),linear-gradient(0deg,#1a0b33e6,transparent 30%,#ff7ab022)}
#mm.ac[hidden]{display:none}
#mm.ac button{all:unset;box-sizing:border-box;cursor:pointer;animation:none;letter-spacing:0;font-size:1rem}
#mm.ac button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.ac-col{position:absolute;left:4vw;top:0;bottom:44px;width:min(340px,88vw);display:flex;flex-direction:column;justify-content:safe center;overflow-y:auto}
#mm.ac h1{margin:0;font:700 clamp(3.4rem,11vh,6.5rem)/1 'Dancing Script',cursive;letter-spacing:.02em;text-shadow:0 0 24px #ff6fc8,0 4px 0 #8b3a9b;animation:none}
.ac-sous{margin:0 0 3vh;opacity:.9;font-style:italic}
#mm.ac .ac-col button{display:flex;gap:14px;align-items:center;flex:none;padding:min(1.2vh,11px) 16px;border-radius:10px;border:1px solid transparent;font-size:1.12rem;font-weight:700}
#mm.ac .ac-col button:hover,#mm.ac .ac-col button:focus{background:linear-gradient(90deg,#e868d8cc,#7b3fd044);border-color:#ffb8ef;box-shadow:0 0 18px #e868d877}
.ac-niv{position:absolute;right:3vw;top:18px;padding:8px 20px;border-radius:30px;background:#231044d9;border:1px solid #c58cff88}
#mm.ac .ac-fete{position:absolute;right:3vw;bottom:60px;padding:14px 22px;border-radius:12px;background:#3b155fe6;border:1px solid #ff9fe0}
.ac-bas{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;gap:12px;padding:12px 4vw;background:#140828cc;font-size:.85rem}
.ac-page{position:absolute;inset:0;z-index:5;overflow:auto;padding:24px 5vw 70px;background:#1b0c36f5}
.ac-page h2{font-size:1.8rem;margin:0 0 18px}
.ac-grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin:0 0 18px}
.ac-carte{padding:16px;border-radius:12px;background:#3a1c66aa;border:1px solid #c58cff66}
.ac-carte b{display:block;font-size:1.1rem}
#mm.ac .ac-page button{padding:10px 18px;margin:0 8px 8px 0;border-radius:8px;background:#5a2a8c;border:1px solid #c58cff}
#mm.ac .ac-page button[aria-pressed=true]{background:#d553c4}
.ac-page canvas{position:static;width:min(100%,560px);height:auto;pointer-events:auto}
.ac-petale{position:absolute;top:-20px;width:11px;height:8px;border-radius:80% 0;background:#ffaad8;pointer-events:none;animation:acP linear infinite}
@keyframes acP{to{transform:translate(12vw,108vh) rotate(700deg)}}
@media(prefers-reduced-motion:reduce){.ac-petale{display:none}}`;
document.head.append(css);
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap">');
const MENU=[['play','▶','Jouer','Commencez votre aventure dans le monde de MAYA.'],['story','📖','Histoire','Suivez l’histoire de Lyséa.'],['persos','👥','Personnages','Rencontrez les héros.'],['inv','🎒','Inventaire','Vos éclats, armes et tenues.'],['shop','🛍️','Boutique','Tenues et armes.'],['quetes','📜','Quêtes','Suivez votre progression.'],['carte','🗺️','Carte','Les royaumes à explorer.'],['param','⚙️','Paramètres','Graphismes, audio et ambiance.'],['quit','⏻','Quitter le jeu','À bientôt.']];
m.className='ac';
m.innerHTML=`<div class="ac-col"><h1>Maya</h1><p class="ac-sous">Une histoire, mille émotions</p>${MENU.map(([a,i,t])=>`<button data-a="${a}"><span aria-hidden="true">${i}</span>${t}</button>`).join('')}</div><div class="ac-niv"></div><button class="ac-fete" data-a="fete">🌸 Festival des Cerisiers ›</button><div class="ac-bas"><span class="ac-aide"></span><span>Entrée / Ⓐ Confirmer · Échap / Ⓑ Retour</span></div><div class="ac-page" hidden></div>`;
for(let i=0;i<24;i++){const p=document.createElement('i');p.className='ac-petale';p.style.cssText=`left:${Math.random()*100}%;animation-duration:${9+Math.random()*10}s;animation-delay:-${Math.random()*18}s`;m.append(p)}
if(credit){credit.style.cssText='position:absolute;right:3vw;bottom:44px;opacity:.6;font-size:10px';m.append(credit)}
/* illustration facultative : placez public/accueil.jpg */
const fond=new Image();fond.onload=()=>m.style.background=`linear-gradient(90deg,#1a0b33ee,transparent 60%),url(accueil.jpg) center/cover`;fond.src='accueil.jpg';
const $q=s=>m.querySelector(s),page=$q('.ac-page');
const carte=(t,d)=>`<div class="ac-carte"><b>${t}</b>${d}</div>`,grille=a=>`<div class="ac-grille">${a.join('')}</div>`;
const REGLAGES=[['quality','Graphismes',['Élevés','Légers']],['music','Musique',['Activée','Coupée']],['fx','Bruitages',['Activés','Coupés']],['sky','Moment de la journée',SKIES.map(s=>s.n)]];
const PAGES={
persos:()=>['Personnages',grille(['Lyséa','Kori','Elya','Kaëla','Ondine','Nyx','Rhéa'].map(n=>carte(n,n==='Lyséa'?'Héroïne':n==='Kori'?`Lien : ${lire('maya-actes').lien||0}`:'Gardienne')))+'<button data-a="perso">Personnaliser Lyséa</button>'],
inv:()=>['Inventaire',grille([carte('Éclats',save.coins),carte('Points',save.pts),carte('Cristaux',`${got}/12`)])+'<h3>Armes</h3>'+grille(save.weapons.map(i=>carte(WEAPONS[i].n,look.weapon===i?'Équipée':'Possédée')))+'<h3>Tenues</h3>'+grille(save.skins.map(i=>carte(SKINS[i].n,look.skin===i?'Équipée':'Possédée')))],
quetes:()=>{const v=lire('maya-actes').vu||{};return['Quêtes',grille([['ville','La lumière d’Hikari'],['neige','La Reine des Glaces'],['foret','La forêt sacrée'],['lac','Les ruines d’Asahi'],['volcan','Le dernier gardien']].map(([k,t],i)=>carte(t,`Acte ${i<3?'I'.repeat(i+1):i===3?'III (lac)':'IV'} : ${v[k]?'découvert':'à découvrir'}`)).concat(carte('Les cristaux d’aurore',`${got}/12 récupérés`)))]},
carte:()=>['Carte','<canvas width="560" height="560" aria-label="Carte des royaumes"></canvas>'],
param:()=>['Paramètres',REGLAGES.map(([k,t,l])=>`<h3>${t}</h3>`+l.map((n,i)=>`<button data-k2="${k}" data-v="${i}" aria-pressed="${look[k]===i}">${n}</button>`).join('')).join('')],
fete:()=>['Festival des Cerisiers','<p>L’événement est en préparation.</p>'],
quit:()=>['Merci d’avoir joué à MAYA','<p>À bientôt… ♡ Vous pouvez fermer l’onglet.</p>']};
function dessiner(){const c=page.querySelector('canvas');if(!c)return;const x=c.getContext('2d'),pts=[{n:'Ville',x:0,z:0,c:0xff9fe0},...ZONES],e=250/Math.max(...pts.map(p=>Math.max(Math.abs(p.x),Math.abs(p.z))),1);
 x.font='bold 16px sans-serif';x.textAlign='center';for(const p of pts){const X=280+p.x*e*.85,Y=280+p.z*e*.85;x.fillStyle='#'+(p.c||0xc58cff).toString(16).padStart(6,'0');x.beginPath();x.arc(X,Y,14,0,7);x.fill();x.fillStyle='#fff';x.fillText(p.n,X,Y+34)}}
let dernier='play';
function ouvrir(a){const[t,h]=PAGES[a]();page.innerHTML=`<button data-a="retour">‹ Retour</button><h2>${t}</h2>${h}`;page.hidden=false;dessiner();page.querySelector('button').focus()}
function fermer(){page.hidden=true;$q(`[data-a="${dernier}"]`)?.focus()}
m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{a,k2,v}=b.dataset;initAudio();sfx('click');
 if(k2){look[k2]=+v;apply();ouvrir('param')}
 else if(a==='retour')fermer();
 else if(PAGES[a]){dernier=a;ouvrir(a);if(a==='quit')window.close()}
 else{page.hidden=true;ancien({target:{dataset:{a}}})}};
const aide=e=>{const l=MENU.find(x=>x[0]===e.target.closest?.('button')?.dataset.a);if(l)$q('.ac-aide').textContent=l[3]};
m.addEventListener('focusin',aide);m.addEventListener('pointerover',aide);$q('.ac-aide').textContent=MENU[0][3];
const boutons=()=>[...m.querySelectorAll(page.hidden?'.ac-col button, .ac-fete':'.ac-page button')];
const bouger=d=>{const l=boutons(),i=l.indexOf(document.activeElement);l[i<0?0:(i+d+l.length)%l.length]?.focus()};
addEventListener('keydown',e=>{if(m.hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bouger(e.key==='ArrowDown'?1:-1)}else if(e.key==='Escape'&&!page.hidden)fermer()});
let avant=[];(function manette(){requestAnimationFrame(manette);const g=navigator.getGamepads?.()[0];if(!g||m.hidden)return;const n=g.buttons.map(b=>b.pressed),neuf=i=>n[i]&&!avant[i];
 if(neuf(13))bouger(1);if(neuf(12))bouger(-1);if(neuf(0))boutons().includes(document.activeElement)?document.activeElement.click():bouger(1);if(neuf(1)&&!page.hidden)fermer();avant=n})();
setInterval(()=>{if(!m.hidden)$q('.ac-niv').textContent=`Niv. ${1+Math.floor(save.pts/20)} · Lyséa`},500);
})();
