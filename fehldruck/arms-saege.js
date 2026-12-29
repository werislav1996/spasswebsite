// Der Kraftstoffbehälter hängt am bisherigen Wechselpunkt. Der rückwärtige
// Bügel bleibt mit dem Motor verbunden, auch wenn der Tank abgenommen ist.
import {PI,K,coal,iron,steel,nickel,wood,box,cyl,rod,bevel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'

const orange=0xd95a16,schwarz=0x21242a,elfenbein=0xdccbad,seiten=[-1,1]
export function tankForst(parent,n){
 const tank=teil(parent,'Magazinkörper'),p=teil(tank,'Kraftstofftank',0,0,-47)
 const tiefe=n>80?64:n<80?39:51,y=5-tiefe/2
 form(p,elfenbein,[[-64,y+2,38,12],[-53,y,46,tiefe/2],[49,y,46,tiefe/2],[64,y+4,39,14]])
 bevel(p,coal,0,6,0,86,10,113,4)
 bevel(p,schwarz,0,6-tiefe,0,83,10,106,4)
 for(const s of seiten){
  bevel(p,orange,0,8-tiefe,s*43,85,9,15,3)
  for(let i=0;i<3;i++)box(p,iron,s*46,y+6-i*6,13,2,2,14)
 }
 // Verschraubter Tankdeckel und angeformte Griffleiste.
 cyl(p,schwarz,-47,y,37,17,12,0,0,PI/2)
 cyl(p,iron,-54,y,37,14,5,0,0,PI/2)
 box(p,schwarz,-57,y,37,5,6,25,.63)
 for(let j=0;j<10;j++){
  const t=j*PI/5
  box(p,K,-51,y+16*Math.sin(t),37+16*Math.cos(t),7,3,5,-t)
 }
 cyl(p,coal,0,13,26,14,8)
 const ventil=teil(p,'Zubringerpatrone')
 cyl(ventil,0x57b8a9,0,17,26,9,4)
 // Die Anzeige nutzt die vorhandene Zeichenspanne des Wechselteils.
 // Zehn waagerechte Balken wachsen von der Reserve bis zur oberen Marke.
 const anzeige=teil(p,'Tankpegel',-47,y,-28),schritt=(tiefe-13)/10
 bevel(anzeige,iron,0,0,0,6,tiefe-5,31,2)
 box(anzeige,K,-3,0,0,3,tiefe-9,24)
 const stand=teil(anzeige,'Sichtpatronen')
 stand.userData.felder=10
 for(let j=0;j<10;j++){
  const h=(j-4.5)*schritt
  box(stand,j<2?0xff623d:0x53d9c2,-5,h,0,2,schritt*.77,16)
  if(!j)stand.userData.indices=stand.userData.build.i.length
  if(!j||j===4||j===9)box(anzeige,nickel,-4,h,-13,2,1.7,7)
 }
 return [-44,y,-47]
}

export function motorForst(p,key){
 const c=key==='klassik112'?wood:key==='frei112'?0x36516b:key==='modern112'?0x242f32:orange
 // Die schräge Haube läuft nach hinten in die Aufnahme des Bügels aus.
 form(p,c,[[-214,6,37,43],[-192,5,43,47],[-146,2,49,55],[-48,2,49,55],[-17,5,43,41],[15,1,29,23]])
 form(p,schwarz,[[-195,-40,34,14],[-171,-45,49,16],[-68,-44,49,17],[-51,-38,39,12]])
 // Die vordere Schutzkante läuft seitlich ins Tankbett, ohne den
 // Wechselweg des Behälters unter dem Motor zu versperren.
 form(p,c,[[-205,-38,31,8],[-192,-50,41,23],[-182,-56,43,34]])
 for(const s of seiten)screw(p,s*42,-58,-188,4)
 form(p,coal,[[-139,44,39,12],[-122,50,40,14],[-52,50,40,14],[-31,40,34,8]])
 bevel(p,c,0,62,-87,72,10,73,4)
 for(let i=0;i<6;i++)box(p,schwarz,0,66,-114+11*i,52,4,5)
 for(const s of seiten){
  // Schutzbleche vor der Kette, Lüftungsschlitze und seitliche Verkleidung.
  bevel(p,c,s*40,4,-177,10,71,64,4)
  for(const z of [-194,-169])screw(p,s*46,5,z,5)
  bevel(p,c,s*47,-5,-78,12,62,142,5)
  for(let i=0;i<5;i++)box(p,K,s*53,-12,-57+i*10,4,24,4,-.27)
  screw(p,53*s,-26,-65,3)
 }
 // Anlasserseite mit abgedecktem Lüfterrad. Gegenüber bleibt Platz für
 // die Warnleuchte. Der Zugknopf liegt hinter dem optionalen Kit-Display.
 cyl(p,schwarz,-53,-2,-111,42,11,0,0,PI/2)
 cyl(p,c,-59,-2,-111,39,6,0,0,PI/2)
 for(let i=0;i<18;i++){
  const t=i*PI/9
  box(p,K,-62,-2+26*Math.sin(t),-111+26*Math.cos(t),3,4,18,.39-t)
 }
 cyl(p,coal,-62,-2,-111,16,6,0,0,PI/2)
 screw(p,-66,-2,-111,4)
 cyl(p,iron,-51,22,-47,10,9,0,0,PI/2)
}

export function griffForst(a){
 const p=teil(a.body,'Hinterer Griffbügel')
 form(p,orange,[[-23,5,24,22],[9,3,24,21],[49,0,19,14],[106,-9,18,14],[124,-20,19,16]])
 form(p,schwarz,[[-9,-104,23,12],[34,-105,23,12],[104,-95,19,11],[128,-83,18,12]])
 rod(p,orange,[0,-14,113],[0,-85,117],16)
 rod(p,schwarz,[0,-26,113],[0,-75,116],17)
 for(let j=0;j<5;j++)box(p,K,0,-32-9*j,130,19,4,4)
 for(const s of seiten){
  screw(p,19*s,-14,109,4)
  screw(p,19*s,-85,114,4)
  box(p,orange,s*19,-97,72,4,6,78,-.14)
 }
 bevel(p,schwarz,0,12,60,29,9,70,4)
 box(p,0xea3824,0,17,58,16,7,37)
}
