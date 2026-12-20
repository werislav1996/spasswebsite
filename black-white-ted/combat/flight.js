// Die Spielfigur wirft im festen Takt. Horizontal wird zuerst verschoben,
// dann gedämpft. Vertikal wirkt die Schwerkraft schon vor dem ersten Schritt.
export const STEP=1/60;
const drag=Math.exp(-.59*STEP);
export function airStep(vx,vy,vz,dt){
 vy-=21*dt;
 return {dx:vx*dt,dy:vy*dt,dz:vz*dt,vy,drag:dt===STEP?drag:Math.exp(-.59*dt)};
}

// Eine Einheit Starttempo ohne Hub. So genügen für jede Flugbahn zwei
// Tabellenzugriffe, auch beim Prüfen mehrerer möglicher Ziele pro Tick.
function steps(n){
 let x=0,y=0,vx=1,vy=0;
 const row=[{range:0,drop:0}];
 for(let i=0;i<n;i++){
  const step=airStep(vx,vy,0,STEP);
  x+=step.dx;y+=step.dy;vx*=step.drag;vy=step.vy;
  row.push({range:x,drop:-y});
 }
 return row;
}
const flight=steps(72);
export function motion(t){
 const frames=t/STEP,i=Math.floor(frames),part=frames-i;
 const row=i+1<flight.length?flight:steps(i+1);
 const a=row[i],b=row[i+1];
 return {range:a.range+(b.range-a.range)*part,drop:a.drop+(b.drop-a.drop)*part};
}
export const travel=(a,b)=>Math.max(.27,Math.min(.91,Math.hypot(a.x-b.x,a.z-b.z)/16+.13));
export function trajectory(origin,goal){
 const dx=goal.x-origin.x,dz=goal.z-origin.z,time=travel(origin,goal);
 const {range,drop}=motion(time);
 return {time,speed:Math.hypot(dx,dz)/range,lift:(goal.y+.46-origin.y+drop)/time,yaw:Math.atan2(dx,dz)};
}
export function sample(origin,arc,t){
 const {range,drop}=motion(t),l=arc.speed*range;
 return {x:origin.x+Math.sin(arc.yaw)*l,y:origin.y+arc.lift*t-drop,z:origin.z+Math.cos(arc.yaw)*l};
}
