import {collection} from './collection.js?v=upright1';
const notes = {
  'Xotira 3': 'Bu quloqchalar bilan meni yana kuldirding.',
  'Xotira 5': 'Shu yo‘lda sen bilan birga yurgim keladi.',
  'Xotira 17': 'Bu suratdagi tabassuming menga juda yoqadi.'
};
const additions = [
  {
    "type": "image",
    "src": "assets/collection/photo-21-upright.jpg",
    "thumbnail": "assets/collection/print-21-upright.jpg",
    "aspect": 1.7777777777777777,
    "title": "Xotira 21"
  },
  {
    "type": "image",
    "src": "assets/collection/photo-22-upright.jpg",
    "thumbnail": "assets/collection/print-22-upright.jpg",
    "aspect": 1.7777777777777777,
    "title": "Xotira 22"
  },
  {
    "type": "video",
    "src": "assets/collection/film-05-upright.mp4",
    "poster": "assets/collection/film-05-upright.jpg",
    "aspect": 1.791044776119403,
    "title": "Lavha 5"
  }
];
const rotundaCollection = collection.filter(item => item.title !== 'Xotira 2');
const exhibits=[...rotundaCollection, ...additions].map(item=>notes[item.title] ? {...item,title:notes[item.title],note:true} : item);

const filmIndex=exhibits.findIndex(item=>item.src.endsWith('/film-05-upright.mp4'));
const firstPhotoIndex=exhibits.findIndex(item=>item.title===notes['Xotira 5']);
if(filmIndex!==-1 && firstPhotoIndex!==-1){
  [exhibits[firstPhotoIndex],exhibits[filmIndex]]=[exhibits[filmIndex],exhibits[firstPhotoIndex]];
}

exhibits.push(...[
  {
    "type": "image",
    "src": "assets/collection/photo-23.jpg",
    "thumbnail": "assets/collection/print-23.jpg",
    "aspect": 0.5389105058365758,
    "title": "Xotira 23"
  },
  {
    "type": "image",
    "src": "assets/collection/photo-24.jpg",
    "thumbnail": "assets/collection/print-24.jpg",
    "aspect": 0.6778711484593838,
    "title": "Xotira 24"
  },
  {
    "type": "image",
    "src": "assets/collection/photo-25.jpg",
    "thumbnail": "assets/collection/print-25.jpg",
    "aspect": 0.5625,
    "title": "Xotira 25"
  },
  {
    "type": "image",
    "src": "assets/collection/photo-26.jpg",
    "thumbnail": "assets/collection/print-26.jpg",
    "aspect": 0.5625,
    "title": "Xotira 26"
  },
  {
    "type": "image",
    "src": "assets/collection/photo-27.jpg",
    "thumbnail": "assets/collection/print-27.jpg",
    "aspect": 0.7964071856287425,
    "title": "Xotira 27"
  },
  {
    "type": "video",
    "src": "assets/collection/film-06.mp4",
    "poster": "assets/collection/film-06.jpg",
    "aspect": 0.5583333333333333,
    "title": "Lavha 6"
  }
]);

const byId = id => document.getElementById(id);
let gallery, current = 0;
const fullscreenButton=byId('fullscreen-button');
const fullscreenHelp=byId('fullscreen-help');
const isStandalone=window.matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
function updateFullscreenButton(){
  fullscreenButton.hidden=isStandalone || Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}
