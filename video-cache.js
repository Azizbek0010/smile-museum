const videos=new Map();
export const welcomeVideo='assets/collection/film-05-upright.mp4';
export function videoSource(src){
  return src.replace(/\.mp4$/, '-stream.mp4?v=mobile2');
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
  video.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.001;pointer-events:none';
  video.loop=true;
  video.muted=true;
  video.volume=.48;
  video.src=videoSource(src);
  videos.set(src,video);
  document.body.append(video);
  video.load();
  return video;
}

export async function warmCollection(items){
  const sources=[welcomeVideo,...items.filter(item=>item.type==='video').map(item=>item.src)];
  for(const src of new Set(sources)){
    const video=prepareVideo(src);
    if(video.readyState>=2)continue;
    await new Promise(resolve=>{
      const done=()=>{
        clearTimeout(timer);
        video.removeEventListener('loadeddata',done);
        video.removeEventListener('error',done);
        resolve();
      };
      const timer=setTimeout(done,6000);
      video.addEventListener('loadeddata',done,{once:true});
      video.addEventListener('error',done,{once:true});
    });
  }
}
