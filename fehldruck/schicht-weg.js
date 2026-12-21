// Abschnittsgrenzen dienen der Sicherung. Zugriff und Abschluss prüfen nur den Handgriff.
import {editions} from './extras.js'
import {gepaeckZ} from './schicht-orte.js'
import {angle,move,sound} from './space.js'
import {resetTrigger} from './weapons.js'
import {nachschub} from './assignments.js'
import {spreche} from './funk-schicht.js'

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
 if(op==='hotel'&&!f.cabinRide&&!f.hotelLift&&s.p.y<4)return ['hotelLift']
 if(op==='villa'&&!f.buchwand)return ['buchwand',ziel.villa]
 if(op==='sturm')return ['praege','seefunk']
 return [ziel[op]]
}
export function schichtZiel(s){
 const {op,p,flags:f}=s,m=editions[op]
 if(s.transit?.kind==='lift')return ['Etage 1 · Der roten Leitung folgen',null]
 if(op==='bahnhof'){
  const q=schichtOrt(s,'gepaeck')
  return [q[2]<=6?'Gleis 2 · Emils Koffer abholen':'Roten Gepäckwagen abfangen',q]
 }
 if(op==='hotel'&&p.y>=4&&p.y<9.4){
  if(p.y>5.02)return p.x<20?['Westtreppe · Zum Dachgarten',[5,11.2,36]]:['Osttreppe · Zum Dachgarten',[41.5,11.2,10]]
  if(p.x<17&&p.z>31&&(p.z>40||f.laraWeg))return ['Kamerakabel · Westbalkon zum Dach',[5,6.2,51]]
  return ['Rote Leitung · Osttreppe zum Dach',[41.5,6.2,25]]
 }
 if(op==='server'&&f.bandBereit)return ['Laufwerk 04 · Ausgeworfenes Band sichern',m.spots.bankrot]
 if(op==='server'&&p.x<41)return p.z<31?['Kühlring A · Zum roten Band',[41,1.24,11]]:['Kühlring B · Zum roten Band',[41,1.24,55]]
 if(op==='zug'&&p.z>55.5)return ['Zur Zugleitung · Dach oder Innenraum',[6,1.25,55.4]]
 if(op==='sturm'&&p.x<42)return p.y<.1&&p.z>=30?['Zur Möwe · Über den Steg',[30.5,1.24,30]]:['Die Möwe entern',[43,6.25,12]]
 if(op==='sturm'&&p.z>49)return ['Steuerhaus · Einzug umkehren',m.spots.seefunk]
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
  s.transit={kind:'lift',start:t,duration:3.6,from:{x:p.x,y:p.y,z:p.z},to:{x:24,y:5,z:2.6},turn:angle(Math.PI-p.yaw),turned:0}
  return
 }
 s.flags[key]=true;(s.actionAt??={})[key]=t
 if(key==='buchwand'){
  s.pose={id:'use',start:t,duration:.4}
  emit({type:'hint',text:'Bücherwand offen · Dem grünen Band folgen'})
  return
 }
 if(op==='villa')s.flags.satz=true
 if(op==='sturm')sound(emit,'lever',[61,6.2,35])
 s.mode='finale';s.finalAt=t;s.elapsed=s.uiTime??t
 emit({type:'finale'});spreche(s,4,emit)
}

function abschnitt({op,p:{x,y,z}}){
 switch(op){
  case 'bahnhof':return z<19?4:z<35?3:z<56?2:1
  case 'hotel':return y>9.8?4:y>4.7?(z>20?3:2):1
  case 'server':return x>42?4:x>31?3:x>22.5?2:1
  case 'zug':return z<12?4:z<27?3:z<60?2:1
  case 'sturm':return x>42?(z>27?4:3):z<31?2:1
  case 'villa':return x>30&&z<48?(z>24?4:3):z<35?2:1
 }
}
export function schichtEvents(s,emit){
 const {p,flags:f,op,t}=s
 if(!f.briefed){f.briefed=true;spreche(s,0,emit)}
 if(s.transit&&op!=='bahnhof')return
 if(op==='hotel'&&f.cabinRide&&!f.hotelLift){
  f.hotelLift=true;(s.actionAt??={}).hotelLift=t;sound(emit,'bell')
 }
 if(op==='bahnhof'){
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
 if(s.schichtWeg!==1||f[ziel[op]]||f.seefunk||f.ausgabe)return false
 if(op==='hotel'&&(!!f.cabinRide!==!!f.hotelLift||!!f.hotelLift!==(stage>=2)))return false
 if(f.bandBereit&&(op!=='server'||stage!==4))return false
 if(op==='server')f.kaltA=f.kaltB=true
 return true
}
