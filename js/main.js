import * as THREE from 'three';
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x0a0a12);
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true;
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x334466,1.8));
const light=new THREE.DirectionalLight(0xffffff,2.5); light.position.set(5,10,5); light.castShadow=true; scene.add(light);
const octagon=new THREE.Mesh(new THREE.CylinderGeometry(5.5,5.5,0.2,8),new THREE.MeshStandardMaterial({color:0x9a9aa5}));
octagon.position.y=-0.1; octagon.receiveShadow=true; scene.add(octagon);

const hud=document.createElement('div');
hud.style.cssText='position:fixed;top:40px;left:20px;right:20px;display:flex;gap:20px;z-index:20;';
hud.innerHTML=`<div style="flex:1;background:#333;height:22px;border:2px solid white"><div id="hpRed" style="height:100%;width:100%;background:#e22"></div></div>
<div style="flex:1;background:#333;height:22px;border:2px solid white"><div id="hpBlue" style="height:100%;width:100%;background:#26d;float:right"></div></div>`;
document.body.appendChild(hud);
const help=document.createElement('div');
help.style.cssText='position:fixed;bottom:12px;left:0;right:0;text-align:center;color:white;z-index:20;font-family:sans-serif';
help.textContent='RED: WASD + F front / G rear / SHIFT=hook / SPACE=body  |  BLUE: Arrows + K front / L rear / .=hook / /=body';
document.body.appendChild(help);

function part(geo,color,x,y,z){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:0.7}));m.position.set(x,y,z);m.castShadow=true;return m;}
function makeFighter(shorts,gloves,x){
  const g=new THREE.Group(); const skin=0xd9a066;
  g.add(part(new THREE.CapsuleGeometry(0.11,0.55,4,8),skin,-0.16,0.45,0));
  g.add(part(new THREE.CapsuleGeometry(0.11,0.55,4,8),skin,0.16,0.45,0));
  g.add(part(new THREE.BoxGeometry(0.48,0.35,0.3),shorts,0,0.95,0));
  const torso=part(new THREE.CapsuleGeometry(0.24,0.45,4,10),skin,0,1.35,0); g.add(torso);
  g.add(part(new THREE.SphereGeometry(0.19,16,12),skin,0,1.85,0));
  g.add(part(new THREE.SphereGeometry(0.195,16,8),0x221111,0,1.92,-0.02));
  function arm(side){
    const s=new THREE.Group(); s.position.set(0.3*side,1.55,0);
    s.add(part(new THREE.CapsuleGeometry(0.09,0.3,4,8),skin,0,-0.2,0));
    const e=new THREE.Group(); e.position.set(0,-0.4,0);
    e.add(part(new THREE.CapsuleGeometry(0.08,0.28,4,8),skin,0,-0.18,0));
    e.add(part(new THREE.SphereGeometry(0.13,12,10),gloves,0,-0.42,0));
    s.add(e); s.rotation.z=0.5*side; s.rotation.x=-0.6; e.rotation.x=-1.8;
    s.userData.elbow=e; s.userData.side=side; g.add(s); return s;
  }
  g.userData={armL:arm(-1),armR:arm(1),torso,hp:100,punch:0,punchArm:null,flash:0,stance:'orthodox'};
  g.position.set(x,0,0); scene.add(g); return g;
}
const red=makeFighter(0xdd2222,0xdd2222,-2.2);
const blue=makeFighter(0x2266dd,0x2266dd,2.2);

const keys={};
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(); if(keys[e.code]) return; keys[k]=true; keys[e.code]=true;
  if(e.key.startsWith('Arrow')) e.preventDefault();
  if(k===' ') e.preventDefault();
  const redHook=keys['ShiftLeft']||keys['ShiftRight'];
  const redBody=keys['Space'];
  const blueHook=keys['Period'];
  const blueBody=keys['Slash'];
  if(k==='f') doPunch(red,blue,'front',redHook,redBody);
  if(k==='g') doPunch(red,blue,'rear',redHook,redBody);
  if(k==='k') doPunch(blue,red,'front',blueHook,blueBody);
  if(k==='l') doPunch(blue,red,'rear',blueHook,blueBody);
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false; keys[e.code]=false;});

function doPunch(att,def,frontRear,isHook,isBody){
  if(att.userData.punch>0) return;
  const frontArm = att.userData.stance==='orthodox' ? att.userData.armL : att.userData.armR;
  const rearArm  = att.userData.stance==='orthodox' ? att.userData.armR : att.userData.armL;
  const arm = frontRear==='front' ? frontArm : rearArm;
  let dmg=4, speed=12;
  if(isHook && isBody) { dmg = frontRear==='front'?5:7; speed=16; }
  else if(isHook) { dmg = frontRear==='front'?6:9; speed=16; }
  else if(isBody) { dmg = frontRear==='front'?3:5; speed=12; }
  else { dmg = frontRear==='front'?4:7; speed=12; }
  att.userData.punch=speed; att.userData.punchArm=arm; att.userData.isHook=isHook; att.userData.isBody=isBody;
  const dist=att.position.distanceTo(def.position);
  if(dist < (isHook?1.55:1.4)){
    def.userData.hp=Math.max(0,def.userData.hp-dmg); def.userData.flash=8;
    document.getElementById('hpRed').style.width=red.userData.hp+'%';
    document.getElementById('hpBlue').style.width=blue.userData.hp+'%';
    if(def.userData.hp<=0) help.textContent='KO! Refresh page to rematch';
  }
}
function move(f,l,r,u,d){
  if(keys[l])f.position.x-=0.045; if(keys[r])f.position.x+=0.045;
  if(keys[u])f.position.z-=0.045; if(keys[d])f.position.z+=0.045;
  const dist=Math.hypot(f.position.x,f.position.z);
  if(dist>4.8){f.position.x*=4.8/dist; f.position.z*=4.8/dist;}
}
function animate(){
  requestAnimationFrame(animate); const t=Date.now()*0.001;
  move(red,'a','d','w','s'); move(blue,'arrowleft','arrowright','arrowup','arrowdown');
  red.rotation.y=Math.atan2(blue.position.x-red.position.x,blue.position.z-red.position.z);
  blue.rotation.y=Math.atan2(red.position.x-blue.position.x,red.position.z-blue.position.z);
  red.position.y=Math.abs(Math.sin(t*5))*0.06; blue.position.y=Math.abs(Math.cos(t*5))*0.06;
  for(const f of [red,blue]){
    if(f.userData.punch>0){
      f.userData.punch--;
      const a=f.userData.punchArm; const max=f.userData.isHook?16:12;
      const ext=Math.sin((max-f.userData.punch)/max*Math.PI);
      const bodyAim = f.userData.isBody ? 0.5 : 0;
      if(f.userData.isHook){ a.rotation.y = a.userData.side * ext * 1.1; a.rotation.x=-0.6-ext*0.3+bodyAim; }
      else { a.rotation.y=0; a.rotation.x=-0.6-ext*1.1+bodyAim; }
      a.userData.elbow.rotation.x=-1.8+ext*1.7;
    }
    if(f.userData.flash>0){f.userData.flash--;f.userData.torso.material.color.setHex(0xff6666);}
    else f.userData.torso.material.color.setHex(0xd9a066);
  }
  const midX=(red.position.x+blue.position.x)/2, midZ=(red.position.z+blue.position.z)/2;
  const dist=red.position.distanceTo(blue.position);
  camera.position.set(midX,2.8+dist*0.25,midZ+5.5+dist*0.7);
  camera.lookAt(midX,1,midZ);
  renderer.render(scene,camera);
}
animate();
