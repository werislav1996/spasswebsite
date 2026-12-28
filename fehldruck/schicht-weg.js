// Abschnittsgrenzen dienen der Sicherung. Zugriff und Abschluss prüfen nur den Handgriff.
import {bahn} from './gueterzug.js'
import {see} from './seefluegel.js'
import {alterGrundriss} from './schicht-bestand.js'
import {editions} from './extras.js'
import {gepaeckZ,druckVerzug} from './schicht-orte.js'
import {angle,move,sound} from './space.js'
import {resetTrigger} from './weapons.js'
import {nachschub} from './assignments.js'
import {spreche} from './funk-schicht.js'
import {alarmStreife,villaReserve} from './dienst-wege.js'
import {kuehlung,zuruf,bahnsteig,glasfront,trennung,boee} from './schicht-lage.js'

const ziel={bahnhof:'gepaeck',hotel:'antenne',server:'bankrot',zug:'brief',sturm:'praege',villa:'ausgabe'}
export function schichtOrt(s,key){
 if(s.op==='bahnhof'&&key==='gepaeck'){
  // Der Anhänger hält an der Gepäckausgabe. Ein verpasster Wagen bleibt dort.
  return [9.65,1.04,gepaeckZ(s)]
 }
}
export function schichtPending(s){
 const {op,flags:f}=s
 if(s.mode==='finale'||s.mode==='report')return []
 if(op==='server'&&f.bankrot)return []
 if(op==='hotel'&&!f.cabinRide&&!f.hotelLift)return ['hotelLift']
 if(op==='villa'&&f.druckLaeuft)return s.t-s.druckStart>=2.25+druckVerzug(s)?['probe']:[]
 if(op==='villa'&&!f.buchwand)return ['buchwand',ziel.villa]
 if(op==='sturm')return ['praege','seefunk']
 return [ziel[op]]
}
export function schichtZiel(s){
 const {op,p,flags:f}=s,m=editions[op]
 if(s.transit?.kind==='lift')return ['Etage 1 · Der roten Leitung folgen',null]
 if(op==='bahnhof'){
  const q=schichtOrt(s,'gepaeck')
  // Im Westen liegt der Wagen auf derselben Ebene. Vom Perron und
  // hinter dem geschlossenen Diensttor zunächst den Übergang zeigen.
  if(p.x>54&&p.y<4.9){
   if(p.x>=62&&p.x<=66&&p.z<=18&&p.z>=4)return ['Nordaufgang · Hinauf zum Perron',[64,6.2,19]]
   return p.z>17?['Unterführung · Durch die Gepäckannahme',[60,1.2,16]]:['Zum Nordaufgang',[64,1.2,4]]
  }
  if(p.y>4.9&&p.x>50)return ['Perron · Richtung Gleis 2',[48,6.2,24]]
  if(p.y<.1&&p.z>=60&&f.emilWeg&&p.x<32)return ['Emils Dienstweg · Hinter den Schaltern',[16,1.2,p.x>19&&p.z>65?67:59]]
  if(p.y<.1&&p.z>65&&p.x<33)return ['Rechts am Schalter zur Rolltreppe',[35,1.2,67]]
  if(p.y<.1&&p.z>=60&&p.x<21)return ['Dienstweg zu · Zur öffentlichen Halle',[23,1.2,62]]
  const x=p.x<25?18.75:36
  if(p.y>4.9&&x===36){
   if(p.z>26.8&&p.x<39.7)return ['Gleis 2 · Rechts an den Fächern vorbei',[40.5,6.2,28.5]]
   if(p.z>24.8&&p.x>39.6)return ['Gleis 2 · An der Stirnseite vorbei',[40.5,6.2,24]]
   if(p.x>37.5)return ['Gleis 2 · Zum Abgang',[36,6.2,24]]
  }
  if(p.y>4.9||p.y>0&&p.z<24)return ['Gleis 2 · Rolltreppe hinunter',[x,1.2,10]]
  if(p.x>=21&&p.z>=47)return ['Über Gleis 1 · Zur Rolltreppe',[36,1.2,46]]
  if(p.z>33&&(p.y>.1||p.x>=21||p.x>=16&&p.x<=20&&p.z<48))return ['Rolltreppe · Hinauf zum Steg',[x,6.2,32]]
  return [q[2]<=6?'Gleis 2 · Emils Koffer abholen':'Roten Gepäckwagen abfangen',q]
 }
 if(op==='hotel'){
  if(f.hotelLift&&p.x>8&&p.x<11&&p.z>15&&p.z<27)return ['Gästetreppe · Hinauf zur Etage 1',[9.5,6.2,28]]
  if(f.hotelLift&&p.y<4.95)return ['Gästetreppe · Zurück zur Etage 1',[9.5,1.2,16]]
  if(!f.hotelLift&&p.z<23)return ['Glaslift · Einstieg auf der Seeseite',[29,1.2,29]]
  if(p.y>=4.95&&p.y<9.95){
   if(p.y>5||p.z>39.8&&Math.abs(p.x-see.west)<.7||p.z>40.3&&Math.abs(p.x-see.ost)<.55)
    return p.x<20?['Westtreppe · Zum Dachgarten',[see.west,11.2,27]]:['Osttreppe · Zum Dachgarten',[see.ost,11.2,30]]
   if(p.z<29.9&&p.x>=21&&p.x<=27)return ['Glaslift · In den Etagenflur',[24,6.2,30.5]]
   if(f.laraWeg&&p.z<32&&p.x<26)return ['Laras Kontakt · Durch die Westtür',[see.tuer,6.2,Math.abs(p.x-see.tuer)>1?30:33]]
   if(f.laraWeg&&p.x<12&&p.z>=32&&p.z<40.7)return ['Westtür · Zum Balkon',[see.tuer,6.2,41.45]]
   if(p.x>17&&p.x<22&&p.z>32&&p.z<40.7)return ['Zimmer 107 · Durch die Glasfront',[see.glas,6.2,41.45]]
   if(p.z>=see.balkon&&p.x<25)return ['Kamerakabel · Westbalkon zum Dach',[see.west,6.2,41.45]]
   if(p.x>40&&p.z<40.7)return ['Ostgalerie · Zum Balkon',[42,6.2,41.45]]
   if(p.z<32)return ['Rote Leitung · Ostgalerie zum Dach',[42,6.2,see.gang]]
   return ['Osttreppe · Über den Balkon',[see.ost,6.2,41.45]]
  }
 }
 if(op==='server'&&f.bankrot){
  if(p.x>64){
   if(p.x>70&&p.x<74&&p.z>44&&p.z<59)return ['Leitstand · Hinauf zur Galerie',[72,6.22,43]]
   if(p.x>65&&p.x<69&&p.z>18&&p.z<34)return ['Pumpen · Hinauf zur Galerie',[67,6.22,17]]
   if(p.y>4.6){
    if(p.z>16)return ['Wartungsgalerie · Zum Verlad',[72,6.22,15]]
    if(p.x>68||p.z>10)return ['Servicegang · Zum Steg',[67,6.22,8]]
    return ['Servicegang · Zum Lastenlift',[59,6.22,7]]
   }
   return p.z>43?['Leitstand · Auf die Galerie',[72,1.22,58]]:['Pumpen · Auf die Galerie',[67,1.22,33]]
  }
  if(s.klappe>.24&&p.z>31.5)return p.x<57.5?['Links am Schott vorbei',[52.5,1.22,29]]:['Rechts am Schott vorbei',[62,1.22,29]]
  if(p.y>4.65)return ['Im gelben Tor · Zum Lastenlift',[57.5,6.23,4.13]]
  if(p.y>.2||p.z<27.8&&p.x>54)return ['Die Rampe hoch · Verlad',[57.5,6.23,10]]
  return ['Notlicht · Zur Laderampe',[57.5,1.2,26.5]]
 }
 if(op==='server'&&f.bandBereit)return ['Laufwerk 04 · Ausgeworfenes Band sichern',m.spots.bankrot]
 if(op==='server'&&p.x<41)return p.z<31?['Kühlring A · Zum roten Band',[41,1.24,11]]:['Kühlring B · Zum roten Band',[41,1.24,55]]
 if(op==='zug'){
  if(p.z>bahn.kupplung-.45)return ['Postwagen · Gelbe Brücken',[bahn.bruecken[+(p.x>bahn.mitte)],1.21,bahn.kupplung-1.5]]
  if(p.z>bahn.ausstieg)return ['Werkstatt · Innenweg oder Dach',[3.5,1.2,bahn.ausstieg]]
  if(p.y>=bahn.dach-.1)return ['Bremsstand · Vom Dach absteigen',[3.5,bahn.dach+1.22,bahn.abstieg]]
  if(p.z>bahn.bremse)return ['Durch die Fracht zum Bremsstand',[2,1.24,bahn.bremse]]
  if(p.z>bahn.leitung)return ['Bremsstand · Rechts in die Zugleitung',[3.6,1.24,bahn.leitung]]
 }
 if(op==='sturm'&&p.x<42)return p.y<.1&&p.z>=30?['Zur Möwe · Über den Steg',[30.5,1.24,30]]:['Die Möwe entern',[43,6.25,12]]
 if(op==='sturm'&&p.y>5.1)return p.y<9.96?['Aussentreppe · Steuerhaus',[p.x<54?44:65,11.2,55]]:['Steuerhaus · Einzug umkehren',m.spots.seefunk]
 if(op==='sturm'&&p.z>40)return ['Aussentreppe zum Steuerhaus',[44,6.21,40]]
 if(op==='villa'&&f.druckLaeuft){
  const zeit=s.t-s.druckStart-druckVerzug(s)
  return [zeit<2.25?'In Deckung · Erster Bogen in '+Math.ceil(2.25-zeit)+' s':'Abzug nehmen oder '+Math.ceil(8.4-zeit)+' s durchhalten',m.spots.probe]
 }
 if(op==='villa'&&p.x>30&&p.z<48)return [m.tasks.ausgabe.title,m.spots.ausgabe]
 if(op==='villa'&&!f.presseWeg&&!f.buchwand&&p.z>35)return ['Musikzimmer · Zur Bücherwand',[16,1.2,35]]
 if(op==='villa'&&f.presseWeg&&p.z>48)return ['Offenes Archiv · Privatdruckerei',[47,1.23,48]]
 const key=schichtPending(s)[0]||ziel[op]
 return [m.tasks[key].title,m.spots[key]]
}
export function schichtAktion(s,key,emit){
 if(!schichtPending(s).includes(key)||s.transit||s.mode!=='play')return
 const {p,t,op}=s,m=editions[op]
 resetTrigger(s.w)
 sound(emit,'task',schichtOrt(s,key)||m.spots[key],key)
 if(key==='hotelLift'){
  s.flags.cabinRide=true
  s.transit={kind:'lift',start:t,duration:3.6,from:{x:p.x,y:p.y,z:p.z},to:{x:see.lift[0],y:see.lift[1],z:see.lift[2]},turn:angle(Math.PI-p.yaw),turned:0}
  return
 }
 s.flags[key]=true;(s.actionAt??={})[key]=t
 if(key==='buchwand'){
  s.pose={id:'use',start:t,duration:.4}
  emit({type:'hint',text:'Bücherwand offen · Dem grünen Band folgen'})
  return
 }
 if(op==='server'){
  s.pose={id:'use',start:t,duration:.49}
  emit({type:'hint',text:'Band gesichert · Dem Notlicht zur Laderampe folgen'})
  zuruf(s,emit,'bandFlucht')
  // Das Band ist gesichert. Dieser zusätzliche Stand vergibt keinen Nachschub.
  emit({type:'extraSave'})
  return
 }
 if(key==='ausgabe'){
  s.flags.druckAlarm=!!(s.stats.alarms||s.alert>=2)
  s.druckStart=t;s.flags.druckLaeuft=s.flags.satz=true
  s.pose={id:'use',start:t,duration:.36}
  emit({type:'hint',text:'Die Auflage läuft · Ersten Bogen rechts am Brett abfangen'})
  emit({type:'extraSave'})
  return
 }
 if(op==='sturm')sound(emit,'lever',[61,6.2,35])
 schichtEnde(s,emit)
}
function schichtEnde(s,emit){
 s.mode='finale';s.finalAt=s.t;s.elapsed=s.uiTime??s.t
 emit({type:'finale'})
 if(s.op==='sturm'&&s.flags.seefunk)zuruf(s,emit,'ruecklauf')
 else spreche(s,4,emit)
}

