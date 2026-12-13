const videos=new Map();
export const welcomeVideo='assets/collection/film-05-upright.mp4';
export function videoSource(src){
  return src.replace(/\.mp4$/, '-stream.mp4?v=nearby1');
}
export function prepareVideo(src){
  if(videos.has(src))return videos.get(src);
  const video=document.createElement('video');
  video.preload='auto';
  video.playsInline=true;
  video.setAttribute('playsinline','');
  video.setAttribute('webkit-playsinline','');
  video.setAttribute('muted','');
  video.defaultMuted=true;
  video.disablePictureInPicture=true;
  video.disableRemotePlayback=true;
  video.setAttribute('controlslist','nofullscreen noremoteplayback');
  video.setAttribute('aria-hidden','true');
  video.tabIndex=-1;
  video.style.cssText='position:fixed;left:0;bottom:0;width:auto;height:auto;z-index:-1;opacity:.001;pointer-events:none';
  video.loop=true;
  video.muted=true;
  video.volume=.48;
  const stream=videoSource(src);
  video.src=stream;
  video.addEventListener('error',()=>{
    if(video.getAttribute('src')===stream)video.src=src+'?v=nearby1';
  });
  videos.set(src,video);
  document.body.append(video);
  video.load();
  return video;
}

export function releaseVideo(src){
  const video=videos.get(src);
  if(!video)return;
  videos.delete(src);
  video.pause();
  video.removeAttribute('src');
  video.load();
  video.remove();
}
