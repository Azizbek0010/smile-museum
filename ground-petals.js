import {hallWidthScale,stairRadius,stairWidth,stairBottomAngle,stairTopAngle,atriumRadius} from './rotunda-layout.js?v=compact1';
import * as T from 'three';
import {petalGeometry} from './petals.js?v=ground1';

export function createGroundPetals(scene){
  const capacity=170;
  const mesh=new T.InstancedMesh(petalGeometry(),new T.MeshStandardMaterial({
    color:0xffffff,side:T.DoubleSide,roughness:.85
  }),capacity);
  mesh.name='Settled petals';
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  const leaves=[],dummy=new T.Object3D(),last=new T.Vector3();
  const colors=[0xba2c48,0xef5363,0xffefe5,0xfff8f1];
  let first=true,distance=0,side=1;
  function supported(x,z,level){
    const radius=Math.hypot(x,z);
    if(radius>(level===0?10.55:11.35)*hallWidthScale || (level>0 && radius<atriumRadius))return false;
    const angle=Math.abs(Math.atan2(z,-x));
    if(level>0 && angle>stairTopAngle)return radius>=stairRadius+stairWidth/2;
    return Math.abs(radius-stairRadius)>stairWidth/2 || angle<=stairTopAngle || angle>=stairBottomAngle;
  }
  function add(x,z,level,color,size){
    if(leaves.length>=capacity || !supported(x,z,level))return;
    mesh.setColorAt(leaves.length,new T.Color(color));
    leaves.push({x,z,level,size,angle:Math.random()*6.28,h:0,v:0,vx:0,vz:0,spin:0});
    mesh.instanceColor.needsUpdate=true;
  }
  const patches=[[.4,-.9,0],[-2.3,2.4,0],[1.9,4.2,0],[-4.5,-2.1,0],[5,-3.8,0],
    [7,4.9,4.8],[8,-4.5,4.8],[2,-8.1,4.8],[-6,-5.5,4.8],[-8,4,4.8],[5,7,4.8]];
  for(const [x,z,level] of patches){
    for(let i=0;i<10;i++){
      add(x*hallWidthScale+(Math.random()-.5)*.85,z*hallWidthScale+(Math.random()-.5)*.64,level,colors[i%4],.078+Math.random()*.05);
    }
  }
  function settle(x,z,level,color,size){
    if(Math.random()<.09)add(x,z,level,color,size);
  }
  function update(dt,feet){
    if(first){last.copy(feet);first=false;}
    const dx=feet.x-last.x,dz=feet.z-last.z,step=Math.hypot(dx,dz);
    distance+=step;
    const kick=distance>=.26 && step>.00001;
    if(kick){distance%=.26;side*=-1;}
    const fx=kick?feet.x+.11*side*dz/step:feet.x;
    const fz=kick?feet.z-.11*side*dx/step:feet.z;
    last.copy(feet);
    for(let i=0;i<leaves.length;i++){
      const p=leaves[i];
      if(kick && !p.v && Math.abs(feet.y-p.level)<.13 && Math.hypot(p.x-fx,p.z-fz)<.36){
        const bearing=Math.atan2(p.z-fz,p.x-fx);
        p.v=.83+Math.random()*.40;
        p.vx=.37*Math.cos(bearing)+dx/step*.26;
        p.vz=.37*Math.sin(bearing)+dz/step*.26;
        p.spin=(Math.random()-.5)*7;
      }
      if(p.v){
        p.v-=3.7*dt;p.h+=p.v*dt;
        const x=p.x+p.vx*dt,z=p.z+p.vz*dt;
        if(supported(x,z,p.level)){p.x=x;p.z=z;}
        p.angle+=p.spin*dt;
        if(p.h<=0){p.v=0;p.h=0;}
      }
      dummy.position.set(p.x,p.level+.036+(i%3)*.002+p.h,p.z);
      dummy.rotation.set(-Math.PI/2+p.h*2.1,0,p.angle,'YXZ');
      dummy.scale.setScalar(p.size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    }
    mesh.count=leaves.length;mesh.instanceMatrix.needsUpdate=true;
  }
  return {settle,update};
}
