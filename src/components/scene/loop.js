import * as THREE from "three";
import { updateSmurfs } from "./smurfs.js";

export function startLoop(renderer, scene, camera, controls, smurfs) {
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    updateSmurfs(smurfs, delta);

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}