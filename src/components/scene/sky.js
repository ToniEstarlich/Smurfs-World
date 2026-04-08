import * as THREE from "three";

export function createSky(scene) {
  scene.fog = new THREE.Fog("#b7e7ff", 80, 450);

  const skyGeo = new THREE.SphereGeometry(800, 32, 32);

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      topColor: { value: new THREE.Color("#4aa3ff") },
      bottomColor: { value: new THREE.Color("#dff6ff") },
      offset: { value: 50 },
      exponent: { value: 0.8 }
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vWorldPosition;

      void main() {
        float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
        float mixFactor = pow(max(h, 0.0), exponent);
        gl_FragColor = vec4(mix(bottomColor, topColor, mixFactor), 1.0);
      }
    `
  });

  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  return sky;
}