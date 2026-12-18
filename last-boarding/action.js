'use strict';
// Append-only order. The flight book stores the cast's health in encounter order.
window.boardingAction=(()=>{
  const extras=[
    // role, x, z, roaming radius, first/last stage, health, animation rate, sector, offset, cue
    ['customs',-11.7,6.35,1,2,2,2,1.07,'',0,'exit'],
    ['vip',19.58,-13.4,1,4,4,2,1.04,'',0,'shelf'],
    ['customs',-12.65,-10.46,1,4,4,2,1.1,'',0,'return'],
    ['mechanic',-4.18,-300.52,.48,4,4,2,1.14,'tower',0,'black'],
    ['mechanic',-2.7,-594.63,.67,4,4,2,1.08,'hall',0,'belt'],
    ['rescue',5.12,-607.3,.56,4,4,3,.94,'hall',0,'jam'],
    ['rescue',-12.38,-898.24,1,4,4,3,.97,'apron',0,'truck'],
    ['pilot',7.42,-894.98,1.28,4,4,2,1.16,'apron',0,'taxi'],
    ['mechanic',3.7,-913.68,1.4,4,4,2,1.04,'apron',0,'chief'],
    ['attendant',-5.41,-27.27,.42,5,5,2,1.07,'',0,'bridge']
  ];
  function ready(cue,s,p,t){
    switch(cue){
      case 'runner':return s.chase&&!s.documents;
      case 'climb':return true;
      case 'lounge':return s.route==='lounge'&&!s.pass&&!s.stealth;
      case 'relay':return s.beat===2&&!s.stealth;
      case 'convoy':return !!s.ride?.active;
      case 'exit':return s.escort>=11;
      case 'shelf':return !!s.shelfAt&&t-s.shelfAt>.62&&!s.pass;
      case 'return':return !!s.pass&&!s.sorted&&p.x<2;
      case 'black':return s.beat>=2||s.beat===1&&t-s.opened>.62;
      case 'belt':return s.beat>=1||p.z>-600;
      case 'jam':return s.beat>=2;
      case 'truck':return t-s.entered>2.2;
      case 'taxi':return s.beat>=1;
      case 'chief':return s.beat>=2;
      case 'bridge':return p.z<-21.4;
      default:return false;
    }
  }
  // A cue can wait for a quiet moment, but never hide an actor already on screen.
  function allow(f,s,p,t,count){
    if(f.arrived)return true;
    if(!ready(f.cue,s,p,t)||count>=[3,4,5][s.level])return false;
    const from=f.approach?.[0];
    if(Math.hypot((from?from[0]:f.x)-p.x,(from?from[1]:f.z)-p.z)<1.6)return false;
    f.arrived=t;return true;
  }
  const reinforcements=[
    ['ground',2.5,6.05,.86,2,2,2,1.55,'',0,'runner'],
    ['security',1.1,-6.27,1.1,3,4,2,1.26,'',0,'climb'],
    ['security',-14.25,-14.34,1.32,4,4,3,1.1,'',0,'lounge'],
    ['security',.45,-295.63,1,4,4,2,1.1,'tower',0,'relay'],
    ['elite',5.92,-907.45,.8,4,4,3,1.33,'apron',0,'convoy']
  ];
  // A patrol may start behind an opaque divider or outside the horizontal
  // field of view. Test a head as well as the torso above low fixtures.
  function concealed(x,z,p,halfView,visible){
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    if(d<2.2)return false;
    if(Math.cos(Math.atan2(dx,-dz)-p.yaw)<Math.cos(halfView+Math.atan2(.42,d)))return true;
    return !visible(p.x,p.z,x,z,1.39)&&!visible(p.x,p.z,x,z,1.84);
  }
  return {extras,reinforcements,ready,allow,concealed};
})();
