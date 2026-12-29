import {lastwechsel86} from './arms-nachgriff86.js'
// Der Lastwechsel beginnt im Handgelenk. Die übrigen Körperteile werden
// wie gewohnt nach dem endgültigen Ausrichten der Waffe daran gebunden.
// Grifföffnung, Rollrichtung, Hebelarm des Magazinbodens (mm).
const kasten=[.18,.032,24],patrone=[.05,-.087,11]
const boden={
 sichel85:[.31,-.136,46],bogen75:[.39,-.18,68],speiche80:[.8,.143,55],faecher80:[.43,.089,51],
 light:[.12,.023,15],long:[.21,.058,39],extra:[.28,.061,46],stick:[.23,.079,62],
 curve:[.34,-.091,54],clear:[.24,-.042,26],clearPair:[.58,-.083,38],
 drum:[.74,.105,43],compactDrum:[.61,.089,34],twin:[1,.126,57],
 box:[.43,.071,38],pack:[.88,-.113,48],coupled:[.67,-.091,47],
 coil:[.69,-.077,28],beltDrum:[.83,-.14,52],cassette:[.53,-.086,33]
}
const teller=new Set(['dp27','lewis'])
const schnecke=new Set(['bizon','calico'])
const streifen=new Set(['garand','k31','sks','mosin','c96'])
const kipplauf=new Set(['double','nitro','gl','flare','billard','cop357'])
const oben=new Set(['p90','g11','bren','calico','dp27','lewis'])
const kipp=[.33,-.107,33],clip=[.14,.119,16]
const rampe=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
const hub=(p,a,b,c,d)=>rampe(p,a,b)*(1-rampe(p,c,d))

function aufnahme(a,typ){
 if(streifen.has(a.id))return clip
 if(kipplauf.has(a.id))return kipp
 if(!a.mag)return patrone
 if(teller.has(a.id))return boden.drum
 if(schnecke.has(a.id))return boden.coil
 if(a.gurtDeckel||a.neu?.gurt)return typ==='beltDrum'?boden.beltDrum:boden.pack
 if(a.id==='six12')return boden.twin
 return boden[typ]??kasten
}

