import {zulauf} from './swiss-werktross.js'
import {seekurse,seeheli} from './swiss-seehaefen.js'
import {platzkurse,heliPlaetze} from './swiss-schattenried-feld.js'

const grund=([x,z,y=0])=>({x,y,z})
const [mole,werft,slip,ausweich]=seeheli
const [fracht,ersatz]=heliPlaetze
// In der Felsnase gibt es keine Durchfahrt. Die zwei Patrouillen wechseln
// nördlich der Spitze zwischen den Buchten, auf zwei getrennten Spuren.
const see={
 ...seekurse,
 rampe:[...seekurse.rampe,...zulauf.rampe],streife:[...seekurse.streife,...zulauf.streife],
 R1:[[230,103],[250,97.2],[258,61],[271,21],[444,19],[572,60],[739,150],[1040,115],[1080,135]],
 boot1:[[685,-382],[574,-135],[516,20],[585,26],[720,122],[880,119],[984,143],[1132,152]],
 boot2:[[482,30],[433,99],[455,55],[626,41],[785,50],[940,78],[1085,115]],
 boot4:[[1220,171.3],[1240,143],[1280,36],[1341,-27],[1390,-55],[1450,-83],[1497,-34],[1575,-14],[1744,96],[1950,209],[2200,252],[2260,275]],
 boot6:[[704,145],[598,106],[506,64],[411,92],[340,72]],
 boot7:[[1865,-86],[1792,-33],[1681,64],[1665,125],[1790,195],[1960,230]],
 boot5:[[1802,-222],[1703,-123],[1634,-45],[1604,12],[1607,90],[1767,140],[1973,207],[2085,262],[2090,275]],
 begleitheli:[mole,[...mole,17],[1175,104,21],[1048,75,24],[1062,24,26],[1199,75,25],[1266,137,28],[1290,252,24],[1194,271,18],[1064,235,17],[1005,122,21],[1048,62,16],[1170,75,17],[...mole,18],mole],
 transportheli:[werft,[...werft,17],[2256,230,21],[2167,231,19],[2110,258,14],[...slip,11],slip]
}
const feld={
 ...platzkurse,
 begleitheli:[[294,-174],[294,-174,22],[242,-88,30],[149,-39,28],[59,31,21],[-31,103,17],[-80,117,16],[-150,111,20],[-178,57,23],[-138,25,24],[-25,16,24],[100,27,21],[230,15,29],[295,-92,34],[295,-219,42]],
 transportheli:[[268,-186],[268,-186,20],[242,-116,27],[169,-93,24],[101,-111,20],[60,-88,15],[...fracht,11],fracht]
}
// Ältere Schutzflüge beginnen direkt am Südhof und behalten ihren Weg.
const suedhof=[[48,72],[42,72]]
// Verschiedene Anflugachsen. Die erste Maschine greift den Rollweg an,
// die zweite kommt über H2, die dritte deckt die Einfahrt zur Werkbucht.
const schutzkurse={
 westtrupp:[[-190,183],[-143,183],[-95,163],[-61,145]],
 nordtrupp:[[77,-123],[77,-76],[133,-60],[180,-56],[180,28]],
 panzer1:[[-115,110],[-112,104]],
 // Geschützte Ausfahrt P2. Die Ketten laufen westlich an H2 vorbei,
 // dann über den bestehenden Zubringer zur Stellung neben dem Südhof.
 panzer2:[...platzkurse.panzer2.slice(0,2),[72,-67],[46,-40],[47,36],[50,48],[50,68],...suedhof],
 begleitheli:[[294,-174],[294,-174,28],[192,-99,36],[95,19,32],[18,76,27],[-62,101,28],[-165,110,34],[-251,140,42]],
 transportheli:[[268,-186],[268,-186,30],[185,-108,37],[104,-6,34],[15,58,32],[-80,60,30],[-172,32,29],[-252,-43,41]],
 westheli:[[222,-145],[222,-145,30],[114,-11,39],[51,39,37],[0,49,31],[-62,16,28],[-187,-43,37],[-248,-119,45]]
}
export function ausP2(v){
 const [x,z]=platzkurse.panzer2[0]
 return v?.id==='swiss10/panzer2'&&v.ursprung?.x===x&&v.ursprung.z===z
}
const beginn={boot1:0,boot2:0,boot3:55,ufer:222,R1:0,R2:208}
function alarmbogen(){
 // Dieselbe Maschine zieht beim Ausfall der ersten Streife westlich
 // der Mole einen grösseren Bogen und trifft von dort auf den Hafenkurs.
 return [[...mole,17],[1066,222,24],[892,214,27],[829,138,24],[801,97,19],[864,64,23],
  [1002,115,25],...see.begleitheli.slice(4)].map(grund)
}
const suedreserve=['swiss10/panzer2','swiss10/trupp4','swiss10/laster2']
function suedalarm(s,v){
 const f=s.sw.flugplatz
 if(s.sw.dienstVersion!==3||f?.version!==3||f.start==null||f.abbruch!=null||f.ergebnis!=='sicher')return false
 const nr=suedreserve.indexOf(v.id)
 if(nr<0)return false
 // Erst wenn der vordere Verband keinen Posten erreicht hat, zieht
 // der Südpark die letzte eigene Kolonne vor. Der reale Motorstart des
 // Vorgängers hält zwischen den Rolltoren Abstand, auch nach dem Laden.
 if(nr){
  const vor=s.sw.konvoi.find(q=>q.id===suedreserve[nr-1])
  if(vor?.start==null||s.t-vor.start<4.5)return false
 }
 const lage=gegenangriff(s)
 return !lage.angekommen&&lage.gruppen.every(id=>suedreserve.includes(id))
}
export function alarmstart(s,v){
 if(s.sw.n===10)return suedalarm(s,v)
 if(v.id!=='swiss06/begleitheli'||luftzeit(s)<13)return false
 const kutter=s.sw.konvoi.find(q=>q.id==='swiss06/R1')
 if(kutter.hp&&!kutter.defekt)return false
 v.alarmflug=true;v.kurs=alarmbogen()
 return true
}
const seeSchutz=new Set(['R1','R2','boot1','boot2','boot3','boot4','boot5','boot6','boot7','begleitheli','streife','radpanzer'])
const abwehr=new Set(['panzer1','panzer2','schuetze1','schuetze2','begleitheli','streife1','streife2'])
export function luftauftrag(n,id,plan,sitze,schutz=false){
 const neu=n===10&&schutz&&schutzkurse[id]
 const weg=neu||(n===6?see:feld)[id]
 return {los:plan.los??(n===6?beginn[id]:null),
  schuetze:neu&&plan.kind!=='van'||(n===6?seeSchutz:abwehr).has(id)?sitze[1]:null,kurs:weg?.map(grund)}
}
export function luftzeit(s){
 const sw=s.sw
 if(sw.n===6)return sw.belegt==='heli'?sw.ride.flotte.find(v=>v.id==='heli')?.pave?.zeit??-1:-1
 return sw.flugplatz?.start!=null?sw.flugplatz.sekunden:-1
}
// Derselbe Anflug führt entweder senkrecht nach unten, zur freien zweiten
// Fläche oder entlang der eigenen Anflugspur wieder hinaus.
export function ersatzkurs(n,ausgang,abbruch){
 const ziel=grund(n===6?ausweich:ersatz),kurve=ausgang.slice(1,-1).map(grund)
 if(abbruch)return [...kurve,...kurve.slice(0,-1).reverse(),grund(ausgang[0])]
 return [...kurve,{...ziel,y:11},ziel]
}
export function umfliegen(n,abbruch){
 return ersatzkurs(n,(n===6?see:feld).transportheli,abbruch)
}
export function luftplanGueltig(s,v,plan){
 if(s.sw.dienstVersion!==3)return v.los===undefined&&v.schuetze===undefined
 const n=s.sw.n,id=v.id.split('/')[1],a=luftauftrag(n,id,plan,v.sitze,s.sw.schutzflug)
 if(v.id==='swiss10/panzer2'&&s.sw.schutzflug&&!ausP2(v))a.kurs=suedhof.map(grund)
 if(v.schuetze!==a.schuetze||v.los!==a.los)return false
 if(v.trefferTurm!==undefined&&(!['tank','apc'].includes(v.kind)||!Number.isFinite(v.trefferTurm)||v.trefferTurm<=0||v.trefferTurm>104))return false
 if(v.waffenausfall!==(v.trefferTurm===104?true:undefined))return false
 if(v.ausgewichen&&id!=='transportheli'&&v.id!=='swiss10/R2')return false
 if(v.abbruch!==undefined&&(v.abbruch!==true||!v.ausgewichen||id!=='transportheli'))return false
 if(v.umfahrung!==undefined&&(v.umfahrung!==true||id!=='transporter'))return false
 if(v.alarmflug!==undefined&&(v.alarmflug!==true||v.id!=='swiss06/begleitheli'||v.start==null))return false
 if(v.rueckwaerts!==undefined&&(id!=='rampe'||typeof v.rueckwaerts!=='boolean'))return false
 if(v.warten!=null&&(id!=='rampe'||!Number.isFinite(v.warten)||v.warten<0||v.warten>s.t+16))return false
 if(v.gesunken!==undefined&&(n!==6||!v.defekt||v.kind!=='heli'||!Number.isFinite(v.gesunken)||v.gesunken<0||v.gesunken>s.t))return false
 if(v.sturz!=null&&(v.kind!=='heli'||!Number.isFinite(v.sturz)||v.sturz<0||v.sturz>23))return false
 if(!a.kurs)return true
 // Ein alter Spielstand endet am Maschinenkai. Ein bereits im alten
 // Abschnitt abgestellter Wagen erhält keinen nachträglichen Fahrbefehl.
 const alt=n===6&&Object.hasOwn(zulauf,id)&&v.kurs.length===seekurse[id].length-1
 const soll=alt?seekurse[id].slice(1).map(grund):v.ausgewichen?umfliegen(n,v.abbruch):v.umfahrung?umfahrt():v.alarmflug?alarmbogen():a.kurs.slice(1)
 const gleich=(p,q)=>p&&q&&p.x===q.x&&p.y===q.y&&p.z===q.z
 return gleich(v.ursprung,a.kurs[0])&&v.kurs.length===soll.length&&soll.every((q,i)=>gleich(v.kurs[i],q))
}
export function umfahrt(){
 return [[1200,225],[1191,249],[1138,249],[1122,225],[1090,225]].map(grund)
}
export function absitzen(v,e){
 const nr=e.seat-1
 const wege={
  westtrupp:['Tankhof','Frachtwest','Tankdeckung'],
  nordtrupp:['Hofgasse','Nordhalle','Hallengasse'],
  trupp1:['Rollweg','Tankdeckung','Stopplinie','Luftbild West'],
  trupp2:['Süddeckung','Stopplinie','Südhof','Vorfeldtreppe'],
  trupp3:['Hofgasse','Nordhalle','Vorfeldtreppe','Hofgasse'],
  trupp4:['Hallengasse','Fahrzeugausgang','Hofgasse','Südwache'],
  laster1:['Tankhof','Hofbus'],laster2:['Betriebshof','Hallengasse'],
  transportheli:['Nordhalle','Vorfeldtreppe','Hofgasse']
 }
 const name=v.id.split('/')[1]
 if(v.id.startsWith('swiss10/')&&wege[name]){
  e.einsatz=[wege[name][v.pilot?nr:e.seat]];e.befehl=0
  delete e.wartet;delete e.dispatch
 }else if(v.id==='swiss06/transportheli'||v.id==='swiss06/transporter'){
  // Zwei getrennte Werkstattzugänge. Der Pilot bleibt in der Maschine.
  const ziel=v.kind==='heli'?[[2135,329],[2142,326],[2132,321]][nr]:[[1080,204],[1101,215]][e.seat]
  e.sw.runde=grund(ziel);e.unterwegs=true
 }
}
// Die Feldreserve zählt nur, solange ihr Auftrag noch ausführbar ist.
// Beschädigte Fahrzeuge, abgestellte Sicherungen und das Geleit selbst
// dürfen die Abfahrt der beiden Bildwagen nicht festhalten.
export function gegenangriff(s){
 const gruppen=[]
 let angekommen=0
 for(const v of s.sw.konvoi){
  if(v.anlass!=='luftdienst'||v.escaped||v.defekt||!v.hp)continue
  const aktiv=i=>{
   const e=s.enemies[i]
   return e?.hp>0&&!e.resigned&&!e.escaped&&e.board===v.id
  }
  if(!aktiv(v.sitze[0]))continue
  if(v.zustand==='Posten'||v.zustand==='abgesetzt'){angekommen++;continue}
  if(v.zustand==='Wrack'||v.zustand==='abdrehen')continue
  if(v.pilot&&!v.sitze.slice(1).some(aktiv))continue
  gruppen.push(v.id)
 }
 if(s.sw.n===10&&s.sw.flugplatz?.ansage){
  for(const e of s.enemies)if(e.sw.nachhut&&e.hp>0&&!e.disarmed&&!e.ko&&!e.resigned&&!e.escaped&&
    (e.aufbruch==null||e.einsatz&&e.befehl<e.einsatz.length)&&e.stun<=s.t)gruppen.push(e.posten)
 }
 return {offen:gruppen.length>0,gruppen,angekommen}
}
