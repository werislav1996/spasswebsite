import {einsatzbereit as mobil} from './impact-pose.js'
import {mitfuehren} from './impact-gelenke.js'
import {ausklinken} from './kran-szene.js'
import {endhalt,postSignal} from './einsatzorte.js'
import {fahrbetrieb} from './fahrbetrieb.js'
import {alarmStreife} from './dienst-wege.js'
import {deliveryPose} from './world-maps.js'
import {editions,tramPose} from './extras.js'
import {face,sound,angle,clamp,obstacle,overlaps,move,eyes,clear,smokeFree} from './space.js'
import {maxReserve,reserveOf,resetTrigger,cancelReload,nachtrag} from './weapons.js'
import {schichtPending,schichtZiel,schichtAktion,schichtEvents,schichtOrt} from './schicht-weg.js'

const langsam=.65
function bankFahrt(m,s){
 const t=s.lineTime,{von,bis}=m.uebergabe
 const rest=m.delivery.duration-t
 if(s.stage<4)return {tempo:1,rest}
 const langsam=Math.max(0,bis-Math.max(t,von))
 return {tempo:t>=von&&t<bis?1:3,rest:langsam+(rest-langsam)/3}
}
// Die Positionsuhr hält auch bei besetzter Lichtschranke. Die Schätzung
// enthält nur den noch ausstehenden Teil der Langsamfahrt.
export function fahrAnzeige(s){
 const t=s.lineTime??0
 if(s.op==='depot'){
  if(s.flags.signal)return 'Linie 9 · Ausfahrt gesperrt'
  if(t>=endhalt)return 'Linie 9 · Halt Hardturm'
  const rest=endhalt-t+Math.max(0,28-Math.max(10,t))*(1/langsam-1)
  return 'Linie 9 · '+(s.flags.weiterfahrt?'Hardturm':'Endhalt')+' in ca. '+Math.ceil(rest)+' s'
 }
 const m=editions[s.op]
 if(m?.delivery&&!s.flags[m.delivery.key]){
  const {x,z,stopped}=deliveryPose(m,s)
  const ort=s.op==='tunnel'?(x<47?(z>42?'Nachtverlad':'Postbahn'):z>40?'Endstation':'Druckkammer'):
   z<24?'Tresor':x<51?'Archiv':z<=32?'Nordtor':'Kundensaal'
  if(stopped)return s.op==='tunnel'?'R 17 · An der Endstation':'Buch 17 · Am Schalter'
  const rest=m.uebergabe?bankFahrt(m,s).rest:m.delivery.duration-t
  return m.tasks[m.delivery.key].tag+' · '+ort+' · Ziel in ca. '+Math.ceil(rest)+' s'
 }
}

export function assignmentPoint(s,k){
 const m=editions[s.op]
 if(m.chronik)return schichtOrt(s,k)??m.spots[k]
 if(k==='tram')return [54,1.33,tramPose(s,54).z-8.9]
 if(k===m.delivery?.key){
  const q=deliveryPose(m,s)
  return [q.x,1.29,q.z]
 }
 return m.spots[k]
}
// Ortswechsel lösen weiterhin die Abschnittssicherung aus. Nur erledigte
// Handgriffe öffnen die nächste Gruppe, auch bei einem Abstecher zum Ende.
const ablauf=Object.fromEntries(Object.entries(editions).map(([id,m])=>[id,m.steps.flat()]))
function naechste(s){
 for(const gruppe of ablauf[s.op]){
  if(gruppe.some(k=>!s.flags[k]))return gruppe.filter(k=>!s.flags[k])
 }
 return []
}
// Den Wachdienst vor Ort durchbrechen. Auch eine lautlose Überwältigung
// oder eine Aufgabe zählt. Versprengte Einzelne muss niemand suchen.
const sichern={
 plombenNr:[1,'Zollhof'],verdichter:[3,'Druckkammer'],freigabe:[4,'Endstation'],
 schliessfach:[3,'Tresor'],publish:[4,'Kundensaal'],brief:[4,'Zugleitung'],original:[3,'Möwe']
}
export function wache(s,key){
 const vorgabe=sichern[key]
 if(!vorgabe)return
 let nah,abstand=Infinity
 for(const e of s.enemies??[]){
  if(e.group!==vorgabe[0])continue
  if(!e.hp||e.ko||e.resigned||e.escaped||e.disarmed)return
  const d=Math.hypot(e.x-s.p.x,e.y-s.p.y,e.z-s.p.z)
  if(d<abstand){nah=e;abstand=d}
 }
 return nah
}
const druckzeit=s=>Math.max(0,8-(s.t-(s.actionAt?.verdichter??0)))
function gesperrt(s,key){
 return key==='freigabe'&&druckzeit(s)>0||wache(s,key)
}
export function pending(s){
 const m=editions[s.op]
 if(m.chronik)return schichtPending(s)
 if(s.mode==='report'||s.mode==='finale')return []
 return naechste(s).filter(k=>!gesperrt(s,k))
}

