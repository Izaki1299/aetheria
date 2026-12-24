/* Château fermé de Noctharion : murs, voûte, piliers, braseros. Et pas de dragon près d'un boss. */
function presBoss(){const b=story.on&&story.boss,p=hero.position;return !!b&&!b.dead&&Math.hypot(p.x-b.x,p.z-b.z)<100}
(()=>{const X=70,Z0=-715,Z1=-545,HT=60,ZM=(Z0+Z1)/2,L=Z1-Z0,y=H(0,-620);
const bc=document.createElement('canvas');bc.width=bc.height=256;const g=bc.getContext('2d');g.fillStyle='#0c0a12';g.fillRect(0,0,256,256);
for(let r=0;r<8;r++)for(let i=-1;i<4;i++){const v=34+hash(i,r)*26|0;g.fillStyle=`rgb(${v},${v-5},${v+12})`;g.fillRect(i*80+(r%2)*40+2,r*32+2,76,28)}
const tex=(x,z)=>{const t=new THREE.CanvasTexture(bc);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,z);return new THREE.MeshStandardMaterial({map:t,roughness:.9})};
const mur=tex(10,4),pierre=tex(1,5),noir=new THREE.MeshStandardMaterial({color:0x17121f,roughness:.8}),
feu=new THREE.MeshBasicMaterial({color:0xc050ff}),tapis=new THREE.MeshStandardMaterial({color:0x6a0d22,roughness:1});
const P=(geo,m,x,yy,z)=>{const o=mesh(geo,m,x,y+yy,z);o.castShadow=false;return o};
for(const s of[-1,1]){P(box(3,HT+8,L),mur,s*X,HT/2-4,ZM);P(box(X-14,HT+8,3),mur,s*(X+14)/2,HT/2-4,Z1);
 P(box(3,30,3),noir,s*14,15,Z1+1);
 for(let i=0;i<7;i++){const z=Z0+18+i*23;P(cyl(3,3.6,HT,10),pierre,s*(X-9),HT/2,z);P(box(9,3,9),noir,s*(X-9),1.5,z);
  P(box(.6,22,7),tapis,s*(X-1.8),32,z+11);P(box(.4,26,4),feu,s*(X-1.7),30,z+1.5).scale.set(1,1,.12)}
 for(let i=0;i<5;i++){const z=Z0+35+i*32;P(cyl(2.4,1.2,3,8),noir,s*32,1.5,z);P(new THREE.ConeGeometry(1.8,5,8),feu,s*32,5.5,z)}}
P(box(X*2,HT+8,3),mur,0,HT/2-4,Z0);P(box(28,HT-30,3),mur,0,(HT+30)/2,Z1);
P(box(X*2+3,3,L+3),noir,0,HT,ZM);for(let i=0;i<8;i++){const a=P(new THREE.TorusGeometry(X-6,1.1,8,40,Math.PI),pierre,0,HT-20,Z0+8+i*22);a.scale.y=.27}
P(box(12,.2,L-10),tapis,0,.15,ZM);
for(const z of[-690,-630,-575]){const l=new THREE.PointLight(0x9a50ff,1.6,120,1.5);l.position.set(0,y+24,z);scene.add(l)}
/* murs solides, porte au sud, caméra gardée à l'intérieur */
const dedans=p=>Math.abs(p.x)<X&&p.z>Z0&&p.z<Z1&&p.y<y+HT,av=hero.position.clone();
(function tick(){requestAnimationFrame(tick);const p=hero.position;
 if(flying&&presBoss())toggleDragon();
 if(playing&&p.distanceTo(av)<8&&p.y<y+HT){const porte=Math.abs(p.x)<11&&p.y<y+27;
  if(dedans(av)){p.x=clamp(p.x,-X+3,X-3);p.z=Math.max(p.z,Z0+3);if(!porte)p.z=Math.min(p.z,Z1-3)}
  else if(dedans(p)&&!porte){p.x=av.x;p.z=av.z}}
 av.copy(p)})();
const rendu=composer.render.bind(composer);composer.render=(...a)=>{if(playing&&!window.cine&&dedans(hero.position)){cam.position.x=clamp(cam.position.x,-X+4,X-4);cam.position.z=clamp(cam.position.z,Z0+4,Z1-4);cam.position.y=Math.min(cam.position.y,y+HT-4)}rendu(...a)}})();
