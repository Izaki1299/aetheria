/* Squelette automatique pour les modèles 3D : bassin, buste, tête, jambes (cuisse + tibia) et bras (bras + avant-bras).
   Chaque sommet reçoit ses poids d'après sa position, pour une vraie marche, la course et la position assise. */
'use strict';
/* cycles de marche et de course enregistrés sur un humain (capture de mouvement Mixamo, modèle Xbot des exemples three.js) */
const MOCAP={"walk":{"f":1.69,"thL":[-0.401,-0.462,-0.505,-0.534,-0.551,-0.564,-0.579,-0.599,-0.63,-0.647,-0.637,-0.586,-0.55,-0.515,-0.481,-0.445,-0.404,-0.358,-0.306,-0.255,-0.208,-0.164,-0.119,-0.077,-0.036,0.004,0.041,0.067,0.09,0.114,0.141,0.157,0.158,0.132,0.063,-0.016,-0.099,-0.175,-0.257,-0.334],"geL":[1.198,1.114,1.006,0.875,0.725,0.583,0.468,0.387,0.387,0.408,0.412,0.371,0.38,0.395,0.413,0.438,0.448,0.443,0.426,0.406,0.396,0.388,0.38,0.377,0.379,0.385,0.401,0.442,0.484,0.519,0.534,0.565,0.62,0.72,0.882,1.034,1.156,1.214,1.239,1.234],"piL":[-0.049,-0.088,-0.11,-0.12,-0.119,-0.122,-0.138,-0.17,-0.229,-0.256,-0.234,-0.143,-0.058,0.015,0.053,-0.008,-0.058,-0.1,-0.134,-0.157,-0.183,-0.211,-0.238,-0.263,-0.288,-0.311,-0.334,-0.366,-0.376,-0.347,-0.252,-0.144,-0.034,0.068,0.148,0.186,0.181,0.138,0.078,0.011],"brL":[-0.047,0.0,0.055,0.113,0.172,0.223,0.263,0.294,0.333,0.378,0.412,0.419,0.421,0.42,0.411,0.385,0.345,0.294,0.234,0.166,0.104,0.044,-0.012,-0.065,-0.112,-0.152,-0.181,-0.192,-0.198,-0.203,-0.204,-0.194,-0.172,-0.136,-0.097,-0.061,-0.032,-0.022,-0.023,-0.032],"coL":[-0.619,-0.584,-0.569,-0.567,-0.568,-0.548,-0.51,-0.459,-0.44,-0.445,-0.445,-0.419,-0.422,-0.439,-0.463,-0.481,-0.491,-0.493,-0.486,-0.47,-0.468,-0.473,-0.482,-0.5,-0.523,-0.555,-0.601,-0.677,-0.754,-0.824,-0.879,-0.931,-0.983,-1.039,-1.07,-1.077,-1.056,-0.981,-0.879,-0.758],"thR":[-0.177,-0.134,-0.094,-0.054,-0.014,0.035,0.089,0.146,0.199,0.241,0.271,0.287,0.274,0.235,0.172,0.089,-0.006,-0.107,-0.208,-0.296,-0.372,-0.438,-0.495,-0.547,-0.588,-0.619,-0.633,-0.661,-0.683,-0.687,-0.653,-0.618,-0.581,-0.538,-0.507,-0.472,-0.427,-0.365,-0.3,-0.237],"geR":[0.376,0.371,0.372,0.376,0.381,0.37,0.35,0.327,0.315,0.319,0.337,0.371,0.456,0.584,0.742,0.897,1.018,1.11,1.172,1.171,1.129,1.055,0.949,0.816,0.671,0.523,0.407,0.401,0.437,0.49,0.503,0.512,0.512,0.496,0.534,0.557,0.555,0.511,0.462,0.416],"piR":[-0.21,-0.231,-0.263,-0.303,-0.347,-0.377,-0.391,-0.389,-0.385,-0.358,-0.297,-0.189,-0.089,0.008,0.114,0.25,0.239,0.19,0.136,0.083,0.028,-0.014,-0.031,-0.022,-0.024,-0.042,-0.087,-0.173,-0.265,-0.345,-0.285,-0.202,-0.096,0.043,-0.023,-0.093,-0.139,-0.159,-0.173,-0.189],"brR":[0.185,0.104,0.026,-0.049,-0.118,-0.175,-0.222,-0.262,-0.289,-0.313,-0.343,-0.384,-0.41,-0.418,-0.408,-0.38,-0.339,-0.293,-0.245,-0.202,-0.159,-0.116,-0.074,-0.029,0.022,0.08,0.152,0.235,0.313,0.377,0.414,0.436,0.447,0.45,0.434,0.41,0.376,0.323,0.274,0.227],"coR":[-0.567,-0.576,-0.581,-0.581,-0.576,-0.57,-0.566,-0.567,-0.591,-0.618,-0.63,-0.609,-0.605,-0.621,-0.651,-0.687,-0.723,-0.751,-0.766,-0.762,-0.753,-0.739,-0.716,-0.686,-0.656,-0.63,-0.617,-0.627,-0.634,-0.627,-0.603,-0.578,-0.556,-0.545,-0.53,-0.52,-0.513,-0.498,-0.503,-0.526],"bu":[-0.055,-0.051,-0.045,-0.039,-0.033,-0.028,-0.025,-0.025,-0.028,-0.03,-0.033,-0.038,-0.048,-0.054,-0.058,-0.056,-0.051,-0.045,-0.04,-0.035,-0.031,-0.027,-0.025,-0.022,-0.021,-0.02,-0.021,-0.022,-0.025,-0.029,-0.036,-0.045,-0.054,-0.062,-0.065,-0.065,-0.063,-0.06,-0.057,-0.055],"to":[0.041,0.056,0.072,0.089,0.103,0.118,0.13,0.14,0.144,0.145,0.143,0.137,0.127,0.116,0.105,0.093,0.082,0.069,0.053,0.029,0.004,-0.023,-0.051,-0.078,-0.104,-0.128,-0.15,-0.166,-0.176,-0.177,-0.171,-0.161,-0.148,-0.132,-0.114,-0.094,-0.073,-0.047,-0.016,0.014],"ha":[0.132,0.112,0.086,0.054,0.018,-0.016,-0.047,-0.075,-0.098,-0.114,-0.123,-0.123,-0.121,-0.119,-0.115,-0.105,-0.099,-0.096,-0.098,-0.102,-0.098,-0.086,-0.067,-0.042,-0.018,0.006,0.03,0.056,0.079,0.097,0.103,0.107,0.108,0.109,0.105,0.102,0.101,0.107,0.119,0.129],"y":[0.02,0.023,0.023,0.02,0.016,0.011,0.005,-0.002,-0.012,-0.02,-0.025,-0.024,-0.021,-0.018,-0.014,-0.008,-0.003,0.003,0.009,0.016,0.02,0.022,0.023,0.023,0.021,0.017,0.01,-0.002,-0.014,-0.022,-0.024,-0.023,-0.021,-0.019,-0.016,-0.012,-0.007,0.001,0.009,0.016]},"run":{"f":2.77,"thL":[-0.889,-0.961,-1.028,-1.046,-1.057,-1.041,-1.018,-0.979,-0.924,-0.845,-0.752,-0.643,-0.573,-0.533,-0.557,-0.612,-0.614,-0.6,-0.538,-0.469,-0.365,-0.259,-0.156,-0.06,-0.013,0.024,0.028,0.032,0.035,0.034,0.028,0.008,-0.024,-0.066,-0.114,-0.192,-0.282,-0.419,-0.568,-0.728],"geL":[2.363,2.279,2.188,2.038,1.882,1.703,1.516,1.31,1.092,0.853,0.618,0.388,0.29,0.291,0.449,0.686,0.833,0.952,0.989,1.012,0.962,0.908,0.831,0.76,0.729,0.724,0.805,0.899,1.019,1.15,1.297,1.455,1.626,1.786,1.938,2.072,2.197,2.288,2.37,2.371],"piL":[0.161,0.123,0.086,0.044,0.003,-0.036,-0.074,-0.109,-0.131,-0.132,-0.112,-0.069,-0.005,0.074,0.015,-0.113,-0.247,-0.381,-0.481,-0.575,-0.625,-0.665,-0.544,-0.406,-0.171,0.019,0.083,0.12,0.109,0.1,0.091,0.089,0.088,0.077,0.064,0.064,0.068,0.11,0.154,0.157],"brL":[0.674,0.694,0.72,0.774,0.833,0.901,0.96,0.997,1.011,0.991,0.962,0.921,0.867,0.801,0.71,0.605,0.481,0.349,0.208,0.067,-0.047,-0.153,-0.215,-0.269,-0.284,-0.299,-0.308,-0.325,-0.353,-0.38,-0.406,-0.404,-0.377,-0.296,-0.18,-0.025,0.147,0.306,0.461,0.57],"coL":[-1.427,-1.421,-1.421,-1.465,-1.519,-1.612,-1.701,-1.783,-1.843,-1.869,-1.887,-1.895,-1.889,-1.872,-1.823,-1.757,-1.671,-1.58,-1.488,-1.397,-1.341,-1.291,-1.265,-1.248,-1.267,-1.291,-1.337,-1.381,-1.424,-1.462,-1.493,-1.529,-1.57,-1.619,-1.675,-1.7,-1.718,-1.647,-1.562,-1.505],"thR":[-0.252,-0.135,-0.018,0.091,0.195,0.263,0.312,0.31,0.299,0.276,0.245,0.205,0.164,0.121,0.074,0.024,-0.043,-0.117,-0.213,-0.313,-0.419,-0.523,-0.599,-0.666,-0.687,-0.698,-0.682,-0.665,-0.643,-0.624,-0.607,-0.598,-0.595,-0.606,-0.624,-0.618,-0.601,-0.542,-0.473,-0.365],"geR":[0.836,0.743,0.647,0.539,0.444,0.402,0.397,0.483,0.591,0.73,0.885,1.058,1.23,1.401,1.551,1.69,1.799,1.898,1.946,1.985,1.956,1.92,1.8,1.671,1.488,1.3,1.101,0.911,0.739,0.592,0.475,0.424,0.431,0.513,0.64,0.756,0.867,0.913,0.943,0.894],"piR":[-0.599,-0.571,-0.534,-0.407,-0.285,-0.175,-0.089,-0.057,-0.026,0.0,0.012,0.012,0.016,0.025,0.025,0.022,0.001,-0.024,-0.058,-0.096,-0.131,-0.167,-0.202,-0.233,-0.252,-0.26,-0.233,-0.217,-0.224,-0.246,-0.289,-0.252,-0.141,-0.079,-0.047,-0.128,-0.252,-0.364,-0.473,-0.538],"brR":[-0.346,-0.52,-0.67,-0.77,-0.854,-0.901,-0.943,-0.972,-0.991,-0.993,-0.977,-0.941,-0.898,-0.851,-0.791,-0.725,-0.638,-0.541,-0.44,-0.331,-0.222,-0.102,0.028,0.16,0.284,0.405,0.523,0.634,0.74,0.815,0.851,0.852,0.824,0.768,0.694,0.566,0.405,0.217,0.017,-0.17],"coR":[-1.019,-0.956,-0.917,-0.881,-0.863,-0.886,-0.92,-0.973,-1.024,-1.064,-1.085,-1.082,-1.025,-0.936,-0.834,-0.734,-0.686,-0.66,-0.688,-0.73,-0.806,-0.898,-1.055,-1.218,-1.368,-1.516,-1.66,-1.795,-1.92,-2.021,-2.096,-2.131,-2.134,-2.087,-2.009,-1.865,-1.681,-1.497,-1.312,-1.195],"bu":[0.236,0.236,0.235,0.234,0.232,0.232,0.232,0.233,0.233,0.233,0.232,0.231,0.228,0.225,0.221,0.218,0.215,0.213,0.211,0.209,0.209,0.209,0.213,0.217,0.225,0.231,0.239,0.246,0.251,0.254,0.255,0.255,0.254,0.253,0.251,0.251,0.25,0.249,0.247,0.242],"to":[-0.149,-0.086,-0.022,0.05,0.121,0.19,0.253,0.302,0.341,0.363,0.372,0.366,0.352,0.331,0.311,0.291,0.268,0.243,0.206,0.167,0.116,0.064,0.002,-0.061,-0.13,-0.198,-0.258,-0.31,-0.346,-0.367,-0.368,-0.357,-0.333,-0.309,-0.286,-0.267,-0.251,-0.228,-0.205,-0.177],"ha":[-0.053,-0.072,-0.091,-0.109,-0.125,-0.126,-0.123,-0.104,-0.082,-0.054,-0.026,-0.0,0.025,0.049,0.076,0.104,0.128,0.152,0.159,0.165,0.154,0.142,0.125,0.107,0.087,0.066,0.042,0.018,-0.007,-0.027,-0.041,-0.05,-0.054,-0.057,-0.059,-0.064,-0.07,-0.071,-0.071,-0.063],"y":[-0.037,-0.026,-0.016,-0.004,0.008,0.017,0.026,0.034,0.041,0.045,0.045,0.04,0.03,0.016,0.001,-0.016,-0.031,-0.045,-0.051,-0.055,-0.05,-0.045,-0.027,-0.009,0.011,0.03,0.042,0.051,0.051,0.046,0.037,0.026,0.014,0.001,-0.013,-0.025,-0.037,-0.042,-0.046,-0.042]}};
const RIG=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),ss=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
/* mesures de chaque modèle, pour une hauteur de 1 (pieds à 0, face vers +z, x>0 = sa gauche) */
const PROFILS={
  perso:{fichier:'perso',taille:2.62,hanche:.5,genou:.305,jx:.043,poitrine:.62,cou:.8,
    epaule:[.082,.755],coude:[.112,.63],main:[.128,.45],jupeX:.082,mains:true,ampBras:.3,bras:(x,y,z,os)=>/Arm_[LR]/.test(os),
    cheveux:(x,y,z,os)=>/Hair|Head|Neck/.test(os)||(z<-.075&&y>.42)},
  meiko:{fichier:'meiko',taille:2.55,hanche:.5,genou:.3,jx:.037,poitrine:.63,cou:.815,
    epaule:[.088,.79],coude:[.122,.665],main:[.215,.525],jupeX:.066,
    coRepos:.42,bras:(x,y,z)=>{const a=Math.abs(x);if(z<-.065)return false;return(a>.105&&y>.55&&y<.755)||(a>.15&&y>.475&&y<=.56&&z>-.03)||(a>.078&&y>=.665&&y<.8&&z>-.045)},
    cheveux:(x,y,z)=>(z<-.04&&y>.5)||(y>.82)}};
