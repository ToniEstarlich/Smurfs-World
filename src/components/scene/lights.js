import * as THREE from "three";

export function createLights(scene) {
  const sun = new THREE.DirectionalLight("#ffffff", 1.1);
  sun.position.set(80, 120, 50);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  const ambient = new THREE.AmbientLight("#ffffff", 0.35);
  scene.add(ambient);

  return { sun, ambient };
}