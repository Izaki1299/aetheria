/* Modèles 3D importés : models/perso.glb (héroïne), models/dragon.glb (monture dragon), meiko.glb, selene.glb, aoi.glb, riku.glb.
   Sans fichier, le personnage d'origine reste en place. */
(()=>{const TAILLE=2.45,TOURNE=0; /* mettre Math.PI si le modèle avance à reculons */
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];

/* Nettoyage d'un clip d'animation : supprime les rotations de hanche/racine qui font pencher le corps */
function nettoyerClip(clip){
  if(!clip)return null;
  const tracks=clip.tracks.filter(t=>!/hip|pelvis|root|armature|deerelf/i.test(t.name)||/\.position$/i.test(t.name));
  return new THREE.AnimationClip(clip.name+'_clean',clip.duration,tracks);
}

/* Détection des os principaux du squelette */
function trouverOs(racine){
  const os={};
  racine.traverse(n=>{
    if(!n.isBone)return;
    const nm=n.name.toLowerCase();
    if(/thigh|upleg|cuisse|upperleg/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.cuisseG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.cuisseD=n;
    }else if(/calf|shin|lowerleg|mollet/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.genouG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.genouD=n;
    }else if(/foot|ankle|pied|cheville/.test(nm)&&!/toe/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.piedG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.piedD=n;
    }else if(/upperarm|shoulder|arm/.test(nm)&&!/fore|lower|hand|twist/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.brasG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.brasD=n;
    }else if(/forearm|lowerarm|elbow/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.coudeG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.coudeD=n;
    }else if(/spine|torse|chest/.test(nm)&&!os.torse){
      os.torse=n;
    }
  });
  return os;
}

function axeFlexion(bone,racine){
  if(!bone)return new THREE.Vector3(1,0,0);
  const droiteMonde=new THREE.Vector3(1,0,0).applyQuaternion(racine.getWorldQuaternion(new THREE.Quaternion()));
  const qInv=bone.getWorldQuaternion(new THREE.Quaternion()).invert();
  const droiteLocal=droiteMonde.applyQuaternion(qInv).normalize();
  const ax=Math.abs(droiteLocal.x),ay=Math.abs(droiteLocal.y),az=Math.abs(droiteLocal.z);
  if(ax>=ay&&ax>=az)return new THREE.Vector3(Math.sign(droiteLocal.x)||1,0,0);
  if(ay>=ax&&ay>=az)return new THREE.Vector3(0,Math.sign(droiteLocal.y)||1,0);
  return new THREE.Vector3(0,0,Math.sign(droiteLocal.z)||1);
}

function creerClipMarche(racine,os){
  const T=0.76,times=[0,0.19,0.38,0.57,0.76],tracks=[];
  function pisteRot(bone,angles){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axeFlexion(bone,racine),vals=[];
    for(const a of angles){const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,a));vals.push(q.x,q.y,q.z,q.w);}
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,vals));
  }
  pisteRot(os.cuisseG,[ 0.52,  0.00, -0.48,  0.00,  0.52]);
  pisteRot(os.cuisseD,[-0.48,  0.00,  0.52,  0.00, -0.48]);
  pisteRot(os.genouG,[ 0.08,  0.05,  0.15,  0.65,  0.08]);
  pisteRot(os.genouD,[ 0.15,  0.65,  0.08,  0.05,  0.15]);
  pisteRot(os.piedG, [-0.22,  0.00,  0.28, -0.15, -0.22]);
  pisteRot(os.piedD, [ 0.28, -0.15, -0.22,  0.00,  0.28]);
  pisteRot(os.brasG, [-0.32,  0.00,  0.32,  0.00, -0.32]);
  pisteRot(os.coudeG,[-0.22, -0.14, -0.08, -0.14, -0.22]);
  pisteRot(os.brasD, [ 0.32,  0.00, -0.32,  0.00,  0.32]);
  pisteRot(os.coudeD,[-0.22, -0.14, -0.08, -0.14, -0.22]);
  return tracks.length?new THREE.AnimationClip('Walk_Full',T,tracks):null;
}

function creerClipAssis(racine,os){
  const times=[0,0.5],tracks=[];
  function pisteFixe(bone,angle){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axeFlexion(bone,racine);
    const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,angle));
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,[q.x,q.y,q.z,q.w,q.x,q.y,q.z,q.w]));
  }
  pisteFixe(os.cuisseG, 1.25); pisteFixe(os.cuisseD, 1.25);
  pisteFixe(os.genouG, 1.35); pisteFixe(os.genouD, 1.35);
  pisteFixe(os.piedG, -0.15); pisteFixe(os.piedD, -0.15);
  pisteFixe(os.brasG,  0.35); pisteFixe(os.coudeG,-0.45);
  pisteFixe(os.brasD,  0.35); pisteFixe(os.coudeD,-0.45);
  return tracks.length?new THREE.AnimationClip('Sit_Dragon',0.5,tracks):null;
}

