/* Modèles 3D importés : models/perso.glb (héroïne), models/dragon.glb (monture dragon), meiko.glb, selene.glb, aoi.glb, riku.glb.
   Inclut également le pipeline de rendu graphique style Unreal Engine (ACES Filmic, HDRI PBR, ombres douces, éclairage cinématographique). */
(()=>{const TAILLE=2.45,TOURNE=0; /* mettre Math.PI si le modèle avance à reculons */
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];

/* ============================================================================
   1. PIPELINE GRAPHIQUE STYLE UNREAL ENGINE (ACES Filmic + PBR HDRI + Ombres)
   ============================================================================ */
let envTexUE=null;
function activerRenduUnreal(){
  if(typeof renderer==='undefined'||!renderer||typeof scene==='undefined'||!scene)return;

  /* Tone Mapping ACES Filmic (identique à la courbe colorimétrique d'Unreal Engine) */
  if(THREE.ACESFilmicToneMapping!==undefined){
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.18;
  }
  if(THREE.sRGBEncoding!==undefined&&renderer.outputEncoding!==undefined){
    renderer.outputEncoding=THREE.sRGBEncoding;
  }else if(THREE.SRGBColorSpace!==undefined&&renderer.outputColorSpace!==undefined){
    renderer.outputColorSpace=THREE.SRGBColorSpace;
  }

  /* Ombres douces haute définition (PCFSoftShadowMap) */
  renderer.shadowMap.enabled=true;
  if(THREE.PCFSoftShadowMap!==undefined){
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  }

  /* Génération d'une carte d'environnement HDRI procédurale (ciel atmosphérique + rebond sol)
     pour des reflets PBR réalistes sur les métaux, les écailles du dragon, la peau et les vêtements */
  if(THREE.PMREMGenerator&&!envTexUE){
    try{
      const pmrem=new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envScene=new THREE.Scene();

      /* Dôme de ciel réaliste (zénith bleu profond, horizon doré chaud, sol terre sombre) */
      const skyGeo=new THREE.SphereGeometry(40,32,16);
      const pos=skyGeo.attributes.position;
      const cols=[];
      const cZenith=new THREE.Color(0x28568f);
      const cHorizon=new THREE.Color(0xf6d3a5);
      const cGround=new THREE.Color(0x1e261d);
      const tmp=new THREE.Color();
      for(let i=0;i<pos.count;i++){
        const y=pos.getY(i)/40;
        if(y>=0){
          tmp.copy(cHorizon).lerp(cZenith,Math.pow(y,0.65));
        }else{
          tmp.copy(cHorizon).lerp(cGround,Math.min(1,Math.pow(-y,0.45)*1.6));
        }
        cols.push(tmp.r,tmp.g,tmp.b);
      }
      skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
      const skyMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide});
      envScene.add(new THREE.Mesh(skyGeo,skyMat));

      /* Disque solaire HDR pour les reflets spéculaires nets */
      const sunDisc=new THREE.Mesh(
        new THREE.SphereGeometry(2.5,16,16),
        new THREE.MeshBasicMaterial({color:new THREE.Color(4.5,3.8,2.6)})
      );
      sunDisc.position.set(18,22,14);
      envScene.add(sunDisc);

      envTexUE=pmrem.fromScene(envScene,0.035).texture;
      scene.environment=envTexUE;
      pmrem.dispose();
    }catch(e){}
  }

  /* Éclairage trois points cinématographique (Key Light chaude + Rim Light froide + Hemisphere) */
  if(!scene.getObjectByName('UE_CinematicRig')){
    const rig=new THREE.Group();
    rig.name='UE_CinematicRig';

    const hemi=new THREE.HemisphereLight(0xaecbff,0x2d3325,0.55);
    rig.add(hemi);

    const rimLight=new THREE.DirectionalLight(0x88b8ff,0.85);
    rimLight.position.set(-18,14,-16);
    rig.add(rimLight);

    scene.add(rig);

    /* Améliore la résolution et la douceur de la lumière directionnelle principale du jeu */
    scene.traverse(l=>{
      if(l.isDirectionalLight&&l!==rimLight){
        l.intensity=Math.max(l.intensity,1.55);
        if(l.shadow){
          l.shadow.mapSize.width=2048;
          l.shadow.mapSize.height=2048;
          l.shadow.bias=-0.0004;
          l.shadow.normalBias=0.02;
        }
      }
    });
  }

  /* Brouillard atmosphérique exponentiel subtil pour la profondeur de champ */
  if(!scene.fog){
    scene.fog=new THREE.FogExp2(0x1b2836,0.0042);
  }
}

