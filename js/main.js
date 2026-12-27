import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a12);
const camera = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0, 3.5, 10.5);

const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1.8));
const light = new THREE.DirectionalLight(0xffffff, 2.5);
light.position.set(5, 10, 5);
light.castShadow = true;
scene.add(light);

const octagon = new THREE.Mesh(
  new THREE.CylinderGeometry(5.5, 5.5, 0.2, 8),
  new THREE.MeshStandardMaterial({ color:0x9a9aa5 })
);
octagon.position.y = -0.1;
octagon.receiveShadow = true;
scene.add(octagon);

function part(geo, color, x, y, z) {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness:0.7 }));
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function makeFighter(shortsColor, gloveColor, x, flip) {
  const g = new THREE.Group();
  const skin = 0xd9a066;
  g.add(part(new THREE.CapsuleGeometry(0.11,0.55,4,8), skin, -0.16, 0.45, 0));
  g.add(part(new THREE.CapsuleGeometry(0.11,0.55,4,8), skin,  0.16, 0.45, 0));
  g.add(part(new THREE.BoxGeometry(0.48,0.35,0.3), shortsColor, 0, 0.95, 0));
  g.add(part(new THREE.CapsuleGeometry(0.24,0.45,4,10), skin, 0, 1.35, 0));
  g.add(part(new THREE.SphereGeometry(0.19,16,12), skin, 0, 1.85, 0));
  g.add(part(new THREE.SphereGeometry(0.195,16,8), 0x221111, 0, 1.92, -0.02));
  function arm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.3*side, 1.55, 0);
    shoulder.add(part(new THREE.CapsuleGeometry(0.09,0.3,4,8), skin, 0, -0.2, 0));
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.4, 0);
    elbow.add(part(new THREE.CapsuleGeometry(0.08,0.28,4,8), skin, 0, -0.18, 0));
    elbow.add(part(new THREE.SphereGeometry(0.13,12,10), gloveColor, 0, -0.42, 0));
    shoulder.add(elbow);
    shoulder.rotation.z = 0.5*side;
    shoulder.rotation.x = -0.6;
    elbow.rotation.x = -1.8;
    g.add(shoulder);
    return shoulder;
  }
  g.userData.armL = arm(-1);
  g.userData.armR = arm(1);
  g.position.set(x, 0, 0);
  scene.add(g);
  return g;
}

const red = makeFighter(0xdd2222, 0xdd2222, -2.2, false);
const blue = makeFighter(0x2266dd, 0x2266dd, 2.2, true);

// --- MOVEMENT ---
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if(e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function moveFighter(f, left, right, up, down, speed) {
  if (keys[left]) f.position.x -= speed;
  if (keys[right]) f.position.x += speed;
  if (keys[up]) f.position.z -= speed;
  if (keys[down]) f.position.z += speed;
  // stay in octagon
  const d = Math.hypot(f.position.x, f.position.z);
  if (d > 4.8) { f.position.x *= 4.8/d; f.position.z *= 4.8/d; }
}

function animate() {
  requestAnimationFrame(animate);
  const t = Date.now() * 0.001;
  moveFighter(red, 'a','d','w','s', 0.045);
  moveFighter(blue, 'arrowleft','arrowright','arrowup','arrowdown', 0.045);

  // face each other
  red.rotation.y = Math.atan2(blue.position.x-red.position.x, blue.position.z-red.position.z);
  blue.rotation.y = Math.atan2(red.position.x-blue.position.x, red.position.z-blue.position.z);

  red.position.y = Math.abs(Math.sin(t*5)) * 0.06;
  blue.position.y = Math.abs(Math.cos(t*5)) * 0.06;

  // follow camera
  const midX = (red.position.x+blue.position.x)/2;
  const midZ = (red.position.z+blue.position.z)/2;
  const dist = red.position.distanceTo(blue.position);
  camera.position.set(midX, 2.8 + dist*0.25, midZ + 5.5 + dist*0.7);
  camera.lookAt(midX, 1, midZ);

  renderer.render(scene, camera);
}
animate();
