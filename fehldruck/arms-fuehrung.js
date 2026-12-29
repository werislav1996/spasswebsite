import {arsenal120} from './arsenal120.js'
import {doppeltrommel,usasTrommel} from './ausruestung.js'
import {wechselMarken,wechselzeit} from './arms-zeit.js'
import {handlauf65} from './arms-handlauf65.js'
import {rahmenpose60} from './arms-rahmenpose60.js'

// Die Hände führen den Körper vor dem Anlegen an die beweglichen Teile.
// So bleibt jeder Griff im lokalen Raum fest. Die Kamera bleibt unberührt.
// Je Zeile: Prüfrollwinkel, Prüfschwenk, Laderollwinkel, Ladeschwenk,
// Reaktion auf den Anschlag der Ladung (rechts, oben, hinten in mm).
const lager={}
function lage(ids,...werte){
 for(const id of ids.split(' '))lager[id]=werte
}
lage('corner sticky',.32,-.18,.34,.26,1,6,-5)
lage('compound',-.23,.13,.11,-.19,0,1,-3)
lage('tvrocket mortar',.38,-.11,.43,.29,0,-6,-10)
lage('throwing blade',-.38,.21,.29,-.24,1,4,-3)
lage('saw',.27,.12,.45,.19,-2,5,-7)
lage('cop357',.32,-.13,.23,.21, 2,4,-3)
lage('martini',-.48,-.11,-.54,.22, 0,-8,-7)
lage('tkb059 ash12 f2000',.33,-.17,.41,.81, 12,8,-2)
lage('lemat',.39,-.24,-.37,.26, 5,0,-6)
lage('gyrojet',-.29,.24,.13,.18, 0,7,-2)
lage('gm94 neostead',-.44,.15,-.63,.28, 0,-2,-7)
lage('fg42',.37,-.19,.11,-.21, 14,0,-3)
lage('piat',-.49,.22,-.66,.37, 0,-16,-9)
lage('calico',-.54,-.17,.54,.26, 0,-9,2)
lage('pistol dual compact eagle g18 b93 m1911 m92 p210 mp9 fmg9 uzi mac10 mp7 mp',-.16,.12,.12,.14, 0,8,-2)
lage('p08 vp9',-.35,-.23,.15,.22, 0,7,-4)
lage('shield',.19,.14,-.12,.11, 0,6,0)
lage('taser',-.32,.14,.22,.13, 0,1,-8)
lage('revolver sw500 rhino',.31,-.17,-.19,.16, 5,0,-6)
lage('steinwaechter',-.34,.15,-.41,.23,6,11,-5)
lage('gletscher',.26,-.21,.33,.48,4,7,-6)
lage('metalstorm',.34,-.13,.28,.54,9,6,-8)
lage('alpenblick',.18,.12,.25,.39,4,1,-3)
lage('murmeltier',.21,-.17,.23,.36,8,2,-4)
lage('gotthard',.27,-.15,.19,.51,9,4,-6)
lage('chronos',.17,-.16,-.23,.14,2,0,-7)
lage('gaemse',.23,-.13,.21,.34,6,1,-4)
lage('javelin',.36,-.22,.32,.73,15,6,-12)
lage('intervention',.32,-.19,.27,.86,9,5,-8)
lage('tomahawk',.2,-.16,-.22,.14,3,0,-5)
lage('billard',.25,-.12,.25,.41,5,3,-7)
lage('hornisse',.19,-.17,.21,.35,7,0,-3)
lage('m2',.34,-.18,.43,.86,15,9,-8)
lage('luchs',-.26,.18,-.17,.23,0,-5,9)
lage('nitro',.34,-.14,.28,.79,10,4,-6)
lage('rsh12',.22,-.17,-.32,.23,6,2,-6)
lage('judge',.23,-.17,-.26,.14,2,0,-7)
lage('alien',.18,-.12,-.23,.1,2,0,-5)
lage('axe',.31,-.15,.25,.56,6,3,-4)
lage('af2011',.26,-.12,-.26,.17,4,0,-8)
lage('snake',.33,-.16,.29,.77,12,4,-4)
lage('saa striker sechser',.26,-.15,-.27,.19, 3,0,-6)
lage('double flare gl',-.27,.15,.19,.13, 0,-3,-11)
lage('lever w1887',-.37,-.18,-.22,.26, 0,-5,-8)
lage('pump spas benelli w1897 shockwave',.31,.14,-.34,.26, 0,3,-10)
lage('ksg hs10',.42,.13,.18,-.17, 0,5,-8)
lage('six12',.36,-.24,.41,.88, 12,0,0)
lage('p90 g11',-.39,.14,.27,.24, 0,-9,-4)
lage('lewis dp27 bren',-.51,-.19,.74,.41, 0,-13,0)
lage('bizon',.3,.13,.13,.18, 0,5,-10)
lage('rotation aa12 ppsh thompson chauchat',.31,-.14,.17,.22, 0,9,4)
lage('m60 mg42 lmg pkm mg34 m1919 mag58 rpd gatling',-.38,-.18,.48,.34, 7,-6,1)
lage('sks k31 c96 garand mosin',-.38,-.21,.36,.33, 0,-11,1)
lage('aug famas xm25',.3,-.2,.18,-.13, 0,10,-3)
lage('wa2000 m95',.3,-.2,.41,.71, 0,10,-3)
lage('s18',.31,-.16,.14,-.14, 12,0,0)
lage('sg550 sg550sn akm m14ebr svd stgw57 stg44 an94 fal sg553 vz61',.24,-.14,.19,.22, 0,9,5)
lage('rifle fern m82 g28',-.31,.19,.16,.23, 0,9,1)
lage('g3 mp5 mp40',-.33,.19,.24,.31, 0,9,1)
lage('scar vector carbine g36c vss m1918',.27,.12,.16,.2, 0,10,-1)
lage('nail rivet flamer',-.43,.11,.22,.14, 0,4,-7)
lage('rocket quad',.27,-.13,.19,-.13, 0,0,-13)
lage('bow harpoon',-.26,.18,-.17,.23, 0,-5,9)
lage('bar',-.51,.17,0,0, 0,0,0)

