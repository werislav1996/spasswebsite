import {bau110} from './arms-rahmen110.js'
import {rahmen105} from './werkstatt-105.js'
import {bau105} from './arms-rahmen105.js'
import {rahmen100} from './werkstatt-100.js'
import {bau100} from './arms-rahmen100.js'
import {rahmen96} from './werkstatt-96.js'
import {bau96} from './arms-umbau96.js'
import {rahmen90,heck90} from './werkstatt-90.js'
import {bau90} from './arms-umbau90.js'
import {rahmen84} from './werkstatt-84.js'
import {karabiner84} from './arms-umbau84.js'
import {rahmen85} from './werkstatt-85.js'
import {rahmenModell85} from './arms-umbau85.js'
import {rahmen80,heck80} from './werkstatt-80.js'
import {bau80} from './arms-umbau80.js'
import {schacht68} from './arms-schacht68.js'
import {rahmen70} from './werkstatt-70.js'
import {gehaeuse70} from './arms-umbau70.js'
import {rahmen45} from './arms-rahmen45.js'
import {rahmen52} from './arms-rahmen52.js'
import {rahmen54} from './arms-rahmen54.js'
import {rahmen59} from './arms-rahmen59.js'
import {rahmen64} from './arms-rahmen64.js'
import {istRahmen46} from './werkstatt-46.js'
import {bau46} from './arms-rahmen46.js'
import {rahmen56,heck56} from './werkstatt-56.js'
import {bau56} from './arms-rahmen56.js'
import {rahmen61,heck61} from './werkstatt-61.js'
import {bau61} from './arms-rahmen61.js'
import {umbau112} from './arms-rahmen112.js'
import {baueKit,kitBasis,wechselKit} from './arms-kit29d.js'
import {baueFrei32} from './arms-frei32.js'
import {umbau35} from './werkstatt-formen35.js'
import {ist29bc,mg29b} from './werkstatt-29bc.js'
import {rahmen29b} from './arms-29b.js'
import {rahmen29c} from './arms-29c.js'
import {rahmenMG29} from './arms-mg29.js'
import {ist29a,kurz29a} from './werkstatt-29a.js'
import {rahmenKurz29} from './arms-kurz29.js'
import {rahmenMP29} from './arms-mp29.js'
import {schale100} from './arms-arsenal100.js'
// Bewegliche Teile bleiben an den Gelenken des Grundmodells. Die starre
// Schale und die zu ihr gehörigen Gravuren wechseln als eine Baugruppe.
import {K,coal,iron,steel,nickel,box,barrel,bevel,rod,screw,group,bake} from './arms-mesh.js'
import {gehaeuse} from './werkstatt-teile.js'
import {rahmen26} from './werkstatt-26.js'
import {bau26} from './arms-rahmen26.js'
import {bau29} from './arms-rahmen29.js'
import {dritteRahmen,rahmen29} from './werkstatt-rahmen.js'
import {rahmenBauen,heckschacht,dritterBau,imHeck} from './arms-rahmen.js'
const seiten=[-1,1]

function awm(g,kurz){
 const rumpf=0x276265,steg=0x22333a
 // Zwischen dem kurzen Handschutz und der Laufgruppe bleibt das Rohr frei.
 barrel(g,steel,10,-371,15,268)
 if(kurz){
  bevel(g,rumpf,0,1,-308,63,63,150,12)
  bevel(g,coal,0,-32,-319,47,12,111,4)
  for(const i of seiten){
   bevel(g,steg,i*30,-3,-309,8,32,125,4)
   for(let j=0;j<5;j++)box(g,K,i*34,1,-270-j*20,4,12,13,-.27)
   for(const z of [-254,-361])screw(g,35*i,-10,z,4)
  }
  for(const z of [-383,-399])barrel(g,iron,10,z,20,9)
  return
 }
 bevel(g,rumpf,0,1,-266,77,75,75,11)
 bevel(g,steg,0,-37,-395,65,19,315,6)
 bevel(g,coal,0,-47,-364,45,8,164,3)
 bevel(g,rumpf,0,0,-533,73,74,37,8)
 for(const i of seiten){
  bevel(g,rumpf,32*i,24,-411,12,16,251,4)
  for(let j=0;j<5;j++){
   const z=-298-44*j
   rod(g,steg,[31*i,-32,z-29],[31*i,25,z],6)
   screw(g,38*i,25,z,3.5)
  }
  for(const z of [-261,-533])screw(g,39*i,-6,z,6)
 }
 for(let j=0;j<10;j++)box(g,iron,0,-51,-296-15*j,48,5,7)
}

