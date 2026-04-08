import * as THREE from "three";
import Smurf  from "../Smurfs/Smurf.js";
import { terrainHeight } from "./terrain.js";

export function createSmurfs(scene, smurfCount = 90) {
  const smurfs = [];

  for (let i = 0; i < smurfCount; i++) {
    const x = (Math.random() - 0.5) * 350;
    const z = (Math.random() - 0.5) * 350;

    const smurf = new Smurf({
      characterPath: "/smurfs/smurf/smurf.fbx",
      animPath: "/smurfs/smurf/Walk.fbx",
      baseLeftPath: "/textures/basecolor-left.png",
      eyesPath: "/textures/Eyes.png",
      scale: 0.6
    });

    smurf.load(scene, () => {
      const box = new THREE.Box3().setFromObject(smurf.object);
      smurf.heightOffset = box.min.y;

      smurf.object.position.set(
        x,
        terrainHeight(x, z) - smurf.heightOffset,
        z
      );

      smurf.rotationY = Math.random() * Math.PI * 2;
      smurf.object.rotation.y = smurf.rotationY;

      if (smurf.mixer && smurf.action) {
        smurf.action.play();
        smurf.action.setLoop(THREE.LoopRepeat);
      }
    });

    smurf.ai = {
      velocity: new THREE.Vector3(
        Math.cos(Math.random() * Math.PI * 2),
        0,
        Math.sin(Math.random() * Math.PI * 2)
      ),
      speed: 1 + Math.random() * 1.5,
      turnTimer: 1 + Math.random() * 3
    };

    smurfs.push(smurf);
  }

  return smurfs;
}

export function updateSmurfs(smurfs, delta) {
  smurfs.forEach((smurf) => {
    if (!smurf.object || smurf.heightOffset === undefined) return;

    smurf.ai.turnTimer -= delta;
    if (smurf.ai.turnTimer <= 0) {
      const angle = Math.random() * Math.PI * 2;
      smurf.ai.velocity.set(Math.cos(angle), 0, Math.sin(angle));
      smurf.ai.turnTimer = 1 + Math.random() * 4;
    }

    smurf.object.position.x += smurf.ai.velocity.x * smurf.ai.speed * delta;
    smurf.object.position.z += smurf.ai.velocity.z * smurf.ai.speed * delta;

    const limit = 230;
    if (smurf.object.position.x > limit) smurf.object.position.x = -limit;
    if (smurf.object.position.x < -limit) smurf.object.position.x = limit;
    if (smurf.object.position.z > limit) smurf.object.position.z = -limit;
    if (smurf.object.position.z < -limit) smurf.object.position.z = limit;

    smurf.object.position.y =
      terrainHeight(smurf.object.position.x, smurf.object.position.z) -
      smurf.heightOffset;

    smurf.rotationY = Math.atan2(smurf.ai.velocity.x, smurf.ai.velocity.z);
    smurf.object.rotation.y = smurf.rotationY;

    if (smurf.mixer) smurf.mixer.update(delta);
  });
}