// Der Weg hinter den Beratungszimmern knickt im Südosten ab. Erst
// die vordere Tür der Beratung führt in den öffentlichen Kundensaal.
function bankSeitenraum({x,z}){
 if(z>86)return 'suedgang'
 if(z>24&&x>=112)return 'ostgang'
 if(z>24&&x>=101)return 'beratung'
 return null
}

// Erst zum Fuss bzw. Kopf der nächsten passenden Treppe lotsen.
// Wechselt man die Gebäudeseite, wechselt auch der vorgeschlagene Aufgang.
export function assignment(s){
 const m=editions[s.op],p=s.p
 if(m.chronik)return schichtZiel(s)
 if(s.transit?.kind==='lift')return ['20 · Kabine beim Werksschutz gemeldet',null]
 if(s.op==='tower'&&s.openAt!=null&&s.t-s.openAt<2.6&&s.p.z<8)return ['Hinterhalt · Seitlich in Deckung',null]
 const near=([x,y,z])=>Math.hypot(x-p.x,z-p.z)
 const keys=naechste(s)
 if(!keys.length)return [m.title,null]
 // Wagen schon in Reichweite? Vorbeifahrende Fracht darf man vor dem
 // stationären Auftrag nehmen, sonst weist die Raute zuerst zur Anlage.
 const wagen=m.delivery?.key
 const k=keys.includes(wagen)&&near(assignmentPoint(s,wagen))<7&&p.y<1?wagen:keys[0]
 if(m.delivery){
  const terminal=s.op==='tunnel'?'sendTube':'publish'
  if(near(m.spots[terminal])<3&&!s.flags[terminal]&&k!==terminal)
   return ['Gesperrt · '+m.tasks[k].title,assignmentPoint(s,k)]
 }
 if(k==='freigabe'&&druckzeit(s)>0)return ['Verdichter läuft · Noch '+Math.ceil(druckzeit(s))+' s',m.spots.verdichter]
 const gegner=wache(s,k)
 const target=assignmentPoint(s,k),y=m.tasks[k].boden??target[1]-1.24
 if(gegner&&near(target)<15&&Math.abs(p.y-y)<2)
  return [sichern[k][1]+' · Eine Wache überwältigen',[gegner.x,gegner.y+1.36,gegner.z]]
 if(k==='tram'&&p.y<.5){
  const car=tramPose(s,54)
  if(Math.abs(p.x-54)>1.52||p.z<car.z-10||p.z>car.z+21.68){
   const door=car.z+(p.z>car.z+10.7?16.65:p.z>car.z?4.75:-4.75)
   return [s.lineTime>=endhalt?'Hardturm · Einsteigen und bremsen':'Linie 9 · Einsteigen und bremsen',[54,1.36,door]]
  }
 }
 if(s.op==='tunnel'){
  if(s.flags.funkGetrennt&&p.y<.1&&p.z>61.5&&p.z<80&&p.x>34&&p.x<54){
   // Der Querstollen führt geradewegs zurück zur Sortierung.
   const west=target[0]<47
   if(west?p.x>46.3:p.x<47.7)
    return ['Wartung · Durchs Pumpentor',[Math.abs(p.z-64)>.6?(west?50.5:43):(west?45:50.5),1.21,64]]
  }
  // Die Galerie ist in beiden Richtungen begehbar. Beim Zurücklaufen
  // weder den frühen Querstollen noch die Dachtreppe als Endziel anzeigen.
  if(target[0]<47){
   if(p.x>54&&p.z>80)return ['Zum Querstollen',[53,1.24,86]]
   if(p.x>=47&&p.z>80)return ['Zurück zur Sortierung',[46,1.24,86]]
   if(p.z>80)return ['Zurück zur Sortierung',[31,1.24,79]]
   if(p.x>47&&p.z>40&&p.y<.2)return ['Durch den Querstollen zurück',[p.x>54?53:50.5,1.24,p.x>54?76:86]]
   if(p.x>=54&&p.x<=58&&p.z>=9&&p.z<=29)return ['Zur Postbahn hinunter',[56,1.24,9]]
   if(p.y>4.8)return ['Galerie · Zur Postbahn',[56,6.24,28]]
   if(p.x>47)return ['Zurück zur Postbahn',[46,1.24,19]]
   if((p.z<42)!==(target[2]<42))return ['Durch die Verladung',[18,1.24,target[2]<42?41:43]]
   return [m.tasks[k].title,target]
  }
  // Am Prüfstand bleibt die letzte Querung das Ziel, auch wenn
  // R 17 im Bogen kurz auf weniger als sieben Meter herankommt.
  if(keys.includes('carriage')&&p.y<.1&&p.x>96&&p.x<105&&p.z<26){
   const bisKontakt=(m.kontakte[2].zeit-s.lineTime)*m.delivery.speed
   if(bisKontakt<=16&&bisKontakt> -3&&near(assignmentPoint(s,'carriage'))>2.4){
    if(p.x>99.3&&p.z<20.6)return ['R 17 · Der gelben Spur am Behälter folgen',[98.1,1.24,18]]
    return ['R 17 · An der Markierung abfangen',[98.1,1.24,24.7]]
   }
  }
  if(k==='verdichter'){
   if(p.y>4.8&&p.z<=36){
    if(p.x<54&&p.z>33.1)return ['Pumpen · Zur Galerie',[50.5,6.24,32]]
    if(p.x<74)return ['Galerie · Zum Verdichter',[75,6.24,32]]
    return [m.tasks[k].title,target]
   }
   if(p.x>=96&&p.x<=100&&p.z>36&&p.z<55)return ['Zur Galerie hinauf',[98,6.24,35]]
   if(p.x>=54&&p.z>40&&p.y<4.9)return ['Zur Galerie hinauf',[98,1.24,54]]
   if(p.x>=47&&p.z<=40&&p.y<.1&&!(p.x>=54&&p.x<=58&&p.z>=9&&p.z<28))return ['Postbahn · Zur Westtreppe',[56,1.24,10]]
  }
  // Über das Pumpenpodest weiter zur Galerie. An der Schwelle wäre die
  // nächste Treppe sonst genau die, auf der man gerade heraufgekommen ist.
  if(p.y>4.8&&p.x<54&&p.z>=33.1&&p.z<=43)return ['Pumpen · Zur Galerie',[50.5,6.24,32]]
  if(p.x>=96&&p.x<=100&&p.z>=34&&p.z<53&&p.y>.1)return ['Galerie · Zur Endstation hinunter',[98,1.24,54]]
  if(p.x>=54&&p.x<=58&&p.z>=9&&p.z<28)return ['Postbahn · Zur Galerie hinauf',[56,6.24,29]]
  // Zwischen den versetzten Kisten auf der Galerie mittig bleiben.
  if(p.y>4.8&&p.x>47&&p.z<40){
   if(p.x<93)return ['Galerie · Zum Abgang',[p.x<69?70:94,6.24,32]]
   return ['Galerie · Zum Abgang',[98,6.24,p.x>100?32:35]]
  }
  if(p.x>47&&p.x<54&&p.z>42){
   if(target[0]>47&&target[2]>40&&p.y<.2)return ['Querstollen zur Endstation',[54,1.24,76]]
   return ['Pumpen · Durchgang zur Galerie',p.z>62.75?[50.5,1.24,62]:[50.5,6.24,40]]
  }
  if(p.x<47&&p.z>42&&(target[2]<42||target[0]>47))return ['Postbahn · Dem roten Gleis folgen',[20.5,1.24,42]]
  if(p.x<47&&target[0]>47)return ['Durch die Postbahn zur Galerie',[47,1.24,19]]
  if(p.x>47&&p.z<40&&target[2]>40){
   if(p.x<63&&p.z<29)return ['Über die Galerie oder am Gleis entlang',[56,1.24,10]]
   return ['R 17 · Unterführung zur Endstation',[105,1.24,40]]
  }
 }
 const seite=s.op==='vault'&&bankSeitenraum(p)
 if(s.op==='vault'&&s.flags.funkGetrennt&&p.x>112&&p.z>18&&p.z<50){
  // Vor dem Wechsel auf die Gegenseite auch seitlich zum Türblatt
  // ausrichten, damit ein schräger Sprint am Rahmen vorbeiführt.
  const mittig=Math.abs(p.x-114.5)<.59
  if(p.z>23.4&&target[2]<24)
   return ['Personalgang · Zum Zählraum',[114.5,1.24,mittig?22.2:25.2]]
  if(p.z<24.7&&target[2]>24)
   return ['Zählraum · Zum Personalgang',[114.5,1.24,mittig?26:22.8]]
 }
 // Den Wegpunkt hinter die Tür setzen, damit die Raute auch bei einem
 // schrägen Anlauf erst nach dem letzten Türpfosten zum Nordtor springt.
 if(s.op==='vault'&&p.x>103.5&&p.z>14&&p.z<24&&target[0]<104)
  return ['Zählraum · Durch die Seitentür',[103.25,1.24,20.8]]
 if(seite==='suedgang')return target[0]<51?['Personalgang zur Kapselstelle',[29,1.24,86]]:['Zur Beratung',[97,1.24,86]]
 if(seite==='ostgang'&&target[0]<51)return ['Personalgang zur Kapselstelle',[114,1.24,88]]
 if(seite){
  const tuer=[32,44,55,66,77].sort((a,b)=>Math.abs(a-p.z)-Math.abs(b-p.z))[0]
  return seite==='ostgang'?['Durch die Beratung zum Saal',[112,1.24,tuer]]:['Beratung · Zum Saal',[101,1.24,tuer]]
 }
 if(k==='duplicate'&&p.x>51&&p.z>24&&s.lineTime<m.uebergabe.von){
  return ['Express · Am Nordtor abfangen',[80,1.24,32]]
 }
 if(s.op==='vault'&&p.x>51&&p.z>24&&target[0]<51&&target[2]>60)return ['Durch den Personalgang',[97,1.24,87]]
 if(s.op==='vault'&&p.x>51&&p.z>24&&target[0]<51)return ['Zum Nordtor zurück',[80,1.24,23]]
 if(s.op==='vault'&&p.z<24&&target[2]>24&&target[0]<51)return ['Zurück ins Archiv',[24,1.24,25]]
 if(s.op==='vault'&&p.x<51&&p.z<60&&p.z>=24&&target[2]<24)return ['Archiv · Durchs Tresortor',[24,1.24,23]]
 if(s.op==='vault'&&p.x<51&&p.z<60&&target[2]>60&&target[0]<51)return ['Zur Kapselstelle',[25,1.24,61]]
 if(s.op==='vault'&&p.x<51&&p.z>60&&target[2]<60)return ['Durchs Portal zum Transport',[25,1.24,60]]
 if(s.op==='vault'&&p.x<51&&p.z>24&&target[0]>51&&target[2]>27){
  if((s.bankTore?.[0]??0)>.25)return ['Seitengang zu · Durch den Tresor',[24,1.24,24]]
  return ['Rechts zum Kundensaal',[51,1.24,57]]
 }
 if(s.op==='vault'&&p.z<24&&target[0]>51&&target[2]>27)return ['Tresor · Durchs Nordtor',[80,1.24,24]]
 if(Math.abs(p.y-y)>.72){
  const up=y>p.y
  const stairs=m.ramps.filter(r=>Math.abs(r[5]-y)<.1||Math.abs(r[6]-y)<.1)
  let route=null,best=Infinity
  for(const [a,b,c,d,,lo,hi] of stairs){
   if(s.op==='tunnel'&&(up?lo!==0:hi!==0))continue
   const x=(a+b)/2,dir=(hi>lo)===up?1:-1
   const at=[x,(up?Math.min(lo,hi):Math.max(lo,hi))+1.2,dir>0?c-1:d+1]
   const end=[x,y+1.2,dir>0?d+.8:c-.8]
   const on=p.x>a&&p.x<b&&p.z>c-.1&&p.z<d+.1
   if(s.op==='port'&&up&&!on&&(p.x>=65)!==(x>=65))continue
   const score=on?-1:near(at)
   if(score<best){route=on||score<1.7?end:at;best=score}
  }
  if(route&&s.op==='tower')return [(up?'Aufgang · ':'Abgang · ')+m.tasks[k].title,route]
  if(route&&k==='signal')return ['Zum Stellwerk · Signal auf Halt',route]
  if(route)return [(s.op==='port'?'Rampe ':'Treppe ')+(up?'hinauf · ':'hinunter · ')+m.tasks[k].tag,route]
 }
 if(k==='lift')return ['Treppe defekt · Lift nehmen',m.spots[k]]
 return [m.tasks[k].title,target]
}