/* Enrichit les matériaux d'un modèle 3D avec le rendu PBR Unreal Engine */
function sublimerMateriauxUE(racine){
  racine.traverse(n=>{
    if(!n.isMesh||!n.material)return;
    const mats=Array.isArray(n.material)?n.material:[n.material];
    mats.forEach(m=>{
      if(envTexUE&&!m.envMap){
        m.envMap=envTexUE;
        m.envMapIntensity=1.25;
      }
      if(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial){
        if(m.roughness===undefined||m.roughness>0.85)m.roughness=0.52;
        m.needsUpdate=true;
      }
    });
  });
}

activerRenduUnreal();

/* ============================================================================
   2. ANIMATION DU PERSONNAGE PRINCIPAL (PIEDS, MARCHE, POSITION ASSISE DRAGON)
   ============================================================================ */
function nettoyerClip(clip){
  if(!clip)return null;
  const tracks=clip.tracks.filter(t=>!/hip|pelvis|root|armature|deerelf/i.test(t.name));
  return new THREE.AnimationClip(clip.name+'_clean',clip.duration,tracks);
}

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
    }else if(/foot|ankle|pied|cheville/.test(nm)&&!/toe|ball|orteil/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.piedG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.piedD=n;
    }else if(/toe|ball|orteil/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.orteilG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.orteilD=n;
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

  const enfant=bone.children.find(c=>c.isBone);
  if(enfant){
    const avantMonde=new THREE.Vector3(0,0,1).applyQuaternion(qRacine);
    const hautMonde=new THREE.Vector3(0,1,0).applyQuaternion(qRacine);
    const dirOs=new THREE.Vector3().subVectors(
      enfant.getWorldPosition(new THREE.Vector3()),
      bone.getWorldPosition(new THREE.Vector3())
    ).normalize();
    const dirApres=dirOs.clone().applyAxisAngle(droiteMonde,0.3);
    if(Math.abs(dirOs.dot(avantMonde))>0.6){
      if(dirApres.dot(hautMonde)<dirOs.dot(hautMonde))axe.negate();
    }else{
      if(dirApres.dot(avantMonde)<dirOs.dot(avantMonde))axe.negate();
    }
  }
  return axe;
}

function creerClipMarche(racine,os){
  const T=0.80;
  const times=[0.00, 0.10, 0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80];
  const tracks=[];

  function pisteRot(bone,angles){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axePliAvant(bone,racine),vals=[];
    for(const a of angles){
      const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,a));
      vals.push(q.x,q.y,q.z,q.w);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,vals));
  }

  pisteRot(os.cuisseG,[ 0.52,  0.30,  0.00, -0.28, -0.46, -0.25,  0.10,  0.38,  0.52]);
  pisteRot(os.cuisseD,[-0.46, -0.25,  0.10,  0.38,  0.52,  0.30,  0.00, -0.28, -0.46]);
  pisteRot(os.genouG, [-0.08, -0.18, -0.10, -0.05, -0.15, -0.55, -0.78, -0.42, -0.08]);
  pisteRot(os.genouD, [-0.15, -0.55, -0.78, -0.42, -0.08, -0.18, -0.10, -0.05, -0.15]);
  pisteRot(os.piedG,  [ 0.32,  0.02,  0.00, -0.12, -0.38, -0.25,  0.12,  0.26,  0.32]);
  pisteRot(os.piedD,  [-0.38, -0.25,  0.12,  0.26,  0.32,  0.02,  0.00, -0.12, -0.38]);
  pisteRot(os.orteilG,[ 0.00,  0.00,  0.00,  0.15,  0.42,  0.20,  0.00,  0.00,  0.00]);
  pisteRot(os.orteilD,[ 0.42,  0.20,  0.00,  0.00,  0.00,  0.00,  0.00,  0.15,  0.42]);
  pisteRot(os.brasG,  [-0.28, -0.15,  0.00,  0.15,  0.28,  0.15,  0.00, -0.15, -0.28]);
  pisteRot(os.coudeG, [ 0.18,  0.14,  0.10,  0.08,  0.10,  0.14,  0.18,  0.20,  0.18]);
  pisteRot(os.brasD,  [ 0.12,  0.12,  0.12,  0.12,  0.12,  0.12,  0.12,  0.12,  0.12]);
  pisteRot(os.coudeD, [ 0.28,  0.28,  0.28,  0.28,  0.28,  0.28,  0.28,  0.28,  0.28]);

  return tracks.length?new THREE.AnimationClip('Walk_Feet_Full',T,tracks):null;
}

