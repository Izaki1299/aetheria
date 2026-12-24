/* Modèles 3D importés : models/perso.glb (héroïne + variantes distinctes de coiffures, tenues et accessoires
   pour Meiko, Sélène, Aoi, Riku et tous les villageois), models/dragon.glb (Dragon Fée Céleste Bleu).
   Inclut le pipeline graphique style Unreal Engine (ACES Filmic, HDRI PBR, ombres douces 2048x2048). */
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

function sublimerMateriauxUE(racine,profil){
  const hairCol=profil&&profil.hair?new THREE.Color(profil.hair):null;
  const outfitCol=profil&&profil.outfit?new THREE.Color(profil.outfit):null;
  const accentCol=profil&&profil.accent?new THREE.Color(profil.accent):null;

  racine.traverse(n=>{
    if(!n.isMesh||!n.material)return;
    const nm=(n.name||'').toLowerCase();
    const mats=Array.isArray(n.material)?n.material:[n.material];
    const clonedMats=mats.map(orig=>{
      const m=profil?orig.clone():orig;
      const mn=(m.name||'').toLowerCase();
      if(envTexUE&&!m.envMap){m.envMap=envTexUE;m.envMapIntensity=1.25;}
      if(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial){
        if(m.roughness===undefined||m.roughness>0.85)m.roughness=0.50;
      }
      if(profil&&m.color){
        const lum=m.color.r*0.299+m.color.g*0.587+m.color.b*0.114;
        const estPeau=/skin|face|body|head|visage|peau/.test(nm+' '+mn)||(lum>0.72&&m.color.r>m.color.b*1.12);
        const estCheveux=/hair|cheveux|bang|fringe|braid|tail|horn|antler/.test(nm+' '+mn);
        if(!estPeau){
          if(estCheveux&&hairCol){
            m.color.copy(hairCol);
            m.roughness=0.36;
          }else if(outfitCol){
            m.color.lerp(outfitCol,0.68);
          }
          if(accentCol&&m.emissive){
            m.emissive.copy(accentCol);
            m.emissiveIntensity=0.14;
          }
        }
      }
      m.needsUpdate=true;
      return m;
    });
    n.material=Array.isArray(n.material)?clonedMats:clonedMats[0];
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
    if(/head|tete/.test(nm)&&!/top|end/.test(nm))os.tete=n;
    else if(/spine|chest|torso|bust/.test(nm))os.torse=n;
    else if(/pelvis|hip/.test(nm)&&!/l|r|left|right/.test(nm))os.bassin=n;
    else if(/thigh|upleg|cuisse|upperleg|leg_u|hip_l|hip_r/.test(nm)){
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
    const headY=box.min.y+h*0.86;
    const pos=new THREE.Vector3();

    for(const b of allBones){
      b.getWorldPosition(pos);
      const localPos=racine.worldToLocal(pos.clone());
      const x=localPos.x*racine.scale.x;
      const y=pos.y;
      if(Math.abs(x)<=0.04&&Math.abs(y-headY)<h*0.07&&!os.tete)os.tete=b;
      if(!b.children.some(c=>c.isBone))continue;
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

/* ============================================================================
   3. PERSONNALISATION ANIME WAIFU DISTINCTE PAR PERSONNAGE SECONDAIRE
   (Coiffures 3D : couettes, queue de cheval, ondulations ; oreilles neko/renard,
   rubans de taille, jupe volants, diadème, ailes de fée, proportions uniques)
   ============================================================================ */
const PROFILS_WAIFUS=[
  {nom:'Meiko',  hair:'#ff4d8d', outfit:'#ff85a1', accent:'#ffe066', style:'twintails', ears:'cat',   skirt:true,  wings:false, scaleXZ:1.02, scaleY:0.99},
  {nom:'Sélène', hair:'#8b5cf6', outfit:'#311042', accent:'#c084fc', style:'ponytail',  ears:'crown', skirt:true,  wings:true,  scaleXZ:0.98, scaleY:1.03},
  {nom:'Aoi',    hair:'#0ea5e9', outfit:'#e0f2fe', accent:'#38bdf8', style:'longwaves', ears:'ribbon',skirt:false, wings:false, scaleXZ:0.97, scaleY:1.01},
  {nom:'Riku',   hair:'#f97316', outfit:'#1e293b', accent:'#fb923c', style:'twintails', ears:'fox',   skirt:true,  wings:false, scaleXZ:1.03, scaleY:0.97},
  {nom:'Hina',   hair:'#fde047', outfit:'#ec4899', accent:'#fef08a', style:'ponytail',  ears:'ribbon',skirt:true,  wings:true,  scaleXZ:0.96, scaleY:0.98},
  {nom:'Yuna',   hair:'#f8fafc', outfit:'#6366f1', accent:'#a5b4fc', style:'longwaves', ears:'crown', skirt:true,  wings:false, scaleXZ:0.99, scaleY:1.02},
  {nom:'Kira',   hair:'#e11d48', outfit:'#18181b', accent:'#fda4af', style:'twintails', ears:'cat',   skirt:false, wings:false, scaleXZ:1.04, scaleY:1.00},
  {nom:'Mina',   hair:'#34d399', outfit:'#064e3b', accent:'#6ee7b7', style:'ponytail',  ears:'fox',   skirt:true,  wings:true,  scaleXZ:0.98, scaleY:0.99}
];

function ajouterAccessoiresWaifu(w,o,profil){
  if(!profil)return;
  /* Retire les bois de cerf de l'héroïne sur les PNJ pour qu'elles aient chacune leur propre style */
  o.traverse(n=>{
    const nm=(n.name||'').toLowerCase();
    if(/antler|horn|deer_horn/.test(nm))n.visible=false;
  });

  const accGroup=new THREE.Group();
  accGroup.name='WaifuStyle_'+profil.style;
  w.add(accGroup);

  const matHair=new THREE.MeshStandardMaterial({
    color:new THREE.Color(profil.hair),
    roughness:0.35,
    metalness:0.08,
    envMap:envTexUE||null
  });
  const matAccent=new THREE.MeshStandardMaterial({
    color:new THREE.Color(profil.accent),
    emissive:new THREE.Color(profil.accent),
    emissiveIntensity:0.25,
    roughness:0.3,
    metalness:0.45
  });
  const matOutfit=new THREE.MeshStandardMaterial({
    color:new THREE.Color(profil.outfit),
    roughness:0.45,
    metalness:0.12,
    side:THREE.DoubleSide,
    envMap:envTexUE||null
  });

  const headY=2.18;

  /* 1. Coiffure 3D sculptée */
  if(profil.style==='twintails'){
    for(const side of [-1,1]){
      const pom=new THREE.Mesh(new THREE.SphereGeometry(0.065,14,14),matAccent);
      pom.position.set(side*0.20,headY+0.08,-0.06);
      accGroup.add(pom);

      const tail=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.88,16),matHair);
      tail.position.set(side*0.28,headY-0.30,-0.12);
      tail.rotation.z=side*-0.24;
      tail.rotation.x=0.14;
      tail.castShadow=true;
      accGroup.add(tail);

      const tip=new THREE.Mesh(new THREE.SphereGeometry(0.075,12,12),matHair);
      tip.scale.set(1,1.6,1);
      tip.position.set(side*0.38,headY-0.72,-0.18);
      accGroup.add(tip);
    }
  }else if(profil.style==='ponytail'){
    const band=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.022,10,20),matAccent);
    band.position.set(0,headY+0.07,-0.17);
    band.rotation.x=0.45;
    accGroup.add(band);

    const pony=new THREE.Mesh(new THREE.ConeGeometry(0.14,0.96,18),matHair);
    pony.position.set(0,headY-0.34,-0.28);
    pony.rotation.x=0.26;
    pony.castShadow=true;
    accGroup.add(pony);
  }else if(profil.style==='longwaves'){
    for(const side of [-0.14,0,0.14]){
      const lock=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.11,0.92,14),matHair);
      lock.position.set(side,headY-0.42,-0.17);
      lock.rotation.x=0.08;
      lock.castShadow=true;
      accGroup.add(lock);
    }
  }

  /* 2. Accessoires de tête (Oreilles Neko, Renard, Ruban géant ou Diadème) */
  if(profil.ears==='cat'||profil.ears==='fox'){
    const hEar=profil.ears==='fox'?0.24:0.18;
    for(const side of [-1,1]){
      const ear=new THREE.Mesh(new THREE.ConeGeometry(0.08,hEar,4),matHair);
      ear.position.set(side*0.13,headY+0.25,0.01);
      ear.rotation.z=side*-0.28;
      ear.rotation.y=side*0.35;
      ear.castShadow=true;
      accGroup.add(ear);

      const inner=new THREE.Mesh(new THREE.ConeGeometry(0.045,hEar*0.7,4),matAccent);
      inner.position.set(side*0.128,headY+0.24,0.03);
      inner.rotation.z=side*-0.28;
      inner.rotation.y=side*0.35;
      accGroup.add(inner);
    }
  }else if(profil.ears==='ribbon'){
    for(const side of [-1,1]){
      const wing=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.22,12),matAccent);
      wing.position.set(side*0.13,headY+0.22,-0.04);
      wing.rotation.z=side*1.15;
      accGroup.add(wing);
    }
    const knot=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,10),matAccent);
    knot.position.set(0,headY+0.21,-0.04);
    accGroup.add(knot);
  }else if(profil.ears==='crown'){
    const tiara=new THREE.Mesh(new THREE.TorusGeometry(0.14,0.018,10,24,Math.PI),matAccent);
    tiara.position.set(0,headY+0.19,0.04);
    tiara.rotation.x=-0.35;
    accGroup.add(tiara);
  }

  /* 3. Jupe volants anime & ruban de taille */
  if(profil.skirt){
    const skirt=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.38,0.34,24,1,true),matOutfit);
    skirt.position.set(0,1.16,0);
    skirt.castShadow=true;
    accGroup.add(skirt);

    const hem=new THREE.Mesh(new THREE.TorusGeometry(0.38,0.016,8,28),matAccent);
    hem.rotation.x=Math.PI/2;
    hem.position.set(0,0.99,0);
    accGroup.add(hem);
  }

  /* 4. Petites ailes féeriques lumineuses dans le dos pour certaines compagnes */
  if(profil.wings){
    const matWing=new THREE.MeshPhysicalMaterial({
      color:new THREE.Color(profil.accent),
      emissive:new THREE.Color(profil.accent),
      emissiveIntensity:0.35,
      transparent:true,
      opacity:0.55,
      roughness:0.15,
      side:THREE.DoubleSide
    });
    for(const side of [-1,1]){
      const wTop=new THREE.Mesh(new THREE.CircleGeometry(0.26,18),matWing);
      wTop.scale.set(0.65,1.45,1);
      wTop.position.set(side*0.24,1.68,-0.16);
      wTop.rotation.y=side*0.42;
      wTop.rotation.z=side*-0.35;
      accGroup.add(wTop);
    }
  }
}