/* lit le modèle chargé et met toute sa géométrie en un seul bloc normalisé, par matériau */
function cuire(racine){
  racine.updateMatrixWorld(true);const groupes=new Map(),boite=new THREE.Box3(),v=V(0,0,0);
  racine.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry,pos=g.attributes.position,uv=g.attributes.uv,n=pos.count,P=new Float32Array(n*3),os=[];
    if(o.isSkinnedMesh)o.skeleton.update();
    for(let i=0;i<n;i++){
      if(o.isSkinnedMesh){v.fromBufferAttribute(pos,i);o.boneTransform(i,v);const si=g.attributes.skinIndex,sw=g.attributes.skinWeight;const W_=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],J=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)];let m=0,mw=-1;for(let k=0;k<4;k++)if(W_[k]>mw){mw=W_[k];m=J[k]}os.push(o.skeleton.bones[m]?o.skeleton.bones[m].name:'')}
      else{v.fromBufferAttribute(pos,i);os.push('')}
      v.applyMatrix4(o.matrixWorld);boite.expandByPoint(v);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z}
    const mat_=Array.isArray(o.material)?o.material[0]:o.material,cle=mat_.uuid;
    let G=groupes.get(cle);if(!G)groupes.set(cle,G={mat:mat_,P:[],U:[],I:[],os:[],n:0});
    const idx=g.index?g.index.array:null,m=idx?idx.length:n,neg=o.matrixWorld.determinant()<0;
    for(let i=0;i<m;i+=3){const a=(idx?idx[i]:i)+G.n,b=(idx?idx[i+1]:i+1)+G.n,c=(idx?idx[i+2]:i+2)+G.n;neg?G.I.push(a,c,b):G.I.push(a,b,c)}
    for(let i=0;i<n;i++){G.P.push(P[i*3],P[i*3+1],P[i*3+2]);G.U.push(uv?uv.getX(i):0,uv?uv.getY(i):0);G.os.push(os[i])}G.n+=n});
  const h=boite.max.y-boite.min.y,cx=(boite.max.x+boite.min.x)/2,cz=(boite.max.z+boite.min.z)/2;
  for(const G of groupes.values())for(let i=0;i<G.P.length;i+=3){G.P[i]=(G.P[i]-cx)/h;G.P[i+1]=(G.P[i+1]-boite.min.y)/h;G.P[i+2]=(G.P[i+2]-cz)/h}
  return[...groupes.values()]}