const rampe=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const hub=(t,a,b,c,d)=>rampe(t,a,b)*(1-rampe(t,c,d))
const anschlag={shell:1,insert:.42,lock:1,latch:.76,slide:.51,boltForward:.64,
 belt:.66,string:.8,valve:.47,open:-.36,unlatch:-.32,out:-.51,grip:-.19}

// Kurze Druckbewegungen in Sekunden um die tatsächliche Marke herum.
// Weder ein übersprungenes Bild noch das Zurückspulen einer Vorführung
// dürfen eine zweite Bewegung auslösen.
function kontakt(a,v){
 const r=v.reload,h=a.side<0?'L':'R'
 const t=v.elapsed+(r.hands?.indexOf(h)>0?wechselzeit(r):0)
 let kraft=0
 for(const [zeit,aktion,seite='R'] of r.marks){
  if(seite!==h||!anschlag[aktion])continue
  const d=t-zeit
  if(d<-.076||d>.168)continue
  if(aktion==='shell'||aktion==='insert'||aktion==='belt'||aktion==='string'||aktion==='lock'){
   if(aktion==='shell')v.patrone69=hub(d,-.076,-.028,.006,.056)-.69*hub(d,.009,.071,.093,.16)
   v.andruck65=Math.max(v.andruck65||0,hub(d,-.076,-.008,.006,.068))
   v.freigabe65=Math.max(v.freigabe65||0,hub(d,.018,.064,.088,.165))
  }
  const last=anschlag[aktion]*(hub(d,-.076,0,.009,.105)-.28*hub(d,.033,.102,.112,.168))
  // Schnelllader haben mehrere gleichzeitige Marken.
  if(Math.abs(last)>Math.abs(kraft))kraft=last
 }
 return kraft
}

