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
  if(typeof R==='undefined'||!scene)return;
  const renderer=R;
  renderer.shadowMap.enabled=true;renderer.toneMappingExposure=1.05;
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
    rig.add(new THREE.HemisphereLight(0xaecbff,0x2d3325,0.25));
    const rimLight=new THREE.DirectionalLight(0x88b8ff,0.4);
    rimLight.position.set(-18,14,-16);
    rig.add(rimLight);
    scene.add(rig);
    scene.traverse(l=>{
      if(l.isDirectionalLight&&l!==rimLight){
        l.intensity=l.intensity;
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
      m.envMapIntensity=.45;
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

/* Jambes, position assise et couleurs, calculées sur la carte graphique (les modèles n'ont pas d'os de jambes) */
const TEINTES_HEROS=[null,['#e0e7ff','#5468c8'],['#fde68a','#b03048'],['#f9a8d4','#7c3aed'],['#7dd3fc','#0f766e'],['#1f1b2e','#b91c1c'],['#fdba74','#166534'],['#f8fafc','#b8860b']];
function habiller(w,o){
  const u={uG:{value:0},uA:{value:0},uS:{value:0},uHair:{value:new THREE.Color()},uCloth:{value:new THREE.Color()},uMix:{value:new THREE.Vector2()}};
  w.updateMatrixWorld(true);const inv=w.matrixWorld.clone().invert();
  o.traverse(n=>{if(!n.isMesh)return;
    const toC={value:inv.clone().multiply(n.matrixWorld)},frC={value:toC.value.clone().invert()};
    const patch=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{toC,frC});
      s.vertexShader='uniform mat4 toC,frC;uniform float uG,uA,uS;varying vec3 vC;\nvec3 tourne(vec3 p,float a,float y0,float k){vec2 q=p.yz-vec2(y0,0.);float c=cos(a),s=sin(a);p.yz=mix(p.yz,vec2(q.x*c-q.y*s+y0,q.x*s+q.y*c),k);return p;}\n'+s.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
      {vec3 p=(toC*vec4(transformed,1.)).xyz;vC=p;float side=p.x>0.?1.:-1.,sw=smoothstep(0.,.08,abs(p.x));
      float jambe=1.-smoothstep(.97,1.23,p.y),bas=1.-smoothstep(.56,.72,p.y),ph=uG+(side>0.?0.:3.14159);
      float t=fract(ph/6.28318),d1=min(abs(t-.15),1.-abs(t-.15)),d2=min(abs(t-.72),1.-abs(t-.72));
      float K=uA*(.05+.24*exp(-d1*d1/.008)+.85*exp(-d2*d2/.017)),Hh=uA*(.12+.3*cos(t*6.28318));
      p=tourne(p,mix(K*sw,1.45,uS),.64,bas);
      p=tourne(p,mix(-Hh*sw,-1.45,uS),1.15,jambe);
      p.x+=side*uS*.24*jambe;transformed=(frC*vec4(p,1.)).xyz;}`);
      if(s.fragmentShader.includes('#include <map_fragment>'))s.fragmentShader='uniform vec3 uHair,uCloth;uniform vec2 uMix;varying vec3 vC;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.59,.11)),peau=step(.2,c.r)*step(c.g,c.r)*step(c.b,c.g);
      float chev=max(smoothstep(2.1,2.2,vC.y),step(1.5,vC.y)*(1.-smoothstep(-.12,-.03,vC.z)));
      diffuseColor.rgb=mix(c,uHair*(l*1.5+.06),uMix.x*chev);
      diffuseColor.rgb=mix(diffuseColor.rgb,uCloth*(l*1.5+.05),uMix.y*(1.-step(1.5,vC.y))*(1.-peau));}`);
    };m.needsUpdate=true;return m};
    n.material=Array.isArray(n.material)?n.material.map(m=>patch(m.clone())):patch(n.material.clone());
  });
  w.userData.u=u;return u;
}
/* accessoires 3D des tenues : chapeau, oreilles, ailes, auréole, cornes */
function accessoires(w,k){
  if(w.userData.skin===k)return;w.userData.skin=k;
  if(w.userData.acc)w.remove(w.userData.acc);
  const g=w.userData.acc=new THREE.Group();w.add(g);
  const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.55,emissive:c,emissiveIntensity:e||0,side:THREE.DoubleSide});
  const P=(geo,c,x,y,z,e)=>{const m=new THREE.Mesh(geo,M(c,e));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const ailes=c=>[-1,1].forEach(s=>{const f=new THREE.Shape();f.moveTo(0,0);f.quadraticCurveTo(.35,.75,1.15,.8);f.lineTo(.85,.42);f.lineTo(1,.2);f.lineTo(.62,.08);f.lineTo(.66,-.22);f.quadraticCurveTo(.25,-.15,0,0);
    const a=P(new THREE.ShapeGeometry(f),c,s*.1,1.55,-.3,.25);a.scale.x=s;a.rotation.y=s*.35;});
  if(k===1){P(new THREE.CylinderGeometry(.42,.42,.04,24),'#251845',0,2.3,.08);const c=P(new THREE.ConeGeometry(.24,.62,20),'#33215e',0,2.62,.04);c.rotation.x=-.18;P(new THREE.OctahedronGeometry(.06),'#ffd66b',0,2.42,.3,.8);}
  if(k===2){[-1,1].forEach(s=>{const o=P(new THREE.ConeGeometry(.11,.3,4),'#e0567a',s*.19,2.38,.1);o.rotation.z=-s*.3;});
    const q=P(new THREE.SphereGeometry(.18,14,10),'#e0567a',0,.98,-.52);q.scale.set(1,1,2.6);q.rotation.x=.55;P(new THREE.SphereGeometry(.13,12,9),'#fff1f4',0,.72,-.93);}
  if(k===3){ailes('#9fd8ff');P(new THREE.TorusGeometry(.19,.025,8,24),'#dff4ff',0,2.28,.1,.5).rotation.x=1.45;P(new THREE.OctahedronGeometry(.08),'#7dd3fc',0,2.34,.3,.8);
    [-1,1].forEach(s=>P(new THREE.SphereGeometry(.12,12,8,0,6.29,0,1.6),'#c7e9ff',s*.27,1.82,0));}
  if(k===4){ailes('#f4f6ff');P(new THREE.TorusGeometry(.24,.028,10,32),'#ffd766',0,2.68,.05,1).rotation.x=1.57;}
  if(k===5){ailes('#a3162c');[-1,1].forEach(s=>{const c=P(new THREE.ConeGeometry(.07,.4,8),'#5c0f1d',s*.24,2.36,.12);c.rotation.z=-s*.65;});}
}
function teinter(u,t){u.uMix.value.set(t?.85:0,t?.6:0);if(t){u.uHair.value.set(t[0]);u.uCloth.value.set(t[1]);}}
const cacheGLB={};
function charger(url,ok){(cacheGLB[url]||(cacheGLB[url]=new Promise((r,x)=>loader.load(url,r,undefined,x)))).then(g=>ok(url.includes('meiko')?{scene:g.scene.clone(true),animations:g.animations}:g)).catch(e=>console.warn('Modèle 3D non chargé',url,e));}