function poser(fichier,parent,pret,tailleCustom){loader.load('models/'+fichier+'.glb',gltf=>{let o=gltf.scene;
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
 const dim=fichier==='dragon'?Math.max(b.max.z-b.min.z,b.max.y-b.min.y):(b.max.y-b.min.y);
 const h=dim||1,k=(tailleCustom||TAILLE)/h,c=b.getCenter(new THREE.Vector3());
 o.scale.multiplyScalar(k);o.position.set(-c.x*k,-b.min.y*k,-c.z*k);w.add(o);w.rotation.y=TOURNE;parent.add(w);

 const os=trouverOs(o);
 const mix=new THREE.AnimationMixer(o);
 const rawIdle=gltf.animations.find(x=>/idle|repos|stand|breath|hover/i.test(x.name))||gltf.animations[0];
 const cleanIdle=fichier==='perso'?nettoyerClip(rawIdle):rawIdle;
 const repos=cleanIdle?mix.clipAction(cleanIdle):null;

 const rawWalk=gltf.animations.find(x=>/run|walk|march|cour|fly/i.test(x.name));
 const walkClip=rawWalk?(fichier==='perso'?nettoyerClip(rawWalk):rawWalk):(fichier==='perso'?creerClipMarche(o,os):null);
 const marche=walkClip?mix.clipAction(walkClip):repos;

 const sitClip=fichier==='perso'?creerClipAssis(o,os):null;
 const assis=sitClip?mix.clipAction(sitClip):repos;

 if(repos)repos.play();
 mixers.push(mix);
 pret(w,o,mix,repos,marche,assis)},undefined,()=>{})}

/* Héroïne */
poser('perso',hero,(w,o,mix,repos,marche,assis)=>{
 const corps=[],arme=n=>{for(;n;n=n.parent)if(n===hand)return true;return false},interne=new Set();
 w.traverse(n=>interne.add(n));
 hero.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&!arme(n))corps.push(n)});
 const montrer=oui=>{w.visible=oui;corps.forEach(n=>n.visible=!oui)};
 montrer(true);window.glbSwap=montrer;

 if(typeof hand!=='undefined'&&hand){
   hand.visible=true;
   if(hand.parent)hand.parent.visible=true;
 }

 function estSurDragon(){
   if(typeof mounted!=='undefined'&&mounted)return true;
   if(typeof onDragon!=='undefined'&&onDragon)return true;
   if(typeof riding!=='undefined'&&riding)return true;
   if(typeof dragon!=='undefined'&&dragon&&hero.parent===dragon)return true;
   if(hero.parent&&hero.parent!==scene&&hero.parent.name&&/dragon|mount|monture/i.test(hero.parent.name))return true;
   return false;
 }

 let courant=repos;
 const av=hero.position.clone();
 const baseY=w.position.y;

 (function suivre(){
   requestAnimationFrame(suivre);
   const surDragon=estSurDragon();
   const dist=Math.hypot(hero.position.x-av.x,hero.position.z-av.z);
   const bouge=dist>.005;
   av.copy(hero.position);

   let voulu=repos;
   if(surDragon&&assis){
     voulu=assis;
     w.position.y=baseY-0.42;
   }else{
     w.position.y=baseY;
     voulu=bouge?marche:repos;
   }

   if(voulu&&voulu!==courant){
     if(courant)courant.fadeOut(.15);
     if(voulu){voulu.reset().fadeIn(.15).play();}
     courant=voulu;
   }
 })();
});

/* Dragon 3D GLB (remplace le dragon géométrique du jeu s'il existe dans la scène) */
(function chercherDragon(){
  const dObj=(typeof dragon!=='undefined'&&dragon)||scene.getObjectByName('Dragon')||scene.getObjectByName('dragon');
  if(!dObj){setTimeout(chercherDragon,500);return;}
  poser('dragon',dObj,(w,o,mix,repos,vol)=>{
    const interne=new Set();w.traverse(n=>interne.add(n));
    dObj.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&n!==hero&&!hero.getObjectById(n.id))n.visible=false});
    w.position.y=-0.6;
    let courant=repos,av=dObj.position.clone();
    (function suivreDragon(){
      requestAnimationFrame(suivreDragon);
      const bouge=Math.hypot(dObj.position.x-av.x,dObj.position.z-av.z)>.02;
      av.copy(dObj.position);
      const voulu=bouge?vol:repos;
      if(voulu&&voulu!==courant){courant&&courant.fadeOut(.2);voulu.reset().fadeIn(.2).play();courant=voulu;}
    })();
  },6.2);
})();

for(const[f,nom]of[['meiko','Meiko'],['selene','Sélène'],['aoi','Aoi'],['riku','Riku']]){
 const g=scene.getObjectByName(nom);
 if(g)poser(f,g,w=>g.children.forEach(n=>{if(n!==w&&!n.isSprite)n.visible=false}))
}

let t=performance.now();
(function anime(now){
 requestAnimationFrame(anime);
 const dt=Math.min(.05,(now-t)/1000||0);
 t=now;
 mixers.forEach(m=>m.update(dt));
})(t);
})();
