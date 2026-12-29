import {deckung} from './swiss-deckung.js'
import {erreicht} from './swiss-verfolgung.js'
import {gefecht} from './trainingsart.js'
import {add,angle,clear,dist,eyes,face,path,stand,vec} from './space.js'
import {freieSicht} from './dienst-sicht.js'
import {floorAt} from './layout.js'
import {callGuard,villaPosten} from './dienst-einsatz.js'

// Pro Schutzauftrag stehen die geschützte Kante, der Zugang durch den
// Nebenraum, der Austritt und der Rückzugsort in dieser Reihenfolge.
// Die Wege werden auf der begehbaren Karte berechnet. Kein Ortswechsel
// setzt die Position der Wache direkt.
function post(name,y,cover,entry,exit,back){
 const at=([x,z])=>({x,y,z})
 return {name,cover:at(cover),entry:at(entry),exit:at(exit),back:at(back)}
}
export const stations={
 tower:[
  [post('Empfang und Loge',0,[22,36],[15.6,32],[12,31],[22,23]),
   post('Technik',0,[38,36],[42,32],[46,30],[46,26]),
   post('Nordtreppen',0,[38,13],[41,13],[45,14],[34,11])],
  [post('Archiv West',5,[9.5,16],[12.5,13],[15.5,14],[8,11]),
   post('Lesesaal',5,[39.7,31.1],[45,32],[50.5,29],[42,38])],
  [post('Redaktion West',10,[22,22],[19.7,16],[15.5,15],[20,27]),
   post('Redaktion Ost',10,[36,22],[38,16],[42,15],[38,27]),
   post('Dachtreppe',10,[47,24],[50,23],[53,25],[44,28])],
  [post('Westlüfter',15,[14,31],[20,33],[21,28],[18,25]),
   post('Ostlüfter',15,[44,31],[38,33],[37,28],[40,25]),
   post('Sender',15,[31,8],[36,9],[42,10],[29,4])]
 ],
 story:[
  [post('Werktor',0,[12,54],[15,52],[18,51],[11,51])],
  [post('Rotation',0,[21,23],[24,24],[25,20],[20,18]),
   post('Maschinensteg',5,[42,18],[45,17],[50,18],[55,18])],
  [post('Fotolabor',5,[76,17],[76,12],[80,12],[71,15])],
  [post('Plattenkammer',5,[82,37],[85,38],[88,40],[78,39]),
   post('Falzwerk',0,[80,54],[78,55],[73,55],[84,55]),
   post('Westtreppe',0,[47,48],[47,53],[51,53],[42,44])],
  [post('Versand',0,[47,48],[47,54],[50,56],[42,57]),
   post('Pressensteg',5,[51,38],[54,38],[59,38],[48,38])]
 ],
 depot:[
  [post('Wagenhalle',0,[38,66],[36,68],[36,72],[43,63]),
   post('Dienstschuppen',0,[13,65],[12,70],[8,70],[8,67]),
   post('Werkstatt',0,[80,66],[84,67],[87,70],[88,64])],
  [post('Gleis West',0,[15,42],[14,36],[13,31],[14,46]),
   post('Weichen',0,[67,16],[63,18],[62,22],[68,12]),
   post('Gleisfeld',0,[32,27],[28,25],[27,22],[37,27]),
   post('Gleis Ost',0,[80,37],[81,32],[81,27],[79,41])],
  [post('Stellwerk',5,[48,36],[45,39],[45,42],[53,42]),
   post('Unterführung',0,[32,34],[36,35],[37,40],[28,37])],
  [post('Wagen 9',0,[57,60],[59,64],[58,69],[62,57]),
   post('Grube',0,[35,69],[33,72],[29,72],[36,65]),
   post('Querbrücke',5,[26,40],[29,40],[35,40],[23,40]),
   post('Oststeg',5,[68,40],[65,40],[60,40],[71,40])]
 ],
 port:[
  [post('Zollhof',0,[11,69],[12,75],[17,75],[11,63]),
   post('Containerkai',0,[22,41],[21,36],[23,32],[19,47]),
   post('Nordkai',0,[22,16],[25,19],[31,20],[17,17]),
   post('Zollausfahrt',0,[41,69],[42,63],[42,58],[43,73])],
  [post('Buggang',0,[81,21],[83,18],[85,14],[82,26]),
   post('Nordsteg',0,[66,19],[66,14],[66,9],[67,24]),
   post('Achterschiff',0,[84,66],[84,72],[87,74],[83,60])],
  [post('Kranbrücke',5,[56,41],[60,44],[65,44],[51,41]),
   post('Kranfuss',0,[52,20],[56,18],[60,17],[53,24]),
   post('Kranwinde',0,[53,48],[54,42],[59,41],[54,53]),
   post('Gangway',0,[73,38],[70,41],[65,41],[77,37])],
  [post('Beiboot',0,[84,81],[84,77],[88,76],[83,85]),
   post('Südkai',0,[54,76],[56,80],[58,83],[52,74]),
   post('Pier',0,[27,42],[22,42],[22,47],[32,41])]
 ],
 tunnel:[
  [post('Briefannahme',0,[14,62],[14,66],[10,66],[15,58]),
   post('Verlad',0,[32,61],[32,66],[36,66],[28,58])],
  [post('Postbahn',0,[29,32],[29,26],[29,20],[25,33]),
   post('Ausfahrt',0,[18,17],[18,11],[18,6],[19,21])],
  [post('Verdichter',0,[67,18],[68,13],[70,9],[64,21]),
   post('Ostdruckleitung',0,[96,19],[98,22],[97,28],[99,16]),
   post('Galerie',5,[72,33],[76,31],[81,32],[68,33])],
  [post('Rohrpost',0,[84,57],[85,62],[88,65],[84,53]),
   post('Sortierband',0,[62,57],[63,61],[66,64],[61,52])]
 ],
 vault:[
  [post('Kapselstelle',0,[13,67],[11,71],[12,76],[16,65]),
   post('Empfang',0,[35,67],[36,71],[36,76],[33,64])],
  [post('Register',0,[16,50],[16,44],[18,40],[12,55]),
   post('Kontoarchiv',0,[37,49],[37,44],[37,39],[34,53])],
  [post('Mikrofilm',0,[85,16],[84,10],[84,5],[80,18]),
   post('Tresorfächer',0,[16,18],[17,13],[17,8],[21,19]),
   post('Geldtransport',0,[54,16],[57,12],[60,11],[52,18])],
  [post('Schalter',0,[83,65],[81,61],[81,57],[87,68]),
   post('Kundensaal',0,[60,59],[58,62],[59,67],[64,60]),
   post('Saalportal',0,[84,34],[80,36],[75,35],[88,33])]
 ],
 bahnhof:[
  [post('Gepäckabgabe',0,[15,56],[16,53],[12,51],[18,55]),
   post('Ostschalter',0,[40,55],[37,52],[33,50],[45,55])],
  [post('Schliessfächer',5,[28,27],[30,29],[35,29],[22,28])],
  [post('Stellwerk',0,[39,14],[39,10],[43,9],[45,15])],
  [post('Gleis 2',0,[10,19],[9,14],[12,10],[8,23])]
 ],
 hotel:[
  [post('Réception',0,[12,19],[17,19],[18,16.7],[12,21]),
   post('Eingang Ost',0,[36,23],[38,22],[36,26],[35,21])],
  [post('Suite',5,[26,35],[25,35],[23,33],[26,38]),
   post('Kameragang',5,[31,30],[28,30],[24,30],[34,30])],
  [post('Seebalkon',5,[26,41],[29,41],[33,41],[20,41]),
   post('Dachzugang',5,[42,34],[42,31],[42,28],[42,38])],
  [post('Dachgarten',10,[16,12],[17,9],[20,7],[13,14])]
 ],
 server:[
  [post('Netzersatz',0,[10,39],[11,34],[11,29],[13,43]),
   post('Netzzugang',0,[18,23],[17,19],[16,14],[21,23])],
  [post('Kühlringe',0,[31,21],[30,26],[32,30],[29,17]),
   post('Rücklauf',0,[30,47],[29,52],[30,56],[30,44])],
  [post('Bandarchiv',0,[50,41],[52,37],[52,31],[48,45]),
   post('Laufwerk',0,[51,15],[53,19],[53,24],[50,10])],
  [post('Verlad',5,[48,6],[43,7],[38,7],[53,8]),
   post('Archivsteg',5,[14,11],[14,7],[18,7],[12,15])]
 ],
 zug:[
  [post('Postwagen',0,[1,187],[2,188],[2,183],[3,189]),
   post('Werkstatt',0,[3,153],[3,151],[3,157],[2,154])],
  [post('Dachluke',3.2,[2,104],[3,106],[2,100],[3,109]),
   post('Aufstieg',0,[3,137],[2,135],[2,141],[2,137]),
   post('Dach Süd',3.2,[2,147],[3,143],[2,151],[2,153]),
   post('Dach Nord',3.2,[1,68],[1,65],[2,72],[2,66])],
  [post('Druckluft',0,[3,36],[2,35],[2,40],[3,38]),
   post('Expressgut',0,[1,67],[2,66],[2,71],[1,65])],
  [post('Zugleitung',0,[3,7],[2,6],[2,4],[3,9])]
 ],
 sturm:[
  [post('Westkai',0,[12,51],[12,46],[13,41],[14,57]),
   post('Zollcontainer',0,[8,21],[7,26],[9,30],[13,23])],
  [post('Drehkran',0,[28,40],[28,35],[26,30],[27,44]),
   post('Kranaufstieg',0,[24,15],[23,10],[28,8],[24,20])],
  [post('Oberdeck',5,[54,27],[54,22],[56,18],[54,34]),
   post('Brückentür',10,[50,58],[52,58],[54,55],[51,61])],
  [post('Kartenraum',5,[54,53],[57,56],[61,56],[51,58]),
   post('Steuerhaus',10,[57,58],[56,60],[54,57],[59,63])]
 ],
 villa:[
  [post('Gartenloge',0,[19,50],[17,47],[14,44],[22,49]),
   post('Ostgarten',0,[48,51],[49,56],[51,59],[43,52])],
  [post('Musikzimmer',0,[14,11],[14,15],[16,19],[14,8])],
  [post('Geheimgang',0,[48,16],[49,12],[53,10],[49,20])],
  [post('Privatdruckerei',0,[43,33],[46,36],[46,41],[44,29])]
 ]
}
const open=(s,q)=>stand(s,q.x,q.y,q.z,.34)&&Math.abs(floorAt(q.x,q.z,q.y,s)-q.y)<.29
export function reserved(s,e,q){
 return s.enemies.some(o=>o!==e&&o.hp>0&&!o.resigned&&!o.escaped&&!o.drillAbsent&&!o.onCall&&
  Math.abs(o.y-q.y)<1&&[o,o.cover,o.flank,o.wing?.exit,o.aidGoal,o.dispatch].some(p=>p&&dist(p,q)<1.14))
}
const hofPosten=[
 post('Querbahn links',0,[15,41.7],[17,42],[17.5,46],[14,41]),
 post('Querbahn rechts',0,[22,41.7],[23.7,42],[23,45],[21,41]),
 post('Längsbahn',0,[20,47.7],[17,48],[17.4,52],[21,47]),
 post('Westlager',0,[8,57.7],[10.2,57],[10.4,61],[8.5,57]),
 post('Ostgang',0,[30,59.8],[28,59],[27.3,64],[29.2,59]),
 post('Mitte',0,[16,53.7],[18,54],[18,59],[15,53])
]
// Der offene Dienstweg bietet beiden Seiten eine Abkürzung. Als Deckung
// gelten weiterhin nur erreichbare Punkte ausserhalb der Schusslinie.
const dienstweg={
 vault:[post('Zählraum',0,[115.7,25],[114.5,25.8],[114.5,21.6],[113,27]),
        post('Personalgang',0,[112.9,22.8],[114.5,21.6],[114.5,25.8],[110,21])],
 tunnel:[post('Pumpentor',0,[46,62.4],[45.5,64],[50.5,64],[43.5,61]),
         post('Postbahn',0,[48.4,65.7],[50.5,64],[45.5,64],[50.5,66])]
}
function amDiensttor(s,e){
 if(s.flags?.funkGetrennt&&dienstweg[s.op]&&e.y<.3&&!s.duel){
  const seite=s.op==='vault'?e.z<24:e.x>47
  const plan=dienstweg[s.op][Number(seite)]
  if(dist(e,plan.entry)<8)return plan
 }
}
// Eine offene Tür ist nur von der eigenen Seite aus zu erkennen. Der
// Kontrollgang endet an der Schwelle, falls der Gegenposten belegt ist.
export function kontrollgang(s,e){
 const plan=amDiensttor(s,e)
 if(!plan||s.flags.torGeprueft||e.assisting!=null||e.rescuedBy!=null||e.dispatch)return
 const mitte=s.op==='vault'?{x:114.5,y:1.48,z:24}:{x:47,y:1.48,z:64}
 const a=eyes(e)
 if(Math.abs(angle(face(e,mitte)-e.yaw))>1.24||!freieSicht(s,a,mitte))return
 for(const ziel of [plan.exit,plan.entry])if(reachable(s,e,ziel,11))return ziel
}
export function station(s,e){
 if(s.sw&&e.sw)return deckung(s,e,reserved)
 const tor=amDiensttor(s,e)
 if(tor)return tor
 const options=gefecht(s)?hofPosten:stations[s.op||'story']?.[e.group-1]
 if(!options||s.duel||s.practice&&!gefecht(s))return
 let nearest,best=23
 for(const plan of options){
  if(Math.abs(plan.cover.y-e.y)>.65)continue
  const d=dist(plan.cover,e)
  if(d<best){best=d;nearest=plan}
 }
 return nearest
}
function reachable(s,e,q,radius){
 if(!open(s,q)||reserved(s,e,q)||dist(e,q)>radius)return false
 const route=path(s,e,q,96)
 return route.length>0&&route.length<=radius*1.55&&dist(route.at(-1),q)<.8&&route.every(p=>Math.abs(e.y-p.y)<.35)
}
// Die zweite Wache nimmt den Ausgang, ersatzweise die eigene Schwelle.
// Nur freie, ebenerdige Posten im Zeitfenster der Suche kommen in Frage.
export function ausgang(s,e,raum,ziel){
 const plan=station(s,raum)
 if(!plan)return
 for(const ort of [plan.exit,plan.entry]){
  if(dist(raum,ort)<1.5||ziel&&dist(ziel,ort)<1.5||!reachable(s,e,ort,8))continue
  if(!s.enemies.some(q=>q!==e&&q.hp&&!q.drillAbsent&&q.state==='search'&&q.until>s.t&&
     q.goal&&Math.abs(q.goal.y-ort.y)<1&&dist(q.goal,ort)<1.2))return {...ort}
 }
}
export function shelter(s,e,threat,retreat){
 if(s.sw&&e.sw)return deckung(s,e,reserved,threat,retreat)
 const plan=station(s,e)
 if(!plan)return
 for(const goal of retreat?[plan.back,plan.cover]:[plan.cover,plan.back]){
  if(dist(e,goal)<.3||dist(e,goal)>(retreat?3.55:4.9)||clear(s,threat,{...goal,y:goal.y+1.07})||
   retreat&&dist(goal,threat)<dist(e,threat)-.25)continue
  if(reachable(s,e,goal,retreat?3.55:4.9))return {...goal}
 }
}
export function detach(s,e){
 if(e.edge){
  const mover=s.enemies[e.edge.mover]
  delete e.edge
  if(mover?.wing?.partner===e.id)detach(s,mover)
 }
 if(!e.wing)return
 const partner=s.enemies[e.wing.partner]
 if(partner?.edge?.mover===e.id)delete partner.edge
 delete e.wing;e.flank=null;e.route=[];e.think=0
}
const spot=({x,y,z})=>({x,y,z})
const nearby=(a,b)=>Math.abs(a.y-b.y)<2.4&&dist(a,b)<16
export function split(s,e,partner,alternate,emit){
 if(!partner||partner.edge||partner.stun>s.t||partner.reload>s.t||partner.ammo===0||
    !partner.visible||partner.withdrawUntil>s.t||partner.assisting!=null||partner.rescuedBy!=null||
    s.enemies.some(o=>o.wing&&o.hp>0&&o.wing.until>s.t&&nearby(e,o.wing.start||o))||
    !freieSicht(s,eyes(e),eyes(partner))||s.enemies.some(o=>o.splitAt>s.t&&nearby(e,o.splitPost||o)))return false
 const plan=station(s,e)
 // Die westliche Streife kann über das Büro vor der Glasfront aussteigen.
 const office=s.op==='tower'&&e.id===13&&e.group===3&&e.goal?.z<11&&e.goal?.x<26&&
  reachable(s,e,{x:19.7,y:10,z:6},9)&&reachable(s,{x:19.7,y:10,z:6},{x:15.5,y:10,z:5.9},8)
 const chosen=!office&&plan&&dist(e,plan.entry)>1&&reachable(s,e,plan.entry,9)&&
  reachable(s,plan.entry,plan.exit,8)&&!reserved(s,e,plan.exit)
 const via=office?{x:19.7,y:10,z:6}:chosen?{...plan.entry}:alternate()
 if(!via)return false
 const exit=office?{x:15.5,y:10,z:5.9}:chosen?{...plan.exit}:null
 const until=s.t+(exit?Math.min(6.4,1.19+(dist(e,via)+dist(via,exit))*.48):1.48)
 e.flank=via;e.wing={partner:partner.id,exit,until,start:spot(e)};e.peekAt=until;e.cover=null
 e.route=[];e.think=0;e.signalAt=s.t
 partner.edge={mover:e.id,until,callAt:s.t+.62};partner.flank=null
 e.splitAt=until+(s.difficulty==='hard'?.65:2.3);e.splitPost=spot(e)
 callGuard(e,office?'Ich gehe durchs Büro!':'Ich nehme den Nebenweg!',emit)
 emit({type:'watch',action:'flank',attacker:e.id,partner:partner.id,pos:{x:e.x,y:e.y,z:e.z},post:plan?.name})
 return true
}
export function coordinate(s,e,dt,emit,order){
 const t=s.t
 if(e.edge){
  const q=s.enemies[e.edge.mover]
  if(!q?.wing||q.hp<=0||t>=e.edge.until||e.reload>t||e.withdrawUntil>t||e.ammo===0)detach(s,e)
  else if(!e.edge.called&&t>=e.edge.callAt){
   e.edge.called=true;e.signalAt=t;callGuard(e,'Ich halte die Ecke!',emit)
  }
 }
 if(!e.wing)return false
 const partner=s.enemies[e.wing.partner]
 if(!partner?.edge||!partner.hp||t>=e.wing.until||!e.flank||
    e.withdrawUntil>t||e.reload>t||e.ammo===0||e.state!=='combat'){
  detach(s,e);return false
 }
 if(!open(s,e.flank)||e.stall>.47){
  // Eine fahrende Deckung kann den geplanten Zwischenhalt sperren.
  // Dann den Ausgang neu ansteuern, andernfalls den Auftrag freigeben.
  const exit=e.wing.exit
  if(!exit||!reachable(s,e,exit,9)){detach(s,e);e.seekAt=t+.37;return false}
  e.flank=exit;e.wing.exit=null;e.think=0;e.stall=0;e.route=[]
 }
 if(s.sw?erreicht(s,e,e.flank,.45):dist(e,e.flank)<.45){
  if(!e.wing.exit){detach(s,e);return false}
  e.flank=e.wing.exit;e.wing.exit=null;e.think=0;e.route=[]
 }
 if(e.wind||e.visible&&e.goal&&dist(e,e.goal)<3.5&&(!s.sw||Math.abs(e.goal.y-e.y)<.65))return false
 order(s,e,e.flank,s.difficulty==='hard'?3.26:2.81,dt,emit)
 return true
}