function abschnitt({op,p:{x,y,z}}){
 switch(op){
  case 'bahnhof':return z<19?4:z<35?3:z<56?2:1
  case 'hotel':return y>9.84&&z<=28?4:y>4.91?(z>=see.balkon||x>=40&&z>=32||x<12&&z>32||y>5.02?3:2):1
  case 'server':return x>42?4:x>31?3:x>22.5?2:1
  case 'zug':return z<bahn.leitung?4:z<bahn.bremse?3:z<bahn.werkstatt?2:1
  case 'sturm':return x>42?(z>27?4:3):z<31?2:1
  case 'villa':return x>30&&z<48?(z>24?4:3):z<35?2:1
 }
}
export function schichtEvents(s,emit){
 const {p,flags:f,op,t}=s
 if(!f.briefed){f.briefed=true;spreche(s,0,emit)}
 if(op==='server'){
  kuehlung(s,emit)
  if(f.bankrot&&p.ground&&p.y>=4.95&&p.x>55.07&&p.x<59.93&&p.z<5.67&&!s.transit){
   schichtEnde(s,emit);return
  }
 }
 if(op==='villa'&&f.druckLaeuft){
  const age=t-s.druckStart-druckVerzug(s)
  // Eine vergangene, abgebrochene Sichtmeldung ruft keinen Trupp herbei.
  if(!f.villaReserve&&(s.stats.alarms||s.alert>=2)){
   villaReserve(s,emit)
   zuruf(s,emit,s.enemies.some(e=>e.dispatch&&e.hp>0)?'villaAlarm':'villaSicher')
  }else if(!f.villaReserve&&age>=2.25)zuruf(s,emit,'villaLeise')
  if(!f.probeBereit&&age>=2.25){
   f.probeBereit=true
   sound(emit,'bell',{x:42.62,y:1.18,z:36.15})
  }
  // Der erste Bogen lässt sich abfangen. Wer in Deckung bleibt, hört
  // nach dem ganzen Satz die Auslieferung anlaufen.
  if(age>=8.4){schichtEnde(s,emit);return}
 }
 if(op==='zug')trennung(s,emit)
 if(op==='sturm'){
  boee(s,emit)
  if(!f.deckAlarm&&s.stats.alarms&&p.x>33){
   f.deckAlarm=true
   alarmStreife(s,emit,[[44,5,25],[49.5,5,35.7],[64,5,36]],e=>e.home.y===5)
  }
 }
 if(s.transit&&op!=='bahnhof')return
 if(op==='hotel')glasfront(s,emit)
 if(op==='hotel'&&f.cabinRide&&!f.hotelLift){
  f.hotelLift=true;(s.actionAt??={}).hotelLift=t;sound(emit,'bell')
 }
 if(op==='bahnhof'){
  bahnsteig(s,emit)
  const dt=Math.min(.05,t-(s.rollerAt??t));s.rollerAt=t
  const prior=s.gepaeckZeit??t-dt
  s.gepaeckZeit=prior+dt
  const z=gepaeckZ(s)
  const behind=q=>q.hp>0&&q.y<.71&&Math.abs(q.x-9.65)<.9&&q.z<z&&z-q.z<1.13
  s.gepaeckHalt=behind(p)||s.enemies.some(behind)
  if(s.gepaeckHalt)s.gepaeckZeit=prior
  if(s.transit||!p.ground)return
  for(const [a,b,c,d,,lo,hi] of editions.bahnhof.ramps)
   if(p.x>a&&p.x<b&&p.z>c&&p.z<d&&Math.abs(p.y-lo-(p.z-c)*(hi-lo)/(d-c))<.35)move(s,p,0,-dt*.82,.32)
 }
 // Nur der höchste je erreichte Abschnitt zählt. Abkürzen holt keine Vorräte nach.
 const stage=abschnitt(s)
 if(!p.ground||stage<=s.stage)return
 s.stage=s.checkpoint=stage
 nachschub(s)
 emit({type:'extraSave'})
 spreche(s,stage-1,emit)
 emit({type:'hint',text:'Kontrollpunkt · '+editions[op].sections[stage-1]})
}

