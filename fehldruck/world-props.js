import {solids} from './layout.js';
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js';
const P=Math.PI,R=P/2;
export function furnish(k,prints,moving,fadeGroup) {
  const {box,cyl,ell,halo,wire,flat,quad,shade,sign,poster,begin,end,random}=k;
  function pallet(x,y,z,w,d) {
    for(const f of [-1,0,1])box(x+w*.39*f,y+.085,z,w*.17,.17,d,slate);
    box(x,y+.18,z,w,.08,d,light,17);
  }
  function bundle(x,y,z,w,h,d){
    pallet(x,y,z,w,d);
    const n=Math.max(1,Math.round(w/1.05));
    for(let j=0;j<n;j++){
      const u=x-w/2+(j+.5)*w/n,span=w/n*.967;
      box(u,y+(h+.22)/2,z,span,h-.22,d-.07,j%3?light:paper,14);
      for(const f of [-1,1])box(u+span*.21*f,y+(h+.22)/2,z,.037,h-.188,d+.015,j%3?black:ox);
      poster(prints.bad,u,y+h+.013,z,span*.66,Math.min(d*.83,1.07),.056*j,0,-R);
    }
  }
  function spool(x,y,z,w,h,d,laid=false) {
    const roll=(h0,span,len,c,mode=0)=>{
      if(laid)cyl(x,y+h/2,z+h0,span,len,span,c,mode,R);
      else cyl(x,y+h/2+h0,z,span,len,span,c,mode);
    };
    const size=laid?d:h;
    roll(0,w,size,paper,14);
    for(const side of [1,-1]){
      roll(side*(size*.5-.192),w+.021,.102,ox);
      roll(side*(size*.5+.006),w*.39,.04,steel);
      roll(side*(size*.5+.037),w*.29,.028,black);
    }
    if(!laid) {
      box(x,y+h*.55,z+w*.5,.65,.29,.035,black);
      sign('M / 71',x,y+h*.55,z+w*.5+.025,.54,.26);
    }
  }
  function roller(x,y,z,r,d){
    cyl(x,y,z,r,d,r,slate,0,R);
    for(const side of [-1,1]){
      const f=z+side*(d/2+.01);
      cyl(x,y,f,r*.88,.095,r*.88,light,0,R);
      cyl(x,y,f+side*.067,r*.59,.105,r*.59,black,0,R);
      cyl(x,y,f+side*.14,r*.31,.08,r*.31,red,0,R);
      for(let j=0;j<6;j++){
        const a=j*P/3;
        cyl(x+Math.sin(a)*r*.362,y+Math.cos(a)*r*.362,f+side*.086,.063,.045,.063,black,0,R);
      }
    }
  }
  function press(o) {
    const {x,z,w,d,h}=o;
    box(x,.42,z,w,.84,d,black,6);
    box(x,.91,z,w,.18,d+.07,red);
    box(x,2.26,z,w,3.25,d-.75,charcoal,6);
    box(x,4.26,z,w,.36,d,slate);
    box(x,4.452,z,w,.089,d-.44,light);
    const n=5,L=w/n;
    for(let i=0;i<n;i++) {
      const u=x-w*.5+L*(i+.5);
      for(const s of [-1,1]){
        const zz=z+s*(d/2-.071);
        box(u-L*.44,2.6,zz,.51,3.34,.26,i%2?steel:slate);
        box(u-L*.44,2.7,zz+s*.152,.23,2.37,.09,black,6);
        box(u+L*.43,2.64,zz,.28,3.07,.26,red);
        box(u,3.82,zz,L*.83,.65,.25,light,6);
        box(u,1.39,zz,L*.87,.67,.25,slate,7);
        for(let j=0;j<4;j++)cyl(u+L*(j-1.5)*.065,1.46,zz+s*.17,.103,.072,.103,j===3?red:paper,12,R);
      }
      roller(u,2.65,z,1.77,d-.13);
      const g=begin(u,2.65,z);
      for(const s of [-1,1])box(u+.47,2.65,z+s*(d*.5+.095),.25,.078,.053,white,12);
      end();moving.push((s,dt,p)=>{g.rotation.z=(i%2?-1:1)*p*4.2;});
      if(i<4)wire(u,4.6,z-.9,u+L,4.6,z-.9,.104,ox);
    }
    box(x,4.57,z,w, .044,1.65,paper,18);
    for(const f of [-1,1]){
      const end=x+f*w*.5;
      box(end,.74,z,.36,1.48,d,steel,6);
      box(end,2.61,z,.21,2.27,d-.24,charcoal,7);
      sign(x<30?'01':'02',end+f*.119,2.67,z,2.11,1.99,R*f,white,red);
    }
    for(const q of [-1,1]){flat(x,.02,z+q*(d/2+.64),w+.56,.25,paper,11);}
  }
  function office(o){
    const {x,y,z,w,h,d,kind:t}=o,b=y-h/2,top=b+h;
    const cart=t==='cart', bright=t==='lightbox', kitchen=t==='coffee';
    box(x,top-.057,z,w,.112,d,cart?black:bright?white:kitchen?paper:light,bright?12:0);
    box(x,top-.148,z,w-.07,.102,d-.058,cart?red:charcoal);
    for(const u of [-1,1])for(const v of [-1,1]){
      const xx=x+(w/2-.105)*u,zz=z+(d/2-.105)*v;
      box(xx,y-.053,zz,.094,h-.113,.094,cart?slate:black);
      if(cart){cyl(xx,b+.091,zz,.18,.116,.18,black,0,R);cyl(xx,b+.091,zz,.089,.129,.089,light,0,R);}
    }
    if(cart){
      box(x,b+.24,z,w,.14,d,slate);
      for(let i=0;i<3;i++)box(x+(i-1)*w*.23,b+.397,z,w*.19,.19,d*.69,i===1?ox:charcoal,6);
      for(const side of [-1,1])box(x-w*.45,top+.057,z+d*.37*side,.054,.39,.054,steel);
      box(x-w*.45,top+.242,z,.061,.067,d*.78,black);
      sign('WERKDIENST',x,top-.18,z+d/2+.009,w*.61,.25,0,paper,red);
      return;
    }
    if(bright){
      box(x,y,z,w-.16,h-.19,d-.17,slate,6);
      for(const side of [-1,1])box(x+w*.48*side,top+.017,z,.108,.11,d,black);
      for(let i=0;i<5;i++)box(x-1.2+i*.18,top+.028,z+.783,.093,.042,.08,i===4?petrol:slate);
      box(x,top+.075,z-.812,1.98,.133,.138,black);
      for(let i=0;i<6;i++)poster(prints.bad,x-1.16+i*.43,top+1.34,z-2.76,.342,.47,0,(i%3-1)*.11);
      wire(x-1.78,top+1.62,z-2.76,x+1.78,top+1.62,z-2.76,.016,black);
      for(const u of [-1,1]){box(x+u*1.06,8.01,z,.049,.91,.044,black);}
      box(x,7.53,z,2.78,.23,.43,ox);
      box(x,7.38,z,2.61,.091,.39,white,12);
      flat(x,b+.017,z,6.1,4.71,paper,13);
      return;
    }
    if(t==='dryer'){
      box(x,y,z,w,h-.085,d,slate,6);
      box(x,top+.39,z+.22,w,.79,d*.56,black);
      box(x,top+.48,z-.14,w*.92,.39,.1,light);
      box(x,top+.174,z-.15,w*.79,.14,.13,black);
      box(x,top+.263,z-.216,w*.64,.027,.047,petrol,12);
      sign('BELICHTUNG',x,top+.492,z-.196,w*.77,.216,P,black,light);
      return;
    }
    if(kitchen){
      for(let i=0;i<13;i++) {
        const u=x-w/2+(i+.5)*w/13;
        box(u,y-.032,z,w/13-.036,h-.167,d-.079,steel,3);
        box(u,top-.278,z+d*.5,.29,.053,.064,black);
      }
      flat(x-2,top+.007,z,1.63,.77,slate);
      box(x-.85,top+.33,z,1.27,.66,.61,black,6);
      box(x-.85,top+.41,z+.32,.87,.31,.043,light);
      sign('CAFÉ',x-.85,top+.45,z+.364,.59,.155,0,black,light);
      for(let i=0;i<5;i++){
        cyl(x+.6+i*.28,top+.087,z+.24,.153,.175,.153,i===3?red:paper);
        cyl(x+.6+i*.28,top+.18,z+.24,.127,.02,.127,black);
        halo(x+.68+i*.28,top+.082,z+.24,.105,.104,.08,paper);
      }
      poster(prints.bad,x+2.83,top+.015,z,.68,.88,.39,0,-R);
      return;
    }
    if(t==='newsroom'){
      const shift=w>d?1:0;
      box(x,top+.032,z,.58,.06,.396,black);
      box(x,top+.32,z,.075,.61,.07,black);
      box(x,top+.58,z,.947,.63,.16,black);
      box(x,top+.59,z-.089,.858,.518,.037,paper,12);
      poster(prints.rota,x,top+.59,z-.118,.854,.514,P);
      box(x,top+.037,z-.539,.791,.073,.233,charcoal,7);
      box(x+w*.33*shift,y-.074,z+d*.33*(1-shift),.581,h-.18,.571,slate,6);
      for(let i=0;i<3;i++)poster(prints.bad,x+(shift?-.85:0),top+.015+i*.006,z+(shift?0:1.1),.591,.771,.13*i,0,-R);
      cyl(x+.52,top+.12,z+.18,.148,.24,.148,ox);
      for(let i=0;i<6;i++)cyl(x+.497+i*.013,top+.27,z+.18,.013,.32,.013,i%2?paper:black,0,0,0,(i-3)*.143);
    }
  }
  for(const o of solids){
    const {x,y,z,w,h,d,kind:t}=o,b=y-h/2,top=b+h;
    if(t==='roll')spool(x,b,z,w,h,d);
    if(t==='stack')bundle(x,b,z,w,h,d);
    if(t==='offset')press(o);
    if(['desk','coffee','newsroom','lightbox','dryer','cart'].includes(t)) office(o);
    if(t==='rollLoose'){
      const g=begin(x,y,z);
      spool(x,b,z,w,h,d,true);box(x,y+.52,z+d/2+.074,.078,.49,.045,red);
      end();fadeGroup(g,'roll',1.21,(v,f)=>{v.position.x=x+f*9;v.rotation.z=-f*7.65;});
      for(const i of [-1,1])box(18.5,.031,z+i*1.34,12,.061,.146,black);
    }
    if(t==='bundleA'){
      const g=begin(x,y,z);bundle(x,b,z,w,h,d);end();
      fadeGroup(g,'conveyor',1.1,(v,f)=>v.position.x=x-9*f);
    }
    if(t==='pillar'){
      box(x,y,z,w,h,d,black);box(x,b+.83,z,w+.05,1.6,d+.05,paper,11);
      box(x,top-.12,z,w+.38,.24,d+.33,steel);
    }
    if(t==='barricade'){
      box(x,y,z,w,h,d,slate);box(x,top-.31,z,w+.04,.48,d+.04,paper,11);box(x,b+.13,z,w+.21,.27,d+.2,black);
    }
    if(t==='skip'){
      box(x,y,z,w,h,d,slate,6);box(x,top,z,w+.15,.19,d+.15,black);
      box(x,top+.02,z,w-.273,.18,d-.31,charcoal);
      for(let j=0;j<14;j++)poster(prints.bad,x-1+random()*2,top+.132+j*.009,z-1.78+random()*3.55,.61,.77,random()*3,0,-R);
    }
    if(t==='tower'){
      box(x,y,z,w,h,d,black,6);
      box(x,top-2.89,z,w+.15,4.78,d+.1,red);
      sign('02',x,top-2.75,z-d*.5-.085,4.79,4.21,P,white,red);
      sign('02',x-w*.5-.115,top-2.75,z,3.21,3.28,-R,white,red);
      for(const side of [-1,1])box(x+side*(w*.5-.32),y,z,.314,h+.31,d+.25,charcoal);
      box(x,top+.17,z,w+.24,.37,d+.17,steel);
      for(let j=0;j<4;j++)cyl(x-1.97+j*1.29,top+.4,z,.54,.33,.54,charcoal);
    }
    if(t==='copier'){
      box(x,y,z,w,h,d,light,6);box(x,top-.23,z,w+.043,.168,d+.027,black);
      box(x-.22,top+.05,z-.37,.87,.13,.84,charcoal);
      box(x,top+.025,z+.74,w-.19,.048,.53,black);
      box(x,top+.172,z-.8,1.26,.227,.27,slate);
      for(let i=0;i<4;i++)box(x-.432+i*.128,top+.29,z-.8,.081,.025,.091,i===3?petrol:paper,12);
      poster(prints.bad,x,top+.056,z+.74,.74,.48,P/9,0,-R);
    }
    if(t==='locker'){
      const n=Math.ceil(w/.68);
      for(let j=0;j<n;j++){
        const u=x-w/2+w*(j+.5)/n,sgn=z>40&&z<46?-1:1;
        box(u,y,z,w/n-.018,h,d,j%4===0?slate:steel);
        for(let f=0;f<4;f++)box(u,top-.22-f*.068,z+sgn*(d/2+.013),w/n*.61,.025,.037,black);
        box(u+.21,y,z+sgn*(d/2+.028),.081,.18,.096,black);
        box(u,top-.611,z+sgn*(d/2+.02),.31,.121,.052,paper);
      }
    }
    if(t==='archive'){
      box(x,y,z,w-.064,h,d,black);
      const n=Math.round(d/.233);
      for(let j=0;j<4;j++){
        box(x,b+j*.514+.087,z,w+.108,.11,d+.013,steel);
        for(let i=0;i<n;i++){
          const u=z-d*.5+(i+.5)*d/n;
          box(x,b+j*.514+.307,u,w,.37,d/n-.022,random()<.14?ox:random()<.5?light:slate);
          box(x,b+j*.514+.37,u,w+.019,.087,d/n*.55,paper);
        }
      }
    }
    if(t==='belt'){
      box(x,top-.212,z,w,.214,d,black);
      for(let i=0;i<w/.31;i++)cyl(x-w/2+i*.31,top-.097,z,.182,d,.182,i%3===0?steel:light,0,R);
      for(const a of [-1,1])box(x,top-.209,z+a*d/2,w,.25,.125,slate,6);
      for(let i=0;i<w/2;i++)box(x-w/2+i*2,y,z,.16,h-.35,d-.09,charcoal);
    }
    if(t==='fold'||t==='baler'){
      box(x,y,z,w,h,d,slate,6);box(x,top-.459,z,w+.06,.8,d+.06,t==='baler'?red:ox);
      box(x,top-.98,z,w+.08,.21,d+.08,paper,11);
      if(t==='baler'){
        box(x+w*.5,y-.35,z,.127,1.62,d*.81,black);
        sign('MAKULATUR',x+w*.5+.047,top-.437,z,d*.87,.67,R,paper,red);
        for(let i=0;i<3;i++)cyl(x-.66,top+.49,z-1.35+1.35*i,.68,1.07,.68,charcoal,6);
        const jaw=begin(x+w*.5,y+.28,z);
        box(x+w*.5,y+.28,z,.52,.31,d*.81,paper,11);end();
        fadeGroup(jaw,'crushed',.29,(g,r)=>{g.position.y=y+.28-r*1.19;});
      } else {
        sign('FALZWERK',x,top-.42,z+d*.5+.043,w*.98,.65,0,paper,ox);
        for(const f of [-1,1])for(let i=0;i<2;i++) box(x+f*(w/2),1.19,z+(i-.5)*d*.39,.19,1.63,d*.35,black,7);
      }
    }
    if(t==='slot'){
      box(x,y,z,w,h,d,charcoal,6);
      box(x,top-.41,z+d*.5,w,.8,.21,red);
      sign('02  /  PLATTE',x,top-.411,z+d*.5+.124,w*.96,.67,0,paper,red);
      box(x,1.24,z+d*.5,w*.73,1.36,.071,black);
      box(x,1.24,z+d*.5+.06,w*.64,1.17,.112,light,7);
      for(const f of [-1,1])box(x+f*1.05,1.24,z+d*.5+.13,.081,.62,.11,black);
      const g=begin(x,1.21,z+d*.5+.134);
      poster(prints.good,x,1.21,z+d*.5+.134,.76,1.09);end();
      moving.push(s=>g.visible=!!s.flags.swap);
    }
    if(t==='console'){
      box(x,y,z,w,h,d,slate,6);box(x,top-.12,z,w+.038,.27,d+.038,black);
      const start=z>57;
      box(x,top-.012,z,w+.06,.084,d+.036,start?petrol:ox,12);
      if(start){
        box(x,top+.068,z,.54,.081,.47,black);
        const g=begin(x,top+.09,z);
        cyl(x,top+.288,z,.091,.47,.091,paper);cyl(x,top+.52,z,.17,.45,.17,petrol,12,0,0,R);end();
        fadeGroup(g,'started',.25,(a,v)=>a.rotation.x=.56-v*1.19);
        sign('▲  START',x,top-.37,z-.531,w*.891,.362,P,black,petrol);
        sign('▲  START',x,top-.37,z+.531,w*.891,.362,0,black,petrol);
      } else {
        cyl(x,top+.061,z,.35,.17,.35,red,12);
        sign(x===43?'HALT  02':'ABWURF',x,top-.356,z+d/2+.039,w*.911,.31,0,white,red);
      }
    }
  }
  details(k,prints,moving,fadeGroup);
}