const hint=(emit,text)=>emit({type:'hint',text})
// Gesprochene Arbeitsanweisungen erst beim Freischalten des jeweiligen
// Ziels. Der Spieler kann die zugehörige Halle schon vorher betreten.
const nachAktion={
 negativ:'tower2',speisung:'depot3',signal:'depot1',plombenNr:'port2',
 kranCode:'port3',weichenplan:'tunnel1',konto:'vault1',schliessfach:'vault2'
}
const anweisung=new Set(Object.values(nachAktion))
const bestaetigung={
 ausweis:'Ausweis der Direktion erhalten',negativ:'Originalband gesichert',regie:'Reserveleitung bereit',
 dienstplan:'Schaltplan der Neun erhalten',speisung:'Stellwerk unter Strom',
 signal:'Ausfahrt gesperrt · Zum Führerstand der Neun',
 zollschein:'Frachtbrief gesichert · Container 17',plombenNr:'Plombe bestätigt',kranCode:'Kran freigegeben',
 laufzettel:'Laufzettel erhalten · Auftrag R 17',weichenplan:'Weiche auf R 17 gestellt',
 carriage:'R 17 · Adressiert an die Rentenbank',verdichter:'Verdichter läuft · Acht Sekunden bis zum Betriebsdruck',
 freigabe:'Rohrpost bereit · Sechs Bar',
 eingang:'Sicherheitscode gelesen',konto:'Kontoeintrag gefunden · Schliessfach 17',
 schliessfach:'Originalbeleg gesichert',duplicate:'Doppelbuch gesichert',
 publish:'Übertragung bestätigt · Raus durch den Personalgang'
}
function funk(s,emit,end=false){
 const f=s.flags,key=end&&s.op==='depot'&&f.weiterfahrt?'depotWeiter':s.op+(end?'Final':s.stage)
 if(anweisung.has(key)||key==='tower4'&&!f.regie||key==='depot4'&&(f.signal||!f.speisung)||
    key==='tunnel2'&&!f.laufzettel||key==='vault4'&&!f.schliessfach)return
 if(key==='tunnel4'){
  if(f.kapselGemeldet||!f.freigabe)return
  f.kapselGemeldet=true
 }
 emit({type:'say',key,interrupt:end})
}
// Normale und schwere Einsätze greifen nur bei knappen Vorräten ein.
// Die Reserve bleibt im Sparauftrag knapp, Sanitätsverbote gelten auch hier.
export function nachschub(s){
 const rule=k=>s.rules?.includes(k)
 if(rule('ueberleben'))return
 const easy=s.difficulty==='easy',hard=s.difficulty==='hard'
 if(!rule('ohne'))s.p.hp=Math.max(easy?78:hard?43:60,s.p.hp)
 s.p.armor=Math.max(easy?20:hard?0:10,s.p.armor)
 if(rule('spar'))return
 for(const g of s.w.slots)if(g&&!['bar','gl','rocket','sechser','gm94','piat'].includes(g.id)){
  const alt=g.reserve
  g.reserve+=Math.max(0,Math.ceil(maxReserve(g.id)*(easy?1:hard?.18:.37))-reserveOf(g))
  nachtrag(s.w,g,g.reserve-alt)
 }
}
// Abschnitte sind Rücksetzpunkte. Jeder wird höchstens einmal versorgt.
// Der nächste Handgriff hängt von den tatsächlich erledigten Aufgaben ab.
export function reached(s,stage,emit){
 if(stage<=s.stage||s.transit||!s.p.ground)return
 s.checkpoint=s.stage=stage
 nachschub(s)
 emit({type:'extraSave'});funk(s,emit)
 hint(emit,'Kontrollpunkt · '+editions[s.op].sections[stage-1])
}
function finish(s,emit){
 s.mode='finale';s.finalAt=s.t;s.elapsed=s.uiTime??s.t;resetTrigger(s.w)
 emit({type:'finale'});funk(s,emit,true)
}

