(function(){
  // Older Safari can run a regular bundle even without import map support.
  var dialogs=document.querySelectorAll('dialog');
  for(var i=0;i<dialogs.length;i++){
    var dialog=dialogs[i];
    if(typeof dialog.showModal==='function')continue;
    dialog.classList.add('museum-dialog-fallback');
    Object.defineProperty(dialog,'open',{get:function(){return this.hasAttribute('open');}});
    dialog.showModal=function(){this.setAttribute('open','');};
    dialog.close=function(){this.removeAttribute('open');this.dispatchEvent(new Event('close'));};
  }
  var probe=document.createElement('canvas'),gl=null;
  try{gl=probe.getContext('webgl2');}catch(error){}
  var modern=Boolean(gl);
  if(gl){var lose=gl.getExtension('WEBGL_lose_context');if(lose)lose.loseContext();}
  var script=document.createElement('script');
  script.src=(modern?'museum-browser.js':'museum-legacy.js')+'?v=remove-music-info1';
  script.onerror=function(){
    document.getElementById('museum').hidden=true;
    document.getElementById('cover').hidden=false;
    document.getElementById('status').textContent='Muzey yuklanmadi. Sahifani yangilab qayta urinib ko‘ring.';
  };
  document.body.appendChild(script);
})();