/* repère les deux jambes (morceaux de maillage séparés) et redresse la pose : les modèles sont sculptés un pied devant l'autre */
function jambes(p,groupes){const YC=.36,PAS=.02,comps=[];
  for(const G of groupes){const n=G.n,canon=new Int32Array(n),cles=new Map();let m=0;G.cote=new Uint8Array(n);
    for(let i=0;i<n;i++){const k=Math.round(G.P[i*3]*1500)+','+Math.round(G.P[i*3+1]*1500)+','+Math.round(G.P[i*3+2]*1500);let c=cles.get(k);if(c===undefined){c=m++;cles.set(k,c)}canon[i]=c}
    const par=new Int32Array(m).map((v,i)=>i),f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
    for(let i=0;i<G.I.length;i+=3){let prem=-1;for(let e=0;e<3;e++){const u=G.I[i+e];if(G.P[u*3+1]>=YC)continue;if(prem<0)prem=canon[u];else par[f(canon[u])]=f(prem)}}
    const par_=new Map();
    for(let i=0;i<n;i++){const x=G.P[i*3],y=G.P[i*3+1],z=G.P[i*3+2];if(y>=YC)continue;const r=f(canon[i]);let c=par_.get(r);
      if(!c)par_.set(r,c={G,idx:[],x0:x,x1:x,y0:y,sx:0,sz:0});c.idx.push(i);c.x0=Math.min(c.x0,x);c.x1=Math.max(c.x1,x);c.y0=Math.min(c.y0,y);c.sx+=x;c.sz+=z}
    for(const c of par_.values()){c.cx=c.sx/c.idx.length;c.cz=c.sz/c.idx.length;if(c.x1-c.x0<.12&&Math.abs(c.cx)<p.jupeX&&c.cz>-.035&&c.y0<.2)comps.push(c)}}
  comps.sort((a,b)=>b.idx.length-a.idx.length);
  const A=comps[0],B=comps.find(c=>Math.abs(c.cx-A.cx)>.02),mid=(A.cx+B.cx)/2,axes={1:[],2:[]};
  for(const c of comps){const s=c.cx>mid?1:2;for(const i of c.idx){c.G.cote[i]=s;const x=c.G.P[i*3],y=c.G.P[i*3+1],z=c.G.P[i*3+2],j=Math.floor(y/PAS);let t=axes[s][j];if(!t)axes[s][j]=t=[x,x,z,z];t[0]=Math.min(t[0],x);t[1]=Math.max(t[1],x);t[2]=Math.min(t[2],z);t[3]=Math.max(t[3],z)}}
  const cheville=6,dernier=Math.floor(YC/PAS)-1;
  const axe=(s,y)=>{const u=Math.max(cheville,Math.min(dernier,y/PAS-.5)),j=Math.floor(u),k=u-j,c=i=>{let t=axes[s][i];for(let d=1;!t;d++)t=axes[s][i-d]||axes[s][i+d];return[(t[0]+t[1])/2,(t[2]+t[3])/2]},a=c(j),b=c(Math.min(dernier,j+1));return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};
  const z0=(axe(1,.13)[1]+axe(2,.13)[1])/2;
  for(const G of groupes){const depl=[];
    /* la peau des cuisses prolonge les jambes d'un seul tenant : on la suit le long du maillage */
    const peau=new Uint8Array(G.n),cles=new Map(),canon=new Int32Array(G.n);let m=0;
    for(let i=0;i<G.n;i++){const k=Math.round(G.P[i*3]*1500)+','+Math.round(G.P[i*3+1]*1500)+','+Math.round(G.P[i*3+2]*1500);let c=cles.get(k);if(c===undefined){c=m++;cles.set(k,c)}canon[i]=c}
    const par=new Int32Array(m).map((v,i)=>i),f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
    for(let i=0;i<G.I.length;i+=3){let prem=-1;for(let e=0;e<3;e++){const u=G.I[i+e];if(G.P[u*3+1]>=p.hanche)continue;if(prem<0)prem=canon[u];else par[f(canon[u])]=f(prem)}}
    const jambe=new Set();for(let i=0;i<G.n;i++)if(G.cote[i])jambe.add(f(canon[i]));
    for(let i=0;i<G.n;i++)if(G.P[i*3+1]<p.hanche&&jambe.has(f(canon[i])))peau[i]=1;
    for(let i=0;i<G.n;i++){const x=G.P[i*3],y=G.P[i*3+1],z=G.P[i*3+2];let s=G.cote[i];if(y>=p.hanche)continue;
      if(!s&&y>=YC&&!p.bras(x,y,z,G.os[i])){const a=axe(1,y),b=axe(2,y),d1=Math.hypot(x-a[0],z-a[1]),d2=Math.hypot(x-b[0],z-b[1]);if(Math.min(d1,d2)<(peau[i]?.1:.058))s=G.cote[i]=d1<d2?1:2}
      if(s){const a=axe(s,y),w=1-ss(p.hanche-.13,p.hanche,y);depl.push(i,((s===1?p.jx:-p.jx)-a[0])*w,(z0-a[1])*w)}}
    for(let k=0;k<depl.length;k+=3){const i=depl[k];G.P[i*3]+=depl[k+1];G.P[i*3+2]+=depl[k+2]}}
  return z0}
