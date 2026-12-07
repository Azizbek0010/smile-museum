import {hallWidthScale,upperRadius} from './rotunda-layout.js?v=compact1';
import * as THREE from 'three';
import {buildRotunda} from './rotunda-building.js?v=sofa2';
import {advanceVisitor,stairHeading} from './rotunda-walk.js?v=tree1';
import {addPenguin} from './penguin.js?v=party1';
import {createStars} from './museum-stars.js?v=playlist3';
import {createSnow} from './snow.js?v=winter1';
import {createPetals} from './petals.js?v=ground1';
import {addHolidayDecor} from './holiday-decor.js?v=portrait1';
import {createGroundPetals} from './ground-petals.js?v=winter1';
import {prepareVideo} from './video-cache.js?v=mobile2';

const clamp=THREE.MathUtils.clamp;
export async function startGallery(items,onSelect,onGreeting){
  const canvas=document.querySelector('#world');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:!matchMedia('(pointer: coarse)').matches,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer: coarse)').matches?1.25:1.65));
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x32262a);
  const camera=new THREE.PerspectiveCamera(59,1,.045,70);
  const room=buildRotunda(scene);
  room.scale.set(hallWidthScale,1,hallWidthScale);
  room.traverse(light=>{
    if(light.isPointLight){light.distance*=hallWidthScale;light.intensity*=hallWidthScale;}
  });
  const tree=addHolidayDecor(scene);
  const starHunt=createStars(scene,tree,room,onGreeting);
  const player=new THREE.Group();
  const welcomeIndex=items.findIndex(item=>item.src.endsWith('/film-05-upright.mp4'));
  const floorSize=13;
  const originalBays=Array.from({length:floorSize},(_,slot)=>Math.floor((slot+.5)*18/floorSize));
  const emptyBays=Array.from({length:18},(_,bay)=>bay).filter(bay=>!originalBays.includes(bay));
  const wallAngle=slot=>2*Math.PI*originalBays[slot]/18;
  const entranceAngle=wallAngle(Math.max(0,welcomeIndex),floorSize);
  const entranceRadius=(11-.35)*hallWidthScale-2.2;
  player.position.set(entranceRadius*Math.sin(entranceAngle),0,entranceRadius*Math.cos(entranceAngle));
  player.rotation.y=entranceAngle;
  scene.add(player);

  const animateVisitor=addPenguin(player);
  let danceTime=0;
  let hatObtained=false;
  const ground=createGroundPetals(scene);
  const snow=createSnow(scene);
  const petals=createPetals(scene,17*hallWidthScale,-8.5*hallWidthScale,8.5*hallWidthScale,(x,z,c,s)=>ground.settle(x,z,0,c,s));
  const upperPetals=new THREE.Group();
  upperPetals.position.y=4.8;scene.add(upperPetals);
  const fallingAbove=createPetals(upperPetals,18*hallWidthScale,-9*hallWidthScale,9*hallWidthScale,(x,z,c,s)=>ground.settle(x,z,4.8,c,s));
  const targets=[],exhibits=[];
  const films=[];
  let activeFilm=null;
  let audioUnlocked=false;
  const loader=new THREE.TextureLoader();
  const brass=new THREE.MeshStandardMaterial({color:0xbc9152,metalness:.48,roughness:.48});
  const wood=new THREE.MeshStandardMaterial({color:0x492f29});
  const matting=new THREE.MeshBasicMaterial({color:0xd3c5ab});
  const box=new THREE.BoxGeometry(1,1,1),plane=new THREE.PlaneGeometry(1,1);
  function layer(group,geometry,material,w,h,depth,z,y=0){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(0,y,z);mesh.scale.set(w,h,depth);group.add(mesh);return mesh;
  }
  for(const [index,item] of items.entries()){
    const added=index>=floorSize*2;
    const level=added?(index-floorSize*2)%2:(index<floorSize?0:1);
    const bay=added?emptyBays[Math.floor((index-floorSize*2)/2)]:originalBays[index%floorSize];
    const angle=2*Math.PI*bay/18;
    const radius=((level?upperRadius:11)-.35)*hallWidthScale;
    const frame=new THREE.Group();
    frame.position.set(radius*Math.sin(angle),level*4.8+1.94,radius*Math.cos(angle));
    frame.rotation.y=angle+Math.PI;scene.add(frame);
    const h=Math.min(2.05,2.70/item.aspect),w=h*item.aspect;
    layer(frame,box,wood,w+.22,h+.22,.09,0);
    layer(frame,box,brass,w+.16,h+.16,.06,.075);
    layer(frame,box,matting,w+.12,h+.12,.03,.115);
    const image=new THREE.MeshBasicMaterial({color:0xffffff});
    const poster=loader.load(item.thumbnail||item.poster||item.src);
    poster.colorSpace=THREE.SRGBColorSpace;
    image.map=poster;
    if(item.type==='video')films.push({item,level,position:frame.position,image,poster});
    const artwork=layer(frame,plane,image,w,h,1,.138);
    targets.push(artwork);artwork.userData.index=index;
    exhibits.push({index,level,position:frame.position});
    const label=document.createElement('canvas');
    label.width=768;label.height=86;
    const ctx=label.getContext('2d');
    ctx.fillStyle='#372523';ctx.fillRect(0,0,768,86);
    ctx.strokeStyle='#bd996c';ctx.strokeRect(2,2,764,82);
    ctx.font='28px Georgia';ctx.fillStyle='#f7e4c9';ctx.textAlign='center';
    ctx.fillText((item.type==='video'?'▶   ':'')+item.title,384,53,718);
    const texture=new THREE.CanvasTexture(label);texture.colorSpace=THREE.SRGBColorSpace;
    layer(frame,plane,new THREE.MeshBasicMaterial({map:texture}),item.note?2.65:1.25,item.note ? .30 : .16,1,.135,-h/2-.28);
  }

  function showFilm(film){
    if(film===activeFilm){
      if(film?.video.paused && !film.pending && performance.now()-(film.lastAttempt||0)>3000)playFilm(film);
      return;
    }
    if(activeFilm){
      activeFilm.video.pause();
      activeFilm.image.map=activeFilm.poster;
      activeFilm.image.needsUpdate=true;
    }
    activeFilm=film;
    if(!film)return;
    if(!film.video){
      const video=prepareVideo(film.item.src);
      film.video=video;
      film.texture=new THREE.VideoTexture(video);
      film.texture.colorSpace=THREE.SRGBColorSpace;
    }
    playFilm(film);
  }
  function playFilm(film){
    film.pending=true;
    film.lastAttempt=performance.now();
    film.video.muted=!audioUnlocked;
    if(film.video.error)film.video.load();
    film.video.play().then(()=>{
      if(activeFilm===film){
        document.querySelector('#enable-audio').hidden=!film.video.muted;
        film.image.map=film.texture;
        film.image.needsUpdate=true;
      }
    }).catch(async()=>{
      if(activeFilm!==film)return;
      film.video.muted=true;
      await film.video.play().then(()=>{
        if(activeFilm===film){film.image.map=film.texture;film.image.needsUpdate=true;}
      }).catch(()=>{});
      if(activeFilm===film)document.querySelector('#enable-audio').hidden=false;
    }).finally(()=>{
      film.pending=false;
      if(activeFilm!==film)film.video.pause();
    });
  }
  function updateFilms(){
    let nearest=null,range=8;
    for(const film of films){
      if(Math.abs(film.level*4.8-player.position.y)>1.1)continue;
      const distance=Math.hypot(film.position.x-player.position.x,film.position.z-player.position.z);
      if(distance<range){nearest=film;range=distance;}
    }
    if(nearest)prepareVideo(nearest.item.src);
    if(range>=5.5)nearest=null;
    showFilm(nearest);
    if(nearest){
      const volume=.8*clamp((5.5-range)/4.5,0,1);
      nearest.video.volume=volume;
    }
  }
  let yaw=entranceAngle+Math.PI,pitch=-.12,paused=false;
  const keys=new Set();
  const controller=new AbortController();
  const listen=(target,event,handler)=>target.addEventListener(event,handler,{signal:controller.signal});
  function unlockAudio(){
    audioUnlocked=true;
    if(activeFilm && !activeFilm.pending){
      const film=activeFilm;
      activeFilm.video.muted=false;
      film.video.play().then(()=>{
        if(activeFilm===film)document.querySelector('#enable-audio').hidden=true;
      }).catch(()=>{
        if(activeFilm===film){
          film.video.muted=true;
          document.querySelector('#enable-audio').hidden=false;
          film.video.play().catch(()=>{});
        }
      });
    }
  }
  listen(window,'pointerdown',unlockAudio);
  document.querySelector('#enable-audio').onclick=unlockAudio;
  listen(window,'keydown',unlockAudio);
  document.querySelector('#enable-audio').disabled=false;
  const cameraTarget=new THREE.Vector3(),cameraPosition=new THREE.Vector3(),move=new THREE.Vector3();
  function placeCamera(dt,snap=false){
    cameraTarget.copy(player.position);cameraTarget.y+=1.28;
    const dist=camera.aspect<.8?3.75:3.55,dx=Math.sin(yaw),dz=Math.cos(yaw);
    const projected=player.position.x*dx+player.position.z*dz;
    const cameraRadius=((player.position.y>=4.8?upperRadius:11)-.2)*hallWidthScale;
    const wallDistance=-projected+Math.sqrt(Math.max(0,projected**2+cameraRadius**2-player.position.x**2-player.position.z**2));
    const range=Math.min(dist*Math.cos(pitch),wallDistance);
    cameraPosition.set(player.position.x+dx*range,cameraTarget.y+.46+Math.sin(pitch)*dist,player.position.z+dz*range);
    if(player.position.y<.15)cameraPosition.y=Math.min(4.34,cameraPosition.y);
    camera.position.lerp(cameraPosition,snap?1:1-Math.exp(-22*dt));camera.lookAt(cameraTarget);
  }
  function resize(){
    const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
    renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();placeCamera(0,true);
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const keyCode={KeyW:'w',ArrowUp:'w',KeyS:'s',ArrowDown:'s',KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d'};
  function closest(){
    if(starHunt.collectNearby(player.position)){
      if(starHunt.isPlaying())showFilm(null);
      return;
    }
    let idx=-1,dist=3.3;
    for(const e of exhibits){
      if(Math.abs(e.level*4.8-player.position.y)>1.1)continue;
      const d=Math.hypot(e.position.x-player.position.x,e.position.z-player.position.z);
      if(d<dist){idx=e.index;dist=d;}
    }
    if(idx!==-1)onSelect(idx);
  }
  listen(window,'keydown',event=>{
    if(paused||event.ctrlKey||event.metaKey||event.altKey||event.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    if(keyCode[event.code]){
      event.preventDefault();keys.add(keyCode[event.code]);
    } else if(event.code==='KeyE'&&!event.repeat){closest();}
  });
  listen(window,'keyup',event=>{keys.delete(keyCode[event.code]);});
  const gestures=new Map();
  const joystick={x:0,z:0};
  function clearControls(){
    keys.clear();
    gestures.clear();
    joystick.x=0;
    joystick.z=0;
  }
  listen(window,'blur',clearControls);
  const ray=new THREE.Raycaster();
  listen(canvas,'pointerdown',event=>{
    if(paused||event.button!==0)return;
    const rect=canvas.getBoundingClientRect();
    const type=event.pointerType==='touch' && event.clientX<rect.left+rect.width*.5?'move':'look';
    if([...gestures.values()].some(gesture=>gesture.type===type))return;
    gestures.set(event.pointerId,{type,x:event.clientX,y:event.clientY,yaw,pitch,moved:false});
    canvas.setPointerCapture(event.pointerId);
  });
  listen(canvas,'pointermove',event=>{
    const gesture=gestures.get(event.pointerId);
    if(!gesture||paused)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    if(Math.hypot(dx,dy)>8)gesture.moved=true;
    if(gesture.type==='move'){
      const distance=Math.hypot(dx,dy);
      const strength=clamp((distance-8)/58,0,1);
      joystick.x=distance?dx/distance*strength:0;
      joystick.z=distance?dy/distance*strength:0;
    }else if(gesture.moved){
      yaw=gesture.yaw-dx*.006;
      pitch=clamp(gesture.pitch+dy*.004,-.13,.8);
    }
  });
  listen(canvas,'pointerup',event=>{
    const gesture=gestures.get(event.pointerId);
    if(!gesture)return;
    gestures.delete(event.pointerId);
    if(gesture.type==='move'){joystick.x=0;joystick.z=0;}
    if(gesture.type==='move' && gesture.moved && !paused && starHunt.collectNearby(player.position)){
      if(starHunt.isPlaying())showFilm(null);
      return;
    }
    const select=!gesture.moved&&!paused;
    if(!select)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
    const treeHit=ray.intersectObject(tree,true)[0];
    const hit=ray.intersectObjects(targets,false)[0];
    const starHit=ray.intersectObjects(starHunt.stars.filter(star=>star.visible),true)
      .find(item=>Math.abs(item.object.userData.level*4.8-player.position.y)<1.1);
    const penguinHit=ray.intersectObject(player,true)[0];
    const nearest=Math.min(treeHit?.distance??Infinity,hit?.distance??Infinity,starHit?.distance??Infinity,penguinHit?.distance??Infinity);
    if(starHit){
      starHunt.collect(starHit.object);
      if(starHunt.isPlaying())showFilm(null);
      return;
    }
    if(penguinHit && penguinHit.distance===nearest){danceTime=4;return;}
    if(treeHit && treeHit.distance===nearest){onGreeting();return;}
    if(hit && hit.distance===nearest && Math.abs(exhibits[hit.object.userData.index].level*4.8-player.position.y)<1.1)onSelect(hit.object.userData.index);
  });
  function cancelGesture(event){
    const gesture=gestures.get(event.pointerId);
    if(gesture?.type==='move'){joystick.x=0;joystick.z=0;}
    gestures.delete(event.pointerId);
  }
  listen(canvas,'lostpointercapture',cancelGesture);
  listen(canvas,'pointercancel',cancelGesture);
  listen(document,'visibilitychange',()=>{
    if(document.hidden){clearControls();showFilm(null);starHunt.setPaused(true);}
    else if(!paused)starHunt.setPaused(false);
  });
  let last=performance.now();
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));
    last=now;
    if(paused)return;
    const x=clamp(Number(keys.has('d'))-Number(keys.has('a'))+joystick.x,-1,1);
    const z=clamp(Number(keys.has('s'))-Number(keys.has('w'))+joystick.z,-1,1);
    const strength=Math.min(1,Math.hypot(x,z));
    const moving=strength>0;
    if(moving){
      danceTime=0;
      move.set(x*Math.cos(yaw)+z*Math.sin(yaw),0,-x*Math.sin(yaw)+z*Math.cos(yaw)).normalize();
      const headingBefore=stairHeading(player.position);
      advanceVisitor(player.position,move.x*dt*2.85*strength,move.z*dt*2.85*strength);
      const headingAfter=stairHeading(player.position);
      if(headingBefore!==null && headingAfter!==null){
        const turn=headingAfter-headingBefore;
        yaw+=Math.atan2(Math.sin(turn),Math.cos(turn));
      }
      const target=Math.atan2(move.x,move.z);
      player.rotation.y+=Math.atan2(Math.sin(target-player.rotation.y),Math.cos(target-player.rotation.y))*(1-Math.exp(-15*dt));
    }

    if(!document.hidden && !starHunt.isPlaying())updateFilms();
    snow(dt);
    fallingAbove.update(dt);
    petals.update(dt);
    ground.update(dt,player.position);
    danceTime=Math.max(0,danceTime-dt);
    starHunt.update(dt,player.position,yaw);
    const distanceToTree=Math.hypot(player.position.x,player.position.z);
    if(distanceToTree<(player.position.y>=4?17:10))hatObtained=true;
    animateVisitor(dt,moving,hatObtained,danceTime>0);
    placeCamera(dt);
    renderer.render(scene,camera);
  });
  return {setPaused(value){paused=Boolean(value);clearControls();starHunt.setPaused(paused);if(paused)showFilm(null);else resize();}};
}