// Alte Schichtstände hatten feste, am Kontrollpunkt abgeschlossene Aufgabengruppen.
// Echte Abzweigungen, bereits geöffnete Türen und der Spielstand bleiben bestehen.
const alt={
 bahnhof:[['gepaeck'],['fach'],['weiche'],['billet']],
 hotel:[['buch','hotelLift'],['suite'],['linse'],['antenne']],
 server:[['strom'],['kaltA','kaltB'],['bankrot'],['fracht']],
 zug:[['post'],['luke'],['bremse'],['brief']],
 sturm:[['stromkai'],['ketteA','ketteB'],['praege'],['seefunk']],
 villa:[['loge'],['fluegel','buchwand'],['tresor'],['satz','ausgabe']]
}
export function schichtFortschritt(s,m){
 const {flags:f,stage,op}=s
 const within=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max
 if(s.cartProgress!=null&&!within(s.cartProgress,1)||s.cartTarget!=null&&![0,1].includes(s.cartTarget)||s.cartHeld!=null&&typeof s.cartHeld!=='boolean'||s.ventReady!=null&&!within(s.ventReady,s.t+14.001)||s.rollerAt!=null&&!within(s.rollerAt,s.t))return false
 if(s.gepaeckZeit!=null&&(op!=='bahnhof'||!within(s.gepaeckZeit,s.t+.001))||s.gepaeckHalt!=null&&(op!=='bahnhof'||typeof s.gepaeckHalt!=='boolean'))return false
 if(s.gleisZeit!=null&&(op!=='bahnhof'||!within(s.gleisZeit,s.t+.001))||
    s.gleisHalt!=null&&(op!=='bahnhof'||typeof s.gleisHalt!=='boolean')||
    s.schutzAt!=null&&(op!=='bahnhof'||!within(s.schutzAt,s.t)))return false
 if(s.stegVersatz!=null&&(op!=='sturm'||!Number.isFinite(s.stegVersatz)||Math.abs(s.stegVersatz)>.881))return false
 if(s.balkonAt!=null&&(op!=='hotel'||!f.ueberBalkon||!within(s.balkonAt,s.t)))return false
 if(s.trennWarnung!=null&&(op!=='zug'||!within(s.trennWarnung,s.t)))return false
 if(f.wagenAb){
  if(op!=='zug'||!within(s.trennungAt,s.t)||!within(s.trennWarnung,s.trennungAt-3.799)||
    !within(s.wagenWeg,46)||Math.abs(s.wagenWeg-Math.min(46,(s.t-s.trennungAt)**2*.82))>.002||s.p.z>bahn.kupplung)return false
 }else if(s.wagenWeg!=null||s.trennungAt!=null)return false
 const old=s.schichtWeg===undefined
 if(s.actionAt!=null&&(!s.actionAt||typeof s.actionAt!=='object'||Array.isArray(s.actionAt)||!Object.entries(s.actionAt).every(([k,t])=>(old?alt[op].flat().includes(k):Object.hasOwn(m.tasks,k))&&within(t,s.t))))return false
 if(old){
  for(const [j,group] of alt[op].entries())for(const k of group)if(!!f[k] !== (j<stage-1))return false
  if(op==='server'&&f.bankrot)f.bandBereit=true
  for(const key of alt[op].flat())if(!['hotelLift','buchwand'].includes(key)){
   delete f[key]
   if(s.actionAt)delete s.actionAt[key]
  }
  if(op==='bahnhof')s.gepaeckZeit=Math.min(s.t,stage===1?0:stage===2?20:stage===3?30:42)
  s.schichtWeg=1
 }
 if(s.schichtWeg!==1||op!=='server'&&op!=='villa'&&f[ziel[op]]||f.seefunk||f.probe)return false
 if(f.druckLaeuft){
  if(op!=='villa'||!f.ausgabe||!f.satz||!within(s.druckStart,s.t)||s.druckStart!==s.actionAt?.ausgabe||
     s.t-s.druckStart>=8.401+druckVerzug(s)||f.probeBereit&&s.t-s.druckStart<2.249+druckVerzug(s))return false
 }else if(f.ausgabe||s.druckStart!=null||f.probeBereit||f.villaReserve||f.druckAlarm)return false
 if(s.leckAt!=null&&(op!=='server'||!within(s.leckAt,s.t))||
    s.dampfAb!=null&&(op!=='server'||!within(s.dampfAb,s.t+9.601)))return false
 if(s.klappe!=null&&(!f.bankrot||!within(s.klappe,1)))return false
 if(f.bankrot&&(op!=='server'||!within(s.actionAt?.bankrot,s.t)))return false
 if(f.notnetz&&(op!=='server'||s.leckAt==null)||f.rueckleitung&&!f.bankrot)return false
 if(op==='hotel'&&(!!f.cabinRide!==!!f.hotelLift||!!f.hotelLift!==(stage>=2)))return false
 if(f.bandBereit&&(op!=='server'||stage!==4))return false
 if(op==='server')f.kaltA=f.kaltB=true
 return alterGrundriss(s)
}
