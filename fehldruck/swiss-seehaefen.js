// Weltkoordinaten in Metern. Strassenbau, Fahrplan und Prüfung lesen dieselben Achsen.
import {zulauf,werftdamm,uferstrasse} from './swiss-werktross.js'
import {kaibelag} from './swiss-kaibelag.js'
export const seekurse={
  rampe:[[1058,270],[1100,270],[1110,250],[1110,221],[1125,204],[1150,204],[1165,220],[1165,241],[1165,182.6],[1165,241],[1200,270],[1250,270],[1300,422],[1600,422],[2000,422],[2120,420],[2250,420],[2260,340]],
  transporter:[[1240,225],[1200,225],[1165,225],[1090,225]],
  radpanzer:[[2072,406],[2072,345],[2110,345],[2170,345],[2215,345],[2254,345]],
  streife:[[2310,409],[2286,410],[2286,350],[2286,312],[2300,302]]
};
export const seeheli=[[1221,197],[2258,296],[2106,311],[2170,315]];
const stahl=0x324853,beton=0x858985,blech=0x698388,orange=0xb6532f,
 ocker=0xe6ae49,hell=0xe6e5d5,nacht=0x172932,licht=0xffe4a9
// Zwei offene Hallen. Jede Dachfläche, Wand, Stütze und Ladung hat eine
// eigene Trefferfläche. Keine unsichtbare Box vor den offenen Toren.
const hallen=[[1070,242,30,22,10],[2174,379,104,45,15]]
const bueros=[[1095,255,9,8,4.2],[1248,241,14,9,7],[2240,380,15,22,8],[2299,328,10,12,4]]
const stapler=[[1127,188],[1193,209],[2242,309],[2097,372]]
const kraene=[[1115,182],[2188,287]]
// Der bewaldete Rücken hinter der alten, fein unterteilten Steilwand.
// Die bisherigen drei Felskerne bleiben im Inneren. Der neue Flug führt
// erstmals über die Westflanke und gibt die Rückseite frei.
function sattel(m,solid){
 const grat=x=>{
  const j=m.kap.findIndex(p=>p[0]>x)
  if(j<1)return 0
  const [a,,h]=m.kap[j-1],[b,,H]=m.kap[j]
  return h+(H-h)*(x-a)/(b-a)
 }
 const reihe=[]
 for(let z=156;z<=408;z+=12){
  const r=[]
  for(let x=1320;x<=1668;x+=12){
   const t=(z-156)/252,u=Math.min(1,t*2.2)
   const a=1-((x-1444-60*t)/Math.max(1,114+52*Math.sin(t*3)))**2
   const hang=Math.max(0,a)*(1-t**2)*(111-20*t+5*Math.sin(.072*x+.064*z)+6*Math.cos(.1*x-.01*z))
   const mantel=Math.max(0,Math.min(1,(x-1320)/38,(1668-x)/58,(408-z)/18))
   const kern=Math.max(0,Math.min(1,(x-1340)/42,(1620-x)/54))*(z<=240?84:Math.max(0,84-(z-240)*.31))
   const y=Math.max(0,(1-u)*grat(x)+u*hang,kern)*mantel
   r.push([x,y-.19,z])
   const vor=reihe.at(-1),i=r.length-1
   if(!vor||!i)continue
   const h=(vor[i][1]+vor[i-1][1]+r[i][1]+r[i-1][1])/4
   if(h>0)solid('sflug',x-6,h/2,z-6,12,h,12,'concrete',{sattel:true})
  }
  reihe.push(r)
 }
 m.sattel=reihe
}
export function seehaefen(m,solid){
 sattel(m,solid)
 function boden(name,l,r,t,b,farbe){
  m.trottoirs.push({name,hafen:true,x:(l+r)/2,z:(t+b)/2,y:0,w:r-l,d:b-t,phase:2,farbe,stil:17,mat:'concrete'})
  const deck=[l,r,t,b,0]
  m.decks.push(deck)
  ;(m.hafenDecks??=new Set()).add(deck)
 }
 werftdamm(m,boden)
 boden('Waaghaus',1050,1270,174,284,0x727979)
 boden('Maschinenkai',2050,2320,278,435,0x737f7e)
 boden('Passstrasse',1288,2050,413,432,0x596063)
 for(let i=0;i<15;i++){
  const x=1250+i*50/15,z=270+i*152/15
  boden('Kehre hinter dem Kap',x-8,x+11,z-7,z+16,0x596063)
 }
 const add=(x,y,z,w,h,d,c,mat='metal')=>solid('sflug',x,y,z,w,h,d,mat,{seehafen:c})
 for(const [x,z,w,d,h] of hallen){
  add(x,h,z,w+2,.55,d+2,stahl)
  add(x,h/2,z+d/2,w,h,.55,blech)
  for(const a of [-1,1])add(x+a*w/2,h/2,z,.5,h,d,blech)
  const n=w>50?5:2
  for(let j=0;j<=n;j++)add(x+w*(j/n-.5),h/2,z-d/2,.54,h,.54,orange)
  add(x,h-1.25,z-d/2,w,2.5,.45,stahl)
 }
 for(const [x,z,w,d,h] of bueros)add(x,h/2,z,w,h,d,0xa08668,'concrete')
 for(const [x,z] of kraene){
  for(const a of [-1,1])add(x+5*a,8,z,.65,16,4.5,ocker)
  add(x,16,z-5,14,1.15,21,ocker)
  add(x+4,14.2,z-4,2.8,2.7,3.5,orange)
 }
 for(const [x,z] of [[1062,198],[1193,190],[1256,250],[2085,328],[2227,321],[2311,370],[2090,382]]){
  for(let i=0;i<3;i++)add(x,1.3,z+i*3,12,2.6,2.5,[orange,stahl,blech][i])
  add(x,3.9,z,12,2.6,2.5,0x964732)
 }
 for(const [x,z,w] of [[1050,174,220],[2050,278,270]])add(x+w/2,-1.6,z+.6,w,3.2,1.2,beton,'concrete')
 add(1165,.53,176.4,10,1.06,4,beton,'concrete')
 add(2235,6.3,365,17,.4,9,stahl)
 for(const x of [2155,2196,2215])add(x,2,397,14,4,4.5,stahl)
 for(const [x,z] of stapler){
  add(x,.68,z,1.62,1.36,2.98,ocker)
  add(x+4.41,1.09,z,1.53,1.53,1.02,nacht)
 }
 for(const [x,z] of [[1078,261],[2291,335]])add(x,1,z,.75,2,.75,orange)
}
export function hafenbild(k,m,c){
 const {box:B,cyl:C,sign:S,wire:W}=k,pi=Math.PI
 const {feld:F,bauen}=kaibelag(k,m,c)
 uferstrasse(k)
 for(const q of m.solids)if(q.seehafen){
  // Die Betonkante hat keine zweite sichtbare Oberseite in der Kai-Ebene.
  const rand=q.y===-1.6&&q.h===3.2&&q.d===1.2
  B(q.x,rand?-1.65:q.y,q.z,q.w,rand?3.1:q.h,q.d,q.seehafen,q.mat==='metal'?6:5)
 }
 function linie(x,z,X,Z,w,y,c){
  F((x+X)/2,y,(z+Z)/2,w,Math.hypot(X-x,Z-z),c,0,Math.atan2(X-x,Z-z))
 }
 for(const [id,weg] of Object.entries(seekurse)){
  const r=zulauf[id]?[...weg,...zulauf[id].slice(0,id==='rampe'?4:2)]:weg
  for(let j=1;j<r.length;j++){
   const [x,z]=r[j-1],[X,Z]=r[j],l=Math.hypot(X-x,Z-z)
   if(id==='rampe'&&j===9)continue
   const nx=(Z-z)/l,nz=(x-X)/l
   linie(x,z,X,Z,12,.02,0x495259)
   for(const a of [-5.6,5.6,-.93,.93]){
    const A=a*nx,D=a*nz
    linie(x+A,z+D,X+A,Z+D,Math.abs(a)>2?.17:.37,.034,Math.abs(a)>2?hell:0x384249)
   }
   for(let i=2;i<l-2;i+=9){
    const u=i/l,v=(i+3)/l
    linie(x+(X-x)*u,z+(Z-z)*u,x+(X-x)*v,z+(Z-z)*v,.15,.046,hell)
   }
  }
 }
 for(const [x,z,w] of [[1050,174,220],[2050,278,270]]){
  for(let j=3;j<w-1;j+=6){
   B(x+j,-.65,z-.08,5.87,1.27,.22,j%4===1?0x746f65:beton,5)
   B(x+j,.08,z+.27,5.9,.16,.58,j%4===1?ocker:hell,5)
   // Vor den beiden schrägen Anlegeplätzen hängt der Puffer am
   // Nachbarpoller. Der Bug kann bis an die Kante herandrehen.
   if(j%12!==3||Math.abs(x+j-1220)<6||Math.abs(x+j-2090)<6||Math.abs(x+j-2260)<6)continue
   C(x+j,.41,z+.9,.54,.8,.54,nacht,6)
   C(x+j,.82,z+.9,.84,.19,.84,ocker,6)
   B(x+j,-.55,z-.28,.58,1.95,.54,nacht)
   for(const v of [-.58,.58])B(x+j+v,-.41,z-.201,.155,.93,.049,0x945e42,6)
   B(x+j,-.91,z-.43,.85,.14,.41,0x414849,7)
  }
  for(const d of [5,9])B(x+w/2,.055,z+d,w-20,.09,.19,stahl,6)
  for(const a of [37,w-48]){
   F(x+a,.024,z+14,19,.31,hell)
   for(const s of [-1,1]){
    B(x+a+s*9,.21,z+4,.42,.45,6,stahl,6)
    for(let j=0;j<3;j++)C(x+a+9*s,.55,z+2+j*2,.31,.86,.31,orange,6)
   }
  }
 }
 for(const [x,z] of kraene){
  for(const a of [-1,1]){
   for(let j=0;j<4;j++)W(x-5,4*j,z+2*a,x+5,4*(j+1),z+2*a,.12,ocker)
   B(x+5*a,17,z-4,.36,1,24,hell,6)
   W(x+a*1.2,15.43,z-13,x+a*1.2,7.8,z-13,.086,nacht)
  }
  B(x,7.9,z-13,3.7,.53,.56,orange,6)
  B(x+4,14.4,z-5.8,2.56,1.42,.08,licht,12)
  for(const a of [-1,1])C(x+a*5,17.7,z-15,.44,.46,.44,0xff4124,12)
 }
 // Laufwege, Stellplätze und Lichtmasten an den Rändern des Betriebs.
 for(const [x,z,n] of [[1089,194,4],[1184,232,7],[2065,368,6],[2146,298,5],[2299,348,6]]){
  for(let j=0;j<=n;j++)F(x,.066,z+j*3.4,6.8,.106,hell)
  F(x+3.39,.066,z+n*1.7,.12,n*3.4,hell)
 }
 for(const [x,z] of [[1071,211],[1180,194],[1212,248],[2091,358],[2114,400],[2258,315],[2276,383],[2309,346]]){
  C(x,3.77,z,.145,7.54,.145,stahl,6)
  C(x,.79,z,.35,1.58,.35,orange,6)
  B(x,7.56,z-.8,.139,.11,1.67,stahl,6)
  B(x,7.52,z-1.64,1.13,.18,.55,nacht,6)
  B(x,7.422,z-1.64,1.04,.065,.53,licht,12)
  F(x,.071,z-2,5.41,7.22,0xffe891,13)
 }
 for(const [x,z] of seeheli){
  F(x,.024,z,24,24,0x394f56,5,0,true)
  for(let i=0;i<32;i++){
   const a=i*pi/16
   F(x+10*Math.sin(a),.045,z+10*Math.cos(a),1.92,.33,i%4?hell:ocker,0,a)
  }
  for(const a of [-1,1]){
   F(x+a*2,.058,z,.74,8,hell)
   F(x+a*1.23,.047,z+6,.27,11,0x26383c)
  }
  F(x,.059,z,4,.8,hell)
 }

 for(const [x,z,w,d,h] of hallen){
  const gross=w>50
  F(x,.013,z,w,d,0x363e42)
  // Aufkantungen, Blechflick und die nachträglich eingesetzten Lichtbänder.
  const dach=gross?1.06:.57
  for(const a of [-1,1]){
   const Z=z+a*(d/2+1.02)
   B(x,h+.32,Z,w+2.34,.38,.44,stahl,6)
   for(const v of [-.43,0,.43]){
    const X=x+w*v
    B(X,h*.5,Z,.24,h,.29,blech,6)
    B(X+.22,h*.36,Z-a*.69,.32,h*.71,.061,0x935b3c,6)
   }
   for(let j=0;j<(gross?4:2);j++){
    const X=x+w*((j+.5)/(gross?4:2)-.5),V=z+a*d*.23
    B(X,h+dach+.26,V,7.66,.56,2.83,stahl,6)
    B(X,h+dach+.57,V,7.52,.13,2.69,0x99babd,6)
    for(let i=-3;i<=3;i++)B(X+i*1.06,h+dach+.67,V,.109,.067,2.74,stahl,6)
   }
  }
  B(x+w*.19,h+dach+.21,z+d*.31,4.73,.12,4.12,0x778488,6,gross?.064:0)
  for(let t=-w/2+2;t<w/2;t+=4)B(x+t,h+.37,z,.19,.31,d+2,blech,6)
  for(const a of [-1,1]){
   for(let t=-w/2+2;t<w/2;t+=4){
    B(x+t,h-1.51,z+a*(d/2+.30),3.72,1.28,.09,(t+2)%12?0x6d999d:licht,12)
   }
   B(x,h-3,z+a*(d/2+.31),w,.27,.18,ocker,6)
   if(gross){
    B(x,h+1,z+a*d*.25,w+2,.32,d*.504,0x54676b,6,.064*a)
    B(x,h+1.8,z+a*.35,w,.58,.68,0xadc7c4,12)
   }
   S(gross?'02   WERFT':'01   UMSCHLAG',x,h-1.31,z+a*(d/2+.39),12,1.86,a===1?0:pi,hell,orange)
   for(let t=-d/2+2;t<d/2;t+=5){
    B(x+a*(w/2+.32),h*.65,z+t,.15,2.5,4.55,0x324c58,6)
    B(x+a*(w/2+.44),h*.71,z+t,.13,.14,4.57,licht,12)
   }
  }
  for(let j=0;j<(gross?5:2);j++){
   const X=x+((j+.5)/(gross?5:2)-.5)*w
   for(const a of [-1,1]){
    F(X+a*3,.047,z, .15,d+13,ocker)
    B(X+3*a,2.1,z,.48,4.2,.66,orange,6)
    B(X+2.4*a,1.32,z,1.41,.28,1.18,blech,6)
   }
   F(X,.032,z,2.6,13,nacht)
   for(let i=-6;i<7;i++)B(X,.088,z+i,2.7,.13,.113,stahl,6)
   B(X,h-1,z-3,8,.15,.4,licht,12)
  }
  F(x,.043,z+d/2+2,w+12,.74,nacht)
  for(let j=0;j<w+12;j+=.88)F(x-w/2-6+j,.058,z+d/2+2,.25,.73,blech)
 }
 for(const [x,z,w,d,h] of bueros){
  B(x,h+.18,z,w+1,.36,d+1,stahl,6)
  for(const a of [-1,1]){
   for(let j=0;j<w-2;j+=3)
    B(x-w/2+1.8+j,h-1.6,z+(d/2+.04)*a,2.48,1.55,.11,j%9===0?licht:nacht,12)
   B(x+a*w*.5,1.32,z,.16,2.64,1.42,stahl)
   B(x+a*(w*.5+.34),2.88,z,.91,.15,2.4,licht,12)
  }
 }
 for(const [x,z] of [[1078,261],[2291,335]]){
  B(x,4.4,z,.24,6.8,.27,hell)
  for(let j=0;j<4;j++)B(x,2.4+j*1.5,z,.27,.69,.29,orange)
  C(x,1.37,z,.81,.24,.81,0x8fd177,12)
 }
 // Slip mit eingelassenen Führungsschienen, auch unter der Wasserlinie.
 B(2134,-.61,277,15,.32,29,beton,5,-.057)
 for(const x of [2130,2138])B(x,-.38,277,.35,.24,29,stahl,6,-.057)
 for(const [x,z] of stapler){
  for(const a of [-1,1]){
   B(x+.64*a,1.82,z-1.37,.13,3.61,.14,stahl,6)
   B(x+.62*a,.15,z-2.6,.21,.15,2.33,nacht)
   for(const b of [-1,1])C(x+.82*a,.52,z+b,1,.31,1,nacht,0,0,0,pi/2)
   C(x+4.41,1.09,z+.57*a,2.13,.18,2.13,0x9a6742,0,pi/2)
  }
  C(x+4.41,1.09,z,1.86,1.04,1.86,nacht,0,pi/2)
 }
 bauen()
}