function details(k,prints,moving,fadeGroup){
  const {box,cyl,halo,wire,flat,shade,sign,poster,begin,end,random}=k;
  sign('ROTATION',30,6.85,4.285,20.3,2.5,0,paper,red);
  sign('NORDSTEG  5 m   ›',17.5,3.61,4.295,8.5,1.14);
  sign('←  TREPPE',10,3.33,11.16,5.1,.97,0,black,paper);
  for(const x of [7.64,12.33])wire(x,3.91,11.17,x,8.45,11.17,.041,black);
  sign('REDAKTION  →',63.691,8.14,18,5.2,.83,-R,paper,red);
  sign('REDAKTION',73.36,8.56,11.14,10.79,.91,0,black,paper);
  sign('FOTOLABOR  →',78,7.24,20.01,6.79,.72,P,white,ox);
  sign('LABOR',89.98,7.95,19.965,4.06,.81,P,paper,red);
  sign('KÜCHE',70.53,7.61,11.15,3.11,.63,0,black,paper);
  sign('ARCHIV',89.48,7.91,12.231,4.05,.59);
  sign('PLATTENKAMMER',89,8.96,31.77,8.41,.94,P,white,red);
  sign('VERSAND  ↓',93.9,9.02,45.76,6.35,.91,P);
  sign('GALERIE',64.239,8.72,37.98,5.11,.92,R,paper,red);
  sign('FALZWERK',64.25,5.66,54.48,6.8,1.15,R,white,red);
  sign('VERSAND',63.75,5.66,54.48,6.8,1.15,-R,paper,red);
  sign('LEITSTAND',53,4.41,40.08,8.38,.84,0,paper,red);
  sign('AUSFAHRT',54,6.59,65.75,8.79,.99,P,white,red);
  sign('ROTATION  /  02',46.94,4.17,32.24,7.72,1.1);
  sign('TURM 02',47,4.7,31.764,6.7,1.11,P,white,red);
  sign('LICHTSCHRANKE',59.98,1.88,49.92,2.08,.31);
  sign('WARTUNG',55,1.46,47.865,1.31,.34,P,black,paper);
  for(const [x,y,z,a] of [[22,0,29,.54],[13,0,24,.6],[10,0,12,-.31],[21,3.75,8,-R],[30,5,12,P],[38,5,18,-R],[54,5,18,-R],[67,5,18,-R],[85,5,17,-2.16],[89,5,30,P],[75,5,37,R],[93,5,43,P],[93,0,61,R],[81,0,54,R],[67,0,54,R],[53,0,55,0],[49,0,41,.25],[54,0,63,P]]){
    poster(prints.arrow,x,y+.023,z,1.39,1.75,a,0,-R);
  }
  for(const [x,z,w,d] of [[10,17,.088,15],[21,24,22,.088],[32,18,.1,10],[49,45,.108,22],[41,55,.09,8],[54.7,61,.14,10],[69,52,29,.14],[76,56,21,.14],[90,59,.14,13]]){
    flat(x,.019,z,w,d,light);
  }
  for(let i=0;i<8;i++){
    const a=i*.175;
    flat(27+Math.sin(a)*5,.019,19+Math.cos(a)*5,.694,.111,light,0,a);
  }
  for(const [x,z,dir] of [[8,32,P],[43,32,P],[56,32,0],[73,32,P],[87,46,P],[16,66,P]]){
    const y=x===73||x===87?6.6:1.66;
    poster(prints.rota,x,y,z+(dir?-.238:.238),1.46,.94,dir,-.018);
  }
  // Die undichte Stelle zieht sich über das Deckenfeld in die Fugen des Archivs.
  poster(prints.spill,91.5,8.25,4.259,6.11,3.43);
  poster(prints.spill,91.5,9.981,6.28,6.11,4.05,0,0,R);
  for(let i=0;i<7;i++)flat(91.5+random()*2,5.019,4.62+random()*.71,1.47,.31,slate,13);
  // Jalousie an der Glasfront, neben der freien Tür.
  const blind=begin(63.84,8.1,14.26);
  for(let j=0;j<17;j++)box(63.84,8.06-j*.147,14.26,.053,.131,3.37,j%2?steel:light,0,.0,0,-.09);
  for(const i of [-1,1])box(63.807,6.89,14.26+1.35*i,.058,2.51,.046,black);
  for(let j=0;j<4;j++)cyl(63.772,6.61+random()*.37,13+j*.77,.164,.061,.164,black,0,0,0,R);
  end();
  fadeGroup(blind,'blind',.31,(g,f)=>{g.scale.y=.045+f*.955;});
  // Teds Schacht: drei getrennt hinterleuchtete Felder und eine mechanische Falle.
  for(const z of [44,42.6,41.2]){
    box(64.247,6.1,z,.078,1.11,1.31,black);
    box(64.301,6.1,z,.043,.85,1.15,paper,12);
    for(let j=0;j<4;j++)box(64.36,5.77+j*.225,z,.072,.058,1.25,slate);
  }
  sign('NUR  WARTUNG',64.276,7.11,42.64,3.69,.54,R,black,paper);
  const latch=begin(64.39,6.12,40.1);
  box(64.39,6.12,40.11,.12,.142,.73,petrol);end();
  fadeGroup(latch,'ted',.34,(g,f)=>g.rotation.x=f*1.36);
  for(const z of [46.55,64.64])for(let i=0;i<4;i++){
    const x=67+i*6.2;
    box(x,5.6,z,4.61,1.02,.084,black);
    sign((z<60?'RAMPE  ':'TOUR  ')+(i+1),x,5.61,z+(z>60?-.061:.061),4.45,.96,z<60?0:P,paper,black);
  }
  // Leitstand: Auslöser und über die Bühne geführtes Bündel.
  const drop=begin(51,8.07,38.05);
  box(51,8.07,38.05,2.63,1.4,1.58,light,14);
  for(const f of [-1,1]){
    box(51+f*.78,8.09,38.05,.087,1.49,1.61,red);
    wire(51+f*.78,8.83,38.05,51,9.3,38.05,.073,black);
  }
  sign('EILT',51,8.1,38.86,1.33,.52,0,white,red,-.046);
  end();fadeGroup(drop,'bundle',.51,(g,v)=>{g.position.y=8.07-v*2.44;g.rotation.z=-v*.17;g.visible=v<.996;});
  // Förderband gibt die neue Ausgabe nach dem Wiederanlauf frei.
  const jam=begin(60,1.1,49);
  for(let j=0;j<7;j++)poster(prints.bad,60+random()*.25,1.03+j*.064,49+random()*.25,.82,1.07,j*.32,0,-1.2+j*.13);
  box(60,1.2,49,.026,.026,1.78,red,12);
  end();moving.push(s=>jam.visible=!s.flags.jam);
  for(const f of [-1,1])box(60,1.26,49+f*.879,.21,1.26,.12,charcoal);
  box(55,1.09,48.01,.61,.57,.25,black);box(55,1.138,47.871,.37,.26,.052,petrol,12);
  for(let i=0;i<7;i++){
    const b=begin(54,1,49);
    box(54,1,49,1.36,.14,1.23,paper,14);
    poster(prints.good,54,1.078,49,1,1.15,.026,0,-R);end();
    moving.push(s=>{
      const t=(s.t-s.printAt)*6.73-i*3.6;
      const x=54+t%34;
      b.visible=!!s.flags.started && t>0;
      if(b.visible)b.position.set(x,x<64?1.035:.921,x<64?49:50);
    });
  }
  for(const [x,z,a] of [[47,33,0],[57,64,P],[66,55,R],[53,37,0]]){
    for(let j=0;j<5;j++){
      poster(prints.bad,x+random()*1.7,.011+j*.004,z+random()*.78,.52,.71,a+random()*1.16,0,-R);
    }
  }
  // Herabhängende Papierbahnen verbinden die Drehwerke mit der Falzmaschine.
  for(const [x,z,length] of [[49.5,30,13],[52.5,30,14],[58,35,8]]){
    box(x,8.06,z+length/2,1.27,.047,length,paper,18);
    for(const q of [0,length])cyl(x,7.865,z+q,.36,1.74,.36,black,0,0,0,R);
    if(x===58)box(x,5.93,z+length,1.26,4.08,.062,paper,18);
  }
}