const HIPS=0,CHEST=1,HEAD=2,THL=3,SHL=4,THR=5,SHR=6,ARL=7,FOL=8,ARR=9,FOR=10,FTL=11,FTR=12,CHEVILLE=.07;
function poids(p,x,y,z,os,cote){
  const w=[],add=(b,k)=>{if(k>.002)w.push([b,k])},ax=Math.abs(x),G=x>0;
  if(p.bras(x,y,z,os)&&y<p.epaule[1]+.05&&y>.33){
    const epaule=ss(p.epaule[1]-.035,p.epaule[1]+.02,y),avant=1-ss(p.coude[1]-.028,p.coude[1]+.028,y);
    add(CHEST,epaule);add(G?ARL:ARR,(1-epaule)*(1-avant));add(G?FOL:FOR,(1-epaule)*avant)}
  else if(p.cheveux(x,y,z,os)){
    const tete=ss(p.cou-.16,p.cou+.03,y),bas=1-ss(p.hanche+.02,p.poitrine+.04,y);
    add(HEAD,tete);add(CHEST,(1-tete)*(1-bas));add(HIPS,(1-tete)*bas)}
  else if(y<p.hanche+.035&&cote){
    const haut=ss(p.hanche-.06,p.hanche+.035,y),gauche=y<p.hanche-.07?(cote===1?1:0):ss(-.015,.015,x),tibia=1-ss(p.genou-.022,p.genou+.022,y),f=1-haut;
    if(y<.11){const t=ss(CHEVILLE-.018,CHEVILLE+.018,y),g_=cote===1;return[[g_?SHL:SHR,t],[g_?FTL:FTR,1-t]].filter(q=>q[1]>.002)}
    add(HIPS,haut);add(THL,f*(1-tibia)*gauche);add(THR,f*(1-tibia)*(1-gauche));add(SHL,f*tibia*gauche);add(SHR,f*tibia*(1-gauche))}
  else if(y<p.hanche+.035){
    /* pans de robe et ceinture : au bassin, avec un léger suivi des cuisses */
    const gauche=ss(-.025,.025,x),suit=.2*(1-ss(p.genou,p.hanche,y)*.5)*(1-ss(.1,.17,ax));add(HIPS,1-suit);add(THL,suit*gauche);add(THR,suit*(1-gauche))}
  else{const buste=ss(p.poitrine-.07,p.poitrine+.02,y),tete=ss(p.cou-.015,p.cou+.035,y);add(HIPS,(1-buste)*(1-tete));add(CHEST,buste*(1-tete));add(HEAD,tete)}
  return w}
