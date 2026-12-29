import {seitlichKlappbar} from './werkstatt-teile.js'
// Die wechselbaren Gehäuse sitzen auf den bestehenden Modellkörpern.
// Bewegliche Beschläge bleiben am jeweiligen Gelenk, Magazin oder Verschluss.
import {PI,K,coal,iron,steel,nickel,white,brass,wood,leather,box,barrel,bevel,cyl,rod,ring,screw,legend,wear,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {huelse,keil} from './arms-rahmen.js'
import {mp29a} from './werkstatt-29a.js'
import {capacity} from './ausruestung.js'

const T=globalThis.THREE,seiten=[-1,1],minze=0x6be2d1,blau=0x354657,orange=0xf69d37,oliv=0x60664d
const farbe=a=>a.side<0?orange:minze
const rampe=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const hub=(t,a,b,c,d)=>rampe(t,a,b)*(1-rampe(t,c,d))
const fenster=new T.BoxGeometry(),zylinder=new T.CylinderGeometry(1,1,1,24,1)
const kunststoff=new Map(),leuchtstoff=new T.MeshBasicMaterial({color:minze})
function glas(g,c,x,y,z,w,h,d,rund=false){
 if(!kunststoff.has(c))kunststoff.set(c,new T.MeshBasicMaterial({color:c,opacity:.23,transparent:true,depthWrite:false}))
 const p=new T.Mesh(rund?zylinder:fenster,kunststoff.get(c))
 p.name='Getöntes Fenster'
 p.position.set(x,y,z)
 if(rund){p.rotation.x=PI/2;p.scale.set(w,d,h)}
 else p.scale.set(w,h,d)
 p.renderOrder=2
 g.add(p)
}

// Beschläge erst mit ihrer Schale anlegen. Der Wechsel zurück zur
// Serienausstattung blendet auch die Teile auf den Gelenken wieder aus.
export function bauMP29(a){
 if(mp29a.includes(a.id))a.mp29={}
}
function beschlag(f,parent,name,...punkt){
 const p=teil(parent,name,...punkt)
 p.visible=false
 f.gruppen.push(p)
 return p
}

// Die Blendenschienen sitzen am Rotpunkt. Beim Wechsel auf die
// offene Visierung nimmt die Werkstatt auch die Haube ab.
function blende(f,a,frei){
 const {id}=a
 if(!['uzi','mp7','mp9'].includes(id))return
 const p=beschlag(f,a.sights.dot.g,'Rotpunktblende · '+id)
 const mini=id==='mp9',w=mini?26:33,h=mini?18:23,d=mini?36:id==='mp7'?44:49
 const c=mini?K:id==='mp7'?blau:iron
 for(const s of seiten){
  bevel(p,c,w*s,2,-2,5,h*2,d,2)
  for(let j=0;j<3;j++)box(p,j===0&&frei?farbe(a):coal,(w+3)*s,-1,5-8*j,2,16,4,.32)
  screw(p,(w+3)*s,-h+6,d*.28,3)
 }
 bevel(p,c,0,h+2,-2,2*w+4,6,d,2)
 if(id==='uzi')box(p,steel,0,h+5,-6,37,2,19)
}

function ump(g,f,a,frei){
 if(frei){
  huelse(g,blau,49,206,19,67,27)
  huelse(g,coal,78,194,32,64,12)
  for(const s of seiten){
   for(const z of [65,166,194])screw(g,s*34,17,z,4)
   bevel(g,iron,32*s,-26,139,7,12,90,2)
   box(g,minze,36*s,-26,125,2,5,35)
  }
 }else{
  huelse(g,coal,-246,-145,-12,55,28)
  for(const s of seiten){
   bevel(g,blau,29*s,-7,-191,9,41,112,4)
   for(let j=0;j<8;j++){
    const z=-147-j*13
    box(g,white,34*s,8,z,2,j%3?5:11,3)
    box(g,K,34*s,-13,z,3,19,5,-.36)
   }
   for(const z of [-239,-143])screw(g,34*s,-3,z)
  }
 }
 const taste=beschlag(f,a.body,'UMP · Entriegelung',0,-25,frei?109:-98)
 for(const s of seiten)bevel(taste,steel,26*s,-10,0,8,24,12,2)
 f.raste=taste
}

function mp5(g,f,a,frei){
 const c=frei?iron:blau
 for(const s of seiten){
  bevel(g,coal,30*s,-6,-220,11,48,151,5)
  for(let j=0;j<9;j++)box(g,c,36*s,-4,-165-j*14,5,31,8,frei?.37:-.21)
  box(g,frei?brass:steel,s*35,-28,-226,3,6,131)
 }
 if(frei){
  for(let j=0;j<5;j++)barrel(g,j===4?brass:coal,6,-287-10*j,23,6)
 }else{
  bevel(g,K,0,-25,-222,65,24,134,7)
  for(const z of [-265,-245,-225,-205,-185])box(g,iron,0,-38,z,52,6,9)
 }
 const griff=beschlag(f,a.charger,'MP5 · Spannstück')
 for(let j=0;j<4;j++)barrel(griff,j===0?minze:K,27,-237+j*8,10,4,-43)
}

function uzi(g,f,a,frei){
 for(const s of seiten){
  bevel(g,frei?coal:iron,s*29,-14,-128,9,22,77,3)
  for(let j=0;j<5;j++)box(g,frei?farbe(a):steel,34*s,-14,-99-j*14,3,12,3,.31)
  screw(g,s*30,17,-83,4)
 }
 const h=beschlag(f,a.slide,'Mini Uzi · Riffelstück')
 for(let j=0;j<5;j++)box(h,frei?farbe(a):nickel,12*j-24,48,-57,3,8,14)
 if(!frei){
  const p=beschlag(f,a.schulter.wire.getObjectByName('Scharnier'),'Drahtbügel · Nackenauflage')
  for(const s of seiten){
   rod(p,iron,[12*s,-9,12],[12*s,-43,171],4.5)
   rod(p,steel,[12*s,-43,171],[12*s,-6,174],4.5)
  }
  bevel(p,blau,0,-6,122,34,17,91,6)
  for(let j=0;j<7;j++)box(p,coal,0,2,86+12*j,31,3,4)
 }
}

function p90(g,f,a,frei){
 for(const s of seiten){
  const x=s*28
  bevel(g,coal,x,43,-229,8,55,65,4)
  bevel(g,frei?blau:oliv,32*s,47,-232,6,35,52,2)
  for(const z of [-250,-215])screw(g,s*34,56,z)
  for(let j=0;j<4;j++)box(g,frei?minze:nickel,s*35,39,-247+10*j,3,11,4,.31)
  // Nur seitlich führen, der Auszug des Obermagazins bleibt frei.
  rod(g,iron,[s*28,21,-176],[s*28,64,-211],5)
  bevel(g,K,s*31,22,-10,5,12,254,2)
 }
 f.sperre=beschlag(f,a.body,'P90 · Kassettensperre',0,29,137)
 bevel(f.sperre,iron,0,9,0,58,22,18,5)
 for(const s of seiten)box(f.sperre,frei?minze:brass,29*s,11,0,3,10,8)
}

function vector(g,f,a,frei){
 if(!frei){
  keil(g,blau,-247,-187,60,-3,-16,47,72)
  for(const s of seiten){
   bevel(g,0xad8658,s*32,-51,-109,10,91,61,5)
   for(let j=0;j<6;j++)box(g,coal,37*s,-81+12*j,-109,3,6,46,.17)
   for(const z of [-87,-131])screw(g,36*s,-14,z,4)
  }
 }else{
  for(const s of seiten){
   // Die bewegte Masse bleibt zwischen den Stegen sichtbar.
   bevel(g,K,34*s,-60,-150,5,91,76,2)
   for(const z of [-186,-116]){
    bevel(g,steel,37*s,-60,z,7,96,9,2)
    for(const y of [-99,-20])screw(g,41*s,y,z,3)
   }
   for(const y of [-107,-13])bevel(g,blau,37*s,y,-151,9,9,82,3)
  }
 }
 const fahrt=beschlag(f,a.schlittengewicht,'Vector · Läufer')
 for(const s of seiten){
  const x=s*(frei?38:34)
  bevel(fahrt,frei?orange:steel,x,0,0,9,16,54,4)
  for(const z of [-18,-6,6,18])box(fahrt,K,x+5*s,0,z,2,11,4,.37)
 }
}

function mp7(g,f,a,frei){
 const c=frei?farbe(a):nickel
 for(const s of seiten){
  bevel(g,blau,s*31,4,-182,11,34,83,3)
  for(let i=0;i<5;i++)box(g,i?K:c,s*37,5,-212+i*14,3,22,6,-.43)
  box(g,c,s*33,22,-183,5,3,79)
 }
 const griff=beschlag(f,a.hands.fold,'MP7 · Griffeinlage')
 for(const s of seiten)for(let j=0;j<6;j++)box(griff,j===4?c:iron,s*18,-17-j*11,0,5,5,28)
 const stift=beschlag(f,a.schubkappe,'MP7 · Schubriegel')
 for(const s of seiten){
  bevel(stift,steel,26*s,-35,139,6,64,12,2)
  box(stift,c,29*s,-21,139,3,16,8)
 }
}

function bizon(g,f,a,frei){
 barrel(g,blau,15,-303,28,165)
 for(const z of [-375,-225])barrel(g,frei?orange:steel,15,z,30,7)
 for(const s of seiten){
  for(let j=0;j<7;j++){
   const z=-357+j*20
   for(const y of [4,23])cyl(g,K,s*26,y,z,6,6,0,0,PI/2)
  }
 }
 const h=beschlag(f,a.charger,'Bizon · Spannring')
 ring(h,frei?orange:steel,-53,13,-70,11,2,0,PI/2)
}

function fmg(g,f,a,frei){
 const c=frei?oliv:blau
 for(const s of seiten){
  bevel(g,c,28*s,-2,-66,10,47,222,4)
  for(const z of [34,-166])screw(g,34*s,-6,z,4)
  if(!frei){
   box(g,K,s*33,-4,-59,3,19,115)
   legend(g,'FMG-9',s*35,-4,-59,89,12,s*PI/2)
   for(let j=0;j<4;j++)box(g,coal,s*33,4,-126-j*10,4,22,4,-.21)
  }
 }
 const b=beschlag(f,a.neu.buegel,'FMG · Rastsicherung')
 for(const s of seiten)bevel(b,frei?orange:steel,14*s,20,-52,6,12,64,2)
 if(!frei)return
 // Beide Platten jeder Seite schieben sich beim Öffnen übereinander.
 // In der Mitte liegt Platz für Griffgruppe und eingelegtes Magazin.
 const arm=beschlag(f,a.schulter.fold.getObjectByName('Scharnier'),'FMG · Gelenkarm')
 // Das Ende des Arms bleibt beim Falten am festen Querbolzen.
 for(const s of seiten){
  bevel(g,coal,s*23,-22,50,13,56,24,5)
  rod(arm,iron,[s*27,0,8],[s*27,-42,0],8)
  cyl(arm,steel,s*28,-42,0,10,10,0,0,PI/2)
 }
 bevel(arm,blau,0,-22,-9,65,65,12,5)
 for(let j=0;j<5;j++)box(arm,K,0,-42+j*10,-16,51,4,5)
 f.deckel=[]
 for(const s of seiten){
  const seite=s<0?'links':'rechts'
  const p=beschlag(f,a.body,'Kofferschale '+seite,s*38,20,0)
  const q=beschlag(f,a.body,'Kofferblende '+seite,s*45,21,0)
  f.deckel.push({p,q})
  bevel(q,c,0,-21,-69,8,45,274,3)
  bevel(q,coal,-s*22,-21,-202,45,44,6,2)
  bevel(p,coal,-s*18,-21,-198,39,44,6,2)
  box(q,K,s*5,-20,-68,4,21,119)
  legend(q,'FMG  /  CASE',s*8,-20,-68,94,12,s*PI/2)
  for(let j=0;j<4;j++)box(q,coal,s*5,-20,-135-j*10,4,22,4,-.21)
  bevel(p,c,0,-21,-69,7,45,271,3)
  box(p,K,0,-37,-69,10,10,273)
  for(const z of [54,-191]){
   bevel(p,coal,0,-22,z,10,42,15,3)
   screw(p,6*s,-27,z,4)
   screw(q,5*s,-21,z,4)
  }
  for(let j=0;j<9;j++)box(p,blau,s*5,-17,-135+j*15,4,24,8,.34)
  bevel(p,coal,-s*17,-43,-69,40,7,270,2)
  box(p,orange,6*s,-36,-80,3,5,53)
 }
}

function mp9(g,f,a,frei){
 const c=frei?farbe(a):iron
 for(const s of seiten){
  if(frei){
   bevel(g,K,29*s,-2,-90,5,32,111,2)
   for(let i=0;i<9;i++)box(g,i===3?c:steel,s*32,-3,-54-i*10,4,19,4,-.47)
   for(const y of [-18,14])bevel(g,steel,32*s,y,-93,6,6,109,2)
   glas(g,c,34*s,-2,-93,3,27,106)
  }else{
   bevel(g,blau,29*s,4,-186,9,41,61,4)
   for(let j=0;j<4;j++)box(g,K,34*s,2,-204+j*11,4,26,7,.43)
   box(g,nickel,34*s,19,-189,3,4,42)
  }
 }
 const platte=beschlag(f,a.neu.griff,'MP9 · Fronteinlage')
 for(const s of seiten)for(let i=0;i<6;i++)box(platte,i===3?c:coal,19*s,-33+i*12,0,5,5,36)
 if(frei){
  const h=beschlag(f,a.schulter.fold.getObjectByName('Scharnier'),'MP9 · Kontraststütze')
  for(const s of seiten){
   rod(h,c,[s*20,-14,11],[s*20,-64,151],7.5)
   rod(h,nickel,[s*20,0,0],[s*20,-8,151],9.5)
  }
 }
}

function ppsh(g,f,a,frei){
 for(const s of seiten){
  bevel(g,frei?blau:0x4c281e,s*25,-11,-84,9,36,179,4)
  for(const z of [-151,-6])screw(g,s*30,-9,z)
  if(!frei){
   for(let j=0;j<4;j++)box(g,leather,30*s,-22+j*6,-85,2,2,112,.043*j)
   rod(g,coal,[22*s,18,-93],[17*s,41,-82],6)
   rod(g,coal,[22*s,18,-29],[17*s,41,-37],6)
  }else for(let j=0;j<7;j++)bevel(g,iron,s*26,10,-214-28*j,7,26,9,2)
 }
 if(!frei)bevel(g,iron,0,38,-59,42,8,68,3)
 const k=beschlag(f,a.slide,'PPSh · Verschlussrille')
 for(const s of seiten)box(k,frei?orange:nickel,30*s,16,-77,5,5,47)
}

function thompson(g,f,a,frei){
 for(const s of seiten){
  bevel(g,frei?blau:wood,26*s,0,-272,10,42,116,4)
  for(let j=0;j<10;j++)box(g,frei?nickel:leather,31*s,0,-316+10*j,3,37,5,-.13)
  for(const z of [-324,-220])screw(g,s*32,-2,z)
 }
 if(!frei){
  const k=beschlag(f,a.schulter.wood,'Thompson · Lederauflage')
  bevel(k,leather,0,2,143,54,29,103,10)
  for(const s of seiten)for(let j=0;j<9;j++)box(k,brass,s*27,3,105+10*j,2,2,5)
 }else{
  huelse(g,coal,-350,-334,7,56,52)
  for(let j=0;j<3;j++)barrel(g,iron,14,-335-9*j,26-j*2,6)
 }
 const schieber=beschlag(f,a.neu.zug,'Thompson · Rändelknopf')
 for(let j=0;j<12;j++)cyl(schieber,nickel,13*Math.cos(j*PI/6),5,13*Math.sin(j*PI/6),1.5,9)
}

function mac(g,f,a,frei){
 const c=frei?farbe(a):0xad8658
 for(const s of seiten){
  bevel(g,frei?blau:oliv,s*24,-6,-75,7,34,97,3)
  for(let j=0;j<5;j++)box(g,K,s*28,-6,-40-j*17,3,22,7,.19)
 }
 cyl(g,steel,0,-22,-133,7,47,0,0,PI/2)
 const gurte=f.riemen=[]
 let lager=a.body
 for(let i=0;i<3;i++){
  const p=beschlag(f,lager,'MAC · Stoffschlaufe '+(i+1),0,i?-27:-21,i?0:-133)
  for(const s of seiten){
   box(p,i===0?coal:0x454434,s*10,-14,0,5,30,18)
   for(let j=0;j<5;j++)box(p,j===0&&i===1?c:0x847659,s*13,-3-5*j,0,2,1.5,15,.25)
  }
  if(i===2)bevel(p,c,0,-27,0,24,7,18,3)
  gurte.push(p)
  lager=p
 }
}

function skorpion(g,f,a,frei){
 const links=a.side<0,c=frei?(links?0x593c2c:blau):iron
 for(const s of seiten){
  bevel(g,c,21*s,-7,-74,7,25,119,3)
  if(frei){
   wear(g,s*25,1,-78,102,links?88:65)
   for(let j=0;j<(links?8:3);j++)box(g,j%2?steel:0xa68354,25*s,-2-j*1.6,-60+4*j,2,1.6,31,-.34)
  }else{
   for(let j=0;j<6;j++)box(g,K,25*s,-7,-112+14*j,3,13,5,-.27)
   box(g,brass,25*s,6,-81,2,4,69)
  }
 }
 const h=beschlag(f,a.slide,'Škorpion · Verschlusskappen')
 for(const s of seiten)cyl(h,frei?farbe(a):nickel,32*s,10,-17,6,3,0,0,PI/2)
}
const schalen={mp:ump,mp5,uzi,p90,vector,mp7,bizon,fmg9:fmg,mp9,ppsh,thompson,mac10:mac,vz61:skorpion}

export function rahmenMP29(g,a,wahl){
 const f=a.mp29[wahl]={gruppen:[],anzeigen:[],ersetzen:[]}
 const frei=wahl==='frei29'
 schalen[a.id](g,f,a,frei)
 blende(f,a,frei)
 magazine(a,f,frei)
 for(const p of f.gruppen)bake(p)
}

// Für Haupt- und Ersatzmagazin wird je ein kompletter Satz befestigt.
// Die reale Buchung des Spiels steuert den Stand jeder einzelnen Anzeige.
function magazine(a,f,frei){
 const {id}=a
 if(!['mp','uzi','p90','bizon','ppsh'].includes(id))return
 for(const fach of [a.feeder,a.spareFeeder]){
  if(!fach)continue
  for(const [k,{mag}] of Object.entries(fach)){
   const n=capacity({id,magazine:k})
   if(id==='p90'){
    const p=beschlag(f,mag,'P90 · Sichtkanal')
    if(k==='clear')glas(p,frei?minze:0x292a41,0,0,0,50,29,248)
    for(const s of seiten)bevel(p,coal,24*s,9,0,5,6,235,2)
    if(!frei)continue
    const band=teil(p,'P90 · Leuchtband',0,10,113)
    for(const s of seiten){
     const licht=new T.Mesh(fenster,leuchtstoff)
     licht.position.set(27*s,0,-113)
     licht.scale.set(3,4,226)
     band.add(licht)
     for(let j=0;j<=10;j++)box(p,j%5?nickel:orange,s*25,4,113-j*22.6,4,4,2)
    }
    f.anzeigen.push({mag,n,band})
   }else if(id==='bizon'){
    const l=n===64?329:278
    const p=beschlag(f,mag,'Bizon · Hülle')
    if(!frei){
     for(const s of seiten){
      bevel(p,blau,s*26,-5,0,8,19,l*.86,4)
      for(let j=-6;j<=6;j++)box(p,j===-6?brass:K,s*31,-5,j*l*.063,3,13,6,.35)
     }
     continue
    }
    const rohr=mag.getObjectByName('Schneckenspeicher')
    for(const teil of rohr.children)if(teil.isMesh)f.ersetzen.push(teil)
    barrel(p,coal,0,0,11,l)
    // Freiliegende Wendel unter der transluzenten Tonne. Die Kontroll-
    // streifen der Serie bleiben auf der Aussenseite erhalten.
    const punkte=Array.from({length:65},(_,i)=>[17*Math.sin(i*PI/8),17*Math.cos(i*PI/8),l*(i/64-.5)])
    for(let j=0;j<64;j++)rod(p,steel,punkte[j],punkte[j+1],4)
    glas(p,minze,0,0,0,27,27,l,true)
    for(const s of seiten){
     barrel(p,blau,0,s*(l/2-8),30,16)
     bevel(p,iron,s*14,26,17,8,12,l*.58,3)
    }
    for(let i=-4;i<=4;i++)barrel(p,iron,0,i*l/11,28,3)
    const marke=teil(p,'Bizon · Füllmarke')
    barrel(marke,orange,0,0,30,8)
    for(const s of seiten)box(marke,white,s*29,0,0,4,12,7)
    f.anzeigen.push({mag,n,marke,l})
   }else if(id==='uzi'){
    const daten={standard:[173,6],long:[225,8],stick:[263,0],drum:[200,0],twin:[186,0]}[k]
    if(!daten)continue
    const [h,z]=daten
    const p=beschlag(f,mag,'Uzi · Riffelboden',0,-h,z)
    const c=frei?farbe(a):iron
    const r=k==='drum'||k==='twin'
    if(k==='standard'||k==='long')p.rotation.x=-.073
    for(const x of k==='twin'?[-42,42]:[0]){
     bevel(p,c,x,-3,0,r?49:41,12,r?61:47,4)
     for(let j=-2;j<=2;j++)box(p,K,x,-9,j*8,35,4,4)
    }
   }else if(id==='mp'&&frei&&k==='clear'){
    const p=beschlag(f,mag,'UMP · Sichtboden')
    glas(p,0x5cc9e6,0,-136,0,39,42,51)
    for(const s of seiten)box(p,blau,19*s,-136,18,3,41,9)
   }else if(id==='ppsh'&&frei&&k==='drum'){
    const p=beschlag(f,mag.getObjectByName('Magazinkörper'),'PPSh · Trommelfenster')
    const rad=teil(p,'PPSh · Füllrad')
    for(let j=0;j<24;j++){
     const u=j*PI/12
     for(const s of seiten)box(rad,j===0?orange:steel,52*Math.sin(u),52*Math.cos(u),s*35,8,j?17:33,5,0,0,-u)
    }
    for(const s of seiten){
     glas(p,0x97c3bd,0,0,s*39,66,66,5,true)
     ring(p,iron,0,0,s*38,69,5)
     barrel(p,brass,0,s*39,8,7)
    }
    f.anzeigen.push({mag,n,rad})
   }
  }
 }
}

function schalten(a,f){
 const alt=a.mp29.aktiv
 if(alt===f)return
 if(alt){
  for(const p of alt.gruppen)p.visible=false
  for(const p of alt.ersetzen)p.visible=true
 }
 if(f){
  for(const p of f.gruppen)p.visible=true
  for(const p of f.ersetzen)p.visible=false
 }
 a.mp29.aktiv=f
}
function kofferPlus(a,g){
 return g.detail==='plus'&&a.rahmenAktiv?.userData.kit==='kittaktik'
}
function koffer(a,g,v,f){
 // Kit II und freier Entwurf teilen die Gelenke, aber nicht die Platten.
 const faltung=!v.reload&&!v.view.install&&(f?.deckel||kofferPlus(a,g))?v.weight:0
 // Das Zusatzvisier liegt flach, bevor die beiden Schalen schliessen.
 v.faltvisier=faltung*hub(v.u,.075,.19,.66,.85)
 const schliessen=faltung*hub(v.u,.13,.32,.55,.76)
 const klappe=faltung*hub(v.u,.207,.32,.55,.691)
 v.kofferKlappe=klappe
 const alpha=schliessen*PI/2
 // Schaft dreht um den Boden des Gelenks, der Griff samt Magazin
 // nach vorn um die Querachse. Alle Teilwege sind reversibel.
 const stuetze=seitlichKlappbar(g.schaft)?a.schulter[g.schaft]:a.schulter.fold
 const stock=stuetze.getObjectByName('Scharnier')
 stock.rotation.x=2*alpha
 stock.position.y=42*(Math.cos(2*alpha)-1)
 stock.position.z=42*Math.sin(2*alpha)
 for(const p of Object.values(a.schalen)){
  p.rotation.x=alpha
  p.position.set(0,42*(Math.cos(alpha)-1),42*Math.sin(alpha))
 }
 if(f?.deckel)for(const {p,q} of f.deckel){
  p.position.y=20-80*klappe
  q.position.y=21-37*klappe
 }
 if(!schliessen)return
 stuetze.rotation.y*=1-schliessen
 // Die breite Trommel legt sich quer zwischen die Schalen.
 const trommel=g.magazine==='drum'
 a.mag.position.set(0,-42-42*Math.cos(alpha)-(trommel?12:0)*schliessen,
  -(g.magazine==='stick'?36:42)*Math.sin(alpha))
 a.mag.rotation.set(alpha,trommel?alpha:0,0)
 a.neu.buegel.rotation.x*=(1-schliessen)
}
function mp7Probe(a,g,v){
 if(!v.weight||v.reload||g.akimbo||v.view.install)return
 if(g.support==='fold')a.hands.fold.rotation.x=1.28*v.weight*hub(v.u,.2,.34,.4,.53)
 if(g.schaft==='telescopic'&&!g.geklappt){
  const weg=v.weight*hub(v.u,.51,.61,.64,.72)
  a.schubkappe.position.z-=58*weg
  a.teleskop.scale.z-=58/142*weg
 }
}

export function poseMP29(a,g,v){
 const f=a.mp29[g.gehaeuse]
 schalten(a,f)
 if(a.id==='fmg9')koffer(a,g,v,f)
 // Griff und Schubkappe gehören zum Grundmodell. Auch die Kit-Schalen
 // nutzen die Handwege in handMP29, haben aber keinen Eintrag in a.mp29.
 if(a.id==='mp7'&&(f||a.rahmenAktiv?.userData.kit))mp7Probe(a,g,v)
 if(!f)return
 for(const {mag,n,band,marke,l,rad} of f.anzeigen){
  if(!mag.visible||!mag.parent.visible)continue
  const rest=mag.userData.rest??0,anteil=rest/n
  if(band){band.visible=rest>0;band.scale.z=Math.max(.001,anteil)}
  if(marke)marke.position.z=l*.84*(anteil-.5)
  if(rad)rad.rotation.z=(1-anteil)*1.78*PI
 }
 if(f.sperre)f.sperre.rotation.x=.83*Math.max(v.weight*hub(v.u,.31,.39,.62,.67),v.reload?hub(v.rp,.06,.151,.64,.69):0)
 if(f.raste)f.raste.rotation.x=.58*Math.max(v.weight*hub(v.u,.333,.43,.501,.55),v.reload?hub(v.rp,.094,.174,.25,.336):0)
 if(f.riemen){
  // Die Lasche hängt an drei kurzen Gelenken. Die freie Spitze folgt
  // mit wachsendem Ausschlag und leichter Verzögerung.
  for(const [i,p] of f.riemen.entries()){
   const t=v.t-i*.028,alter=v.age-i*.013
   const stoss=alter>=0&&alter<.4?Math.sin(34*alter)*Math.exp(-9*alter):0
   p.rotation.x=.04+.095*Math.sin(t*8)*v.view.run+.43*stoss+.22*v.loading+v.weight*.19*Math.sin(v.u*10-i*.52)
   p.rotation.z=-a.side*(.06*Math.sin(t*9)*v.view.run+.13*stoss-.16*v.loading+.17*v.weight)
  }
 }
}

export function handMP29(a,g,v,main,off,track){
 if(v.reload||v.view.install||!v.weight||g.akimbo)return
 const halten=(...u)=>v.weight*hub(v.u,...u)
 if(a.id==='fmg9'&&(g.gehaeuse==='frei29'||kofferPlus(a,g))){
  track(main.g,a.body,32,-78,27,-.32,.29,-.74,halten(.084,.18,.701,.79))
  track(off.g,a.neu.buegel,-19,21,-58,.08,.22,1.21,halten(.103,.19,.686,.789))
 }else if(a.id==='mp7'){
  if(g.support==='fold')track(off.g,a.hands.fold,-8,-55,0,-.13,.14,.26,halten(.13,.23,.44,.53))
  if(g.schaft==='telescopic'&&!g.geklappt)track(off.g,a.schubkappe,-29,-49,139,-.19,.23,.78,halten(.465,.596,.713,.84))
 }else if(a.id==='mp'&&g.gehaeuse==='frei29'){
  track(off.g,a.mag,...a.magHold,.13,.08,.89,halten(.24,.376,.572,.727))
 }
}
