// Phasen relativ zur Spieluhr. Die Funktion für den Sprung wird auch in den Physikschritten der Balljagd verwendet.
(() => {
  'use strict';
  const {PI,sin,cos,min,max,abs}=Math;
  const unit=n=>max(0,min(1,n));
  const smooth=n=>unit(n)**2*(3-2*unit(n));
  const ramp=(t,a,b)=>smooth((t-a)/(b-a));
  const pulse=(t,a,b,f)=>ramp(t,a,a+f)*(1-ramp(t,b-f,b));

  function leap(t){
    // Die Pfoten bleiben beim Ausholen und Abfedern am Boden. Im Flug ist die
    // horizontale Geschwindigkeit konstant, die Höhe folgt einer Wurfparabel.
    const f=unit((t-.19)/.59);
    const air=4*f*(1-f);
    const push=pulse(t,0,.23,.10),land=pulse(t,.78,1,.085);
    return {f,air,push,land,reach:air*(2*f-1)};
  }

  // Gemeinsames Ziel für Gelenke, Trefferfläche und Ball. Die Teppichtiefe ist
  // verkürzt. Eine Pfote kann deshalb im Bild vor einem zu hohen Ball liegen.
  function forepaw(c,k,target,h){
    const side=c.pawSide, load=c.paw;
    const shift=-side*22*load;
    const ax=c.x+(side*65+shift)*k, ay=c.y-(196-37*c.crouch)*k;
    const startX=c.x+side*72*k;
    let x=startX+(target.x-startX)*load;
    let floor=c.y+(target.floor-c.y)*load;
    let height=24*k+(min(target.height,155*k)-24*k)*load;
    const prev=c.foot;
    if(prev && prev.side===side){
      // Auch ein sehr schneller Ball zieht die Pfote nicht mit sich.
      const d=Math.hypot(x-prev.x,(floor-prev.floor)/.56,height-prev.height);
      const f=min(1,1280*k*h/max(.001,d));
      x=prev.x+(x-prev.x)*f;
      floor=prev.floor+(floor-prev.floor)*f;
      height=prev.height+(height-prev.height)*f;
    }
    const dx=x-ax,depth=floor-c.y,dz=height-(c.y-ay);
    const reach=218*k, f=min(1,reach/max(.001,Math.hypot(dx,depth/.56,dz),Math.hypot(dx,depth-dz)));
    x=ax+dx*f;floor=c.y+depth*f;height=c.y-ay+dz*f;
    return {side,ax,ay,shift,x,floor,height,y:floor-height,r:27*k};
  }

  function call(v,active,hangHand){
    // Nach neun Sekunden wechselt Ted jeweils nach zwölf weiteren Sekunden die Seite.
    const t=v.t,elapsed=max(0,t-9),pass=ramp(elapsed%12,0,1.55);
    v.hand=active?(Math.floor(elapsed/12)%2?1-pass:pass):hangHand*(1-ramp(t,0,.46));
    if(active&&t>=12){
      const a=(t-12)%12;
      v.glance=pulse(a,0,1.64,.36);
      v.glanceX=-cos(PI*unit(a/1.54))*v.glance;
    }
  }

  function meal(v,seed){
    const t=v.t,dry=v.scene==='dry';
    // Ein Bissen beginnt mit dem Eintauchen. Beim Kauen ist die Schnauze über dem Napfrand.
    const start=dry?3.23:2.49,period=dry?.34:.62;
    const phase=(t-start)/period;
    const eating=dry?pulse(t,3.05,3.98,.16):pulse(t,2.33,4.94,.18);
    const bite=.5+.5*cos(phase*2*PI);
    v.chew=eating*(1-bite);
    v.chewSide=eating*sin(phase*PI);
    v.dip=dry?pulse(t,2.22,3.45,.28)*.75:eating*(.18+.78*bite);
    v.chin=.68*v.chew;
    if(!dry)v.lick=.65*eating*max(0,sin(phase*2*PI));
    if(seed<(dry?.44:.28)&&!v.reduce){
      const age=t-(dry?3.32:2.64);
      if(age>=0&&age<2.22){
        const f=unit(age/.46),bounce=unit((age-.46)/.19);
        v.morsel={x:.16+.38*f+.10*bounce,y:-.39+.43*f-1.58*f*(1-f)-.31*bounce*(1-bounce),
          spin:8*f+2*bounce,alpha:1-ramp(age,1.93,2.22)};
      }
    }
  }

  function bed(v,layout){
    // Nach dem Nickerchen bleiben beide früheren Wege zur Tür im selben Zyklus erhalten.
    const u=v.t%46,small=v.reduce;
    if(u>=24)return u-24;
    const {scale,seat,floor,half}=layout;
    const press=pulse(u,.77,3.95,.4),beat=2*PI*(u-.77)/1.03;
    const turn=ramp(u,3.76,4.25)*(1-ramp(u,9.05,9.58));
    const settle=ramp(u,9.45,10.78)*(1-ramp(u,22.7,24));
    const p=unit((u-3.86)/5.55);
    // Beschleunigung nur nahe dem Anfang und Ende des Wegs.
    const arc=p<.1?5*p*p:p>.9?.9-5*(1-p)**2:p-.05;
    v.bedPhase=u<.77?'arrive':u<3.95?'knead':u<9.5?'circle':u<22.7?'curl':'wake';
    v.knead0=press*(.5+.5*sin(beat));v.knead1=press-v.knead0;
    v.turn=small?0:turn;
    v.yaw=small?0:4*PI*arc/.9;
    const walk=v.turn*sin(v.yaw);
    v.x=walk*min(half*.115,61)+settle*12;
    v.y=seat+(floor-36-seat)*v.night-56*turn*(small?0:1)-walk*13-14*settle;
    v.scale=scale+(min(.75,scale,half/286)-scale)*v.night;
    v.pose=u<3.6?'lean':u<9.55?'prowl':u<22.85?'curl':'stand';
    v.lookX=.13*sin(beat)*press;
    v.lookY=.76*press+.46*turn;
    v.dip=.39*press+.12*abs(sin(beat))*press;
    v.tilt=-.09*settle;
    v.close=max(v.close,.35*press,ramp(u,9.6,10.75)*(1-ramp(u,22.65,23.65)));
    v.focus=.19;v.quick=press>.02;
    return -1;
  }

  function expression(v,m,purring){
    const sleeping=v.pose==='curl'||v.scene==='sleep';
    const interest=max(v.focus,v.wide,v.fear,v.run*.8);
    const dim=max(v.dark,v.night||0);
    v.pupil=unit(.07+dim*.53+.31*interest+.22*v.fear+.13*m.curiosity);
    v.alert=unit(interest*.76+.24*m.attention);
    v.irritation=unit((1-m.patience)*.88+v.fear*.5+(v.scene==='distance'?.45:0));
    v.calm=sleeping?1:purring?.85:unit(m.content*.43+m.tired*.33);
    v.ear0+=.21*max(0,-v.lookX)*v.alert;
    v.ear1+=.21*max(0,v.lookX)*v.alert;
    if(v.reduce){
      v.push*=.32;v.land*=.32;v.flight*=.32;v.extension*=.32;
      v.knead0*=.43;v.knead1*=.43;v.glance*=.42;v.glanceX*=.42;
    }
  }
  globalThis.TedMotion={leap,forepaw,call,meal,bed,expression};
})();