function glock(g,kurz){
 if(kurz){
  bevel(g,K,0,-12,-25,39,25,114,6)
  bevel(g,iron,0,-8,-104,31,15,61,5)
  for(const i of seiten){
   screw(g,20*i,-11,14,4)
   for(let j=0;j<3;j++)box(g,coal,16*i,-10,-87-14*j,4,9,7,-.24)
  }
  return
 }
 bevel(g,coal,0,-15,-57,52,34,180,8)
 bevel(g,iron,0,-29,-111,52,24,94,7)
 for(const i of seiten){
  const x=i*29
  bevel(g,iron,x,0,15,11,54,37,5)
  bevel(g,coal,x,3,-127,11,50,52,5)
  bevel(g,iron,x,24,-61,10,9,172,4)
  bevel(g,K,x,-14,-59,11,16,145,4)
  for(let j=0;j<5;j++)box(g,steel,x,-16,-19-17*j,13,6,8,-.23)
  for(const z of [18,-132])screw(g,i*35,6,z,4)
 }
 for(let i=0;i<5;i++)box(g,coal,0,-42,-82-15*i,44,7,9)
}

function xm25(g,kurz){
 const sand=0xd6b97d
 bevel(g,sand,0,0,23,89,96,330,13)
 bevel(g,coal,0,5,-184,83,74,124,12)
 barrel(g,iron,14,-276,37,119)
 if(kurz){
  bevel(g,iron,0,-26,-192,78,41,135,12)
  for(const z of [-263,-280,-307])barrel(g,coal,14,z,41,9)
 }else{
  bevel(g,sand,0,25,-246,85,47,177,10)
  bevel(g,iron,0,-80,-236,63,23,177,9)
  for(const i of seiten){
   rod(g,coal,[i*28,-79,-165],[i*28,-31,-133],12)
   rod(g,coal,[i*28,-79,-302],[i*28,12,-322],12)
   for(let j=0;j<6;j++)box(g,K,i*43,25,-174-26*j,4,18,14,-.19)
  }
 }
 for(const i of seiten){
  box(g,coal,i*45,14,29,5,11,247)
  for(const z of [156,63,-96])screw(g,i*45,-16,z,6)
  for(let j=0;j<4;j++)box(g,iron,i*44,-9,-152-17*j,5,38,8,.15)
 }
}

const formen={fern:awm,g18:glock,xm25}

// Wie beim Schlitten folgt nur die direkt am Grundkörper gezeichnete
// Geometrie der Serienform. Die Kindgruppen bleiben separat animierbar.
export function serienRahmen(a){
 const {body,id}=a
 if(!gehaeuse[id])return
 // Bei Schild und Brechstange bleibt die tragende Form immer sichtbar.
 if(id==='bar'||id==='shield'){
  a.rahmenAktiv=group(body)
  a.rahmen={none:a.rahmenAktiv}
  a.sockel=[]
  return
 }
 if(!a.serienRahmen){
  const serie=a.serienRahmen=group(body)
  serie.name='Seriengehäuse'
  serie.userData.build=body.userData.build
  delete body.userData.build
  for(const schild of body.children.filter(o=>o.isMesh))serie.add(schild)
 }
 a.rahmen={none:a.serienRahmen}
 a.rahmenAktiv=a.serienRahmen
 // Bei einigen Modellen gehört der Visiersockel zur abgenommenen Schale.
 // Der Ersatz folgt dem Gelenk des jeweiligen Korns, auch beim Kurzlauf.
 a.sockel=[]
 if(!a.neu?.hundert&&!formen[id]&&!['pistol','compact','b93','eagle','flare','double','revolver','sw500','s18'].includes(id))
  for(const name of ['Kimme','Korn']){
   const anker=body.getObjectByName(name)
   if(!anker||anker.position.y<=a.height+18||id==='gl'&&name==='Korn')continue
   const p=group(anker.parent,0,0,anker.position.z)
   const oben=anker.position.y-12,unten=id==='harpoon'?10:a.height+4
   p.name='Visiersockel · '+name
   p.userData.serie=id==='harpoon'||name==='Kimme'&&['m60','mg42','gatling','scar','vss','sechser'].includes(id)
   if(id==='harpoon'&&name==='Korn'){
    for(const s of seiten)bevel(p,iron,12*s,29,0,9,44,14,3)
    bevel(p,coal,0,46,0,28,8,14,3)
   }else bevel(p,iron,0,(oben+unten)/2,0,name==='Korn'?12:23,oben-unten,16,3)
   a.sockel.push(p)
  }
 if(heckschacht[id]){
  if(id==='svd'||id==='m14ebr'||heck56[id]||heck61[id]||heck80[id]||heck90[id]){
   // Der Grundversatz bleibt vom animierten Verschlusshub getrennt.
   a.heckschlitten=group(body)
   a.heckschlitten.add(a.slide)
   if(id==='vss')a.heckschlitten.add(a.charger)
  }
  if(id==='snake'){
   a.neu.verschlusslager=group(body)
   a.neu.verschlusslager.add(...a.neu.verschluesse)
  }
  a.magVorn=a.magHome
  a.magHinten=[a.magHome[0],a.magHome[1],heckschacht[id]]
 }
}

