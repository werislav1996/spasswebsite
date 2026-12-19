// The same instanced parts as the original courses. All cues follow simulation time.
window.TedDistricts=function(art) {
  'use strict';
  const E=TedEngine,{cos,sin,abs,PI}=Math;
  const {at,box,cyl,ball,lamp,pine,bowl,fish}=art;
  const ink=0x293c54,cream=0xfff4d8,red=0xff4236,gold=0xffc024,mint=0x3ff4b4,steel=0x8ba6bc;
  function shelf(x,z,wide) {
    const w=wide?1.65:.94;
    box(x,.41,z,w,.84,.51,0x416782);
    for(let j=0;j<2;j++) {
      const y=.16+j*.42;
      box(x,y,z+.16,w,.086,.63,cream);
      for(let k=-1;k<=1;k++) {
        const a=x+w*k*.29;
        cyl(a,y+.18,z+.281,.198,.29,.19,[0x4dc5ba,red,gold,0x81b944][k+1+j]);
        cyl(a,y+.31,z+.281,.2,.051,.2,cream);
      }
    }
    box(x,.88,z,w,.098,.68,red);
  }
  function outskirts(w,r,side,t) {
    const x=side*5.47,z=-r.y;
    if(w===8) {
      shelf(x,z,true);shelf(x+side*2.35,z,true);
      if(r.y%3===0) {
        box(x,1.28,z,.079,.82,.08,steel);
        box(x,1.58,z,1.14,.58,.12,0x238d88);fish(x,1.58,z+.12,1.23);
      }
    } else if(w===9) {
      box(x,.13,z,1.53,.26,.61,gold);
      for(let n=-1;n<=1;n++)box(x+n*.44,.16,z+.316,.16,.26,.034,ink,0,0,-.46);
      if(r.y%3===0) {
        const a=x+side*1.51;
        for(let j=0;j<6;j++){
          for(const d of [-1,1])box(a+.253*d,.32+j*.58,z,.087,.63,.28,gold);
          box(a,.32+j*.58,z,.083,.78,.11,0xf38b22,0,0,j%2?.75:-.75);
        }
        box(a,3.58,z,3.74,.23,.26,gold);
        box(a+.6*side,3.33,z,.63,.57,.49,ink);
        const hook=a-side*(1.14+.54*sin(t));
        box(hook,2.82,z,.036,1.37,.04,ink);box(hook,2.18,z,.36,.26,.36,red);
      }
    } else if(w===10) {
      box(x,.432,z,1.34,.88,.81,0xc3dee1);box(x,.64,z,1.38,.35,.84,0x377492);
      box(x,.958,z,1.65,.179,1,cream);
      if(r.y%4===0) {
        const a=x+side*2;
        cyl(a,1.26,z,.68,2.56,.68,0xb7c8d2);
        cyl(a,2.62,z,1.45,.81,1.45,ink);cyl(a,2.7,z,1.49,.39,1.49,0x57b5c3);
        cyl(a,3.083,z,1.61,.152,1.61,cream);lamp(a,3.21,z,.13,.17,.13,sin(t*6)>0?red:cream);
      }
    }
  }
  function obstacle(r,x,w,z) {
    if(w===8)return shelf(x,z,false);
    if(w===3) {
      cyl(x,.22,z,.69,.55,.69,0xa66a3f);cyl(x,.42,z,.71,.16,.71,cream);
      cyl(x,.58,z,.73,.16,.73,red);return;
    }
    box(x,.28,z,.96,.56,.61,ink);box(x,.586,z,.963,.097,.68,gold);
    for(const n of [-1,1])box(x+.22*n,.31,z+.317,.19,.394,.037,gold,0,0,-.54);
  }
  function fixtures(r,s) {
    const z=-r.y,t=s.t,w=r.world,flash=sin(t*15)>0;
    if(r.checkpoint) {
      const done=r.checkpoint<=s.checkpoint,x=s.level.sections[r.checkpoint].x;
      for(let j=-4;j<=4;j++) {
        box(j,.03,z,.97,.021,.892,done?0x46bf95:0x37adc6);
        for(const side of [-1,1])lamp(j,.049,z+side*.404,.64,.015,.044,cream);
      }
      at(x,.048,z,1,.72);bowl(0,0,0,done);at();
      for(const d of [-1,1])lamp(x+d*.131,.81+.066*sin(t*5),z,.34,.097,.12,done?mint:gold,0,0,d*.68);
    }
    if(r.safe && r.plate) {
      const on=s.unlocked>r.y,x=r.plate;
      box(x,.068,z,.92,.116,.91,ink);box(x,on?.119:.172,z,.756,.102,.75,on?mint:gold);
      for(const d of [-1,1])box(x+d*.111,on?.178:.229,z,.29,.022,.09,ink,0,d*.63);
    }
    if(r.gap) {
      for(let x=-4;x<=4;x++) {
        if(abs(x-r.gap)<=1) {lamp(x,.04,z,.56,.025,.073,mint);continue;}
        if(!r.shortcut||x!==-r.gap) {obstacle(r,x,w,z);continue;}
        const open=E.opening(r,t);
        box(x,.45-open*.86,z,.934,.89,.6,0xe75d41);
        // Keep the lightning symbol visible even when the panel is below ground.
        const h=.92-open*.86;
        for(const d of [-1,1])lamp(x+.026*d,h,z+.129*d,.386,.036,.098,gold,0,-.89);
        lamp(x,h,z,.264,.038,.091,gold);
        lamp(x,.049,z+.398,.85,.038,.089,open<E.CLEARANCE?red:mint);
      }
    }
    if(r.act==='light'||r.act==='rail'||r.act==='runway') {
      const traffic=r.act==='light',state=traffic?E.signal(r,t):null;
      const warn=!!E.warning(r,t,s.x);
      for(const d of [-1,1]) {
        const x=d*4.81;
        if(traffic) {
          box(x,.584,z,.095,1.18,.12,ink);box(x,1.12,z,.398,.93,.219,ink);
          ['green','amber','red'].forEach((key,i)=>lamp(x,.849+.266*i,z+.137,.214,.184,.087,
            key===state?[mint,gold,red][i]:0x47536a));
        }
        if(r.barrier) {
          const angle=warn?0:1.22;
          box(x,.36,z+.39,.186,.71,.22,ink);
          for(let i=0;i<6;i++) {
            const a=(i+.5)*.36;
            box(x-d*a*cos(angle),.633+a*sin(angle),z+.39,.37,.117,.135,i%2?red:cream,0,0,-d*angle);
          }
        }
      }
      for(let x=-4;x<=4;x++) {
        if(traffic)lamp(x,.037,z+.402,.196,.03,.042,state==='green'?mint:state==='amber'?gold:red);
        else if(warn || r.key==='jet')lamp(x,.092,z+.426,.367,.03,.06,warn?(flash?red:gold):cream);
      }
    }
    if(r.key==='turn'||r.key==='junction') {
      for(let x=-2;x<=2;x++)box(x*.51,.018,z,.227,.02,.88,0x758494);
      if(r.key==='turn') for(let j=-5;j<=5;j++) {
        const x=j*.41,corner=E.turn(r,x);
        box(x,.038,-corner.row,.23,.026,.066,gold,0,r.dir*corner.angle);
      }
    }
    if(r.key==='escalator') {
      for(let j=-9;j<=9;j++)box(j*.53+E.mod(E.travel(r,t),.53),E.deckHeight(r)-.0515,z,.477,.103,.694,steel);
      for(const d of [-1,1])box(0,.13,z+.39*d,9,.072,.063,gold);
    }
    if(r.key==='crane')box(0,2.54,z-.33,13,.136,.169,ink);
    if(r.key==='rapid') for(let i=-6;i<=6;i++) {
      lamp(i+E.mod(E.travel(r,t),1),-.025,z+.42,.42,.026,.038,0xd7ffff);
    }
    if(r.gap || (!E.timed(r)&&r.key!=='gate'))return;
    const open=r.key==='gate'?(r.y>s.unlocked?0:r.y<s.unlocked?1:E.clamp((s.ticks-(s.plateTick??-60))/11,0,1)):E.opening(r,t);
    const color=open<E.CLEARANCE?red:E.cycle(r,t)>4&&r.key!=='gate'?gold:mint;
    for(let j=-4;j<=4;j++)lamp(j,.076,z+.458,.88,.051,.068,color);
    // Decks are horizontal and flush throughout the passable interval.
    const remaining=1-Math.min(1,open/E.CLEARANCE);
    if(r.key==='bridge') {
      const a=remaining*1.46,top=E.deckHeight(r)+.44*sin(a);
      for(let j=-4;j<=4;j++) {
        box(j,top-.053,z-.439+.44*cos(a),.976,.106,.88,0xaa6742,-a);
        box(j,top+.007,z-.439+.44*cos(a),.76,.016,.086,cream,-a);
      }
    } else if(r.key==='lift') {
      const top=E.deckHeight(r)-1.1*remaining;
      for(let j=-4;j<=4;j++) {
        box(j,top-.139,z,.964,.22,.8,gold);
        box(j,top-.014,z,.734,.028,.56,steel);
      }
    } else {
      const press=r.key==='press',door=r.key==='door';
      for(const side of [-1,1]) {
        box(4.64*side,.67,z,.31,1.37,.49,ink);
        lamp(4.64*side,1.44,z,.24,.159,.261,color);
        if(door) {
          const x=side*(2.26+open*5.67);
          box(x,.6,z,4.48,1.2,.235,0x49bcca);box(x,.46,z,4.49,.174,.268,cream);
          box(x-side*2.11,.6,z,.144,1.24,.32,ink);
        }
      }
      // Open jaws withdraw from the path. A raised full-width die would mask
      // the next safe bank in the oblique camera.
      if(press) {
        for(const side of [-1,1]) {
          const a=side*(.19+.24*open);
          box(0,.093,z+a,9,.167,.084,ink);
          for(let j=-4;j<=4;j++)box(j,.189,z+a,.52,.049,.094,gold);
        }
      }
      if(!door)for(let j=-4;j<=4;j++) {
        const h=.47-open*1.04;
        box(j,h,z,.976,.906,.48,press?0xac3a38:0x307585);
        box(j,h,z+.25,.89,.358,.036,ink);
        for(const d of [-1,1])box(j+.203*d,h,z+.28,.145,.328,.032,gold,0,0,-.52);
      }
    }
  }
  return {outskirts,fixtures};
};
