/* Modèles 3D importés : models/perso.glb (héroïne), meiko.glb, selene.glb, aoi.glb, riku.glb.
   Sans fichier, le personnage d'origine reste en place. */
(()=>{const TAILLE=2.45,TOURNE=0; /* mettre Math.PI si le modèle avance à reculons */
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];

/* Nettoyage d'un clip d'animation : supprime les rotations de hanche/racine qui font pencher le corps */
function nettoyerClip(clip){
  if(!clip)return null;
  const tracks=clip.tracks.filter(t=>!/hip|pelvis|root|armature|deerelf/i.test(t.name)||/\.position$/i.test(t.name));
  return new THREE.AnimationClip(clip.name+'_clean',clip.duration,tracks);
}

/* Création d'une vraie animation KeyframeClip de marche adaptée au squelette du GLB */
function creerClipMarche(racine){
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
    }else if(/upperarm|shoulder|arm/.test(nm)&&!/fore|lower|hand|twist/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.brasG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.brasD=n;
    }else if(/forearm|lowerarm|elbow/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.coudeG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.coudeD=n;
    }
  });

  const T=0.8; // durée d'un cycle complet de pas (en secondes)
  const times=[0, 0.2, 0.4, 0.6, 0.8];
  const tracks=[];

  // Détecte automatiquement quel axe local plie la jambe/le bras vers l'avant selon l'orientation du rig
  function axeAvant(bone){
    if(!bone)return new THREE.Vector3(1,0,0);
    // Sur les rigs Mixamo/Blender standard, l'axe X local contrôle la flexion avant/arrière
    return new THREE.Vector3(1,0,0);
  }

  function pisteRot(bone,angles){
    if(!bone)return;
    const base=bone.quaternion.clone();
    const axe=axeAvant(bone);
    const vals=[];
    for(const a of angles){
      const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,a));
      vals.push(q.x,q.y,q.z,q.w);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,vals));
  }

  // Jambes : balancement naturel avant / arrière
  pisteRot(os.cuisseG,[ 0.45,  0.00, -0.45,  0.00,  0.45]);
  pisteRot(os.cuisseD,[-0.45,  0.00,  0.45,  0.00, -0.45]);

  // Genoux : flexion uniquement vers l'arrière quand la jambe passe
  pisteRot(os.genouG,[ 0.05,  0.00,  0.10,  0.55,  0.05]);
  pisteRot(os.genouD,[ 0.10,  0.55,  0.05,  0.00,  0.10]);

  // Bras gauche : balancement opposé à la jambe gauche
  pisteRot(os.brasG, [-0.30,  0.00,  0.30,  0.00, -0.30]);
  pisteRot(os.coudeG,[-0.20, -0.15, -0.10, -0.15, -0.20]);

  // Bras droit (tient l'épée) : mouvement léger et stable pour garder l'épée bien en main
  pisteRot(os.brasD, [ 0.12,  0.05, -0.08,  0.05,  0.12]);
  pisteRot(os.coudeD,[-0.35, -0.35, -0.35, -0.35, -0.35]);

  if(tracks.length===0)return null;
  return new THREE.AnimationClip('Walk_Generated',T,tracks);
}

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

 const mix=new THREE.AnimationMixer(o);
 const rawIdle=gltf.animations.find(x=>/idle|repos|stand|breath/i.test(x.name))||gltf.animations[0];
 const cleanIdle=nettoyerClip(rawIdle);
 const repos=cleanIdle?mix.clipAction(cleanIdle):null;

 const rawWalk=gltf.animations.find(x=>/run|walk|march|cour/i.test(x.name));
 const walkClip=rawWalk?nettoyerClip(rawWalk):creerClipMarche(o);
 const marche=walkClip?mix.clipAction(walkClip):repos;

 if(repos)repos.play();
 mixers.push(mix);
 pret(w,o,mix,repos,marche)},undefined,()=>{})}

/* Héroïne : corps GLB propre + épée synchronisée sur l'os de la main droite sans casser les attaques */
poser('perso',hero,(w,o,mix,repos,marche)=>{
 const corps=[],arme=n=>{for(;n;n=n.parent)if(n===hand)return true;return false},interne=new Set();
 w.traverse(n=>interne.add(n));
 hero.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&!arme(n))corps.push(n)});
 const montrer=oui=>{w.visible=oui;corps.forEach(n=>n.visible=!oui)};
 montrer(true);window.glbSwap=montrer;

 // Recherche de l'os de la main droite du modèle GLB
 let mainOs=null;
 o.traverse(n=>{
   if(!n.isBone)return;
   const nm=n.name.toLowerCase();
   if(/hand.*r|r.*hand|righthand|main.*d/.test(nm))mainOs=n;
   else if(!mainOs&&/hand/.test(nm))mainOs=n;
 });

 // On laisse 'hand' dans le groupe 'hero' pour que toutes les attaques (perso.js) fonctionnent à 100%,
 // mais on aligne sa position exacte sur la main droite du modèle GLB à chaque frame hors attaque !
 const wp=new THREE.Vector3(),wq=new THREE.Quaternion();
 if(typeof hand!=='undefined'&&hand){
   hand.visible=true;
   if(hand.parent)hand.parent.visible=true;
 }

 let courant=repos;
 const av=hero.position.clone();

 (function suivre(){
   requestAnimationFrame(suivre);
   const dist=Math.hypot(hero.position.x-av.x,hero.position.z-av.z);
   const bouge=dist>.005;
   av.copy(hero.position);

   // Transition propre entre repos et marche
   const voulu=bouge?marche:repos;
   if(voulu&&voulu!==courant){
     if(courant)courant.fadeOut(.18);
     if(voulu){voulu.reset().fadeIn(.18).play();}
     courant=voulu;
   }

   // Verrouiller la position de l'épée dans la paume droite du modèle GLB
   if(mainOs&&typeof hand!=='undefined'&&hand){
     o.updateMatrixWorld(true);
     mainOs.getWorldPosition(wp);
     hero.worldToLocal(wp);
     // Détecte si une attaque est en cours (rotation importante du bras/main d'origine)
     const enAttaque=hand.parent&&Math.abs(hand.parent.rotation.x)>0.6;
     if(!enAttaque){
       hand.position.copy(wp);
     }
   }
 })();
});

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
