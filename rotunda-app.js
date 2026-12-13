import {collection} from './collection.js?v=upright1';
import {prepareVideo,videoSource,welcomeVideo,warmCollection} from './video-cache.js?v=mobile2';
prepareVideo(welcomeVideo);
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
const exhibits=[...rotundaCollection, ...additions];

const filmIndex=exhibits.findIndex(item=>item.src.endsWith('/film-05-upright.mp4'));
const firstPhotoIndex=exhibits.findIndex(item=>item.title==='Xotira 5');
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
  },
  {
    "type": "video",
    "src": "assets/collection/film-07.mp4",
    "poster": "assets/collection/film-07.jpg",
    "aspect": 0.5555555555555556,
    "title": "Lavha 7"
  },
  {
    "type": "video",
    "src": "assets/collection/film-08.mp4",
    "poster": "assets/collection/film-08.jpg",
    "aspect": 0.5625,
    "title": "Lavha 8"
  },
  {
    "type": "video",
    "src": "assets/collection/film-09.mp4",
    "poster": "assets/collection/film-09.jpg",
    "aspect": 0.5692307692307692,
    "title": "Lavha 9"
  },
  {
    "type": "image",
    "src": "assets/collection/photo-28.jpg",
    "aspect": 2.762148337595908,
    "title": "Xotira 28"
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
const letterPaper=byId('letter-paper');
let paperDecoded=false;
const paperReady=letterPaper.decode()
  .then(()=>{paperDecoded=true;})
  .catch(()=>{});
let openingGreeting=false;
async function openGreeting(){
  const greeting=byId('greeting');
  if(openingGreeting || greeting.open)return;
  openingGreeting=true;
  try{
    if(!paperDecoded){
      let timeout;
      await Promise.race([paperReady,new Promise(resolve=>{timeout=setTimeout(resolve,4000);})]);
      clearTimeout(timeout);
    }
    if(byId('museum').hidden || byId('viewer').open)return;
    letterPaper.hidden=!paperDecoded;
    gallery?.setPaused(true);
    greeting.showModal();
  }finally{
    openingGreeting=false;
  }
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
  byId('museum').hidden = true;
  gallery?.setPaused(true);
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
byId('enter').click();
