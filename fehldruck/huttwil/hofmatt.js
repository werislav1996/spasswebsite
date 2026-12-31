import {stoff} from './wind.js'
// Hofmattstrasse 37, EGID 9081550. Fensterteilung, Vordach und Fahnen
// nach der Strassenansicht von 2013, Gebäudevolumen aus swissBUILDINGS3D.
// Auslagen, Plakate sowie die Seiten und Rückseite sind frei gestaltet.
import {surface} from './werkhallen.js'
const white=0xfff9ea,grey=0xa9aba6,frame=0xeeede3,ink=0x30393d,red=0xb32533
export const marketID=9081550
const name='OTTO’S'

function badge(k){
 return k.stamp('Hofmatt · Warenhaus',1,(g,w,h)=>{
   g.scale(w/100,h/100)
   g.fillStyle='#9c1e30';g.fillRect(0,0,100,100)
   g.fillStyle='#fffbed';g.font='900 24px Arial, sans-serif';g.textAlign='center'
   g.fillText(name,50,25,93)
   g.strokeStyle=g.fillStyle;g.lineWidth=2.4;g.lineJoin='round'
   g.fillStyle='#e4575b'
   g.beginPath();g.moveTo(40,86);g.lineTo(32,72);g.lineTo(32,61)
   g.lineTo(37,55);g.lineTo(37,34);g.bezierCurveTo(37,28,45,28,45,34)
   g.lineTo(45,55)
   for(const u of [45,53,61]){
     g.bezierCurveTo(u,49,u+8,49,u+8,55)
     g.lineTo(u+8,67);g.lineTo(u+8,55)
   }
   g.lineTo(69,73);g.lineTo(62,86);g.closePath();g.fill();g.stroke()
   g.beginPath();g.moveTo(33,65);g.lineTo(44,56);g.quadraticCurveTo(56,51,48,64)
   g.lineTo(43,69);g.lineTo(49,74);g.stroke()
   g.fillStyle='#fffbed';g.fillRect(38,87,26,7)
 },155)
}

// Blick auf die hellen Lichtbänder und die Regale hinter dem Schaufenster.
function shopWindow(k,index){
 return k.stamp('Hofmatt · Auslage '+index,3.28,(g,w,h)=>{
   const palette=['#c2a573','#848e8c','#7d3943','#d2c6b0','#675c58','#d6dce0','#565872']
   g.fillStyle='#374147';g.fillRect(0,0,w,h)
   for(let i=0;i<3;i++){
     g.fillStyle='#ede6cf';g.fillRect((i*.38-.04)*w,h*(.091+i*.021),w*.24,h*.029)
     g.fillStyle='#292b2c';g.fillRect(0,h*(.405+.205*i),w,h*.032)
     for(let j=0;j<16;j++){
       const n=(i*17+j*(3+index)+index)%17
       g.fillStyle=palette[n%7];g.fillRect(w*j/16,h*(.286+i*.205+n*.003),.057*w,(.126-n*.003)*h)
     }
   }
   g.fillStyle='#b0ccd037';g.fillRect(0,0,w,h)
   for(const x of [.09,.68]){
     g.beginPath();g.moveTo(w*x,h);g.lineTo(w*(x+.102),0);g.lineTo(w*(x+.19),0)
     g.lineTo(w*(x+.088),h);g.fill()
   }
 },98)
}

