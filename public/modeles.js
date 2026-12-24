/* vrais modèles anime : déposer lysea.vrm, elya.vrm, kaela.vrm, ondine.vrm, nyx.vrm, rhea.vrm dans public/modeles/ */
{const T=THREE,sets=[];
const load=(name,src,done)=>new T.GLTFLoader().load(`modeles/${name}.vrm`,gltf=>{const x=gltf.parser.json.extensions||{},v0=x.VRM;
const list=v0?v0.humanoid.humanBones:Object.entries(x.VRMC_vrm?.humanoid.humanBones||{}).map(([bone,b])=>({bone,node:b.node}));
const root=new T.Group(),m=gltf.scene,b={};root.add(m);if(v0)m.rotation.y=Math.PI;
const bx=new T.Box3().setFromObject(m);m.scale.setScalar(2.5/(bx.max.y-bx.min.y));
m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;for(const q of[].concat(o.material))q.toneMapped=false}});
Promise.all(list.map(e=>gltf.parser.getDependency('node',e.node).then(n=>b[e.bone]=n))).then(()=>{scene.add(root);sets.push({root,src,b,s:v0?1:-1});done()})},undefined,()=>{});
const hidden=[],vis=v=>{for(const o of hidden)o.visible=v};
load('lysea',hero,()=>{hero.traverse(o=>{if(o.isMesh&&o.visible){let p=o;while(p&&p!==hand)p=p.parent;if(!p)hidden.push(o)}});vis(false);const av=avatar;avatar=l=>{vis(true);const g=av(l);vis(false);return g}});
for(const k in CAST)if(k!=='hero'){const c=CAST[k];load(k,c.g,()=>c.g.traverse(o=>{if(o.isMesh)o.visible=false}))}
const br=scene.onBeforeRender;scene.onBeforeRender=function(...a){br.apply(this,a);if(a[2]!==cam)return;
for(const{root,src,b,s}of sets){root.position.copy(src.position);root.quaternion.copy(src.quaternion);root.visible=src.visible;
const set=(bone,part,z)=>{const n=b[bone],p=src.getObjectByName(part);if(n&&p){n.rotation.x=-s*p.rotation.x;n.rotation.z=z}};
set('rightUpperLeg','legL',0);set('leftUpperLeg','legR',0);set('rightUpperArm','armL',-s*1.25);set('leftUpperArm','armR',s*1.25);root.updateMatrixWorld(true)}}}