function poser(fichier,parent,pret,tailleCustom,teinteHex){
  const url='models/'+fichier+'.glb';
  charger(url,gltf=>{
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

    habiller(w,o);
    const os=trouverOs(o);
    const mix=new THREE.AnimationMixer(o);
    const rawIdle=gltf.animations.find(x=>/idle|repos|stand|breath|hover/i.test(x.name))||gltf.animations[0];
    const cleanIdle=fichier==='perso'?nettoyerClip(rawIdle):rawIdle;
    const repos=cleanIdle?mix.clipAction(cleanIdle):null;

    const clipRun=gltf.animations.find(x=>/run|cour/i.test(x.name));
    const rawWalk=gltf.animations.find(x=>/walk|march/i.test(x.name))||clipRun||gltf.animations.find(x=>/fly/i.test(x.name));
    const walkClip=rawWalk?(fichier==='perso'?nettoyerClip(rawWalk):rawWalk):(fichier==='perso'?creerClipMarche(o,os):null);
    const marche=walkClip?mix.clipAction(walkClip):repos;
    if(fichier==='perso'){o.userData.vraieMarche=!!rawWalk;if(clipRun)o.userData.course=mix.clipAction(nettoyerClip(clipRun));w.userData.anim=o.userData;}

    const posesAssis=fichier==='perso'?preparerPostureAssise(o,os):[];

    if(repos)repos.play();
    mixers.push(mix);
    pret(w,o,mix,repos,marche,posesAssis,os);
  });
}

let dragonObjActif=null;
let modeAssisForce=false;

