import * as THREE from 'three';
import {petalGeometry} from './petals.js?v=ground1';

// Draw the petals around the tree, so the pattern remains visible from upstairs.
export function addFloorRose(scene){
  const geometry=petalGeometry();
  const material=new THREE.MeshStandardMaterial({
    color:0xffffff,roughness:.88,side:THREE.DoubleSide
  });
  const outerCount=180,innerPetals=5,innerCount=28;
  const rose=new THREE.InstancedMesh(geometry,material,outerCount+innerPetals*innerCount);
  rose.name='Rose made from fallen petals';
  const dummy=new THREE.Object3D();
  const cream=new THREE.Color(0xfff9ee),blush=new THREE.Color(0xffe9e5);
  let index=0;
  function place(x,z,angle,size){
    dummy.position.set(x,.035+(index%3)*.001,z);
    dummy.rotation.set(-Math.PI/2,0,angle,'YXZ');
    dummy.scale.setScalar(size);
    dummy.updateMatrix();
    rose.setMatrixAt(index,dummy.matrix);
    rose.setColorAt(index,index%4===0?blush:cream);
    index++;
  }

  // Five rounded lobes form the outline of a single large flower.
  for(let i=0;i<outerCount;i++){
    const angle=i*Math.PI*2/outerCount;
    const radius=6.15+.9*Math.cos(5*angle);
    place(radius*Math.cos(angle),radius*Math.sin(angle),angle+.45,.24);
  }

  // Curving inner strokes give the outline the layered look of a rose.
  for(let petal=0;petal<innerPetals;petal++){
    const angle=petal*Math.PI*2/innerPetals;
    const radialX=Math.cos(angle),radialZ=Math.sin(angle);
    const tangentX=-radialZ,tangentZ=radialX;
    for(let i=0;i<innerCount;i++){
      const t=Math.PI*2*i/innerCount;
      const radial=4.35+1.15*Math.cos(t);
      const sideways=.84*Math.sin(t);
      const x=radial*radialX+sideways*tangentX;
      const z=radial*radialZ+sideways*tangentZ;
      place(x,z,angle+t,.22);
    }
  }
  rose.instanceMatrix.needsUpdate=true;
  rose.instanceColor.needsUpdate=true;
  scene.add(rose);

  // One red petal descends when the visitor first reaches the upper gallery.
  const falling=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
    color:0xb3263d,roughness:.85,side:THREE.DoubleSide
  }));
  falling.name='Red petal';
  falling.scale.setScalar(.22);
  falling.visible=false;
  scene.add(falling);
  let started=false,elapsed=0;
  return (dt,playerHeight)=>{
    if(!started && playerHeight>=4.7){started=true;falling.visible=true;}
    if(!started)return;
    elapsed=Math.min(elapsed+dt,8);
    falling.position.set(3.15+.12*Math.sin(elapsed*1.2),Math.max(.04,8.2-elapsed*1.03),.15*Math.cos(elapsed));
    falling.rotation.set(-Math.PI/2+.35*Math.sin(elapsed),0,elapsed*.8,'YXZ');
  };
}