/* poids lissés le long du maillage : évite les triangles étirés entre bras, robe et jambes */
function lisser(p,G,tours){const N=13,n=G.n,canon=new Int32Array(n),cles=new Map();let m=0;
  for(let i=0;i<n;i++){const k=Math.round(G.P[i*3]*1500)+','+Math.round(G.P[i*3+1]*1500)+','+Math.round(G.P[i*3+2]*1500);let c=cles.get(k);if(c===undefined){c=m++;cles.set(k,c)}canon[i]=c}
  let W=new Float32Array(m*N),T=new Float32Array(m*N),vu=new Uint8Array(m);const somme=new Float32Array(m);
  for(let i=0;i<n;i++){const c=canon[i];if(vu[c])continue;vu[c]=1;for(const[b,k]of poids(p,G.P[i*3],G.P[i*3+1],G.P[i*3+2],G.os[i],G.cote[i]))W[c*N+b]+=k}
  for(let t=0;t<tours;t++){T.set(W);somme.fill(1);
    for(let i=0;i<G.I.length;i+=3)for(let e=0;e<3;e++){const u=G.I[i+e],v=G.I[i+(e+1)%3],a=canon[u],b=canon[v];for(let k=0;k<N;k++){T[a*N+k]+=W[b*N+k];T[b*N+k]+=W[a*N+k]}somme[a]++;somme[b]++}
    for(let c=0;c<m;c++)for(let k=0;k<N;k++)W[c*N+k]=T[c*N+k]/somme[c]}
  const si=new Uint16Array(n*4),sw=new Float32Array(n*4),q=[];
  for(let i=0;i<n;i++){const c=canon[i]*N;q.length=0;for(let k=0;k<N;k++)if(W[c+k]>.01)q.push([k,W[c+k]]);q.sort((a,b)=>b[1]-a[1]);if(q.length>4)q.length=4;const s=q.reduce((t,v)=>t+v[1],0)||1;
    for(let j=0;j<q.length;j++){si[i*4+j]=q[j][0];sw[i*4+j]=q[j][1]/s}}
  return[si,sw]}
