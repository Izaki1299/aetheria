/* Modèles 3D importés : models/perso.glb (héroïne), models/dragon.glb (monture dragon), meiko.glb, selene.glb, aoi.glb, riku.glb.
   Sans fichier, le personnage d'origine reste en place. */
(()=>{const TAILLE=2.45,TOURNE=0; /* mettre Math.PI si le modèle avance à reculons */
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];

/* Supprime les pistes d'animation qui font pencher ou dériver la racine */
function nettoyerClip(clip){
  if(!clip)return null;
  const tracks=clip.tracks.filter(t=>!/hip|pelvis|root|armature|deerelf/i.test(t.name));
  return new THREE.AnimationClip(clip.name+'_clean',clip.duration,tracks);
}

/* Détection précise des os du squelette (jambes, pieds, bras, coudes) */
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
    }
  });
  return os;
}

/* Calcule l'axe local exact qui plie un membre vers l'AVANT (+Z du personnage) */
function axePliAvant(bone,racine){
  if(!bone)return new THREE.Vector3(1,0,0);
  const qRacine=racine.getWorldQuaternion(new THREE.Quaternion());
  const droiteMonde=new THREE.Vector3(1,0,0).applyQuaternion(qRacine);
  const qInv=bone.getWorldQuaternion(new THREE.Quaternion()).invert();
  const droiteLocal=droiteMonde.applyQuaternion(qInv).normalize();
  const ax=Math.abs(droiteLocal.x),ay=Math.abs(droiteLocal.y),az=Math.abs(droiteLocal.z);
  let axe=new THREE.Vector3(1,0,0);
  if(ax>=ay&&ax>=az)axe=new THREE.Vector3(Math.sign(droiteLocal.x)||1,0,0);
  else if(ay>=ax&&ay>=az)axe=new THREE.Vector3(0,Math.sign(droiteLocal.y)||1,0);
  else axe=new THREE.Vector3(0,0,Math.sign(droiteLocal.z)||1);

  /* Vérification géométrique du signe : une rotation positive (+0.3 rad) doit déplacer l'enfant de l'os vers +Z (l'avant) */
  const enfant=bone.children.find(c=>c.isBone);
  if(enfant){
    const avantMonde=new THREE.Vector3(0,0,1).applyQuaternion(qRacine);
    const dirOs=new THREE.Vector3().subVectors(
      enfant.getWorldPosition(new THREE.Vector3()),
      bone.getWorldPosition(new THREE.Vector3())
    ).normalize();
    const dirApres=dirOs.clone().applyAxisAngle(droiteMonde,0.3);
    if(dirApres.dot(avantMonde)<dirOs.dot(avantMonde)){
      axe.negate();
    }
  }
  return axe;
}

/* Animation de marche complète (jambes, genoux, pieds et balancement des bras) */
function creerClipMarche(racine,os){
  const T=0.76,times=[0,0.19,0.38,0.57,0.76],tracks=[];
  function pisteRot(bone,angles){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axePliAvant(bone,racine),vals=[];
    for(const a of angles){const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,a));vals.push(q.x,q.y,q.z,q.w);}
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,vals));
  }
  /* Angles positifs = vers l'avant, angles négatifs = vers l'arrière */
  pisteRot(os.cuisseG,[ 0.50,  0.00, -0.45,  0.00,  0.50]);
  pisteRot(os.cuisseD,[-0.45,  0.00,  0.50,  0.00, -0.45]);
  pisteRot(os.genouG, [-0.08, -0.05, -0.15, -0.65, -0.08]);
  pisteRot(os.genouD, [-0.15, -0.65, -0.08, -0.05, -0.15]);
  pisteRot(os.piedG,  [ 0.20,  0.00, -0.25,  0.15,  0.20]);
  pisteRot(os.piedD,  [-0.25,  0.15,  0.20,  0.00, -0.25]);
  pisteRot(os.brasG,  [-0.30,  0.00,  0.30,  0.00, -0.30]);
  pisteRot(os.coudeG, [ 0.20,  0.14,  0.08,  0.14,  0.20]);
  pisteRot(os.brasD,  [ 0.30,  0.00, -0.30,  0.00,  0.30]);
  pisteRot(os.coudeD, [ 0.20,  0.14,  0.08,  0.14,  0.20]);
  return tracks.length?new THREE.AnimationClip('Walk_Full',T,tracks):null;
}

/* Animation assise propre (cuisses à 90° en avant, genoux pliés à 90° vers le bas) */
function creerClipAssis(racine,os){
  const times=[0,0.5],tracks=[];
  function pisteFixe(bone,angle){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axePliAvant(bone,racine);
    const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,angle));
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,[q.x,q.y,q.z,q.w,q.x,q.y,q.z,q.w]));
  }
  pisteFixe(os.cuisseG, 1.35);
  pisteFixe(os.cuisseD, 1.35);
  pisteFixe(os.genouG,-1.40);
  pisteFixe(os.genouD,-1.40);
  pisteFixe(os.piedG,  0.10);
  pisteFixe(os.piedD,  0.10);
  pisteFixe(os.brasG,  0.40);
  pisteFixe(os.coudeG, 0.45);
  pisteFixe(os.brasD,  0.40);
  pisteFixe(os.coudeD, 0.45);
  return tracks.length?new THREE.AnimationClip('Sit_Dragon',0.5,tracks):null;
}