function isolerAnimeGirl(gltfScene){
  let o=gltfScene;
  o.traverse(n=>{
    const nom=(n.name||'').toLowerCase();
    if(/wall|chair|photo|matborder|backing|floor|ground|room|diorama/.test(nom))n.visible=false;
  });
  const cible=o.getObjectByName('DeerElf_Root_124')||o.getObjectByName('deer_elf_idle_breathing.glb_126');
  if(cible)o=cible;
  return o;
}

function poser(fichier,parent,pret,tailleCustom,profil){
  const estAnimeGirl=(fichier==='perso'||fichier==='meiko'||fichier==='selene'||fichier==='aoi'||fichier==='riku');
  const url='models/'+fichier+'.glb';
  const onLoaded=gltf=>{
    let o=gltf.scene;
    if(estAnimeGirl)o=isolerAnimeGirl(o);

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
    const sx=profil&&profil.scaleXZ?k*profil.scaleXZ:k;
    const sy=profil&&profil.scaleY?k*profil.scaleY:k;
    o.scale.set(sx,sy,sx);
    o.position.set(-c.x*sx, -b.min.y*sy + (estAnimeGirl?0.03:0), -c.z*sx);
    o.updateMatrixWorld(true);

    sublimerMateriauxUE(o,profil);
    if(profil)ajouterAccessoiresWaifu(w,o,profil);

    const os=trouverOs(o);
    const mix=new THREE.AnimationMixer(o);
    const rawIdle=gltf.animations.find(x=>/idle|repos|stand|breath|hover/i.test(x.name))||gltf.animations[0];
    const cleanIdle=estAnimeGirl?nettoyerClip(rawIdle):rawIdle;
    const repos=cleanIdle?mix.clipAction(cleanIdle):null;

    const rawWalk=gltf.animations.find(x=>/run|walk|march|cour|fly/i.test(x.name));
    const walkClip=rawWalk?(estAnimeGirl?nettoyerClip(rawWalk):rawWalk):(estAnimeGirl?creerClipMarche(o,os):null);
    const marche=walkClip?mix.clipAction(walkClip):repos;

    const posesAssis=fichier==='perso'?preparerPostureAssise(o,os):[];

    if(repos)repos.play();
    mixers.push(mix);
    pret(w,o,mix,repos,marche,posesAssis,os);
  };

  loader.load(url,onLoaded,undefined,()=>{
    if(estAnimeGirl&&fichier!=='perso'){
      loader.load('models/perso.glb',onLoaded,undefined,()=>{});
    }
  });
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
   4. REMPLACEMENT GARANTI DU DRAGON BLEU PAR LE DRAGON FÉE CÉLESTE (models/dragon.glb)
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
   5. REMPLACEMENT DE TOUS LES PERSONNAGES SECONDAIRES & VILLAGEOIS EN ANIME GIRLS
      AVEC COIFFURES, TENUES ET ACCESSOIRES UNIQUES PAR PERSONNAGE
   ============================================================================ */
const pnjRemplaces=new WeakSet();

function remplacerPNJ(g,fichier,profil){
  if(!g||pnjRemplaces.has(g)||g===hero)return;
  pnjRemplaces.add(g);
  const anciens=[];
  g.traverse(n=>{if(n.isMesh)anciens.push(n);});
  poser(fichier,g,(w,o,mix,repos,marche)=>{
    anciens.forEach(n=>{n.visible=false;});
    let courant=repos,av=g.position.clone();
    (function suivrePNJ(){
      requestAnimationFrame(suivrePNJ);
      if(!g.parent)return;
      const bouge=Math.hypot(g.position.x-av.x,g.position.z-av.z)>.01;
      av.copy(g.position);
      const voulu=bouge?marche:repos;
      if(voulu&&voulu!==courant){
        courant&&courant.fadeOut(.2);
        voulu.reset().fadeIn(.2).play();
        courant=voulu;
      }
    })();
  },2.42,profil);
}

/* 4 compagnes principales avec leurs coiffures et styles dédiés */
for(const[f,nom,idx]of[
  ['meiko','Meiko',0],
  ['selene','Sélène',1],
  ['aoi','Aoi',2],
  ['riku','Riku',3]
]){
  const g=scene.getObjectByName(nom);
  if(g)remplacerPNJ(g,f,PROFILS_WAIFUS[idx]);
}

/* Scan automatique de tous les villageois / PNJ secondaires de la scène */
let indexWaifu=4;
function scannerVillageois(){
  scene.traverse(obj=>{
    if(!obj.isGroup||obj===hero||pnjRemplaces.has(obj))return;
    if(dragonObjActif&&obj===dragonObjActif)return;
    const aUneEtiquette=obj.children.some(c=>c.isSprite);
    let meshCount=0;
    obj.traverse(m=>{if(m.isMesh)meshCount++;});
    if(aUneEtiquette&&meshCount>=4&&meshCount<=28){
      const profil=PROFILS_WAIFUS[indexWaifu%PROFILS_WAIFUS.length];
      indexWaifu++;
      remplacerPNJ(obj,'perso',profil);
    }
  });
}
setTimeout(scannerVillageois,500);
setTimeout(scannerVillageois,2200);
setInterval(scannerVillageois,5000);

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
