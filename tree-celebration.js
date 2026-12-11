import * as THREE from 'three';

export function createTreeCelebration(tree,room){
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
  let track=0, elapsed=0, started=false, playing=false, paused=false;
  const music=new Audio(playlist[0]);
  music.preload='auto';
  music.volume=.45;
  const credit=document.querySelector('#music-credit');
  function playMusic(){
    music.play().catch(()=>{
      if(!paused && !document.hidden)playing=false;
    });
  }
  music.addEventListener('ended',()=>{
    if(track===playlist.length-1){
      playing=false;
      return;
    }
    music.src=playlist[++track];
    if(!paused && !document.hidden)playMusic();
  });
  function start(){
    if(started)return;
    started=true;
    playing=true;
    if(credit)credit.hidden=false;
    playMusic();
  }
  function update(dt){
    if(!started)return;
    elapsed+=dt;
    const dim=THREE.MathUtils.smoothstep(elapsed,0,1.2);
    for(const item of roomLights)item.light.intensity=item.intensity*(1-.46*dim);
    if(elapsed<.35)return;
    const fade=THREE.MathUtils.smoothstep(elapsed,.35,1.6);
    lights.visible=true;
    glow.intensity=fade*(2.3+1.2*Math.sin(elapsed*2.8));
    glow.color.setHex(colors[Math.floor(elapsed*.7)%colors.length]);
    upperGlow.intensity=fade*(1.5+.8*(1+Math.sin(elapsed*3))/2);
    topper.material.color.setHSL(.12+.025*Math.sin(elapsed*3),1,.7).multiplyScalar(fade);
    for(let i=0;i<bulbCount;i++){
      const cycle=Math.floor(elapsed*(.45+(i%7)*.09)+i*.17);
      const brightness=.55+.45*(1+Math.sin(elapsed*(2.3+(i%5)*.35)+i*1.4))/2;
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
    if(paused===value)return;
    paused=value;
    if(paused)music.pause();
    else if(playing && !document.hidden)playMusic();
  }
  return {start,update,setPaused,isPlaying:()=>playing,isReady:()=>elapsed>=1.6};
}
