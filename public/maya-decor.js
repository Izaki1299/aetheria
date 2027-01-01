/* Décors MAYA : quartier commerçant et sanctuaire, rendu « anime ». À charger après resto.js. */
(()=>{if(!THREE.GLTFLoader)return;
const chargeur=new THREE.GLTFLoader(),cache={},V=THREE.Vector3,E=1.35,boites=window.boites=window.boites||[],groupes=[];
const rampe=new THREE.DataTexture(new Uint8Array([110,110,110,180,180,180,255,255,255]),3,1,THREE.RGBFormat);
rampe.minFilter=rampe.magFilter=THREE.NearestFilter;rampe.needsUpdate=true;
const toon=m=>new THREE.MeshToonMaterial({color:m.color,map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap,gradientMap:rampe,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,vertexColors:m.vertexColors});
/* le temple n'a aucune texture : pierre à la base, vermillon sur les murs, tuiles indigo sur les toits */
function peindre(o){const g=o.geometry=o.geometry.clone();if(!g.attributes.normal)g.computeVertexNormals();g.computeBoundingBox();
 const p=g.attributes.position,n=g.attributes.normal,b=g.boundingBox,s=b.getSize(new V()),axe=s.y>=s.z?'y':'z',lire=axe==='y'?'getY':'getZ',c=new Float32Array(p.count*3);
 const pierre=new THREE.Color(0x9a94a8),rouge=new THREE.Color(0xb8323a),tuile=new THREE.Color(0x2e3566);
 for(let i=0;i<p.count;i++){const h=(p[lire](i)-b.min[axe])/s[axe],k=h<.1?pierre:n[lire](i)>.35?tuile:rouge;k.toArray(c,i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));o.material=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:rampe})}
const charger=nom=>cache[nom]||(cache[nom]=new Promise((ok,non)=>chargeur.load(`models/maya/${nom}.glb`,f=>{f.scene.traverse(o=>{if(!o.isMesh)return;
 if(nom==='temple')peindre(o);else o.material=Array.isArray(o.material)?o.material.map(toon):toon(o.material);o.castShadow=o.receiveShadow=true});ok(f.scene)},undefined,non)));
/* pivot ramené au centre de la base ; hauteur imposée facultative */
function recaler(src,haut){const o=src.clone(true),g=new THREE.Group();o.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(o);
 o.scale.multiplyScalar(haut?haut/(b.max.y-b.min.y):E);o.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(o);const c=b.getCenter(new V());
 o.position.x-=c.x;o.position.z-=c.z;o.position.y-=b.min.y;g.add(o);return{g,t:b.getSize(new V())}}
/* cherche un terrain plat, hors de l'eau, loin des portails et des bâtiments */
const pris=[];
function terrain(){let mieux=null,score=1e9;for(let r=190;r<=420;r+=30)for(let a=0;a<6.28;a+=.26){const x=Math.cos(a)*r,z=Math.sin(a)*r;
 if([...ZONES,...pris].some(q=>Math.hypot(q.x-x,q.z-z)<150)||boites.some(q=>Math.hypot(q.x-x,q.z-z)<60))continue;
 const h=[];for(let i=-36;i<=36;i+=18)for(let j=-36;j<=36;j+=18)h.push(H(x+i,z+j));const bas=Math.min(...h),v=Math.max(...h)-bas;
 if(bas>SEA+1&&v<score){score=v;mieux={x,z}}}
 if(mieux)pris.push(mieux);return mieux}
function lieu(nom,c){const g=new THREE.Group();scene.add(g);groupes.push({g,x:c.x,z:c.z,nom});
 return async(modele,dx,dz,a=0,{haut,mur,loin}={})=>{try{const x=c.x+dx,z=c.z+dz,pres=recaler(await charger(modele),haut);let o=pres.g;
  if(loin){o=new THREE.LOD();o.addLevel(pres.g,0);o.addLevel(recaler(await charger(modele+'_loin'),haut).g,70)}
  const w=pres.t.x/2,d=pres.t.z/2;o.position.set(x,Math.min(H(x-w,z-d),H(x+w,z+d),H(x,z)),z);o.rotation.y=a;g.add(o);
  if(mur)boites.push({x,z,a,w,d})}catch(e){console.warn('Décor absent :',modele,e)}}}
const q=terrain();if(q){const p=lieu('Quartier commerçant',q),M=['shop_house_3f_01','kanban_shop_2f_01','house_tile_2f_01','pencil_building_6f_01','house_modern_2f_01','tenant_building_7f_01'];
 M.forEach((m,i)=>{const z=(i%3-1)*18;p(m,i<3?-17:17,z,i<3?Math.PI/2:-Math.PI/2,{mur:true,loin:true})});
 for(let i=-2;i<=2;i++){p('utility_pole',-8,i*13);p('paper_lantern',8,i*13+5)}
 p('ramen_shop',0,-34,0,{mur:true});p('vending_machine',9,-8,-Math.PI/2,{mur:true});p('vending_machine',9,-6,-Math.PI/2,{mur:true})}
const s=terrain();if(s){const p=lieu('Sanctuaire',s);
 p('temple',0,-24,0,{haut:17,mur:true});p('torii_gate',0,30,0,{haut:7});p('torii_gate',0,16,0,{haut:6});p('offering_box',0,-6,0,{mur:true});
 for(const k of[-1,1]){p('komainu',k*4,0,k>0?-.4:.4);for(let z=-2;z<=26;z+=9)p('stone_lantern',k*5.5,z);
  for(let z=-28;z<=28;z+=11)p('sakura_tree',k*(14+(z&3)),z,z);for(let z=-36;z<=36;z+=6)p('bamboo_cluster',k*(24+(z%4)),z,z,{haut:9})}
 p('koi_pond',-11,8);p('arched_bridge',11,8,Math.PI/2);
 /* pluie de pétales */
 const N=matchMedia('(pointer:coarse)').matches?150:400,pos=new Float32Array(N*3),y0=H(s.x,s.z);
 for(let i=0;i<N;i++)pos.set([(Math.random()-.5)*50,Math.random()*14,(Math.random()-.5)*60],i*3);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const petales=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffb7d9,size:.22}));petales.position.set(s.x,y0,s.z);petales.frustumCulled=false;groupes[groupes.length-1].g.add(petales);
 let avant=performance.now();(function tomber(t){requestAnimationFrame(tomber);const dt=Math.min((t-avant)/1000,.1)||0;avant=t;if(!petales.parent.visible)return;
  for(let i=0;i<N;i++){pos[i*3+1]-=dt*.9;pos[i*3]+=Math.sin(t*.001+i)*dt*.6;if(pos[i*3+1]<0)pos[i*3+1]=14}geo.attributes.position.needsUpdate=true})(avant)}
/* repères au sol et affichage selon la distance */
window.lieuxMaya=pris;
let dedans='';setInterval(()=>{if(!playing)return;const p=hero.position;let ici='';for(const l of groupes){const d=Math.hypot(l.x-p.x,l.z-p.z);l.g.visible=d<(look.quality?220:380);if(d<40)ici=l.nom}
 if(ici&&ici!==dedans)say(ici);dedans=ici},600);
document.getElementById('mm')?.insertAdjacentHTML('beforeend','<small style="position:absolute;left:4vw;bottom:44px;opacity:.6;font-size:10px">« Japanese Temple Blender 3D Model » par Dinendra Neyo, CC BY 4.0, couleurs modifiées</small>');
})();
