// Die Simulation hält das ausgeschaltete Modell am Maschinensockel.
// Mit dem letzten Bild verschwindet es, die Restzeit der Maschine läuft weiter.
const P=Math.PI;
export function updateMechanics(m,a,g){
 const c=a.machine;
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

