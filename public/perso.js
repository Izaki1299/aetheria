/* Meiko, Sélène, Aoi et Riku : coiffures, couleurs, accessoires et noms de l'image, tenues de ville */
(()=>{[['Meiko','Aubergiste',-7,0x2a1a3e,0x1c1820,0x9a1426,0xc8203a,1],
['Sélène','Fleuriste',-2.4,0xf6b48a,0xf6efe0,0xd8b060,0xfff4e0,1],
['Aoi','Marchande',2.4,0xdfe2ee,0xf2f4fa,0x3a5ac0,0xf8f8ff,1],
['Riku','Villageois',7,0x15131a,0x1e1a1e,0x2a2428,0,0]].forEach(([nom,role,x,cheveux,haut,bas,fleur,fem])=>{
 const hair=hairC.push(cheveux)-1,g=person({skin:0,hair,top:haut,pants:bas,dress:fem}),h=g.userData.head,m=pbr(cheveux,{roughness:.4});
 g.userData.hat.visible=false;
 if(fem){for(let i=0;i<11;i++){const s=(i-5)/5;bone([s*.17,.04,-.15+s*s*.08],[s*.27,-.5,-.23],.065,.055,m,h);bone([s*.27,-.5,-.23],[s*.23,nom==='Aoi'?-.85:-1.05,-.24],.055,.012,m,h)}
  for(let i=0;i<6;i++){const a=i*1.047;mesh(ball(.035),pbr(fleur,{roughness:.6}),.18+Math.cos(a)*.045,.11+Math.sin(a)*.045,.09,h)}mesh(ball(.022),pbr(0xffd040),.19,.11,.11,h)}
 const c=document.createElement('canvas');c.width=256;c.height=96;const t=c.getContext('2d');t.textAlign='center';t.shadowColor='#000';t.shadowBlur=6;t.fillStyle='#fff';
 t.font='600 40px serif';t.fillText(nom,128,42);t.font='26px serif';t.fillText(role,128,78);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false}));s.scale.set(1.8,.68,1);s.position.y=2.85;g.add(s);
 g.name=nom;g.position.set(x,H(x,52),52);scene.add(g)})})();

/* quatre nouveaux villages et des forêts : uniquement des fichiers 3D (.glb) */
(()=>{const spots=[[-260,-120],[280,-60],[-90,330],[230,250]],V=THREE.Vector3;
/* une copie instanciée du modèle à chaque place {x,y,z,a,k} ; haut : hauteur voulue en mètres */
/* le chargeur .glb est inclus plus bas dans la page : on attend qu'elle soit lue */
const semer=(nom,haut,places)=>addEventListener('DOMContentLoaded',()=>new THREE.GLTFLoader().load('models/'+nom+'.glb',f=>{const src=f.scene;src.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(src),d=b.getSize(new V()),c=b.getCenter(new V()),e=haut/d.y,o=new THREE.Object3D();
  const base=new THREE.Matrix4().makeScale(e,e,e).multiply(new THREE.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z));
  src.traverse(m=>{if(!m.isMesh||/convcol/i.test(m.name))return;const l=new THREE.InstancedMesh(m.geometry,m.material,places.length);
    places.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.a,0);o.scale.setScalar(p.k);o.updateMatrix();l.setMatrixAt(i,o.matrix.clone().multiply(base).multiply(m.matrixWorld))});
    l.frustumCulled=false;scene.add(l)})}));
const maisons=[[],[],[]];
for(const[cx,cz]of spots)for(let i=0;i<11;i++){const a=i/11*6.283,r=i%2?22:36,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=H(x,z);if(y<SEA+1)continue;
  maisons[i%3].push({x,y:y-.1,z,a:Math.atan2(cx-x,cz-z),k:1});colliders.push([x,z,4]);}
semer('plus2/m30',7,maisons[0]);semer('plus2/m32',7,maisons[1]);semer('maison1',8,maisons[2]);
const roses=[],verts=[];
for(let i=0;i<5400&&roses.length+verts.length<1800;i++){const[cx,cz]=spots[i%4],a=hash(i,301)*6.283,r=46+hash(i,302)*85,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=H(x,z);if(y<SEA+1||zoneAt(x,z)||nearArrival(x,z))continue;
  (i%11?verts:roses).push({x,y:y-.1,z,a:hash(i,304)*6.283,k:.7+hash(i,303)*.8})}
semer('plus2/m29',7,verts);semer('plus/sakura',7,roses)})();
