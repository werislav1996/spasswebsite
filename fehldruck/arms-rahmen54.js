// Die Wangen werden beim Bau direkt in den Puffer des Kits geschrieben.
// Alle Masse sind lokal. Vordere Beschläge folgen damit auch der Skalierung
// des Laufbetts. Schlitten, Scharnier und Magazinschacht bleiben separat.
import {coal,iron,steel,wood,box,rod,bevel,screw} from './arms-mesh.js'
import {form} from './arms-form31.js'
const seiten=[-1,1],schiefer=0x394b59,oliv=0x51604d

// Zwischen den Kontaktflächen der zwei Querschnitte entsteht ein
// abgeschrägter, geschlossener Schuh mit einer schmalen Absetzkante.
function schuh(p,v,h,x,y,t,c=schiefer){
 const l=h-v
 form(p,c,[[v,y+3,x*.68,6],[v+l*.18,y-t*.39,x*.92,6+t*.44],
  [h-l*.32,y-t*.5,x,6+t*.5],[h-l*.13,y-t*.48,x,5+t*.44],[h,y+4,x*.72,6]])
 for(const s of seiten){
  box(p,iron,s*x,y-t*.51,h-l*.31,3,4,l*.29)
  screw(p,s*x,y-t*.5,h-l*.23,2.4)
 }
}
// Die gestuften Kühlrippen setzen am tragenden, durchlaufenden Kern an.
// Sie liegen links und rechts der Stütze und lassen die Mitte offen.
function rippen(p,v,h,x,y,t,n){
 const d=(h-v)/n
 for(const s of seiten){
  const b=Math.min(12,x*.65)
  bevel(p,iron,s*x,y+1,(v+h)/2,b,18,h-v,3)
  for(let i=0;i<n;i++){
   const tiefe=t*(i===0?.67:i===n-1?.75:1)
   box(p,i===0?steel:schiefer,s*x,y-tiefe*.43,v+d*(i+.5),b+2,tiefe+7,d*.52,-.19)
  }
 }
}
// Aussen ein Fachwerk mit echtem Durchblick, innen die freie Bahn
// für die Haltehand oder den Schlitten der Vorderpumpe.
function fachwerk(p,v,h,x,y,t,n=3){
 const b=Math.min(15,t*.45),u=t-b*.5,l=h-v,e=Math.min(t*.8,l*.21)
 for(const s of seiten){
  const a=x*s
  bevel(p,schiefer,a,y-u,(h+v)*.5,b,b,l-2*e+b,Math.min(4,b*.32))
  for(let j=0;j<n;j++){
   const z=v+l*j/(n-1),fuss=v+e+(l-2*e)*j/(n-1)
   rod(p,j?iron:steel,[a,y+9,z],[a,y-u,fuss],b*.44)
  }
  screw(p,a+s*b*.5,y-u,h-e,Math.min(4,b*.25))
 }
}
// Geteilte Schwalbenschwanz-Aufnahme. Die offene Mitte lässt Platz
// für die Finger sowie das Einsetzen von Kassetten und Magazinen.
function sattel(p,v,h,x,y,t,n=3){
 const b=Math.min(11,x*.61),l=h-v
 for(const s of seiten){
  bevel(p,schiefer,x*s,y+4-t*.42,(h+v)*.5,b+2,t+13,l*.87,3)
  for(let i=0;i<n;i++)box(p,coal,s*(x+b*.5),y+4-t*.46,v+l*(.22+i*.56/(n-1)),4,t*.72+6,l*.21/n,.32)
  bevel(p,iron,x*s,y-t+2,v+l*.31,b+4,9,l*.34,3)
  box(p,steel,x*s,y-t-2,v+l*.31,b+1,4,l*.22)
 }
}
// Die Bügel werden in einzelnen Segmenten entlang der Flanke eingesetzt.
// Hinter dem letzten Segment muss insbesondere der Magazinweg offen sein.
function bogen(p,v,h,x,y,t,n=2){
 const l=(h-v)/n,b=Math.min(8,t*.26)
 for(const s of seiten)for(let i=0;i<n;i++){
  const z=v+i*l,a=s*x
  rod(p,iron,[a,y+8,z],[a,y-t,z+l*.24],b)
  rod(p,schiefer,[a,y-t,z+l*.24],[a,y-t*.79,z+l*.73],b)
  rod(p,steel,[a,y-t*.79,z+l*.73],[a,y+8,z+l],b*.78)
 }
}
// Längliche Auflage mit separat gefassten Endstücken.
function schlittenbett(p,v,h,x,y,t,c=oliv){
 const l=h-v
 form(p,c,[[v,y+3,x*.8,6],[v+l*.29,y-t*.46,x,t*.53+7],
  [h-l*.19,y-t*.47,x*.89,t*.52+6],[h,y+1,x*.72,7]])
 for(const f of [.24,.76]){
  const breite=x*(f<.5?2:1.86)
  bevel(p,iron,0,y-t*.47,v+l*f,breite+4,t+16,Math.min(14,l*.09),4)
 }
}