export function fuehren(a,g,v,pruefung){
 const {id,body,side}=a,{view,reload,rp,u}=v
 if(view.menu||view.install||(!pruefung&&!reload?.marks)||reload?.fromCase)return
 const [rollen,schwenk,kippen,drehen,x,y,z]=lager[id]
 const schwer=Math.min(1,(a.front||0)/830)
 const bewegung=view.amount*(g.akimbo?.78:1)
 if(pruefung){
  // Beschlag ins Licht drehen, dann am Gelenk abfangen. Beim Paar
  // wartet das andere Handgelenk unter der gerade geprüften Waffe.
  const {hold,raised,pruefen,erste,letzte}=pruefung
  const heben=g.akimbo?raised*hold:pruefen
  const rueckweg=g.akimbo?0:hold*hub(u,letzte-.043,letzte+.04,letzte+.079,letzte+.19)
  const strecken=hold*hub(u,.045,.18,.216,erste)
  const absetzen=hold*hub(u,.716,.827,.866,.98)
  const last=bewegung*(heben-.39*rueckweg)
  const bogen=bewegung*(strecken-absetzen*.63)
  body.rotation.z+=side*(rollen*last-.086*bogen)
  body.rotation.y+=side*(schwenk*last+.056*bogen)
  body.rotation.x+=.055*bogen-.044*schwer*last
  body.position.x+=side*view.fit*(16*bogen-(g.akimbo?0:15)*last)
  body.position.y+=12*bogen+8*last
  body.position.z+=last*(8+23*schwer)-15*bogen
  v.handdruck=heben
  v.umgriff=hold*hub(u,.067,.164,.198,erste-.024)
 }else{
  // Beim Herausziehen die Lage entlasten. Beim Einsetzen gibt die
  // führende Hand in Zuführrichtung nach und fängt die Last wieder ab.
  const zug=hub(rp,.03,.23,.69,.939)*bewegung
  const last=kontakt(a,v)*v.loading
  const druck=last*bewegung*(v.trommel?1.25:1)
  body.rotation.z+=side*(kippen*zug+.037*druck)
  body.rotation.y+=side*(drehen*zug-.026*druck)
  body.rotation.x-=.042*schwer*zug+.018*druck
  // Beim hinteren Wechselschacht liegen Hand und Magazin näher an der
  // Kamera. Die Waffe vor dem Lösen anheben, bis der Kasten frei ist.
  const heck=a.neu?.hundert&&a.magHinten&&a.magHinten===a.magHome
  const anheben=heck?bewegung*hub(rp,.101,.26,.335,.51):0
  const versatz=heck||id==='wa2000'||id==='m95'||id==='six12'?121:29
  body.position.x+=side*(x*druck-versatz*view.fit*zug)
  body.position.y+=y*druck-11*schwer*zug+74*anheben
  body.position.z+=z*druck-44*schwer*zug-72*anheben
  v.handdruck=Math.abs(last)
 }
}

// Der Schwerpunkt folgt der tatsächlichen Zuführung. Die erste Zahl gibt
// die Griffweite an, die zweite den Platz für das Einfädeln (mm), die dritte
// die Kippbewegung der Hand beim Ausrichten auf den Schacht (rad).
const form={
 standard:[0,7,.024],light:[-.2,4,.012],long:[0,22,.065],extra:[.13,27,.082],
 stick:[.11,35,.118],curve:[.22,29,-.099],clear:[.04,15,-.057],box:[.19,17,.034],
 coupled:[.65,35,-.088],drum:[.79,33,.081],compactDrum:[.61,25,.06],
 twin:[1,43,.116],coil:[.68,22,-.07],beltDrum:[.84,36,-.096],pack:[.85,31,.071]
}
const freiGefuehrt=new Set(['long','extra','light','clear','compactDrum','drum','coil'])
const oben=new Set(['bren','lewis','dp27','p90','g11','calico','garand','sks','mosin','k31'])
const seitlich=new Set(['fg42','s18','six12','pkm','mg42','mg34','mag58','m1919','rpd','m60','lmg','gatling'])
const anschlagSchaft={none:1,draht:.67,gabel:.55,skeleton:.46,stumpf:.63,pad:.08,wood:.17,walnut:.17,keil:.12}

