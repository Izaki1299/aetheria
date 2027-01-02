/* MAYA — interface : titre, personnages, inventaire, boutique, quêtes, carte, paramètres, pause, fin */
'use strict';
(()=>{
const mem=window.MEM,garder=window.garderMaya;
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap">');
const css=document.createElement('style');css.textContent=`
#mm,#menu,#maya-cinematics,#storyTravel-old{display:none!important}
#mu{position:fixed;inset:0;z-index:35;color:#fff;font-family:Nunito,system-ui,sans-serif;background:#1a0d33 center/cover;overflow:hidden;touch-action:manipulation}
#mu[hidden]{display:none}#mu *{box-sizing:border-box}
#mu button{font:700 .95rem Nunito,system-ui,sans-serif;color:#fff;background:#35195ecc;border:1px solid #b982ff55;border-radius:9px;padding:8px 14px;cursor:pointer;touch-action:manipulation}
#mu button:focus-visible{outline:2px solid #fff}#mu button.on,#mu button:hover:not(:disabled){background:linear-gradient(90deg,#c65ad6,#7b45c9);border-color:#ffc2f1;box-shadow:0 0 14px #e868d866}
#mu button.or{background:linear-gradient(90deg,#b45ad0,#7d4ad0);border-color:#ffc2f1}
#mu .logo{font:700 2.1rem/1 'Dancing Script',cursive;text-shadow:0 0 14px #ff7fd0;margin-right:18px}
#mu .tete{display:flex;align-items:center;gap:6px;padding:10px 16px 6px}#mu h2{margin:0;font-size:1.35rem}#mu .tete h2::before{content:'✿ ';color:#ff9fe0}#mu .bourse{margin-left:auto;background:#24103f;border:1px solid #b982ff66;border-radius:20px;padding:4px 14px}
#mu .corps{position:absolute;left:12px;right:12px;top:56px;bottom:46px;display:flex;gap:12px;min-height:0}
#mu .zone{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;min-height:0}#mu .defile{overflow:auto;min-height:0;flex:1;touch-action:pan-y}
#mu .panneau{background:#2a1450dd;border:1px solid #b982ff55;border-radius:14px;padding:12px}
#mu .onglets{display:flex;gap:6px;flex-wrap:wrap}#mu .onglets button{padding:6px 12px;font-size:.85rem}
#mu .grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));grid-auto-rows:max-content;gap:8px;align-content:start}
#mu .carte{position:relative;padding:0;overflow:hidden;height:132px;flex:none;display:flex;flex-direction:column;justify-content:flex-end}
#mu .carte img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#mu .carte span{position:relative;background:linear-gradient(transparent,#170a2ff2 45%);padding:14px 4px 5px;font-size:.82rem;text-align:left}
#mu .fiche{width:min(36%,340px);flex:none;display:flex;flex-direction:column;gap:8px;overflow:auto;justify-content:flex-end}
#mu .fiche .art{flex:1;min-height:90px;border-radius:14px;background:center top/cover}
#mu .bas{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 14px;background:#150828e6;font-size:.82rem}
#mu .titre{position:absolute;left:3vw;top:0;bottom:40px;width:min(320px,80%);display:flex;flex-direction:column;justify-content:safe center;gap:3px;overflow:auto}
#mu .titre h1{font:700 clamp(3rem,15vh,6rem)/1 'Dancing Script',cursive;margin:0;text-shadow:0 0 22px #ff6fc8,0 3px 0 #8b3a9b}
#mu .titre p{margin:0 0 8px;font-style:italic}#mu .titre button{text-align:left;background:transparent;border-color:transparent;flex:none;padding:min(1.1vh,9px) 14px;font-size:1.02rem;text-shadow:0 1px 4px #000}
#mu .niv{position:absolute;right:14px;top:12px;background:#231044e6;border:1px solid #c58cff88;border-radius:30px;padding:5px 16px;display:flex;gap:10px;align-items:center}#mu .niv img{width:34px;height:34px;border-radius:50%;object-fit:cover}
#mu .fete{position:absolute;right:14px;bottom:52px}
#mu .ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #ffffff18}#mu .ligne i{font-style:normal;display:flex;gap:8px;align-items:center}
#mu .item{height:92px;font-size:2rem!important;position:relative}#mu .item small{position:absolute;right:6px;bottom:3px;font-size:.8rem}
#mu .cartemonde{position:relative;height:100%;aspect-ratio:1;max-width:100%;margin:auto}#mu .cartemonde canvas{width:100%;height:100%;border-radius:14px}
#mu .cartemonde button{position:absolute;transform:translate(-50%,-50%);padding:2px 7px;font-size:.68rem;white-space:nowrap}
#mu .pause{position:absolute;left:5vw;top:8px;bottom:46px;width:min(300px,70%);display:flex;flex-direction:column;justify-content:safe center;gap:8px;overflow:auto}#mu .pause button{text-align:left;flex:none}
#mu .merci{position:absolute;right:6vw;top:14%;text-align:right;font:700 clamp(1.8rem,6vw,3.4rem) 'Dancing Script',cursive;text-shadow:0 0 16px #c0408a,0 2px 6px #000}
@media(max-height:520px){#mu .titre{top:4px;bottom:36px;gap:1px}#mu .titre h1{font-size:2.5rem}#mu .titre p{display:none}#mu .titre button{padding:2.5px 14px;font-size:.9rem}#mu .pause{gap:4px}#mu .pause h2{font-size:1rem}#mu .pause button{padding:4px 12px;font-size:.86rem}}
@media(orientation:portrait){#mu .corps{flex-direction:column}#mu .fiche{width:100%;max-height:42%}#mu .fiche .art{display:none}}`;
document.head.append(css);
const racine=document.createElement('div');racine.id='mu';document.body.append(racine);
const el=(t,c,p,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;p&&p.append(e);return e};
const bouton=(p,txt,f,c)=>{const b=el('button',c,p,txt);b.onclick=()=>{initAudio();sfx('click');f(b)};return b};
const onglets=(p,liste,actif,f)=>{const o=el('div','onglets',p);liste.forEach(([k,n])=>bouton(o,n,()=>f(k),k===actif?'on':''));return o};
const PERSOS={lysea:['Lyséa',20,'Héroïne, photographe. Une fille pétillante et sincère qui fuit les adieux.','Elle est morte le premier printemps. Sa mémoire perdue est devenue quelqu’un.'],
  kori:['Kori',21,'L’ami d’enfance. Discret, fidèle, mauvais cuisinier.','C’est lui qui sonne la cloche. Il paie chaque printemps avec un souvenir.'],
  elya:['Elya',22,'Colocataire et grande sœur. Elle compte les bols.','Elle est la mémoire perdue de Lyséa.'],kaela:['Kaëla',23,'Capitaine du club de kendo. Franche et orgueilleuse.','Elle a combattu la boucle, seule, et a perdu.'],
  ondine:['Ondine',19,'Chanteuse de rue et rêveuse.','Elle entend les autres printemps.'],nyx:['Nyx',25,'Bibliothécaire sarcastique. Elle dort le jour.','Son aïeule a fondu la cloche.'],
  rhea:['Rhéa',24,'Ingénieure de la mairie. Rigoureuse.','Elle a raison sur la colline, et personne ne l’écoute.'],noctharion:['Noctharion',null,'Le gardien de la cloche.','Il porte tous les jours que l’on n’a pas voulu finir.']};
const OBJETS={potion:['🧪','Thé de Nyx','Rend 60 PV.','objets'],petale:['🌸','Pétale de Sakura','Un pétale mystérieux. On dit qu’il porte un souvenir.','ressources'],photo:['📷','Photo de l’équipe','Datée de l’an dernier. Lyséa est dessus.','objets'],
  lettre:['✉️','La lettre','« Ne le laisse pas sonner. » De ta propre écriture.','objets'],coins:['🪙','Éclats','La monnaie de Hoshimi.','ressources'],points:['💠','Points','Pour les compétences.','ressources']};
let ecran='titre',onglet='tout',choisi=null,jeu=false,info='';
const FONDS={titre:'titre',pause:'pause',fin:'fin'};
function ouvrir(e,arg){ecran=e;onglet='tout';choisi=null;info=arg||'';racine.hidden=false;if(playing){window.cine=true;jeu=true;for(const k in keys)keys[k]=0;joy.x=joy.y=0}dessiner()}
window.ecranMaya=(e,a)=>{if(e==='fin'){if(playing)start(false);jeu=false;window.cine=false}ouvrir(e,a)};
function fermer(){racine.hidden=true;if(jeu){window.cine=false;jeu=false}}
const retour=()=>ecran==='titre'?0:jeu?(ecran==='pause'?fermer():ouvrir('pause')):ouvrir('titre');
const enTete=(titre,bourse)=>{const t=el('div','tete',racine);el('span','logo',t,'Maya');el('h2','',t,titre);if(bourse)el('span','bourse',t,`🪙 ${save.coins}`)};
const pied=aide=>{const b=el('div','bas',racine);el('span','',b,aide);bouton(b,'↩ Retour',retour)};
const niveau=()=>1+Math.floor(save.pts/20);
const E={};
E.titre=()=>{const c=el('div','titre',racine);el('h1','',c,'Maya');el('p','',c,'— Une histoire, mille émotions —');
  const encore=story.a||story.s;
  bouton(c,'✿ '+(encore&&story.a<ACTS.length?'Continuer':'Jouer'),()=>{fermer();storyStart(false)},'on');
  for(const[k,n]of[['persos','👥 Personnages'],['inv','🎒 Inventaire'],['shop','🛍 Boutique'],['quetes','📜 Quêtes'],['carte','🗺 Carte'],['param','⚙ Paramètres']])bouton(c,n,()=>ouvrir(k));
  bouton(c,'🌍 Monde libre et multijoueur',()=>{fermer();storyStop();start(true)});
  if(encore)bouton(c,'↺ Nouvelle histoire',b=>{if(b.dataset.sur){fermer();storyStart(true)}else{b.dataset.sur=1;b.textContent='↺ Touche encore pour tout effacer'}});
  bouton(c,'⏻ Quitter le jeu',()=>ouvrir('fin'));
  const n=el('div','niv',racine);el('img','',n).src='img/p_lysea.jpg';el('span','',n,`Niv. ${niveau()} · Lyséa`);
  bouton(racine,'🌸 Festival des Cerisiers ›',()=>ouvrir('quetes','evenements'),'fete');
  const b=el('div','bas',racine);el('span','',b,'Commencez votre aventure dans le monde de MAYA.');el('span','',b,'Dragon : « Chinese dragon », MAXDESIGN-3D, CC BY 4.0')};
E.persos=()=>{enTete('Personnages');const c=el('div','corps',racine),z=el('div','zone panneau',c),g=el('div','grille defile',z),f=el('div','fiche',c);
  choisi=choisi||'lysea';
  for(const[k,[n]]of Object.entries(PERSOS)){const b=bouton(g,'',()=>{choisi=k;onglet='tout';dessiner()},'carte'+(k===choisi?' on':''));el('img','',b).src=`img/p_${k}.jpg`;
    const s=el('span','',b,n);el('br','',s);el('small','',s,k==='lysea'?'Toi':k==='noctharion'?'???':`Affinité : ${mem.aff[k]||0}`)}
  const[n,age,court,long]=PERSOS[choisi];el('div','art',f).style.backgroundImage=`url(img/${choisi==='lysea'?'lysea_grand':'p_'+choisi}.jpg)`;
  const p=el('div','panneau',f);el('h2','',p,n+' '+'♥'.repeat(Math.min(5,Math.max(0,mem.aff[choisi]||0))));if(age)el('small','',p,age+' ans');el('p','',p,court);
  const connu=story.a>=6;if(onglet==='plus')el('p','',p,connu?long:'Continue l’histoire pour en savoir plus.');
  else bouton(p,'Voir plus',()=>{onglet='plus';dessiner()},'or');
  const suivant=window.ROMANCES[choisi]&&window.lienSuivant(choisi);if(suivant)bouton(p,'♡ '+suivant.nom,()=>{fermer();jouerLien(choisi)},'or');
  if(window.ROMANCES[choisi]&&window.rdvPossible(choisi))bouton(p,'♥ Rendez-vous',()=>{fermer();jouerRdv(choisi)},'or');
  pied('Choisis un personnage.')};
E.inv=()=>{enTete('Inventaire',true);const c=el('div','corps',racine),z=el('div','zone panneau',c);
  onglets(z,[['tout','Tout'],['objets','Objets'],['equip','Équipement'],['tenues','Tenues'],['ressources','Ressources'],['photos','Photos']],onglet,k=>{onglet=k;choisi=null;dessiner()});
  const liste=[];for(const[k,[ic,n,d,cat]]of Object.entries(OBJETS)){const q=k==='coins'?save.coins:k==='points'?save.pts:mem.obj[k]||0;if(q)liste.push({id:k,ic,n,d,cat,q,action:k==='potion'?['Utiliser',()=>{mem.obj.potion--;hp=Math.min(maxHp(),hp+60);garder();say('+60 PV')}]:null})}
  for(const i of save.weapons)liste.push({id:'a'+i,ic:WEAPONS[i].color?'🪄':'⚔️',n:WEAPONS[i].n,d:`Dégâts ${WEAPONS[i].dmg}`,cat:'equip',q:'',action:look.weapon===i?null:['Équiper',()=>{look.weapon=i;apply()}]});
  for(const i of save.skins)liste.push({id:'t'+i,ic:'👘',n:SKINS[i].n,d:SKINS[i].d,cat:'tenues',q:'',action:look.skin===i?null:['Équiper',()=>equiper(i)]});
  if(onglet==='photos'){const g=el('div','defile',z),l=mem.album||[];g.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;align-content:start';
    for(const ph of l){const d=el('div','',g);const i=el('img','',d);i.src=ph.url;i.style.cssText='width:100%;border:4px solid #fff';el('small','',d,ph.n)}
    if(!l.length)el('p','',g,'Aucune photo. Touche 📷 pendant le jeu.');return pied('Tes souvenirs, en images.')}
  const vus=liste.filter(o=>onglet==='tout'||o.cat===onglet),g=el('div','grille defile',z),f=el('div','fiche panneau',c);
  const sel=vus.find(o=>o.id===choisi)||vus[0];
  for(const o of vus){const b=bouton(g,o.ic,()=>{choisi=o.id;dessiner()},'item'+(o===sel?' on':''));b.title=o.n;el('small','',b,String(o.q))}
  f.style.justifyContent='center';if(sel){const i=el('div','',f,sel.ic);i.style.cssText='font-size:3.6rem;text-align:center';el('h2','',f,sel.n);el('p','',f,sel.d);if(sel.action)bouton(f,sel.action[0],()=>{sel.action[1]();dessiner()},'or')}else el('p','',f,'Rien ici pour le moment.');
  pied('Un objet précieux…')};
function equiper(i){const k=SKINS[i];look.skin=i;if(k.outfit!==undefined){look.outfit=k.outfit;look.hair=k.hair;look.style=k.style}apply()}
/* photos 3D des tenues */
let R2=null;const photos={};
function photo(obj){if(!R2){R2=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R2.setSize(220,300);R2.outputEncoding=R.outputEncoding}
  const s=new THREE.Scene(),k=new THREE.PerspectiveCamera(30,220/300,.05,100),d=new THREE.DirectionalLight(0xffffff,1.1);d.position.set(2,3,4);s.add(new THREE.HemisphereLight(0xffffff,0x555577,1),d);
  const p=obj.parent;s.add(obj);const b=new THREE.Box3().setFromObject(obj),c=b.getCenter(new THREE.Vector3()),h=b.max.y-b.min.y||2.4;k.position.set(c.x,c.y,c.z+h*2.1);k.lookAt(c);R2.render(s,k);p&&p.add(obj);return R2.domElement.toDataURL()}
E.shop=()=>{enTete('Boutique',true);const c=el('div','corps',racine),z=el('div','zone panneau',c);if(onglet==='tout')onglet='tenues';
  onglets(z,[['tenues','Tenues'],['armes','Armes'],['objets','Objets'],['offres','Offres spéciales']],onglet,k=>{onglet=k;choisi=null;dessiner()});
  const g=el('div','grille defile',z),f=el('div','fiche',c);
  let l;
  if(onglet==='tenues')l=SKINS.map((k,i)=>({n:k.n,d:k.d,prix:k.price,a:save.skins.includes(i),on:look.skin===i,img:()=>photos[i]||(window.photoHeros?photos[i]=window.photoHeros(i,photo):null),ic:'👘',acheter:()=>save.skins.push(i),porter:()=>equiper(i)}));
  else if(onglet==='armes')l=WEAPONS.map((w,i)=>({n:w.n,d:`Dégâts ${w.dmg} · ${w.color?'à distance':'corps à corps'}`,prix:w.price||0,a:save.weapons.includes(i),on:look.weapon===i,ic:w.color?'🪄':'⚔️',acheter:()=>save.weapons.push(i),porter:()=>{look.weapon=i;apply()}}));
  else if(onglet==='objets')l=[{n:'Thé de Nyx',d:'Rend 60 PV.',prix:50,ic:'🧪',acheter:()=>mem.obj.potion=(mem.obj.potion||0)+1}];
  else l=[{n:'Coffret du festival',d:'Trois thés et cinq pétales.',prix:180,ic:'🎁',acheter:()=>{mem.obj.potion=(mem.obj.potion||0)+3;mem.obj.petale=(mem.obj.petale||0)+5}}];
  const sel=l[choisi??0]||l[0];
  l.forEach((o,i)=>{const b=bouton(g,'',()=>{choisi=i;dessiner()},'carte'+(o===sel?' on':''));const src=o.img&&o.img();if(src)el('img','',b).src=src;else{const s=el('div','',b,o.ic);s.style.cssText='position:absolute;inset:0;font-size:2.6rem;display:flex;align-items:center;justify-content:center'}
    el('span','',b,o.a?(o.on?'✔ Portée':'Possédée'):`🪙 ${o.prix}`)});
  const art=el('div','art',f),src=sel.img&&sel.img();art.style.background=src?`radial-gradient(#6a3a99,#241040)`:'url(img/p_elya.jpg) center top/cover';if(src){const i=el('img','',art);i.src=src;i.style.cssText='width:100%;height:100%;object-fit:contain'}
  const p=el('div','panneau',f);el('h2','',p,sel.n);el('p','',p,sel.d);
  const b=bouton(p,sel.a?(sel.on?'Équipée':'Équiper'):`Acheter · 🪙 ${sel.prix}`,()=>{if(sel.a)sel.porter();else{save.coins-=sel.prix;sel.acheter();persist();wallet();garder();sel.porter&&sel.porter();sfx('crystal')}dessiner()},'or');
  b.disabled=sel.on||!sel.a&&save.coins<sel.prix;pied('Les éclats se gagnent en combattant et avec les quêtes.')};
E.quetes=()=>{enTete('Quêtes');const c=el('div','corps',racine);if(info){onglet=info;info=''}
  const z=el('div','zone panneau',c);onglets(z,[['tout','Toutes'],['principales','Principales'],['secondaires','Secondaires'],['evenements','Événements']],onglet,k=>{onglet=k;choisi=null;dessiner()});
  const l=[];ACTS.forEach((a,i)=>{const fait=i<story.a,ici=i===story.a;if(fait||ici)l.push({cat:'principales',id:'p'+i,n:`${a.t} — ${a.n}`,d:a.resume,etat:fait?'✔ Terminé':'En cours',rec:'3 pétales, 1 thé, 150 éclats',btn:ici?['Suivre la quête',()=>{fermer();if(!story.on||!playing)storyStart(false);const t=questAt();if(t){hero.position.set(t[0],H(t[0],t[1]+12),t[1]+12);yaw=Math.PI;job=-1;gx=1e9;ready=false}}]:null})});
  for(const[k,[n,d,li,gain]]of Object.entries(window.ANNEXES)){const e=mem.quete[k]||0;l.push({cat:'secondaires',id:k,n,d,etat:e===2?'✔ Terminée':e?'En cours':'Disponible',rec:`${gain} éclats, 1 pétale`,btn:e===2?null:['Suivre la quête',()=>{mem.quete[k]=1;garder();fermer();allerA(li)}]})}
  for(const k of Object.keys(window.ROMANCES))if(window.rdvPossible(k))l.push({cat:'evenements',id:'r'+k,n:`♥ Rendez-vous avec ${PERSOS[k][0]}`,d:'Un moment à deux.',etat:'Disponible',rec:'Un souvenir',btn:['Commencer',()=>{fermer();jouerRdv(k)}]});
  for(const k of Object.keys(window.LIENS)){const c=window.lienSuivant(k);if(c)l.push({cat:'evenements',id:'l'+k,n:`♡ ${PERSOS[k][0]} — ${c.nom}`,d:'Un moment à passer ensemble, avant le rendez-vous.',etat:`Étape ${c.i+1} / 4`,rec:'De l’affinité',btn:['Y aller',()=>{fermer();jouerLien(k)}]})}
  const fete=mem.f.fete;l.push({cat:'evenements',id:'fete',n:'Le festival des Cerisiers',d:'Rapporte 10 pétales au parc.',etat:fete?'✔ Terminé':`${mem.obj.petale||0} / 10 pétales`,rec:'500 éclats',btn:!fete&&(mem.obj.petale||0)>=10?['Offrir les pétales',()=>{mem.obj.petale-=10;mem.f.fete=1;reward(5,500);garder();dessiner()}]:null});
  const vus=l.filter(q=>onglet==='tout'||q.cat===onglet),sel=vus.find(q=>q.id===choisi)||vus.find(q=>q.etat==='En cours')||vus[0],d=el('div','defile',z),f=el('div','fiche panneau',c);
  for(const q of vus){const b=bouton(d,'',()=>{choisi=q.id;dessiner()},q===sel?'on':'');b.style.cssText='display:block;width:100%;text-align:left;margin-bottom:6px';el('div','',b,'◆ '+q.n);el('small','',b,q.etat)}
  f.style.justifyContent='flex-start';if(sel){el('div','art',f).style.cssText='flex:0 0 90px;background:url(img/titre.jpg) center/cover;border-radius:10px';el('h2','',f,sel.n);el('p','',f,sel.d);el('small','',f,'Récompenses : '+sel.rec);if(sel.btn)bouton(f,sel.btn[0],sel.btn[1],'or')}
  pied('Choisis une quête.')};
E.carte=()=>{enTete('Carte');const c=el('div','corps',racine),z=el('div','zone',c);if(onglet==='tout')onglet='ville';
  onglets(z,[['ville','Ville de Hoshimi'],['monde','Les royaumes']],onglet,k=>{onglet=k;dessiner()});
  const d=el('div','defile',z),m=el('div','cartemonde',d),cv=el('canvas','',m);cv.width=cv.height=600;const ville=onglet==='ville',span=ville?470:SIZE*.88,cx=ville?20:0,cz=ville?58:0;
  drawMap(cv.getContext('2d'),600,span,cx,cz,!ville);const f=el('div','fiche panneau',c);f.style.justifyContent='center';
  const pts=ville?Object.entries(window.LIEUX).filter(([k])=>k!=='foret').map(([k,v])=>[k,v[0],...lieuMaya(k)]):[['foret','Forêt',...lieuMaya('foret')]];
  for(const[k,n,x,zz]of pts){const X=(x-cx)/span+.5,Y=(zz-cz)/span+.5;if(X<0||X>1||Y<0||Y>1)continue;const b=bouton(m,n,()=>{choisi=k;dessiner()},k===choisi?'on':'');b.style.left=X*100+'%';b.style.top=Y*100+'%'}
  if(choisi){const[n,,,desc]=window.LIEUX[choisi];el('h2','',f,n);el('p','',f,desc);bouton(f,'Se téléporter',()=>{fermer();allerA(choisi)},'or')}else el('p','',f,'Touche un lieu pour le voir.');
  pied('La flèche blanche, c’est toi.')};
E.param=()=>{enTete('Paramètres');const c=el('div','corps',racine),z=el('div','zone panneau',c);if(onglet==='tout')onglet='graph';
  onglets(z,[['graph','Graphismes'],['audio','Audio'],['jeu','Gameplay'],['cmd','Commandes'],['langue','Langue']],onglet,k=>{onglet=k;dessiner()});
  const d=el('div','defile',z);
  const ligne=(nom,valeurs,i,f)=>{const l=el('div','ligne',d);el('span','',l,nom);const s=el('i','',l);bouton(s,'◀',()=>{f((i+valeurs.length-1)%valeurs.length);dessiner()});el('span','',s,valeurs[i]);bouton(s,'▶',()=>{f((i+1)%valeurs.length);dessiner()})};
  const reg=(nom,k,v)=>ligne(nom,v,look[k]||0,i=>{look[k]=i;apply()});
  if(onglet==='graph'){reg('Qualité graphique','quality',['Élevée','Légère']);
    const rs=[.75,1,1.5,2],r=Math.max(0,rs.findIndex(x=>x>=R.getPixelRatio()));ligne('Netteté',['75 %','100 %','150 %','200 %'],r,i=>{R.setPixelRatio(rs[i]);composer.setPixelRatio(rs[i]);size()});
    ligne('Ombres',['Activées','Coupées'],sun.castShadow?0:1,i=>sun.castShadow=!i);reg('Moment de la journée','sky',SKIES.map(s=>s.n))}
  else if(onglet==='audio'){reg('Musique','music',['Activée','Coupée']);reg('Bruitages et ambiance','fx',['Activés','Coupés']);reg('Voix','voice',['Voix douces','Voix du navigateur','Coupées'])}
  else if(onglet==='jeu'){let n=1;try{n=+(localStorage.getItem('aetheria-difficulte')??1)}catch(e){}
    const diff=[...document.querySelectorAll('#hud button')].find(b=>b.textContent.startsWith('⚔️'));
    ligne('Difficulté',['Facile','Normal','Difficile','Cauchemar'],n,i=>{for(let k=0;diff&&k<(i-n+4)%4;k++)diff.click()});reg('Duels entre joueurs','pvp',['Désactivés','Activés'])}
  else if(onglet==='cmd'){for(const[a,b]of[['Avancer','Joystick · ZQSD / WASD / flèches'],['Caméra','Glisser le doigt · clic droit'],['Attaque','Bouton Attaque · J'],['Saut','Bouton Saut · Espace'],['Dragon','Bouton Dragon · F'],['Courir','Maj']]){const l=el('div','ligne',d);el('span','',l,a);el('span','',l,b)}}
  else el('p','',d,'Français. C’est la seule langue disponible pour l’instant.');
  const f=el('div','fiche',c);el('div','art',f).style.backgroundImage='url(img/titre.jpg)';pied('Ajustez le jeu à votre téléphone.')};
E.pause=()=>{const p=el('div','pause panneau',racine);el('h2','',p,'Menu pause');bouton(p,'▶ Reprendre',fermer,'on');
  for(const[k,n]of[['inv','🎒 Inventaire'],['quetes','📜 Quêtes'],['carte','🗺 Carte'],['persos','👥 Personnages'],['shop','🛍 Boutique'],['param','⚙ Paramètres']])bouton(p,n,()=>ouvrir(k));
  bouton(p,'⏻ Quitter vers le titre',()=>{fermer();storyStop();start(false);ouvrir('titre')});pied('La partie est en pause.')};
E.fin=()=>{const m=el('div','merci',racine,'Merci d’avoir joué à MAYA');el('div','',m,'À bientôt… ♡').style.fontSize='.65em';
  if(info)el('div','',m,`Fin obtenue : ${info}`).style.fontSize='.45em';
  const b=el('div','bas',racine);el('span','',b,'Fait par Kori, Nines et Hatsuki');bouton(b,'Écran titre',()=>ouvrir('titre'),'or')};
function dessiner(){racine.textContent='';const f=FONDS[ecran];
  racine.style.backgroundImage=ecran==='titre'?'linear-gradient(90deg,#1a0b33 22%,#2b104b99 44%,#0000 66%),url(img/titre.jpg)':f?`url(img/${f}.jpg)`:'linear-gradient(#1c0b38e0,#1c0b38f5),url(img/titre.jpg)';
  racine.style.backgroundSize=ecran==='titre'&&innerWidth>innerHeight?'cover,auto 100%':'cover';racine.style.backgroundPosition=ecran==='titre'?'center,right center':'center';racine.style.backgroundRepeat='no-repeat';
  E[ecran]()}
/* le bouton Menu du jeu met en pause */
$('back').onclick=()=>{$('back').blur();if(!window.cine)ouvrir('pause')};$('back').textContent='Pause';
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!racine.hidden)retour();else if(playing&&!window.cine)ouvrir('pause')});
ouvrir('titre');
})();
