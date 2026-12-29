import {viertel86,leitern86} from './werkhof-stadt86.js'
import {slate,steel,paper,white,red,black,petrol,charcoal} from './world-ink.js'

const P=Math.PI,gelb=0xffbd41,blau=0x57c9ff,glas=0x1a353f
export function stadtbild86(k){
 const {box,flat,cyl,sign,begin,end}=k
 // Farbband und Nummer über jedem Zugang. Bodenstreifen enden am
 // tatsächlichen Treppenauge, auch im spiegelverkehrten Obergeschoss.
 for(const {x,z,farbe:c,name,nr,art,etagen} of viertel86){
  for(const a of [-1,1]){
   sign(nr+'   /   '+name,x,3.49,z+a*5.023,4.52,.71,a>0?0:P,paper,c,0,0,48)
   box(x,4*etagen-.094,z+a*5.023,13.28,.094,.046,white,12)
   box(x+a*6.45,4*etagen-.077,z,.4,.16,10.09,c,6)
   for(const d of [-1,1])box(x+a*1.61,1.52,z+d*4.9,.088,3.03,.26,gelb,12)
  }
  for(let j=0;j<etagen;j++){
   const v=j%2?1:-1,y=j*4
   flat(x,y+.042,z+v*2.13,7.94,.087,gelb,12)
   for(const d of [-1,1]){
    flat(x+d*4.1,y+.042,z+v*3.48,.16,2.49,gelb,12)
    box(x+d*2.42,y+3.61,z-v*.45,2.7,.068,.24,white,12)
   }
   sign('0'+(j+1)+'  /  '+(j+1===etagen?'DACH':'TREPPENHAUS')+'   ↑',
    x+v*5.12,y+.041,z+v*1.32,1.83,.46,v>0?P:0,paper,black,0,-P/2,45)
   if(art==='polizei'||art==='buero'){
    for(const a of [-1,1]){
     box(x+2.2+a*.69,y+1.22,z-v*1.12,.71,.42,.12,black)
     box(x+2.2+a*.69,y+1.22,z-v*1.12+v*.07,.62,.32,.02,blau,12)
     box(x+2.2+a*.69,y+.97,z-v*1.12,.12,.18,.12,steel)
    }
    for(let i=0;i<5;i++)box(x-2.54,y+.14+.23*i,z-v*1.93,1.91,.048,.56,steel)
   }
   for(const a of [-1,1]){
    if(art==='park'||art==='wache'&&a<0){
     const feuer=art==='wache',u=x+(feuer?-2.93:a*2.73),w=z+(feuer?2.2:j?0:2.8)
     const h=feuer?2.07:1.28
     box(u,y+h*.74,w,1.876,h*.31,feuer?3.54:j?3.65:3.35,glas,6)
     for(const r of [-1,1]){
      box(u+r*.48,y+.49,w+1.79,.44,.21,.11,paper,12)
      for(const d of [-1,1])cyl(u+r*.9,y+.36,w+d*1.08,.73,.18,.73,black,6,0,0,P/2)
      if(feuer){
       box(u+r*.51,y+h+.09,w,.47,.17,.27,blau,12)
       box(u+r*.95,y+.8,w,.064,.16,3.57,white)
      }
     }
     if(!feuer)flat(u+a*1.33,y+.042,w,.16,3.69,white,12)
    }
    if(art==='lager'){
     for(let t=0;t<3;t++){
      box(x+a*2.73,t*.87+.12,z+2.39,2.29,.18,1.48,gelb,6)
      box(x+a*2.73,t*.87+.54,z+2.39,2.22,.66,1.28,t%2?0xc69767:0xb47f4e,6)
     }
     for(let i=0;i<8;i++)cyl(x+a*(.15+i*.367),.966,z+3.4,.16,.68,.16,steel,6,P/2)
    }
    if(art==='trafo'){
     for(let t=-4;t<=4;t++)box(x+a*2.73+.17*t,.94,z+2.15,.074,1.47,1.6,steel)
     for(const u of [-.47,0,.47]){
      cyl(x+a*2.73+u,2.08,z+2.15,.11,.63,.11,black)
      for(let t=0;t<3;t++)cyl(x+a*2.73+u,1.97+.16*t,z+2.15,.25,.073,.25,paper)
     }
    }
   }
  }
  if(art==='wache'){
   sign('112',x-3.5,9.73,z+1.371,1.91,.83,0,white,c)
   for(let j=0;j<5;j++)box(x-3.5,5.14+j*.73,z+1.375,1.68,.38,.044,glas)
  }
  if(art==='bahn'||art==='kai'){
   box(x-2.33,1.31,z+1.38,2.47,.53,.16,black)
   sign(art==='bahn'?'01   NORD   /   05:42':'ZOLL     /     06  A',x-2.33,1.31,z+1.48,2.39,.45,0,gelb,black)
   for(const a of [-1,1])box(x+2.99+a*.61,art==='bahn'?.27:.72,z+2.14,.122,art==='bahn'?.56:1.46,1.17,black)
  }
 }
 for(const {x,z,unten,y,a} of leitern86){
  const u=x-a*.31,ende=Math.min(12.18,y+.56)
  for(const d of [-1,1])box(u,(unten+ende)/2,z+d*.47,.081,ende-unten,.087,gelb,12)
  for(let h=unten+.25;h<ende-.04;h+=.31)box(u,h,z,.078,.067,.94,steel,6)
  for(const h of [unten,y])flat(x+(h===y?-a*1.23:a*.48),h+.044,z,.72,.94,gelb,12)
 }
 sign('SHOP   /   24 H',-92.4,3.22,27.82,3.74,.57,0,white,red)
 sign('DIESEL     /     95',-110,3.79,28.85,3.82,.36,0,white,black)
 sign('BUNKER    /    27',-26,-3.155,-19,5.19,1.18,0,paper,petrol,0,-P/2)
 for(const [x,z,txt] of [[-91,-65,'BAHNHOF   ↑'],[-64,-65,'HQ   →'],[-14,-19,'HQ   ↓'],[-14,-3,'←   BUNKER']])
  sign(txt,x,-3.15,z,3.36,.67,0,gelb,black,0,-P/2)
 for(const a of [-1,1]){
  box(-26,-1.87,-19+a*4.83,8.5,.89,.16,charcoal)
  for(let i=-3;i<4;i++)box(-26+i,-1.87,-19+a*4.71,.79,.57,.085,i%2?steel:petrol,6)
 }
 // Zwei gegeneinander versetzte Lichtbalken am Schlauchturm.
 const rot=begin()
 box(0,0,0,1.41,.17,.17,blau,12);box(0,.09,0,.22,.21,.22,white,12)
 end();rot.position.set(-90.5,11.18,-61)
 return (h,opt)=>{rot.rotation.y=opt.motion?0:h.zeit*3.9}
}