// Die Schnecke der Bizon braucht den Raum unter dem Lauf beim Nachladen.
// Ein längs geteilter Rücken legt die Visierlinie in der Mitte frei.
function schnecke(p,v,h,x,y,t,n){
 for(const s of seiten){
  bevel(p,iron,s*x,y,(v+h)*.5,13,17,h-v,4)
  for(let i=0;i<n;i++){
   const z=v+(h-v)*(i+.5)/n
   if(n>4)box(p,schiefer,x*s,y+t*.36,z,13,t+7,11,.22)
   else rod(p,schiefer,[x*s,y,z-10],[x*s,y+t,z+11],6)
  }
  if(n<=4)bevel(p,steel,x*s,y+t,(v+h)*.5,11,11,h-v-20,3)
 }
}

// Die Pumpen und Ladeklappen brauchen die Unterseite über den gesamten
// Hub. Zwei getrennte obere Laufstege lassen die Sicht durch die Mitte.
function laufsteg(p,v,h,x,y,t,n,c=iron){
 const l=h-v,b=Math.min(11,x*.82)
 for(const s of seiten){
  const a=s*x
  bevel(p,c,a,y,(v+h)*.5,b+1,15,l,3)
  if(n<0){
   bevel(p,schiefer,a,y+t,(v+h)*.5,b,11,l*.85,3)
   for(let i=0;i<=-n;i++){
    const z=v+i*l/(-n),versatz=i===-n||i%2?-.11:.11
    rod(p,i%2?iron:steel,[a,y,z],[a,y+t,z+versatz*l],5)
   }
  }else{
   for(let i=0;i<n;i++)bevel(p,c,a,y+t*.43,v+(i+.5)*l/n,b+2,t+5,l*.66/n,3)
  }
 }
}

