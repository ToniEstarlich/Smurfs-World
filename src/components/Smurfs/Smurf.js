import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

export default class Smurf {
  constructor({
    characterPath = "smurfs/smurf/smurf.fbx",
    animPath = "smurfs/smurf/Walk.fbx",
    eyesPath = "textures/Eyes.png",
    baseLeftPath = "textures/basecolor-left.png",
    scale = 0.6,
    rotationY = Math.PI,
    positionY = 0
  } = {}) {
    this.loaderFBX = new FBXLoader();

    const BASE = import.meta.env.BASE_URL || "./"; // Esto hace que funcione offline y online

    this.characterPath = BASE + characterPath;
    this.animPath = BASE + animPath;
    this.eyesPath = BASE + eyesPath;
    this.baseLeftPath = BASE + baseLeftPath;

    this.scale = scale;
    this.rotationY = rotationY;
    this.positionY = positionY;

    this.object = null;
    this.mixer = null;
    this.action = null;

    const loaderTex = new THREE.TextureLoader();

    this.eyesTex = loaderTex.load(this.eyesPath);
    this.eyesTex.colorSpace = THREE.SRGBColorSpace;

    this.baseTex = loaderTex.load(this.baseLeftPath);
    this.baseTex.colorSpace = THREE.SRGBColorSpace;

    this.baseTex.wrapS = THREE.RepeatWrapping;
    this.baseTex.wrapT = THREE.RepeatWrapping;
    this.baseTex.repeat.set(1, 1);
    this.baseTex.offset.set(0, 0); // offset a 0 para simplificar
  }

  load(scene, onLoaded) {
    this.loaderFBX.load(
      this.characterPath,
      (character) => {
        character.scale.set(this.scale, this.scale, this.scale);
        character.rotation.y = this.rotationY;

        const box = new THREE.Box3().setFromObject(character);
        const center = box.getCenter(new THREE.Vector3());

        character.position.x -= center.x;
        character.position.z -= center.z;
        character.position.y -= box.min.y;
        character.position.y += this.positionY;

        character.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            const tex = child.name.toLowerCase().includes("eye")
              ? this.eyesTex
              : this.baseTex;

            child.material = new THREE.MeshStandardMaterial({
              map: tex,
              side: THREE.DoubleSide
            });
          }
        });

        scene.add(character);
        this.object = character;

        // Cargar animación
        this.loaderFBX.load(
          this.animPath,
          (animFbx) => {
            if (!animFbx.animations || animFbx.animations.length === 0) {
              console.error("Animation FBX contains no animations.");
              return;
            }

            const clip = animFbx.animations[0];
            this.mixer = new THREE.AnimationMixer(character);
            this.action = this.mixer.clipAction(clip);

            this.action.setLoop(THREE.LoopRepeat);
            this.action.play();

            if (onLoaded) onLoaded(this);
          },
          undefined,
          (error) => console.error("Error loading FBX animation:", error)
        );
      },
      undefined,
      (error) => console.error("Error loading FBX character:", error)
    );
  }

  update(delta) {
    if (this.mixer) this.mixer.update(delta);
  }
}