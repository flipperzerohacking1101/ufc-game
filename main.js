import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);

const camera = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0, 4, 9);
camera.lookAt(0, 1, 0);

const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2));
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5, 10, 5);
scene.add(light);

// Octagon floor
const octagon = new THREE.Mesh(
  new THREE.CylinderGeometry(4, 4, 0.2, 8),
  new THREE.MeshStandardMaterial({ color:0x888899 })
);
octagon.position.y = -0.1;
scene.add(octagon);

// Two placeholder fighters (capsules for now, real model later)
function makeFighter(color, x) {
  const f = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 1, 4, 8),
    new THREE.MeshStandardMaterial({ color })
  );
  f.position.set(x, 0.9, 0);
  scene.add(f);
  return f;
}
const red = makeFighter(0xdd2222, -1.5);
const blue = makeFighter(0x2266dd, 1.5);

function animate() {
  requestAnimationFrame(animate);
  const t = Date.now() * 0.001;
  red.position.y = 0.9 + Math.sin(t * 4) * 0.05; // bounce like idle stance
  blue.position.y = 0.9 + Math.cos(t * 4) * 0.05;
  renderer.render(scene, camera);
}
animate();
