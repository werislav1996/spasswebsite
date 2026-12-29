import {zurueckhalten54} from './swiss-folgen54.js'
import {freieSicht} from './dienst-sicht.js'
import {wundstand} from './dienst-wunden.js'
import {werkposten,werkGueltig,werkSchritt,einruecken} from './swiss-thun-dienst.js'
import {passauftrag,passliste,passplan,passkurs,passstand,torwarnung} from './swiss-werktross.js'
import {talSchritt} from './swiss-adlerauge-tal.js'
import {buchse} from './swiss-abschleppdienst.js'
import {beobachteWeg,kabelarbeit,zugriff} from './swiss-sender.js'
export {gefahr,stoert} from './swiss-sender.js'
import {planeDienst,postOrt,schicht,pruefeSchicht,unterbreche} from './swiss-schicht.js'
export {dienstPunkte} from './swiss-schicht.js'
import {einsatzbereit as mobil} from './impact-pose.js'
// Standorte werden nur hier, vor der ersten Eingabe, besetzt. Im Spiel und
// beim Wiederantritt bleiben Instanz, Array-Index und Personenkennung stabil.
import {enemies,injure,fireBack} from './combat.js'
import {posten,ersatz,alteBesetzung,fussrolle,aussenposten,platzposten,luftposten,luftbesetzung,verstaerkungen} from './swiss-dienstplan.js'
import {luftzeit,luftplanGueltig,alarmstart,ausP2} from './swiss-luftdienst.js'
import {stellen,streifen} from './swiss-postenorte.js'
import {fahrdienst,abfahrt,abflug,konvoiSchritt,protokoll,konvoiGrenzen} from './swiss-konvoi.js'
import {aufbruch,geleitGueltig} from './swiss-eskorte.js'
import {platzSchritt} from './swiss-flugplatz.js'
import {fahrzeugMasse,sitz,lokal,achse,ausstieg,vorOrt} from './swiss-fuhrpark.js'
import {floorAt} from './layout.js'
import {stand,dist,len,eyes,face,angle,clear,vec,add,sound,clamp,move} from './space.js'
import {karte} from './swiss-karte.js'
import {weg,oeffnen,gang,kreuztTuer,gesperrt,bewaffneteGefahr} from './swiss-wege.js'
import {erreicht,gueltigeSpur} from './swiss-verfolgung.js'
import {detach} from './dienst-wege.js'
import {releasePair} from './dienst-hilfe.js'
import {callGuard} from './dienst-einsatz.js'
import {posts} from './dienst.js'
const pos=({x,y,z})=>({x,y,z})
const aktiv=e=>e?.hp>0&&!e.resigned&&!e.escaped
const gebiet=phase=>'ABCDEF'[phase-1]
const geraet={radio:'funk',foreman:'liste',breach:'bund'}
function ort(m,id){
 const p=typeof id==='number'?m.posts[id]:m.nodes[id]
 if(!p)throw Error(m.id+' · Unbekannter Dienstort '+id)
 return p
}
// In einer gemischten Wache bleibt die tatsächliche Fahrspur frei.
// Das gilt auch für eine Landestelle, bevor das Fahrzeug dort steht.
const anfahrt=new WeakMap()
function spuren(m){
 const wege=[]
 for(const d of [...posten[m.n].flat(),...ersatz[m.n]]){
  const f=d.fahrzeug
  if(!f)continue
  const id=f.id||'R'+(ersatz[m.n].indexOf(d)+1)
  const folge=!f.stand&&m.konvoi[id]||[ort(m,d.ort),...f.über.map(q=>ort(m,q))]
  const {w, d:tiefe}=fahrzeugMasse(f.kind)
  for(const [i,a] of folge.entries()){
   const b=folge[i+1]||folge[i-1]
   if(i>0&&i<folge.length-1)wege.push(p=>len(p,a)<tiefe*.5+1.55)
   if(!b||f.kind==='heli'){
    wege.push(p=>Math.abs(a.y-p.y)<1.6&&dist(a,p)<tiefe*.5+.96)
    continue
   }
   const yaw=face(a,b),c=Math.cos(yaw),t=Math.sin(yaw)
   wege.push(p=>{
    const x=p.x-a.x,z=p.z-a.z
    return Math.abs(a.y-p.y)<1.6&&Math.abs(c*x+t*z)<w*.5+1.6&&Math.abs(c*z-t*x)<tiefe*.5+(f.weiter?dist(a,b):5)
   })
  }
 }
 if(m.n===11){
  // Die Kontrollen stehen auf dem Werkstattvorplatz. Beide Fahrgassen
  // bleiben auch dann frei, wenn in Schattenried kein Wagen entkam.
  wege.push(p=>dist(p,m.nodes.Glasdach)<6.3||dist(p,m.nodes.Ostring)<3.9)
 }
 if(m.routes.car2)wege.push(p=>len(p,m.routes.car2[0])<2.85)
 anfahrt.set(m,wege)
 return wege
}
// Handgesetzte Arbeitsstellen müssen die gleichen Stand- und Fahrspurproben
// wie die übrigen Posten bestehen. Nie in der Nähe des Spielers nachsetzen.
function platz(s,m,q,id){
 // Talposten erhalten in talStart ihre händisch gesetzten Arbeitsplätze.
 if(m.n===13&&id>=10)return pos(q)
 const fest=postOrt(m,id,q)
 const [x,z]=stellen[m.n][id]||[]
 if(!fest&&x==null)throw Error(m.id+' · fehlender Arbeitsplatz '+id)
 const ziel=fest||{x,z,y:q.y}
 const raum=q.room?m.rooms.find(r=>r.name===q.room&&r.phase===q.phase):q
 const spur=anfahrt.get(m)||spuren(m)
 // Eine Ausweichstelle bleibt auf derselben Ebene und innerhalb des Auftrags.
 // Ausgänge und Korridore sind keine Stellflächen für eine zweite Wache.
 function frei(x,z,abstand){
  if(raum?.w&&!fest&&(Math.abs(x-raum.x)>raum.w/2-.46||Math.abs(z-raum.z)>raum.d/2-.46))return
  const y=floorAt(x,z,ziel.y+.18,s),p={x,y,z}
  if(Math.abs(y-ziel.y)>.35||!stand(s,x,y,z,.36,1.79)||spur.some(test=>test(p))||
    len(p,m.start)<(m.n===1?2:7.1)||s.enemies.some(e=>len(p,e)<abstand))return
  if(!fest&&m.doors.some(d=>Math.abs(d.y-y)<2.4&&Math.abs(x-d.x)<d.w*.5+.48&&Math.abs(z-d.z)<d.d*.5+.48))return
  return p
 }
 const p=frei(ziel.x,ziel.z,1.02)
 if(p)return p
 for(const d of [.47,.92,1.35,1.94,2.6,3.35,4.25,5.6,7.5,9.7,12.4]){
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,p=frei(ziel.x+d*Math.sin(a),ziel.z+d*Math.cos(a),d<2?1.5:1.06)
   if(p)return p
  }
 }
 throw Error(m.id+' · Kein Standplatz für '+id+' bei '+(q.name||q.room))
}
const typFuer=rolle=>['radio','shield','sniper','melee'].includes(rolle)?rolle:'guard'
function aufstellen(s,m,d,phase,reserve){
 const sw=s.sw,ursprung=ort(m,d.ort),ziel=ort(m,d.blick)
 const herkunft=ursprung.room||ursprung.name
 const arbeit=d.objekt&&m.props.find(q=>q.type===d.objekt&&q.room===herkunft)
 const blick=face(ursprung,arbeit||ziel),gruppe=[]
 const typ=d.rollen.map(typFuer)
 const modelle=enemies([typ.map(k=>[ursprung.x,ursprung.y,ursprung.z,k])])
 for(const [i,e] of modelle.entries()){
  const id=s.enemies.length,rolle=fussrolle(sw,id,d.rollen[i]),platzplan=aussenposten[m.n]?.[id]
  const start=platzplan?ort(m,platzplan[0]):ursprung
  const bett=m.n===4&&reserve?.nr===2&&m.props.filter(q=>q.room==='Gästezimmer'&&q.type==='bett')[i]
  const p=d.stelle|| (bett?{x:bett.x,y:ursprung.y,z:bett.back-.395}:d.fahrzeug?pos(ursprung):platz(s,m,start,id))
  const gerät=d.gerät||geraet[rolle]||null
  const blickpunkt=platzplan?pos(ort(m,platzplan[1])):arbeit?pos(arbeit):dist(p,ziel)<.2?add(p,vec(blick+.7*i),1.58):pos(ziel)
  // Pro Gruppe übernimmt die letzte Person den Rundgang. Währenddessen
  // behält der Kollege die eigentliche Arbeitsstelle im Auge.
  const runde=d.gang&&i===modelle.length-1?pos(ort(m,d.gang)):null
  const key=s.op+'/'+(reserve?.id||gebiet(phase))+'/'+id
  Object.assign(e,p,{id,slot:id,posten:key,group:reserve?6+reserve.nr:phase,home:pos(p),yaw:face(p,blickpunkt),
   sw:{key,phase:reserve||d.fahrzeug?phase:start.phase||phase,herkunft:platzplan?.[0]||herkunft,arbeit:platzplan?.[2]||d.arbeit,rolle,gerät,blick:blickpunkt,runde,reserve:reserve?.id||null,
    quelle:reserve?.auslöser||'Sicht und Gehör',wache:i,rang:d.rang||null},wartet:0,check:(id%9)*.009})
  if(d.stelle){
   e.sw.los=d.los;e.sw.runde=pos(d.deckung);e.sw.phase=phase
   if(d.nachhut)e.sw.nachhut=d.nachhut
  }else if(!reserve&&!d.fahrzeug)planeDienst(e,m,d,false,sw.besetzung===2)
  if(reserve)reserve.ids.push(id)
  if(bett){e.schlaf=true;e.duck=.47;e.eye=1.09;e.yaw=0}
  if(d.rang==='Kommandant')e.vest=46
  s.enemies.push(e);gruppe.push(e)
 }
 if(d.fahrzeug){
  const cfg=d.fahrzeug
  const v=fahrdienst(s,m,gruppe,ursprung,cfg.über.map(n=>ort(m,n)),{...cfg,rangieren:!!reserve&&!cfg.halt&&!cfg.stand},
    reserve?s.op+'/'+reserve.id:null)
  if(reserve)reserve.wagen=v.id
 }
 return gruppe
}
const zusatzdienst=sw=>sw?.werk?werkposten:sw.erweiterung?[...luftbesetzung(sw),...verstaerkungen[sw.n]]:luftbesetzung(sw)
export function startDienst(s,map,carry=[]){
 const {sw}=s,n=sw.n
 if(!posten[n]||!ersatz[n])throw Error('Dienstplan '+s.op)
 s.enemies=[];s.schutzplan=2
 if(sw.bau!=null)sw.besetzung=2
 if(luftposten[n])sw.dienstVersion=3
 if(verstaerkungen[n])sw.erweiterung=1
 if([6,9,10].includes(n))sw.schutzflug=1
 if(n===10&&sw.bau===2)sw.verstaerkung=1
 Object.assign(sw,{reserve:[],konvoi:[],meldungen:[],protokoll:[],funk:{}})
 for(const [i,plan] of posten[n].entries())for(const gruppe of plan)aufstellen(s,map,gruppe,i+1)
 for(const [i,plan] of ersatz[n].entries()){
  const r={id:'R'+(i+1),nr:i+1,ids:[],ort:plan.ort,auslöser:plan.auslöser,status:'bereit',
   ziel:plan.weg.slice(1+(plan.fahrzeug?.halt||0))}
  sw.reserve.push(r)
  aufstellen(s,map,plan,ort(map,plan.ort).phase,r)
 }
 for(const d of zusatzdienst(sw))aufstellen(s,map,d,d.phase)
 if(n===11||n===7)uebernehmen(s,map,carry??[])
}
export function zuweisen(s,e,ziele){
 if(!aktiv(e))return
 unterbreche(e)
 e.einsatz=ziele.slice();e.befehl=0;e.think=0;e.route=[]
 delete e.wartet;delete e.dispatch
}
// Die Pumpenaufsicht kann beim Umlegen schon auf eine frühere
// Funkmeldung reagiert haben. Auch dann gilt der neue Weg zum Kabelgang.
export function pumpenruf(s,emit){
 const r=s.sw.reserve[1]
 if(r.status==='bereit')auftrag(s,r,'Stromausfall im Kabelgang',emit)
 for(const i of r.ids){
  const e=s.enemies[i]
  if(aktiv(e)&&mobil(e)&&!e.disarmed)zuweisen(s,e,['Kabelgang','Montageweg','Maschinensaal'])
 }
}
function auftrag(s,r,quelle,emit){
 if(r.status!=='bereit')return
 if(zurueckhalten54(s,r)){
  r.status='ausgefallen';r.ruf=s.t;r.quelle='Fahrbefehl entfällt'
  protokoll(s,r.id,r.quelle,s.enemies[r.ids[0]])
  return
 }
 const leute=r.ids.map(id=>s.enemies[id]).filter(aktiv)
 r.ruf=s.t;r.quelle=quelle;r.status=leute.length?'bestellt':'ausgefallen'
 if(!leute.length)return
 const v=s.sw.konvoi.find(q=>q.id===r.wagen)
 if(v&&!v.hp&&v.bleiben){r.status='ausgefallen';return}
 if(s.sw.n===8&&r.nr===3){
  if(s.sw.evidence)emit({type:'hint',text:'Nachtschicht rückt über die Nottreppe vor · Lastenlift oder Archiv nutzen',duration:4})
  // Ein vorhandener Türposten hört denselben Liftmotor am Bergportal.
  const oben=s.enemies.find(e=>aktiv(e)&&e.sw.herkunft==='Bergportal'&&e.sw.wache===0&&mobil(e))
  if(oben){
   zuweisen(s,oben,['Lift oben'])
   protokoll(s,oben.posten,'Motor am Bergportal',oben,oben.id)
  }
 }
 const anfang=v||leute[0]
 protokoll(s,r.id,'Beorderung · '+quelle,anfang)
 if(s.sw.n===11&&s.sw.seat==='tank'&&r.nr>1){
  sound(emit,'radio')
  emit({type:'hint',text:r.nr===2?'Funk · Verstärkung vom Gegentor':'Funk · Fahrzeuglift fährt hoch',duration:2.7})
 }
 if(r.durchsage&&len(s.p,anfang)<32)sound(emit,'radio',pos(anfang))
 if(v)abfahrt(s,v,emit)
 else if(dist(anfang,s.p)<31)sound(emit,'radio',pos(anfang))
 for(const [i,e] of leute.entries()){
  e.meldung={t:s.t,quelle};e.aufbruch=s.t+(e.schlaf?1.28:.38)+i*.54
  e.wecken=!!e.schlaf;delete e.schlaf
  if(e.state==='inspect'&&e.evidence==='sound')e.state='patrol'
  // Im Réduit prüft der erste Mann die Schnittplätze. Die beiden
  // Nachfolgenden erreichen den oberen Lift nur über Archiv und Bergportal.
  if(quelle==='Vorwarnung aus dem Mittelland'){
   zuweisen(s,e,i%2?['Gästeplatz','Rosengarten']:['Gästeplatz','Garagenrampe'])
   continue
  }
  zuweisen(s,e,s.sw.n===8&&r.nr===3&&i>0?
   [...r.ziel.slice(0,-1),'Bergportal','Lift oben']:r.ziel)
 }
}
function melden(s,e,emit){
 const sw=s.sw,key=gebiet(e.sw.phase),quelle=e.posten
 const meldung={quelle,t:s.t,...pos(e.goal||e),abschnitt:key}
 const kontrolle=sw.n===7&&!torwarnung(s)
 sw.funk[key]=meldung;e.meldung=meldung
 // Beim ersten Funkspruch aus dem Tal werden die beiden vorhandenen
 // Torposten an die Kontrolllinie beordert. Die Reserve bleibt vor Ort.
 if(kontrolle&&torwarnung(s)){
  for(const [id,z] of [[28,-128.2],[29,-140.7]]){
   const posten=s.enemies[id]
   if(!aktiv(posten)||!mobil(posten)||posten.state==='combat')continue
   zuweisen(s,posten,['Festungstor'])
   posten.dispatch={x:383,y:65,z}
   posten.meldung=meldung
   protokoll(s,posten.posten,'Kontrolle am Werkstor',posten,id)
  }
 }
 s.stats.alarms++
 if(sw.meldungen.length>=60)sw.meldungen.shift()
 sw.meldungen.push(meldung)
 if(dist(e,s.p)<25)sound(emit,'radio',pos(e))
 for(const r of sw.reserve){
  if(sw.dienstVersion===3&&sw.n===6&&r.nr===2)continue
  if(/^[A-F]+$/.test(r.auslöser)&&r.auslöser.includes(key))auftrag(s,r,quelle,emit)
 }
}
export {hoerweite} from './swiss-schall.js'
import {gueltigerSchall,schallfeld} from './swiss-schall.js'
export function laerm(s,wo,radius,leise,art='sound'){
 if(leise&&radius<18||radius<6)return
 for(const r of s.sw.reserve){
  if(r.status!=='bereit')continue
  const code=r.auslöser
  if(!['flur','schlaf','halle','turm'].includes(code))continue
  const o=s.enemies[r.ids[0]].home
  if(code==='halle'&&!leise&&radius>=18){
   const halle=karte(s.op).nodes.Servicehalle
   if(len(halle,wo)<23){
    r.durchsage=true;r.geräusch={t:s.t,...pos(wo)};continue
   }
  }
  const d=len(o,wo),abstand=code==='flur'?15:code==='schlaf'?12:26
  if(art==='shot'||art==='explosion'){
   if(leise||d>Math.max(abstand,Math.min(radius*.58,48))||schallfeld(s,wo,radius,art).kosten(o)>radius*.74)continue
  }else if(Math.abs(o.y-wo.y)>2.3||d>abstand||d>radius*.65)continue
  r.geräusch={t:s.t,...pos(wo)}
 }
}
function gesendet(s,e){
 const sw=s.sw
 if(!e.spotted||e.gemeldet||!aktiv(e)||e.stun>s.t||e.state==='report'||e.sw.reserve)return false
 if(e.unterbrochen&&!e.visible)return false
 if(e.state!=='combat'||s.t-e.lastSeen>1.18){delete e.ruf;return false}
 // Die erste Meldung eines Funkers ist bereits durch die Meldephase
 // gelaufen. Ein Zuruf braucht ein ungestörtes Fenster.
 e.ruf??=s.t+(e.unterbrochen?1.3:e.kind==='radio'?0:.86)
 if(s.t<e.ruf)return false
 e.gemeldet=true;delete e.ruf
 if(!sw.funk[gebiet(e.sw.phase)])return true
 return false
}
function ausgeloest(s,r,map){
 const a=r.auslöser,sw=s.sw
 if(sw.dienstVersion===3&&sw.n===6&&r.nr===2)return luftzeit(s)>=sw.konvoi.find(v=>v.id===r.wagen).los?'Hafeneinfahrt':''
 if(map.n===11&&sw.seat==='tank'&&r.nr>1){
  const funk=s.enemies[r.nr===2?17:22]
  if(aktiv(funk)&&!funk.disarmed&&funk.stun<=s.t&&funk.state!=='report'&&
    dist(s.p,funk)<(s.difficulty==='hard'?134:s.difficulty==='easy'?76:103)&&
    freieSicht(s,eyes(funk),eyes(s.p)))return 'Sichtmeldung · '+funk.posten
 }
 if(map.n===4&&sw.vorlauf54==='vorwarnung'&&r.nr===1&&sw.active>1.6)return 'Vorwarnung aus dem Mittelland'
 if(r.geräusch)return r.durchsage?'Durchsage aus der Servicehalle':'Lärm am Dienstort'
 if(sw.n===7&&r.nr===2&&sw.brueckenalarm)return 'Hinterhalt an der Steinbrücke'
 if(a==='signal'&&sw.connected)return 'Kamera angeschlossen'
 if(a==='start'&&sw.belegt==='heli'&&sw.seat==='heli')return 'Abheben'
 if(a==='landung'&&sw.passed.heli)return 'Landung'
 if(sw.n===6&&r.nr===2&&sw.seat==='heli'&&s.p.x>2320&&sw.ride.flotte.some(v=>v.tief))return 'Hafeneinfahrt'
 if(a==='fahrt'&&sw.seat==='tank')return 'Motorentest'
 if(sw.n===8&&sw.evidence&&r.nr===3)return 'Kopie entnommen'
 if(a==='lift'&&(sw.belegt==='lift'||sw.ride?.flotte.some(v=>v.id==='lift'&&v.state==='ruf')))return 'Liftmotor'
 if(a==='abzug'&&abflug(s))return 'Bildwagen fährt ab'
 if(a==='sicht'){
  const e=s.enemies[r.ids[0]]
  if(sw.n===3&&r.nr===1){
   const v=sw.konvoi.find(q=>q.id===r.wagen)
   if(!aktiv(e)||!v.hp||e.board!==v.id||dist(e,s.p)>144)return ''
   if(freieSicht(s,eyes(e),eyes(s.p),false,v.id))return 'Sicht vom Fahrersitz'
   return ''
  }
  if(aktiv(e)&&dist(e,s.p)<66&&freieSicht(s,eyes(e),eyes(s.p))&&Math.abs(angle(face(e,s.p)-e.yaw))<1.54)return 'Sicht vom Fahrersitz'
 }
 if(a==='fracht'&&sw.fracht)return 'Fracht gezogen'
 return ''
}
function einsatz(s,map,e,emit){
 if(!e.einsatz||e.board||!aktiv(e)||e.aufbruch>s.t)return
 const q=e.einsatz[e.befehl]
 if(!q)return
 const ziel=map.n===5&&q==='Bildwagen'?buchse(s.sw,map.nodes.Bildwagen):ort(map,q)
 if(!e.dispatch){
  // Beim Eintreffen teilen sich die Wachen die beiden Seiten eines
  // Durchlasses. Keine drei übereinanderliegenden Körper im Türrahmen.
  e.dispatch=pos(ziel)
  if(!stand(s,ziel.x,ziel.y,ziel.z,.34)){
   // Ein Ortsname wie Hofbus gilt auch bei abgestelltem Fahrzeug. Die
   // Laufstelle liegt dann auf der zugänglichen Seite neben der Karosserie.
   for(const d of [1.91,2.51,3.62,4.97,6.8]){
    const vor=add(ziel,vec(face(ziel,e)),d)
    if(!stand(s,vor.x,vor.y,vor.z,.38))continue
    e.dispatch=vor;break
   }
  }
  const anschluss=s.sw.connected&&s.sw.signal<1&&(q==='Bildwagen'||q==='Bildtechnik')
  if(q==='Lift oben'){
   // Der Fahrkorb bleibt frei. Die Bedienseite liegt seitlich am Geländer.
   for(const seite of [4.75+e.sw.wache*.64,7.02,3.35]){
    const punkt={x:ziel.x+seite,y:ziel.y,z:ziel.z-2.9+e.sw.wache*2.6}
    if(!stand(s,punkt.x,punkt.y,punkt.z,.36)||s.enemies.some(o=>o!==e&&aktiv(o)&&len(o.dispatch||o,punkt)<1.15))continue
    e.dispatch=punkt;break
   }
  }else if(anschluss&&e.sw.wache===0){
   const versatz=add(ziel,vec(face(ziel,e)),.65)
   if(stand(s,versatz.x,versatz.y,versatz.z,.34))e.dispatch=versatz
  }else if(e.befehl===e.einsatz.length-1){
   const yaw=face(e,ziel)
   for(const a of [1.52,-1.52,.66,-.66,.12]){
    const punkt=add(ziel,vec(yaw+a*(e.sw.wache%2?1:-1)),1.16+.58*e.sw.wache)
    if(!stand(s,punkt.x,punkt.y,punkt.z,.37)||!clear(s,eyes(ziel),eyes(punkt))||
      s.enemies.some(q=>q!==e&&aktiv(q)&&len(q.dispatch||q,punkt)<1.22))continue
    e.dispatch=punkt;break
   }
  }
  // Die Nachhut deckt die Kurve aus zwei seitlichen Buchten. Auf der
  // Mittellinie könnte sich das eigene Geleit sonst nicht mehr lösen.
  if(s.sw.dienstVersion===3&&map.n===10&&(e.ausstieg!=null||e.sw.nachhut)){
   const punkt=q==='Hallengasse'?(e.sw.nachhut?[151,118]:e.x>161?[168,117]:[155,129]):
    q==='Fahrzeugausgang'?[241,e.x>161?116:131]:q==='Südhof'?[33,67]:null
   if(punkt&&stand(s,punkt[0],0,punkt[1],.39))e.dispatch={x:punkt[0],y:0,z:punkt[1]}
  }
  const boden=floorAt(e.dispatch.x,e.dispatch.z,e.dispatch.y+.36,s)
  if(Math.abs(boden-e.dispatch.y)<.6)e.dispatch.y=boden
  e.think=0;e.route=[]
 }
 if(!erreicht(s,e,e.dispatch,.52))return
 protokoll(s,e.sw.reserve||e.posten,'Erreicht · '+q,e,e.id)
 e.befehl++;e.think=0;e.route=[]
 if(e.befehl<e.einsatz.length){delete e.dispatch;return}
 e.home=pos(e);e.angekommen=s.t;e.sw.runde=null
 if(e.sw.dienst)Object.assign(e.sw.dienst,{index:0,richtung:1,halt:0})
 delete e.einsatz;delete e.dispatch
 const r=s.sw.reserve.find(r=>r.id===e.sw.reserve)
 if(r){r.ankunft??=s.t;r.status='vor Ort'}
}
// Auf die Ausstrahlung im Foyer reagieren die noch anwesenden Posten.
// Ein Mann deckt den Rückzug am Schirm, die anderen nutzen den Seitenausgang.
function fernsehbild(s,m,e,emit){
 if(e.bildruf!=null||e.sw.herkunft!=='Publikumsfoyer'||e.einsatz||e.stun>s.t||!mobil(e)||e.state!=='patrol')return
 const tv=m.props.find(q=>q.type==='fern'&&q.room==='Publikumsfoyer')
 if(!tv||len(e,tv)>21||!clear(s,eyes(e),{...tv,y:tv.y+.42},.67,true))return
 e.bildruf=s.t;e.sw.blick=pos(tv)
 protokoll(s,e.posten,'Übertragung im Foyer',e,e.id)
 if(!e.sw.wache||e.sw.wache===1){
  if(len(s.p,e)<24)sound(emit,'radio',e)
  return
 }
 zuweisen(s,e,['Seitenausgang'])
}
function dienstMeldungen(s,map,emit){
 for(const e of s.enemies){
  if(e.sw.dienst&&(e.state!=='patrol'||e.stun>s.t||e.burn||e.einsatz||!aktiv(e)))unterbreche(e)
  if(!aktiv(e))continue
  if(e.sw.nachhut&&e.aufbruch==null&&s.sw.flugplatz?.ansage&&!e.disarmed&&!e.ko){
   e.aufbruch=s.t+(e.sw.nachhut==='Hallengasse'?.5:3.6)
   zuweisen(s,e,e.sw.nachhut==='Hallengasse'?['Hallengasse']:['Vorfeldtreppe','Nordhalle','Hofgasse'])
   protokoll(s,e.posten,'Nachhut · '+e.sw.nachhut,e,e.id)
  }
  if(e.stun>s.t){
   delete e.ruf;e.unterbrochen=true
   // Ein unterbrochener Spruch darf beim Ende der Betäubung nicht
   // nachträglich gesendet werden. Eine neue Sichtung startet den Ruf neu.
   if(e.state==='report'){e.state='inspect';e.visible=false;e.check=s.t}
  }
  if(map.n===12&&s.sw.signal===1)fernsehbild(s,map,e,emit)
  if(gesendet(s,e))melden(s,e,emit)
  if(s.sw.connected&&!e.kabelruf&&!e.sw.reserve){
   if(map.n===5&&s.sw.signal<1){
    const gruppe=zugriff(e)
    if(gruppe&&s.sw.signal>=gruppe.ab&&!e.disarmed){
     e.kabelruf=true
     zuweisen(s,e,gruppe.weg)
     protokoll(s,e.posten,'Zugriff · '+e.sw.herkunft,e,e.id)
    }
   }else if(map.n===12&&e.sw.phase>=4&&e.sw.phase<=5){
    e.kabelruf=true
    if(!e.sw.rang&&!e.sw.wache&&len(e,map.nodes.Bildtechnik)<82)zuweisen(s,e,['Bildtechnik'])
   }
  }
  if(e.sw.rang&&e.state==='combat'&&!e.rueckzug&&(e.hit>0||e.shotAt!=null||len(e,s.p)<7)){
   e.rueckzug=true;e.wind=0;e.burstLeft=0;e.cover=null
   zuweisen(s,e,['Seitensteg','Seitentreppe','Rang'])
   protokoll(s,e.posten,'Rückzug zum Rang',e,e.id)
  }
  if(e.einsatz){
   beobachteWeg(s,e)
   if(!e.amKabel)einsatz(s,map,e,emit)
  }
 }
 for(const r of s.sw.reserve){
  if(r.status!=='bereit'){
   if(!r.abgefahren&&!r.ids.some(i=>aktiv(s.enemies[i])))r.status='ausgefallen'
   continue
  }
  const grund=ausgeloest(s,r,map)
  if(grund)auftrag(s,r,grund,emit)
 }
}
function brueckendienst(s,emit){
 const sw=s.sw
 if(sw.brueckenalarm||s.p.y<34||s.p.x<54||s.p.x>134&&sw.phase<5)return
 sw.brueckenalarm=true
 // Die Kehre schickt ihre Sicherung über die Passstrasse. Bereits
 // gefallene oder entwaffnete Posten werden nicht ersetzt.
 for(const e of s.enemies){
  if(!aktiv(e)||!mobil(e)||e.board||e.disarmed||e.sw.reserve)continue
  if(e.sw.herkunft==='Kehre')zuweisen(s,e,['Steinbrücke'])
  if(e.sw.herkunft==='Obere Galerie'&&sw.carry.length)zuweisen(s,e,['Kehre','Steinbrücke'])
 }
 const anzahl=sw.carry.length
 const text=['Steinbrücke · Sicherung an der Kehre beachten',
  'Hinterhalt · Ein Fahrzeug von der Werft ist auf der Passstrasse',
  'Hinterhalt · Beide Fahrzeuge von der Werft sind auf der Passstrasse'][anzahl]
 emit({type:'hint',text,duration:4})
}
export function dienstSchritt(s,map,dt,emit){
 if(map.n===7)brueckendienst(s,emit)
 if(map.n===10)platzSchritt(s,dt,emit,zuweisen)
 dienstMeldungen(s,map,emit)
 if(map.n===13){talSchritt(s,dt,emit);return}
 if(s.sw.werk)werkSchritt(s,dt,emit)
 for(const v of s.sw.konvoi){
  if(v.zustand!=='bereit'||v.anlass==='reserve')continue
  if(v.anlass==='landjagd'){
   if(s.sw.seat!=='car2')continue
   const {x,z}=s.p
   const sperre=v.id==='swiss03/forst'
   if(sperre?x>=4140:x<4010&&(v.id==='swiss03/hof'?x>=3510&&z>35:x>=3790&&z< -35)){
    abfahrt(s,v,emit)
    emit({type:'hint',text:sperre?'Radpanzer am Forstweg · links vorbeifahren':
     z>0?'Schütze am Obsthof · Ausweichroute durch die Mosterei':'Schütze in der Hintergasse · über den Postplatz ausweichen',duration:4})
   }
   continue
  }
  if(v.anlass==='piste'){
   if(s.sw.seat==='heli'&&s.p.x>=2590)abfahrt(s,v,emit)
   continue
  }
  if(v.anlass==='werk'){
   if(einruecken(s,v))abfahrt(s,v,emit)
   continue
  }
  if(s.sw.dienstVersion===3&&v.los!=null){
   const trupp=s.sw.flugplatz?.trupp
   if(trupp&&(v.kind==='heli'||ausP2(v))){
    if(trupp.abfahrt!=null&&s.sw.flugplatz.ende==null&&luftzeit(s)>=trupp.abfahrt+v.los)abfahrt(s,v,emit)
   }else if(luftzeit(s)>=v.los||!trupp&&alarmstart(s,v))abfahrt(s,v,emit)
   continue
  }
  if(map.n===10&&v.anlass==='ac'){
   const f=s.sw.flugplatz
   const anlauf=platzposten.transportStart
   if(v.weiter?abflug(s,v):s.sw.belegt==='ac'&&(v.id!=='swiss10/ausladen'||f?.start==null||f.sekunden>=anlauf))abfahrt(s,v,emit)
   continue
  }
  // Der Fahrbefehl übernimmt die im Plan hinterlegte Einfahrt. Die Fahrzeuge
  // bleiben auch bei einem Halt oder einer Umkehr des Spielers unterwegs.
  if(v.geleit&&!aufbruch(s,v,map)||v.id==='swiss11/schuetze'&&s.p.x<151)continue
  if(v.anlass==='querung'&&s.sw.phase>=4&&dist(s.p,map.nodes.Glasdach)<(v.kind==='car'?530:225)||
   s.sw.belegt===v.anlass||v.anlass==='sicht'&&len(s.p,v)<(s.sw.n===11&&s.sw.seat==='tank'?202:108)&&freieSicht(s,eyes(s.p),achse(v,0,0,fahrzeugMasse(v.kind).h-.18),true,v.id)||
   v.anlass==='betrieb'&&s.t>0||v.anlass==='signal'&&s.sw.connected)abfahrt(s,v,emit)
 }
 konvoiSchritt(s,dt,emit,injure,fireBack)
 for(const r of s.sw.reserve){
  if(!r.wagen||r.status!=='bestellt')continue
  const v=s.sw.konvoi.find(v=>v.id===r.wagen)
  if(v.escaped){
   r.ankunft=s.t;r.abgefahren=true;r.status='vor Ort'
   for(const id of r.ids)if(s.enemies[id].hp>0)s.enemies[id].angekommen=s.t
   continue
  }
  if(v.zustand==='Wrack'||v.ausgewichen){r.status='ausgefallen';continue}
  if(v.zustand!=='Posten'||r.ziel.length)continue
  for(const i of r.ids)if(aktiv(s.enemies[i]))s.enemies[i].angekommen=s.t
  r.status='vor Ort';r.ankunft=s.t
 }
}

