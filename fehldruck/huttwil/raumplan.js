// Lokale Metermasse. x zeigt beim Eintreten nach rechts, d ins Haus.
// Die Öffnungen folgen den in den Aussenmodellen gesetzten Türmitten.
// Die Innenaufteilung ist ein Entwurf fürs Spiel, kein Aufmass.
import {galeriestand} from './schlafgalerien.js'
import {hallenform} from './hallenform.js'
import {einrichtung,obereEtagen,untergeschoss,treppenstand,nummer} from './geschosse.js'
import {shops,panes} from './shops.js'
function laden(id,name){
 const shop=shops.find(s=>s.id===id&&s.name===name)
 return [...shop.wall,panes(shop).find(b=>typeof b.type==='string').u]
}
const haeuser=[
 {key:'post',start:[0,1,0,-.025],name:'Postzäntrum',id:1441542,front:laden(1441542,'Schär'),
  l:-15,r:9,t:30,h:4.05,v:5.5,belag:60,foyer:[-4.5,4.5,0,5.5],breite:1.38,
  farben:[0xb19a80,0xf6edda,0xcec4b7,0x742c40,0xf9c433]},
 {key:'woodwork',start:[-4.25,2.55,-1.33,-.02],name:'Woodwork',id:9081551,front:[1174.71,54.93,1178.16,57.15,2.28],
  l:-44,r:-2.8,t:39,h:5.2,v:0,vorhoehe:3.16,foyer:[-2.8,1.48,0,4.64],breite:1.73,
  farben:[0xb9b5ab,0xefeadb,0xeee5d2,0x393733,0xe49c46]},
 {key:'coop',start:[-1.87,3.5,-.677,-.07],name:'Coop',id:191751391,front:laden(191751391,'coop'),
  l:-10,r:20,t:40,h:4.25,v:0,breite:1.97,belag:60,
  farben:[0xe0d2bf,0xfff0dd,0xfff7e9,0x38383b,0xee7027]},
 {key:'brocki',start:[-1,1.12,-.702,-.091],name:'Brocki',id:9017401,front:[-662.26,-272.74,-679.74,-276.75,4.54],
  l:-10,r:13,t:30,h:3.22,v:0,breite:2.19,
  farben:[0xb9ab99,0xecc995,0xd9ab82,0x593338,0xa22646]},
 {key:'flyer',start:[-2,2,-.848,-.03],name:'FLYER',id:190200846,front:[1514.36,-445.05,1552.04,-430.59,20.57],
  l:-18,r:18,t:37,h:6.85,v:0,breite:2.23,
  farben:[0xc3bdaf,0xe6e7e2,0xe9ece6,0x29313b,0xc83835]},
 {key:'ottos',start:[0,2.8,0,-.046],name:'OTTO’S',id:9081550,front:[-304.27,-132.5,-331.75,-136.45,13.79],
  l:-13,r:13,t:23.8,h:3.8,v:0,breite:1.964,belag:60,
  farben:[0xc0bcb6,0xeeeadd,0xe4e3d9,0x31333c,0xb32533]},
 {key:'migros',start:[0,2.1,-.14,-.05],name:'Migros',id:9010555,front:[-531.8,-130.48,-525.11,-129.47,3.32],
  l:-13.5,r:18,t:39,h:3.95,v:1.7,foyer:[-3,3,0,1.7],breite:3.24,belag:60,
  farben:[0xb08068,0xffefd4,0x955c46,0x302f2d,0xf47b25]},
 {key:'landi',start:[0,2.7,.13,-.08],name:'LANDI',id:190619397,front:[-1212.29,296.34,-1224.56,278.17,7.43],
  l:-6.5,r:14,t:49,h:3.8,v:0,breite:2.79,
  farben:[0xc2bfb6,0xf2eee1,0xd6c7b2,0x315a47,0x9abb45]},
 {key:'campus',galerie:[15,19,-.92,.04],start:[0,2.2,-.12,.03],name:'Eishalle',id:9052595,front:[-1386.35,691.67,-1440.47,705.34,33.41],
  l:-30,r:22,t:70,h:12,v:0,breite:2.8,
  farben:[0x525b67,0xc3d2db,0x85939f,0x383c44,0x8ba842]},
 {key:'biofarm',start:[0,2.42,-.16,-.03],name:'Biofarm',id:191990499,front:[1383.06,154.21,1358.19,138.38,14.78],
  l:-4,r:21,t:45,h:6.8,v:13.5,foyer:[-14,14,0,13.5],vorhoehe:3.45,vorboden:0x65696c,breite:2.13,
  farben:[0xcac5b9,0xe8e4d8,0xd9d4cb,0x4a4c4b,0x8dae4d]},
 {key:'stadthaus',name:'Stadthaus',id:9017433,front:[133.49,-170.92,128.19,-156.41,7.72],
  start:[0,1.54,-.29,-.039],l:-7.38,r:7.31,v:0,t:21.9,h:3.9,breite:1.99,belag:60,vorplatz:-3.38,
  farben:[0xcbb799,0xfff9e8,0xf1ead7,0x664534,0xc29653]},
 {key:'hirte',name:'Guter Hirte',id:1441599,front:[154.46,-178.79,176.21,-170.99,2.51],
  start:[0,1.43,1.04,-.088],l:-2.32,r:20.38,v:0,t:20.75,h:3.29,breite:1.88,belag:63,vorplatz:-3.21,
  farben:[0xad7043,0xf4e6cb,0xf2e5d1,0x694630,0xd7b464]},
 {key:'remise',name:'Lokremise',id:502117183,front:[-266.26,-287.25,-266.7,-272.14,7.5432],
  galerie:[6.53,39.16,-2.72,-.119],start:[.22,2.65,-.405,.011],
  l:-7.36,r:7.39,v:0,t:49.72,h:6.25,breite:4.08,tor:5.19,nullpunkt:-2.301,vorplatz:-4.05,
  farben:[0x999993,0xe6d6b3,0xccac84,0x38504a,0xe3bb55]},
 {key:'schuerch',name:'Schürch',id:502116851,front:[553.89,-120.63,541.59,-105.41,12.22],
  start:[.4,2.5,.185,.074],l:-11.98,r:22.07,v:0,t:73.02,h:7.27,vorhoehe:3.51,breite:5.82,tor:4.85,vorplatz:-4.38,
  felder:[[-11.98,7.07,0,19.24,7.27],[7.07,22.07,6.27,23.5,5.27],[7.35,22.07,23.5,73.02,5.27]],
  farben:[0xa3957d,0xdcc493,0xb8966e,0x514334,0xedba47]},
 {key:'lanz',name:'Lanz Metallbau',id:1441716,front:[607.93,125.52,587.57,108.55,18.62],
  start:[0,1.32,.58,.029],l:-42.55,r:15.12,v:0,t:45.11,h:9.72,vorhoehe:3.23,breite:2.28,
  felder:[[-18.88,7.6,0,14.58,3.23],[-42.55,-18.88,0,45.11,9.72],[-18.88,3.77,14.58,45.11,5.24],[3.77,15.12,25.16,45.11,5.13]],
  farben:[0xacadac,0xd9e1e1,0xced3d6,0x254e8a,0x699ed2]},
 {key:'krone',name:'Krone',id:1441575,front:laden(1441575,'HOTEL KRONE'),
  start:[0,1.44,.664,-.045],l:-5.24,r:8.12,v:0,t:16.98,h:2.64,breite:1.36,belag:63,vorplatz:-3.23,
  farben:[0xb08051,0xfff0d3,0xf7e9d0,0x34524a,0xc49a4f]},
 {key:'wolle',name:'Spinnerei',id:9017489,front:[-1230.18,33.08,-1235.73,23.62,5.48],
  start:[0,1.88,-.34,-.044],l:-66.38,r:50.03,v:0,t:49.01,h:5.77,vorhoehe:3.04,breite:2.13,vorplatz:-3.46,
  felder:[[-5.26,5.26,0,9.86,3.04],[-66.38,-5.26,6.3,9.86,5.77],[5.26,50.03,6.3,9.86,5.77],
    [-66.38,50.03,9.86,49.01,5.77]],
  farben:[0xabaaa1,0xe9e4ce,0xe5e2d4,0x2e575b,0xd77c37]},
 {key:'dornacker',name:'Dornacker',id:191718791,front:[245.53,77.15,218.88,81.52,24.64],
  start:[0,2.43,-.756,-.039],l:-34.45,r:2.1,v:0,t:18.84,h:5.61,vorhoehe:5.61,breite:1.93,vorplatz:-3.26,
  felder:[[-5.65,2.1,0,18.84,3.74],[-24.38,-5.65,0,4.54,3.74],[-34.45,-5.65,4.54,16.71,5.61]],
  farben:[0xb3ad9d,0xf4ead5,0xe5dcc9,0x255867,0xffbb40]},
 {key:'werkhof',name:'Werkhof',id:160015100,front:[1118.43,184.72,1140.43,201.75,6.9],
  start:[0,1.86,1.048,-.044],l:-6.66,r:20.65,v:0,t:11.79,h:5.74,vorhoehe:2.87,breite:1.31,vorplatz:-3.18,
  felder:[[-6.66,12.45,0,11.79,2.87],[12.45,20.65,0,11.79,5.74]],
  farben:[0xaca89c,0xe6e2d3,0xe0e2de,0xab3632,0xeab542]},
 {key:'bigla',name:'Bigla',id:9010564,front:[1210.85,65.92,1134.72,169.39,71.09],
  start:[0,1.88,.15,-.05],l:-95.46,r:57.02,v:0,t:75.42,h:5.26,vorhoehe:2.57,breite:1.81,vorplatz:-3.48,
  felder:[[-70.58,57.02,0,37.43,5.26],[-40.21,57.02,37.43,75.42,5.26],[-95.46,-40.21,66.78,75.42,5.26],[-95.46,-50.44,56.66,66.78,5.26]],
  farben:[0x9ea3a1,0xe8e8df,0xd9d8d0,0x822e2d,0xe0a737]}
]