// Bei Funkalarm freie Posten über die normale Wegsuche heranholen.
// Bereits gebundene Wachen behalten ihren Auftrag.
export function alarmStreife(s,emit,ziele,passend){
 if(s.flags.funkGetrennt)return
 const frei=s.enemies.filter(e=>passend(e)&&e.hp>0&&!e.ko&&!e.resigned&&!e.escaped&&!e.visible&&
  !e.dispatch&&!e.wing&&!e.edge&&e.assisting==null&&e.rescuedBy==null&&
  (e.state==='patrol'||e.state==='return'||e.state==='inspect'&&!e.evidence))
 const anzahl=s.difficulty==='hard'?3:s.difficulty==='easy'?1:2
 for(const [x,y,z] of ziele.slice(0,anzahl)){
  const ziel={x,y,z}
  if(!stand(s,x,y,z,.34))continue
  frei.sort((a,b)=>dist(a,ziel)-dist(b,ziel))
  const i=frei.findIndex(e=>dist(e,ziel)>3)
  if(i===-1)continue
  const [e]=frei.splice(i,1)
  e.state='inspect';e.goal=ziel;e.evidence='radio'
  e.think=0;e.route=[];e.signalAt=s.t;e.until=s.t+26;e.heardUntil=s.t+15
  emit({type:'watch',action:'reserve',attacker:e.id,pos:{...ziel}})
 }
}