// Der Fussweg zur nächsten Tür darf nicht durch den Wagenmittelpunkt
// führen. Eine Folge um die sichtbaren Ecken wird nur bei freier Seite gewählt.
function umsteigen(s,e,folge){
 // In Thun verläuft der Dienstweg von der Reifentreppe zur Montage
 // direkt durch den Standplatz des Vorführpanzers.
 const fuhrpark=s.sw.n===11?s.sw.konvoi.concat(s.sw.ride.flotte):s.sw.konvoi
 for(const v of fuhrpark){
  if(!vorOrt(v)||Math.abs(e.y-v.y)>1||dist(v,e)>10||v.speed>.08)continue
  const {w,d}=fahrzeugMasse(v.kind),x=w*.5+.31,z=d*.5+.31
  const liegt=p=>{const q=lokal(v,p);return Math.abs(q.x)<x&&Math.abs(q.z)<z}
  while(folge.length>1&&folge[0].door==null&&liegt(folge[0]))folge.shift()
  const ziel=folge[0]
  if(!ziel||liegt(ziel)||liegt(e))continue
  function kreuzt(a,b){
   const c=lokal(v,a),q=lokal(v,b)
   let links=0,rechts=1
   for(const [k,r] of [['x',x],['z',z]]){
    const diff=q[k]-c[k]
    if(Math.abs(diff)<.0001){if(Math.abs(c[k])>=r)return false;continue}
    const u=(-r-c[k])/diff,t=(r-c[k])/diff
    links=Math.max(links,Math.min(u,t));rechts=Math.min(rechts,Math.max(u,t))
   }
   return links<rechts
  }
  if(!kreuzt(e,ziel))continue
  const ecken=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>pos(achse(v,a*(x+.53),b*(z+.53))))
  let min=Infinity,beste
  for(let i=0;i<4;i++)for(const dir of [-1,1]){
   let p=e,sum=0,stück=[]
   for(let j=0;j<3;j++){
    const q=ecken[(i+4+dir*j)%4]
    if(kreuzt(p,q)||!stand(s,q.x,q.y,q.z,.35))break
    stück.push(q);sum+=dist(p,q)
    const d=sum+dist(q,ziel)
    if(d<min&&!kreuzt(q,ziel)){beste=stück.slice();min=d}
    p=q
   }
  }
  if(beste)return [...beste,...folge]
 }
 return folge
}
// Die überörtliche Route bleibt bestehen, wenn die Wache den Mittelpunkt
// des letzten Raumes verlässt. Nur Hindernisse werden lokal neu umgangen.
export function schweizerWeg(s,e,ziel,pfad){
 const aktuell=e.route.length&&e.zielpunkt&&len(e.zielpunkt,ziel)<.86&&
    !e.route.some(p=>p.door!=null&&gesperrt(s,p.door))
 if(aktuell&&!(e.stall>.2))return e.route
 const m=karte(s.op)
 delete e.wegGesperrt;delete e.zugang
 e.zielpunkt=pos(ziel)
 const d=dist(e,ziel)
 if(d<16&&Math.abs(e.y-ziel.y)<.34&&!(e.stall>.2)&&!kreuztTuer(m,e,ziel)&&gang(s,e,ziel))return [pos(ziel)]
 // Fussöffnung neben dem hängenden Schlagbaum in der Zürcher Garage.
 if(s.op==='swiss01'&&Math.abs(e.x+66)<14&&Math.abs(e.z-128)<6&&Math.abs(e.y)<.3&&Math.abs(ziel.z-128)<6&&
   (e.x+66)*(ziel.x+66)<0&&!stand(s,-66,0,128,.32)){
  const d=Math.sign(ziel.x-e.x)
  return [{x:-66-d*1.83,y:0,z:131.12},{x:-66+d*1.83,y:0,z:131.12},pos(ziel)]
 }
 // Die Dienstpläne enthalten geprüfte Halteplätze und Fahrzeugausstiege.
 // Am Wagen kann gerade der geometrische Mittelpunkt vorübergehend belegt
 // sein. umsteigen führt in diesem Fall um die Karosserie herum.
 const dienst=e.state==='patrol'||e.dispatch===ziel
 const ersatz={},folge=weg(s,e,ziel,dienst?'dienst':true,ersatz)
 if(ersatz.ziel)e.zugang=ersatz.ziel
 if(!folge.length){
  e.wegGesperrt=true
  e.think=s.t+1.4
  return []
 }
 // Der Eingang liegt vor dem Ziel. Ein abgestellter Wagen im Zentrum
 // seiner Bucht darf den freien Arbeitsplatz am Wagenrand nicht blockieren.
 const mitte=folge.at(-2)
 if(mitte&&mitte.door==null&&len(mitte,ziel)<4&&!stand(s,mitte.x,mitte.y,mitte.z,.32)&&
   stand(s,ziel.x,ziel.y,ziel.z,.32))folge.splice(-2,1)
 while(folge.length&&folge[0].door==null&&erreicht(s,e,folge[0],.35))folge.shift()
 if(folge.length>1&&len(e,folge[1])<len(folge[0],folge[1])+.85&&
    (dienst?folge[0].door==null&&clear(s,eyes(e),eyes(folge[1]),.24):
     !kreuztTuer(m,e,folge[1],folge[1].door)&&gang(s,e,folge[1],folge[1].door)))folge.shift()
 if((e.ausstieg||m.n===11&&e.sw.reserve==='R1')&&folge.length){
  // Ein gedrehter Reisebus kann eine Seite der Bucht vollständig ausfüllen.
  // Um die freie Front gehen, wenn die kürzere Heckecke an der Wand endet.
  if(e.stall>.2&&d<18&&Math.abs(ziel.y-e.y)<.3){
   const umweg=pfad(s,e,ziel,260,.318)
   if(umweg.length&&len(umweg.at(-1),ziel)<.8&&
      !umweg.some((p,i)=>kreuztTuer(m,i?umweg[i-1]:e,p)))return [...umweg,pos(ziel)]
  }
  const eben=umsteigen(s,e,folge)
  if(eben!==folge)return eben
 }
 if(e.stall>.2){
  const rest=aktuell?e.route.slice():folge.slice(),nah=rest[0]||ziel
  // Am Rand eines Steges kann das gerundete Startfeld im Wasser liegen.
  // Erst zur nächstgelegenen begehbaren Rasterstelle gehen, dann dem Pfad
  // folgen. Kein Versetzen des Aussteigers und kein Sprung über die Kante.
  let start=e
  if(!stand(s,Math.round(e.x),e.y,Math.round(e.z),.318)){
   let best=1.25
   for(const x of [Math.floor(e.x),Math.ceil(e.x)])for(const z of [Math.floor(e.z),Math.ceil(e.z)]){
    const d=Math.hypot(e.x-x,e.z-z)
    if(d>=best||!stand(s,x,e.y,z,.318)||!stand(s,(x+e.x)/2,e.y,(z+e.z)/2,.31)||
       Math.abs(floorAt(x,z,e.y,s)-e.y)>.29)continue
    start={x,y:e.y,z};best=d
   }
  }
  const lokal=pfad(s,start,nah,140,.318)
  if(start!==e&&lokal.length)lokal.unshift(start)
  if(lokal.length&&len(lokal.at(-1),nah)<1.3&&len(lokal.at(-1),e)>.4){
   if(rest.length&&rest[0].door==null&&len(rest[0],lokal.at(-1))<.32)rest.shift()
   return [...lokal,...rest].slice(0,120)
  }
  e.think=s.t+.51
 }
 return folge
}
export function anKlinke(s,e,q,emit,dt=0){
 const id=q.door
 if(id==null||len(e,q)>2.85)return false
 const o=s.sw.doors[id],blatt=karte(s.op).doors[id]
 if(gesperrt(s,id)){
  delete e.klinke;delete e.durchlass
  e.route=[];e.walk=0;e.think=0
  return true
 }
 const k=blatt.w>blatt.d?'z':'x',l=k==='x'?'z':'x'
 const vorne=s.enemies.find(p=>p!==e&&p.route[0]?.door===id&&p.stun<=s.t&&aktiv(p)&&mobil(p)&&!p.board&&
    !p.burn&&len(p,e)<.91&&(p[k]-q[k])*(e[k]-q[k])>0&&
    (len(p,q)<len(e,q)-.02||Math.abs(len(p,q)-len(e,q))<=.02&&p.id<e.id))
 if(!vorne&&len(e,q)>1.86)return false
 const besetzt=s.enemies.find(p=>p!==e&&p.durchlass?.id===id&&p.durchlass.bis>s.t&&
  aktiv(p)&&mobil(p)&&!p.board&&p.stun<=s.t&&!p.burn&&len(p,q)<2.12)
 if(besetzt||vorne){
  e.walk=0;e.queueAt??=s.t
  // Gegenverkehr wartet seitlich vor der Zarge. Wenn der Besitzer
  // ausfällt, kann der nächste Gehfähige sofort den Griff übernehmen.
  if(besetzt&&(e[k]-q[k])*(besetzt[k]-q[k])<0&&Math.abs(e[l]-q[l])<.86){
   const schritt=Math.min(.075,dt*1.62)
   for(const v of [1,-1]){
    const u=v*(Math.abs(e[l]-q[l])>.02?Math.sign(e[l]-q[l]):e.id%2?-1:1),p={...pos(e),[l]:e[l]+u*.34}
    if(!gang(s,e,p))continue
    move(s,e,l==='x'?u*schritt:0,l==='z'?u*schritt:0,.3);break
   }
  }
  return true
 }
 e.durchlass={id,bis:s.t+.46}
 if(o.ziel&&o.open>.9||len(e,q)>1.17||!gang(s,e,q,id))return false
 if(e.klinke?.id!==id){
  e.klinke={id,beginn:s.t}
  if(!o.ziel&&dist(e,s.p)<16)sound(emit,'latch',e)
 }
 e.yaw=face(e,q)
 if(s.t-e.klinke.beginn>=.22&&!o.ziel&&oeffnen(s,id,emit,'dienst')){
  protokoll(s,e.sw.reserve||e.posten,'Tür '+id,e,e.id)
 }
 e.walk=0
 return true
}
export function patrouille(s,e,dt,emit,order){
 const a=e.sw,w=e.aufbruch
 if(w>s.t||e.pause>s.t){e.walk=0;return}
 if(e.sw.dienst)return schicht(s,e,dt,emit,order)
 if(a.los!=null&&!e.ausgerueckt){
  if(luftzeit(s)<a.los){e.walk=0;return}
  e.ausgerueckt=true;e.unterwegs=true
 }
 const ort=a.runde&&e.unterwegs?a.runde:e.home
 if(!erreicht(s,e,ort,.46)){
  delete e.wartet
  order(s,e,ort,1.05+.09*(e.slot%4),dt,emit)
  if(e.stall>1.4){
   e.pause=s.t+.93;e.stall=0;e.think=0;e.route=[];e.unterwegs=false
  }
  return
 }
 e.walk=0;e.wartet??=s.t
 const u=s.t-e.wartet
 if(a.runde&&u>1.72+(e.slot*1.73)%4.2){
  e.unterwegs=!e.unterwegs;delete e.wartet;e.think=0;e.route=[]
  if(dist(e,s.p)<11)sound(emit,a.gerät==='bund'?'latch':'paper',e)
  return
 }
 const ziel=e.unterwegs?e.home:a.blick
 const yaw=face(e,ziel)+Math.sin((s.t+e.slot*1.43)*.59)*.183
 e.yaw+=clamp(angle(yaw-e.yaw),-dt*2.12,dt*2.12)
 if(s.op==='swiss01'&&e.sw.reserve==='R1'&&e.sw.wache===0&&s.t>=(e.klopf??0)&&dist(e,s.p)<9){
  e.klopf=s.t+4.6;sound(emit,'paper',pos(e))
 }
}
export function keinFussdienst(s,e,dt){
 if(s.sw.werk&&e.sw.gerät==='werfer'&&!e.sw.rohrLeer&&(!s.sw.passed.tank||s.sw.seat==='tank'))return true
 if((e.klinke||e.durchlass)&&(e.stun>s.t||e.burn||e.resigned||!mobil(e))){
  delete e.klinke;delete e.durchlass
 }
 if(e.board||e.schlaf||kabelarbeit(s,e,dt))return true
 if(e.aufbruch>s.t){
  if(e.wecken){e.duck=.47*clamp((e.aufbruch-s.t)/1.12);e.eye=1.56-e.duck}
  return true
 }
 if(e.wecken){delete e.wecken;e.duck=0;e.eye=1.56}
 if(e.resigned){
  if(mobil(e)&&e.ausweg&&s.t-e.resignedAt<1.62&&len(e,e.ausweg)>.12){
   const v=vec(face(e,e.ausweg))
   move(s,e,v.x*dt*.87,v.z*dt*.87,.32)
  }
  return true
 }
 return false
}
export function haendeHoch(s,e,emit,disarm){
 if(s.op!=='swiss04'||!e.visible||e.resigned||e.wind||e.board||e.schlaf||e.stun>s.t||e.shield||e.aim||
  e.sw.rang||s.p.crouch&&e.state!=='combat'||s.p.hp<=0||len(e,s.p)>4.5||e.suspicion<.26||
  Math.abs(angle(face(s.p,e)-s.p.yaw))>.29||!clear(s,eyes(e),eyes(s.p)))return false
 // Rückenüberraschung, Entwaffnung oder eine verletzte, isolierte Person.
 if(!e.disarmed&&e.hp>42&&!s.w.aim&&Math.abs(angle(face(e,s.p)-e.yaw))<1.1)return false
 if(s.enemies.some(q=>q!==e&&len(q,e)<8&&bewaffneteGefahr(s,q)&&
  clear(s,eyes(q),eyes(e))))return false
 releasePair(s,e);detach(s,e);disarm(s,e,emit)
 e.state='flee';e.resigned=true;e.resignedAt=s.t;e.walk=0;e.wind=0;e.burstLeft=0;e.reload=0
 e.aim=null;e.visible=false;e.route=[];e.yaw=face(e,s.p)
 delete e.tactic;delete e.einsatz;delete e.dispatch;delete e.ruf
 // In der Bibliothek kann ein Weg seitlich am Regal enden. Erst den
 // gesamten Schritt prüfen, dann eine kürzere Ausweichstelle versuchen.
 ausweich:for(const d of [1.36,.91,.61])for(const a of [1.9,-1.9,2.89,-1.15,1.15,-.8,.8]){
  const v=vec(e.yaw+a),p=add(e,v,d)
  if(!clear(s,eyes(e),eyes(p))||dist(s.p,p)<.82)continue
  if([.25,.5,.75,1].every(u=>{
   const b=add(e,v,u*d)
   return stand(s,b.x,b.y,b.z,.34)&&Math.abs(floorAt(b.x,b.z,b.y,s)-b.y)<.15
  })){e.ausweg=p;break ausweich}
 }
 callGuard(e,'Ich gebe auf!',emit)
 protokoll(s,e.sw.reserve||e.posten,'Aufgabe',e,e.id)
 return true
}
export function debugDienst(s){
 return {personen:s.enemies.map(e=>({id:e.id,kennung:e.posten,trupp:e.group,aufgabe:e.sw.arbeit,herkunft:e.sw.herkunft,
  dienst:e.sw.dienst?{...e.sw.dienst}:null,gerät:e.sw.gerät,richtung:e.yaw,
  ...pos(e),sitz:e.board?[e.board,e.seat]:null,zustand:e.escaped?'abgefahren':e.resigned?'aufgegeben':
    !e.hp?e.state:e.schlaf?'schläft':e.board?'an Bord':e.einsatz?'unterwegs':e.state,
  meldung:e.meldung?{...e.meldung}:e.evidence??null,weg:e.route.map(pos),ziele:e.einsatz?.slice(e.befehl)||[]})),
  reserve:structuredClone(s.sw.reserve),ereignisse:s.sw.protokoll.map(q=>({...q})),
  fahrzeuge:s.sw.konvoi.map(v=>({id:v.id,modell:v.kind,zustand:v.zustand,position:pos(v),kurs:v.kurs.map(pos),
   angefahren:v.fahrt,strecke:v.strecke,tür:v.door,besatzung:v.sitze.filter(i=>s.enemies[i].board===v.id),
   blockiert:!!(v.stau||v.blockiert)}))}
}

