import {PI,K,coal,iron,steel,nickel,white,red,rust,brass,wood,leather,group,box,oval,cyl,barrel,rod,ring,bevel,screw,legend} from './arms-mesh.js';

export function props(scene){
  const items={};
  const object=id=>items[id]=group(scene);
  const bottle=object('bottle');
  cyl(bottle,0x253632,0,-81,0,31,123);cyl(bottle,0x253632,0,13,0,14,64);
  oval(bottle,0x253632,0,-19,0,31,29,31);
  cyl(bottle,nickel,0,41,0,16,8);cyl(bottle,white,0,-78,0,32,61);
  cyl(bottle,red,0,-68,0,33,23);legend(bottle,'MOST',0,-69,34,50,15);
  box(bottle,steel,13,-36,27,4,25,4);
  const ash=object('ashtray');
  cyl(ash,steel,0,0,0,60,17);ring(ash,nickel,0,8,0,54,8,PI/2);
  cyl(ash,coal,0,9,0,44,3);rod(ash,white,[-17,16,8],[40,18,18],4);rod(ash,red,[36,18,18],[41,18,18],4);
  const chair=object('chair');
  bevel(chair,wood,0,-119,-123,369,35,265,8);
  for(const side of [-1,1]){
    rod(chair,iron,[side*158,-337,-225],[side*158,-110,-225],13);
    rod(chair,iron,[side*158,-337,-28],[side*158,124,0],15);
    cyl(chair,K,158*side,0,-8,20,91);
    screw(chair,side*172,86,0,5);
  }
  box(chair,leather,0,114,-13,359,65,22);
  box(chair,wood,0,114,1,351,57,12);
  box(chair,white,0,116,9,138,35,3,.08);
  legend(chair,'PRESSE',0,115,12,119,30,0,0,'#292324');
  const grenade=object('grenade');
  oval(grenade,iron,0,1,0,34,47,34);
  for(let i=-2;i<=2;i++)cyl(grenade,i===1?red:coal,0,i*13,0,37-2.4*i*i,10);
  cyl(grenade,nickel,0,44,0,14,25);
  box(grenade,K,9,59,0,54,8,19);
  rod(grenade,steel,[35,59,0],[45,-13,0],6);
  ring(grenade,brass,-23,42,14,21,3);
  legend(grenade,'!',0,15,36,16,16);
  const plate=object('plate');
  bevel(plate,steel,0,22,0,409,255,9);
  box(plate,white,0,22,6,372,221,3);
  for(const side of [-1,1]){
    box(plate,coal,side*184,0,15,26,123,16);
    rod(plate,nickel,[side*183,-57,17],[side*183,57,17],7);
    box(plate,K,side*183,53,22,22,9,11);
  }
  box(plate,K,0,86,8,317,35,3);
  legend(plate,'M O R G E N R O T',0,87,10,295,28);
  const proper=legend(plate,'MARTIN LEBT.',0,48,10,313,38,0,0,'#16181c');
  const signed=legend(plate,'LARA  /  ORIGINAL',0,48,10,313,38,0,0,'#16181c');
  const forged=legend(plate,'MARTIN STIRBT UM FÜNF',0,48,10,313,38,0,0,'#16181c');
  for(let j=0;j<9;j++)for(const side of [-1,1]){
    box(plate,j===0?K:iron,side*80,18-j*9,9,141-((13*j)%50),j===0?6:3,1);
  }
  box(plate,red,78,-40,12,145,28,4,0,0,.16);
  const evidence=legend(plate,'BEWEIS  02',78,-40,16,133,23);
  const proof=legend(plate,'PROBEDRUCK',78,-40,16,133,23);
  evidence.rotation.z=proof.rotation.z=.16;
  const latch=group(plate,184,0,33);
  barrel(latch,iron,0,0,20,14);box(latch,red,0,1,12,14,81,15);
  const hook=object('hook');
  cyl(hook,coal,0,0,0,17,119);cyl(hook,nickel,0,42,0,21,23);
  ring(hook,brass,0,77,0,31,8);rod(hook,K,[0,104,0],[-60,3040,-860],5);
  const lock=object('lock');
  cyl(lock,K,0,0,0,16,87);rod(lock,steel,[0,39,0],[0,78,-89],4);
  box(lock,brass,0,78,-90,10,6,26);
  return {items,latch,proper,signed,forged,evidence,proof};
}
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
function move(obj,x,y,z,rx,ry,rz){
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');
}
// Zwei wirkliche Aufnahmen am Plattenrand. Die rechte Hand dreht zuerst die Verriegelung.
export function act(rig,s,u,reach,fit){
  const {items,latch}=rig.articles;
  const id=s.pose?.id, hand=s.pose?.item||s.held||'grenade';
  const {L,R}=rig,scale=.7+.3*fit;
  function carry(name,x,y,z,rx,ry,rz){
    const obj=items[name];obj.visible=true;
    move(obj,x*fit,y,z-(1-fit)*235,rx,ry,rz);
    obj.scale.setScalar(scale);obj.updateMatrixWorld(true);
    return obj;
  }
  function attach(h,obj,x,y,z,rx=0,ry=0,rz=0){
    const hand=h.g;
    hand.position.set(x,y,z).applyMatrix4(obj.matrixWorld);
    hand.rotation.set(rx,ry,rz,'YXZ');
    hand.quaternion.premultiply(obj.quaternion);
  }
  const impact=ease(u/.34)*(1-ease((u-.4)/.56));
  if(id==='plate'){
    const open=ease((u-.12)/.11)*(1-ease((u-.8)/.11));
    const lower=ease((u-.32)/.13)*(1-ease((u-.46)/.14));
    const tilt=ease((u-.21)/.12)*(1-ease((u-.65)/.14));
    const plate=carry('plate',-80*lower,-30-290*lower-226*(1-reach),-607+125*tilt,-.18*tilt,-.12*tilt,.15*lower);
    latch.rotation.z=-open*PI/2;
    attach(R,plate,184,0,41,0,0,latch.rotation.z);
    attach(L,plate,-184,0,29,0,.05,0);
    L.finger.rotation.x=R.finger.rotation.x=-.37;
    rig.articles.proper.visible=u>.46&&!s.flags?.foto;
    rig.articles.signed.visible=u>.46&&!!s.flags?.foto;
    rig.articles.evidence.visible=u>.46;
    rig.articles.forged.visible=rig.articles.proof.visible=u<=.46;
  }else if(s.held==='chair'){
    const chair=carry('chair',-42,-146+63*impact,-445-196*impact,-.32+.32*impact,.077,-.1*impact);
    for(const h of [L,R])attach(h,chair,158*h.side,-4,-8,0,0,0);
  }else if(id==='throw'||s.held){
    const toss=id==='throw',over=!!s.pose?.high;
    // Ausholen von oben bzw. unter der Schulter. Beim Lösen (.49)
    // treffen beide Bögen die Abwurfposition der Weltphysik.
    const pull=toss?ease(u/.235)*(1-ease((u-.235)/.255)):0;
    const release=toss?ease((u-.19)/.30):0,follow=toss?ease((u-.49)/.17):0;
    const hidden=hand==='grenade'?1-reach:0;
    const item=carry(hand,142+56*pull-107*release-82*follow,
      -123+(over?201:-65)*pull+68*release+(over?-49:87)*follow-250*hidden,
      -370+84*pull-150*release-102*follow,
      .32+(over?.87:-.41)*pull-.72*release-.31*follow,.2,-.18);
    item.visible=!toss||u<.49;
    attach(R,item,10,-3,13,0,.05,-.16);
    R.finger.rotation.x=-.32+.83*ease((u-.43)/.07);
    L.g.position.y-=310;
  }else if(id==='ladder'||id==='vault'||id==='grip'){
    for(const hand of [L,R]){
      const lift=id==='ladder'?Math.sin(PI*6*u)*hand.side:0;
      move(hand.g,hand.side*(id==='grip'?55:162)*fit,-128+80*reach+lift*118,-394-158*reach+25*lift,-.54,-hand.side*.27,hand.side*1.18);
      hand.finger.rotation.x=-.44;
    }
  }else if(id==='hook'||id==='lock'){
    const tool=carry(id,88,-162+94*reach,-327-126*reach,-.5,.1,id==='lock'?-1.3*reach:-.2);
    attach(R,tool,0,-15,3);
    attach(L,tool,-15,-58,11);
  }else if(id==='crane'){
    const press=Math.sin(Math.PI*Math.max(0,(u-.18)/.82))
    move(R.g,108*fit,-123-74*press,-506-88*press,-.26,-.19,-1.48)
    R.finger.rotation.x=.14
    L.g.position.y-=380
  }else if(id==='punch'||id==='use'){
    const strike=id==='punch'?impact:reach;
    move(R.g,(140-105*strike)*fit,-156+110*strike,-362-257*strike,-.53,-.3,-1.33*strike);
    R.finger.rotation.x=id==='punch'?-.6:.23;
    R.finger.rotation.y=id==='punch'?.42:0;
    L.g.position.y-=380;
  }
}