/* les mains du modèle « perso » sont des morceaux séparés, marqués « bas du corps » : on les rend aux avant-bras,
   et on retire un petit éclat qui flottait derrière les jambes */
function mains(p,groupes){if(!p.mains)return;
  for(const G of groupes){const n=G.n,canon=new Int32Array(n),cles=new Map();let m=0;
    for(let i=0;i<n;i++){const k=Math.round(G.P[i*3]*1500)+','+Math.round(G.P[i*3+1]*1500)+','+Math.round(G.P[i*3+2]*1500);let c=cles.get(k);if(c===undefined){c=m++;cles.set(k,c)}canon[i]=c}
    const par=new Int32Array(m).map((v,i)=>i),f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
    for(let i=0;i<G.I.length;i+=3){const a=f(canon[G.I[i]]);par[f(canon[G.I[i+1]])]=a;par[f(canon[G.I[i+2]])]=a}
    const B=new Map();for(let i=0;i<n;i++){const r=f(canon[i]);let b=B.get(r);if(!b)B.set(r,b=[9,9,9,-9,-9,-9]);for(let k=0;k<3;k++){const v=G.P[i*3+k];b[k]=Math.min(b[k],v);b[k+3]=Math.max(b[k+3],v)}}
    const cote=b=>b[0]>0?b[0]:b[3]<0?-b[3]:0,main=b=>cote(b)>.084&&b[1]>.385&&b[4]<.56,eclat=b=>b[0]>.08&&b[1]>.23&&b[4]<.31&&b[2]<-.09;
    /* la manche : tout ce qui entoure la ligne épaule, coude, poignet */
    const LIGNE=[[.09,.73,.02],[.098,.63,.025],[.118,.53,.04]],seg=(P,a,c)=>{const d=[0,1,2].map(k=>c[k]-a[k]),t=Math.max(0,Math.min(1,d.reduce((s,v,k)=>s+v*(P[k]-a[k]),0)/d.reduce((s,v)=>s+v*v,0)));return Math.hypot(...[0,1,2].map(k=>P[k]-a[k]-d[k]*t))};
    const manche=(x,y,z,droite)=>{const q=[x,y,droite&&y<.66?z+.055*Math.min(1,(.66-y)/.1):z];return x>.072&&y<.745&&y>.5&&Math.min(seg(q,LIGNE[0],LIGNE[1]),seg(q,LIGNE[1],LIGNE[2]))<(y<.6?(droite?.062:.046):.04)};
    for(let i=0;i<n;i++){const b=B.get(f(canon[i])),x=Math.abs(G.P[i*3]),y=G.P[i*3+1],z=G.P[i*3+2];
      if(main(b)||(manche(x,y,z,G.P[i*3]<0)&&!/Hair|Head|Neck/.test(G.os[i])))G.os[i]=G.P[i*3]>0?'Arm_L':'Arm_R'}
    const I=[];for(let i=0;i<G.I.length;i+=3)if(!eclat(B.get(f(canon[G.I[i]]))))I.push(G.I[i],G.I[i+1],G.I[i+2]);G.I=I}}