export function perform(s,key,emit){
 const m=editions[s.op],{p,t}=s
 if(m.chronik)return schichtAktion(s,key,emit)
 if(!pending(s).includes(key)||s.transit||s.mode!=='play')return
 if(key==='crane'){
  // Martin braucht die Hände für die Kransteuerung. Während des Falls
  // läuft die Weltuhr weiter, der abgelegte Ladevorgang aber nicht.
  if(p.ground){cancelReload(s.w);ausklinken(s,emit)}
  return
 }
 if(key==='lift'){
  if(p.y!==5||p.z>3.3||s.transit||s.flags.riding)return
  ;(s.actionAt??={})[key]=t
  s.flags.riding=true
  s.transit={kind:'lift',start:t,duration:3.6,from:{x:p.x,y:p.y,z:p.z},to:{x:29,y:10,z:2.25},turn:angle(Math.PI-p.yaw),turned:0}
  resetTrigger(s.w);sound(emit,'task',m.spots[key],key);hint(emit,'20 · Fahrt beim Werksschutz angemeldet')
  return
 }
 if(key==='tram'&&(Math.abs(p.x-54)>1.48||p.y>.25||Math.abs(p.z-tramPose(s,54).z)>10))return
 s.flags[key]=true
 ;(s.actionAt??={})[key]=t
 s.pose={id:'use',start:t,duration:.4};resetTrigger(s.w)
 sound(emit,'task',assignmentPoint(s,key),key)
 if(!naechste(s).length)return finish(s,emit)
 if(nachAktion[key]&&!(key==='schliessfach'&&s.flags.duplicate))emit({type:'say',key:nachAktion[key]})
 if(key==='verdichter')alarmStreife(s,emit,[[84,5,33],[94,5,32],[68,5,31]],e=>e.group===3||e.group===4)
 if(key==='publish')alarmStreife(s,emit,[[92,0,78],[85,0,81],[95,0,74]],e=>e.group===4)
 hint(emit,bestaetigung[key]??'Erledigt · '+m.tasks[key].label)
 emit({type:'extraSave'})
}