const geleit={
 'swiss10/escort':{kind:'van',max:3,ort:'Nebenstrasse',weg:['Glasdach']},
 'swiss10/R3':{kind:'car',max:2,ort:'Ostring',weg:['Brückenkurve','Liefergasse','Glasdach']}
}
export function uebergabe(s){
 if(s.op==='swiss06')return passauftrag(s)
 if(s.op!=='swiss10')return []
 return s.sw.konvoi.filter(v=>geleit[v.id]&&v.escaped&&v.zustand==='abgefahren'&&v.hp===v.maxHP&&v.kurs.length&&
   v.fahrt===v.kurs.length&&len(v,v.kurs.at(-1))<.01&&v.strecke+.01>=len(v.ursprung,v))
  .map(v=>({id:v.id,kind:v.kind,hp:v.hp,sitze:v.sitze.map(i=>s.enemies[i])
   .filter(e=>e.hp>0&&!e.resigned&&e.escaped&&e.board===v.id)
   .map(e=>({sitz:e.seat,person:e.posten,rolle:e.sw.rolle,hp:e.hp,helm:!!e.helmetOff,entwaffnet:!!e.disarmed}))}))
  .filter(q=>q.sitze.length&&q.sitze[0].sitz===0)
}
export function validGeleit(liste,n=11){
 if(n===7)return passliste(liste)
 if(!Array.isArray(liste)||liste.length>2)return false
 const fahrzeuge=new Set(),personen=new Set()
 for(const v of liste){
  if(!v||typeof v.id!=='string'||!Object.hasOwn(geleit,v.id)||fahrzeuge.has(v.id))return false
  const t=geleit[v.id]
  if(v.kind!==t.kind||v.hp!==(t.kind==='van'?194:137)||!Array.isArray(v.sitze)||!v.sitze.length||v.sitze.length>t.max)return false
  fahrzeuge.add(v.id)
  let index=-1
  for(const e of v.sitze){
   if(!e||!Number.isInteger(e.sitz)||e.sitz<=index||e.sitz>=t.max||!e.sitz&&index>=0||
     !Number.isFinite(e.hp)||e.hp<=0||e.hp>85||!Object.hasOwn(posts,e.rolle)||
     typeof e.helm!=='boolean'||typeof e.entwaffnet!=='boolean'||personen.has(e.person))return false
   const nummer=(v.id==='swiss10/R3'?38:22)+e.sitz,phase=v.id==='swiss10/R3'?'R3':'E'
   if(e.person!=='swiss10/'+phase+'/'+nummer||e.rolle!==['watch','escort','patrol'][e.sitz])return false
   personen.add(e.person);index=e.sitz
  }
  if(v.sitze[0].sitz!==0)return false
 }
 return true
}
function uebernehmen(s,map,liste){
 const pass=map.n===7
 if(!validGeleit(liste,map.n))throw Error('Ungültige übernommene Besatzung')
 for(const v of liste){
  const t=geleit[v.id],plan=pass?{ort:'Felsbank',blick:'Steinbrücke',arbeit:'Werktransport aus der Werft',
   rollen:v.sitze.map(e=>e.rolle),fahrzeug:{...passplan,id:v.id.split('/')[1],kind:v.kind,über:[],passkurs:passkurs(v.id)}}:
   {ort:t.ort,blick:t.weg[0],arbeit:'Begleitschutz aus Schattenried',
   rollen:v.sitze.map(e=>e.rolle),fahrzeug:{id:t.kind==='car'?'ausweich':'westbegleitung',kind:t.kind,über:t.weg,anlass:'querung'}}
  const trupp=aufstellen(s,map,plan,pass?4:5)
  const wagen=s.sw.konvoi.at(-1)
  wagen.id=v.id;wagen.hp=v.hp
  if(pass)abfahrt(s,wagen,()=>{})
  for(const [i,e] of trupp.entries()){
   const daten=v.sitze[i]
   e.board=v.id;e.sw.key=e.posten=daten.person;e.sw.herkunft=pass?'Werft':'Schattenried';e.sw.übernahme=v.id
   e.hp=daten.hp;e.helmetOff=daten.helm;e.disarmed=daten.entwaffnet;e.seat=daten.sitz
   Object.assign(e,sitz(wagen,e.seat))
  }
 }
}
// Historische Spielstände besitzen nur einen Hin- und Rückpunkt.
export function nachruesten(s,map){
 if(!Array.isArray(s.enemies))return false
 let i=0
 for(const plan of posten[map.n].flat())for(let k=0;k<plan.rollen.length;k++){
  const e=s.enemies[i++]
  if(!e?.sw||e.sw.arbeit!==plan.arbeit||e.sw.wache!==k||!e.home)return false
  if(!plan.fahrzeug&&!e.sw.dienst)planeDienst(e,map,plan,true,false)
 }
 return true
}
export function validSwissDienst(s,map){
 const {sw,enemies:alle,t}=s
 const neu=sw?.besetzung===2
 // Vor den neuen Geländern lag das Ziel der Wache D/19 auf der
 // Holmspitze. Nur diesen exakt bekannten Altpunkt auf das Podest legen.
 if(map.n===7&&neu&&sw.fussplan===undefined){
  const e=alle?.[19],r=e?.sw?.runde
  if(e?.posten==='swiss07/D/19'&&r?.x===60&&r.y===36&&r.z===18.6&&Array.isArray(e.route)){
   for(const q of [r,e.zielpunkt,e.route.at(-1)])if(q?.x===60&&q.y===36&&q.z===18.6)q.x=streifen[7][19][0]
  }
 }
 if(!neu&&sw?.besetzung!==undefined||sw?.fussplan!==undefined&&sw.fussplan!==1)return false
 if(sw?.dienstVersion!==undefined&&(!neu||sw.dienstVersion!==3||!luftposten[sw.n]))return false
 if(sw?.schutzflug!==undefined&&(sw.schutzflug!==1||![6,9,10].includes(sw.n)||sw.n!==9&&sw.dienstVersion!==3))return false
 if(sw?.verstaerkung!==undefined&&(sw.verstaerkung!==1||sw.n!==10||sw.schutzflug!==1))return false
 if(sw?.werk!==undefined&&!werkGueltig(s))return false
 if(sw?.erweiterung!==undefined&&(sw.erweiterung!==1||!neu||!verstaerkungen[sw.n]||sw.n!==3&&sw.schutzflug!==1))return false
 const zusatz=zusatzdienst(sw)
 if(!sw||sw.freigabe!=null&&(![2,8].includes(map.n)||!Number.isFinite(sw.freigabe)||sw.freigabe<0||sw.freigabe>t+.01)||sw.n!==map.n||!Array.isArray(alle)||!wundstand(s)||!Array.isArray(sw.reserve)||sw.reserve.length!==3||
   !Array.isArray(sw.konvoi)||sw.konvoi.length>(sw.verstaerkung?22:sw.n===6&&sw.erweiterung?16:zusatz.length&&sw.n===10?20:14)||!Array.isArray(sw.protokoll)||sw.protokoll.length>224||
   !Array.isArray(sw.meldungen)||sw.meldungen.length>60||!sw.funk||typeof sw.funk!=='object')return false
 const mengen=posten[sw.n].map(gr=>gr.reduce((n,q)=>n+q.rollen.length,0))
 const reg=mengen.reduce((sum,n)=>sum+n,0),max=reg+map.reserve.reduce((sum,r)=>sum+r[0],0)+zusatz.reduce((sum,d)=>sum+d.rollen.length,0)
 const validPos=p=>p&&['x','y','z'].every((k,i)=>Number.isFinite(p[k])&&p[k]>=map.bounds[i][0]-4&&p[k]<=map.bounds[i][1]+4)
 const zeit=x=>Number.isFinite(x)&&x>=0&&x<=t+.03
 if(!Array.isArray(sw.doors)||sw.doors.length!==map.doors.length||
    sw.doors.some(d=>!d||['locked','blocked'].some(k=>d[k]!=null&&typeof d[k]!=='boolean')))return false
 if(!validGeleit(sw.carry,sw.n)||![7,11].includes(sw.n)&&sw.carry.length)return false
 const extra=sw.carry.flatMap(v=>v.sitze)
 if(alle.length!==max+extra.length)return false
 const soll=new Map()
 let slot=0
 for(const gruppe of [...posten[sw.n].flat(),...ersatz[sw.n],...zusatz]){
  const f=gruppe.fahrzeug,anzahl=gruppe.rollen.length
  if(f){
   const nr=f.id||'R'+(ersatz[sw.n].indexOf(gruppe)+1)
   soll.set(s.op+'/'+nr,{...f,slot,anzahl})
  }
  slot+=anzahl
 }
 for(const v of sw.carry){
  soll.set(v.id,{kind:v.kind,...(sw.n===7?passplan:{anlass:'querung'}),slot,anzahl:v.sitze.length,platz:v.sitze,hp:v.hp})
  slot+=v.sitze.length
 }
 if(sw.konvoi.length!==soll.size)return false
 const besetzt=new Set(),namen=new Set(),wagen=new Set()
 for(const v of sw.konvoi){
  const plan=soll.get(v?.id)
  if(!v||sw.n===3&&sw.strasse===2&&!geleitGueltig(v,map,t)||sw.n!==3&&v.geleit!==undefined)return false
  if(!plan||!konvoiGrenzen(v,plan)||!validPos(v)||!validPos(v.ursprung)||!Number.isFinite(v.yaw)||!Number.isFinite(v.door)||v.door<0||v.door>1||
    !Number.isFinite(v.hp)||!Number.isFinite(v.maxHP)||v.hp<0||v.hp>v.maxHP||v.maxHP>600||
    !Array.isArray(v.kurs)||v.kurs.length>256||v.kurs.some(p=>!validPos(p))||
    !Array.isArray(v.sitze)||v.sitze.length!==plan.anzahl||v.sitze.some((k,i)=>k!==plan.slot+i)||
    !Number.isInteger(v.fahrt)||v.fahrt<0||v.fahrt>v.kurs.length||!Number.isFinite(v.speed)||v.speed<0||v.speed>48||
    typeof v.id!=='string'||wagen.has(v.id)||!['bereit','anfahren','unterwegs','Wrack','abdrehen','Posten','abgesetzt','abgefahren','öffnen','ausfall'].includes(v.zustand))return false
  if(sw.n===7&&plan.platz&&(!passstand(v)||v.hp>plan.hp))return false
  if(!luftplanGueltig(s,v,plan)||v.weiter!==!!plan.weiter||v.rampe!==!!plan.rampe||v.pilot!==!!plan.pilot||v.anlass!==(plan.anlass??'reserve')||
    v.bleiben!==!!(plan.bleiben||v.id==='swiss10/R2'&&v.ausgewichen||sw.dienstVersion===3&&v.abbruch)||
    (!zusatz.length||sw.werk)&&v.ausgewichen&&v.id!=='swiss10/R2'||
    v.zustand==='bereit'&&(v.strecke||v.fahrt||len(v,v.ursprung)>.01||v.start!=null||v.speed||v.rotor||v.door||v.ausstieg)||
    !!v.escaped!==(v.zustand==='abgefahren')||
    v.escaped&&(!v.weiter||v.fahrt!==v.kurs.length||!v.kurs.length||len(v,v.kurs.at(-1))>.01)||
    v.stand!=null&&!zeit(v.stand)||v.start!=null&&!zeit(v.start))return false
  wagen.add(v.id)
  if(v.ausstieg&&(!validPos(v.ausstieg.von)||!validPos(v.ausstieg.nach)||!v.sitze.includes(v.ausstieg.figur)||
   !Number.isFinite(v.ausstieg.u)||v.ausstieg.u<0||v.ausstieg.u>1||!(v.ausstieg.dauer>0)))return false
  if(v.ausstieg){
   const a=v.ausstieg,e=alle[a.figur]
   if(!e||e.board!==v.id||v.door!==1||v.speed!==0||!Number.isInteger(e.seat))return false
   const nach=ausstieg(v,e.seat)
   if(len(a.von,sitz(v,e.seat))>.01||dist(nach,a.nach)>.01||Math.abs(nach.y-a.nach.y)>.73||
     Math.abs(a.dauer-Math.max(.68,len(a.von,a.nach)/1.69))>.01||
     ['x','y','z'].some(k=>Math.abs(a.von[k]*(1-a.u)+a.nach[k]*a.u-e[k])>.01))return false
  }
  const sitze=new Set()
  for(const i of v.sitze){
   if(!Number.isInteger(i)||!alle[i]||besetzt.has(i))return false
   besetzt.add(i)
   const e=alle[i]
   if(!e.board){
    if(e.hp&&!zeit(e.ausstieg))return false
    continue
   }
   if(!!e.escaped!==!!v.escaped||e.board!==v.id||!Number.isInteger(e.seat)||e.seat!==(plan.platz?.[i-plan.slot].sitz??(i-plan.slot))||sitze.has(e.seat)||
    v.ausstieg?.figur!==i&&len(e,sitz(v,e.seat))>.09)return false
   sitze.add(e.seat)
  }
 }
 let lauf=0
 for(const [i,phase] of [...posten[sw.n],...ersatz[sw.n].map(r=>[r])].entries()){
  const reserve=i>=6?sw.reserve[i-6]:null
  if(i>=6){
   const cfg=phase[0],nr=i-5
   if(!reserve||reserve.id!=='R'+nr||reserve.nr!==nr||reserve.ort!==cfg.ort||reserve.auslöser!==cfg.auslöser||
    !Array.isArray(reserve.ids)||!Array.isArray(reserve.ziel)||
    JSON.stringify(reserve.ziel)!==JSON.stringify(cfg.weg.slice(1+(cfg.fahrzeug?.halt||0)))||
    reserve.ids.length!==cfg.rollen.length||reserve.ids.some((j,k)=>j!==lauf+k)||
    !['bereit','bestellt','ausgefallen','vor Ort'].includes(reserve.status)||
    reserve.status!=='bereit'&&!zeit(reserve.ruf)||reserve.ankunft!=null&&!zeit(reserve.ankunft)||
    cfg.fahrzeug&&(!wagen.has(reserve.wagen)||reserve.wagen!==s.op+'/'+reserve.id))return false
  }
  for(const q of phase)for(const [wache,aktuell] of q.rollen.entries()){
   const e=alle[lauf],rolle=neu?fussrolle(sw,lauf,aktuell):alteBesetzung[sw.n][lauf]
   const einzel=neu&&aussenposten[sw.n]?.[lauf]
   const arbeit=einzel?.[2]||q.arbeit
   if(neu){
    const p=ort(map,einzel?.[0]??q.ort)
    if(e?.sw?.herkunft!==(einzel?.[0]||p.room||p.name)||e?.sw?.phase!==(reserve?p.phase:q.fahrzeug?i+1:p.phase||i+1))return false
   }
   if(e?.kind!==typFuer(rolle))return false
   if(!e?.sw||e.group!==i+1||e.sw.wache!==wache||e.sw.rolle!==rolle||e.posten!==s.op+'/'+(reserve?.id||gebiet(i+1))+'/'+lauf||
    e.sw.reserve!==(reserve?.id||null)||e.sw.arbeit!==arbeit||!pruefeSchicht(e,map,t,q,neu))return false
   lauf++
  }
 }
 for(const q of zusatz)for(const [wache,rolle] of q.rollen.entries()){
  const e=alle[lauf],p=ort(map,q.ort)
  if(e?.kind!==typFuer(rolle)||!e.sw||e.group!==q.phase||e.sw.wache!==wache||e.sw.rolle!==rolle||
   e.posten!==s.op+'/'+gebiet(q.phase)+'/'+lauf||e.sw.arbeit!==q.arbeit||e.sw.reserve!==null||
   e.sw.herkunft!==(p.room||p.name)||e.sw.phase!==q.phase||e.sw.dienst!=null||e.sw.los!==q.los||e.sw.nachhut!==q.nachhut||
   sw.werk&&q.gerät==='werfer'&&e.sw.gerät!=='werfer')return false
  lauf++
 }
 for(const [id,e] of alle.entries()){
  if(id>=max&&(extra[id-max].person!==e?.posten||extra[id-max].rolle!==e?.sw?.rolle))return false
  if(!e?.sw||!gueltigerSchall(s,e,zeit)||e.id!==id||e.slot!==id||!validPos(e)||!validPos(e.home)||!validPos(e.sw.blick)||e.sw.runde&&!validPos(e.sw.runde)||
   !Number.isFinite(e.hp)||e.hp<0||e.hp>118||!Number.isFinite(e.yaw)||!Array.isArray(e.route)||e.route.length>360||
   !gueltigeSpur(s,e,map,zeit,validPos)||
   e.route.some(p=>!validPos(p)||p.door!=null&&(!Number.isInteger(p.door)||!map.doors[p.door]||
     dist(p,map.doors[p.door])>.01||Math.abs(p.y-map.doors[p.door].y+map.doors[p.door].h/2)>.01))||e.sw.key!==e.posten||namen.has(e.posten)||
   e.amKabel!=null&&(!zeit(e.amKabel)||![5,12].includes(sw.n)||!sw.connected||!sw.unterbruch||!e.hp||e.board)||
   e.schrittAm!=null&&(!zeit(e.schrittAm)||!validPos(e.schrittVon))||
   e.bildruf!=null&&(!zeit(e.bildruf)||sw.n!==12||sw.signal!==1||e.sw.herkunft!=='Publikumsfoyer')||
   e.ausstieg!=null&&!zeit(e.ausstieg)||e.angekommen!=null&&!zeit(e.angekommen)||
   e.escaped&&!e.board||e.board&&(!wagen.has(e.board)||!besetzt.has(id))||e.resigned&&(sw.n!==4||!e.disarmed||!zeit(e.resignedAt))||
   e.einsatz&&(!Array.isArray(e.einsatz)||e.einsatz.length>24||!Number.isInteger(e.befehl)||e.befehl<0||e.befehl>e.einsatz.length||e.einsatz.some(k=>!Object.hasOwn(map.nodes,k)))||
   id>=max&&!sw.carry.some(v=>v.id===e.sw.übernahme&&v.sitze.some(q=>q.person===e.posten)))return false
  namen.add(e.posten)
 }
 for(const q of [...sw.protokoll,...sw.meldungen])if(!validPos(q)||!zeit(q.t)||q.figur!=null&&(!Number.isInteger(q.figur)||!alle[q.figur]))return false
 return true
}
