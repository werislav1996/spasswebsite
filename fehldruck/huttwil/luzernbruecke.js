// Eisenbahnüberführung der Luzernstrasse. Bezug ist die südliche
// Fahrbahnkante der AV, mit separater Passerelle bis zur Brückenstrasse.
// 3D-Höhen aus den Anschlüssen, Brüstungen und Schutzgitter nach
// Strassenbild November 2022. Die Unterkonstruktion ist rekonstruiert.
const slope=7.61/51.43,yaw=-Math.atan(slope),stretch=Math.hypot(1,slope)
const start=1189.43,end=1240.86
const z0=x=>-261.1+(x-start)*slope
const pt=(x,d)=>[x,z0(x)+d]
const rect=(l,r,a,b)=>[...pt(l,a),...pt(r,a),...pt(r,b),...pt(l,b)]
const y=x=>27.165+.0156*(x-start)
const fade=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const schienenLuecke=[1213.71,-256.3,1234.93,-262.67]

// Den sichtbaren Abschnitt des vermessenen Trottoirs an der Querung
// belassen. Die Fortsetzung kommt als eigene Platte über die Gleise.
export function luzernAntritt(r){
 if(r[0]!==1240.77||r[1]!==-252.89)return r
 return [...r.slice(6,22),...pt(start,1.21)]
}

export function bahndamm(edits,height){
 for(let a=1186;a<=1267;a++)for(let b=-273;b<=-245;b++){
   const d=b-z0(a)
   if(d< -12||d>5)continue
   const rail=-256.30-(a-1213.71)*6.37/21.22
   const dist=Math.abs(b-rail)
   // Keine Aufschüttung im Lichtraum unter den beiden Brücken.
   const w=fade((dist-4.2)/5.4)*fade((a-1186)/4)*fade((1267-a)/6)*fade((d+12)/4)*fade((4.8-d)/3.6)
   if(!w)continue
   const id=a*8192+b,old=height(a,b),prev=edits.get(id)
   const h=prev?old+(prev.target-old)*prev.weight:old
   const top=y(a)-.018
   edits.set(id,{a,b,weight:1,target:h+(top-h)*w})
 }
}

export function luzernDeck(add){
 // Schräg versetzte Widerlager. Der mittlere Bereich überquert das
 // Trassee, an den Enden schliesst die Platte an den Damm an.
 add([...pt(start,0),...pt(start,-7.78),...pt(1207.9,-8.32),...pt(1260.81,-8.32),
      ...pt(1260.81,-3.7),...pt(1242.6,0)],'asphalt',y)
 // Die Endstücke führen stufenlos vom Trottoir auf den Stahlsteg
 // und am anderen Ende auf das Strassenniveau der Einmündung.
 add(rect(start,start+2,0,1.21),'betonsteg',x=>y(x)+.105*(x-start)/2)
 add(rect(start+2,end-2,0,1.21),'betonsteg',x=>y(x)+.105)
 add(rect(end-2,end,0,1.21),'betonsteg',x=>y(x)+.105*(end-x)/2)
}

