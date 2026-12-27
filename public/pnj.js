/* Habitants : uniquement des modèles 3D (voir vroid.js), ici on ne fait qu'enregistrer leur emplacement */
'use strict';
(()=>{let n=0;window.creerHabitant=g=>{g.traverse(o=>{if(o.isMesh)o.visible=false});const r=new THREE.Group();g.add(r);(window.habitants||(window.habitants=[])).push({g,i:n++,r});};})();
