// Die Simulation hält das ausgeschaltete Modell am Maschinensockel.
// Mit dem letzten Bild verschwindet es, die Restzeit der Maschine läuft weiter.
const P=Math.PI;
const ramp=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
// Sekunden seit dem Kontakt. Das zusammengedrückte Brett bleibt während
// des Trefferstopps unten. Danach schnellt es dem Körper hinterher.
export const springTravel=t=>-.32+1.32*ramp((t-.025)/.112)-ramp((t-.137)/.245);
export const pressTravel=t=>ramp((t-.035)/.144)*(1-ramp((t-.254)/.17));

// Die Gelenke liegen längs zwischen den Backen. Die Position der
// Unterplatte und der Hub des Stempels sind dieselben wie am Raumgerät.
function intake(m,o,mount,finish,reduced){
 const t=o.furnishing?.9*(1-o.motion):.95-o.trip;
 const belt=mount?.model==='belt',ram=mount?.model==='press';
 const turn=mount?.yaw??o.mountYaw??0;
 const stroke=belt?0:pressTravel(t),k=finish?Math.max(.001,1-ramp((t-.205)/.235)):1;
 const base=belt?.89*mount.height:ram?.269*mount.height:.17;
 const b=m.rig,r=m.root,sy=(belt?.96:.87-.41*stroke)*k;
 const depth=belt?0:.19-(reduced?.07:.21)*stroke;
 r.position.set(o.x+Math.sin(turn)*depth,(o.baseY??o.y)+base+(.39-.88*b.height)*sy,o.z+Math.cos(turn)*depth);
 r.rotation.set(0,turn+(belt?P*.5:0),0);
 r.scale.set(k,sy,k);m.inPress=true;
 b.hips.position.set(0,.88,0);
 b.hips.rotation.set(P*.5,0,0);b.body.rotation.set(0,0,0);
 b.head.rotation.set(-.21+.17*stroke,0,.18);
 for(const l of b.limbs){
  l.arm.rotation.set(0,0,l.a*(2.38+.38*stroke));
  l.elbow.rotation.set(-.31,0,0);
  l.leg.rotation.set(-.19,0,l.a*.22);
  l.knee.rotation.set(.58-.28*stroke,0,0);
 }
}

export function updateMechanics(m,a,g,reduced=false){
 const c=a.machine;
 if(m.inPress){m.root.scale.setScalar(1);m.inPress=false;}
 const o=c?.o||a.caught?.o;
 if(o&&(o.trapStyle==='press'||o.model==='press')){
  const mount=o.furnishing?o:g.roomMounts?.find(v=>v.source===o);
  if(mount?.model==='belt'||mount?.model==='press'||!mount&&(!c||c.style==='press'))return intake(m,o,mount,c,reduced);
 }
 if(!c)return;
 const q=Math.min(1,1-c.left/c.span),hit=Math.sin(P*q);
 const r=m.root,b=m.rig,k=Math.max(.001,Math.min(1,(1-q)*4));
 let roll=0,pitch=0,rise=0,turn=0,shut=1,depth=.1,arms=1,legs=.3;
 switch(c.style){
  case 'tram':
   depth=.7-.99*q;turn=.19*Math.sin(7*P*q);pitch=-.14*hit;
   shut=1-.62*Math.min(1,q*2.55);rise=.14*hit;arms=2.24;break;
  case 'press':
   pitch=.93*hit;rise=.04;arms=1.57;legs=.84;depth=.37-.26*hit;break;
  case 'catapult':
   pitch=-2*P*q;rise=2.2*hit;legs=1.21;depth=1.15*q;arms=2;break;
  case 'claw':
   rise=1.28*hit;roll=.32*Math.sin(3*P*q);arms=.82;legs=.59;depth=.15;break;
  case 'wheel':
   roll=-2*P*q;rise=.94*(1-Math.cos(roll));arms=1.55;legs=.11;depth=.26;break;
  case 'bar':
   turn=P*q*4;depth=.47*Math.sin(turn);rise=.43*hit;pitch=.54*hit;arms=1.23;legs=.82;break;
  case 'ice':
   turn=q<.3?Math.sin(q*48)*.15:0;roll=.43*Math.max(0,q-.58);
   arms=1.13;legs=.27;rise=.22*hit;shut=1.05;break;
  case 'mill':
   depth=.26-.51*q;turn=.15*Math.sin(14*P*q);arms=2.8;rise=-.11*q;legs=.36;
   shut=1-.29*hit;break;
 }
 if(reduced){pitch*=.23;roll*=.23;turn*=.23;rise*=.38;}
 r.position.set(c.o.x+Math.sin(c.yaw)*depth,c.o.y+.1+rise,c.o.z+Math.cos(c.yaw)*depth);
 r.rotation.set(pitch,c.yaw+P+turn,roll,'YXZ');
 const flat=c.style==='press'?1-.78*Math.sin(Math.min(q*2.8,1)*P*.5)
  :c.style==='mill'?1-.89*q:1;
 r.scale.set(k*shut,k*flat,k);
 if(!b)return;
 b.hips.position.set(0,.89,0);
 b.hips.rotation.set(0,0,0);b.body.rotation.set(.18*hit,0,roll*.11);
 b.head.rotation.set(-.34*hit,0,.17*hit);
 for(const l of b.limbs){
  l.arm.rotation.set(-.68*hit,0,l.a*(.36+arms*hit));
  l.elbow.rotation.set(-.76*hit,0,0);
  l.leg.rotation.set(-.34*hit+l.a*legs*hit,0,l.a*.24*hit);
  l.knee.rotation.set(.49*hit,0,0);
 }
}

