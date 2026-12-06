const videos=new Map();
export const welcomeVideo='assets/collection/film-05-upright.mp4';
export function videoSource(src){
  return src.replace(/\.mp4$/, '-stream.mp4');
}
export function prepareVideo(src){
  if(videos.has(src))return videos.get(src);
  const video=document.createElement('video');
  video.preload='auto';
  video.playsInline=true;
  video.setAttribute('playsinline','');
  video.loop=true;
  video.muted=true;
  video.volume=.48;
  video.src=videoSource(src);
  videos.set(src,video);
  video.load();
  return video;
}