// Das Handgelenk dreht zuerst um die Griffachse, die Schulter folgt bei
// vollem Anschlag stärker in Längsrichtung. Impuls und Nachlauf stammen
// aus derselben Schussfolge wie das Grundmodell, auch bei schnellen Salven.
export function ausbalancieren(a,g,v,pruefung,impuls,druck,nachlauf){
 const {id,side,body}=a,{view,reload,rp}=v
 rahmenpose60(a,g,v,pruefung,impuls,druck,nachlauf)
 if(view.menu||view.install||view.strike||(!pruefung&&!reload&&!druck&&!nachlauf&&!impuls))return
 const lang=Math.min(1,(a.front||0)/780)
 const lose=g.geklappt?1:anschlagSchaft[g.schaft]??.29
 const rund=id==='rotation'&&usasTrommel(g.magazine)
 const typ=doppeltrommel(id,g.magazine)?'twin':rund?'drum':g.magazine
 handlauf65(a,g,v,pruefung,typ,impuls,druck,nachlauf)
 if(arsenal120[id])return
 const [weite,platz,neigung]=form[typ]??form.standard
 const heck=a.magHome?.[2]>80,quer=seitlich.has(id),vonOben=oben.has(id)
 const hoch=vonOben?-1:quer?.35:1
 const menge=view.amount*(g.akimbo?.7:1)
 if((druck||nachlauf||impuls)&&id!=='bar'&&id!=='bow'){
  const kraft=menge*(1-v.aim*.84)*(1-v.loading)*(1-v.weight)*(1-(v.waffe.brace||0)*.7)
  const heben=kraft*(impuls-.48*nachlauf)
  const drehen=kraft*(druck-.72*nachlauf)
  // Breite und Munitionsgewicht bremsen das Wegkippen des Körpers.
  const voll=Math.min(1,(side<0?g.left:g.mag)/Math.max(1,v.cap))
  const traege=(1-.34*lang)*(1-.24*weite*voll)
  body.rotation.x+=heben*traege*(.009+.036*lose)
  body.rotation.z+=side*drehen*traege*(quer?-.032:heck?.014:.021+.02*lose)
  body.position.z+=kraft*(druck-.27*nachlauf)*(3+7*(1-lose)+2*lang)
  v.fest=Math.min(1,kraft*(.92*druck+.43*nachlauf))
 }
 if(pruefung){
  // Erst den Einlass ins Licht kippen, dann der Zuführung folgen.
  // Bei zwei Waffen bewegt sich nur die jeweils angehobene Hand.
  const {u,hold,raised,erste,letzte}=pruefung
  const zeigen=hold*menge*(g.akimbo?raised:1)
  const kippen=zeigen*hub(u,erste-.15,erste,letzte,letzte+.13)
  const ablesen=kippen*(rampe(u,erste,letzte)-.5)
  body.rotation.z+=side*kippen*(quer?-.117:hoch*(.048+weite*.08+(typ==='clear'?.065:0)))
  body.rotation.x+=kippen*(heck?.058:-.041*lang)+ablesen*(.053+neigung)
  body.rotation.y+=side*ablesen*(heck?-.175:.09+.081*lang)
  body.position.x+=side*view.fit*ablesen*(heck?-34:19+platz)
  body.position.y+=hoch*kippen*(7+platz*.29)
  body.position.z-=kippen*(5+lang*8+platz*.33)
  // Vom ersten Griff zur zweiten Prüfmarke wandert die Last über
  // den Handballen. Sichtfenster werden zum Auge gekippt, breite
  // Trommeln von unten und Obermagazine von oben gefasst.
  if(a.mag){
   const greifen=zeigen*hub(u,erste-.085,erste,erste+.025,erste+.115)
   const loslassen=zeigen*hub(u,letzte-.07,letzte,letzte+.027,letzte+.126)
   const fenster=typ==='clear'
   const wippen=greifen-.57*loslassen
   body.rotation.x+=hoch*wippen*(heck?-.047:.029+.024*weite)
   body.rotation.z+=side*wippen*(quer?-.085:fenster?.093:neigung*.52)
   body.position.y+=hoch*wippen*(3+weite*6)
   v.prueflast=greifen+.59*loslassen
   v.griffweite=weite*kippen
   // Zwischen den beiden Prüfpunkten tastet der Daumen den Sitz ab.
   // Ein Sichtfenster dreht zum Auge, eine Trommel rollt im Handballen.
   // Beim Seitenkasten folgt das Handgelenk dem quer liegenden Einlass.
   const vorbei=rampe(u,erste,letzte)
   const gleiten=zeigen*4*vorbei*(1-vorbei)
   v.fuehlprobe=gleiten
   v.abrollen=gleiten*(2*vorbei-1)*(vonOben||heck?-1:1)
   body.rotation.z+=side*gleiten*(quer?-.046:fenster?.077:hoch*(.018+.052*weite))
   body.rotation.y+=side*v.abrollen*(heck?-.18:.088+.062*weite)
   body.position.y+=hoch*gleiten*(2+weite*4)
  }
 }
 if(!reload||reload.fromCase||!a.mag)return
 const koppel=reload.kind==='koppeln'
 const {out,insert,lock}=wechselMarken(koppel?'koppeln':id)
 if(!out||!insert||!lock)return
 const greifen=hub(rp,.08,.17,koppel?.66:lock,koppel?.8:lock+.113)
 v.griffweite=weite*greifen
 // Daumen und Zeigefinger führen die Nase ein. Die übrigen Finger
 // drücken erst am Anschlag nach. Die Kupplung wird quer umgesetzt.
 const ansetzen=hub(rp,insert-.096,insert,insert+.006,lock+.012)
 const verriegeln=hub(rp,lock-.053,lock,lock+.012,lock+.088)
 v.ansetzen=ansetzen*menge
 v.verriegeln=verriegeln*menge
 const nachgeben=menge*(verriegeln-.49*ansetzen)
 body.rotation.z+=side*nachgeben*(koppel?.059:quer?-.041:hoch*.034*weite)
 body.position.y+=hoch*nachgeben*(2+5*weite)
 if(koppel){
  const seitwaerts=menge*hub(rp,out-.028,out+.033,insert-.056,insert+.01)
  const versatz=reload.initialZweitAktiv?-1:1
  body.position.x+=side*versatz*view.fit*17*seitwaerts
  body.rotation.y-=side*versatz*.065*seitwaerts
  return // Der zweite Kasten bleibt an der Kupplung.
 }
 // Beim Teilwechsel halten Ring- und kleiner Finger den alten Boden
 // noch fest, während der Daumen zum Ersatz greift. Ein abgeworfenes
 // Magazin erfordert nur die zweite Bewegung. Die Übergabe endet vor
 // dem Einfädeln, die Einrastmarken bleiben unverändert.
 if(!reload.hands?.length&&!a.neu?.serie142&&!a.neu?.serie136){
  const u=rampe(rp,out,insert)
  const behalten=!reload.fast&&reload.initial>0
  const tragen=behalten?menge*hub(rp,out-.06,out,out+(insert-out)*.41,insert-.013):0
  const nehmen=menge*4*u*(1-u)
  v.halteboden=tragen
  v.uebernahme=nehmen
  body.rotation.x+=hoch*(.028*tragen-.018*nehmen)
  body.rotation.z+=side*(quer?-.055:.041)*(tragen-.73*nehmen)
  body.position.x+=side*view.fit*(heck?-11:5+weite*5)*(nehmen-1.36*tragen)
 }
 // Auf dem freien Weg das Ersatzstück drehen und den Boden ausschwenken.
 // Die Hand wird erst danach an dessen Greifpunkt gesetzt. Abwurf,
 // Teilwechsel mit zwei Kästen in der Hand und Einrastpose bleiben fest.
 if(!quer&&!vonOben&&!a.mag.visible&&a.spare?.visible&&freiGefuehrt.has(typ)){
  const bogen=menge*hub(rp,out+.107,out+.165,insert-.067,insert-.018)
  const {position,rotation}=a.spare
  position.x-=side*platz*bogen
  position.y-=platz*bogen*.78
  position.z+=(heck?platz:-platz*.47)*bogen
  rotation.x+=neigung*bogen
  rotation.y+=side*(typ==='clear'?-.31:.12+weite*.21)*bogen
 }
 // Unter- und Obermagazine laufen gegensinnig. Am Heck macht die
 // Griffhand vor dem Heben Platz. Ein Gurtkasten wird seitlich abgefangen.
 const heraus=hub(rp,out-.134,out,out+.018,insert)
 const hinein=hub(rp,out,insert-.039,insert,lock+.048)
 const laden=menge*(heraus+hinein*.87)
 body.rotation.x+=(heck?-1:1)*neigung*(heraus-.66*hinein)*menge
 body.rotation.y+=side*(quer?-.0033:.0014)*platz*laden
 body.rotation.z+=side*hoch*platz*.0024*laden
 body.position.x+=side*view.fit*(heck?-.68:quer?.73:.32)*platz*laden
 body.position.y+=hoch*platz*laden*.65
 body.position.z-=(heck?.87:.36)*platz*laden
}
