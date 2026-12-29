// Das Daumenloch entsteht zwischen zwei profilierten Holmen. Die Öffnung
// ist von beiden Seiten frei, einschliesslich der schrägen Sicht im Spiel.
import {form} from './arms-form31.js'
import {maserung} from './arms-schafthals.js'
import {coal,iron,wood,leather,box,screw,bevel,rod} from './arms-mesh.js'

const seiten=[-1,1]
export const griffFarbe={fern:0x276265,svd:0xb06a3f,vss:wood,pkm:0x884323}

function schaftkappe(q,z,y,h,b){
 form(q,iron,[[z-5,y,b-1,h-2],[z+1,y,b,h]])
 form(q,coal,[[z,y,b,h],[z+9,y,b,h],[z+14,y,b-2,h-4]])
 for(let j=-4;j<=4;j++)box(q,iron,0,y+j*(h-10)/4,z+15,1.6*b,4,4)
}

// Die Serienauflage der AWM beginnt im Koordinatensystem des Gehäuses.
// Die Schulterkappe und der Schlitten bleiben an ihren bisherigen Sitzen.
export function awmSchaft(q){
 const c=griffFarbe.fern,dunkel=0x22333a
 form(q,c,[[32,-15,25,19],[57,-14,29,24],[71,-10,29,20],[87,-6,28,16],
  [99,-9,27,18],[110,-17,27,27],[115,-27,27,38],[119,-36,28,48],
  [136,-37,29,53],[170,-32,30,48],[218,-27,30,44],[251,-28,30,51],[284,-31,30,56]])
 form(q,c,[[13,-106,16,8],[24,-104,21,14],[44,-103,22,15],[64,-101,19,12],
  [85,-97,18,12],[100,-91,20,14],[112,-81,23,17],[123,-70,26,22],[144,-63,26,22]])
 form(q,dunkel,[[136,11,23,5],[149,16,26,9],[239,16,26,9],[251,11,21,6]])
 form(q,coal,[[144,21,22,4],[157,24,25,6],[231,24,25,6],[245,21,22,4]])
 form(q,dunkel,[[258,-29,29,47],[267,-30,31,55],[291,-31,31,57]])
 schaftkappe(q,291,-31,59,32)
 for(const s of seiten){
  screw(q,s*29,-28,131,4)
  screw(q,s*30,-38,232,5)
  screw(q,s*31,-4,274,4)
  bevel(q,dunkel,s*30,-47,184,3,12,55,1)
  bevel(q,iron,s*31,-46,184,2,5,42,1)
  for(let j=0;j<3;j++)box(q,iron,s*31,-30,263+8*j,3,69,3)
 }
}

function holm(q,c,profil){
 form(q,c,profil)
 maserung(q,profil)
}

// Die übrigen Schäfte beginnen an der bestehenden Wechselaufnahme.
// Der untere Holm greift unter den Handballen, oberhalb davon bleibt
// Platz für die einzeln austauschbaren Griffschalen.
function vss(q,l){
 const c=griffFarbe.vss
 holm(q,c,[[-23,-11,20,19],[-4,-13,23,22],[16,-10,23,21],[39,-7,22,16],
  [78,-7,22,14],[126,-8,23,15],[l-52,-10,24,16],[l-27,-18,24,23],[l,-25,25,30]])
 holm(q,c,[[-30,-104,16,10],[-16,-103,21,15],[4,-101,21,15],[28,-96,18,12],
  [82,-91,17,11],[141,-87,18,11],[l-56,-84,19,13],[l-23,-78,22,17],[l,-73,24,20]])
 // Der schmale schräge Steg trennt das Daumenloch vom hinteren Fenster.
 form(q,c,[[66,-84,16,10],[79,-75,17,17],[106,-39,17,18],[120,-23,18,14],[132,-16,18,8]])
 form(q,c,[[l-44,-48,17,12],[l-41,-47,20,25],[l-32,-45,22,36],[l-17,-44,25,45],[l,-44,25,49]])
 schaftkappe(q,l,-44,51,26)
 for(const s of seiten){
  screw(q,23*s,-11,27,3)
  screw(q,25*s,-41,l-11,4)
  rod(q,0x693320,[s*17,-76,80],[s*17,-33,111],1)
 }
}

function svd(q,l){
 const c=griffFarbe.svd
 holm(q,c,[[-28,-13,19,17],[-4,-11,23,22],[15,-9,23,22],[38,-5,22,15],
  [63,-4,21,12],[120,-5,21,12],[l-68,-5,22,13],[l-35,-13,24,20],[l,-24,25,31]])
 holm(q,c,[[-32,-105,16,9],[-14,-104,21,15],[8,-101,22,16],[31,-97,19,11],
  [67,-94,17,10],[120,-89,17,9],[l-60,-87,17,10],[l-26,-83,21,13],[l,-79,24,18]])
 form(q,c,[[l-61,-45,17,7],[l-53,-45,19,24],[l-39,-43,22,37],[l-19,-43,25,47],[l,-44,25,52]])
 // Lederbacke mit zwei seitlichen Klammern, auf dem oberen Holzsteg.
 form(q,leather,[[58,3,20,7],[73,7,24,11],[155,7,24,11],[171,3,21,7]])
 for(const s of seiten){
  for(const z of [77,149]){
   bevel(q,iron,s*24,0,z,5,26,9,2)
   screw(q,s*26,-6,z,2.5)
  }
  bevel(q,leather,s*25,-52,l-19,3,26,11,1)
  bevel(q,coal,s*26,-52,l-19,2,19,5,1)
  screw(q,23*s,-15,22,3)
 }
 schaftkappe(q,l,-44,54,26)
}

function pkm(q,l){
 const c=griffFarbe.pkm
 holm(q,c,[[-9,-10,27,27],[18,-13,27,29],[36,-16,25,27],[52,-17,23,24],
  [69,-13,22,20],[88,-8,22,16],[128,-6,22,13],[l-43,-7,24,16],[l-20,-16,26,24],[l,-24,27,33]])
 holm(q,c,[[20,-22,22,12],[37,-26,23,16],[54,-31,22,15],[73,-42,20,13],
  [98,-58,19,12],[145,-76,19,12],[l-50,-82,20,13],[l-24,-85,24,14],[l,-84,26,17]])
 form(q,c,[[l-52,-49,17,8],[l-47,-48,19,23],[l-39,-46,22,34],[l-23,-46,25,46],[l,-46,27,55]])
 schaftkappe(q,l,-46,56,28)
 for(const s of seiten){
  screw(q,s*26,-15,27,4)
  screw(q,s*26,-55,l-16,4)
  rod(q,iron,[s*19,-84,152],[s*19,-101,156],2.7)
  rod(q,iron,[s*19,-101,156],[0,-101,156],2.7)
 }
}

export function lochschaft(q,id,k,l){
 if(k==='thumb'&&id==='vss')vss(q,l)
 else if(k==='thumb'&&id==='svd')svd(q,l)
 else if(k==='wood'&&id==='pkm')pkm(q,l)
 else return false
 return true
}