function poser(fichier,parent,pret,tailleCustom){loader.load('models/'+fichier+'.glb',gltf=>{let o=gltf.scene;
 if(fichier==='perso'){
   o.traverse(n=>{const nom=(n.name||'').toLowerCase();
     if(/wall|chair|photo|matborder|backing|floor|ground|room|diorama/.test(nom))n.visible=false});
   const cible=o.getObjectByName('DeerElf_Root_124')||o.getObjectByName('deer_elf_idle_breathing.glb_126');
   if(cible)o=cible;
 }
 const w=new THREE.Group();
 w.rotation.y=TOURNE;
 parent.add(w);
 w.add(o);

 /* Réinitialiser les transformations racines et calculer la boîte englobante sur la pose de base exacte */
 o.position.set(0,0,0);
 o.rotation.set(0,0,0);
 o.scale.set(1,1,1);
 o.updateMatrixWorld(true);

 const b=new THREE.Box3();
 o.traverse(n=>{
   if(n.isMesh&&n.visible){
     n.castShadow=true;
     n.frustumCulled=false;
     /* Recalculer la Box3 précise de la géométrie pour éviter tout décalage sous le sol */
     if(n.geometry){
       n.geometry.computeBoundingBox();
       const gb=n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld);
       b.union(gb);
     }
   }
 });
 if(b.isEmpty())b.setFromObject(o);

 const dim=fichier==='dragon'?Math.max(b.max.z-b.min.z,b.max.y-b.min.y):(b.max.y-b.min.y);
 const h=dim||1,k=(tailleCustom||TAILLE)/h,c=b.getCenter(new THREE.Vector3());
 o.scale.setScalar(k);
 /* Aligner exactement le dessous des chaussures (b.min.y) sur y = 0 (le sol) */
 o.position.set(-c.x*k, -b.min.y*k + (fichier==='perso'?0.03:0), -c.z*k);
 o.updateMatrixWorld(true);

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
 pret(w,o,mix,repos,marche,assis,os)},undefined,()=>{})}

/* Héroïne : chaussures posées au sol, épée propre dans la main, marche et position assise */
poser('perso',hero,(w,o,mix,repos,marche,assis,os)=>{
 const corps=[],arme=n=>{for(;n;n=n.parent)if(n===hand)return true;return false},interne=new Set();
 w.traverse(n=>interne.add(n));
 hero.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&!arme(n))corps.push(n)});
 const montrer=oui=>{w.visible=oui;corps.forEach(n=>n.visible=!oui)};
 montrer(true);window.glbSwap=montrer;

 /* Caler proprement l'épée (hand) au niveau de la main droite du personnage sans décalage */
 if(typeof hand!=='undefined'&&hand){
   hand.visible=true;
   if(hand.parent){
     hand.parent.visible=true;
     /* Recaler légèrement le bras invisible d'origine pour que l'épée soit dans la main droite de la femme */
     hand.parent.position.set(0.38, 1.48, 0.08);
   }
   hand.position.set(0, -0.42, 0.06);
 }

 let courant=repos;
 const av=hero.position.clone();
 const baseY=w.position.y;

 (function suivre(){
   requestAnimationFrame(suivre);
   const surDragon=(typeof flying!=='undefined'&&flying);
   const surCheval=(typeof riding==='function'&&riding());
   const dist=Math.hypot(hero.position.x-av.x,hero.position.z-av.z);
   const bouge=dist>.005;
   av.copy(hero.position);

   let voulu=repos;
   if(surDragon||surCheval){
     voulu=assis||repos;
     w.position.y=surDragon?baseY-0.55:baseY-0.35;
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

/* Dragon 3D GLB : remplace le dragon géométrique du jeu */
let dragonPret=false;
(function chercherDragon(){
  const dObj=(typeof dragon!=='undefined'&&dragon)||scene.getObjectByName('Dragon')||scene.getObjectByName('dragon');
  if(!dObj){requestAnimationFrame(chercherDragon);return;}
  if(dragonPret)return;
  dragonPret=true;
  poser('dragon',dObj,(w,o,mix,repos,vol)=>{
    const interne=new Set();w.traverse(n=>interne.add(n));
    function cacherAncienDragon(){
      dObj.traverse(n=>{
        if((n.isMesh||n.isSprite)&&!interne.has(n)&&n!==hero&&(!hero.getObjectById||!hero.getObjectById(n.id))){
          n.visible=false;
        }
      });
    }
    cacherAncienDragon();
    w.position.set(0,-1.05,0);
    let courant=repos,av=dObj.position.clone();
    (function suivreDragon(){
      requestAnimationFrame(suivreDragon);
      cacherAncienDragon();
      const bouge=Math.hypot(dObj.position.x-av.x,dObj.position.z-av.z)>.02||(typeof flying!=='undefined'&&flying);
      av.copy(dObj.position);
      const voulu=bouge?vol:repos;
      if(voulu&&voulu!==courant){courant&&courant.fadeOut(.2);voulu.reset().fadeIn(.2).play();courant=voulu;}
    })();
  },7.8);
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