export function luzernBau({kit:k,ground,height}){
 const steel=0xa5aeae,grey=0x656a66,edge=0xb2b2a9,dark=0x484d4f
 const p=(x,h,d)=>[x,y(x)+h,z0(x)+d]
 const box=(x,h,d,w,H,D,c,m=0)=>k.box(...p(x,h,d),w,H,D,c,m,0,yaw,Math.atan(.0156/stretch))
 const beam=(l,r,h,d,H,D,c,m)=>box((l+r)/2,h,d,(r-l)*stretch,H,D,c,m)
 // Die Schienen enden in der AV an den Brückenkanten. Unter der
 // Betonplatte werden die beiden Enden in ways.js weiterverbunden.
 for(let i=0;i<4;i++){
   const a=1191+5.32*i,b=1244+5.32*i,d=-.98-i*1.97
   beam(a,b,-.327,d,.42,2.004,0x84847c,3)
   beam(a+.15,b-.15,-.61,d,.22,.61,0x72736d,3)
 }
 // Schräg zum Überbau, parallel zu den Schienen. Keine Stützen im Gleis.
 for(const delta of [-5.65,5.65]){
   const x=1223.9+delta/.4482,z=-259.36+(x-1223.9)*slope
   for(const [h,H,w,d,col] of [[-3.89,6.35,22.6,.86,0x858175],[-.735,.38,22.9,1.13,0x9f998e]]){
     k.box(x,y(x)+h,z,w,H,d,col,3,0,.291,-.014)
   }
 }
 // Zwei massive Brüstungen. Die geschlossenen Felder folgen dem
 // Strassengefälle, die Drahtgitter stehen nur über der Fahrleitung.
 for(const [l,r,d,dir,centre] of [[1189.64,1240.8,-.155,-1,1213.5],[1207.9,1260.81,-7.84,1,1230.54]]){
   ground.block(rect(l,r,d-.153,d+.153))
   beam(l,r,-.196,d,.592,.392,0x83837d,3)
   beam(l,r,.026,d+dir*.315,.142,.42,0xa4a095,3)
   const n=Math.ceil((r-l)/4.5),len=(r-l)/n
   for(let i=0;i<n;i++){
     const a=l+i*len
     beam(a,a+len-.014,.51,d,.983,.307,i%3?grey:0x73746e,3)
     beam(a-.004,a+len-.01,1.01,d,.075,.351,edge,3)
     box(a+.012,.516,d,.033,.953,.291,dark)
   }
   const left=centre-4.75,right=centre+4.75
   for(const h of [1.102,1.868])beam(left,right,h,d,.046,.047,steel)
   for(let i=0;i<=100;i++){
     const w=i%20?.009:.047
     box(left+i*.095,1.481,d,w,.807,w,i%20?grey:steel)
   }
   for(let j=1;j<8;j++)beam(left,right,1.103+.095*j,d,.011,.011,grey)
 }
 // Eigener Stahlträger und schmales Staketengeländer des Fusswegs.
 const v=1.135
 ground.block(rect(start,end,v-.039,v+.039))
 for(const d of [.17,1.05]){
   beam(start,end,-.24,d,.449,.094,grey,6)
   beam(start,end,-.452,d,.055,.218,steel,6)
 }
 for(const h of [.255,1.205])beam(start,end,h,v,.056,.06,steel,6)
 for(let i=0;i<=384;i++){
   const x=start+(end-start)*i/384,w=i%12?.021:.066
   box(x,.697,v,w,1.054,w,i%12?steel:grey,6)
   if(!(i%12))box(x,.135,v,.134,.062,.118,dark)
 }
 // Die sieben gelben Streifen und die weisse Sperrlinie stammen
 // bereits aus roadpaint.js. Hier nur die beiden Strassensignale.
 const uv=k.stamp('Luzernstrasse/Querung',1,(c,w)=>{
   c.save();c.scale(w/100,w/100)
   c.fillStyle='#225389';c.fillRect(0,0,100,100)
   c.fillStyle='#f7f5e5';c.beginPath();c.moveTo(50,6);c.lineTo(96,87);c.lineTo(4,87);c.fill()
   c.fillStyle='#25282a'
   for(let i=0;i<6;i++)c.fillRect(17+i*11,78,8,6)
   c.beginPath();c.arc(55,32,5,0,7);c.fill()
   c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#25282a'
   c.beginPath();c.moveTo(33,57);c.lineTo(50,41);c.lineTo(63,51);c.lineTo(62,61)
   c.moveTo(51,39);c.lineTo(46,56);c.lineTo(32,75);c.moveTo(46,56);c.lineTo(60,75);c.stroke()
   c.restore()
 },112)
 for(const [x,z,dir] of [[1183.37,-261.1,-1],[1189.02,-269.6,1]]){
   const h=height(x,z),a=yaw+dir*Math.PI/2
   ground.post(x,z,.055)
   k.cyl(x,h+1.38,z,.074,2.83,.074,steel,6)
   k.box(x,h+2.538,z,.647,.647,.08,steel,6,0,a)
   k.poster(uv,x+Math.sin(a)*.042,h+2.538,z+Math.cos(a)*.042,.627,.627,a)
 }
}