export function marketHouse(model,id,faces){
 if(id!==marketID)return false
 const main=faces.find(f=>f.dx<-.94&&f.len>26)
 if(!main)return false
 for(const f of faces){f.pitch=0;f.floor=0}
 const {k,at,box,p,base,ground,door,panes}=surface(model,id,main)
 const a=-Math.atan2(main.dz,main.dx),u=13.79,y=base(u)+.05,logo=badge(k)
 const label=(text,m,h,v,w,b,bg=red,fg=white,roll=0)=>k.sign(text,...p(m,h,v),w,b,a,fg,bg,roll)
 const post=(m,v,r)=>ground.post(...at(m,v),r)
 // Die vier Felder im Obergeschoss sitzen in einer durchlaufenden Laibung.
 for(let i=0;i<4;i++){
   const m=3.83+6.70*i,w=5.98,top=Math.min(main.clear(m,w/2+.08)-.2,y+5.98)
   const h=top-y-3.96
   if(h<.8)continue
   ;(model.worksOpenings??=[]).push({id,top,ceiling:main.clear(m,w/2+.08)})
   box(m,top-h/2,.048,w,h,.092,ink)
   for(let j=0;j<6;j++){
     const x=m+(j-2.5)*(w-.23)/6
     box(x,top-h/2-.046,.109,(w-.23)/6-.082,h-.33,.074,[0x88939e,0x85909b,0x96a2a9][(i+j)%3])
     box(x,top-.415,.164,.633,.032,.018,0xf5f1de,12)
     if((i+j)%4===1)box(x,top-.78,.166,.426,.028,.018,0xd3e2de,12)
   }
   for(let j=0;j<=6;j++)box(m+(j-3)*(w-.23)/6,top-h/2,.158,.075,h-.22,.113,frame)
   for(const t of [top-.119,top-h+.063])box(m,t,.16,w,.14,.14,frame)
   for(const t of [-1,1])box(m+(w/2-.029)*t,top-h/2,.178,.129,h,.32,grey)
   box(m,top-h-.028,.161,w+.135,.087,.401,grey,6)
   box(m,top+.043,.13,w+.088,.11,.25,0xc7c8bf)
 }
 box(13.88,y+4.79,.137,.613,2.656,.293,0xc8c9c3)
 for(const m of [.38,7.18,20.58,27.36]){
   box(m,y+2.89,.137,.613,6.48,.293,0xc8c9c3)
   box(m,y+.109,.16,.684,.376,.339,grey)
 }
 for(const [i,m] of [[0,9.02],[1,18.67]]){
   const w=i?3.59:3.39
   const h=panes(m,w,y+1.14,1.26,1,ink,.096)
   if(!h)continue
   k.poster(shopWindow(k,i),...p(m,y+1.14+h/2,.217),w-.15,h-.135,a)
   box(m,y+1.105,.164,w+.079,.092,.33,grey)
 }
 const deck=door(u,1.94,ink)
 if(deck!==undefined){
   box(u,deck+2.437,.154,2.11,.229,.275,frame)
   box(u,deck+2.425,.29,.327,.082,.073,ink)
   box(u,deck+1.032,.276,1.73,.049,.039,red)
   box(u,deck-.139,.644,2.43,.236,1.13,0x888983)
   label('37',u+1.33,deck+1.66,.11,.318,.215,ink)
   box(u+1.33,deck+1.66,.058,.345,.232,.073,ink)
 }
 box(u,y+2.932,1.26,4.99,.174,2.57,grey)
 box(u,y+3.184,2.529,5.064,.604,.147,red)
 label('Herzlich willkommen',u,y+3.195,2.612,4.97,.526)
 for(const s of [-1,1]){
   const m=u+s*2.433,v=2.36,b=base(m,v)-.164
   box(m,y+3.183,1.233,.139,.602,2.51,red)
   box(m,(y+2.9+b)/2,v,s<0?.394:.121,y+2.9-b,.178,s<0?frame:red)
   post(m,v,s<0?.236:.11)
   k.cyl(...p(u+s*1.05,y+2.816,1.56),.249,.077,.249,white,12)
 }
 box(u,y+7.52,.16,2.469,2.51,.352,frame)
 k.poster(logo,...p(u,y+7.52,.343),2.34,2.355,a)
 box(u-1.817,y+1.479,.176,1.033,2.662,.323,red)
 k.poster(logo,...p(u-1.817,y+2.197,.351),.99,1.003,a)
 label('Sparen',u-1.817,y+1.424,.347,.897,.294)
 label('MODE',u-1.817,y+.859,.347,.841,.257)
 // Vier Masten mit Querträger und beidseitig lesbarer Fahne.
 for(const [j,m] of [1.03,8.06,18.47,26.73].entries()){
   const v=3.38,b=base(m,v),t=b+6.58+(j%2)*.14
   k.cyl(...p(m,(t+b)/2,v),.074,t-b+.17,.074,grey)
   box(m+.419,t,v,1.064,.046,.052,frame)
   box(m+.489,t-1.476,v,.824,2.891,.041,red,stoff(1.4455))
   for(const seite of [-1,1])
     k.sign(name,...p(m+.49,t-1.119,v+.025*seite),1.976,.617,a+(seite<0?Math.PI:0),white,red,Math.PI/2,0,74,stoff(1.0885,true))
   k.poster(logo,...p(m+.489,t-2.51,v+.025),.667,.665,a,0,0,stoff(2.4795,true))
   k.poster(logo,...p(m+.489,t-2.51,v-.025),.667,.665,a+Math.PI,0,0,stoff(2.4795,true))
   post(m,v,.065)
 }
 // Verkaufsständer mit Bügeln, Rollen und farbigem Stoff unter dem Vordach.
 for(const [index,m] of [11.964,15.416].entries()){
   const v=1.457,b=base(m,v)
   for(const side of [-1,1]){
     const M=m+.413*side
     box(M,b+.794,v,.034,1.49,.034,grey)
     box(M,b+.095,v,.05,.066,.629,ink)
     for(const t of [-1,1])k.cyl(...p(M,b+.052,v+t*.245),.088,.049,.088,ink,0,Math.PI/2,a)
   }
   box(m,b+1.528,v,.887,.047,.044,grey)
   for(let j=0;j<7;j++){
     const M=m+(j-3)*.111,h=.7+.067*((j*5+index)%4)
     const c=[0xc9635b,0xefddce,0x495973,0xb69b91,0x5e4655,0xe2ae9a,0xc4c9be][(index*4+j)%7]
     for(const s of [-1,1])k.wire(...p(M,b+1.526,v),...p(M,b+1.372,v+s*.199),.016,grey)
     box(M,b+1.386-h/2,v,.087,h,.431,c)
     box(M,b+1.243,v,.093,.218,.614,c)
   }
   ground.block([-.5,.5,.5,-.5].flatMap((d,i)=>at(m+d,v+(i<2?-.333:.333))))
 }
 // Wechselplakat und zwei freistehende Klapprahmen.
 const promo=k.stamp('Hofmatt · Aktion',1.84,(g,w,h)=>{
   g.fillStyle='#f1c952';g.fillRect(0,0,w,h)
   g.fillStyle='#a32236';g.font='900 33px Arial';g.fillText('AKTION',9,36)
   for(let i=0;i<3;i++){
     g.fillStyle=['#3e5666','#68744b','#ece2ce'][i]
     const x=7+i*w*.316,l=h*(i===1?.48:.72)
     g.beginPath();g.moveTo(x,l-18);g.lineTo(x+13,l-19);g.lineTo(x+32,l-8)
     g.lineTo(x+56,l-5);g.lineTo(x+58,l+5);g.lineTo(x,l+5);g.fill()
     g.fillStyle='#fffcea';g.fillRect(x,l+5,59,4)
   }
 },117)
 box(23.85,y+1.752,.085,3.29,1.803,.174,grey)
 k.poster(promo,...p(23.85,y+1.752,.179),3.19,1.715,a)
 for(const m of [6.15,22.654]){
   const v=2.351,b=base(m,v)
   for(const s of [-1,1]){
     k.box(...p(m,b+.571,v+s*.152),.837,1.172,.062,red,0,-s*.258,a)
     const yaw=s>0?a:a+Math.PI
     k.poster(promo,...p(m,b+.79,v+s*.134),.754,.425,yaw,0,-.258)
     k.sign(name,...p(m,b+.391,v+s*.243),.781,.231,yaw,white,red,0,-.258)
   }
   post(m,v,.385)
 }
 for(const f of faces){
   if(f===main||f.len<5)continue
   const wall=surface(model,id,f)
   if(f.dz<-.9){
     wall.gate(5.8,4.39,0,grey)
     wall.door(10.28,1.15)
     for(const m of [4.7,12.1,19.55])wall.panes(m,5.716,y+4.21,1.67,6,0x677882)
     wall.sign(name,18.96,y+2.381,3.179,.864,red)
     wall.sign('WARENAUSGABE',18.96,y+1.578,3.165,.433,ink)
   }else if(f.dx>.8&&f.len>15){
     wall.panes(6.712,6.49,y+5.4,1.56,6)
     wall.panes(14.02,5.764,y+5.4,1.56,5)
   }else if(f.dz>.9){
     for(const m of [5.09,12.04,19.33])wall.panes(m,5.701,y+4.31,1.46,5)
   }
 }
 return true
}
