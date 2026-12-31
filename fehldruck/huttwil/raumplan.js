// Lokale Metermasse. x zeigt beim Eintreten nach rechts, d ins Haus.
// Die Öffnungen folgen den in den Aussenmodellen gesetzten Türmitten.
// Die Innenaufteilung ist ein Entwurf fürs Spiel, kein Aufmass.
import {shops,panes} from './shops.js'
function laden(id,name){
 const shop=shops.find(s=>s.id===id&&s.name===name)
 return [...shop.wall,panes(shop).find(b=>typeof b.type==='string').u]
}
const haeuser=[
 {key:'post',start:[0,1,0,-.025],name:'Postzäntrum',id:1441542,front:laden(1441542,'Schär'),
  l:-15,r:9,t:30,h:4.05,v:5.5,foyer:[-4.5,4.5,0,5.5],breite:1.38,
  farben:[0xb19a80,0xf6edda,0xcec4b7,0x742c40,0xf9c433]},
 {key:'woodwork',start:[-4.25,2.55,-1.33,-.02],name:'Woodwork',id:9081551,front:[1174.71,54.93,1178.16,57.15,2.28],
  l:-44,r:-2.8,t:39,h:5.2,v:0,foyer:[-2.8,1.48,0,4.64],breite:1.73,
  farben:[0xb9b5ab,0xefeadb,0xeee5d2,0x393733,0xe49c46]},
 {key:'coop',start:[-1.87,3.5,-.677,-.07],name:'Coop',id:191751391,front:laden(191751391,'coop'),
  l:-10,r:20,t:40,h:4.25,v:0,breite:1.97,
  farben:[0xe0d2bf,0xfff0dd,0xfff7e9,0x38383b,0xee7027]},
 {key:'brocki',start:[-1,1.12,-.702,-.091],name:'Brocki',id:9017401,front:[-662.26,-272.74,-679.74,-276.75,4.54],
  l:-10,r:13,t:30,h:3.22,v:0,breite:2.19,
  farben:[0xb9ab99,0xecc995,0xd9ab82,0x593338,0xa22646]},
 {key:'flyer',start:[-2,2,-.848,-.03],name:'FLYER',id:190200846,front:[1514.36,-445.05,1552.04,-430.59,20.57],
  l:-18,r:18,t:37,h:6.85,v:0,breite:2.23,
  farben:[0xc3bdaf,0xe6e7e2,0xe9ece6,0x29313b,0xc83835]}
]

function raum(plan,height){
 const [ax,az,bx,bz,u]=plan.front
 const yaw=Math.atan2(bz-az,bx-ax),c=Math.cos(yaw),s=Math.sin(yaw)
 const X=ax+c*u,Z=az+s*u
 const welt=(x,d)=>[X+c*x+s*d,Z+s*x-c*d]
 const lokal=(x,z)=>[(x-X)*c+(z-Z)*s,(x-X)*s-(z-Z)*c]
 const {l,r,v,t,breite,key,foyer}=plan
 const rampe=key==='brocki',holz=key==='woodwork'
 const Y=rampe?height(...welt(-2.04,-.84)):height(...welt(0,-.56))+.058
 const anstieg=rampe?0:Y-height(...welt(0,-1.25))
 const p=(x,y,d)=>[X+c*x+s*d,Y+y,Z+s*x-c*d]
 const sicht=(x,d,a=0,pitch=-.06)=>{
   const [e,n]=welt(x,d)
   return {x:e,z:n,yaw:yaw+a,pitch}
 }
 const radius=.265,b=breite/2
 const moebel=[]
 function block(x,d,w,t,angle=0){
   moebel.push({x,d,w:w*.5,t:t*.5,c:Math.cos(angle),s:Math.sin(angle)})
 }
 function frei(x,d){
   for(const o of moebel){
     const a=x-o.x,b=d-o.d
     const i=Math.max(0,Math.abs(a*o.c+b*o.s)-o.w)
     const j=Math.max(0,Math.abs(b*o.c-a*o.s)-o.t)
     if(i*i+j*j<radius*radius)return false
   }
   return true
 }
 // Ausserhalb der Öffnung bleiben auch unmittelbar neben der Tür die
 // bestehenden Fassaden, Stufen und Pfosten massgebend.
 function boden(x,d){
   if(x<l||x>Math.max(r,foyer?.[1]??r)||d>t)return
   if(v&&d<v&&(x<foyer[0]||x>foyer[1]))return
   if(holz&&d>foyer[3]&&x>r)return
   // Von der Vorplatzhöhe läuft ein 65 cm tiefes Profil auf null aus.
   if(!rampe&&d>=-1.25&&d<-.60&&Math.abs(x)<b-radius)
     return Y+anstieg*(d+.60)/.65
   if(d<-.81){
     if(rampe&&x>=-1.55&&x<=.84&&d>=-1.42)return Y
     return
   }
   if(d<.56){
     if(Math.abs(x)<b-radius)return Y
     if(d<0){
       if(rampe&&d<-.55&&x>=-1.55&&x<=.84)return Y
       if(d>=-.56&&Math.abs(x)<b+.27)return null
       return
     }
     return null
   }
   if(d>t-radius)return null
   if(holz&&x>r-radius){
     if(x>=foyer[1]-radius||d>foyer[3]-radius)return null
     if(x<r+radius&&d<.65+radius)return null
   }else if(v&&d<v+radius){
     if(x<=foyer[0]+radius||x>=foyer[1]-radius)return null
   }else if(x<=l+radius||x>=r-radius)return null
   return frei(x,d)?Y:null
 }
 return {...plan,X,Y,Z,c,s,p,yaw,anstieg,sicht,lokal,boden,block,moebel,
   ziel:{...sicht(0,rampe?-1.19:-2.42,0,-.095),name:plan.name,raum:true}}
}
export function raumplaene(height){
 return haeuser.map(p=>raum(p,height))
}

// undefined bedeutet draussen, null bedeutet versperrt. Die Trennung
// erlaubt die Rückkehr zum normalen Terrain auf genau demselben Weg.
export function innenboden(raeume){
 return (x,z)=>{
   for(const r of raeume){
     if(Math.abs(x-r.X)>63||Math.abs(z-r.Z)>63)continue
     const [a,d]=r.lokal(x,z)
     if(a<r.l-.5||a>Math.max(r.r,1.5)+.5||d< -1.43||d>r.t+.5)continue
     return r.boden(a,d)
   }
 }
}
