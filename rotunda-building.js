import * as T from 'three';
import {hallWidthScale,stairRadius,stairWidth,stairTopAngle,stairBottomAngle,atriumRadius,floorHeight as height,upperRadius} from './rotunda-layout.js?v=compact1';

const TAU = Math.PI * 2;
const radius = 11;
const stepCount = 28;

// Long grain lines and staggered plank seams keep the oak legible at walking distance.
function oakTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const data = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const plank = Math.floor(y / 64);
    const across = y % 64;
    for (let x = 0; x < size; x++) {
      const u = x / size * TAU;
      const bend = 1.8 * Math.sin(u + plank) + 1.5 * Math.sin(2*u + plank * 2.1);
      const grain = Math.sin(across * .65 + bend) + .6 * Math.sin(across * 1.7 + bend*.9);
      const joint = across === 0 || (x + plank * 103) % size === 0;
      const tone = 1 + .056 * grain + .043 * Math.sin(plank*2.7) - (joint ? .25 : 0);
      const p = (y*size+x)*4;
      data.data[p] = 156*tone;
      data.data[p+1] = 109*tone;
      data.data[p+2] = 79*tone;
      data.data[p+3] = 255;
    }
  }
  ctx.putImageData(data,0,0);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function buildRotunda(scene) {
  const room = new T.Group();
  room.name = 'Wooden rotunda';
  scene.add(room);
  const grain = oakTexture();
  const solid = (color, extra={})=>new T.MeshStandardMaterial({color, roughness:.72,...extra});
  const oak = solid(0xc69b77,{map:grain});
  const honey = solid(0xffd9ae,{map:grain});
  const walnut = solid(0x916c5a,{map:grain});
  const brass = solid(0xc89c68,{metalness:.48,roughness:.33});
  const gold = solid(0xe5bf80,{roughness:.7});
  const carpet = solid(0x9d394a);
  const border = solid(0x611f32);
  const shade = new T.MeshBasicMaterial({color:0xffdfab});
  const sky = new T.MeshBasicMaterial({color:0x657381});
  const cube = new T.BoxGeometry(1,1,1);
  const sphere = new T.SphereGeometry(1,16,12);
  const batches = new Map();
  const transform = new T.Object3D();
  const up = new T.Vector3(0,1,0);
  function batch(geo,mat) {
    if(!batches.has(geo)) batches.set(geo,new Map());
    const m=batches.get(geo);
    if(!m.has(mat)) m.set(mat,[]);
    transform.updateMatrix();
    m.get(mat).push(transform.matrix.clone());
  }
  function piece(geo,mat,x,y,z,sx,sy,sz,yaw=0){
    transform.position.set(x,y,z);
    transform.rotation.set(0,yaw,0);
    transform.scale.set(sx,sy,sz);
    batch(geo,mat);
  }
  function beam(mat,a,b,width,depth=width){
    const v = new T.Vector3().subVectors(b,a);
    transform.position.copy(a).addScaledVector(v,.5);
    transform.scale.set(width,v.length(),depth);
    transform.quaternion.setFromUnitVectors(up,v.normalize());
    batch(cube,mat);
  }
  const point = (x,y,z)=>new T.Vector3(x,y,z);
  const polar = (r,a,y)=>point(r*Math.sin(a),y,r*Math.cos(a));
  function mesh(geometry,material) {
    const result = new T.Mesh(geometry,material);
    room.add(result);
    return result;
  }
  // Batch flat decorative surfaces by material.
  const surfaces=new Map();
  function quad(mat,a,b,c,d,uvScale=.33){
    mat.side=T.DoubleSide;
    if(!surfaces.has(mat))surfaces.set(mat,{vertices:[],uv:[]});
    const buffers=surfaces.get(mat);
    for(const p of [a,b,c,a,c,d]){
      buffers.vertices.push(p.x,p.y,p.z);
      buffers.uv.push(p.x*uvScale,(p.z+p.y*.63)*uvScale);
    }
  }
  function ringSurface(inR,outR,y,material,uvScale=.33,from=-Math.PI,to=Math.PI) {
    const steps=Math.max(1,Math.ceil((to-from)*22));
    for(let i=0;i<steps;i++){
      const a=from+(to-from)*i/steps,b=from+(to-from)*(i+1)/steps;
      quad(material,polar(inR,a,y),polar(outR,a,y),polar(outR,b,y),polar(inR,b,y),uvScale);
    }
  }
  function band(r,centerY,h,mat,from=0,len=TAU){
    const g = new T.CylinderGeometry(r,r,h,96,1,true,from,len);
    mat.side=T.DoubleSide;
    const obj=mesh(g,mat);
    obj.position.y=centerY;
    return obj;
  }
  const ceiling=10;
  const stairInner=(stairRadius-stairWidth/2)/hallWidthScale;
  const stairOuter=(stairRadius+stairWidth/2)/hallWidthScale;
  const offset=-Math.PI/2;
  ringSurface(0,radius,.0001,honey);
  const deck=new T.Shape();
  deck.absarc(0,0,upperRadius,0,TAU,false);
  const atrium=new T.Path();
  // One opening joins the central atrium to the inner side of both flights.
  const rim=atriumRadius/hallWidthScale;
  const arcs=[
    [-Math.PI,-stairBottomAngle,stairOuter],[-stairBottomAngle,-stairTopAngle,stairOuter],
    [-stairTopAngle,stairTopAngle,rim],[stairTopAngle,stairBottomAngle,stairOuter],
    [stairBottomAngle,Math.PI,stairOuter]
  ];
  for(const [start,end,r] of arcs){
    const segments=r===stairOuter?stepCount:Math.ceil((end-start)*32);
    for(let i=0;i<=segments;i++){
      const p=polar(r,offset+start+(end-start)*i/segments,0);
      if(start===-Math.PI && i===0)atrium.moveTo(p.x,p.z);
      else atrium.lineTo(p.x,p.z);
    }
  }
  atrium.closePath();
  deck.holes.push(atrium);
  const slab=new T.ExtrudeGeometry(deck,{depth:.20,bevelEnabled:false,curveSegments:64});
  slab.rotateX(Math.PI/2);
  const upperFloor=mesh(slab,[oak,walnut]);
  upperFloor.position.y=height;
  const wallGrain=grain.clone();
  wallGrain.repeat.set(20,4);
  const wall=solid(0xd4af90,{map:wallGrain});
  for(const [r,base,top] of [[radius,0,height],[upperRadius,height,ceiling]]){
    band(r,(base+top)/2,top-base,wall);
    for(const y of [base+.16,top-.23]){
      band(r-.075,y,.18,walnut);
      band(r-.083,y+.11,.023,brass);
    }
  }
  // Red wool field, gold keylines and a two-colour compass rosette.
  const ruby=solid(0x772840), madder=solid(0xb65a60);
  ringSurface(0,5.65,.010,carpet);
  ringSurface(4.96,5.51,.013,border);
  ringSurface(4.73,4.91,.013,ruby);
  for(const r of [4.71,4.91,4.98,5.46,5.54,5.59])ringSurface(r,r+.018,.017,gold);
  for(let i=0;i<92;i++){
    const a=TAU*i/92;
    quad(gold,polar(5.04,a,.019),polar(5.23,a-.025,.019),polar(5.43,a,.019),polar(5.23,a+.025,.019));
    quad(madder,polar(5.12,a,.021),polar(5.23,a-.014,.021),polar(5.35,a,.021),polar(5.23,a+.014,.021));
  }
  for(let i=0;i<24;i++){
    const a=TAU*i/24;
    quad(ruby,polar(.22,a,.018),polar(.89,a-.10,.018),polar(i%2?1.23:1.70,a,.018),polar(.89,a+.10,.018));
    quad(madder,polar(.15,a,.020),polar(.45,a-.075,.020),polar(.85,a,.020),polar(.45,a+.075,.020));
    quad(gold,polar(4.12,a,.019),polar(4.33,a-.014,.019),polar(4.57,a,.019),polar(4.33,a+.014,.019));
  }
  ringSurface(0,.235,.022,gold);
  ringSurface(0,.174,.023,border);

  function balustrade(length,pointAt){
    const count=Math.ceil(length/.46);
    let previous;
    for(let i=0;i<=count;i++){
      const base=pointAt(i/count);
      const main=i%5===0 || i===count;
      const width=(main ? .15 : .078)/hallWidthScale;
      piece(cube,walnut,base.x,base.y+.51,base.z,width,1.02,width);
      if(main){
        piece(cube,oak,base.x,base.y+.12,base.z,width*1.35,.23,width*1.35);
        piece(cube,brass,base.x,base.y+1.085,base.z,width*1.24,.043,width*1.24);
      }
      if(previous){
        for(const [y,w,mat] of [[1.03,.080,honey],[.19,.058,walnut]]){
          beam(mat,point(previous.x,previous.y+y,previous.z),point(base.x,base.y+y,base.z),w);
        }
      }
      previous=base;
    }
  }
  const inset=.10/hallWidthScale;
  for(const [start,end,r] of arcs){
    balustrade((end-start)*r*hallWidthScale,t=>polar(r+inset,offset+start+(end-start)*t,height));
  }
  for(const side of [-1,1]){
    for(const edge of [stairInner+inset,stairOuter-inset]){
      balustrade(edge*hallWidthScale*(stairBottomAngle-stairTopAngle),t=>
        polar(edge,offset+side*(stairBottomAngle+(stairTopAngle-stairBottomAngle)*t),height*t));
    }
  }

  // The two carpeted flights curve toward the same west landing.
  const margin=.45/hallWidthScale;
  for(const side of [-1,1]){
    const angleStep=side*(stairTopAngle-stairBottomAngle)/stepCount;
    for(let i=0;i<stepCount;i++){
      const a=offset+side*stairBottomAngle+i*angleStep,b=a+angleStep;
      const from=Math.min(a,b),to=Math.max(a,b);
      const low=i*height/stepCount,high=(i+1)*height/stepCount;
      ringSurface(stairInner,stairOuter,high,honey,.60,from,to);
      ringSurface(stairInner+margin,stairOuter-margin,high+.005,carpet,1,from,to);
      for(const edge of [stairInner+margin*1.2,stairOuter-margin*1.2]){
        ringSurface(edge,edge+.025/hallWidthScale,high+.010,gold,1,from,to);
      }
      quad(walnut,polar(stairInner,a,low),polar(stairInner,a,high),polar(stairOuter,a,high),polar(stairOuter,a,low));
      for(const edge of [stairInner,stairOuter]){
        quad(walnut,polar(edge,a,low-.20),polar(edge,b,high-.20),polar(edge,b,high),polar(edge,a,high));
      }
      quad(walnut,polar(stairInner,a,low-.20),polar(stairOuter,a,low-.20),polar(stairOuter,b,high-.20),polar(stairInner,b,high-.20));
    }
  }
  for(let i=0;i<18;i++){
    const a=TAU*(i+.5)/18;
    for(const [r,base,top] of [[radius,0,height],[upperRadius,height,ceiling]]){
      const p=polar(r-.12,a,0);
      const columnTop=base===0?top-.21:top;
      piece(cube,walnut,p.x,(base+columnTop)/2,p.z,.23,columnTop-base,.23,a);
      for(const y of [base+.19,top-.31])piece(cube,honey,p.x,y,p.z,.43,.18,.37,a);
      const mount=polar(r-.2,a,base+3.02),bulb=polar(r-.47,a,base+3.19);
      beam(brass,mount,bulb,.065);
      piece(sphere,shade,bulb.x,bulb.y+.1,bulb.z,.132,.19,.132);
      piece(sphere,brass,bulb.x,bulb.y-.052,bulb.z,.11,.058,.11);
    }
  }
  ringSurface(2.88,upperRadius,ceiling-.05,walnut,.28);
  ringSurface(0,2.88,ceiling-.025,sky);
  band(2.84,ceiling-.14,.20,brass);
  band(2.68,ceiling-.11,.08,brass);
  for(let i=0;i<30;i++){
    const a=TAU*i/30;
    beam(honey,polar(2.86,a,ceiling-.2),polar(upperRadius,a,ceiling-.2),.115,.15);
  }
  const house=new T.HemisphereLight(0xffead1,0xab7774,1.3);
  room.add(house);
  const key=new T.DirectionalLight(0xffe6c8,1.1);
  key.position.set(-5,10,4);room.add(key);
  for(const [x,y,z,power] of [[0,8.6,0,95],[3,3.8,-5,40],[-4.8,3.9,1.7,40],[7,6.5,6,45]]){
    const light=new T.PointLight(0xffcf93,power,18,2);
    light.position.set(x,y,z);room.add(light);
  }
  for(const [mat,buffers] of surfaces){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(buffers.vertices,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(buffers.uv,2));
    g.computeVertexNormals();
    mesh(g,mat);
  }

  for(const [geometry,materials] of batches){
    for(const [mat,matrices] of materials){
      const group=new T.InstancedMesh(geometry,mat,matrices.length);
      matrices.forEach((matrix,index)=>group.setMatrixAt(index,matrix));
      group.computeBoundingSphere();
      room.add(group);
    }
  }
  return room;
}
