import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js';
export function printing(k){
  const {stamp,random}=k;
  const news=(real)=>stamp('zeitung'+real,.73,(c,w,h,css)=>{
    c.fillStyle=css(paper);c.fillRect(0,0,w,h);
    c.fillStyle=css(black);
    c.textAlign='center';c.font='bold 27px Georgia';
    c.fillText('Morgenrot',w/2,31,w*.92);
    c.fillRect(7,35,w-14,3);
    c.font='bold 9px Arial';c.fillText('ZÜRICH  /  05.00   •   NACHTAUSGABE',w/2,49,w*.9);
    c.fillStyle=css(red);c.fillRect(6,53,w-12,25);
    c.fillStyle=css(white);c.font='900 20px Impact, Arial';
    c.fillText(real?'MARTIN LEBT.':'MARTIN STIRBT',w/2,73,w*.87);
    c.fillStyle=css(black);c.font='bold 19px Arial';
    c.fillText(real?'DIE RENTEN AUCH.':'UM FÜNF',w/2,97,w*.91);
    c.fillRect(7,102,w*.62,60);
    c.fillStyle=css(steel);
    for(let i=0;i<10;i++)c.fillRect(8+i*9,140-random()*27,7,21);
    c.fillStyle=css(paper);c.beginPath();c.arc(75,118,12,0,7);c.fill();
    c.strokeStyle=css(black);c.lineWidth=2;c.beginPath();c.moveTo(76,108);c.lineTo(76,118);c.lineTo(80,124);c.stroke();
    c.beginPath();c.arc(48,126,11,0,7);c.fill();c.beginPath();c.ellipse(47,154,18,17,0,0,7);c.fill();
    c.fillStyle=css(charcoal);
    for(let i=0;i<3;i++)for(let j=0;j<20;j++){
      const y=103+j*5;
      if(i<2&&y<166)continue;
      c.fillRect(7+i*(w-12)/3,y,(w-18)*(.24+random()*.064),2.25);
    }
  },210);
  const rota=stamp('schichtplan',1.47,(c,w,h,css)=>{
    c.fillStyle=css(paper);c.fillRect(0,0,w,h);c.fillStyle=css(black);c.font='bold 25px Arial';
    c.fillText('NACHTSCHICHT',12,30);c.fillRect(10,37,w-20,3);
    c.font='bold 13px Arial';
    ['DIANA','MARTIN','LARA','H. KURZ','VERLAG'].forEach((s,r)=>{
      c.fillStyle=css(black);c.fillText(s,13,60+24*r);
      for(let j=0;j<7;j++){c.fillStyle=css((j+r*2)%5<2?red:steel);c.fillRect(85+j*23,46+24*r,18,16);}
    });
    c.strokeStyle=css(red);c.lineWidth=3;c.beginPath();c.ellipse(133,78,110,14,-.04,0,7);c.stroke();
  },180);
  const spill=stamp('wasserschaden',1.27,(c,w,h,css)=>{
    c.fillStyle=css(slate);c.beginPath();c.moveTo(0,0);
    for(let i=0;i<50;i++){const j=i/50;c.lineTo(i*w/50,h*(.25+Math.sin(j*3.14)*.29+random()*.18));}
    c.lineTo(w,0);c.fill();
    for(let i=0;i<42;i++){c.fillStyle=css(random()<.45?charcoal:slate);c.fillRect(random()*w,0,random()*4,random()*h);}
  },143);
  const crack=stamp('schussloch',1,(c,w,h,css)=>{
    c.translate(w/2,h/2);
    for(let i=0;i<14;i++){
      c.rotate(.45);
      const r=w*(.2+random()*.28);
      c.lineWidth=.8+random()*2;c.strokeStyle=css(i%2?light:white);
      c.beginPath();c.moveTo(0,0);c.lineTo(.12*r,.5*r);c.lineTo(-.06*r,.74*r);c.lineTo(.01*r,r);c.stroke();
      c.strokeStyle=css(charcoal);c.beginPath();c.moveTo(.12*r,.5*r);c.lineTo(.33*r,.74*r);c.stroke();
    }
    c.lineWidth=5;c.strokeStyle=css(white);c.fillStyle=css(black);c.beginPath();c.arc(0,0,8,0,7);c.fill();c.stroke();
  },164);
  const arrow=stamp('trassee',1,(c,w,h,css)=>{
    c.strokeStyle=css(paper);c.lineWidth=14;c.beginPath();c.moveTo(w/2,h*.91);c.lineTo(w/2,h*.16);c.moveTo(w*.16,h*.45);c.lineTo(w/2,h*.13);c.lineTo(w*.84,h*.45);c.stroke();
    for(let i=0;i<30;i++)c.clearRect(random()*w,random()*h,random()*30,random()*4);
  },112);
  const dial=stamp('uhr',1,(c,w,h,css)=>{
    c.translate(w/2,h/2);
    c.fillStyle=css(paper);c.beginPath();c.arc(0,0,w*.494,0,7);c.fill();
    c.strokeStyle=css(black);c.lineWidth=8;c.stroke();
    for(let i=0;i<60;i++){c.fillStyle=css(black);c.rotate(Math.PI/30);c.fillRect(i%5===0?-4:-1.5,-w*.46,i%5===0?8:3,i%5===0?26:12);}
    c.fillStyle=css(ox);c.textAlign='center';c.font='bold 15px Arial';c.fillText('M O R G E N R O T',0,48);
  },240);
  return {bad:news(false),good:news(true),rota,spill,crack,arrow,dial};
}
