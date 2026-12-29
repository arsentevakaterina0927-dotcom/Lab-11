import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { THREE };
export function setup({ pos = [3, 2, 5], near = 0.1, far = 100, log = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: log });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14213d);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, near, far);
  camera.position.set(...pos);
  const controls = new OrbitControls(camera, renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(3, 5, 4); scene.add(sun);
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  const clock = new THREE.Clock();
  const run = update => renderer.setAnimationLoop(() => {
    const dt = clock.getDelta();
    if (update) update(dt, clock.elapsedTime);
    controls.update(); renderer.render(scene, camera);
  });
  return { renderer, scene, camera, controls, run };
}
// загрузка модели: подгоняет размер и ставит в центр
export async function load(name, size = 2) {
  const gltf = await new GLTFLoader().loadAsync(`models/${name}.glb`);
  const m = gltf.scene; m.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(m), s = box.getSize(new THREE.Vector3());
  const k = size / Math.max(s.x, s.y, s.z), c = box.getCenter(new THREE.Vector3());
  const group = new THREE.Group(); group.add(m);
  m.position.sub(c); group.scale.setScalar(k);
  const wrap = new THREE.Group(); wrap.add(group);
  return { object: wrap, model: m, animations: gltf.animations };
}