function creerClipAssis(racine,os){
  const times=[0,0.5],tracks=[];
  function pisteFixe(bone,angleAvant,angleEcart){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axePliAvant(bone,racine);
    const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,angleAvant));
    if(angleEcart){
      q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angleEcart));
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,[q.x,q.y,q.z,q.w,q.x,q.y,q.z,q.w]));
  }
  pisteFixe(os.cuisseG, 1.35, -0.22);
  pisteFixe(os.cuisseD, 1.35,  0.22);
  pisteFixe(os.genouG,-1.40,  0.00);
  pisteFixe(os.genouD,-1.40,  0.00);
  pisteFixe(os.piedG, -0.15,  0.00);
  pisteFixe(os.piedD, -0.15,  0.00);
  pisteFixe(os.brasG,  0.40,  0.00);
  pisteFixe(os.coudeG, 0.45,  0.00);
  pisteFixe(os.brasD,  0.40,  0.00);
  pisteFixe(os.coudeD, 0.45,  0.00);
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

 o.position.set(0,0,0);
 o.rotation.set(0,0,0);
 o.scale.set(1,1,1);
 o.updateMatrixWorld(true);

 const b=new THREE.Box3();
 o.traverse(n=>{
   if(n.isMesh&&n.visible){
     n.castShadow=true;
     n.receiveShadow=true;
     n.frustumCulled=false;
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
 o.position.set(-c.x*k, -b.min.y*k + (fichier==='perso'?0.03:0), -c.z*k);
 o.updateMatrixWorld(true);

 sublimerMateriauxUE(o);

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

/* Héroïne */
poser('perso',hero,(w,o,mix,repos,marche,assis,os)=>{
 const corps=[],arme=n=>{for(;n;n=n.parent)if(n===hand)return true;return false},interne=new Set();
 w.traverse(n=>interne.add(n));
 hero.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&!arme(n))corps.push(n)});
 const montrer=oui=>{w.visible=oui;corps.forEach(n=>n.visible=!oui)};
 montrer(true);window.glbSwap=montrer;

 if(typeof hand!=='undefined'&&hand){
   hand.visible=true;
   if(hand.parent){
     hand.parent.visible=true;
     hand.parent.position.set(0.32, 1.42, 0.05);
   }
   hand.position.set(0, -0.38, 0.02);
   sublimerMateriauxUE(hand);
 }

 let courant=repos,phasePas=0,dernierT=performance.now();
 const av=hero.position.clone();
 const baseY=w.position.y;

 (function suivre(){
   requestAnimationFrame(suivre);
   const now=performance.now(),dt=Math.min(.05,(now-dernierT)/1000||0);dernierT=now;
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
     if(bouge){
       phasePas+=dt*15.7;
       w.position.y=baseY+Math.abs(Math.sin(phasePas))*0.045;
     }else{
       phasePas=0;
       w.position.y=baseY;
     }
     voulu=bouge?marche:repos;
   }

   if(voulu&&voulu!==courant){
     if(courant)courant.fadeOut(.15);
     if(voulu){voulu.reset().fadeIn(.15).play();}
     courant=voulu;
   }

   if(typeof hand!=='undefined'&&hand&&hand.parent){
     const rotX=hand.parent.rotation.x;
     if(Math.abs(rotX)<0.45){
       hand.parent.rotation.x=0;
       hand.parent.rotation.z=0;
     }
   }
 })();
});

/* Dragon 3D GLB */
let dragonRemplace=false;
function trouverGroupeDragon(){
  if(typeof dragon!=='undefined'&&dragon&&dragon.isObject3D)return dragon;
  const parNom=scene.getObjectByName('Dragon')||scene.getObjectByName('dragon');
  if(parNom)return parNom;
  for(const obj of scene.children){
    if(obj===hero||!obj.isGroup||obj.children.length<10)continue;
    let bleuCount=0;
    obj.traverse(m=>{
      if(m.isMesh&&m.material&&m.material.color){
        const c=m.material.color;
        if(c.b>0.55&&c.r<0.25)bleuCount++;
      }
    });
    if(bleuCount>=4)return obj;
  }
  return null;
}

(function chercherDragon(){
  const dObj=trouverGroupeDragon();
  if(!dObj){requestAnimationFrame(chercherDragon);return;}
  if(dragonRemplace)return;
  dragonRemplace=true;
  poser('dragon',dObj,(w,o,mix,repos,vol)=>{
    const interne=new Set(),heroSet=new Set();
    w.traverse(n=>interne.add(n));
    hero.traverse(n=>heroSet.add(n));
    function cacherAncienDragon(){
      dObj.traverse(n=>{
        if((n.isMesh||n.isSprite)&&!interne.has(n)&&!heroSet.has(n)){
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

/* Applique également le rendu PBR et les ombres aux décors de la scène */
setTimeout(()=>{activerRenduUnreal();sublimerMateriauxUE(scene);},600);

let t=performance.now();
(function anime(now){
 requestAnimationFrame(anime);
 const dt=Math.min(.05,(now-t)/1000||0);
 t=now;
 mixers.forEach(m=>m.update(dt));
})(t);
})();