// Die Serienform bleibt austauschbar. Alle Zusatzteile der neuen
// Gehäuse werden gemeinsam mit ihrer jeweiligen Grundschale gebacken.
function zusatz29a(q,a,key){
 const {id}=a,kurz=kurz29a.includes(id),frei=key==='frei29'
 if(id==='mp'&&frei)dritterBau(q,a,'bullpup')
 else if(frei&&(id==='pistol'||id==='g18'))dritterBau(q,a,'karabinerrahmen')
 else if(a.neu?.hundert)schale100(q,a,kurz?'kurzrahmen':key)
 else if(formen[id])formen[id](q,true)
 else if(id!=='taser'||!frei)rahmenBauen(q,a,kurz||id==='fmg9')
 if(kurz)rahmenKurz29(q,a,key)
 else rahmenMP29(q,a,key)
}

// Der Aufbau folgt den vorhandenen Magazinschächten und Aufnahmen.
// Bewegliche Beschläge werden am Gelenk ihres Grundmodells befestigt.
const sport29b=['stgw57','rifle','svd','sks','k31','mosin','wa2000','m95','vss','sg550sn','m1918']
function basis29bc(id,key){
 if(id==='bar'||id==='shield')return null
 if(id==='g11')return 'oberkanal'
 if(id==='bow')return 'sehnenrahmen'
 if(key!=='frei29b')return 'kurzrahmen'
 if(id==='fal'||id==='g3')return 'bullpup'
 if(sport29b.includes(id))return 'skelettbau'
 if(id==='famas')return 'kurzrahmen'
 if(id==='fern')return 'sportchassis'
 if(['carbine','sg550','akm'].includes(id))return 'kurzrahmen'
 return 'langrahmen'
}
function grundform(gruppe,a,key){
 const {id}=a,kurz=key==='kurzrahmen'
 if(!key)return
 if(key===rahmen29[id]?.[0])bau29(gruppe,a)
 else if(key===rahmen26[id]?.[0])bau26(gruppe,a,key)
 else if(a.neu?.hundert)schale100(gruppe,a,key)
 else if(dritteRahmen[key])dritterBau(gruppe,a,key)
 else if(formen[id])formen[id](gruppe,kurz)
 else rahmenBauen(gruppe,a,kurz)
}

