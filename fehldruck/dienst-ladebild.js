// Die verbleibende Zeit der KI ist die einzige Uhr. Kein eigener
// Munitionsstand, auch nach einem Kontrollpunkt oder Waffenwechsel.
import {clamp} from './space.js'

function kurve(t,a,b){
 const u=clamp((t-a)/(b-a))
 return u*u*(3-2*u)
}
const hub=(t,a,b,c,d)=>kurve(t,a,b)*(1-kurve(t,c,d))
const auszug={pistol:.19,compact:.16,mp:.25,uzi:.29,akm:.28,sg550:.23,rifle:.14,carbine:.24,lmg:.29}

export function ladebild(id,rest,dauer,schussalter){
 const t=rest>0?clamp(1-rest/dauer):1
 const greifen=hub(t,0,.19,.84,1)
 const entnehmen=hub(t,.19,.41,.53,.75)
 const spannen=hub(t,.735,.812,.834,.92)
 const stoss=hub(schussalter,0,.026,.032,.115)
 const zug=hub(schussalter,.11,.29,.33,.57)
 const bild={greifen,t,x:0,y:-.132,z:-.038,rx:0,ry:0,rz:0,
  verschluss:Math.max(stoss,spannen),halb:0,ladung:null,hand:[.043,0,-.065],sichtbar:true}
 if(id==='pump'||id==='lever'){
  const repetieren=Math.max(zug,spannen)
  if(id==='pump')bild.y+=.143*repetieren
  else bild.rx=-.88*repetieren
  const n=id==='pump'?4:5,u=clamp((t-.17)/.55)*n
  const schub=hub(u%1,0,.53,.62,1)
  const x=id==='pump'?.015:.074
  bild.hand=[x,-.116,.014-.18*(1-schub)]
  bild.fest=true
  if(u>0&&u<n)bild.ladung=[x,-.117,bild.hand[2]+.043]
 }else if(id==='double'){
  bild.rx=.93*hub(t,.11,.32,.67,.87)
  const schub=hub(t,.32,.48,.52,.68)
  bild.hand=[.035,.09+schub*.106,.14]
  if(schub>0)bild.ladung=[0,.006+schub*.169,.145]
 }else if(id==='revolver'){
  // Das allgemeine Magazingelenk sitzt unterhalb der Trommelachse.
  // Die Drehung darf die offene Trommel nicht um dieses Gelenk schleudern.
  bild.achse=.134*hub(t,.12,.31,.72,.86)
  bild.ry=Math.PI*2*kurve(t,.3,.71)
  bild.x=bild.achse-.123*Math.sin(bild.ry)
  bild.z+=.123*(1-Math.cos(bild.ry))
  bild.halb=hub(t,.31,.475,.54,.705)
  bild.hand=[bild.achse,.182-.113*bild.halb,.085]
  bild.fest=true
 }else if(auszug[id]){
  const gurt=id==='lmg',kurz=id==='pistol'||id==='compact'||id==='uzi'
  bild.z-=auszug[id]*entnehmen
  bild.x+=(gurt?.21:.11)*entnehmen
  bild.rx=(id==='akm'?.68:.24)*entnehmen
  bild.rz=(gurt?.84:.27)*entnehmen
  bild.hand=[gurt?.077:.035,kurz?.127:0,id==='uzi'?-.135:-.054]
  bild.sichtbar=t<=.43||t>=.51
  if(gurt)bild.halb=hub(t,.07,.2,.73,.9)
 }
 return bild
}

export function mechanik(r,id,b){
 if(!r.extra)return
 if(b.ladung){
  const doppelt=id==='double'
  const teil=r.extra('Nachschub '+id,doppelt?r.mag:r.weapon,doppelt?'Patronenpaar':id==='pump'?'Schrotpatrone':'Einzelpatrone')
  teil.position.set(...b.ladung)
 }
 if(id==='lmg'&&b.halb>0){
  const deckel=r.extra('Gurtdeckel',r.weapon,'Gurtdeckel')
  deckel.position.set(0,-.162,.145)
  deckel.rotation.x=b.halb*1.15
 }
 if(id==='revolver'&&b.achse>0){
  const arm=r.extra('Trommelkran',r.weapon,'Trommelkran')
  arm.scale.x=b.achse/.134
  arm.position.set(b.achse/2,-.156,.083)
  if(b.halb>0){
   const ring=r.extra('Trommellader',r.weapon,'Trommellader')
   ring.position.set(b.achse,.156-.121*b.halb,.085)
  }
 }
 if(b.verschluss>0&&auszug[id]){
  const kurz=id==='pistol'||id==='compact'
  const schieber=r.extra('Schieber '+id,r.weapon,kurz?'Schlitten':'Spannhebel')
  schieber.position.set(kurz?0:.058,.036+b.verschluss*(kurz?.074:.113),kurz?.112:.097)
 }
}

// Die Modelle der beweglichen Kleinteile werden erst beim ersten Einsatz
// benötigt und wie Holster und Ausrüstung zwischen den Figuren geteilt.
export function ladeteil(name,g,shape){
 const stahl=0x727d80,schwarz=0x16191c,gold=0xe9b351
 if(name==='Schlitten'){
  shape(g,stahl,0,0,0,.085,.151,.059)
  for(let i=0;i<4;i++)shape(g,schwarz,0,.012+i*.014,0,.089,.006,.052)
 }else if(name==='Spannhebel'){
  shape(g,stahl,0,0,0,.075,.024,.026)
  shape(g,schwarz,.033,0,0,.038,.041,.038,2)
 }else if(name==='Gurtdeckel'){
  shape(g,stahl,0,.124,0,.145,.254,.039)
  for(let j=0;j<4;j++)shape(g,schwarz,0,.047+j*.047,.021,.109,.017,.012)
 }else if(name==='Trommelkran'){
  shape(g,stahl,0,0,0,.144,.021,.024)
 }else if(name==='Trommellader'){
  shape(g,schwarz,0,0,0,.126,.061,.126,2)
  for(let j=0;j<6;j++)shape(g,gold,.04*Math.sin(j*Math.PI/3),-.051,.04*Math.cos(j*Math.PI/3),.026,.05,.026,2)
 }else if(name==='Verband'){
  shape(g,0xeee5cd,0,0,0,.218,.127,.247,2)
  for(const y of [-.046,.046])shape(g,0xb4ab96,0,y,0,.223,.009,.25,2)
  shape(g,0x547060,0,0,.124,.068,.052,.009)
 }else if(['Schrotpatrone','Einzelpatrone','Patronenpaar'].includes(name)){
  for(const x of name==='Patronenpaar'?[-.035,.035]:[0]){
   const d=name==='Einzelpatrone'?.028:.044
   shape(g,name==='Einzelpatrone'?gold:0xb63f29,x,0,0,d,.095,d,2)
   shape(g,gold,x,.04,0,d+.004,.022,d+.004,2)
  }
 }else return false
 return true
}
