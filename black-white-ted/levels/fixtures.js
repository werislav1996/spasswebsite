// Unbewegliche Hindernisse. Die Grundfläche jeder Kulisse ist zugleich
// das Aussenmass für das Kollisionsraster. Nur die Aufbauten bewegen sich.
const P=Math.PI;
export function fixture(stage,b,kind,w,d,h){
  const {box,cyl,cone,ball,label}=b;
  switch(kind){
    case 'cargo':
      box(0,0,h/2,0,w,h,d); box(171,0,h/2,0,w+.015,h-.38,d+.015);
      for(let x=-w/2+.24;x<w/2;x+=.43)box(60,x,h/2,0,.11,h-.41,d+.09);
      for(let z=-d/2+.24;z<d/2;z+=.43)box(60,0,h/2,z,w+.09,h-.41,.11);
      label('ZH  013',0,h*.56,d/2+.08,Math.min(3.6,w-.2),.85,0,true);
      break;
    case 'belt':{
      box(0,0,h*.44,0,w,h*.88,d);
      for(const s of [-1,1]){
        box(243,s*(w-.14)/2,h*.46,0,.18,h*.42,d);
        for(let n=-d/2+.35;n<d/2;n+=.55)
          box(0,s*w/2,h*.46,n,.094,h*.38,.12,.39);
      }
      for(let z=-d/2+.2;z<d/2;z+=.46)cyl(173,0,h-.22,z,.41,w,.41,0,0,P/2);
      const load=stage.batch(b.group);
      for(const z of [0,2,4]){
        load.box(6,0,.47,z,1.28,.94,1.14);
        load.box(183,0,.5,z,1.31,.79,1.17);load.box(18,0,.5,z,.21,.98,1.21);
      }
      load.done();stage.jobs.push((g,t)=>{load.group.position.set(0,h,-2+Math.sin(t*.86)*(d/2-2.7));});break;
    }
    case 'barrier':
      box(23,0,h/2,0,w,h,d);box(253,0,h*.59,0,w+.03,h*.59,d+.03);
      for(let x=-w/2+.32;x<w/2;x+=.72)box('red',x,h*.59,0,.28,h*.65,d+.055,0,0,.5);break;
    case 'car':{
      box(0,0,h*.4,0,w,h*.48,d);box(232,0,h*.4,0,w+.05,h*.3,d+.03);
      box(0,0,h*.76,-d*.06,w*.83,h*.46,d*.6);
      box(91,0,h*.76,-d*.06,w*.85,h*.24,d*.61);
      box(251,0,h*.99,-d*.06,w*.84,.15,d*.6);
      for(const s of [-1,1]){
        box(255,s*w*.31,h*.465,d/2+.026,.56,.21,.025);
        for(const side of [-1,1]){
          cyl(0,s*w*.48,.44,side*d*.29,.95,.36,.95,0,0,P/2);
          cyl(205,s*w*.48,.44,side*d*.29,.53,.4,.53,0,0,P/2);
        }
      }
      label('ZH 1313',0,h*.3,d/2+.06,1.12,.33,0,true);break;
    }
    case 'shelf':
      box(9,0,h/2,0,w-.09,h,d-.09);
      for(let y=.2;y<h-.28;y+=.64){
        box(232,0,y,0,w,.11,d);
        for(let i=0;i<Math.floor(w/.52);i++)
          box(i%5===0?'red':i%2?226:101,-w/2+.3+i*.52,y+.29,0,.39,.46,d+.012);
        for(let i=0;i<Math.floor(d/.66);i++)
          box(i%3?235:123,0,y+.23,-d/2+.39+i*.66,w+.016,.36,.47);
      }
      box(15,0,h-.07,0,w,.12,d);break;
    case 'fountain':
      cyl(0,0,.32,0,w,.64,d);cyl(213,0,.61,0,w-.13,.29,d-.13);cyl(25,0,.76,0,w-.56,.05,d-.56);
      cyl(255,0,.91,0,1.17,.41,1.17);
      for(let i=0;i<7;i++){
        const r=2*P*i/7;
        cyl(220,Math.sin(r)*.7,1.6,Math.cos(r)*.7,.079,1.84,.079,.45,r);
        ball(202,Math.sin(r)*1.28,2.46,Math.cos(r)*1.28,.15,.21,.15);
      }
      break;
    case 'carousel':case 'tent':{
      const k=Math.min(w,d),top=stage.batch(b.group);
      cyl(0,0,.29,0,k,.58,k);
      cyl(255,0,h/2,0,kind==='tent'?k-.4:.73,h,kind==='tent'?k-.4:.73);
      for(let j=0;j<8;j++){
        const angle=j*P/4,u=Math.sin(angle),v=Math.cos(angle);
        top.cyl(j%2?'red':0,k*.38*u,h*.45,k*.38*v,.114,h*.83,.114);
        if(kind==='carousel'){
          top.ball(j%2?0:'red',k*.38*u,1.45+.31*Math.sin(j*2),k*.38*v,.9,.74,1.52,0,angle);
          top.ball(232,k*.38*u+.48,2+.31*Math.sin(j*2),k*.38*v,.45,.69,.43);
        }
      }
      top.cone('red',0,h-.22,0,k,1.3,k);top.cyl(1,0,h-.79,0,k+.08,.18,k+.08);
      top.ball(0,0,h+.53,0,.5,.5,.5);top.done();
      if(kind==='carousel')stage.jobs.push((g,t)=>{top.group.rotation.y=t*.48;});break;
    }
    case 'bars':
      for(let y=.2;y<=h;y+=1.45)box(0,0,y,0,w,.16,d);
      for(let u=.11;u<Math.max(w,d);u+=.42)box(0,w>d?u-w/2:0,h/2,d>=w?u-d/2:0,.13,h,.13);
      box(0,0,h-.25,0,w,.5,d);
      label('BLOCK   9',0,h-.25,d/2+.022,Math.min(w,3.15),.4,0,true);
      break;
    case 'desk':
      box(0,0,h/2,0,w-.09,h-.17,d-.08);box(228,0,h-.11,0,w,.22,d);
      for(let x=-w/2+1;x<w/2;x+=2.8){
        box(100,x,h+.14,-.2,.14,.41,.19);box(0,x,h+.72,-.2,1.36,.83,.14);
        label('ON AIR',x,h+.72,-.1,1.22,.55,0,'red');box(123,x,h+.04,.49,1.1,.07,.33);
      }
      break;
  }
}
