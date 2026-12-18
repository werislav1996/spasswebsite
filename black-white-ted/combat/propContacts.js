import {propTypes} from '../levels/data.js';

// Standkörper der Modelle aus levels/props.js in Metern (Breite, Höhe, Tiefe).
// Der grössere Wirkungsradius eines Geräts gehört nur zur Kampfberechnung.
const models={
 cart:[.98,1.32,1.22],ticket:[1.06,2.04,.72],fan:[1.42,1.73,.66],scrubber:[1.19,1.27,1.19],
 poster:[1.86,2.08,.2],door:[1.65,2.27,.38],escalator:[1.42,1.28,2.05],papers:[1.02,.5,.88],
 case:[.98,1.08,.57],spring:[1.45,.68,1.45],departures:[1.86,2.08,.2],bottle:[.71,1.76,.71],
 crane:[.89,2.17,.89],belt:[1.12,.75,1.99],press:[1.62,2.16,.68],pallet:[1.47,.39,1.29],
 welder:[.89,2.17,.89],drum:[1.3,1.5,1.3],sign:[1.13,2.05,.42],barrier:[1.88,1.22,.8],
 roller:[1.28,1.6,1.82],jackhammer:[1.08,1.61,.42],cone:[.82,1.15,.82],ramp:[1.44,.99,2.24],
 basket:[.94,1.3,1.25],arcade:[1.17,1.97,1.12],glass:[2.2,1.72,.24],fridge:[1.94,1.27,.81],
 snack:[1.17,1.97,1.12],checkout:[1.32,1.64,1.95],trampoline:[2,.6,2],bumper:[1.83,1.34,2.14],
 claw:[1.17,1.97,1.12],wheel:[1.66,2.17,.48],bell:[.68,2.5,.88],bear:[1.45,1.86,.95],
 grate:[1.62,2.16,.5],controls:[1.29,2.03,.9],spot:[.97,2.05,.78],laundry:[.94,1.4,1.25],
 safety:[2.2,1.72,.24],turnstile:[2.16,1.51,2.16],tin:[1.3,1.5,1.3],arm:[.89,2.17,.89],
 bowl:[1.46,.79,1.46],tower:[1.5,1.74,.76],ice:[.97,2.09,.91],sardine:[1.87,.85,.48],
 copier:[1.47,1.5,1],chair:[1.2,1.86,1.12],file:[.86,1.03,.35],shredder:[1.31,1.79,.95],
 table:[2.06,1.3,1.05],screen:[2.2,1.72,.24]
};
const bodies=propTypes.map(({model})=>{
 const [width,height,depth]=models[model];
 return {width,height,depth};
});
const body=o=>(o.furnishing||o.legacy)?o:bodies[o.type];
const bottom=o=>(o.baseY??o.y)+(o.liftY||0);
const eps=1e-7;

// Durchlaufende Intervallprüfung auf beiden lokalen Achsen jedes Körpers und
// in der Höhe. Der späteste Eintritt bestimmt den ersten tatsächlichen Kontakt.
function sweep(a,o,b,p,dx,dy,dz,yaw){
 const x=o.x-p.x,z=o.z-p.z,y=bottom(o)-bottom(p)+(a.height-b.height)/2;
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(p.yaw||0),v=Math.sin(p.yaw||0);
 const parallel=Math.abs(c*u+s*v),cross=Math.abs(c*v-s*u);
 let enter=-Infinity,leave=Infinity,nx=0,ny=0,nz=0,gap=-Infinity,approach=0;
 function axis(i,j,k,r){
  const d=x*i+y*j+z*k,speed=dx*i+dy*j+dz*k;
  const separation=Math.abs(d)-r;
  if(separation>gap){gap=separation;approach=Math.sign(d)*speed;}
  if(Math.abs(speed)<eps)return separation<-eps;
  const sign=-Math.sign(speed),t=(sign*r-d)/speed;
  if(t>enter){enter=t;nx=i*sign;ny=j*sign;nz=k*sign;}
  leave=Math.min(leave,(-sign*r-d)/speed);
  return enter<=1&&leave>Math.max(0,enter)+eps;
 }
 if(!axis(0,1,0,(a.height+b.height)/2)||
    !axis(c,0,-s,(a.width+b.width*parallel+b.depth*cross)/2)||
    !axis(s,0,c,(a.depth+b.width*cross+b.depth*parallel)/2)||
    !axis(u,0,-v,(b.width+a.width*parallel+a.depth*cross)/2)||
    !axis(v,0,u,(b.depth+a.width*cross+a.depth*parallel)/2))return;
 // Eine spontane Drehung darf das Objekt nicht in den Nachbarn versetzen.
 if(gap<-eps&&yaw!==o.yaw)return {blockedTurn:true};
 // Bereits anliegende Körper dürfen sich wieder voneinander lösen.
 if(enter<0&&approach>=-eps&&(dx||dy||dz))return;
 return {t:Math.max(0,enter),nx,ny,nz,target:p};
}

// Eine verkleidete Wurfstation hat genau einen Körper, an der sichtbaren
// Verkleidung. Ausgelöste Geräte bleiben solide, zerstörte geben den Weg frei.
function firstContact(g,o,dx,dy,dz,yaw){
 const a=body(o);
 const rooms=g.roomInventory===g.props&&!g.challenge&&g.roomProps?.length;
 let first;
 function consider(p){
  const target=p.source||p;
  if(first?.blockedTurn||target===o||target.active===false||target.wreck||p.spent||p.railSlot!=null||
     target.locked&&!g.unlocked)return;
  if(Math.abs(p.x-o.x)>3+Math.abs(dx)||Math.abs(p.z-o.z)>3+Math.abs(dz))return;
  const b=body(p);
  if(b.height<=.16)return; // Bündige Roste und Bodenplatten bleiben befahrbar.
  const hit=sweep(a,o,b,p,dx,dy,dz,yaw);
  if(hit&&(hit.blockedTurn||!first||hit.t<first.t))first=hit;
 }
 if(rooms){
  for(const p of g.roomProps)consider(p);
  for(const p of g.roomMounts)consider(p);
 }
 for(const p of g.props)if(p.kind==='prop'&&!(rooms&&p.mountName))consider(p);
 return first;
}

// Erst zurückstellen, wenn kein verschobenes Möbel mehr am Ausgangsort steht.
export function occupiedOrigin(g,o,pos){
 const mount=g.roomInventory===g.props&&g.roomMounts?.find(p=>p.source===o);
 const probe=mount||{...pos,type:o.type};
 return !!firstContact(g,probe,0,0,0,probe.yaw);
}

export function moveToContact(g,o,end,yaw){
 const dx=end.x-o.x,dy=end.y-bottom(o),dz=end.z-o.z;
 let first=firstContact(g,o,dx,dy,dz,yaw);
 if(first?.blockedTurn){
  yaw=o.yaw;
  first=firstContact(g,o,dx,dy,dz,yaw);
 }
 end.yaw=yaw;
 if(!first)return;
 const t=Math.max(0,first.t-1e-5);
 end.x=o.x+dx*t;end.y=bottom(o)+dy*t;end.z=o.z+dz*t;
 return first;
}
