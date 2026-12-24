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

/* quatre nouveaux villages et des forêts */
(()=>{const spots=[[-260,-120,0xb8432f,0xf0e2c4],[280,-60,0x3566a8,0xe8ecf2],[-90,330,0x4f8a3a,0xc8a070],[230,250,0x8a4aa0,0xf4d8c8]],
M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85}),wood=M(0x5a3a22),win=new THREE.MeshBasicMaterial({color:0xffd080});
for(const[cx,cz,toit,mur]of spots){const rm=M(toit),wm=M(mur);for(let i=0;i<11;i++){const a=i/11*6.283,r=i%2?22:36,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=H(x,z);if(y<SEA+1)continue;
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=Math.atan2(cx-x,cz-z);scene.add(g);mesh(box(7,7,6),wm,0,.8,0,g);
  mesh(new THREE.ConeGeometry(5.8,3.6,4),rm,0,6.1,0,g).rotation.y=.785;mesh(box(1.3,2.4,.1),wood,0,1.2,3.02,g);for(const s of[-2.2,2.2])mesh(box(1,1,.1),win,s,2.4,3.02,g)}}
const N=1800,tronc=new THREE.InstancedMesh(cyl(.25,.4,3,6),wood,N),feuille=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.1,1),M(0xffffff),N),o=new THREE.Object3D(),col=new THREE.Color();let n=0;
for(let i=0;i<N*3&&n<N;i++){const[cx,cz]=spots[i%4],a=hash(i,301)*6.283,r=46+hash(i,302)*85,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=H(x,z),s=.7+hash(i,303)*.8;if(y<SEA+1||zoneAt(x,z)||nearArrival(x,z))continue;
 o.position.set(x,y+1.5*s,z);o.scale.setScalar(s);o.updateMatrix();tronc.setMatrixAt(n,o.matrix);o.position.y=y+4*s;o.updateMatrix();feuille.setMatrixAt(n,o.matrix);feuille.setColorAt(n,col.setHex([0x3f7a2e,0x5a9a3a,0x2f6a3a,0xe89ab8][i%11?i%3:3]));n++}
tronc.count=feuille.count=n;tronc.frustumCulled=feuille.frustumCulled=false;scene.add(tronc,feuille)})();
