/* Modèles 3D importés :
   - models/perso.glb (votre héroïne)
   - models/dragon.glb (Dragon Fée Céleste Bleu)
   - models/meiko.glb (votre modèle Meshy AI Sakura Radiance — UNIQUEMENT pour les villageois et donneurs de quêtes)
   Les 4 anciens PNJ (Meiko, Sélène, Aoi, Riku) sont masqués/retirés et TOUS les ennemis/monstres et armes restent intacts. */
(()=>{const TAILLE=2.45,TOURNE=0;
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];

/* ============================================================================
   1. RENDU GRAPHIQUE STYLE UNREAL ENGINE (ACES Filmic + HDRI PBR + Ombres)
   ============================================================================ */
let envTexUE=null;
function activerRenduUnreal(){
  if(typeof renderer==='undefined'||!renderer||typeof scene==='undefined'||!scene)return;
  if(THREE.ACESFilmicToneMapping!==undefined){
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.18;
  }
  if(THREE.sRGBEncoding!==undefined&&renderer.outputEncoding!==undefined){
    renderer.outputEncoding=THREE.sRGBEncoding;
  }else if(THREE.SRGBColorSpace!==undefined&&renderer.outputColorSpace!==undefined){
    renderer.outputColorSpace=THREE.SRGBColorSpace;
  }
  renderer.shadowMap.enabled=true;
  if(THREE.PCFSoftShadowMap!==undefined)renderer.shadowMap.type=THREE.PCFSoftShadowMap;

  if(THREE.PMREMGenerator&&!envTexUE){
    try{
      const pmrem=new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envScene=new THREE.Scene();
      const skyGeo=new THREE.SphereGeometry(40,32,16);
      const pos=skyGeo.attributes.position,cols=[];
      const cZenith=new THREE.Color(0x28568f),cHorizon=new THREE.Color(0xf6d3a5),cGround=new THREE.Color(0x1e261d),tmp=new THREE.Color();
      for(let i=0;i<pos.count;i++){
        const y=pos.getY(i)/40;
        if(y>=0)tmp.copy(cHorizon).lerp(cZenith,Math.pow(y,0.65));
        else tmp.copy(cHorizon).lerp(cGround,Math.min(1,Math.pow(-y,0.45)*1.6));
        cols.push(tmp.r,tmp.g,tmp.b);
      }
      skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
      envScene.add(new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
      const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(2.5,16,16),new THREE.MeshBasicMaterial({color:new THREE.Color(4.5,3.8,2.6)}));
      sunDisc.position.set(18,22,14);
      envScene.add(sunDisc);
      envTexUE=pmrem.fromScene(envScene,0.035).texture;
      scene.environment=envTexUE;
      pmrem.dispose();
    }catch(e){}
  }

  if(!scene.getObjectByName('UE_CinematicRig')){
    const rig=new THREE.Group();
    rig.name='UE_CinematicRig';
    rig.add(new THREE.HemisphereLight(0xaecbff,0x2d3325,0.55));
    const rimLight=new THREE.DirectionalLight(0x88b8ff,0.85);
    rimLight.position.set(-18,14,-16);
    rig.add(rimLight);
    scene.add(rig);
    scene.traverse(l=>{
      if(l.isDirectionalLight&&l!==rimLight){
        l.intensity=Math.max(l.intensity,1.55);
        if(l.shadow){l.shadow.mapSize.width=2048;l.shadow.mapSize.height=2048;l.shadow.bias=-0.0004;l.shadow.normalBias=0.02;}
      }
    });
  }
  if(!scene.fog)scene.fog=new THREE.FogExp2(0x1b2836,0.0042);
}

const TEINTES_VILLAGEOISES=[
  null,         /* Original Sakura pêche-doré */
  '#ffd6e7',   /* Rose sakura clair */
  '#e0e7ff',   /* Argent lavande */
  '#fef08a',   /* Blond doré */
  '#bae6fd',   /* Bleu glacier */
  '#fed7aa',   /* Cuivré doux */
  '#ddd6fe'    /* Lilas pastel */
];

function sublimerMateriauxUE(racine,teinteHex){
  const tint=teinteHex?new THREE.Color(teinteHex):null;
  racine.traverse(n=>{
    if(!n.isMesh||!n.material)return;
    const mats=Array.isArray(n.material)?n.material:[n.material];
    const cloned=mats.map(orig=>{
      const m=tint?orig.clone():orig;
      if(envTexUE&&!m.envMap){m.envMap=envTexUE;m.envMapIntensity=1.25;}
      if(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial){
        if(m.roughness===undefined||m.roughness>0.85)m.roughness=0.52;
      }
      if(tint&&m.color){
        m.color.lerp(tint,0.32);
      }
      m.needsUpdate=true;
      return m;
    });
    n.material=Array.isArray(n.material)?cloned:cloned[0];
  });
}
activerRenduUnreal();

/* ============================================================================
   2. DÉTECTION ET ANIMATION DU SQUELETTE (PIEDS, MARCHE, POSITION ASSISE)
   ============================================================================ */
function nettoyerClip(clip){
  if(!clip)return null;
  const tracks=clip.tracks.filter(t=>!/hip|pelvis|root|armature|deerelf/i.test(t.name));
  return new THREE.AnimationClip(clip.name+'_clean',clip.duration,tracks);
}

function trouverOs(racine){
  const os={};
  const allBones=[];
  racine.traverse(n=>{if(n.isBone)allBones.push(n);});

  allBones.forEach(n=>{
    const nm=n.name.toLowerCase();
    if(/thigh|upleg|cuisse|upperleg|leg_u|hip_l|hip_r/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.cuisseG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.cuisseD=n;
    }else if(/calf|shin|lowerleg|mollet|knee|genou|leg_l|leg_r/.test(nm)&&!/upper|up|thigh/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.genouG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.genouD=n;
    }else if(/foot|ankle|pied|cheville/.test(nm)&&!/toe|ball|orteil/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.piedG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.piedD=n;
    }else if(/toe|ball|orteil/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.orteilG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.orteilD=n;
    }else if(/upperarm|shoulder|arm|bras/.test(nm)&&!/fore|lower|hand|twist/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.brasG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.brasD=n;
    }else if(/forearm|lowerarm|elbow|coude/.test(nm)){
      if(/l|left|gauche|_l|\.l/.test(nm))os.coudeG=n;
      else if(/r|right|droit|_r|\.r/.test(nm))os.coudeD=n;
    }
  });

  if(!os.cuisseG||!os.cuisseD){
    racine.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(racine);
    const h=box.max.y-box.min.y||1;
    const midY=box.min.y+h*0.48;
    const kneeY=box.min.y+h*0.26;
    const footY=box.min.y+h*0.09;
    const chestY=box.min.y+h*0.74;
    const pos=new THREE.Vector3();

    for(const b of allBones){
      if(!b.children.some(c=>c.isBone))continue;
      b.getWorldPosition(pos);
      const localPos=racine.worldToLocal(pos.clone());
      const x=localPos.x*racine.scale.x;
      const y=pos.y;
      if(Math.abs(x)>0.04){
        const isLeft=x>0;
        if(Math.abs(y-midY)<h*0.11){
          if(isLeft&&!os.cuisseG)os.cuisseG=b;
          if(!isLeft&&!os.cuisseD)os.cuisseD=b;
        }else if(Math.abs(y-kneeY)<h*0.09){
          if(isLeft&&!os.genouG)os.genouG=b;
          if(!isLeft&&!os.genouD)os.genouD=b;
        }else if(Math.abs(y-footY)<h*0.07){
          if(isLeft&&!os.piedG)os.piedG=b;
          if(!isLeft&&!os.piedD)os.piedD=b;
        }else if(Math.abs(y-chestY)<h*0.09&&Math.abs(x)>0.09){
          if(isLeft&&!os.brasG)os.brasG=b;
          if(!isLeft&&!os.brasD)os.brasD=b;
        }
      }
    }
  }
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
  const T=0.80,times=[0.00, 0.10, 0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80],tracks=[];
  function pisteRot(bone,angles){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axePliAvant(bone,racine),vals=[];
    for(const a of angles){const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,a));vals.push(q.x,q.y,q.z,q.w);}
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

function preparerPostureAssise(racine,os){
  const poses=[];
  function reg(bone,angleAvant,angleEcart){
    if(!bone)return;
    const base=bone.quaternion.clone(),axe=axePliAvant(bone,racine);
    const q=base.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axe,angleAvant));
    if(angleEcart)q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angleEcart));
    poses.push({bone,q});
  }
  reg(os.cuisseG, 1.42, -0.32);
  reg(os.cuisseD, 1.42,  0.32);
  reg(os.genouG,-1.48,  0.00);
  reg(os.genouD,-1.48,  0.00);
  reg(os.piedG, -0.15,  0.00);
  reg(os.piedD, -0.15,  0.00);
  reg(os.brasG,  0.45,  0.00);
  reg(os.coudeG, 0.45,  0.00);
  reg(os.brasD,  0.45,  0.00);
  reg(os.coudeD, 0.45,  0.00);
  return poses;
}

