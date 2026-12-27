/* Intro cinématique, menu principal et images de la boutique */
(()=>{const box=$('play').parentElement;let mode='main',t0=performance.now(),angle=0;
const css=document.createElement('style');css.textContent=`#mm{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;justify-content:safe center;gap:10px;overflow-y:auto;padding:0 8vw;background:linear-gradient(90deg,#050302ee,#05030288 40%,transparent 70%);font-family:'Cinzel','Times New Roman',serif;color:#e9d9b0}
#mm[hidden]{display:none}#mm h1{font-size:clamp(3rem,9vw,7rem);margin:0 0 4vh;font-weight:400;letter-spacing:.12em;text-shadow:0 0 30px #c8661c99;animation:mmT 3.5s both}
#mm button{all:unset;cursor:pointer;width:max-content;font-size:1.5rem;letter-spacing:.14em;padding:8px 40px 8px 4px;border-bottom:1px solid transparent;animation:mmB 1s 3.2s both}
#mm button:hover,#mm button:focus-visible{color:#fff;border-color:#d9a44a;background:linear-gradient(90deg,#d9a44a33,transparent)}
#mm i{position:absolute;left:0;right:0;height:9vh;background:#000}#mm i:first-of-type{top:0}#mm i:last-of-type{bottom:0}
#mm canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mm .noir{position:absolute;inset:0;background:#000;pointer-events:none;animation:mmN 3s forwards}
#mm.vite *{animation-delay:0s!important;animation-duration:.2s!important}
@keyframes mmN{40%{opacity:1}to{opacity:0}}@keyframes mmT{from{opacity:0;letter-spacing:.6em;filter:blur(8px)}}@keyframes mmB{from{opacity:0;transform:translateX(-30px)}}
.shot{width:100%;height:150px;object-fit:contain;background:radial-gradient(#3a3f80,#12142e);border-radius:8px}`;document.head.append(css);
const m=document.createElement('div');m.id='mm';m.innerHTML='<canvas></canvas><span class="noir" style="z-index:1"></span><i></i><h1 style="position:relative;z-index:2">Aetheria</h1><button data-a="play">Jouer</button><button data-a="story">Histoire</button><button data-a="shop">Boutique</button><button data-a="perso">Personnage</button><button data-a="quit">Quitter le jeu</button><i></i>';
document.body.append(m);addEventListener('pointerdown',()=>m.classList.add('vite'),{once:true});
const back=document.createElement('button');back.textContent='Retour au menu';back.onclick=()=>mode='main';box.prepend(back);
m.onclick=e=>{const a=e.target.dataset.a;if(!a)return;initAudio();sfx('click');
 if(a==='play')$('play').click();else if(a==='story')$('storyBtn').click();else if(a==='shop')$('m-shop').click();else if(a==='perso')mode='perso';
 else{window.close();e.target.textContent='Partie sauvegardée, tu peux fermer l’onglet'}};
const cv=m.querySelector('canvas'),c=cv.getContext('2d');const taille=()=>{cv.width=innerWidth;cv.height=innerHeight};taille();addEventListener('resize',taille);addEventListener('keydown',e=>{if(e.code==='Escape'&&!playing&&mode==='perso')mode='main'});
const braises=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()]);
/* plan de caméra lent, en contre-plongée autour de l'héroïne */
const render=composer.render.bind(composer);composer.render=(...a)=>{if(!playing&&!window.cine&&mode==='main'){const p=hero.position,r=6.5+Math.max(0,1-(performance.now()-t0)/8000)*16;angle=Math.sin(performance.now()*.00012)*.8;
 cam.position.set(p.x+Math.sin(angle)*r,p.y+1.1,p.z+Math.cos(angle)*r);cam.lookAt(p.x,p.y+2,p.z)}render(...a)};
(function tick(){requestAnimationFrame(tick);if(playing)mode='main';back.hidden=playing;
 m.hidden=!!document.getElementById('gate')||playing||mode==='perso'||!$('panel').hidden||!!window.cine;box.style.visibility=!playing&&mode==='main'?'hidden':'';
 if(!m.hidden){c.clearRect(0,0,cv.width,cv.height);for(const b of braises){b[1]-=.0008+b[2]*.002;if(b[1]<0)b[1]=1;c.fillStyle=`rgba(255,${120+b[2]*100|0},40,${b[1]})`;c.fillRect((b[0]+Math.sin(b[1]*9+b[2]*6)*.02)*cv.width,b[1]*cv.height,1+b[2]*2.5,1+b[2]*2.5)}}})();
/* images 3D des armes et des tenues */
function portrait(o){const s=new THREE.Scene(),k=new THREE.PerspectiveCamera(30,1,.1,50),d=new THREE.DirectionalLight(0xffffff,.8);d.position.set(2,3,4);s.add(new THREE.HemisphereLight(0xffffff,0x444466,.9),d,o);k.position.set(1.2,1.6,5.2);k.lookAt(0,1.22,0);R2.render(s,k);return R2.domElement.toDataURL()}
const R2=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R2.setSize(300,300);R2.outputEncoding=R.outputEncoding;
const cache={};function photo(obj){const s=new THREE.Scene(),k=new THREE.PerspectiveCamera(30,1,.05,100),d=new THREE.DirectionalLight(0xffffff,1.2);d.position.set(2,3,4);s.add(new THREE.HemisphereLight(0xffffff,0x444466,1),d);
 const o=obj.clone(true);o.visible=true;o.position.set(0,0,0);s.add(o);const b=new THREE.Box3().setFromObject(o),v=b.getCenter(new THREE.Vector3()),n=b.getSize(new THREE.Vector3()).length();
 k.position.set(v.x+n*.5,v.y+n*.15,v.z+n*1.7);k.lookAt(v);R2.render(s,k);return R2.domElement.toDataURL()}
function tenue(sk){if(window.photoHeros)return window.photoHeros(SKINS.indexOf(sk),portrait);window.glbSwap?.(false);queueMicrotask(()=>window.glbSwap?.(true));const old={...look},pos=hero.rotation.y;look.skin=SKINS.indexOf(sk);if(sk.outfit!==undefined){look.outfit=sk.outfit;look.hair=sk.hair;look.style=sk.style}apply();hero.rotation.y=0;const u=photo(hero);Object.assign(look,old);apply();hero.rotation.y=pos;return u}
const images=()=>{for(const card of $('list').querySelectorAll('.card')){if(card.querySelector('.shot'))continue;const n=(card.dataset.nom||=card.firstElementChild.textContent),w=WEAPONS.find(x=>x.n===n),k=SKINS.find(x=>x.n===n);if(!w&&!k)continue;
 const i=new Image();i.className='shot';i.alt=n;i.src=w?(cache[n]||=photo(w.m)):window.photoHeros?(cache[n]||=tenue(k)):tenue(k);card.prepend(i)}};new MutationObserver(images).observe($('list'),{childList:true,subtree:true});
/* le modèle 3D peut arriver après l'ouverture de la boutique : on refait alors les images des tenues */
window.rafraichirImages=()=>{for(const i of $('list').querySelectorAll('.shot'))if(SKINS.some(x=>x.n===i.alt))i.remove();images()};})();

/* crédit obligatoire de la licence CC BY 4.0 */
document.getElementById('mm')?.insertAdjacentHTML('beforeend','<small style="position:relative;z-index:2;opacity:.6;font-size:11px">Dragon : « Chinese dragon » par MAXDESIGN-3D, CC BY 4.0 (sketchfab.com/MAXDESIGN), textures réduites</small>');