function raum(plan,height){
 const [ax,az,bx,bz,u]=plan.front
 const yaw=Math.atan2(bz-az,bx-ax),c=Math.cos(yaw),s=Math.sin(yaw)
 const X=ax+c*u,Z=az+s*u
 const welt=(x,d)=>[X+c*x+s*d,Z+s*x-c*d]
 const lokal=(x,z)=>[(x-X)*c+(z-Z)*s,(x-X)*s-(z-Z)*c]
 const {l,r,v,t,breite,key,foyer}=plan
 // Sowohl der versetzte Biofarm-Laden als auch der seitliche Windfang
 // bei Woodwork können über den Grundriss der Haupthalle hinausragen.
 const links=Math.min(l,foyer?.[0]??l),rechts=Math.max(r,foyer?.[1]??r)
 const reichweite=Math.max(74,Math.hypot(Math.max(-links,rechts),t)+4)
 const rampe=key==='brocki',holz=key==='woodwork'
 const Y=plan.nullpunkt??(rampe?height(...welt(-2.04,-.84)):height(...welt(0,-.56))+.058)
 const anstieg=rampe?0:Y-height(...welt(0,-1.25))
 const p=(x,y,d)=>[X+c*x+s*d,Y+y,Z+s*x-c*d]
 const sicht=(x,d,a=0,pitch=-.06,nr=0)=>{
   const [e,n]=welt(x,d)
   return {x:e,z:n,yaw:yaw+a,pitch,ebene:nr?Y+(nr<0?keller:stock[nr-1]).y:undefined}
 }
 const radius=.265,b=breite/2
 const {moebel,block,frei}=einrichtung(),stock=obereEtagen(key),keller=untergeschoss(key),podeste=[]
 const laeufe=keller?[{nr:0,y:0,stiege:keller.stiege},...stock]:stock
 const etagen=keller?[...stock,keller]:stock
 const form=plan.felder&&hallenform(plan.felder)
 function lauf(x1,d1,x2,d2,a,b,stufen=0){
   podeste.push({x1,d1,x2,d2,a,b,stufen})
 }
 function galerie(x,d){
   for(const {x1,d1,x2,d2,a,b,stufen} of podeste){
     if(x<x1||x>x2||d<d1||d>d2)continue
     const p=(a<b?d-d1:d2-d)/(d2-d1)
     const f=stufen?Math.min(stufen,Math.floor(p*stufen)+1)/stufen:p
     return Math.min(a,b)+Math.abs(a-b)*f
   }
   return 0
 }
 // Ausserhalb der Öffnung bleiben auch unmittelbar neben der Tür die
 // bestehenden Fassaden, Stufen und Pfosten massgebend.
 function boden(x,d,ebene){
   const rel=ebene==null?0:ebene-Y
   if(stock.length){
     const y=treppenstand(laeufe,x,d,rel,radius)
     if(y!==undefined)return y===null?null:Y+y
     const nr=nummer(stock,rel,keller),og=nr<0?keller:stock[nr-1]
     if(og){
       if(x<=og.l+radius||x>=og.r-radius||d<=og.v+radius||d>=og.t-radius)return null
       if(og.galerien){
         const hoch=galeriestand(og.galerien,x,d,rel-og.y,radius)
         if(hoch!==undefined)return hoch===null?null:Y+og.y+hoch
       }
       return og.frei(x,d,radius)?Y+og.y:null
     }
   }
   if(x<links||x>rechts||d>t)return
   if(form&&d>=0&&!form.hoehe(x,d))return
   if(v){
     if(d<v&&(x<foyer[0]||x>foyer[1]))return
     if(d>=v&&(x<l||x>r))return
   }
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
   if(form){
     return form.platz(x,d,radius)&&frei(x,d,radius)?Y:null
   }
   if(d>t-radius)return null
   if(holz&&x>r-radius){
     if(x>=foyer[1]-radius||d>foyer[3]-radius)return null
     if(x<r+radius&&d<.65+radius)return null
   }else{
     // Über der Naht muss der ganze Spielerradius in beide Räume passen.
     if(v&&d<v+radius&&(x<=foyer[0]+radius||x>=foyer[1]-radius))return null
     if(d>v-radius&&(x<=l+radius||x>=r-radius))return null
   }
   return frei(x,d,radius)?Y+galerie(x,d):null
 }
 return {...plan,X,Y,Z,c,s,p,yaw,links,rechts,reichweite,anstieg,sicht,lokal,boden,block,moebel,lauf,podeste,stock,etagen,keller,laeufe,form,
   ziel:{...sicht(0,plan.vorplatz??(rampe?-1.19:-2.42),0,-.095),name:plan.name,raum:true}}
}
export function raumplaene(height){
 return haeuser.map(p=>raum(p,height))
}

// undefined bedeutet draussen, null bedeutet versperrt. Die Trennung
// erlaubt die Rückkehr zum normalen Terrain auf genau demselben Weg.
export function innenboden(raeume){
 return (x,z,ebene)=>{
   for(const r of raeume){
     if((x-r.X)**2+(z-r.Z)**2>r.reichweite**2)continue
     const [a,d]=r.lokal(x,z)
     if(a<r.links||a>r.rechts||d< -1.43||d>r.t)continue
     const y=r.boden(a,d,ebene)
     if(y!==undefined)return y
   }
 }
}