function geometries(racine,nom){const p=PROFILS[nom];
  const groupes=cuire(racine);mains(p,groupes);jambes(p,groupes);
  return groupes.map(G=>{const g=new THREE.BufferGeometry(),[si,sw]=lisser(p,G,5);
    g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.U,2));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
    g.setIndex(G.I);g.computeVertexNormals();return{g,mat:G.mat}})}
/* crée un personnage animable à partir des géométries préparées */
function instance(parts,nom,materiau){const p=PROFILS[nom],os=Array.from({length:13},()=>new THREE.Bone()),abs=[];
  const place=(b,parent,x,y,z)=>{abs[b]=V(x,y,z);os[b].position.set(x,y,z);if(parent!==undefined){os[b].position.sub(abs[parent]);os[parent].add(os[b])}};
  place(HIPS,undefined,0,p.hanche,0);place(CHEST,HIPS,0,p.poitrine,0);place(HEAD,CHEST,0,p.cou+.02,0);
  place(THL,HIPS,p.jx,p.hanche,0);place(SHL,THL,p.jx,p.genou,0);place(THR,HIPS,-p.jx,p.hanche,0);place(SHR,THR,-p.jx,p.genou,0);
  place(FTL,SHL,p.jx,CHEVILLE,-.008);place(FTR,SHR,-p.jx,CHEVILLE,-.008);
  place(ARL,CHEST,p.epaule[0],p.epaule[1],0);place(FOL,ARL,p.coude[0],p.coude[1],0);place(ARR,CHEST,-p.epaule[0],p.epaule[1],0);place(FOR,ARR,-p.coude[0],p.coude[1],0);
  const mainD=new THREE.Object3D();mainD.position.set(-p.main[0],p.main[1],.01).sub(abs[FOR]);os[FOR].add(mainD);
  const g=new THREE.Group(),corps=new THREE.Group();g.add(corps);corps.add(os[HIPS]);const skel=new THREE.Skeleton(os);
  corps.updateMatrixWorld(true);skel.calculateInverses();
  for(const q of parts){const m=new THREE.SkinnedMesh(q.g,materiau(q.mat));m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;corps.add(m);corps.updateMatrixWorld(true);m.bind(skel,m.matrixWorld)}
  g.scale.setScalar(p.taille);
  return{g,corps,profil:p,mainD,bones:{hips:os[HIPS],chest:os[CHEST],head:os[HEAD],thL:os[THL],shL:os[SHL],thR:os[THR],shR:os[SHR],armL:os[ARL],foL:os[FOL],armR:os[ARR],foR:os[FOR],ftL:os[FTL],ftR:os[FTR]},hips0:os[HIPS].position.y}}