export function deployReserve(s,radio,emit){
 if(s.flags.funkGetrennt)return
 if(s.op!=='tower'||s.duel||!s.flags.lift||radio.group!==3||s.flags.roofCall)return
 const guard=s.enemies.find(q=>q.posten==='tower/Studioreserve')
 if(!guard?.hp||guard.resigned||guard.escaped||guard.assisting!=null||guard.rescuedBy!=null)return
 s.flags.roofCall=true
 detach(s,guard)
 guard.dispatch={x:54,y:10,z:26.5};guard.think=0;guard.route=[];guard.relayAt=s.t
 guard.signalAt=s.t
 if(!guard.visible){
  guard.state='inspect';guard.goal={...guard.dispatch};guard.heardUntil=s.t+7;guard.until=s.t+14
 }
 callGuard(radio,'Reserve zum Ostaufgang!',emit)
 emit({type:'watch',action:'reserve',attacker:radio.id,partner:guard.id,pos:{...guard.dispatch}})
}


// Wer die Engstelle zuerst erreicht, behält sie kurz. Ein Wartender
// weicht quer aus und verwirft seinen Weg, sobald er seitlich Platz hat.
export function passage(s,e,toward){
 if(!e.route.length&&e.state!=='combat'&&e.state!=='inspect')return
 const a=face(e,toward),v=vec(a),point=add(e,v,Math.min(dist(e,toward),.68))
 if(s.sw&&e.durchlass?.bis>s.t){
  // Vorfahrt gilt bis hinter den Rahmen. Ein vorher angemeldeter
  // Gegenverkehr darf die Person am Griff nicht in der Zarge festhalten.
  e.claim={...point,until:s.t+.17};delete e.queueAt;return
 }
 const conflict=s.enemies.find(o=>o!==e&&o.claim?.until>s.t&&o.hp>0&&Math.abs(o.y-e.y)<.9&&
  dist(o.claim,point)<.57&&dist(o,e)<1.82)
 if(!conflict){
  e.claim={...point,until:s.t+.17};delete e.queueAt;return
 }
 e.queueAt??=s.t
 if(s.t-e.queueAt<.3){e.walk=0;return true}
 if(s.sw){
  if(conflict.durchlass?.bis>s.t){e.walk=0;return true}
  // Bei langen Truppwegen den gemeinsamen Zielpunkt nicht durch den
  // kurzen Seitenschritt ersetzen. Sonst läuft der Hintermann dauerhaft
  // zum zuvor passierten Raumzentrum zurück.
  if(e.id>conflict.id&&s.t-e.queueAt<.68){e.walk=0;return true}
  if(e.route.length&&e.stall>.21&&s.t>=(e.ausweichen??0)){
   e.ausweichen=s.t+.86
   for(const side of [1,-1]){
    const q=add(e,vec(a+side*1.12),.83)
    if(!reserved(s,e,q)&&open(s,q)&&clear(s,{...e,y:e.y+.4},{...q,y:q.y+.4})){
     e.route.unshift(q);e.think=s.t+.35;e.stall=0;break
    }
   }
  }
  return false
 }
 for(const side of [1,-1]){
  const q=add(e,vec(a+side*Math.PI/2),.62)
  if(!reserved(s,e,q)&&open(s,q)&&clear(s,{...e,y:e.y+.41},{...q,y:q.y+.41})){
   e.route=[q];e.think=s.t+.36;delete e.queueAt;return
  }
 }
 e.think=0;delete e.claim
 // Der nähere Posten löst einen beidseitigen Stillstand auf.
 return e.id>conflict.id&&s.t-e.queueAt<.63
}
// Der nördliche Trupp kann auf einen bestätigten Alarm schon vor dem
// Druck hin zum Portal laufen. Er kennt den Ort der Presse, keine Spielerposition.
export function prepareVilla(s,emit){
 if(s.op!=='villa'||s.duel||s.flags.villaReady||s.flags.druckLaeuft||!s.stats.alarms)return
 const e=s.enemies.find(q=>q.posten==='villa/Bibliotheksflügel West')
 if(!e?.hp||e.visible||e.resigned||e.escaped||e.rescuedBy!=null||e.assisting!=null||
    e.state==='combat'||e.stun>s.t)return
 s.flags.villaReady=true
 e.state='inspect';e.goal={x:34,y:0,z:22};e.evidence='radio'
 e.think=0;e.route=[];e.signalAt=s.t;e.until=s.t+42;e.heardUntil=s.t+15
 callGuard(e,'Zweite Gruppe, halten!',emit)
}
export function villaReserve(s,emit){
 if(s.op!=='villa'||s.flags.villaReserve)return
 s.flags.villaReserve=true
 let called=false
 for(const [posten,post] of Object.entries(villaPosten)){
  if(called&&s.difficulty==='easy'||posten==='villa/Seiteneingang'&&s.difficulty!=='hard')break
  const e=s.enemies.find(q=>q.posten===posten)
  if(!e?.hp||e.ko||e.resigned||e.escaped||e.assisting!=null||e.rescuedBy!=null)continue
  detach(s,e)
  e.dispatch={...post};e.route=[];e.think=0;e.signalAt=s.t
  if(!e.visible){
   e.state='inspect';e.goal={...post};e.heardUntil=s.t+12;e.until=s.t+22
  }
  if(!called)callGuard(e,'Druckerei sichern, beide Zugänge!',emit)
  emit({type:'watch',action:'reserve',attacker:e.id,pos:{...post}})
  called=true
 }
}
