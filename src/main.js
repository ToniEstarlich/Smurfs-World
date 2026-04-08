import { createScene } from "./components/scene/scene.js";
import { createCamera } from "./components/scene/camera.js";
import { createRenderer } from "./components/scene/renderer.js";
import { createControls } from "./components/scene/controls.js";
import { createSky } from "./components/scene/sky.js";
import { createLights } from "./components/scene/lights.js";
import { createTerrain } from "./components/scene/terrain.js";
import { createSmurfs } from "./components/scene/smurfs.js";
import { startLoop } from "./components/scene/loop.js";

const scene = createScene();
const camera = createCamera();
const renderer = createRenderer();
const controls = createControls(camera, renderer);

createSky(scene);
createLights(scene);
createTerrain(scene);

const smurfs = createSmurfs(scene, 90);

startLoop(renderer, scene, camera, controls, smurfs);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});