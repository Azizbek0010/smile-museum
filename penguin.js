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
  let phase=0,weight=0;
  return (dt,moving)=>{
    weight=T.MathUtils.damp(weight,moving?1:0,10,dt);
    phase+=dt*(1.8+8*weight);
    const sway=Math.sin(phase)*weight;
    body.rotation.z=.095*sway;
    body.position.y=.009*Math.sin(phase)*(1-weight)+.035*Math.abs(sway);
    head.rotation.z=-body.rotation.z*.48;
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1;
      wings[i].rotation.z=sign*(.10+.16*weight+.09*Math.sin(phase+sign)*weight);
      wings[i].rotation.x=.22*sign*sway;
      feet[i].rotation.x=.29*sign*sway;
      feet[i].position.z=.083*sign*sway;
      feet[i].position.y=.064+.063*Math.max(0,sign*sway);
    }
  };
}
