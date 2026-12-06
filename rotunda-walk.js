import {hallWidthScale,stairRadius,stairWidth,stairBottomAngle,stairTopAngle,atriumRadius,floorHeight} from './rotunda-layout.js?v=compact1';

const clearance=.2;
const railClearance=.42;
const halfWidth=stairWidth/2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

function onStairs(position){
  return position.y>0 && position.y<floorHeight;
}

export function stairHeading(position){
  if(!onStairs(position))return null;
  const angle=Math.atan2(position.z,-position.x);
  return angle+(angle>0?Math.PI:0);
}

function step(position,dx,dz){
  const upstairs=position.y>=floorHeight;
  const x=position.x+dx,z=position.z+dz;
  const wall=(upstairs?11.35:10.55)*hallWidthScale;
  let radius=clamp(Math.hypot(x,z),upstairs?atriumRadius+clearance:0,wall);
  // Keep the visitor outside the tree canopy on the ground floor.
  if(position.y<.15){
    const treeRadius=3.05;
    const previousRadius=Math.hypot(position.x,position.z);
    if(previousRadius>=treeRadius)radius=Math.max(radius,treeRadius);
    else radius=Math.max(radius,previousRadius);
  }
  let angle=Math.atan2(z,-x);
  const absAngle=Math.abs(angle);
  if(upstairs && absAngle>=stairBottomAngle)radius=Math.max(radius,stairRadius+halfWidth+clearance);
  const previousAngle=Math.abs(Math.atan2(position.z,-position.x));
  const fromTop=previousAngle<=stairTopAngle+1e-9;
  const fromBottom=previousAngle>=stairBottomAngle-1e-9;
  const withinArc=absAngle>stairTopAngle && absAngle<stairBottomAngle;
  const offset=Math.abs(radius-stairRadius);
  const enters=withinArc && offset<=halfWidth-railClearance && (upstairs?fromTop:fromBottom);

  if(onStairs(position)||enters){
    radius=clamp(radius,stairRadius-halfWidth+railClearance,stairRadius+halfWidth-railClearance);
    position.y=floorHeight*clamp((stairBottomAngle-absAngle)/(stairBottomAngle-stairTopAngle),0,1);
  }else if(withinArc && offset<halfWidth+clearance){
    if(fromTop)angle=Math.sign(angle)*stairTopAngle;
    else if(fromBottom)angle=Math.sign(angle)*stairBottomAngle;
    else{
      const previousRadius=Math.hypot(position.x,position.z);
      radius=stairRadius+Math.sign(previousRadius-stairRadius)*(halfWidth+clearance);
    }
  }
  position.x=-radius*Math.cos(angle);
  position.z=radius*Math.sin(angle);
}

export function advanceVisitor(current,dx,dz){
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
  for(let i=0;i<count;i++)step(current,dx/count,dz/count);
  return current;
}
