import * as THREE from 'three';

export function createStars(scene,tree,onComplete){
  const progress=document.querySelector('#stars-progress');
  const shape=new THREE.Shape();
  for(let i=0;i<10;i++){
    const angle=Math.PI/2+i*Math.PI/5;
    const radius=i%2===0?.48:.22;
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
    if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
  }
  shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2});
  const material=new THREE.MeshStandardMaterial({color:0xffd665,emissive:0xd88a16,emissiveIntensity:.65,metalness:.35,roughness:.35});
  const positions=[[8,1.65,7],[-9,1.65,-6],[20,6.45,1]];
  const stars=positions.map((position,index)=>{
    const star=new THREE.Mesh(geometry,material);
    star.position.set(...position);
    star.userData.starIndex=index;
    star.userData.level=index===2?1:0;
    scene.add(star);
    return star;
  });
  const lights=new THREE.Group();
  tree.add(lights);
  const lightMaterial=new THREE.MeshBasicMaterial({color:0xffe9a2});
  const lightGeometry=new THREE.SphereGeometry(.075,8,6);
  for(let i=0;i<32;i++){
    const height=.7+(i%8)*.78,angle=i*2.399;
    const radius=2.4*(1-height/8);
    const bulb=new THREE.Mesh(lightGeometry,lightMaterial);
    bulb.position.set(Math.sin(angle)*radius,height,Math.cos(angle)*radius);
    lights.add(bulb);
  }
  const glow=new THREE.PointLight(0xffc777,0,16);
  glow.position.y=4;
  lights.add(glow);
  lights.visible=false;
  let collected=0,time=0,celebration=-1;
  function collect(object){
    if(!object.visible)return;
    object.visible=false;
    collected++;
    progress.textContent='Yulduzlar ★ '+collected+' / 3';
    if(collected===3){
      lights.visible=true;
      celebration=0;
    }
  }
  function update(dt){
    time+=dt;
    for(const star of stars)if(star.visible){
      star.rotation.y+=dt*.9;
      const scale=1+.08*Math.sin(time*2+star.userData.starIndex);
      star.scale.setScalar(scale);
    }
    if(celebration>=0){
      celebration+=dt;
      glow.intensity=2.4+1.2*Math.sin(time*5);
      for(let i=0;i<lights.children.length-1;i++){
        lights.children[i].scale.setScalar(.55+.45*(1+Math.sin(time*6+i*1.4))/2);
      }
      if(celebration>=2.2){
        celebration=-2;
        progress.textContent='Yulduzlar ★ 3 / 3';
        onComplete();
      }
    }else if(celebration===-2){
      glow.intensity=2.4+1.2*Math.sin(time*3);
    }
  }
  return {stars,collect,update};
}