/* pose : angles en radians ; positif = vers l'arrière autour de x */
function pose(r,s,k){const A=r.profil.ampBras;
  /* bras du long du corps : balancement léger et coude fixe, pour que manches et mains restent d'un seul tenant */
  if(A){s={...s,brLz:0,brRz:0};const lim=s.cycle?.16:.3,c=v=>Math.max(-lim,Math.min(lim,v*(s.cycle?A:1)));s={...s,brL:c(s.brL),brR:c(s.brR),coL:0,coR:0}}
  const b=r.bones,l=(o,a,v)=>{o.rotation[a]+=(v-o.rotation[a])*k};
  l(b.thL,'x',s.thL);l(b.thR,'x',s.thR);l(b.thL,'z',s.ecL||0);l(b.thR,'z',s.ecR||0);l(b.shL,'x',s.geL);l(b.shR,'x',s.geR);
  l(b.ftL,'x',s.piL||0);l(b.ftR,'x',s.piR||0);
  l(b.armL,'x',s.brL);l(b.armL,'z',s.brLz||0);l(b.foL,'x',s.coL+(r.profil.coRepos||0));
  if(s.frappe)b.armR.rotation.x=s.brR;else l(b.armR,'x',s.brR);l(b.armR,'z',s.brRz||0);l(b.foR,'x',s.coR+(r.profil.coRepos||0));
  l(b.chest,'x',s.buste||0);l(b.chest,'y',s.torsion||0);l(b.hips,'y',s.hanches??-(s.torsion||0)*.5);l(b.hips,'z',s.roulis||0);l(b.chest,'z',-(s.roulis||0)*.85);b.hips.position.x+=((s.lat||0)-b.hips.position.x)*k;
  l(b.head,'x',s.teteX||0);l(b.head,'y',s.teteY||0);
  b.hips.position.y=r.hips0+(s.saut||0);
  if(b.chest.userData.z0===undefined)b.chest.userData.z0=b.chest.position.z;
  b.chest.position.z+=(b.chest.userData.z0+(s.port?.024:0)-b.chest.position.z)*k}
/* cycle de marche ou de course à partir d'une phase (un tour = deux pas), fondu selon la vitesse */
const lire=(c,u)=>{const n=c.length,x=u*n,i=Math.floor(x),f=x-i;return c[i%n]*(1-f)+c[(i+1)%n]*f};
const course=v=>ss(3.6,7,v);
/* distance parcourue pendant un cycle, pour une hauteur de 1 : évite que les pieds glissent */
const foulee=v=>.47*(MOCAP.walk.f+(MOCAP.run.f-MOCAP.walk.f)*course(v));
function marche(ph,v){const u=((ph/6.28318)%1+1)%1,k=course(v),m=c=>{const a=lire(MOCAP.walk[c],u),b=lire(MOCAP.run[c],u);return a+(b-a)*k};
  const s={port:true,cycle:true,thL:m('thL'),thR:m('thR'),geL:Math.max(0,m('geL')),geR:Math.max(0,m('geR')),piL:m('piL'),piR:m('piR'),brL:m('brL'),brR:m('brR'),coL:m('coL'),coR:m('coR'),
    buste:m('bu'),torsion:m('to'),hanches:m('ha'),teteX:-m('bu')*.6,teteY:-m('to')*.5,brLz:0,brRz:0};
  /* marche : le bassin suit la jambe d'appui (pied au sol) ; course : rebond enregistré */
  const h=.5-CHEVILLE,jambe=(t,g)=>h*.5*(Math.cos(t)+Math.cos(t+g)),au_sol=Math.max(jambe(s.thL,s.geL),jambe(s.thR,s.geR))-h;
  s.saut=au_sol*(1-k)+m('y')*.47*k;
  /* démarche féminine : le bassin ondule vers la jambe d'appui, les pas se posent presque sur une ligne, le buste reste droit */
  const appui=Math.max(-1,Math.min(1,(s.geR-s.geL)/.95)),f=1-.55*k;
  s.roulis=.095*appui*f;s.lat=.016*appui*f;s.ecL=-.045*f-s.roulis;s.ecR=.045*f-s.roulis;
  s.hanches*=1+1.1*f;s.torsion*=1.25;s.brLz=.05*f;s.brRz=-.05*f;s.buste-=.03*f+.13;s.teteX+=.1;return s}
function repos(t,ph=0){const r=Math.sin(t*1.7+ph);return{port:true,thL:0,thR:0,geL:0,geR:0,brL:.02*r,brR:-.02*r,coL:-.1,coR:-.1,buste:.012*r-.15,teteY:Math.sin(t*.37+ph)*.09,teteX:Math.sin(t*.53+ph)*.03+.115,saut:.0025*r}}
const assis=()=>({thL:-1.45,thR:-1.45,ecL:.34,ecR:-.34,geL:1.45,geR:1.45,brL:-.55,brR:-.55,brLz:-.08,brRz:.08,coL:-.75,coR:-.75,buste:.06,teteX:-.05,saut:0});
return{PROFILS,cuire,geometries,instance,pose,marche,foulee,repos,assis}})();