// Beim Schliessen hat die Lichtschranke Vorrang. Der Fahrplan wartet
// bis der Durchgang frei ist. Kollisions- und Bildzeit bleiben identisch.
const line=editions.depot.solids.filter(b=>b.track===54)
const traffic=Object.fromEntries(['tunnel','vault'].map(id=>[id,editions[id].solids.filter(b=>b.dynamic==='courier')]))
// Personen im Wagen werden mitgeführt. Im Türspalt sowie an der Zugspitze
// wartet der Antrieb. Eine Wache weicht der Fahrt mit normalen Kollisionsschritten aus.
function roll(s,dt,bodies,end){
 const prev=s.lineTime??0
 if(prev>=end)return
 const tram=s.op==='depot',centre=tram?tramPose(s,54).z:0
 const riders=[]
 s.lineTime=Math.min(end,prev+dt)
 const dz=tram?tramPose(s,54).z-centre:0
 for(const p of [s.p,...s.enemies]){
  if(p.hp<=0||p.y>(tram?3.5:1.08))continue
  if(tram){
   if(Math.abs(p.x-54)>2.3||p.z<centre-12.6||p.z>centre+23.7)continue
   if(Math.abs(p.x-54)<1.31&&p.z>centre-10&&p.z<centre+21.64){riders.push(p);continue}
  }
  const r=p===s.p?.32:.33,h=p.crouch?1.1:1.77
  for(const b of bodies){
   const next=obstacle(s,b)
   if(!overlaps(next,p.x,p.y,p.z,r,h))continue
   s.lineTime=prev
   if(p!==s.p){
    const q=obstacle(s,b)
    if(!q)return
    const lateral=Math.abs(q.x-next.x)<Math.abs(q.z-next.z)
    move(s,p,lateral?(p.x<q.x?-1:1)*dt*1.5:0,lateral?0:(p.z<q.z?-1:1)*dt*1.5,r)
   }
   return
  }
 }
 for(const p of riders)p.z+=dz
 if(tram)mitfuehren(s,'z',dz,p=>p.y<3.5&&Math.abs(p.x-54)<1.31&&p.z>centre-10&&p.z<centre+21.64)
}
const vehicles=editions.depot.solids.filter(b=>b.track===10||b.track===84)
export function shunt(s,dt,emit){
 // Bei den beiden Werkzeugquerungen gilt Langsamfahrt. lineTime bleibt
 // dieselbe Positionsuhr wie in bestehenden Kontrollpunkten.
 const tempo=s.lineTime>10&&s.lineTime<28?langsam:1
 const naht=s.lineTime<endhalt
 if(!s.duel&&!s.flags.signal)roll(s,dt*tempo,line,endhalt)
 if(emit&&naht&&s.lineTime>=endhalt)sound(emit,'bell',[54,2,8])
 const prev=s.shuntTime??s.t-dt
 s.shuntTime=prev+dt;s.shuntHeld=false
 for(const p of [s.p,...s.enemies]){
  if(p.hp<=0||p.y>3.6||p.z<23||p.z>55||Math.min(Math.abs(p.x-10),Math.abs(p.x-84))>2.5)continue
  for(const body of vehicles){
   const next=obstacle(s,body),r=p===s.p?.32:.33,h=p.crouch?1.1:1.77
   if(!overlaps(next,p.x,p.y,p.z,r,h))continue
   s.shuntTime=prev
   if(!overlaps(obstacle(s,body),p.x,p.y,p.z,r,h)){s.shuntHeld=true;return}
   s.shuntTime=prev+dt
  }
 }
}
export function liftTravel(s,u){
 const tr=s.transit,p=s.p
 const f=clamp((u-.1)/.81),ease=f*f*(3-2*f)
 const turn=tr.turn*ease
 p.yaw=angle(p.yaw+turn-tr.turned);tr.turned=turn
 p.pitch*=.988
 const alt=tr.hoehe??tr.from.y
 p.y=tr.hoehe=tr.from.y+(tr.to.y-tr.from.y)*ease
 // Während der Fahrt pausiert die KI. Die Kabine bewegt auch ruhende
 // Körper und Ausrüstung, unabhängig vom künstlichen Drehwinkel.
 const hotel=s.op==='hotel'
 mitfuehren(s,'y',p.y-alt,q=>Math.abs(q.x-(hotel?24:29))<2.95&&
  Math.abs(q.z-(hotel?25.5:2.5))<2.49&&q.y>=alt-.21&&q.y<alt+3.3)
}
export function extraEvents(s,emit){
 if(editions[s.op].chronik)return schichtEvents(s,emit)
 if(!s.flags.briefed){s.flags.briefed=true;funk(s,emit)}
 if(s.op==='port'&&s.flags.crane&&!s.flags.pierStreife){
  s.flags.pierStreife=true
  alarmStreife(s,emit,[[86,0,76],[91,0,81],[82,0,79]],e=>e.group===2||e.group===4)
 }
 if(s.op==='tower')towerEvents(s,emit)
 const {p,op,flags:f}=s,m=editions[op],vorher=s.lineTime??0
 if(op==='depot'){
  const cab=tramPose(s,54)
  // Der Begleitschutz fährt am Heck mit und kann dem Spieler bis in den
  // vorderen Wagen folgen. Alarm oder Sicht haben Vorrang vor der Begleitung.
  const e=s.enemies[23]
  if(e?.hp>0&&(e.state==='patrol'||e.state==='inspect'&&!e.evidence)&&!e.visible&&s.lineTime<endhalt){
   const inside=Math.abs(e.x-54)<1.25&&e.z<cab.z+21.2
   e.state='inspect';e.until=s.t+3;e.heardUntil=s.t+.1
   e.goal={x:inside?54:e.x<51.16&&Math.abs(e.z-cab.z-16.65)>.32?51.3:54,y:0,z:cab.z+(inside?8.77:16.65)}
  }
  if(cab.z<46&&!f.ausfahrt){
   f.ausfahrt=true;sound(emit,'bell',[54,2,cab.z-11]);emit({type:'say',key:'depotWarn'})
  }
  if(cab.z<41)f.weiterfahrt=true
  if(f.weiterfahrt&&cab.z<31&&!f.nachfahrt&&Math.abs(p.x-54)>2.3){
   f.nachfahrt=true;if(f.speisung&&!f.signal)emit({type:'say',key:'depotSpaet'})
   hint(emit,'Hardturm · Erst die Ausfahrt sperren, dann einsteigen')
  }
  // Die Ankunft allein darf weder speichern noch Nachschub vergeben.
  if((f.signal||s.lineTime>=endhalt)&&p.y<.25&&Math.abs(p.x-54)<4.5&&p.z>cab.z-12&&p.z<cab.z+23)reached(s,4,emit)
  else if(p.y===5&&p.x<=94)reached(s,3,emit)
  else if(p.x>94||p.z<72||Math.abs(p.x-54)<1.3&&Math.abs(p.z-cab.z)<10)reached(s,2,emit)
 }else if(op==='port'){
  fahrbetrieb(s,clamp(s.t-(s.lineAt??0),0,.05),emit);s.lineAt=s.t
  if(p.y===5)reached(s,3,emit)
  else if(p.x>29)reached(s,2,emit)
 }else if(m.delivery){
  const dt=clamp(s.t-(s.lineAt??0),0,.05)
  s.lineAt=s.t;fahrbetrieb(s,dt,emit)
  // Ein auf der Kreuzung geleerter Wagen räumt zuerst das Profil
  // der Postbahn. Früher abgefangene Wagen bleiben an Ort und Stelle.
  const raeumt=op==='tunnel'&&f.carriage&&s.lineTime<10&&Math.abs(deliveryPose(m,s).z-35.54)<2.15
  if(!f[m.delivery.key]||raeumt)roll(s,dt*(op==='vault'?bankFahrt(m,s).tempo:1),traffic[op],m.delivery.duration)
  if(op==='vault'&&s.stats.alarms&&!f.saalStreife){
   f.saalStreife=true
   alarmStreife(s,emit,[[85,0,48],[70,0,51],[94,0,62]],e=>e.group===3||e.group===4)
  }
  // Personalgang und Pumpen liegen hinter den früheren Abschlüssen.
  // Der nächste Funkspruch gehört erst an die wirkliche Saal- oder Galerieöffnung.
  const pumpen=p.z>40&&p.x>47&&p.x<54
  const step=op==='vault'?(bankSeitenraum(p)?1:p.x>51&&p.z>24?4:p.z<24?3:p.z<60?2:1):
   pumpen?2:p.x>47?(p.z>40?4:3):p.z<42?2:1
  reached(s,step,emit)
  if(op==='tunnel'&&s.stage===4&&!f.kapselGemeldet)funk(s,emit)
 }
 if(op==='tunnel')postSignal(m,s,vorher,emit)
}