function poser(fichier,parent,pret,tailleCustom,teinteHex){
  const url='models/'+fichier+'.glb';
  loader.load(url,gltf=>{
    let o=gltf.scene;
    if(fichier==='perso'){
      o.traverse(n=>{
        const nom=(n.name||'').toLowerCase();
        if(/wall|chair|photo|matborder|backing|floor|ground|room|diorama/.test(nom))n.visible=false;
      });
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
    o.position.set(-c.x*k, -b.min.y*k + (fichier==='perso'||fichier==='meiko'?0.03:0), -c.z*k);
    o.updateMatrixWorld(true);

    sublimerMateriauxUE(o,teinteHex);

    const os=trouverOs(o);
    const mix=new THREE.AnimationMixer(o);
    const rawIdle=gltf.animations.find(x=>/idle|repos|stand|breath|hover/i.test(x.name))||gltf.animations[0];
    const cleanIdle=fichier==='perso'?nettoyerClip(rawIdle):rawIdle;
    const repos=cleanIdle?mix.clipAction(cleanIdle):null;

    const rawWalk=gltf.animations.find(x=>/run|walk|march|cour|fly/i.test(x.name));
    const walkClip=rawWalk?(fichier==='perso'?nettoyerClip(rawWalk):rawWalk):(fichier==='perso'?creerClipMarche(o,os):null);
    const marche=walkClip?mix.clipAction(walkClip):repos;

    const posesAssis=fichier==='perso'?preparerPostureAssise(o,os):[];

    if(repos)repos.play();
    mixers.push(mix);
    pret(w,o,mix,repos,marche,posesAssis,os);
  },undefined,()=>{});
}

let dragonObjActif=null;
let modeAssisForce=false;

/* Héroïne */
poser('perso',hero,(w,o,mix,repos,marche,posesAssis,os)=>{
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

 window.addEventListener('keydown',e=>{
   if(e.code==='KeyF')setTimeout(()=>{if(dragonObjActif&&dragonObjActif.visible)modeAssisForce=true;},120);
 });
 document.addEventListener('click',e=>{
   const txt=(e.target&&e.target.textContent||'').toLowerCase();
   if(txt.includes('dragon')||txt.includes('descendre')){
     setTimeout(()=>{
       modeAssisForce=!!(dragonObjActif&&dragonObjActif.visible);
     },120);
   }
 });

 let courant=repos,phasePas=0,dernierT=performance.now();
 const av=hero.position.clone();
 const baseY=w.position.y;

 window._appliquerPostureAssise=function(){
   let surDragon=modeAssisForce;
   try{
     if(typeof flying!=='undefined'&&flying)surDragon=true;
     if(dragonObjActif&&dragonObjActif.visible)surDragon=true;
     else if(dragonObjActif&&!dragonObjActif.visible){
       surDragon=false;
       modeAssisForce=false;
     }
   }catch(e){}
   const surCheval=(typeof riding==='function'&&riding());
   if(surDragon||surCheval){
     w.position.y=surDragon?baseY-0.58:baseY-0.40;
     for(let i=0;i<posesAssis.length;i++){
       posesAssis[i].bone.quaternion.copy(posesAssis[i].q);
     }
   }
 };

 (function suivre(){
   requestAnimationFrame(suivre);
   const now=performance.now(),dt=Math.min(.05,(now-dernierT)/1000||0);dernierT=now;

   let surDragon=modeAssisForce;
   try{
     if(typeof flying!=='undefined'&&flying)surDragon=true;
     if(dragonObjActif&&dragonObjActif.visible)surDragon=true;
     else if(dragonObjActif&&!dragonObjActif.visible){
       surDragon=false;
       modeAssisForce=false;
     }
   }catch(e){}

   const surCheval=(typeof riding==='function'&&riding());
   const dist=Math.hypot(hero.position.x-av.x,hero.position.z-av.z);
   const bouge=dist>.005;
   av.copy(hero.position);

   if(surDragon||surCheval){
     if(marche&&marche.isRunning())marche.stop();
     if(repos&&!repos.isRunning())repos.play();
     courant=repos;
   }else{
     if(bouge){
       phasePas+=dt*15.7;
       w.position.y=baseY+Math.abs(Math.sin(phasePas))*0.045;
     }else{
       phasePas=0;
       w.position.y=baseY;
     }
     const voulu=bouge?marche:repos;
     if(voulu&&voulu!==courant){
       if(courant)courant.fadeOut(.15);
       if(voulu){voulu.reset().fadeIn(.15).play();}
       courant=voulu;
     }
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

/* ============================================================================
   3. REMPLACEMENT GARANTI DU DRAGON BLEU PAR LE DRAGON FÉE CÉLESTE (models/dragon.glb)
   ============================================================================ */
let dragonRemplace=false;

function trouverGroupeDragon(){
  try{if(typeof dragon!=='undefined'&&dragon&&dragon.isObject3D)return dragon;}catch(e){}
  try{
    if(typeof wings!=='undefined'&&Array.isArray(wings)&&wings.length>0){
      const w0=Array.isArray(wings[0])?wings[0][0]:wings[0];
      if(w0&&w0.parent&&w0.parent.isObject3D)return w0.parent;
    }
  }catch(e){}
  const parNom=scene.getObjectByName('Dragon')||scene.getObjectByName('dragon');
  if(parNom)return parNom;
  for(const obj of scene.children){
    if(obj===hero||!obj.isGroup||obj.children.length<8)continue;
    let bleuCount=0;
    obj.traverse(m=>{
      if(m.isMesh&&m.material&&m.material.color){
        const c=m.material.color;
        if(c.b>0.45&&c.r<0.35)bleuCount++;
      }
    });
    if(bleuCount>=3)return obj;
  }
  return null;
}

(function chercherDragon(){
  const dObj=trouverGroupeDragon();
  if(!dObj){requestAnimationFrame(chercherDragon);return;}
  if(dragonRemplace)return;
  dragonRemplace=true;
  dragonObjActif=dObj;

  const anciensMeshes=[];
  dObj.traverse(n=>{if(n.isMesh||n.isSprite)anciensMeshes.push(n);});
  anciensMeshes.forEach(n=>{n.visible=false;});

  poser('dragon',dObj,(w,o,mix,repos,vol)=>{
    anciensMeshes.forEach(n=>{n.visible=false;});
    w.position.set(0,-0.95,0);
    let courant=repos,av=dObj.position.clone();
    (function suivreDragon(){
      requestAnimationFrame(suivreDragon);
      anciensMeshes.forEach(n=>{if(n.visible)n.visible=false;});
      const bouge=Math.hypot(dObj.position.x-av.x,dObj.position.z-av.z)>.02||(typeof flying!=='undefined'&&flying);
      av.copy(dObj.position);
      const voulu=bouge?vol:repos;
      if(voulu&&voulu!==courant){courant&&courant.fadeOut(.2);voulu.reset().fadeIn(.2).play();courant=voulu;}
    })();
  },8.4);
})();

/* ============================================================================
   4. SUPPRESSION DES 4 ANCIENS PNJ (Meiko, Sélène, Aoi, Riku)
      ET REMPLACEMENT STRICT DES VILLAGEOIS & DONNEURS DE QUÊTES UNIQUEMENT
      (JAMAIS LES ARMES, NI HERO, NI LES ENNEMIS, NI LES DÉCORS)
   ============================================================================ */
const NOMS_4_ANCIENS=new Set(['meiko','sélène','selene','aoi','riku']);

function supprimerLes4AnciensPNJ(){
  for(const nom of ['Meiko','Sélène','Selene','Aoi','Riku']){
    const g=scene.getObjectByName(nom);
    if(g){
      g.visible=false;
      g.position.set(0,-9999,0);
      if(g.parent)g.parent.remove(g);
    }
  }
}
supprimerLes4AnciensPNJ();
setTimeout(supprimerLes4AnciensPNJ,500);
setTimeout(supprimerLes4AnciensPNJ,2000);

const pnjRemplaces=new WeakSet();

/* Vérifie si un objet est un descendant de hero, hand (arme) ou du dragon */
function estDansHeroArmeOuDragon(obj){
  let cur=obj;
  while(cur){
    if(cur===hero)return true;
    if(typeof hand!=='undefined'&&hand&&cur===hand)return true;
    if(dragonObjActif&&cur===dragonObjActif)return true;
    if(cur.name==='UE_CinematicRig')return true;
    cur=cur.parent;
  }
  return false;
}

function collecterObjetsEnnemis(){
  const setEnnemis=new Set();
  const ajouterArbre=item=>{
    if(!item)return;
    const candidat=item.group||item.mesh||item.obj||item.model||item;
    if(candidat&&candidat.isObject3D){
      candidat.traverse(c=>setEnnemis.add(c));
    }
  };
  try{
    if(typeof enemies!=='undefined'&&Array.isArray(enemies))enemies.forEach(ajouterArbre);
    if(typeof monsters!=='undefined'&&Array.isArray(monsters))monsters.forEach(ajouterArbre);
    if(typeof bosses!=='undefined'&&Array.isArray(bosses))bosses.forEach(ajouterArbre);
    if(typeof mobs!=='undefined'&&Array.isArray(mobs))mobs.forEach(ajouterArbre);
    if(typeof foes!=='undefined'&&Array.isArray(foes))foes.forEach(ajouterArbre);
    if(typeof boss!=='undefined'&&boss)ajouterArbre(boss);
  }catch(e){}
  return setEnnemis;
}

const REGEX_ENNEMIS=/slime|goblin|gobelin|loup|wolf|squelette|skeleton|orc|troll|golem|demon|démon|boss|ombre|shadow|spectre|fantome|fantôme|araignee|araignée|spider|wyvern|hydre|hydra|gardien|guardian|monstre|monster|ennemi|enemy|bandit|pirate|chevalier|dark|dragon|magma|lave|lava|feu|fire|glace|ice|roche|rock|bete|bête|beast|serpent|chauve|bat|sanglier|boar|ours|bear|mob|epee|épée|sword|lance|spear|arc|bow|baton|bâton|staff|hache|axe|arme|weapon/i;

function estEnnemiOuMonstre(obj,setEnnemis){
  if(!obj)return true;
  if(setEnnemis&&setEnnemis.has(obj))return true;
  let cur=obj;
  while(cur){
    if(setEnnemis&&setEnnemis.has(cur))return true;
    const nm=(cur.name||'').toLowerCase();
    if(REGEX_ENNEMIS.test(nm))return true;
    if(cur.userData&&(
      cur.userData.isEnemy||cur.userData.isMonster||cur.userData.isBoss||
      cur.userData.hostile||cur.userData.hp!==undefined||cur.userData.maxHp!==undefined||
      cur.userData.dmg!==undefined||cur.userData.damage!==undefined||cur.userData.aggro!==undefined
    ))return true;
    cur=cur.parent;
  }
  return false;
}

function estVillageoisOuQuete(obj,setEnnemis){
  if(!obj||!obj.isGroup||pnjRemplaces.has(obj))return false;
  /* Rejet absolu de tout ce qui se trouve dans hero, dans hand (arme) ou dans dragon */
  if(estDansHeroArmeOuDragon(obj))return false;
  /* Un villageois est un groupe de premier niveau dans la scène (parent === scene) */
  if(obj.parent!==scene)return false;

  const nom=(obj.name||'').trim().toLowerCase();
  if(NOMS_4_ANCIENS.has(nom))return false;
  if(estEnnemiOuMonstre(obj,setEnnemis))return false;

  /* 1. Listes officielles de PNJ / Villageois / Quêtes du jeu */
  try{
    const verifierListe=lst=>Array.isArray(lst)&&lst.some(item=>{
      const c=item&&(item.group||item.mesh||item.obj||item);
      return c===obj;
    });
    if(verifierListe(typeof npcs!=='undefined'?npcs:null))return true;
    if(verifierListe(typeof villagers!=='undefined'?villagers:null))return true;
    if(verifierListe(typeof questGivers!=='undefined'?questGivers:null))return true;
    if(verifierListe(typeof pnj!=='undefined'?pnj:null))return true;
  }catch(e){}

  if(obj.userData&&(obj.userData.isVillager||obj.userData.isNPC||obj.userData.dialogue||obj.userData.quest))return true;

  /* 2. Détection géométrique stricte : posé au sol (y entre -1 et +2), taille humanoïde (hauteur 1.6 à 2.8) */
  if(obj.position.y<-1.5||obj.position.y>2.5)return false;

  let meshCount=0,sphereCount=0,boxCount=0;
  obj.traverse(m=>{
    if(m.isMesh){
      meshCount++;
      const gt=(m.geometry&&m.geometry.type)||'';
      if(gt.includes('Sphere'))sphereCount++;
      if(gt.includes('Box')||gt.includes('Cylinder'))boxCount++;
    }
  });
  if(meshCount>=6&&meshCount<=24&&sphereCount>=1&&boxCount>=3){
    const b=new THREE.Box3().setFromObject(obj);
    const h=b.max.y-b.min.y;
    const w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z);
    if(h>=1.6&&h<=2.8&&w>=0.35&&w<=1.6)return true;
  }
  return false;
}

let indexTeinte=0;
function remplacerVillageoisParMeshy(g,setEnnemis){
  if(!g||pnjRemplaces.has(g)||estDansHeroArmeOuDragon(g)||estEnnemiOuMonstre(g,setEnnemis))return;
  pnjRemplaces.add(g);
  const teinte=TEINTES_VILLAGEOISES[indexTeinte%TEINTES_VILLAGEOISES.length];
  indexTeinte++;

  const anciens=[];
  g.traverse(n=>{if(n.isMesh)anciens.push(n);});
  poser('meiko',g,(w)=>{
    anciens.forEach(n=>{n.visible=false;});
    let av=g.position.clone(),phase=Math.random()*6.28;
    const baseY=w.position.y;
    (function suivrePNJ(){
      requestAnimationFrame(suivrePNJ);
      if(!g.parent)return;
      const bouge=Math.hypot(g.position.x-av.x,g.position.z-av.z)>.01;
      av.copy(g.position);
      phase+=bouge?0.18:0.04;
      w.position.y=baseY+(bouge?Math.abs(Math.sin(phase))*0.06:Math.sin(phase)*0.015);
      w.rotation.z=bouge?Math.sin(phase)*0.035:0;
    })();
  },2.45,teinte);
}

function scannerTousVillageoisEtQuetes(){
  supprimerLes4AnciensPNJ();
  const setEnnemis=collecterObjetsEnnemis();
  /* Parcourt uniquement les enfants directs de scene (jamais les sous-groupes de hero ou hand) */
  for(const obj of scene.children){
    if(estVillageoisOuQuete(obj,setEnnemis)){
      remplacerVillageoisParMeshy(obj,setEnnemis);
    }
  }
}
setTimeout(scannerTousVillageoisEtQuetes,500);
setTimeout(scannerTousVillageoisEtQuetes,2000);
setInterval(scannerTousVillageoisEtQuetes,4500);

setTimeout(()=>{activerRenduUnreal();sublimerMateriauxUE(scene);},600);

let t=performance.now();
(function anime(now){
 requestAnimationFrame(anime);
 const dt=Math.min(.05,(now-t)/1000||0);
 t=now;
 mixers.forEach(m=>m.update(dt));
 if(typeof window._appliquerPostureAssise==='function')window._appliquerPostureAssise();
})(t);
})();