/* Héroïne */
/* l'ancien personnage reste caché pendant le chargement du modèle 3D (réaffiché après 60 s s'il n'arrive pas) */
const provisoires=[];hero.traverse(n=>{if((n.isMesh||n.isSprite)&&n.visible){n.visible=false;provisoires.push(n)}});
setTimeout(()=>{if(!window.glbSwap)provisoires.forEach(n=>n.visible=true)},60000);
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
   const d=dragonObjActif,sur=!!(d&&d.visible),cheval=typeof riding==='function'&&riding(),u=w.userData.u;
   u.uS.value=sur||cheval?1:0;teinter(u,TEINTES_HEROS[look.skin%TEINTES_HEROS.length]);accessoires(w,look.skin%TEINTES_HEROS.length);
   if(sur&&d.userData.selle){hero.updateMatrixWorld(true);d.updateMatrixWorld(true);
     const c=new THREE.Box3().setFromObject(d.userData.selle).getCenter(new THREE.Vector3());hero.worldToLocal(c);
     w.position.set(c.x,c.y-1.05,c.z);}
   else{w.position.x=w.position.z=0;if(cheval)w.position.y=baseY-.4;}
 };
 setTimeout(()=>window.rafraichirImages?.(),0);
 window.photoHeros=(k,render)=>{const p=w.parent,pos=w.position.clone(),vis=w.visible,u=w.userData.u,s=u.uS.value,a=u.uA.value;
   teinter(u,TEINTES_HEROS[k%TEINTES_HEROS.length]);accessoires(w,k%TEINTES_HEROS.length);u.uS.value=u.uA.value=0;w.position.set(0,0,0);w.visible=true;
   const url=render(w);p.add(w);w.position.copy(pos);w.visible=vis;u.uS.value=s;u.uA.value=a;return url;};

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
     w.userData.anim?.course?.stop();
     if(repos&&!repos.isRunning())repos.play();
     courant=repos;
   }else{
     const u=w.userData.u;u.uA.value+=((bouge&&!w.userData.anim?.vraieMarche?1:0)-u.uA.value)*Math.min(1,dt*10);
     if(bouge){
       phasePas+=dt*8.5;u.uG.value=phasePas;
       w.position.y=baseY+(w.userData.anim?.vraieMarche?0:Math.abs(Math.cos(phasePas))*0.05);
     }else{
       phasePas=0;
       w.position.y=baseY;
     }
     const voulu=bouge?((dist/dt>13&&w.userData.anim?.course)||marche):repos;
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
    o.traverse(n=>{if(n.isMesh&&[].concat(n.material).some(m=>/saddle/i.test(m.name)))dObj.userData.selle=n;});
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
      ET REMPLACEMENT CIBLÉ DES VRAIS VILLAGEOIS (folk) ET GARDIENNES DE QUÊTE (CAST)
      PAR VOTRE MODÈLE MESHY AI (models/meiko.glb)
   ============================================================================ */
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
let indexTeinte=0;

function remplacerPNJExact(g,avecAnimationMarche){
  if(!g||!g.isObject3D||pnjRemplaces.has(g)||g===hero)return;
  pnjRemplaces.add(g);
  window.creerHabitant(g);
}
window.remplacerPNJ=remplacerPNJExact;

function scannerVillageoisEtQuetes(){
  supprimerLes4AnciensPNJ();
  /* 1. Tous les villageois du jeu (tableau global `folk` utilisé par talk.js) */
  try{
    if(typeof folk!=='undefined'&&Array.isArray(folk)){
      for(const f of folk){
        if(f&&f.g&&!pnjRemplaces.has(f.g)){
          remplacerPNJExact(f.g,true);
        }
      }
    }
  }catch(e){}

  /* 2. Toutes les gardiennes de quêtes de l'histoire (CAST : Elya, Kaëla, Ondine, Nyx, Rhéa) */
  try{
    if(typeof CAST!=='undefined'&&CAST){
      for(const k in CAST){
        if(k==='hero')continue;
        const c=CAST[k];
        if(c&&c.g&&!pnjRemplaces.has(c.g)){
          remplacerPNJExact(c.g,false);
        }
      }
    }
  }catch(e){}
}
setTimeout(scannerVillageoisEtQuetes,400);
setTimeout(scannerVillageoisEtQuetes,1500);
setInterval(scannerVillageoisEtQuetes,3500);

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
