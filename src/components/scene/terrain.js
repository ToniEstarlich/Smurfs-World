import * as THREE from "three";

export function terrainHeight(x, z) {
  return (
    Math.sin(x * 0.02) * 4 +
    Math.cos(z * 0.025) * 3 +
    Math.sin((x + z) * 0.015) * 2
  );
}

export function createTerrain(scene) {
  const terrainSize = 500;
  const terrainSegments = 200;

  const terrainGeometry = new THREE.PlaneGeometry(
    terrainSize,
    terrainSize,
    terrainSegments,
    terrainSegments
  );

  terrainGeometry.rotateX(-Math.PI / 2);

  const positions = terrainGeometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, terrainHeight(positions.getX(i), positions.getZ(i)));
  }

  terrainGeometry.computeVertexNormals();

  const terrainMaterial = new THREE.MeshStandardMaterial({
    color: "#3CB043",
    roughness: 1
  });

  const terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
  terrain.receiveShadow = true;

  scene.add(terrain);

  return terrain;
}