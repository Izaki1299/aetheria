/* Chargement des personnages 3D glTF (.glb) créés pour Aetheria.
   Les Groupes existants restent les ancres de déplacement/animation du jeu. */
{
  const loader = new THREE.GLTFLoader();
  window.aetheriaMixers = window.aetheriaMixers || new Set();
  const assets = {
    selene: 'selene', marius: 'marius', bastien: 'bastien', olga: 'olga',
    theo: 'theo', iris: 'iris', gaspard: 'gaspard', noor: 'noor',
    hugo: 'hugo', rosa: 'rosa', meiko: 'meiko', aoi: 'aoi', riku: 'riku'
  };
  const prepare = root => {
    root.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) if (m) { m.needsUpdate = true; }
    });
    return root;
  };
  const attach = (anchor, key) => {
    const file = assets[key];
    if (!file || !anchor) return;
    loader.load(`modeles/personnages/${file}.glb`, gltf => {
      const model = prepare(gltf.scene);
      if (gltf.animations && gltf.animations.length) {
        const mixer = new THREE.AnimationMixer(model);
        const idle = gltf.animations.find(a => a.name === 'Idle_Loop');
        if (idle) mixer.clipAction(idle).play();
        model.userData.animationMixer = mixer;
        window.aetheriaMixers.add(mixer);
      }
      // Hide the previous procedural placeholder, keeping the anchor and its game logic.
      for (const child of [...anchor.children]) child.visible = false;
      model.name = `Aetheria_${file}_GLB`;
      anchor.add(model);
      anchor.userData.glbCharacter = model;
    }, undefined, err => console.error(`Modèle 3D indisponible : ${file}.glb`, err));
  };

  // All ten village residents receive independent GLB character assets.
  const villageKeys = ['marius','selene','bastien','olga','theo','iris','gaspard','noor','hugo','rosa'];
  for (const f of folk) attach(f.g, villageKeys[f.i]);

  // Story cast also receives authored GLB assets while retaining existing scene anchors.
  if (typeof CAST !== 'undefined') {
    const castKeys = ['meiko','aoi','riku','selene','iris'];
    let i = 0;
    for (const [key, c] of Object.entries(CAST)) {
      if (key === 'hero' || !c || !c.g) continue;
      attach(c.g, castKeys[i % castKeys.length]);
      i++;
    }
  }
}
