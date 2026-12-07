import {collection} from './collection.js?v=upright1';
import {prepareVideo,videoSource,welcomeVideo,warmCollection} from './video-cache.js?v=mobile2';
prepareVideo(welcomeVideo);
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

warmCollection(exhibits);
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
  media.src = item.type==='video'?videoSource(item.src):item.src;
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
      const {startGallery} = await import('./rotunda-scene.js?v=mobile2');
      gallery = await startGallery(exhibits, select, openGreeting);
    }
    gallery.setPaused(byId('museum').hidden || byId('viewer').open);
  } catch(error) {
    console.error(error);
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
async function notifyEntry(){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),120000);
  try{
    const configResponse=await fetch('./entry-config.json',{cache:'no-store',credentials:'omit',signal:controller.signal});
    if(!configResponse.ok)throw new Error('Missing configuration');
    const config=await configResponse.json();
    if(!config.endpoint || !/^https:\/\//.test(config.endpoint))throw new Error('Invalid endpoint');
    const device=deviceType();
    const model=(device==='phone' || device==='tablet')?await deviceModel():'';
    await fetch(config.endpoint.replace(/\/$/,'')+'/entry',{
      method:'POST',credentials:'omit',signal:controller.signal,
      headers:{'Content-Type':'application/json'},body:JSON.stringify(model?{device,model}:{device})
    });
  }catch(error){console.warn('Entry notification unavailable');}
  finally{clearTimeout(timeout);}
}
byId('entry-continue').onclick=()=>{
  // Start this already buffered element inside the visitor's tap.
  const welcome=prepareVideo(welcomeVideo);
  welcome.muted=false;
  welcome.play().catch(()=>{
    welcome.muted=true;
    welcome.play().catch(()=>{});
  });
  byId('entry-notice').close();
  byId('enter').click();
};
byId('entry-notice').addEventListener('cancel',event=>{
  event.preventDefault();
  byId('entry-continue').click();
});
byId('entry-notice').showModal();
notifyEntry();
