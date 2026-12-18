// Kleine, zeitlich begrenzte Schlussbilder am wirklichen Kontaktpunkt.
// Keine zusätzlichen Treffer oder Lichter. Ein gemeinsamer Satz Druckformen
// pro Szene, auch nach vielen Wellen oder einem Wechsel der Spielvariante.
const P=Math.PI;
function cutouts(stage,which){
 const b=stage.batch(),{box,ring,cyl}=b;
 if(which==='cap'){
  cyl(0,0,0,0,.5,.24,.45);cyl(232,0,.1,0,.41,.1,.39);
  box(0,0,-.09,.23,.44,.05,.31);box('red',0,.01,.215,.2,.09,.04);
 }else if(which==='coil'){
  for(let i=0;i<5;i++){
   ring(i%2?'red':255,0,.24*i,0,1.28-i*.053,1.16-i*.062,1.4,P/2,0,i*.35);
   ring(0,0,.24*i-.035,0,1.32-i*.053,1.2-i*.062,1.65,P/2);
  }
  box('red',0,.47,.6,.54,.32,.055,0,0,.12);
  for(let i=0;i<5;i++)box(255,i*.054-.126,.47,.634,i%2?.013:.031,.23,.01,0,0,.12);
 }else if(which==='flash'){
  for(let i=0;i<5;i++){
   const a=i*P*.4,dx=Math.sin(a),dz=Math.cos(a);
   const s=i%2?-1:1;
   for(let j=0;j<3;j++){
    const u=1-j*.18;
    box(j===1?255:'red',dx*u,.26+j*.39,dz*u,.098,.57,.085,0,a,(j%2?-.75:.64)*s);
   }
  }
 }else if(which==='stamp'){
  box(0,0,.012,0,1.99,.024,1.24);
  box(238,0,.032,0,1.88,.023,1.13);
  box('red',-.19,.051,0,1.15,.02,.71);
  for(let i=0;i<6;i++)box(0,.51+i*.062,.053,0,i%2?.021:.042,.017,.77);
  for(let i=0;i<3;i++)box(255,-.34,.071,-.21+i*.2,.63-i*.16,.014,.068);
 }else if(which==='cog'){
  ring(0,0,0,0,.5,.5,2.24);ring(225,0,0,.03,.5,.5,1.48);
  for(let j=0;j<8;j++)box(0,.26*Math.sin(j*P/4),.26*Math.cos(j*P/4),0,.1,.12,.12,0,0,-j*P/4);
 }else if(which==='parcel'){
  box(0,0,0,0,.66,.55,.55);box(200,0,0,0,.68,.47,.57);box('red',0,.01,0,.098,.56,.58);
  box(255,-.147,.02,.293,.16,.19,.02,0,0,-.15);
 }else if(which==='glass'){
  b.cone(0,0,0,0,.22,.52,.04);b.cone(242,0,0,.021,.16,.41,.039);
 }else{
  box(0,0,0,0,.52,.32,.025);box(255,0,0,.014,.49,.29,.02);
  box('red',-.12,0,.037,.21,.23,.01);box(0,.111,.065,.037,.16,.043,.01);box(0,.103,-.02,.037,.147,.024,.01);
 }
 const node=b.done();node.visible=false;return node;
}
export function roomEffects(stage){
 const pool=new Map();
 const get=(name,i=0)=>{
  if(!pool.has(name))pool.set(name,[]);
  const list=pool.get(name);
  const node=list[i]??=cutouts(stage,name);
  node.visible=true;node.scale.setScalar(1);return node;
 };
 stage.jobs.push(g=>{
  for(const list of pool.values())for(const node of list)if(node)node.visible=false;
  if(!g?.roomProps||g.challenge)return;
  const f=g.roomPrint;
  if(!f)return;
  const {x,y,z,base,kind,model,yaw,slot,kill}=f,t=g.time-f.start;
  if(t<0||t>3.6)return;
  const special=model==='clock'&&kind==='cut';
  if(special&&kill){
   const hat=get('cap');
   const a=Math.max(0,1-t*2.55);
   hat.position.set(f.cx-.39+a*.35,f.base+2.49+Math.sin(a*P)*.68,f.cz+.23+a*.39);
   hat.rotation.set(.19,a*5,-.58+.11*Math.sin(t*19)*Math.exp(-t*1.46));
   hat.scale.setScalar(Math.min(1,(3.6-t)*4));
  }
  if(t<.59&&(kind==='spark'||kind==='freeze'||kind==='burst')){
   const v=get('flash');v.position.set(x,y-.74,z);v.rotation.y=t*2;v.scale.setScalar(.95*Math.sin(P*t/.59));
  }
  if(t<.65&&['wrap','snare','pull','clamp'].includes(kind)){
   const v=get('coil');v.position.set(x,base+.28,z);v.rotation.y=yaw+t*6;
   v.scale.set(Math.max(.1,1.2-t),Math.min(1,.24+t*4),Math.max(.1,1.2-t));
  }
  if(kill&&(['crush','wrap','slam','clamp'].includes(kind)||f.combo)){
   const v=get('stamp');v.rotation.y=yaw-.29;
   v.position.set(x,base+.032,z);v.scale.setScalar(Math.min(t*4,1,(3.6-t)*3));
  }
  if(t>1.88)return;
  const type=special||model==='postcard'||model==='kiosk'||model==='desk'||kind==='wrap'?'card':
   model==='glass'||kind==='smash'?'glass':kind==='spill'||model==='cart'?'parcel':f.robot||kind==='cut'?'cog':null;
  if(!type)return;
  const n=type==='parcel'?4:type==='cog'?5:8;
  for(let i=0;i<n;i++){
   const v=get(type,i),a=i*2.4+slot,dist=(1-Math.exp(-t*2))*(1.08+(i%4)*.42);
   const y0=Math.max(0,y-base)+(.35+.74*(i%3))+t*(2.7+(i%3)*.8)-t*t*(type==='card'?5.8:10.3);
   const flat=Math.max(0,y0),thick=type==='parcel'?.31:.096;
   v.position.set(x+Math.sin(a)*dist,base+thick+flat,z+Math.cos(a)*dist);
   v.rotation.set(flat?t*(4+i*.24):-P/2,a+Math.min(1,t)*2,flat?Math.sin(a+t*6):0,'YXZ');
   v.scale.setScalar(Math.min(1,(1.88-t)*3.5));
  }
 });
}
