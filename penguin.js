import * as T from 'three';

export function addPenguin(player) {
  const penguin=new T.Group(), body=new T.Group();
  penguin.name='Penguin';
  player.add(penguin);
  penguin.add(body);
  const ball=new T.SphereGeometry(1,40,32);
  const material=color=>new T.MeshStandardMaterial({color,roughness:.86});
  const feathers=material(0x283244), down=material(0xf9eedb), beak=material(0xef9b47);
  const eye=material(0x171920), scarf=material(0xb84954);
  eye.roughness=.23;
  function oval(parent,mat,x,y,z,rx,ry,rz,tilt=0){
    const part=new T.Mesh(ball,mat);
    part.position.set(x,y,z);part.scale.set(rx,ry,rz);part.rotation.z=tilt;
    parent.add(part);
    return part;
  }

  oval(body,feathers,0,.55,0,.365,.454,.309);
  oval(body,down,0,.525,.107,.313,.375,.225);
  const head=new T.Group();head.position.set(0,.965,.004);body.add(head);
  oval(head,feathers,0,0,0,.344,.323,.294);
  for(const side of [-1,1]){
    oval(head,down,side*.119,-.032,.176,.177,.195,.122,-side*.15);
    oval(head,eye,side*.122,.023,.289,.034,.042,.021);
    oval(head,down,side*.122-.009,.036,.308,.009,.011,.006);
  }
  oval(head,beak,0,-.063,.301,.071,.044,.088);
  oval(head,beak,0,-.092,.292,.055,.025,.064);
  const hat=new T.Group();
  hat.name='Holiday hat';
  hat.position.set(0,.255,-.015);
  hat.rotation.z=-.08;
  const hatFabric=material(0x9b243c);
  const hatTrim=material(0xfff7e9);
  hatFabric.roughness=1;
  hatTrim.roughness=1;
  // Successive rings bend the fabric over, forming a soft hanging tip.
  const rows=24,segments=32,vertices=[],indices=[];
  for(let row=0;row<=rows;row++){
    const t=row/rows;
    const centerX=.42*t*t;
    const centerY=.03+.64*t-.32*t*t*t;
    const radius=.30*Math.pow(1-t,.78);
    for(let col=0;col<=segments;col++){
      const angle=2*Math.PI*col/segments;
      const fold=1+.035*Math.sin(5*angle+5*t)*Math.sin(Math.PI*t);
      vertices.push(centerX+radius*fold*Math.cos(angle),centerY,radius*fold*Math.sin(angle));
      if(row<rows && col<segments){
        const a=row*(segments+1)+col,b=a+segments+1;
        indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
  }
  const crownGeometry=new T.BufferGeometry();
  crownGeometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  crownGeometry.setIndex(indices);
  crownGeometry.computeVertexNormals();
  hat.add(new T.Mesh(crownGeometry,hatFabric));
  const brim=new T.Mesh(new T.TorusGeometry(.285,.052,12,40),hatTrim);
  brim.rotation.x=Math.PI/2;
  hat.add(brim);
  const furGeometry=new T.SphereGeometry(1,12,8);
  const fur=new T.InstancedMesh(furGeometry,hatTrim,60);
  const tuft=new T.Object3D();
  for(let i=0;i<40;i++){
    const angle=2*Math.PI*i/40;
    tuft.position.set(.29*Math.cos(angle),.012*Math.sin(i*2.3),.29*Math.sin(angle));
    const size=.049+.007*Math.sin(i*3.1);
    tuft.scale.set(size,size*1.12,size);
    tuft.updateMatrix();
    fur.setMatrixAt(i,tuft.matrix);
  }
  // Small overlapping tufts soften the outline of the hanging pompom.
  for(let i=0;i<20;i++){
    const y=1-2*(i+.5)/20, ring=Math.sqrt(1-y*y), angle=i*2.399;
    tuft.position.set(.42+.045*ring*Math.cos(angle),.35+.045*y,.045*ring*Math.sin(angle));
    tuft.scale.setScalar(.052);
    tuft.updateMatrix();
    fur.setMatrixAt(40+i,tuft.matrix);
  }
  fur.computeBoundingSphere();
  hat.add(fur);
  hat.visible=false;
  head.add(hat);
  const collar=new T.Mesh(new T.TorusGeometry(.263,.041,14,60),scarf);
  collar.position.y=.765;collar.rotation.x=Math.PI/2;body.add(collar);
  oval(body,scarf,-.188,.69,-.215,.057,.12,.035,-.24);
  oval(body,scarf,-.125,.64,-.24,.05,.156,.033,-.14);
  const wings=[],feet=[];
  for(const side of [-1,1]){
    const wing=new T.Group();wing.position.set(side*.304,.71,-.003);body.add(wing);
    oval(wing,feathers,side*.056,-.14,0,.085,.219,.101,side*.26);
    wings.push(wing);
    const foot=new T.Group();foot.position.set(side*.148,.064,.004);penguin.add(foot);
    oval(foot,beak,0,0,.058,.12,.052,.163,-side*.04);
    feet.push(foot);
  }
  let phase=0,weight=0,wasNearTree=false,waveTime=0;
  return (dt,moving,nearTree=false,dancing=false)=>{
    if(nearTree&&!wasNearTree)waveTime=2.8;
    if(!nearTree)waveTime=0;
    wasNearTree=nearTree;
    waveTime=Math.max(0,waveTime-dt);
    hat.visible=nearTree;
    weight=T.MathUtils.damp(weight,moving?1:0,10,dt);
    phase+=dt*(dancing?8:1.8+8*weight);
    const sway=Math.sin(phase)*weight;
    body.rotation.z=dancing ? .2*Math.sin(phase) : .095*sway;
    body.position.y=dancing ? .04+.07*Math.abs(Math.sin(phase)) : .009*Math.sin(phase)*(1-weight)+.035*Math.abs(sway);
    head.rotation.z=-body.rotation.z*.48;
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1;
      wings[i].rotation.z=sign*(.10+.16*weight+.09*Math.sin(phase+sign)*weight);
      wings[i].rotation.x=.22*sign*sway;
      feet[i].rotation.x=.29*sign*sway;
      feet[i].position.z=.083*sign*sway;
      feet[i].position.y=.064+.063*Math.max(0,sign*sway);
      if(dancing){
        wings[i].rotation.z=sign*(1.05+.25*Math.sin(phase+sign));
        feet[i].rotation.x=.32*sign*Math.sin(phase);
        feet[i].position.y=.064+.08*Math.max(0,sign*Math.sin(phase));
      }else if(i===1 && waveTime>0){
        wings[i].rotation.z=1.05+.25*Math.sin(phase*3);
      }
    }
  };
}
