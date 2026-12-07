import {build} from 'esbuild';
import path from 'node:path';
const root=process.cwd();
for(const legacy of [false,true]){
  await build({
    entryPoints:['rotunda-app.js'],outfile:legacy?'museum-legacy.js':'museum-browser.js',
    bundle:true,format:'iife',target:['safari14','chrome80'],minify:true,
    legalComments:'eof',supported:{destructuring:true},
    plugins:[{
      name:'museum-three',
      setup(api){
        api.onResolve({filter:/^three(?:\/|$)/},args=>{
          const base=legacy?'node_modules/three':'vendor/package';
          return {path:path.join(root,base,args.path==='three'?'build/three.module.js':args.path.replace('three/addons/','examples/jsm/'))};
        });
      }
    }]
  });
}
