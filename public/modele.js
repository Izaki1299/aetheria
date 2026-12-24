/* Modèles 3D importés : models/perso.glb (héroïne), meiko.glb, selene.glb, aoi.glb, riku.glb.
   Sans fichier, le personnage d'origine reste en place. */
(()=>{const TAILLE=2.45,TOURNE=0; /* mettre Math.PI si le modèle avance à reculons */
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];
function poser(fichier,parent,pret){loader.load('models/'+fichier+'.glb',gltf=>{let o=gltf.scene;
 if(fichier==='perso'){
   o.traverse(n=>{const nom=(n.name||'').toLowerCase();
     if(/wall|chair|photo|matborder|backing|floor|ground|room|diorama/.test(nom))n.visible=false});
   const cible=o.getObjectByName('DeerElf_Root_124')||o.getObjectByName('deer_elf_idle_breathing.glb_126');
   if(cible)o=cible;
 }
 const w=new THREE.Group(),b=new THREE.Box3();
 o.updateMatrixWorld(true);
 o.traverse(n=>{if(n.isMesh&&n.visible){n.castShadow=true;n.frustumCulled=false;b.expandByObject(n)}});
 if(b.isEmpty())b.setFromObject(o);
 const h=(b.max.y-b.min.y)||1,k=TAILLE/h,c=b.getCenter(new THREE.Vector3());
 o.scale.multiplyScalar(k);o.position.set(-c.x*k,-b.min.y*k,-c.z*k);w.add(o);w.rotation.y=TOURNE;parent.add(w);
 const mix=new THREE.AnimationMixer(o),clip=r=>{const a=gltf.animations.find(x=>r.test(x.name));return a&&mix.clipAction(a)},
 repos=clip(/idle|repos|stand|breath/i)||(gltf.animations[0]&&mix.clipAction(gltf.animations[0])),marche=clip(/run|walk|march|cour/i)||repos;
 if(repos)repos.play();mixers.push(mix);pret(w,mix,repos,marche)},undefined,()=>{})}
/* héroïne : on cache le corps d'origine, on laisse l'arme (hand) dans son pivot d'origine pour garder les attaques intactes */
poser('perso',hero,(w,mix,repos,marche)=>{const corps=[],arme=o=>{for(;o;o=o.parent)if(o===hand)return true;return false},interne=new Set();w.traverse(n=>interne.add(n));
 hero.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&!arme(n))corps.push(n)});
 const montrer=oui=>{w.visible=oui;corps.forEach(n=>n.visible=!oui)};montrer(true);window.glbSwap=montrer;
 let mainOs=null,os={};
 w.traverse(n=>{if(!n.isBone)return;const nm=n.name.toLowerCase();
  if(/hand.*r|r.*hand|righthand|main.*d/.test(nm))mainOs=n;
  else if(!mainOs&&/hand/.test(nm))mainOs=n;
  if(/thigh|upleg|cuisse|upperleg/.test(nm)){if(/l|left|gauche/.test(nm))os.cuisseG=n;else if(/r|right|droit/.test(nm))os.cuisseD=n;}
  else if(/calf|shin|lowerleg|mollet|leg/.test(nm)&&!/up|thigh/.test(nm)){if(/l|left|gauche/.test(nm))os.jambeG=n;else if(/r|right|droit/.test(nm))os.jambeD=n;}
  else if(/upperarm|arm|bras/.test(nm)&&!/fore|lower|hand/.test(nm)){if(/l|left|gauche/.test(nm))os.brasG=n;else if(/r|right|droit/.test(nm))os.brasD=n;}
 });
 const baseRot={};Object.entries(os).forEach(([k,n])=>{if(n)baseRot[k]={x:n.rotation.x,y:n.rotation.y,z:n.rotation.z}});
 /* Ne jamais retirer hand de son parent (le bras droit du jeu), sinon le coup d'épée et la hitbox sont cassés.
    On garde simplement hand visible à la bonne hauteur pour que les attaques fonctionnent normalement. */
 if(typeof hand!=='undefined'&&hand){
   hand.visible=true;
   if(hand.parent)hand.parent.visible=true;
 }
 let courant=repos,phase=0,poidsMarche=0,dernierT=performance.now();const av=hero.position.clone();
 (function suivre(){requestAnimationFrame(suivre);const now=performance.now(),dt=Math.min(.05,(now-dernierT)/1000||0);dernierT=now;
  const dist=Math.hypot(hero.position.x-av.x,hero.position.z-av.z),bouge=dist>.005;av.copy(hero.position);
  const voulu=bouge?marche:repos;if(voulu&&voulu!==courant){courant&&courant.fadeOut(.2);voulu.reset().fadeIn(.2).play();courant=voulu}
  if(!marche||marche===repos){
   poidsMarche+=(bouge?1:-poidsMarche)*Math.min(1,dt*10);
   if(poidsMarche>.01){
    phase+=dt*(bouge?11:4);const s=Math.sin(phase),c=Math.cos(phase);
    /* Rester bien droit (pas de rotation.x/z qui fait tomber le personnage) */
    w.position.y=Math.abs(s)*.07*poidsMarche;
    w.rotation.x=0;
    w.rotation.z=0;
    if(os.cuisseG)os.cuisseG.rotation.x=baseRot.cuisseG.x+s*.45*poidsMarche;
    if(os.cuisseD)os.cuisseD.rotation.x=baseRot.cuisseD.x-s*.45*poidsMarche;
    if(os.jambeG)os.jambeG.rotation.x=baseRot.jambeG.x+Math.max(0,-c)*.5*poidsMarche;
    if(os.jambeD)os.jambeD.rotation.x=baseRot.jambeD.x+Math.max(0,c)*.5*poidsMarche;
    if(os.brasG)os.brasG.rotation.x=baseRot.brasG.x-s*.35*poidsMarche;
    if(os.brasD)os.brasD.rotation.x=baseRot.brasD.x+s*.25*poidsMarche;
   }else{w.position.y=0;w.rotation.x=0;w.rotation.z=0;}
  }})()});
for(const[f,nom]of[['meiko','Meiko'],['selene','Sélène'],['aoi','Aoi'],['riku','Riku']]){const g=scene.getObjectByName(nom);if(g)poser(f,g,w=>g.children.forEach(n=>{if(n!==w&&!n.isSprite)n.visible=false}))}
let t=performance.now();(function anime(now){requestAnimationFrame(anime);const dt=Math.min(.05,(now-t)/1000||0);t=now;mixers.forEach(m=>m.update(dt))})(t)})();
