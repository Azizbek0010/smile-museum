import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';

export function addHolidayDecor(scene){
  const loader=new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const tree=new THREE.Group();
  scene.add(tree);
  const load=(path,place)=>loader.load(path,gltf=>place(gltf.scene),undefined,error=>console.warn('Holiday model unavailable',path,error));
  load('assets/tree-innerscene.glb',model=>{
    const bounds=new THREE.Box3().setFromObject(model);
    const height=bounds.max.y-bounds.min.y;
    if(!height)return;
    const wrapper=new THREE.Group();
    model.position.set(-(bounds.min.x+bounds.max.x)/2,-bounds.min.y,-(bounds.min.z+bounds.max.z)/2);
    wrapper.add(model);wrapper.scale.setScalar(7.4/height);tree.add(wrapper);
  });
  function placeOnFloor(model,x,z,width,angle,layFlat=false){
    const wrapper=new THREE.Group();
    wrapper.add(model);
    if(layFlat)wrapper.rotation.x=-Math.PI/2;
    wrapper.rotation.y=angle;
    wrapper.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(wrapper);
    const size=new THREE.Vector3();bounds.getSize(size);
    const scale=width/Math.max(size.x,size.y,size.z);
    wrapper.scale.setScalar(scale);
    wrapper.position.set(x-(bounds.min.x+bounds.max.x)*scale/2,-bounds.min.y*scale,z-(bounds.min.z+bounds.max.z)*scale/2);
    scene.add(wrapper);
  }
  for(let i=0;i<9;i++){
    load('assets/present'+String(i%3+1).padStart(2,'0')+'.glb',model=>{
      const angle=i*Math.PI*2/9;
      placeOnFloor(model,3.1*Math.sin(angle),3.1*Math.cos(angle),.75,angle);
    });
  }
  const accents=['candy-cane','snow-ball','candle','sock-xmas','wreath01'];
  accents.forEach((name,i)=>load('assets/'+name+'.glb',model=>{
    const angle=i*Math.PI*2/5+.32;
    placeOnFloor(model,4*Math.sin(angle),4*Math.cos(angle),i===4?1.2:.8,angle,name==='wreath01');
  }));
  return tree;
}
