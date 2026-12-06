import * as THREE from 'three';

export function createStars(scene,tree,room,onComplete){
  const progress=document.querySelector('#stars-progress');
  const shape=new THREE.Shape();
  for(let i=0;i<10;i++){
    const angle=Math.PI/2+i*Math.PI/5;
    const radius=i%2===0?.48:.22;
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
    if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
  }
  shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2});
  const material=new THREE.MeshStandardMaterial({color:0xffd665,emissive:0xd88a16,emissiveIntensity:.65,metalness:.35,roughness:.35});
  const hitGeometry=new THREE.CircleGeometry(1.35,32);
  const hitMaterial=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const haloGeometry=new THREE.RingGeometry(.62,.77,32);
  const haloMaterial=new THREE.MeshBasicMaterial({color:0xffdb6f,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide});
  const positions=[[8,.055,7],[-9,.055,-6],[-15,4.855,0]];
  const stars=positions.map((position,index)=>{
    const star=new THREE.Mesh(geometry,material);
    star.position.set(...position);
    star.rotation.x=-Math.PI/2;
    star.userData.starIndex=index;
    star.userData.level=index===2?1:0;
    star.visible=index!==2;
    const halo=new THREE.Mesh(haloGeometry,haloMaterial);
    halo.position.z=-.005;
    star.add(halo);
    const hitArea=new THREE.Mesh(hitGeometry,hitMaterial);
    hitArea.position.z=.08;
    hitArea.userData.level=star.userData.level;
    hitArea.userData.star=star;
    star.add(hitArea);
    scene.add(star);
    return star;
  });
  const roomLights=[];
  room.traverse(object=>{if(object.isLight)roomLights.push({light:object,intensity:object.intensity});});
  const lights=new THREE.Group();
  tree.add(lights);
  const colors=[0xff4356,0xffdb57,0x5bded0,0xf783dc,0x8eaaff,0xff913f,0x8ff271];
  const bulbCount=300;
  const lightGeometry=new THREE.SphereGeometry(.085,8,6);
  const bulbs=new THREE.InstancedMesh(lightGeometry,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),bulbCount);
  bulbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bulbs.frustumCulled=false;
  const bulbPositions=[];
  const bulbTransform=new THREE.Object3D(),bulbColor=new THREE.Color();
  for(let i=0;i<bulbCount;i++){
    const fraction=(i+.5)/bulbCount;
    const height=.58+6.25*(1-Math.sqrt(1-fraction)),angle=i*2.399;
    const radius=2.55*(1-height/8);
    const position=new THREE.Vector3(Math.sin(angle)*radius,height,Math.cos(angle)*radius);
    bulbPositions.push(position);
    bulbTransform.position.copy(position);
    bulbTransform.updateMatrix();
    bulbs.setMatrixAt(i,bulbTransform.matrix);
    bulbs.setColorAt(i,bulbColor.setHex(colors[i%colors.length]));
  }
  bulbs.instanceMatrix.needsUpdate=true;
  bulbs.instanceColor.needsUpdate=true;
  lights.add(bulbs);
  const starShape=new THREE.Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5,r=i%2===0?.46:.20;
    if(i===0)starShape.moveTo(Math.cos(a)*r,Math.sin(a)*r);
    else starShape.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  starShape.closePath();
  const topper=new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.10,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2}),new THREE.MeshBasicMaterial({color:0xffdf77}));
  topper.position.y=7.45;lights.add(topper);
  const glow=new THREE.PointLight(0xffc777,0,16);
  glow.position.y=4;lights.add(glow);
  const upperGlow=new THREE.PointLight(0xffe8a5,0,10);
  upperGlow.position.y=7.4;lights.add(upperGlow);
  lights.visible=false;
  const playlist=[
    'assets/newyear-celebration.mp3',
    'assets/newyear-deck-halls.mp3',
    'assets/newyear-we-wish.mp3'
  ];
  let track=0,finished=false;
  const music=new Audio(playlist[track]);
  const credit=document.createElement('a');
  credit.href='assets/newyear-music-credits.txt';
  credit.textContent='Jingle Bells · Deck the Halls B · We Wish you a Merry Christmas — Kevin MacLeod (CC BY 4.0)';
  credit.target='_blank';
  credit.rel='noopener';
  document.querySelector('#music-credit div')?.append(document.createElement('br'),credit);
  music.preload='auto';
  music.volume=.7;
  let collected=0,time=0,celebration=-1,playing=false,paused=false;
  music.addEventListener('ended',()=>{
    if(track<playlist.length-1){
      music.src=playlist[++track];
      if(!paused && !document.hidden)music.play().catch(()=>{});
      return;
    }
    playing=false;
    finished=true;
    if(!paused && !document.hidden){finished=false;onComplete();}
  });
  window.addEventListener('pointerdown',()=>{
    if(playing && music.paused && !paused && !document.hidden)music.play().catch(()=>{});
  });
  function collect(object){
    const star=object.userData.star || object;
    if(!star.visible)return;
    star.visible=false;
    collected++;
    if(collected===2)stars[2].visible=true;
    if(progress)progress.textContent='Yulduzlar ★ '+collected+' / 3';
    if(collected===3){
      celebration=0;
      playing=true;
      document.querySelector('#music-credit').hidden=false;
      music.currentTime=0;
      music.play().catch(()=>{});
    }
  }
  function collectNearby(position){
    const star=stars.find(item=>item.visible && Math.abs(position.y-item.userData.level*4.8)<1.1 &&
      Math.hypot(position.x-item.position.x,position.z-item.position.z)<1.8);
    if(!star)return false;
    collect(star);
    return true;
  }
  function update(dt,position,yaw){
    time+=dt;
    for(const star of stars)if(star.visible)star.rotation.z+=dt*.55;
    if(progress && position && collected<3){
      let nearest=null,distance=Infinity;
      for(const star of stars){
        if(!star.visible || Math.abs(position.y-star.userData.level*4.8)>1.1)continue;
        const d=Math.hypot(star.position.x-position.x,star.position.z-position.z);
        if(d<distance){nearest=star;distance=d;}
      }
      if(nearest){
        const dx=nearest.position.x-position.x,dz=nearest.position.z-position.z;
        const right=dx*Math.cos(yaw)-dz*Math.sin(yaw);
        const down=dx*Math.sin(yaw)+dz*Math.cos(yaw);
        const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
        const direction=arrows[(Math.round(Math.atan2(right,-down)/(Math.PI/4))+8)%8];
        progress.textContent='Yulduzlar ★ '+collected+' / 3 · '+direction;
      }else{
        const remaining=stars.find(star=>star.visible);
        const floor=remaining?.userData.level===1?'2-qavatga chiqing':'1-qavatga tushing';
        progress.textContent='Yulduzlar ★ '+collected+' / 3 · '+floor;
      }
    }
    if(celebration<0)return;
    celebration+=dt;
    const dim=THREE.MathUtils.smoothstep(celebration,0,3);
    for(const item of roomLights)item.light.intensity=item.intensity*(1-.72*dim);
    if(celebration<3)return;
    const fade=THREE.MathUtils.smoothstep(celebration,3,7);
    lights.visible=true;
    glow.intensity=fade*(2.3+1.2*Math.sin(time*2.8));
    glow.color.setHex(colors[Math.floor(time*.7)%colors.length]);
    upperGlow.intensity=fade*(1.5+.8*(1+Math.sin(time*3))/2);
    topper.material.color.setHSL(.12+.025*Math.sin(time*3),1,.7).multiplyScalar(fade);
    for(let i=0;i<bulbCount;i++){
      const cycle=Math.floor(time*(.45+(i%7)*.09)+i*.17);
      const brightness=.55+.45*(1+Math.sin(time*(2.3+(i%5)*.35)+i*1.4))/2;
      bulbs.setColorAt(i,bulbColor.setHex(colors[(i+cycle)%colors.length]).multiplyScalar(brightness*fade));
      bulbTransform.position.copy(bulbPositions[i]);
      bulbTransform.scale.setScalar(Math.max(.001,fade*(.8+.3*brightness)));
      bulbTransform.updateMatrix();
      bulbs.setMatrixAt(i,bulbTransform.matrix);
    }
    bulbs.instanceColor.needsUpdate=true;
    bulbs.instanceMatrix.needsUpdate=true;
  }
  function setPaused(value){
    paused=value;
    if(!paused && !document.hidden && finished){finished=false;onComplete();}
    if(!playing)return;
    if(paused)music.pause();
    else if(!document.hidden)music.play().catch(()=>{});
  }
  return {stars,collect,collectNearby,update,setPaused,isPlaying:()=>playing};
}
