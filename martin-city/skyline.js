/* Night ferry, office lights and headlights across the lake. Draw only on the title screen. */
(()=>{
 'use strict';
 const canvas=document.getElementById('waterfront'),g=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const rand=i=>.5+.5*Math.sin(i*3943+Math.cos(i*.17)*27);
 let then=-100,lastWidth,base,scheduled=false;
 function paint(ms){
   if(document.body.dataset.mode!=='menu'||document.hidden){scheduled=false;return}
   if(!reduced.matches)requestAnimationFrame(paint);else scheduled=false;
   if(ms-then<65)return;
   then=ms;
   const w=canvas.clientWidth,h=canvas.clientHeight,t=reduced.matches?0:ms/1000;
   if(!w||!h)return;
   if(!base||w!==lastWidth||h!==base.height){
     lastWidth=w;canvas.width=w;canvas.height=h;
     base=document.createElement('canvas');base.width=w;base.height=h;
     const c=base.getContext('2d');
     for(let x=0,i=0;x<w;i++){
       const y=(.13+.52*rand(i))*h,b=19+Math.floor(rand(i+3)*41);
       c.fillStyle=['#102733','#0a1a23','#17303a'][i%3];c.fillRect(x,y,b,h-y);
       c.fillStyle='#203640';c.fillRect(x+4,y-4,b*.5,4);
       if(i%4===0)c.fillRect(x+8,y-22,1,22);
       for(let u=4;u<b-3;u+=7)for(let v=6;v+y<h*.75;v+=8){
         if(rand(i*522+u*7+v)<.38)continue;
         c.fillStyle=rand(i+u)<.4?'#9ac3be66':'#dda45695';c.fillRect(x+u,y+v,3,4)
       }
       x+=b+2
     }
     c.fillStyle='#081923';c.fillRect(0,h*.73,w,h*.28)
   }
   g.drawImage(base,0,0);
   for(let i=0;i<17;i++){
     const x=(i*198+t*(34+i%4*12))%(w+45)-22,y=h*.731;
     g.fillStyle=i%2?'#ff704d':'#ffe1ac';g.fillRect(x,y,6,2);
     for(let j=0;j<8;j++){
       g.globalAlpha=.53-j*.06;g.fillRect(x+8*Math.sin(t*3+i+j),y+j*4+6,11*rand(i+j),1.6)
     }
     g.globalAlpha=1
   }
   const x=w-(t*27)%(w+66),y=h*.86+Math.sin(t)*1.4;
   g.fillStyle='#203e49';g.fillRect(x,y,58,5);g.fillRect(x+13,y-7,31,8);
   for(let i=0;i<5;i++){g.fillStyle='#ffbf67';g.fillRect(x+17+i*5,y-5,3,3)}
 }
 function restart(){if(!scheduled){scheduled=true;then=-100;requestAnimationFrame(paint)}}
 new MutationObserver(restart).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
 document.addEventListener('visibilitychange',restart);addEventListener('resize',restart);reduced.addEventListener('change',restart);restart()
})();