// Pro Modell sind beide Aufnahmen an der tatsächlich verfügbaren Stelle
// festgelegt. Aufbau, vorderes und hinteres Ende, seitlicher Abstand,
// Sitzhöhe, Tiefe und gegebenenfalls Rippenteilung oder Werkstoff.
const paare={
 // Kurzwaffen. Die Vorderkante endet hinter der Mündung des kurzen Laufs.
 pistol:[[schuh,-125,-80,16,-21,10],[sattel,-110,-54,18,-22,18]],
 eagle:[[rippen,-157,-99,18,-18,14,4],[schuh,-133,-54,21,-24,19]],
 taser:[[sattel,-100,-57,21,-25,13],[fachwerk,-103,-24,19,-24,31,2]],
 b93:[[schlittenbett,-137,-84,17,-21,9,iron],[rippen,-127,-52,17,-21,24,5]],
 cop357:[[schuh,-78,-29,15,-16,8],[sattel,-92,-43,17,-14,17]],
 lemat:[[schlittenbett,-201,-141,17,-18,14,wood],[rippen,-205,-112,18,-18,25,5]],
 gyrojet:[[schuh,-174,-114,16,-2,13],[fachwerk,-183,-91,15,4,31,3]],
 rsh12:[[rippen,-207,-149,21,-16,18,4],[sattel,-193,-78,22,-19,27,5]],
 judge:[[sattel,-161,-108,16,-14,12],[schuh,-181,-73,19,-14,27]],
 alien:[[schuh,-147,-94,17,-17,12],[rippen,-149,-69,17,-19,22,6]],
 af2011:[[rippen,-143,-79,20,-16,11,5],[fachwerk,-124,-53,22,-18,24,2]],
 chronos:[[sattel,-142,-84,16,-15,16],[schuh,-127,-42,18,-19,22]],
 tomahawk:[[schuh,-123,-65,14,-17,9],[sattel,-133,-82,15,-19,18]],
 // MPs: beim P90 liegt der Ansatz unter dem Heck. Am Bizon läuft er
 // seitlich am Schneckenmagazin vorbei, der obere Visierkanal bleibt frei.
 uzi:[[rippen,-149,-72,19,-35,21,5],[schuh,-137,-44,20,-32,29]],
 p90:[[rippen,55,155,26,-78,29,6],[fachwerk,51,211,23,-72,56,4]],
 mp7:[[schuh,-207,-133,19,-36,16],[fachwerk,-219,-79,20,-29,38,3]],
 bizon:[[schnecke,-366,-236,19,21,17,7],[schnecke,-376,-174,18,20,34,4]],
 fmg9:[[schlittenbett,-184,-115,19,-27,14],[sattel,-194,-93,22,-29,23,5]],
 mp9:[[schuh,-203,-101,21,-28,17],[rippen,-187,-62,21,-28,33,6]],
 thompson:[[schlittenbett,-342,-226,23,-25,17,wood],[bogen,-357,-204,20,-19,39]],
 mac10:[[rippen,-148,-92,17,-25,16,4],[sattel,-143,-39,19,-22,23,4]],
 calico:[[schuh,-191,-81,21,-26,18],[fachwerk,-186,-47,22,-21,36,3]],
 // Langwaffen und Bullpups. Bei Zufuhr aus dem Heck sitzt das gesamte
 // Bauteil vor dem Abzug oder hinter der Öffnung, nie quer im Schacht.
 sg550:[[schuh,-382,-229,26,-31,21],[fachwerk,-412,-217,24,-31,43,4]],
 akm:[[schlittenbett,-331,-215,24,-28,22,wood],[rippen,-364,-214,22,-35,37,8]],
 lever:[[rippen,-345,-216,20,-38,25,6],[bogen,-414,-169,17,-35,46,3]],
 aug:[[schuh,-274,-124,25,-41,27],[sattel,-286,-133,26,-44,47,6]],
 famas:[[rippen,-238,-104,25,-39,28,7],[fachwerk,-255,-52,26,-38,54,4]],
 g36c:[[sattel,-341,-211,25,-32,21,6],[bogen,-350,-159,19,-27,43]],
 g11:[[schuh,-327,-172,28,-66,29],[fachwerk,-344,-82,27,-63,56,5]],
 vss:[[schlittenbett,-334,-214,23,-38,21],[rippen,-348,-177,22,-37,41,7]],
 sg553:[[rippen,-312,-204,22,-32,21,6],[fachwerk,-317,-163,22,-31,41,3]],
 tkb059:[[schlittenbett,-359,-195,32,-30,23],[sattel,-344,-118,32,-29,44,7]],
 fg42:[[schuh,-467,-301,25,-24,24],[fachwerk,-438,-214,23,-30,46,4]],
 ash12:[[rippen,-311,-173,28,-38,28,5],[sattel,-337,-129,28,-35,49,6]],
 f2000:[[schuh,-387,-239,31,-39,32],[fachwerk,-383,-160,32,-44,69,5]],
 snake:[[schlittenbett,-330,-206,34,-11,20,schiefer],[bogen,-379,-195,36,-13,42]],
 // Bei Präzisionsgewehren ist vor der Hülse Platz für längere Übergänge.
 rifle:[[schlittenbett,-374,-228,24,-37,18,wood],[fachwerk,-407,-207,21,-33,45,4]],
 s18:[[schuh,-789,-536,16,5,27],[rippen,-848,-474,16,9,51,14]],
 sg550sn:[[rippen,-410,-249,23,-33,28,8],[sattel,-481,-234,25,-30,42,7]],
 wa2000:[[schlittenbett,-316,-156,31,-45,25,wood],[fachwerk,-322,-108,31,-44,58,4]],
 m95:[[sattel,-328,-169,30,-42,26,6],[bogen,-357,-111,28,-42,57,3]],
 martini:[[schlittenbett,-521,-348,19,-18,22,wood],[rippen,-527,-248,19,-20,32,10]],
 intervention:[[schuh,-486,-319,25,-16,22],[fachwerk,-537,-265,26,-16,46,4]],
 gotthard:[[rippen,-321,-247,24,-34,26,5],[bogen,-384,-200,25,-31,48,2]],
 // Flinten. Die Schienen sind von der Pumpengruppe getrennt.
 double:[[schuh,-96,-44,24,-30,15,wood],[sattel,-95,-18,26,-29,26]],
 spas:[[laufsteg,-425,-262,21,23,19,8],[laufsteg,-426,-202,20,22,35,-5]],
 ksg:[[laufsteg,-402,-232,18,14,22,6],[laufsteg,-418,-195,22,17,48,-6]],
 hs10:[[sattel,-275,-132,26,-40,24,4],[bogen,-289,-77,23,-42,53,3]],
 w1897:[[laufsteg,-364,-210,14,26,18,7,wood],[laufsteg,-424,-202,15,26,29,-4]],
 shockwave:[[laufsteg,-263,-166,13,23,16,5],[laufsteg,-331,-175,15,21,27,-3]],
 six12:[[rippen,-234,-126,29,-43,32,5],[sattel,-218,-79,28,-55,46,5]],
 neostead:[[schuh,61,174,28,-33,20],[fachwerk,53,200,25,-33,42,3]],
 nitro:[[rippen,-86,-36,26,-21,14,4],[schuh,-92,-13,25,-22,26,wood]],
 axe:[[schlittenbett,-262,-148,20,-29,13,wood],[rippen,-257,-102,19,-30,28,7]],
 // Gurt- und Trommelsysteme. Die offenen Flanken unterbrechen den
 // festen Laufmantel. Kein zusätzlicher Träger vor dem Gurt oder Rotor.
 gatling:[[rippen,-204,-42,51,-54,34,8],[sattel,-231,38,47,-52,55,9]],
 mag58:[[schuh,-481,-312,27,-38,27],[rippen,-511,-257,26,-42,44,9]],
 m2:[[schlittenbett,-689,-452,45,-28,24,iron],[fachwerk,-663,-317,46,-32,63,6]],
 // Werfer und Mehrfachrohre. Die Einführseite der Kassette bleibt frei.
 gl:[[schuh,-129,-70,26,-33,15],[fachwerk,-133,-36,24,-29,34,3]],
 rocket:[[sattel,-321,-207,34,-17,27,5],[fachwerk,-339,-58,35,-15,66,5]],
 sechser:[[schuh,-462,-343,24,-19,24],[rippen,-469,-301,25,-24,39,7]],
 quad:[[schlittenbett,-443,-182,75,-11,31,iron],[fachwerk,-442,-59,77,-13,75,7]],
 xm25:[[rippen,-269,-157,29,-41,28,5],[fachwerk,-294,-79,28,-32,59,5]],
 gm94:[[schuh,-141,-53,25,-22,17],[sattel,-159,-36,24,-24,32,5]],
 piat:[[schlittenbett,-294,-146,29,-23,22],[bogen,-344,-106,28,-22,56,3]],
 tvrocket:[[schuh,-174,-85,24,-27,15],[fachwerk,-168,-47,24,-25,37,3]],
 sticky:[[rippen,-162,-69,35,-41,22,6],[sattel,-162,-45,37,-42,36,4]],
 mortar:[[schlittenbett,-167,-83,24,-26,15,wood],[bogen,-169,-54,23,-24,33]],
 javelin:[[rippen,-256,-127,42,-21,23,6],[sattel,-276,-76,43,-23,43,6]],
 billard:[[schuh,-149,-84,24,-23,16],[fachwerk,-162,-44,26,-19,31,3]],
 // Werkzeuge und Steuergeräte. Einbau am Rumpf, fern vom Auslöser,
 // von den drehenden Exzentern und von den Flug- und Fahrmodulen.
 bow:[[rippen,-361,-231,18,-57,22,5],[fachwerk,-371,-174,19,-61,37,3]],
 nail:[[sattel,-118,-52,26,-31,18],[bogen,-117,-38,26,-29,39,1]],
 rivet:[[schuh,-321,-159,24,-26,19],[fachwerk,-324,-136,26,-25,44,4]],
 flamer:[[rippen,-349,-185,25,-29,24,8],[schlittenbett,-343,-152,26,-34,33,schiefer]],
 corner:[[schuh,-183,-111,23,-31,17],[fachwerk,-171,-66,21,-45,38,3]],
 compound:[[schuh,-88,-33,11,-14,12,wood],[bogen,-86,-19,11,-13,20,1]],
 throwing:[[schuh,-64,-38,12,1,9,wood],[fachwerk,-63,-21,14,-3,18,2]],
 blade:[[rippen,-59,-16,15,-3,12,4],[schuh,-65,11,16,-6,13]],
 saw:[[sattel,-167,-106,39,-49,19],[fachwerk,-182,-82,41,-47,39,3]],
 luchs:[[schlittenbett,-391,-245,22,-19,17],[rippen,-415,-244,22,-20,32,7]],
 gaemse:[[rippen,-235,-160,22,-32,24,5],[fachwerk,-240,-73,22,-24,43,3]],
 hornisse:[[schuh,-171,-88,29,-21,16],[sattel,-197,-76,33,-19,29,5]],
 murmeltier:[[schlittenbett,-270,-174,34,-21,16,iron],[fachwerk,-278,-123,34,-21,36,4]]
}

export function rahmen54(p,id,key){
 if(key!=='kitmodern'&&key!=='kittaktik')return
 const paar=paare[id]
 if(!paar)return
 const [bau,...masse]=paar[key==='kitmodern'?0:1]
 bau(p,...masse)
}
