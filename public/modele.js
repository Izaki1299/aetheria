/* Modèles 3D importés : models/perso.glb (héroïne), meiko.glb, selene.glb, aoi.glb, riku.glb.
   Sans fichier, le personnage d'origine reste en place. */
(()=>{const TAILLE=2.3,TOURNE=0; /* mettre Math.PI si le modèle avance à reculons */
if(!THREE.GLTFLoader)return;const loader=new THREE.GLTFLoader(),mixers=[];
function poser(fichier,parent,pret){loader.load('models/'+fichier+'.glb',gltf=>{let o=gltf.scene;
 if(fichier==='perso'){
   o.traverse(n=>{const nom=(n.name||'').toLowerCase();
     if(/wall|chair|photo|matborder|backing|floor|ground|room|diorama/.test(nom))n.visible=false});
   const cible=o.getObjectByName('DeerElf_Root_124')||o.getObjectByName('deer_elf_idle_breathing.glb_126');
   if(cible)o=cible;
 }
 const w=new THREE.Group(),v=new THREE.Vector3(),b=new THREE.Box3();
 o.updateMatrixWorld(true);let os=0;o.traverse(n=>{if(n.isBone){b.expandByPoint(n.getWorldPosition(v));os++}if(n.isMesh&&n.visible){n.castShadow=true;n.frustumCulled=false}});
 if(os<2)b.setFromObject(o);const h=(b.max.y-b.min.y)*(os<2?1:1.1)||1,k=TAILLE/h,c=b.getCenter(new THREE.Vector3());
 o.scale.multiplyScalar(k);o.position.set(-c.x*k,-b.min.y*k,-c.z*k);w.add(o);w.rotation.y=TOURNE;parent.add(w);
 const mix=new THREE.AnimationMixer(o),clip=r=>{const a=gltf.animations.find(x=>r.test(x.name));return a&&mix.clipAction(a)},
 repos=clip(/idle|repos|stand|breath/i)||(gltf.animations[0]&&mix.clipAction(gltf.animations[0])),marche=clip(/run|walk|march|cour/i)||repos;
 if(repos)repos.play();mixers.push(mix);pret(w,mix,repos,marche)},undefined,()=>{})}
/* héroïne : on cache le corps d'origine, pas l'arme tenue */
poser('perso',hero,(w,mix,repos,marche)=>{const corps=[],arme=o=>{for(;o;o=o.parent)if(o===hand)return true;return false},interne=new Set();w.traverse(n=>interne.add(n));
 hero.traverse(n=>{if((n.isMesh||n.isSprite)&&!interne.has(n)&&!arme(n))corps.push(n)});
 const montrer=oui=>{w.visible=oui;corps.forEach(n=>n.visible=!oui)};montrer(true);window.glbSwap=montrer;
 let courant=repos;const av=hero.position.clone();
 (function suivre(){requestAnimationFrame(suivre);const bouge=Math.hypot(hero.position.x-av.x,hero.position.z-av.z)>.02;av.copy(hero.position);
  const voulu=bouge?marche:repos;if(voulu&&voulu!==courant){courant&&courant.fadeOut(.2);voulu.reset().fadeIn(.2).play();courant=voulu}
  if(!marche||marche===repos)w.position.y=bouge?Math.abs(Math.sin(performance.now()*.011))*.08:0})()});
for(const[f,nom]of[['meiko','Meiko'],['selene','Sélène'],['aoi','Aoi'],['riku','Riku']]){const g=scene.getObjectByName(nom);if(g)poser(f,g,w=>g.children.forEach(n=>{if(n!==w&&!n.isSprite)n.visible=false}))}
let t=performance.now();(function anime(now){requestAnimationFrame(anime);const dt=Math.min(.05,(now-t)/1000||0);t=now;mixers.forEach(m=>m.update(dt))})(t)})();
