/* Villes et villages construits UNIQUEMENT avec les fichiers 3D (.glb) du jeu : aucune forme géométrique */
'use strict';
(()=>{
const mobile=matchMedia('(pointer:coarse)').matches,V=THREE.Vector3,chargeur=new THREE.GLTFLoader();
const TUILE=mobile?60:90,DETAIL=mobile?45:110,HORIZON=mobile?190:380;
const TEINTE={ville:0xffffff,neige:0xc4dcff,lac:0xc8fff0,foret:0xd4ffc4,volcan:0xffa088};
/* fichier, largeur au sol en mètres, rayon occupé */
const M={temple:['maison1',10,6.5],grandTemple:['maison1',26,17],maison:['plus/house',9,6],auberge:['japanese_restaurant',13,8],bar:['maison0',12,6],quartier:['maison3',20,12],
  yatai:['plus/s0',5,3.5],sanctuaire:['plus/s1',13,8],fleurs:['plus/s2',6,4]};
const plan=[];let graine=11;const hasard=()=>(graine=(graine*48271)%2147483647)/2147483647;
const occupes=[];
function libre(x,z,r){
  if(Math.abs(x)>915||Math.abs(z)>915||nearArrival(x,z)||Math.hypot(x,z+640)<120||Math.hypot(x,z-60)<40)return false;
  for(const p of occupes)if(Math.hypot(p[0]-x,p[1]-z)<p[2]+r)return false;
  for(const b of window.boites||[])if(Math.hypot(b.x-x,b.z-z)<Math.max(b.w,b.d)+r)return false;
  for(const c of colliders)if(Math.hypot(c[0]-x,c[1]-z)<c[2]+r)return false;
  if(window.sitesJaponais)for(const s of window.sitesJaponais)if(Math.hypot(s.x-x,s.z-z)<13+r)return false;
  return true}
function poser(type,x,z,a,zone){const r=M[type][2],w=r*.7,h=[H(x,z),H(x+w,z+w),H(x-w,z+w),H(x+w,z-w),H(x-w,z-w)],min=Math.min(...h),max=Math.max(...h);
  if(min<SEA+.6||max-min>(r>10?5:3)||(zone==='volcan'&&lavaDist(x,z)<r+8)||!libre(x,z,r))return false;
  plan.push({type,x,y:(h[0]+max)/2-.1,z,a,zone});occupes.push([x,z,r]);return true}
const tirer=()=>{const t=hasard();return t<.36?'temple':t<.72?'maison':t<.80?'auberge':t<.86?'bar':t<.92?'fleurs':'yatai'};
/* rues en anneaux avec quatre avenues dégagées, façades tournées vers le centre */
function village(id,cx,cz,rayons,pas=15){for(const R of rayons)for(let a=hasard();a<6.283;a+=pas/R){
  if(Math.abs(angGap(a,Math.round(a/1.5708)*1.5708))*R<8)continue;
  const x=cx+Math.cos(a)*R+(hasard()-.5)*2,z=cz+Math.sin(a)*R+(hasard()-.5)*2;poser(tirer(),x,z,Math.atan2(cx-x,cz-z),id)}}
function monument(id,type,cx,cz,d){for(const dd of[d,d+20,d-20,d+45])for(let a=hasard()*6,i=0;i<12;i++,a+=.52){const x=cx+Math.cos(a)*dd,z=cz+Math.sin(a)*dd;
  if(poser(type,x,z,Math.atan2(cx-x,cz-z),id))return}}
function dessinerPlan(){
  const centres=[{id:'ville',x:0,z:60,r:[52,70,88,107,126,146,168,192,218]},
    ...ZONES.map(z=>({id:z.id,x:z.x,z:z.z,r:z.id==='lac'?[70,90,150,172,196]:z.id==='volcan'?[232,254,276]:[32,52,73,95,118,142]}))];
  for(const c of centres){monument(c.id,'grandTemple',c.x,c.z,c.id==='volcan'?250:c.id==='lac'?175:100);
    for(const d of[60,130])monument(c.id,'sanctuaire',c.x,c.z,c.id==='volcan'?d+180:d);
    for(const d of[75,115,160])monument(c.id,'quartier',c.x,c.z,c.id==='volcan'?d+150:d);
    village(c.id,c.x,c.z,c.r)}
  for(const z of ZONES)village(z.id,z.x*.55,z.z*.55,[18,36,54])}
/* affichage : une instance par maison, regroupées en tuiles ; de loin, on ne garde que le modèle léger (maison1) */
const tuiles=[];
const charger=nom=>new Promise(ok=>chargeur.load('models/'+nom+'.glb',f=>ok(f.scene),undefined,()=>{console.warn('fichier absent',nom);ok(null)}));
function preparer(src,largeur){src.updateMatrixWorld(true);const meshes=[];src.traverse(m=>{if(m.isMesh&&!/convcol/i.test(m.name)&&!/convcol/i.test(m.parent.name))meshes.push(m)});
  const b=new THREE.Box3();meshes.forEach(m=>b.expandByObject(m));const d=b.getSize(new V()),c=b.getCenter(new V()),k=largeur/Math.max(d.x,d.z);
  const base=new THREE.Matrix4().makeScale(k,k,k).multiply(new THREE.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z));
  return{meshes:meshes.map(m=>({geo:m.geometry,mat:m.material,mx:base.clone().multiply(m.matrixWorld)})),demi:[d.x*k/2,d.z*k/2],haut:d.y*k}}
const mats=new Map();
function teinter(m,zone){if(Array.isArray(m))return m.map(x=>teinter(x,zone));const k=m.uuid+zone;let v=mats.get(k);
  if(!v){v=m.clone();if(v.color)v.color.multiply(new THREE.Color(TEINTE[zone]||0xffffff));mats.set(k,v)}return v}
function lot(F,liste,zone,centre,rayon){const o=new THREE.Object3D(),mx=new THREE.Matrix4();
  return F.meshes.map(p=>{const geo=new THREE.BufferGeometry();geo.index=p.geo.index;for(const n in p.geo.attributes)geo.setAttribute(n,p.geo.attributes[n]);
    geo.groups=p.geo.groups;geo.boundingSphere=new THREE.Sphere(centre.clone(),rayon);
    const l=new THREE.InstancedMesh(geo,teinter(p.mat,zone),liste.length);
    liste.forEach((e,i)=>{o.position.set(e.x,e.y,e.z);o.rotation.set(0,e.a,0);o.updateMatrix();l.setMatrixAt(i,mx.copy(o.matrix).multiply(p.mx))});
    l.userData.cite=true;l.receiveShadow=true;l.visible=false;scene.add(l);return l})}
async function batir(){
  dessinerPlan();
  const noms=[...new Set(plan.map(p=>p.type))],formes={},fichiers={};
  await Promise.all(noms.map(async t=>{const[nom,largeur]=M[t],src=await(fichiers[nom]||(fichiers[nom]=charger(nom)));if(src)formes[t]=preparer(src,largeur)}));
  const leger=await(fichiers.maison1||(fichiers.maison1=charger('maison1')));
  const loinDe={};if(leger)for(const t of noms)if(!['yatai','fleurs','sanctuaire'].includes(t))loinDe[t]=preparer(leger,M[t][1]*(t==='quartier'?.8:1));
  const groupes=new Map();
  for(const p of plan){if(!formes[p.type])continue;const k=[p.type,p.zone,Math.floor(p.x/TUILE),Math.floor(p.z/TUILE)].join();(groupes.get(k)||groupes.set(k,[]).get(k)).push(p);
    const[w,d]=formes[p.type].demi;(window.boites=window.boites||[]).push({x:p.x,z:p.z,a:p.a,w:w*.8,d:d*.8})}
  degager();
  for(const liste of groupes.values()){const{type,zone}=liste[0],xs=liste.map(l=>l.x),zs=liste.map(l=>l.z),ys=liste.map(l=>l.y),
      centre=new V((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2+6,(Math.min(...zs)+Math.max(...zs))/2),
      rayon=Math.max(...liste.map(l=>Math.hypot(l.x-centre.x,l.z-centre.z))),marge=rayon+M[type][1];
    tuiles.push({centre,rayon,grand:type==='grandTemple'||type==='quartier',
      pres:lot(formes[type],liste,zone,centre,marge),loin:loinDe[type]?lot(loinDe[type],liste,zone,centre,marge):[]})}
  console.info('villes 3D :',plan.length,'bâtiments');window.villes3D=plan;voir();setInterval(voir,400)}
function voir(){for(const t of tuiles){const d=Math.hypot(cam.position.x-t.centre.x,cam.position.z-t.centre.z)-t.rayon;
    const pres=d<(t.grand?DETAIL*1.8:DETAIL),loin=!pres&&d<(t.grand?HORIZON*1.6:HORIZON);
    for(const m of t.pres)m.visible=pres;for(const m of t.loin)m.visible=loin}}
/* retire les arbres et rochers déjà présents à l'intérieur des nouvelles maisons */
function degager(){const grille=new Map(),clef=(x,z)=>(x>>5)+','+(z>>5);
  for(const[x,z,r]of occupes)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=clef(x+i*32,z+j*32);(grille.get(k)||grille.set(k,[]).get(k)).push([x,z,r*.95])}
  const m=new THREE.Matrix4(),p=new V(),zero=new THREE.Matrix4().makeScale(0,0,0);
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.cite||o.count<40)return;o.updateMatrixWorld();let n=0;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);const l=grille.get(clef(p.x,p.z));
      if(l&&l.some(([x,z,r])=>Math.hypot(p.x-x,p.z-z)<r)){o.setMatrixAt(i,zero);n++}}
    if(n)o.instanceMatrix.needsUpdate=true})}
/* après les décors déjà prévus, pour ne rien superposer */
let essais=0;const attente=setInterval(()=>{if((window.boites||[]).length<=100&&++essais<30)return;clearInterval(attente);window.apresBatir&&window.apresBatir();setTimeout(batir,800)},500);
})();
