// Bewegliche Anschlüsse der vier Werkstattmodelle. Alle Teile sitzen am
// jeweiligen Träger, damit Prüftisch, Spiel und Ersatzmagazin übereinstimmen.
import {PI,K,coal,iron,steel,nickel,brass,box,cyl,barrel,ring,rod,bevel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {wechselMarken} from './arms-zeit.js'
import {nachsetzen66} from './arms-zufuhr66.js'

const seiten=[-1,1]
const blau=0x384655
function rampe(t,a,b){
 const k=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return k*k*(3-2*k)
}
const hub=(t,a,b,c,d)=>rampe(t,a,b)*(1-rampe(t,c,d))

// Der Wickelring läuft zwischen der festen Prägung und den Schauöffnungen.
// Die beiden Hälften eines Paares haben unabhängige, gegenläufige Achsen.
export function wickelring89(f,id,r,b,n,paarY=0){
 if(id!=='fern'&&id!=='m95'&&id!=='xm25')return
 const paar=paarY!==0,antrieb=teil(f,'Vorschubantrieb',0,paarY,0)
 antrieb.userData={art:paar?'paar':'rolle',n}
 for(const x of paar?[-r-2,r+2]:[0]){
  const rad=paar?teil(antrieb,x<0?'Wickelring links':'Wickelring rechts',x):antrieb
  const radius=r*.445
  for(const s of seiten){
   const z=s*(b+6)
   ring(rad,steel,0,0,z,radius,2.1)
   for(let j=0;j<4;j++){
    const t=j*PI/2
    box(rad,j?iron:brass,radius*Math.cos(t),radius*Math.sin(t),z+s,5,9,5,0,0,t)
   }
  }
 }
}

function striker({body:b,neu:f}){
 // Innenring und Aussenzähne laufen mit der Walze. Der Schlüssel dreht
 // auf der gemeinsamen Achse unabhängig von den zwölf Kammern.
 ring(f.walze,steel,0,0,-52,20,2.7)
 for(let j=0;j<12;j++){
  const t=(j+.5)*PI/6
  box(f.walze,j%3?iron:brass,24*Math.cos(t),24*Math.sin(t),-51,9,7,6,0,0,t+.12)
 }
 ring(f.schluessel,iron,0,0,-4,13,2.5)
 for(const y of [-12,-20,-28])box(f.schluessel,steel,0,y,-16,9,3,3)
 // Die Führung bleibt auf der Klappe, der Riegel zieht sich vom
 // Gegenlager am Gehäuse zurück, bevor das Scharnier weit ausschwenkt.
 bevel(b,iron,-29,0,-61,11,23,15,4)
 barrel(b,nickel,0,-52,3,4,-29)
 for(const y of [-19,19])cyl(f.klappe,coal,0,y,0,5.5,5)
 for(const y of [-7,7])bevel(f.klappe,coal,17,y,7,27,5,8,2)
 const riegel=teil(f.klappe,'Striker · Klappenriegel')
 bevel(riegel,steel,24,0,10,29,9,6,3)
 bevel(riegel,blau,12,0,13,14,17,6,3)
 for(let i=0;i<3;i++)box(riegel,nickel,8+4*i,0,16,2,11,2)
 return {riegel}
}

function awm({body:b,slide,bolt}){
 // Führungsleisten in zwei Höhen lassen das Auswurffenster offen.
 for(const y of [0,24]){
  bevel(b,blau,35,y,-62,9,6,119,2)
  box(b,steel,39,y,-59,2,2,89)
 }
 for(const z of [-117,-9])screw(b,39,24,z,3)
 barrel(slide,iron,11,-114,17,12,21)
 for(const z of [-118,-109])ring(slide,steel,21,11,z,16,1.6)
 for(const y of [7,15])box(slide,iron,36,y,-65,3,3,77)
 // Zweiteiliger Fuss am rotierenden Kammerstängel.
 bevel(bolt,blau,36,-7,4,20,19,21,5)
 screw(bolt,46,-7,4,5)
 for(const s of seiten){
  bevel(b,blau,29*s,-44,-136,14,14,91,5)
  box(b,steel,35*s,-47,-137,4,4,76)
  for(const z of [-172,-101])screw(b,36*s,-42,z,3)
 }
 const klinke=teil(b,'AWM · Schachtwippe',0,-36,-87)
 cyl(b,coal,0,-36,-87,7,77,0,0,PI/2)
 for(const s of seiten){
  rod(klinke,iron,[s*31,0,0],[s*22,-23,7],5)
  screw(b,39*s,-36,-87,4)
 }
 bevel(klinke,blau,0,-24,7,49,11,15,4)
 for(const z of [3,7,11])box(klinke,steel,0,-29,z,37,2,2)
 return {klinke}
}

function barrett({body:b,neu:f}){
 // Der hintere Schacht trägt die Magazinraste. Eine durchgehende
 // Schubstange läuft zwischen den beiden am System sitzenden Böcken.
 const schacht=f.raste.parent
 for(const z of [43,101]){
  bevel(schacht,blau,-44,-25,z,19,22,15,5)
  screw(schacht,-54,-20,z,4)
 }
 const stange=teil(schacht,'M95 · Schubstange',-50,-30,24)
 barrel(stange,steel,0,51,4,108)
 barrel(stange,iron,0,37,6,22)
 for(let j=0;j<4;j++)ring(stange,nickel,0,0,30+5*j,5.8,1.1)
 bevel(stange,iron,1,0,99,13,12,16,4)
 screw(stange,-5,0,99,3)
 // Auf der Gegenseite des Kammergriffs folgt der Schlitten der
 // Längsbewegung. Die feste Führung dreht sich beim Entriegeln nicht.
 bevel(b,coal,-42,9,131,13,25,161,5)
 for(const y of [0,18]){
  barrel(b,steel,y,131,3,158,-49)
  for(const z of [56,206])screw(b,-49,y,z,3)
 }
 const lauf=teil(b,'M95 · Führungsschuh')
 bevel(lauf,blau,-51,9,0,11,26,37,4)
 for(const z of [-10,10])screw(lauf,-56,9,z,4)
 box(lauf,brass,-57,9,0,2,16,3)
 return {stange,lauf}
}

function xm25({body:b}){
 // Die beiden Schachtbacken kippen um die Längsachse nach aussen.
 // Die gefalzte Unterkante bleibt frei vom breiten Magazinhals.
 return {backen:seiten.map(s=>{
  bevel(b,coal,s*42,-38,120,13,14,88,4)
  for(const z of [86,154]){
   barrel(b,steel,-39,z,7,16,s*47)
   screw(b,s*53,-39,z,4)
  }
  const backe=teil(b,'XM25 · Spannbacke '+(s<0?'links':'rechts'),s*47,-39,120)
  barrel(backe,iron,0,0,5,55)
  bevel(backe,blau,0,-12,0,9,23,49,4)
  bevel(backe,steel,-s*3,-24,0,14,7,57,3)
  for(const z of [-17,0,17])box(backe,iron,s*5,-13,z,5,16,7,.22)
  return backe
 })}
}

export function mechanik89(a){
 switch(a.id){
  case 'striker':a.mechanik89=striker(a);break
  case 'fern':a.mechanik89=awm(a);break
  case 'm95':a.mechanik89=barrett(a);break
  case 'xm25':a.mechanik89=xm25(a);break
 }
}

export function pose89(a,g,v){
 const m=a.mechanik89
 const druck=hub(v.age,0,.023,.035,.117)
 if(m.riegel){
  const offen=rampe(-a.neu.klappe.rotation.y,0,.24)
  const zahn=.5-.5*Math.cos(12*a.neu.walze.rotation.z)
  m.riegel.position.x=-Math.max(10*offen,1.7*zahn,1.3*druck)
  return
 }
 const {unlatch,insert,lock}=wechselMarken(a.id)
 const wechsel=v.reload&&!v.reload.fromCase?hub(v.rp,unlatch-.072,unlatch,insert,lock):0
 const pruefen=v.weight*hub(v.u,.22,.34,.51,.66)
 const teil=a.feeder[g.magazine]
 if(teil?.antrieb&&v.mostRecent&&!v.reload&&!v.view.install){
  const rest=teil.mag.userData.rest
  const schritt=1-rampe(v.age,.009,a.id==='xm25'?.149:.112)
  nachsetzen66(teil.antrieb,teil.rounds,rest,schritt)
 }
 if(m.klinke){
  m.klinke.rotation.x=-.52*wechsel-.21*pruefen-.053*druck
 }else if(m.stange){
  const lueften=a.neu.raste.rotation.x
  m.stange.position.z=24+6*lueften+2.6*pruefen+3*druck
  m.stange.rotation.x=-.18*lueften
  m.lauf.position.z=74+Math.min(113,.9*a.slide.position.z)
 }else{
  const spreizen=.46*wechsel+.18*pruefen+.059*druck
  m.backen[0].rotation.z=-spreizen
  m.backen[1].rotation.z=spreizen
 }
}