// Die Hubmarken sind lokal zur gerade tätigen Hand. Bei einem Einzelhub
// umfasst der Daumen jede neue Patrone, auch bei ungleichen Ladedauern.
export function handlauf65(a,g,v,pruefung,typ,impuls,druck,feder){
 const {view,reload:r,rp:p}=v
 if(g.under?.active||r?.fromCase)return
 const {id,side,body}=a
 if(id==='bar'||id==='blade'||id==='throwing'||id==='saw'||id==='bow'&&!r)return
 if(!g.akimbo&&r&&r.kind!=='koppeln')lastwechsel86(a,v,typ)
 const [weite,rolle,hebel]=aufnahme(a,typ)
 const hoch=oben.has(id)||streifen.has(id)?-1:1
 const hinten=a.magHome?.[2]>80
 const last=Math.min(1,(a.front||0)/860)
 const bewegung=view.amount
 if(pruefung){
  const {u,erste,letzte,hold,raised}=pruefung
  // Beide Handgelenke führen ihre Prüfbewegung zeitversetzt aus.
  const t=g.akimbo?rampe(u,side>0?.14:.44,side>0?.42:.73):rampe(u,erste-.07,letzte+.066)
  const neigen=4*t*(1-t)*hold*bewegung*(g.akimbo?raised:1)
  const abrollen=neigen*(1-2*t)
  const fenster=typ==='clear'||typ==='clearPair'
  body.rotation.z+=side*hoch*(neigen*rolle+abrollen*(fenster?.25:.12))
  body.rotation.x+=abrollen*(hinten?-.134:.046+last*.07)
  body.position.z+=(hinten?1:-1)*abrollen*hebel
  v.probe65=neigen
  v.roll65=abrollen
  v.weite65=weite
 }else if(r){
  if(r.kind==='koppeln')return
  const rest=side<0?r.initialLeft:r.initial
  // Beim Teilwechsel fängt der Handballen die verbleibende Masse ab.
  // Beim Leerwechsel sind Mittel- und Ringfinger früher wieder frei.
  const alt=r.fast?0:Math.min(1,(rest||0)/Math.max(1,v.cap))
  const halten=hub(p,.09,.23,.32,.48)*alt*bewegung
  const schwenk=hub(p,.31,.46,.507,.66)*bewegung
  const paar=g.akimbo?hub(p,.041,.161,.78,.968)*bewegung:0
  const zug=schwenk-halten
  body.rotation.z+=side*(rolle*zug+.063*paar)
  body.rotation.x+=hoch*(.016+.036*weite)*zug
  body.position.y+=hoch*hebel*(.33*halten-.18*schwenk)+paar*(8+9*weite)
  body.position.z-=paar*(11+last*21)
  v.weite65=weite
  v.halten65=halten
  v.fassen65=schwenk
  v.paar65=paar
 }else{
  // Kurzer Gegenzug nach dem Schuss. Ein gefüllter Kasten am Heck
  // bremst anders als ein Teller über der Laufachse.
  const voll=Math.min(1,(side<0?g.left:g.mag)/Math.max(1,v.cap))
  const kraft=bewegung*(1-v.aim)*(1-(v.waffe.brace||0))*(1-.39*weite*voll)
  const gegen=(druck-.68*feder)*kraft
  body.rotation.z+=side*hoch*rolle*.26*gegen
  body.rotation.x+=(hinten?-1:1)*(.006+.016*last)*(impuls-.64*feder)*kraft
  body.position.z+=hebel*.087*gegen
  v.schlag65=gegen
 }
}

// Erst der Daumen, dann die Fingerkuppen. Lokale Gelenke werden in
// handarbeit pro Bild zurückgesetzt, auch nach rückwärts gespielten Filmen.
export function finger65(v,main,off){
 const druck=v.schlag65
 if(druck){
  main.daumen.rotation.x-=.093*druck
  main.glieder[1].ende.rotation.y+=.12*druck
  main.glieder[2].mitte.rotation.y+=.081*druck
  if(!v.view.pair)off.daumen.rotation.x-=.084*druck
 }
 if(v.probe65){
  const hub=v.probe65,weg=v.roll65
  main.daumen.rotation.x-=.09*hub
  main.glieder[2].ende.rotation.y+=.14*hub
  if(!v.view.pair){
   off.daumen.rotation.y+=.39*weg
   off.druck.rotation.y-=.18*weg
   off.glieder[0].ende.rotation.y+=.13*hub
   off.glieder[2].mitte.rotation.z+=.17*v.weite65*hub
  }
 }
 if(v.fassen65==null)return
 const {weite65:w,halten65:alt,fassen65:griff,paar65:paar}=v
 const schub=(v.andruck65||0)*v.view.amount
 const loesen=(v.freigabe65||0)*v.view.amount
 main.daumen.rotation.y-=.13*paar+.078*alt
 main.glieder[0].ende.rotation.y+=.11*paar
 off.daumen.rotation.x-=.16*griff+.14*schub
 off.daumen.rotation.y+=.21*w*griff-.25*schub
 off.druck.rotation.y+=.21*schub-.26*loesen
 // Beim Halten liegt der Boden auf den letzten beiden Fingern. Breite
 // Kästen und Trommeln werden mit dem Handballen unterfangen.
 for(let i=0;i<off.glieder.length;i++){
  const {mitte,ende}=off.glieder[i]
  mitte.rotation.z+=(i-1)*(.096*w*griff+.073*loesen)
  mitte.rotation.y-=.14*w*griff+.12*loesen
  ende.rotation.y+=(i*.12*alt+.14*schub)-(.16+.045*i)*loesen
 }
}