fullscreenButton.onclick=async()=>{
  const root=document.documentElement;
  const request=root.requestFullscreen || root.webkitRequestFullscreen;
  if(request){
    try{
      await request.call(root);
      updateFullscreenButton();
      try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}
      catch(error){console.info('Landscape rotation requires device rotation');}
      return;
    }catch(error){console.warn('Fullscreen unavailable',error);}
  }
  const apple=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(!apple)byId('fullscreen-help-text').textContent='Brauzeringiz to‘liq ekran rejimini qo‘llab-quvvatlamaydi. Telefonni yon tomonga aylantiring.';
  fullscreenHelp.showModal();
};
byId('fullscreen-help-close').onclick=()=>fullscreenHelp.close();
document.addEventListener('fullscreenchange',updateFullscreenButton);
document.addEventListener('webkitfullscreenchange',updateFullscreenButton);
updateFullscreenButton();
function select(index) {
  current = (index + exhibits.length) % exhibits.length;
  const item = exhibits[current];
  const media = document.createElement(item.type === 'video' ? 'video' : 'img');
  if (item.type === 'video') {
    media.controls = true;
    media.playsInline = true;
    media.poster = item.poster;
  } else media.alt = item.title;
  media.src = item.src;
  byId('media').replaceChildren(media);
  if (!byId('viewer').open) {
    gallery?.setPaused(true);
    byId('viewer').showModal();
  }
}
byId('viewer').onclose = () => {byId('media').replaceChildren(); gallery?.setPaused(byId('museum').hidden);};
byId('close').onclick = () => byId('viewer').close();
byId('close-greeting').onclick = () => byId('greeting').close();
byId('greeting').onclose = () => gallery?.setPaused(byId('museum').hidden);
function openGreeting(){
  gallery?.setPaused(true);
  byId('greeting').showModal();
}
const viewer=byId('viewer');
viewer.addEventListener('keydown',event=>{
  if(event.target.tagName==='VIDEO')return;
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();select(current+(event.key==='ArrowRight'?1:-1));
  }
});
let touchX,touchY;
viewer.addEventListener('touchstart',event=>{
  touchX=event.touches[0].clientX;touchY=event.touches[0].clientY;
},{passive:true});
viewer.addEventListener('touchend',event=>{
  const dx=event.changedTouches[0].clientX-touchX,dy=event.changedTouches[0].clientY-touchY;
  if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))select(current+(dx<0?1:-1));
},{passive:true});
byId('browse').onclick = () => select(0);
byId('leave').onclick = () => {
  liveTracker.stop();
  gallery?.setPaused(true);
  byId('museum').hidden = true;
  byId('cover').hidden = false;
  byId('enter').focus();
};
byId('enter').onclick = async () => {
  const enter = byId('enter');
  enter.disabled = true;
  byId('status').textContent = '';
  byId('museum').hidden = false;
  byId('cover').hidden = true;
  try {
    if (!gallery) {
      const {startGallery} = await import('./rotunda-scene.js?v=livetesting1');
      gallery = await startGallery(exhibits, select, openGreeting, liveTracker);
    }
    gallery.setPaused(byId('museum').hidden || byId('viewer').open);
  } catch(error) {
    console.error(error);
    liveTracker.stop();
    byId('leave').click();
    byId('status').textContent = '3D zal ochilmadi. Surat va videolarni albomda ko‘rishingiz mumkin.';
  } finally {enter.disabled = false;}
};
function deviceType(){
  const userAgent=navigator.userAgent;
  if(/iPad/i.test(userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1))return 'tablet';
  if(/Android/i.test(userAgent) && !/Mobile/i.test(userAgent))return 'tablet';
  if(/Android|iPhone|iPod/i.test(userAgent))return 'phone';
  return userAgent?'computer':'unknown';
}
async function deviceModel(){
  let model='';
  if(navigator.userAgentData?.getHighEntropyValues){
    let timer;
    try{
      const info=await Promise.race([
        navigator.userAgentData.getHighEntropyValues(['model']),
        new Promise(resolve=>{timer=setTimeout(()=>resolve({}),4000);})
      ]);
      model=typeof info.model==='string'?info.model.trim():'';
    }catch(error){}finally{clearTimeout(timer);}
  }
  if(!model){
    const match=navigator.userAgent.match(/Android\s[^;)]*;\s*([^;)]+)/i);
    if(match)model=match[1].replace(/\s+Build\/.*$/i,'').trim();
  }
  if(model==='K' || model.toLowerCase()==='wv' || /[\x00-\x1f\x7f-\x9f\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(model))return '';
  return model.slice(0,80);
}
function createLiveTracker(){
  const panels=[...document.querySelectorAll('[data-sharing-panel]')];
  let enabled=false,session=null,endpoint='',position=null,timer=null,inFlight=false,generation=0,positionAbort=null;
  function show(message,canStop){
    for(const panel of panels){
      panel.hidden=false;
      panel.querySelector('[data-sharing-text]').textContent=message;
      panel.querySelector('[data-sharing-stop]').hidden=!canStop;
    }
  }
  function revoke(url,secret){
    if(!url || !secret)return;
    fetch(url+'/stop',{
      method:'POST',credentials:'omit',keepalive:true,
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},
      body:'{}'
    }).catch(()=>{});
  }
  function stop(message='Kuzatish to‘xtatildi'){
    if(!enabled && !session)return;
    enabled=false;
    generation++;
    if(timer){clearInterval(timer);timer=null;}
    if(positionAbort){positionAbort.abort();positionAbort=null;}
    const oldSession=session;
    session=null;
    revoke(endpoint,oldSession);
    endpoint='';
    position=null;
    show(message,false);
  }
  async function transmit(){
    if(!enabled || !session || !position || inFlight)return;
    const requestGeneration=generation;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),6000);
    positionAbort=controller;
    inFlight=true;
    try{
      const response=await fetch(endpoint+'/position',{
        method:'POST',credentials:'omit',cache:'no-store',signal:controller.signal,
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+session},
        body:JSON.stringify(position)
      });
      if(!response.ok)throw new Error('Position request failed');
    }catch(error){
      if(enabled && requestGeneration===generation)stop('Aloqa uzildi. Kuzatish to‘xtatildi');
    }finally{
      clearTimeout(timeout);
      if(positionAbort===controller)positionAbort=null;
      inFlight=false;
    }
  }
  async function start(){
    enabled=true;
    const requestGeneration=++generation;
    show('Kuzatish ulanmoqda',true);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const configResponse=await fetch('./entry-config.json',{cache:'no-store',credentials:'omit',signal:controller.signal});
      if(!configResponse.ok)throw new Error('Missing configuration');
      const config=await configResponse.json();
      if(!enabled || generation!==requestGeneration)return;
      if(!config.endpoint || !/^https:\/\//.test(config.endpoint))throw new Error('Invalid endpoint');
      const url=config.endpoint.replace(/\/$/,'');
      const device=deviceType();
      const model=(device==='phone' || device==='tablet')?await deviceModel():'';
      if(!enabled || generation!==requestGeneration)return;
      const payload=model?{device,model,live:true}:{device,live:true};
      const response=await fetch(url+'/entry',{
        method:'POST',credentials:'omit',signal:controller.signal,
        headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
      });
      if(!response.ok)throw new Error('Entry request failed');
      const data=await response.json();
      if(typeof data.session!=='string' || !/^[A-Za-z0-9_-]{20,200}$/.test(data.session))throw new Error('Invalid session');
      if(!enabled || generation!==requestGeneration){revoke(url,data.session);return;}
      endpoint=url;
      session=data.session;
      show('Kuzatish yoqilgan',true);
      timer=setInterval(transmit,500);
      transmit();
    }catch(error){
      if(enabled && requestGeneration===generation)stop('Aloqa uzildi. Kuzatish to‘xtatildi');
    }finally{clearTimeout(timeout);}
  }
  for(const panel of panels)panel.querySelector('[data-sharing-stop]').onclick=()=>stop();
  window.addEventListener('pagehide',()=>stop());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  return {
    start,stop,
    setPosition(value){
      if(enabled && Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z)){
        position={x:value.x,y:value.y,z:value.z};
      }
    }
  };
}
const liveTracker=createLiveTracker();
byId('entry-continue').onclick=()=>{
  byId('entry-notice').close();
  liveTracker.start();
  byId('enter').click();
};
byId('entry-decline').onclick=()=>{
  byId('entry-notice').close();
  byId('enter').click();
};
byId('entry-notice').addEventListener('cancel',event=>{
  event.preventDefault();
  byId('entry-decline').click();
});
byId('entry-notice').showModal();
