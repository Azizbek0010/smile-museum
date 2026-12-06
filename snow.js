import * as THREE from 'three';
import {hallWidthScale} from './rotunda-layout.js?v=compact1';

export function createSnow(scene){
  const count=360;
  const positions=new Float32Array(count*3);
  const flakes=Array.from({length:count},(_,i)=>{
    const radius=Math.sqrt(Math.random())*10.2*hallWidthScale;
    const angle=Math.random()*Math.PI*2;
    return {x:radius*Math.sin(angle),z:radius*Math.cos(angle),
      y:Math.random()*4.7,level:i%2?4.8:0,speed:.32+Math.random()*.28,
      phase:Math.random()*Math.PI*2};
  });
  const textureCanvas=document.createElement('canvas');
  textureCanvas.width=32;textureCanvas.height=32;
  const ctx=textureCanvas.getContext('2d');
  const gradient=ctx.createRadialGradient(16,16,0,16,16,16);
  gradient.addColorStop(0,'rgba(255,255,255,.95)');
  gradient.addColorStop(.45,'rgba(255,255,255,.8)');
  gradient.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,32,32);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  const material=new THREE.PointsMaterial({color:0xffffff,size:.075,map:new THREE.CanvasTexture(textureCanvas),transparent:true,depthWrite:false,opacity:.85,sizeAttenuation:true});
  const snow=new THREE.Points(geometry,material);snow.frustumCulled=false;scene.add(snow);
  let time=0;
  return dt=>{
    time+=dt;
    flakes.forEach((flake,i)=>{
      flake.y-=flake.speed*dt;
      if(flake.y<0)flake.y+=4.7;
      positions[i*3]=flake.x+.16*Math.sin(time*.5+flake.phase);
      positions[i*3+1]=flake.level+flake.y+.05;
      positions[i*3+2]=flake.z+.12*Math.cos(time*.4+flake.phase);
    });
    geometry.attributes.position.needsUpdate=true;
  };
}