// Die Zeitmarken werden mit der Kabine gespeichert. Die Glocke liegt vor dem
// Speicherereignis, die Warnschüsse hinter der vom Spieler sichtbaren Öffnung.
export const LIFT={opening:.32,clear:.55,grace:.9}
const einsatzbereit=(e,t)=>e?.hp>0&&mobil(e)&&!e.burn&&!e.resigned&&!e.escaped&&!e.ko&&!e.disarmed&&e.stun<=t&&
 !e.wind&&e.reload<=t&&e.ammo!==0&&e.assisting==null&&e.rescuedBy==null&&!e.escapeGoal
function towerEvents(s,emit){
 const {t,p,flags:f,transit:tr}=s
 if(!f.fake&&t>7&&!f.riding){f.fake=true;emit({type:'say',key:'towerFake',pos:{x:29,y:3.71,z:17.9}})}
 if(!f.lift&&p.y===5)reached(s,2,emit)
 if(tr?.kind==='lift'){
  const ride=t-tr.start
  // Hinter der geschlossenen Tür laufen die Schützen auf die beiden Sichtachsen.
  // Die Bewegung bleibt kollisionsgebunden, auch bei geänderten Deckungspositionen.
  const dt=clamp(t-(s.postAt??tr.start),0,.05)
  s.postAt=t
  for(const e of s.enemies)if(e.group===3&&e.home.z<16&&e.kind==='guard'&&einsatzbereit(e,t)){
   const x=29+Math.sign(e.home.x-29)*2.31,old=e.x
   move(s,e,clamp(x-e.x,-dt*1.46,dt*1.46),0,.33)
   const weg=Math.abs(e.x-old)
   e.walk=dt?weg/dt:0
  }
  if(ride>1.26&&!f.post){f.post=true;emit({type:'say',key:'towerPost',interrupt:true,pos:{x:29,y:11.47,z:5.2}})}
  if(ride>3.03&&!f.shieldSet){
   f.shieldSet=true
   const mitte=s.enemies.find(e=>e.group===3&&e.home.z<16&&e.shield)
   if(einsatzbereit(mitte,t))sound(emit,'shield',mitte)
  }
  return
 }
 if(f.riding&&!f.lift){
  f.lift=true;s.openAt=t+LIFT.opening;s.liftExitAt=s.openAt+LIFT.clear
  sound(emit,'bell')
  for(const e of s.enemies)if(e.group===3&&e.home.z<16&&einsatzbereit(e,t)){
   const side=Math.sign(e.home.x-29)
   e.yaw=face(e,p);e.state='inspect';e.goal={x:29+side*1.8,y:10,z:side?12.5:5.7}
   e.stun=s.openAt;e.shot=s.liftExitAt+LIFT.grace+(side+1)*.09
   e.check=s.openAt+.52;e.heardUntil=e.until=t+5;e.think=0
  }
  reached(s,3,emit)
 }
 if(!f.lift)return
 if(!f.glasHinweis&&s.damage['sprung-20']?.level&&Math.abs(p.y-10)<1&&t>s.openAt+1.52){
  f.glasHinweis=true;emit({type:'say',key:'towerWest'})
 }
 for(const [key,delay,side] of [['warnLeft',.07,-1],['warnRight',.21,1]]){
  if(f[key]||t<s.openAt+delay)continue
  f[key]=true
  const e=s.enemies.find(e=>e.group===3&&e.home.z<16&&Math.sign(e.home.x-29)===side)
  if(t>s.openAt+delay+.05||!einsatzbereit(e,t))continue
  const end={x:29+side*1.83,y:12.65+side*.12,z:5.18}
  const src=eyes(e)
  if(!clear(s,src,end)||!smokeFree(s,src,end))continue
  e.shotAt=t
  if(side<0&&s.notlichtAt==null){
   s.notlichtAt=t
   sound(emit,'shortCircuit',end)
  }
  emit({type:'hostile',attacker:e.id,id:side<0?'mp':'pump',pos:eyes(e),end,time:t,warning:true})
  emit({type:'impact',pos:end,mat:'metal',force:5,normal:{x:0,y:0,z:1}})
  sound(emit,'metal',end)
 }
 if(p.y===15)reached(s,4,emit)
}
