import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

export default class Smurf {
  constructor({
    characterPath = "smurfs/smurf/smurf.fbx",

    walkPath = "smurfs/smurf/Walk.fbx",
    idlePath = "smurfs/smurf/Idle.fbx",
    talkPath = "smurfs/smurf/Talk.fbx",

    eyesPath = "textures/Eyes.png",
    baseLeftPath = "textures/basecolor-left.png",

    scale = 0.6,
    rotationY = Math.PI,
    positionY = 0
  } = {}) {
    this.loaderFBX = new FBXLoader();

    const BASE = import.meta.env.BASE_URL || "./";

    this.characterPath = BASE + characterPath;

    this.walkPath = BASE + walkPath;
    this.idlePath = BASE + idlePath;
    this.talkPath = BASE + talkPath;

    this.eyesPath = BASE + eyesPath;
    this.baseLeftPath = BASE + baseLeftPath;

    this.scale = scale;
    this.rotationY = rotationY;
    this.positionY = positionY;

    this.object = null;
    this.mixer = null;

    this.actions = {};
    this.currentAction = null;

    const loaderTex = new THREE.TextureLoader();

    this.eyesTex = loaderTex.load(this.eyesPath);
    this.eyesTex.colorSpace = THREE.SRGBColorSpace;

    this.baseTex = loaderTex.load(this.baseLeftPath);
    this.baseTex.colorSpace = THREE.SRGBColorSpace;

    this.baseTex.wrapS = THREE.RepeatWrapping;
    this.baseTex.wrapT = THREE.RepeatWrapping;
    this.baseTex.repeat.set(1, 1);
    this.baseTex.offset.set(0, 0);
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

        this.mixer = new THREE.AnimationMixer(character);

        // cargar todas las animaciones
        this.loadAnimation(this.walkPath, "walk", () => {
          this.loadAnimation(this.idlePath, "idle", () => {
            this.loadAnimation(this.talkPath, "talk", () => {
              // cuando termine de cargar todo, empieza en walk
              this.play("walk");

              if (onLoaded) onLoaded(this);
            });
          });
        });
      },
      undefined,
      (error) => console.error("Error loading FBX character:", error)
    );
  }

  loadAnimation(path, name, onDone) {
    this.loaderFBX.load(
      path,
      (animFbx) => {
        if (!animFbx.animations || animFbx.animations.length === 0) {
          console.error(`${name} FBX has no animations`);
          return;
        }

        const clip = animFbx.animations[0];
        this.actions[name] = this.mixer.clipAction(clip);

        this.actions[name].setLoop(THREE.LoopRepeat);

        if (onDone) onDone();
      },
      undefined,
      (error) => console.error(`Error loading ${name} animation:`, error)
    );
  }

  play(name) {
    if (!this.actions[name]) return;

    const newAction = this.actions[name];

    if (this.currentAction === newAction) return;

    if (this.currentAction) {
      this.currentAction.fadeOut(0.3);
    }

    newAction.reset().fadeIn(0.3).play();
    this.currentAction = newAction;
  }

  update(delta) {
    if (this.mixer) this.mixer.update(delta);
  }
}