// Teure Meshes entstehen erst bei der ersten Auswahl, dann höchstens
// einmal pro Hand und Form. Auch die Werkbank benutzt denselben Pfad.
export function rahmenWahl(a,key='none'){
 const {id,rahmen}=a
 if(!rahmen)return
 if(key!=='none'&&!Object.hasOwn(gehaeuse[id],key))key='none'
 if(!rahmen[key]){
  const gruppe=group(a.body)
  gruppe.name='Gehäuse · '+gehaeuse[id][key][0]
  if(Object.hasOwn(bau110,key))bau110[key](gruppe,a)
  else if(rahmen105[id]?.[0]===key)bau105[id](gruppe,a)
  else if(rahmen100[id]?.[0]===key){
   if(id==='striker'||id==='m2')schale100(gruppe,a,'kurzrahmen')
   else grundform(gruppe,a,'kurzrahmen')
   bau100[id](gruppe,a)
  }else if(rahmen96[id]?.[0]===key)bau96(gruppe,a)
  else if(rahmen90[id]?.[0]===key)bau90(gruppe,a)
  else if(rahmen85[id]?.[0]===key)rahmenModell85(gruppe,a)
  else if(rahmen84[id]?.[0]===key)karabiner84(gruppe,a)
  else if(rahmen80[id]?.[0]===key)bau80(gruppe,a)
  else if(rahmen70[id]?.[0]===key){
   if(id!=='striker')grundform(gruppe,a,'kurzrahmen')
   gehaeuse70(gruppe,a)
  }
  else if(rahmen61[id]?.[0]===key)bau61(gruppe,a,key)
  else if(rahmen56[id]?.[0]===key)bau56(gruppe,a,key)
  else if(istRahmen46(id,key))bau46(gruppe,a,key)
  else if(a.neu?.spezial||a.neu?.serie128||a.neu?.serie136||a.neu?.serie142||a.neu?.serie138){
   schale100(gruppe,a,key)
   if(key==='kitmodern'||key==='kittaktik')baueKit(gruppe,a,key)
  }
  else if(a.neu?.neu112){
   schale100(gruppe,a,'none')
   if(key==='kitmodern'||key==='kittaktik')baueKit(gruppe,a,key)
   else umbau112(gruppe,a,key)
  }else if(key==='kitmodern'||key==='kittaktik'){
   grundform(gruppe,a,kitBasis(id))
   baueKit(gruppe,a,key)
  }else if(key===umbau35[id]){
   rahmenBauen(gruppe,a,false,key)
  }else if(key==='frei32'){
   if(a.neu?.hundert)schale100(gruppe,a,'none')
   baueFrei32(gruppe,a)
  }else if(ist29a(key))zusatz29a(gruppe,a,key)
  else if(ist29bc(key)){
   grundform(gruppe,a,basis29bc(id,key))
   if(key.endsWith('c'))rahmen29c(gruppe,a,key)
   else if(mg29b.includes(id))rahmenMG29(gruppe,a,key)
   else rahmen29b(gruppe,a,key)
  }else grundform(gruppe,a,key)
  rahmen45(gruppe,a,key)
  rahmen52(gruppe,a,key)
  rahmen54(gruppe,id,key)
  rahmen59(gruppe,id,key)
  rahmen64(gruppe,id,key)
  schacht68(gruppe,a,key)
  if(a.mitnehmer)bake(a.mitnehmer)
  rahmen[key]=bake(gruppe)
 }
 if(a.rahmenAktiv!==rahmen[key]){
  // Auch bei unveränderter Lauflänge muss die neue Schale zum Lauf passen.
  a.frontDelta=undefined
  if(a.kit29d)wechselKit(a,key)
  if(a.frei32)for(const teil of a.frei32.teile)teil.visible=key==='frei32'
  if(a.kurzgriff!=null||a.blockgriff!=null){
   a.grundgriff??=a.offSerie??a.off[2]
   a.offSerie=key==='ultrakurz'?a.blockgriff:key==='kurzrahmen'?a.kurzgriff??a.grundgriff:a.grundgriff
   a.off[2]=a.offSerie
  }
 }
 if(a.lochmantel)a.lochmantel.visible=key==='none'
 if(a.beschlag29)a.beschlag29.visible=key===rahmen29[id][0]
 if(a.mitnehmer)a.mitnehmer.visible=key==='langrahmen'
 for(const p of a.sockel)p.visible=key!=='none'||p.userData.serie
 if(a.rahmenAktiv.gelenkTeil)a.rahmenAktiv.gelenkTeil.visible=false
 a.rahmenAktiv.visible=false
 a.rahmenAktiv=rahmen[key]
 a.rahmenAktiv.visible=true
 if(a.rahmenAktiv.gelenkTeil)a.rahmenAktiv.gelenkTeil.visible=true
 if(id==='mortar')a.neu.klappe.scale.z=a.rahmenAktiv.klappenLaenge??1
 if(id==='striker')a.neu.aussen46.visible=key!=='freilauf46'
 if(id==='axe')a.neu.serienHebel.visible=!a.rahmenAktiv.gelenkTeil
 if(id==='nitro')a.neu.serienVorderschaft.visible=!a.rahmenAktiv.gelenkTeil
 if(a.magHinten){
  a.magHome=imHeck(id,key)?a.magHinten:a.magVorn
  const hub=a.magHome[2]-a.magVorn[2]
  if(a.schacht26)a.schacht26.position.z=hub
  if(a.heckschlitten){
   a.heckschlitten.position.z=heck56[id]?hub:hub?a.magHome[2]+24:0
   a.fenster.userData.serieZ??=a.fenster.position.z
   a.fenster.position.z=a.fenster.userData.serieZ+hub
   if(hub&&heck90[id]){
    a.heckschlitten.position.z=heck90[id]+60
    a.fenster.position.z=heck90[id]-6
   }
   if(hub&&heck80[id])a.heckschlitten.position.z=heck80[id]+59
   if(hub&&heck61[id]){
    // Der Repetiergriff bzw. die Rücklaufgruppe haben ihren Nullpunkt
    // weiter hinten als der Schacht. Der eigene Verschlusshub bleibt frei.
    a.heckschlitten.position.z=heck61[id]+(id==='m82'?51:41)
    a.fenster.position.z=heck61[id]-6
   }
  }
  if(id==='snake'){
   // Beide Verschlüsse und der reale Hülsenauswurf folgen dem Schacht.
   a.neu.verschlusslager.position.z=hub
   a.fenster.position.z=a.magHome[2]+12
  }
 }
 if(a.kippsteg)a.kippsteg.visible=key==='kippsteg'
 a.points.gehaeuse.position.set(-24,-6,-Math.min(137,a.front*.49))
}
