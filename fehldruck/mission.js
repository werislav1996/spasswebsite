import {schachtFokus85} from './werkhof-schacht85.js'
import {revierFokus84} from './werkhof-bezirke84.js'
import {hqFokus84} from './werkhof-zitadelle84.js'
import {bewegung138} from './technik138.js'
import {bewegung136} from './mechanik136.js'
import {schild53} from './platte53.js'
import {steuern136,erfassen136} from './spezial136.js'
import {lenke} from './spezial120.js'
import {ablageText142,ablegen142,aufnehmen142,nah142,uebungswahl142} from './ablage142.js'
import {zielId} from './eingabeart.js'
import {koerper} from './impact-pose.js'
import {ziel53} from './trefferhof53.js'
import {wachwechsel,nachbesetzen} from './training.js'
import {gefecht,wachbetrieb,trainingsplatz} from './trainingsart.js'
import {sprungEingabe,sonderbewegung,vaultFree,vaultPoint,landung} from './lauf.js'
import {druckEreignisse} from './druck-ereignisse.js'
import {wegHinweis} from './wegweiser.js'
import {FOKUS,worldInput,zeitanteile,focusReady,focusLeft,resetFocus} from './fokus.js'
import {counterTarget,stopCommand} from './dienst-einsatz.js'
import {tickRadio,command} from './nachtfunk.js'
import {schwereBahn,bahnText} from './schwer142.js'
import {trialText} from './bilanz.js'
import {staffWays,useStaff,staffTick} from './personal.js'
import {ways,useWay,updateWays} from './nebenwege.js'
import {trackInk} from './druckspur.js'
import {vorschlag,reihe,uebung,grundmodelle} from './trageplan.js'
import {ausgaben,ausgabeort,specials,additions,displayPoint,label as offer,take,gather,compatible,rounds,patronen,greifbar} from './beute.js'
import {desks,optionsAt,offered,decide,endings,outcome} from './story.js'
import {noiseAt,floorGain} from './soundscape.js'
import {fittings,interact,driveCart} from './revier.js'
import {blattwechsel,papierSchuss} from './zielbild.js'
import {einrichtungZiele,bedieneEinrichtung,updateEinrichtung,prepareGate,advanceGate,moveBolts} from './environment.js'
import {spielorte as editions} from './extras.js'
import {fall} from './kran-szene.js'
import {assignment,assignmentPoint,perform,pending,extraEvents,liftTravel,shunt,reached} from './assignments.js'
import {documents,found} from './spuren.js'
import {spots,floorAt,SALVO,tedPosition,machineProgress,doppelanschlag,botenZeit,gateLift,printedCopy,DEPART_AT} from './layout.js'
import {clamp,dist,len,face,vec,angle,eyes,add,point,clear,stand,move,wall,ground,sound,smokeFree,machineBoxes,overlaps,truck} from './space.js'
import {redaktionBetreten,amFalzwerk} from './werksausbau.js'
import {schutzplan} from './dienstplan.js'
import {gangStart,gangSchritt} from './gang.js'
import {enemies,active,notice,ai,injure,hurt,push,shot,fly,beginFlight,toss,pullToCover} from './combat.js'
import {ausgabe as unterAusgabe} from './unterlauf.js'
import {createWeapons,makeGun,current,select,pickup,supplies,updateWeapons,zielSchritt,resetTrigger,capacity,maxReserve,reserveOf,nachtrag,GUNS,weaponSpec} from './weapons.js'
export const names=['','Der eigene Nachruf','Die Rotation','Der Rand des Bildes','Spätausgabe','Redaktionsschluss','Die echte Ausgabe']
export const labels={
 call:'Diana das Einfahrtsignal geben',entrance:'Rollenannahme öffnen',newspaper:'Echte Ausgabe nehmen',
 med1:'Verbandskasten',med2:'Verbandskasten',med3:'Verbandskasten',bottle:'Flasche greifen',bottle2:'Flasche greifen',chair:'Stuhl vorhalten',ashtray:'Aschenbecher nehmen',
 extinguisher:'Löschwolke auslösen',extinguisher2:'Löschwolke auslösen',ammo1:'Munition',ammo2:'Munition',ammo3:'Munition',roll:'Sicherung lösen',
 hook:'Wartungshaken einhängen',ladder:'Leiter hinauf',power:'Bürostrom abschalten',lock:'Archivschloss drehen',table:'Ausschnitt prüfen',
 plate:'Beweisplatte nehmen',ted:'Ted durch den Schacht schicken',grenades:'Zwei Satzfehler nehmen',conveyor:'Bündel versetzen',
 stop:'Turm 02 anhalten',swap:'Druckplatte wechseln',bundle:'Papierbündel ausklinken',
 press:'Korrektor in die Presse stossen',start:'▲ Druck starten',grip:'Lautlos überwältigen',bolt:'Bolzen bergen'
}
import {karte,swissID,untergrund} from './swiss-karte.js'
import {etappe} from './swiss-auftrag.js'
import {vorbereiten,handgriff,bediene,aufgabe,verlauf} from './swiss-einsatz.js'
import {inDerNaehe,fundorte,fundziel,vorhanden,erreichbar,fundtext,entnehmen,sammeln,vorrat} from './swiss-versorgung.js'
import {verkehr} from './swiss-requisiten.js'
import {tuerGriff,tueren} from './swiss-wege.js'
import {dienstSchritt} from './swiss-dienst.js'
import {auftaktSchritt,unbewaffnet} from './swiss-auftakt.js'
import {optikFaktor} from './swiss-bord.js'
import {amPult,schwenken,drohnenSchritt,drohneZurueck} from './swiss-adlerauge-drohnen.js'
import {fahrpause} from './swiss-mittelland-stand.js'
import * as fahrt from './swiss-fahrt.js'
import {bauFokus83} from './werkhof-ego83.js'
import {kranFokus} from './werkhof-kran83.js'
import {aussenFokus83} from './werkhof-aussen83.js'
import {hofEingabe,hofAuftrag,hofSchritt} from './werkhof.js'
import {station} from './werkhof-handel.js'
export function newGame(practice=false,op=null,plan,carry=[],difficulty){
 const map=editions[op]
 plan??=op==='zug'||op==='sturm'?3:2
 const w=createWeapons(),foes=swissID(op)?[]:enemies(plan<3&&map?.altePosten||map?.patrols),items={}
 for(const [key,id] of Object.entries({dual:'dual',mp:'mp',bow:'bow',revolver:'revolver',rifle:'rifle',shotgun:'pump',carbine:'carbine'}))items[key]=makeGun(id)
 for(const id of additions)items[id]=makeGun(id)
 const s={version:2,kartenstand:1,armory:5,waffenstand:9,t:0,energy:FOKUS.max,focusUsed:false,p:{x:17,y:0,z:75,yaw:.035,pitch:.015,eye:1.65,lean:0,hp:100,armor:30,vy:0,ground:true,speed:0,step:0,crouch:false,hurt:-10},
 w,items,damage:{},marks:[],enemies:foes,stage:1,checkpoint:1,mode:'play',flags:{},stats:{shots:0,hits:0,kills:0,ko:0,heads:0,alarms:0,seconds:[0,0,0,0,0]},
 vanAt:1e6,printAt:1e6,tedAt:1e6,clouds:[],projectiles:[],bolts:[],alert:0,nextBark:0,hit:-4,pose:null,held:null,mask:0,practice:!!practice}
 if(swissID(op))return vorbereiten(s,op,carry)
 if(op){
  if(op==='depot')s.shuntTime=0
  const m=editions[op],[x,y,z,yaw]=m.spawn
  if(m.chronik)s.schichtWeg=4
  else {s.einsatzWeg=1;s.auftragsplan=1;s.lineTime=0}
  s.op=op;s.items={bonus5:makeGun(specials[op][0])};s.flags.shot=true
  if(op==='depot')s.flags.pruefstandBestueckt=true
  Object.assign(s.p,{x,y,z,yaw})
  for(const id of Object.keys(ausgaben[op]||{}))s.items[id]=makeGun(id)
  w.slots=[w.slots[0],...vorschlag(m.guns).map(makeGun)];w.slot=1;w.grenades=2
 }
 // Der Korrektor wartet schon vor dem ersten Kontakt hinter dem Rolltor.
 // Die alte Heimatkoordinate bleibt für die Dienstzuordnung gespeichert.
 if(!op&&!practice)Object.assign(foes.at(-1),{x:54.24,y:5,z:34.26,yaw:Math.PI})
 if(op==='hotel')s.seefluegel=1
 if(op==='zug')s.wagenplan=1
 if(difficulty)s.difficulty=difficulty
 schutzplan(s,plan)
 if(practice){
  w.underStock=unterAusgabe(true);w.rack={}
  s.training='range'
  Object.assign(s.p,{x:18,z:64,yaw:0});s.flags.shot=true;s.flags.call=true;s.vanAt=-4;w.grenades=2
  if(practice==='schwer'){
   w.slots[1]=makeGun('javelin');w.slot=1
   return schwereBahn(s)
  }
  if(practice==='combat')return wachwechsel(s,enemies)
  for(let i=0;i<3;i++)Object.assign(foes[i],{x:[15,23,20][i],z:[54,51,56][i],yaw:Math.PI,kind:'guard'})
 }
 return s
}
export function objective(s){
 if(s.huttwil)return s.huttwil.auftrag??['Operation Morgenrot',null]
 if(s.hof)return ['Verteidige das HQ · Welle '+s.hof.welle,null]
 const f=s.flags,p=s.p
 if(s.duel)return [s.duelName+' · '+Math.max(0,Math.ceil(90-s.t))+' s',null]
 if(s.sw)return aufgabe(s)
 if(s.op)return assignment(s)
 if(s.schwer142)return [s.papier?'Papierprobe':bahnText(s),null]
 if(s.probe53)return ['Trefferlabor · Pause für Wiederholung',null]
 if(trainingsplatz(s))return [s.papier?'Papierprobe':'Freies Gefecht · Übungshof',null]
 if(s.practice)return [s.drill?trialText(s):'Schiessstand · '+grundmodelle.length+' Grundmodelle',null]
 if(!f.call)return ['Rufknopf · Diana einweisen','call']
 if(!f.entry){
  if(s.armory===5&&!s.legacyVan&&s.t-s.vanAt<2.65){
   const v=truck(s)
   return ['Rechts · Diana fährt ein',[v.x,2.72,v.z]]
  }
  return f.remoteEntry?['Durchs offene Rolltor',[23,1,31]]:['Rollenannahme · Hinter der Rampe','entrance']
 }
 // Auch nach einem Sturz vom Steg wieder zum richtigen Aufgang führen.
 if(s.stage===2||!f.plate&&p.x<64){
  if(p.z<5&&p.x<30)return ['Wartungstreppe · Zum Steg',[30.9,6,3]]
  if(p.y<4.9)return p.z<14?['Nordtreppe zum Steg',[25,6,8]]:p.z<24&&p.x>26?['Leiter am Steg','ladder']:['Haken oder Nordtreppe','hook']
  if(p.z<10&&p.x<29)return ['Am Geländer nach rechts',[31,6,8]]
  return p.z<15?['Auf den Maschinensteg',[31,6,18]]:['Über den Steg zur Redaktion',[65,6,18]]
 }
 if(!f.proof){
  if(p.x<81&&p.z>12&&p.z<23)return ['Redaktion · Durch die Glastür',[83,6,18]]
  if(p.z<21&&p.x>=81&&p.x<97)return ['Fotolabor · Durch den roten Eingang',[89,6,23.3]]
  return ['Leuchttisch im Fotolabor','table']
 }
 if(!f.plate)return [s.t-s.proofAt<1.05?'Lara gibt die Platte frei':'Beweisplatte am Ausgabefach','plate']
 if(f.service&&!f.side&&p.x>=64&&p.y>3&&p.z<32){
  if(p.x>=81&&p.z>20)return ['Wartung 09 · Fotoausgang',[89,6,19]]
  if(p.x>=81)return ['Wartung 09 · In die Redaktion',[79.6,6,18]]
  return ['Durch Laras Wartungstür',[76,6,32.4]]
 }
 if(!f.side&&p.x>=91&&p.x<=97&&p.z>40&&p.z<58)return ['Osttreppe · Hinunter zum Versand',[94,1.2,59]]
 if(!f.side&&f.calledTed&&!f.ted&&p.x>=64&&p.y>3)return ['Ted öffnet das Gitter',[66,6,38]]
 if(!f.side&&p.x>=64&&p.y>3)return p.z<32?['In die Plattenkammer',[89,6,34]]:f.ted?['Durch Teds Gitter',[62,6,38]]:['Ted rufen oder Osttreppe','ted']
 if(!f.side&&p.x>=64)return p.z>56&&p.x>90?['Versand · Zwischen den Paletten durch',[88.6,1,54.1]]:['Zum Falzwerk',[62,1,54]]
 if(!f.stopped&&!f.started&&p.y>.3&&p.z>=36&&p.z<=40&&p.x<64)return ['Westtreppe · Vom Steg zum Falzwerk',[36.4,1.2,38]]
 if(!f.stopped&&!f.started)return ['Turm 02 anhalten','stop']
 if(!f.swap)return ['Platte einsetzen','swap']
 if(!f.bossDead){
  const b=s.enemies.at(-1)
  const visible=clear(s,eyes(p),eyes(b))&&smokeFree(s,eyes(p),eyes(b))
  const label=b.shield?(b.shield.every(Boolean)?'Beide Scharniere treffen':'Letztes Scharnier treffen'):
   b.wind?'Stempel · seitlich ausweichen':s.t-b.missedAt<1.2?'Jetzt kontern!':b.hp<=115?'Zur Presse oder feuern':'Flankieren oder ausweichen'
  return [label,visible?[b.x,b.y+1.5,b.z]:null]
 }
 if(!f.started)return ['▲ Presse starten','start']
 const run=s.t-s.printAt
 if(p.z<66&&p.x>34){
  if(p.x>=100&&p.x<104&&p.z>46&&gateLift(s,'staff')>.99)
   return ['Durch Dianas Personalausgang',[102.25,1,67]]
  if(run<DEPART_AT&&p.z<63){
   const q=printedCopy(run,0)
   return [run<2.64?'Erste Ausgabe am Band':q.loaded?'Diana hat die Ladung':'Zur Ladeluke von Diana',[q.x,q.y+.39,q.z]]
  }
  return ['Durch die Nebenspur',[54,1,68]]
 }
 return [s.tedReturnAt!=null?'Ted wartet am Kiosk':'Zum Kiosk zurück','newspaper']
}
export function available(s,key){
 if(s.hof)return false
 const f=s.flags
 if(s.sw&&Object.hasOwn(s.items,key)&&Object.hasOwn(karte(s.op).waffenorte,key))return !unbewaffnet(s)&&!!s.items[key]
 if(s.sw&&key.startsWith(s.op+'/')){
  const ort=fundorte(s).find(q=>q.id===key)
  return !!ort&&vorhanden(s,ort)
 }
 if(s.op)return key in editions[s.op].tasks?pending(s).includes(key):!f[key]
 if(key==='dual'&&s.items.dual?.id==='dual')return s.items.dual.left>0
 if(key in s.items||additions.includes(key))return !!s.items[key]
 switch(key){
 case 'entrance':return !f.entry&&!f.remoteEntry
 case 'newspaper':return f.started
 case 'plate':return s.stage===3&&f.proof&&!f.plate&&!(s.t-s.proofAt<1.05)
 case 'table':return s.stage===3&&!f.plate
 case 'hook':case 'ladder':return f.entry&&s.p.y<2
 case 'ted':return f.plate&&!f.ted&&!f.calledTed
 case 'stop':return f.plate&&f.side&&!f.stopped&&!f.started
 case 'swap':return f.plate&&f.stopped&&!f.swap
 case 'start':return f.swap&&f.bossDead&&!f.started
 case 'bundle':return f.swap&&!f.bossDead&&!f.bundle
 case 'press':return f.swap&&!f.bossDead&&s.enemies.at(-1).hp<=115
 default:return !f[key]
 }
}
export function itemPosition(s,key,location){
 const q=s.placements?.[key]
 return q?{x:q.x,y:q.y+(key==='chair'?.56:.16),z:q.z}:point(location)
}
function putDown(s){
 const {p,heldKey:key}=s
 for(const [turn,d] of [[0,1.15],[.86,.96],[-.86,.96],[0,.5],[0,0]]){
  const q=add(p,vec(p.yaw+turn),d),y=floorAt(q.x,q.z,p.y,s)
  if(d&&(Math.abs(p.y-y)>.38||!stand(s,q.x,y,q.z,.32,1.03)||!clear(s,eyes(p),{...q,y:y+.3},.08)))continue
  const placements=s.placements??={}
  placements[key]={x:q.x,y:y<0?p.y:y,z:q.z,durability:s.durability}
  s.flags[key]=false;s.held=null;break
 }
}
const selection=new WeakMap(),waiting=new WeakMap()
export function focus(s,cycle=false){
 if(s.huttwil)return s.huttwil.aktion??null
 if(s.hof)return s.hof.luft?{key:'ausstieg',text:'Luftansicht verlassen',count:1,index:1}:bauFokus83(s)||hqFokus84(s)||aussenFokus83(s)||kranFokus(s)||schachtFokus85(s)||revierFokus84(s)||station(s)||nah142(s)
 if(s.p.motion||s.transit?.kind==='lift')return null
 const griff=s.sw&&handgriff(s)
 if(unbewaffnet(s)||s.sw?.seat||s.sw?.griff||amPult(s))return griff?{...griff,count:1,index:1}:null
 if(s.practice){
  const eigene=nah142(s)
  if(eigene)return eigene
  if(!gefecht(s)||!s.w.slots.some(g=>g?.id==='bow'))return null
  const eye=eyes(s.p)
  const i=s.bolts.findIndex(b=>len(eye,b)<2.45&&clear(s,eye,b,.09))
  return i<0?null:{key:'bolt',extra:i,pos:s.bolts[i],text:labels.bolt,count:1,index:1}
 }
 const p=s.p,a=eyes(p),dir=vec(p.yaw,p.pitch)
 let best=null,lowest=Infinity
 const choices=[]
 // Türen und Fahrzeuge bleiben die erste Aktion. X bzw. ↻ kann auf
 // Beute und einzelne Packungen direkt daneben weiterschalten.
 if(griff){choices.push(griff);best=griff;lowest=-Infinity}
 const prior=selection.get(s)
 function consider(key,b,text,extra,range=2.54){
  const ground=key==='ablage142'||key==='loot'||key==='compact'||key==='vorrat'
  if((key==='ablage142'||s.sw&&(key==='loot'||s.items[key]))&&!greifbar(s,b))return
  const hoehe=Math.abs((b.boden??b.y)-p.y)
  const d=len(a,b),flat=dist(p,b),near=ground&&flat<=1.55&&hoehe<(key==='loot'?1.32:.62)
  if((ground?flat>range||hoehe>(key==='loot'?1.6:.84):d>range)||Math.abs(b.y-a.y)>2.2)return
  const dot=((b.x-a.x)*dir.x+(b.y-a.y)*dir.y+(b.z-a.z)*dir.z)/(d||1)
  const panel=key==='call'||key==='swap'
  const g=key==='loot'?b.gun:s.items[key]
  const empty=g&&compatible(s.w,g)&&!rounds(s.w,g)
  if(empty&&(s.sw?!patronen(g):!g.mag&&!reserveOf(g)&&!g.left&&!g.zweitMag)||g?.id==='bar'&&s.w.slots.some(q=>q?.id==='bar')){
   // Auch eine bereits getragene Brechstange oder ein leeres Original
   // lässt sich für die Sammlung am festen Fundort untersuchen.
   const ort=s.sw&&karte(s.op).waffenorte[key]
   if(!ort?.nr||ort.waffe!==g.id)return
   text=weaponSpec(s.w,g).name+' · Für das Archiv prüfen'
  }
  const stick=prior?.key===key&&prior.extra===extra&&s.t>=prior.t&&s.t-prior.t<.17
  const score=(ground?flat:d)*.3+(1-dot)*(near?.77:2)+(empty?2.5:0)+(key==='loot'?.31:0)+(key==='vorrat'&&!text.includes('+')?3:0)-(stick?.065:0)
  if(!near&&dot<(d<1.48?-.13:panel?.08:.34))return
  if(!clear(s,a,b,ground?.06:panel?.12:.63)){
   if(!panel&&key!=='bow')return
   const body=wall(s,a,{x:(b.x-a.x)/d,y:(b.y-a.y)/d,z:(b.z-a.z)/d},d).body
   const fixture=key==='call'?'button':key==='swap'?'slot':'cart'
   if(body?.kind!==fixture||Math.abs(body.x-b.x)>.1||Math.abs(body.z-b.z)>1.04)return
  }
  const entry={key,pos:b,text,extra}
  choices.push(entry)
  if(score<=lowest){best=entry;lowest=score}
 }
 const map=editions[s.op]
 if(s.sw)for(const ort of inDerNaehe(s))if(vorhanden(s,ort)&&erreichbar(s,ort))
  consider('vorrat',fundziel(ort),fundtext(s,ort),ort.id,2.46)
 const counter=counterTarget(s)
 if(counter)consider('counter',point(counter.pos),counter.prompt,null,counter.range)
 if(!s.duel)for(const [key,location] of Object.entries(map?.spots||spots))if(available(s,key)){
  if(map?.tasks[key]){
   if(key==='crane'&&!p.ground)continue
   if(key==='tram'&&Math.abs(p.x-54)>1.48)continue
   if(key!=='lift'||p.z<3.3)consider(key,point(assignmentPoint(s,key)),key==='bankrot'&&s.flags.bandBereit?'Band mitnehmen':map.tasks[key].label,null,2.68)
   continue
  }
  const gun=s.items[key]
  consider(key,itemPosition(s,key,location),gun?offer(s.w,gun):key==='press'&&s.rules?.includes('friedlich')?'Korrektor an der Presse überwältigen':key==='lock'&&current(s.w).id==='bar'?'Archiv aufhebeln · laut':key==='table'&&s.flags.proof?'Originalbeleg nochmals ansehen':labels[key],null,key==='hook'?4.6:key==='call'?3.08:2.72)
 }
 if(!s.duel&&!s.op&&s.stage===3)for(const [key,q] of Object.entries(documents))
  consider(key,point(q.pos),q.title+(s.flags[key]?' nochmals lesen':' lesen'),null,2.36)
 if(!s.duel&&!s.op)for(const key of optionsAt)if(offered(s,key))consider(key,point(desks[key].pos),desks[key].prompt,null,2.42)
 if(!s.duel&&!s.sw)for(const [key,q,label] of einrichtungZiele(s))consider(key,point(q),label,null,2.45)
 if(map&&!s.sw)for(const [key,q,label] of fittings(s,map))consider(key,point(q),label,null,2.45)
 if(!s.duel&&map?.secret&&!s.flags.secret)consider('secret',point(map.secret),'Sonderdruck sichern',null,2.35)
 if(map)for(const id of Object.keys(ausgaben[s.op]||{})){
  const g=s.items[id]
  if(g)consider(id,ausgabeort(s,id),offer(s.w,g))
 }
 if(map&&s.items.bonus5)consider('bonus5',displayPoint(s),offer(s.w,s.items.bonus5))
 if(!s.op&&!s.practice&&!s.duel)for(const [key,pos,label,range] of staffWays(s))consider(key,pos,label,null,range)
 if(!s.op&&!s.practice&&!s.duel)for(const [key,pos,label,range] of ways(s))consider(key,pos,label,null,range)
 for(const e of s.enemies){
  if(e.drop&&dist(p,e.drop)<2.5)consider('loot',e.drop,offer(s.w,e.drop.gun),e.id,2.46)
  if(e.sideDrop&&dist(p,e.sideDrop)<2.5)consider('loot',e.sideDrop,offer(s.w,e.sideDrop.gun),-1-e.id,2.46)
 }
 s.abgelegt142?.forEach((q,j)=>{
  if(dist(p,q)<2.46)consider('ablage142',q,ablageText142(s,q),j,2.46)
 })
 if(s.w.slots.some(g=>g?.id==='bow'&&reserveOf(g)<maxReserve('bow')))s.bolts.forEach((b,i)=>consider('bolt',b,labels.bolt,i))
 for(const e of s.enemies)if(active(s,e)&&e.kind!=='boss'&&Math.abs(angle(face(e,p)-e.yaw))>1.87)
  consider('grip',eyes(e),labels.grip,e.id,1.93)
 if(best){
  const held=prior?.until>s.t&&choices.find(q=>q.key===prior.key&&q.extra===prior.extra)
  if(held)best=held
  if(cycle&&choices.length>1)best=choices[(choices.indexOf(best)+1)%choices.length]
  const until=cycle?s.t+3.6:held?prior.until:0
  selection.set(s,{key:best.key,extra:best.extra,t:s.t,until})
  best.count=choices.length;best.index=choices.indexOf(best)+1
 }else selection.delete(s)
 return best
}
function checkpoint(s,k,emit){
 s.stage=Math.min(k,5);s.checkpoint=k
 if(!s.rules?.includes('ueberleben')){
  const easy=s.difficulty==='easy',hard=s.difficulty==='hard'
  if(!s.rules?.includes('ohne'))s.p.hp=Math.max(easy?80:hard?48:65,s.p.hp)
  s.p.armor=Math.max(easy?20:hard?4:10,s.p.armor)
 }
 emit({type:'save'});emit({type:'chapter',id:k})
}
const speak=(emit,key)=>emit({type:'say',key}),hint=(emit,text)=>emit({type:'hint',text})
function action(s,id,duration,item){
 s.pose={id,start:s.t,duration,item};resetTrigger(s.w)
}
function use(s,target,emit){
 const {p,w,flags:f,t}=s
 if(!target){if(s.held){putDown(s);sound(emit,'wood')}return}
 const {key:k,pos,extra}=target
 selection.delete(s)
 if(k==='ablage142'){aufnehmen142(s,extra,emit);return}
 if(s.sw&&k==='vorrat'){
  const ort=inDerNaehe(s).find(f=>f.id===extra)
  if(ort)entnehmen(s,ort,emit)
  return
 }
 if(s.sw&&bediene(s,k,emit))return
 if(k==='counter'){if(stopCommand(s,emit))action(s,'use',.28);return}
 if(!s.op&&!s.duel&&useStaff(s,target,emit)){action(s,'use',.3);return}
 if(!s.op&&useWay(s,target,emit)){
  if(k.startsWith('bogen'))notice(s,pos,15,true)
  action(s,'use',.32);return
 }
 if(s.op&&editions[s.op].tasks[k]){perform(s,k,emit);return}
 if(!s.duel&&bedieneEinrichtung(s,target,emit)){action(s,'use',.3);return}
 if(s.op&&interact(s,target,emit)){action(s,'use',.35);if(k==='steam')notice(s,pos,9,true);return}
 if(offered(s,k)){
  s.mode='table';s.conversation=k;s.reply=0;resetTrigger(w)
  sound(emit,'paper',pos)
  emit({type:'say',key:desks[k].prefix+'Ask',interrupt:true});return
 }
 if(k==='secret'){
  f.secret=true;action(s,'use',.36);sound(emit,'paper',pos);emit({type:'collect'});emit({type:'say',key:s.op+'Note',interrupt:true});return
 }
 if(k==='loot'||s.items[k]){take(s,k,extra,pos,emit);return}
 if(Object.hasOwn(documents,k)){
  if(k==='archiv'&&!f[k])emit({type:'say',key:'tape',pos,interrupt:true})
  f[k]=true;s.reading=k;s.mode='table';resetTrigger(w);sound(emit,'paper');return
 }
 if(k.startsWith('med')){
  if(s.rules?.includes('ohne')){hint(emit,'Ohne Sanität · Verband gesperrt');return}
  if(p.hp>=100&&p.armor>=30){hint(emit,'Gesundheit und Weste voll');return}
  const hard=s.difficulty==='hard',limited=s.rules?.includes('ueberleben')
  p.hp=Math.min(100,p.hp+(limited?28:hard?52:100));p.armor=Math.min(30,p.armor+(limited?6:hard?14:30));f[k]=true;sound(emit,'pickup');return
 }
 if(k.startsWith('ammo')){
  const count=()=>w.slots.reduce((n,g)=>n+(g?patronen(g):0),0),before=count()
  const factor=(s.difficulty==='hard'?.74:1)*(s.rules?.includes('spar')?.33:1)*(s.rules?.includes('ueberleben')?.5:1)
  supplies(w,false,factor)
  const plus=count()-before
  if(!plus){hint(emit,'Reserve voll · Kiste bleibt hier');sound(emit,'lootFull',pos);return}
  s.reachAt=t;sound(emit,'ammoBox',pos);hint(emit,'Reserve +'+plus);f[k]=true;return
 }
 if(k.startsWith('extinguisher')){
  f[k]=true;s.clouds.push({...pos,until:t+6});sound(emit,'hiss',pos);notice(s,pos,10);return
 }
 switch(k){
 case 'call':
  f.call=true;s.vanAt=t;sound(emit,'callSwitch',pos)
  emit({type:'say',key:s.armory===5?'van':'vanLegacy',interrupt:true})
  if(s.armory!==5)sound(emit,'van',[25,1,61])
  hint(emit,'Signal bestätigt · Rechts fährt Diana ein');break
 case 'entrance':
  if(!f.call){hint(emit,'Diana wartet am Signalknopf des Hoftors');return}
  f.entry=true;s.entryAt=t;checkpoint(s,2,emit);sound(emit,'door',pos);break
 case 'grip':{
  const e=s.enemies[extra];action(s,'grip',.61);injure(s,e,999,eyes(e),'grip',emit,{ko:true,owner:'player'})
  pullToCover(s,e)
  return}
 case 'hook':case 'ladder':
  s.transit={from:{x:p.x,y:p.y,z:p.z},to:{x:31,y:5,z:18},start:t,duration:k==='hook'?1.28:1.63,kind:k}
  if(k==='hook'){speak(emit,'hook');sound(emit,'hook',pos)}
  f[k]=true;action(s,k,s.transit.duration);return
 case 'roll':case 'conveyor':case 'bundle':
  f[k]=true;s[k+'At']=t;sound(emit,'unlatch',pos);notice(s,pos,12);action(s,'use',.34);return
 case 'bottle':case 'bottle2':case 'chair':case 'ashtray':
  if(s.held)putDown(s)
  s.held=k.startsWith('bottle')?'bottle':k;s.heldKey=k;f[k]=true;s.durability=s.placements?.[k]?.durability??4
  if(s.placements)delete s.placements[k]
  hint(emit,(k==='chair'?'Feuern zum Stossen':'Feuern zum Werfen')+' · F zum Ablegen');break
 case 'power':f.power=true;for(const e of s.enemies)if(e.group===3&&e.hp>0){e.state='search';e.until=t+1.5;e.wind=0;e.suspicion=0}break
 case 'lock':
  if(current(w).id==='bar'){
   f.lock=true;s.unlockedAt=t;s.reachAt=t
   action(s,'use',.39);sound(emit,'latch',pos);sound(emit,'metal',pos);notice(s,pos,16)
   hint(emit,'Archiv aufgehebelt · Der Riegel ist laut');return
  }
  s.mode='lock';s.dial=0;sound(emit,'click');return
 case 'table':s.mode='table';if(!f.proof){s.tableAt=t;s.tableUiAt=s.uiTime;speak(emit,'table')}sound(emit,'paper');return
 case 'plate':
  f.plate=true;s.plateAt=t
  if(f.archiv){f.service=true;s.serviceAt=t;speak(emit,'caseProof');hint(emit,'Wartung · 09  /  Tür in der Redaktion')}
  else speak(emit,'plate')
  checkpoint(s,4,emit);break
 case 'ted':f.calledTed=true;f.tedSent=true;s.tedAt=t;speak(emit,'ted');sound(emit,'mrr',pos);break
 case 'grenades':w.grenades=2;f.grenades=true;hint(emit,'Satzfehler · G weit, beim Zielen kurz');break
 case 'stop':
  f.stopped=true;s.stopAt=t;speak(emit,'stop');sound(emit,'lever',pos);break
 case 'swap':action(s,'plate',2.65);s.plateStep=0;sound(emit,'latch',pos);return
 case 'press':if(dist(s.enemies.at(-1),pos)>4.6){hint(emit,'Locke ihn an die Presse und stosse ihn mit V.');return}
  injure(s,s.enemies.at(-1),999,pos,'press',emit,{environment:true,owner:'player'});sound(emit,'press',pos);return
 case 'start':f.started=true;f.stopped=false;s.printAt=t;emit({type:'say',key:endings[outcome(s)].run,interrupt:true});sound(emit,'press',pos);break
 case 'newspaper':s.mode='ending';s.endAt=t;s.elapsed=s.uiTime??t;speak(emit,'end');sound(emit,'purr',pos);emit({type:'ending'});return
 case 'bolt':{const g=w.slots.find(q=>q?.id==='bow');if(!g)return;if(reserveOf(g)<maxReserve(g.id)){g.reserve++;nachtrag(w,g,1)}else if(!s.practice)return;s.bolts.splice(extra,1);break}
 }
 action(s,'use',.34);sound(emit,'pickup',pos)
}
// Auslöser, Kontakt und Anschlag sind drei verschiedene Zeitpunkte.
// Kollision und Sicht verwenden dieselben bewegten Quader wie die Maschine.
function machinery(s,emit){
 const {flags:f,p}=s
 for(const k of ['roll','conveyor','bundle']){
  if(!f[k]||f[k+'Done'])continue
  const b=machineBoxes(s)[k],roll=k==='roll',drop=k==='bundle'
  const pos=drop?{x:51,y:5.05,z:38.05}:{x:(b.left+b.right)/2,y:b.low+.4,z:roll?20.5:50}
  if(b){
   for(const e of s.enemies){
    if(!drop&&e[k+'Hit']&&overlaps(b,e.x,e.y,e.z,.32,1.77)){
     // Die Rolle schiebt den Körper bis er seitlich freikommt.
     const side=e.z>pos.z?1:-1
     if(k==='conveyor')e.z=pos.z+side*1.42
     else{e.x=b.right+.34;e.z+=side*.071}
    }
    if(!active(s,e)||e[k+'Hit']||!overlaps(b,e.x,e.y,e.z,e.kind==='boss'?.54:k==='conveyor'?.47:.34,e.kind==='boss'?2.05:1.83))continue
    e[k+'Hit']=true
    injure(s,e,drop?55:145,{x:e.x,y:e.y+1,z:e.z},k,emit,{environment:true,source:pos,owner:'player'})
    if(!drop){
     e.fall=roll?Math.PI/2:-Math.PI/2;e.push=7
     if(!roll)e.z=pos.z+(e.z>pos.z?1:-1)*1.42
    }
   }
   if(overlaps(b,p.x,p.y,p.z,.32,p.crouch?1.1:1.76)){
    if(!f[k+'Hit']){f[k+'Hit']=true;hurt(s,drop?28:14,pos,emit)}
    if(!drop){
     const x=roll?b.right+.325:b.left-.325
     if(stand(s,x,p.y,p.z,.32))p.x=x
     else p.z=p.z>pos.z?b.front+.34:b.back-.34
    }
   }
  }
  if(machineProgress(s,k)===1){
   f[k+'Done']=true;sound(emit,'crash',pos);notice(s,pos,19)
   emit({type:'impact',mat:'paper',pos,force:drop?14:7})
  }
 }
}
function events(s,emit,dt){
 const {p,flags:f,t}=s
 const pose=s.pose
 if(pose?.id==='punch'&&!pose.struck&&pose.force&&t-pose.start>=pose.duration*.34){
  pose.struck=true;push(s,emit,pose.force)
 }
 if(pose?.id==='throw'&&!pose.released&&t-pose.start>=pose.duration*.49){
  pose.released=true;toss(s,pose.item,pose.high,emit)
 }
 if(s.practice||s.duel||s.sw||s.hof)return
 tickRadio(s,emit,notice)
 if(s.op){extraEvents(s,emit);return}
 const wechsel=botenZeit(s)
 if(wechsel>=0&&wechsel<dt)sound(emit,'paper',[72,1.2,81.2])
 staffTick(s,emit,notice,hurt)
 updateWays(s,emit)
 machinery(s,emit)
 druckEreignisse(s,emit,notice,hurt,injure)
 if(offered(s,'dispatch')&&!f.stampHint&&p.z>49&&p.x>38&&p.x<70){
  f.stampHint=true;hint(emit,'Optional · Tour 17 vor dem Druck am Versandwagen stempeln')
 }
 if(f.started&&s.tedReturnAt==null&&dist(p,{x:16,z:74})<14)s.tedReturnAt=t
 const cat=tedPosition(s)
 if(cat.visible&&cat.gait&&!cat.duct&&t>=(s.nextPaw??0)){s.nextPaw=t+.16;sound(emit,'paw',cat)}
 if(!f.intro){f.intro=true;speak(emit,'intro')}
 if(t>=1.82&&!f.shot){f.shot=true;sound(emit,'glass',[17,1.7,73]);emit({type:'hostile',id:'rifle',pos:{x:22,y:6,z:32},end:{x:17,y:1.7,z:73}})}
 if(t>4&&!f.debt&&(f.call?t-s.vanAt>2.55:t>8.2)){f.debt=true;speak(emit,'debt')}
 if(!f.call&&s.armory===5&&!f.waitingVan&&t>3.95&&(p.z<71.6||t>5.3)){
  f.waitingVan=true;emit({type:'say',key:'readyVan',interrupt:true})
 }
 if(f.call&&!f.brake&&t-s.vanAt>(s.armory===5&&!s.legacyVan?5.03:3.5)){
  f.brake=true
  if(s.armory!==5)sound(emit,'brake',[25,1,46])
  if(!f.entry&&!f.listDecided)hint(emit,'Fahrerliste links in der Loge · Rolltor geradeaus')
 }
 if(f.remoteEntry&&!f.entry&&p.z<32){f.entry=true;s.entryAt=t;checkpoint(s,2,emit)}
 if(s.stage===2&&p.x>48&&p.y>4&&!f.warning){f.warning=true;s.blindAt=t;speak(emit,'blind')}
 if(f.warning&&!f.blind&&t-s.blindAt>1.65){
  f.blind=true;s.salvo=0;sound(emit,'shutter',[63.8,6.7,14.2])
  if(!p.crouch)notice(s,p,20)
 }
 while(f.blind&&s.salvo<SALVO.length&&t>=s.blindAt+SALVO[s.salvo].delay){
  const end=SALVO[s.salvo++]
  emit({type:'hostile',id:'mp',time:s.blindAt+end.delay,pos:{x:71,y:6.51,z:14.4},end})
  emit({type:'impact',pos:end,mat:'metal',force:4});sound(emit,'metal',end)
 }
 if(s.stage===2&&redaktionBetreten(p)){s.officeAt=t;checkpoint(s,3,emit);speak(emit,'office');hint(emit,'Fotolabor · Rotes Licht hinter der Redaktion')}
 if(f.plate&&!f.pa&&p.z>32){
  f.pa=true
  if(f.service&&p.x<81){
   f.escorted=true;speak(emit,'teamDiana')
   // Diana leitet die Postwache zum äusseren Tor. Der Lautsprecher bleibt aus.
   for(const e of s.enemies)if(e.group===4&&e.hp&&e.y<1&&e.state==='patrol'){
    e.goal={x:84,y:0,z:61};e.state='inspect';e.think=0;e.until=t+8;e.heardUntil=t+8
   }
  }else{speak(emit,'pa');notice(s,{x:69,y:5,z:36},24,true)}
 }
 if(f.calledTed&&!f.ted){
  const d=t-s.tedAt
  if(d>(s.taps||0)*.28){sound(emit,'paw',cat);s.taps=(s.taps||0)+1}
  if(d>1.89){f.ted=true;s.grateAt=t
   if(!f.tedSent)speak(emit,'tedRoute')
   sound(emit,'crash',[64,6,40]);sound(emit,'latch',[64,6,39])}
 }
 if(f.tedSent&&f.ted&&!f.postTed&&t-s.tedAt>1.89){
  f.postTed=true
  speak(emit,f.list?'tedBoth':'tedCopy');hint(emit,'Ted bringt die rote Kopie · Stempel im Versand')
 }
 if(f.plate&&amFalzwerk(p)&&!f.side){f.side=true;s.sideAt=t;if(!f.ted){s.grateAt=t;if(!f.calledTed){f.calledTed=true;s.tedAt=t}}f.ted=true;sound(emit,'door',[47,1,32])}
 if(s.pose?.id==='plate'){
  const d=t-s.pose.start
  if(dist(p,point(spots.swap))>3||p.y>1){s.pose=null;hint(emit,'Platte am Fach erneut einsetzen');return}
  if(d>[.32,.71,1.4,2,2.4][s.plateStep])sound(emit,['click','latch','metal','rack','latch'][s.plateStep++])
  if(d>=s.pose.duration){s.pose=null;f.swap=true;s.bossAt=t;prepareGate(s,emit)
   const boss=s.enemies.at(-1)
   sound(emit,'door',[54.25,6.4,36]);notice(s,{x:51,y:0,z:35.4},23)
   Object.assign(boss,{deployAt:t,yaw:Math.PI,eye:1.81,state:'combat',goal:{x:51.89,y:5,z:39.53},lastSeen:t,shot:t+.18,stun:t+.43})
   checkpoint(s,5,emit);speak(emit,'boss')}
 }
}

import {schwebt53} from './pendel53.js'
export function locomotion(s,i,dt,emit){
 if(s.hof?.fahrt84)return
 if(schwebt53(s.w?.seil136)&&!s.transit)return
 const {p,t}=s
 if(s.transit){
  const {from,to,start,duration,kind}=s.transit,u=clamp((t-start)/duration),a=u*u*(3-2*u)
  p.sprinting=i.sprint=false
  if(kind==='vault'&&!vaultFree(s,s.transit,u)){
   // Eine neu belegte Landung zuerst auf der bereits zurückgelegten
   // Bahn abfangen. Auf einem Schreibtisch gibt es keinen begehbaren Boden.
   for(let v=u;v>=0;v=Math.max(0,v-.026)){
    const q=vaultPoint(s.transit,v)
    if(stand(s,q.x,from.y,q.z,.32,1.76)){
     p.x=q.x;p.z=q.z;break
    }
    if(!v)break
   }
   s.transit=null;s.pose=null;p.ground=false;p.vy=0;p.crouch=true;landung(s,emit);return
  }
  p.x=from.x+(to.x-from.x)*a+(kind==='hook'?Math.sin(u*Math.PI):0)
  p.z=from.z+(to.z-from.z)*(kind==='ladder'?a**3:a);p.y=from.y+(to.y-from.y)*a+(kind==='hook'?Math.sin(u*Math.PI)*2.2:kind==='vault'?Math.sin(u*Math.PI)*1.5:0)
  if(kind==='vault')Object.assign(p,vaultPoint(s.transit,u))
  if(kind==='lift')liftTravel(s,u)
  p.ground=false;p.speed=0
  if(u===1){s.transit=null;p.ground=true;p.vy=0;if(kind==='vault')landung(s,emit)}
  return
 }
 if(sonderbewegung(s,i,dt,emit))return
 if(i.crouch&&(!p.crouch||stand(s,p.x,p.y,p.z,.32,1.76)))p.crouch=!p.crouch
 p.eye+=((p.crouch?1.01:1.65)-p.eye)*(1-Math.exp(-15*dt))
 const lateral=vec(p.yaw+Math.PI/2),straight=vec(p.yaw)
 const lean=(i.lean||0)*.47,probe={...p,y:p.y+p.eye}
 const reach=sign=>Math.max(0,wall(s,probe,{...lateral,x:sign*lateral.x,z:sign*lateral.z},.56).d-.09)
 p.lean+=(lean-p.lean)*(1-Math.exp(-dt*13))
 if(p.lean)p.lean=Math.sign(p.lean)*Math.min(Math.abs(p.lean),reach(Math.sign(p.lean)))
 const x=i.x||0,z=i.z||0,l=Math.max(1,Math.hypot(x,z)),r=(p.crouch?1.72:i.aim?2.03:i.sprint?5.82:3.45)/l*({gatling:.78,quad:.85}[current(s.w).id]??1)
 if(i.jump&&p.ground&&!s.pose&&stand(s,p.x,p.y,p.z,.32,2.12)){
  const v=wall(s,{...p,y:p.y+.53},straight,1.21)
  if(v.body&&v.body.high-p.y<1.36&&!v.body.gate&&!v.body.sicherung){
   for(let m=1.45;m<=3.82;m+=.15){
    const to=add(p,straight,m)
    if(Math.abs(floorAt(to.x,to.z,p.y,s)-p.y)>.36||!stand(s,to.x,p.y,to.z)||
       !clear(s,{...p,y:p.y+1.49},{...to,y:p.y+1.49}))continue
    // Die Sicherungsstrebe am Versand bleibt auch ohne Glas stehen.
    if(wall(s,{...p,y:p.y+1.29},straight,m).body?.kind==='guardBar')continue
    const vault={kind:'vault',from:{x:p.x,y:p.y,z:p.z},to,start:t,duration:.54}
    let free=true
    for(let n=1;n<=40&&free;n++)free=vaultFree(s,vault,n/40)
    if(!free)continue
    s.transit=vault;action(s,'vault',.54);landung(s,emit);return
   }
  }
  p.vy=4.4;p.ground=false
 }
 const px=p.x,pz=p.z,falling=!p.ground&&p.vy<-3.3
 move(s,p,(straight.x*z+lateral.x*x)*r*dt,(straight.z*z+lateral.z*x)*r*dt,.32,true)
 const y=floorAt(p.x,p.z,p.y,s)
 p.vy-=14*dt
 // Die Absprungprobe kennt nur den Raum über dem Start. Unter einem
 // Podest muss auch der letzte Teil des Aufstiegs frei bleiben.
 if((s.sw||s.hof||s.schwer142?.fuss)&&p.vy>0&&!stand(s,p.x,p.y,p.z,.32,(p.crouch?1.1:1.76)+p.vy*dt))p.vy=0
 p.y+=p.vy*dt
 p.ground=p.y<=y&&p.vy<=0
 if(p.ground){p.y=y;p.vy=0;if(falling)landung(s,emit)}
 const dl=Math.hypot(px-p.x,pz-p.z)
 p.speed+=(dl/dt-p.speed)*(1-Math.exp(-dt*17))
 if(!i.sprint)p.speed=Math.min(p.speed,3.45)
 if(p.ground)p.step+=dl
 if(p.step>(i.sprint?1.94:1.48)){
  p.step=0
  const surface=ground(p,s)
  if(s.schwer142?.fuss){
   sound(emit,'step',p,{surface,quiet:p.crouch,own:true,sprint:!!i.sprint})
   s.schwer142.fuss.noise(p.crouch?1.4:i.sprint?10:4.5)
   return
  }
  const masked=!s.hof&&!s.op&&p.z<32&&p.x<64&&doppelanschlag(s)
  const noise=s.op?noiseAt(s,p):0
  const quiet=p.crouch||masked&&!i.sprint||noise>.67
  sound(emit,'step',p,{surface,quiet,own:true,sprint:!!i.sprint})
  if(!s.hof&&!s.op&&!s.practice)trackInk(s)
  // Die Schallreichweite der KI hat eine eigene, unveränderte Zuordnung.
  const laut=s.sw?untergrund(karte(s.op),p.x,p.z,p.y,true)?.mat:surface
  if(wachbetrieb(s))notice(s,p,(p.crouch?(masked?.6:1.4):masked?(i.sprint?4:1.7):i.sprint?10:4.5)*(laut==='metal'?1.35:1)*floorGain(s,p)*(1-.82*noise),true,'step',-1)
 }
}
// Erst das nächste sichere Spielfenster schreiben. Bei zwei Fortschritten
// gewinnt der jüngere Stand. Die Wartemarke gehört nur zu diesem Spiel.
const offeneFahrpunkte=new WeakMap()
function sichereLuecke(s){
 const q=s.sw,t=s.t,p=s.p
 if(q.n===3&&!fahrpause(s))return false
 if(p.motion||s.transit||t-p.hurt<1.25||s.projectiles.some(g=>g.owner==='guard')||
    s.enemies.some(e=>e.hp>0&&e.wind>t))return false
 const v=q.seat&&q.ride.flotte.find(a=>a.id===q.seat)
 if(v&&(v.state==='ein'||v.state==='aus'||v.pave?.station==='vor'||v.pave?.station==='zurueck'||
    v.flugschutz?.flug.length||v.flugschutz?.ziel.length))return false
 return !q.doors.some((d,j)=>{
  if(d.ziel||d.open<=0)return false
  const b=karte(s.op).doors[j]
  return Math.abs(b.y-p.y)<2.6&&Math.hypot(p.x-b.x,p.z-b.z)<2.3
 })
}
export function step(s,i,dt,emit=()=>{}){
 // Einen Kontrollpunkt erst nach Trefferfolgen und Entfernen gezündeter Würfe übernehmen.
 let write
 // Direkte Starts des Testspielers verwenden die bereits ausgegebene
 // Belegung. Im Browser wird die offene Auswahl vor begin bestätigt.
 if(s.sw?.auswahlOffen&&s.mode==='play'){delete s.sw.auswahlOffen;delete s.sw.mitgebracht;delete s.sw.paarwahl}
 const vorher=s.sw&&s.mode==='play'?{x:s.p.x,y:s.p.y,z:s.p.z,seat:s.sw.seat,schuesse:s.stats.shots}:null
 const defer=e=>{
  if(e.type==='save'||e.type==='extraSave'||e.type==='swissSave')write=e
  else emit(e)
 }
 const werkstatt=s.sw?.n===3&&s.sw.seat==='car2'&&s.sw.ride.flotte.find(v=>v.id==='car2')
 const imEinstieg=werkstatt&&werkstatt.state==='ein'
 const zeit=s.t,bewegt=s.mode==='play'
 if(amPult(s)){
  if(!bewegt)drohneZurueck(s,emit)
  else{
   // Nur die Kamera schwenkt. Auch zwischen zwei Welttakten bleibt Martin am Pult.
   schwenken(s,i)
   i={guide:i.guide,alt:i.alt,use:i.use,pressed:i.pressed,fire:i.fire,aim:i.aim,cancel:i.cancel,
    focusEnabled:i.focusEnabled,touchZiel:i.touchZiel,motion:i.motion}
  }
 }
 if(bewegt&&unbewaffnet(s)){
  // Bewegung, Sprung, Blick und Interaktion bleiben frei. Keine
  // zurückgestellten Feuerbefehle beim letzten Takt vor der Aufnahme.
  i={...i,slot:undefined,wheel:0,aim:false,grenade:false,melee:false,pressed:false,fire:false,
   reload:false,inspect:false,alt:false,slowPress:false,under:false}
 }
 // Auch der unabhängige Werkhof-Takt (Flug, Nachschub und Wellen) läuft in Zeitlupe.
 if(bewegt&&s.hof?.tablet10&&s.hof.phase==='welle'){
  i={inputLocked:true,focusEnabled:false,hofDt:(i.hofDt??dt)*.15}
  dt*=.15
 }
 if(s.hof&&bewegt)i=hofEingabe(s,i,dt,defer)
 tick(s,i,dt,defer)
 if(s.hof&&bewegt)hofSchritt(s,s.t-zeit,defer)
 if(bewegt&&s.t>zeit)gangSchritt(s,s.t-zeit,defer)
 if(vorher&&s.mode==='play'){
  verlauf(s,vorher,i,dt,defer)
  etappe(s)
 }
 if(amPult(s)&&(s.mode!=='play'||s.stage>=6||s.p.hurt>=s.sw.adlerauge.drohnen.aktiv.ab))drohneZurueck(s,defer)
 if(vorher?.seat&&!s.sw.seat&&s.sw.passed[vorher.seat]&&!write&&s.sw.landung!==vorher.seat){
  s.sw.landung=vorher.seat
  write={type:'swissSave',landung:vorher.seat}
 }
 if(s.sw&&s.mode==='dead')s.sw.breach=0
 if(s.mode==='dead'){s.p.motion=null;s.p.sprinting=false;resetTrigger(s.w)}
 if(s.mode!=='paused'&&focusLeft(s)&&!focusReady(s))resetFocus(s)
 if(s.sw&&s.sw.n!==13&&bewegt&&s.mode==='play'){
  if(imEinstieg&&werkstatt.state==='fahrt'&&!s.sw.passed.car2)write??={type:'swissSave',einstieg:'car2'}
  if(write)offeneFahrpunkte.set(s,write)
  write=offeneFahrpunkte.get(s)
  if(write&&!sichereLuecke(s))return
  if(write){
   offeneFahrpunkte.delete(s)
   if(!write.landung&&!write.auftakt)emit({type:'hint',text:'Kontrollpunkt · '+s.sw.rows[s.stage-1].name,duration:2.4})
  }
 }
 if(write&&!s.practice&&s.mode==='play')emit(write)
}
function tick(s,i,dt,emit){
 if(!['play','table','lock','crane','dead','ending','finale'].includes(s.mode))return
 // Ein Blatt darf so lange offen bleiben wie nötig. Nur die Bedienung,
 // Laras Handgriff und die Sprechblasen folgen der zweiten Uhr.
 if(s.mode==='crane')return fall(s,i,dt,emit,reached)
 s.uiTime=Math.max(s.t,s.uiTime??0)+dt
 if(s.mode==='finale'){
  s.t+=dt
  if(s.t-s.finalAt>=6||i.cancel||i.use){s.mode='report';emit({type:'report'})}
  return
 }
 if(['dead','ending'].includes(s.mode)){
  s.t+=dt
  if(s.mode==='ending'&&!s.flags.epilogue&&s.t-s.endAt>=9.71){
   s.flags.epilogue=true;const id=outcome(s)
   emit({type:'say',key:'credit_'+id,interrupt:true});emit({type:'motif',name:id==='foto'?'Lara':id==='original'?'Ted':'Diana'})
  }
  if(s.mode==='ending'&&!s.flags.afterPaper&&s.t-s.endAt>=5.95){s.flags.afterPaper=true;emit({type:'say',key:endings[outcome(s)].last,interrupt:true})}
  return
 }
 if(s.mode==='table'||s.mode==='lock'){
  const {t,w,flags:f}=s
  if(s.conversation){
   if(i.cancel)emit({type:'speechEnd'})
   decide(s,i,emit);if(!s.conversation)resetTrigger(w)
   return
  }
  if(s.reading){
   if(i.cancel||i.use||i.hold){
    s.reading=null;s.mode='play';resetTrigger(w);sound(emit,'paper')
    if(found(s)===3)f.caseClosed=true
   }
   return
  }
  const table=s.mode==='table'
  if(i.cancel||table&&f.proof&&(i.use||i.hold)){s.mode='play';resetTrigger(w);return}
  if(table&&f.proof)return
  const key=table?'mask':'dial'
  s[key]=clamp(s[key]+(i.drag||0)+(i.x||0)*dt*.6+(i.hold?dt*.48:0))
  if(s[key]>=.997){
   if(table){f.proof=true;s.proofAt=t;speak(emit,'proof');sound(emit,'camera');hint(emit,'Optional · Mit Lara die Bildzeile am Rotstift festlegen')}
   else{f.lock=true;s.unlockedAt=t;sound(emit,'latch')}
   s.mode='play';resetTrigger(w)
  }
  return
 }
 // Die Aussenwelt läuft ausschliesslich in ganzen 1/120-s-Schritten.
 i=lenke(s,steuern136(s,i,dt,emit))
 const optik=optikFaktor(s)
 s.p.yaw=angle(s.p.yaw+(i.dx||0)*optik);s.p.pitch=clamp(s.p.pitch+(i.dy||0)*optik,s.sw?.seat==='ac'?-1.49:-1.47,1.47)
 if(!s.practice)s.stats.seconds[s.stage-1]+=dt
 if(s.practice&&!s.probe53&&!s.drill&&!i.inputLocked&&(i.guide||i.newSheet)){
  const offen=!!s.papier
  blattwechsel(s,i.newSheet)
  if(offen!==!!s.papier){emit({type:'paperSwitch'});return}
 }
 if(s.papier)i={...i,grenade:false,melee:false,use:false}
 if(!s.hof&&i.guide&&!i.inputLocked&&!s.practice&&!s.duel)emit({type:'hint',text:s.sw?aufgabe(s)[0]:wegHinweis(s),auftrag:true,duration:4.2})
 const bewegung={...sprungEingabe(s,i)}
 i=worldInput(s,bewegung,dt,emit)
 const takt=zeitanteile(s,dt,i)
 beginFlight(s)
 s.moveTime=Math.max(s.moveTime??0,s.t)+takt.move
 // Erholfristen werden weiterhin relativ zur Weltuhr gespeichert. Verstreichen
 // soll nur der seit dem letzten Schritt zurückgelegte Bewegungsanteil.
 for(const k of ['recover','bumpUntil'])if(s.p[k]>s.t)
  s.p[k]=Math.max(s.t+takt.world,s.p[k]+takt.world-takt.move)
 if(!i){
  if(amPult(s)){fly(s,0,emit,takt.flight);return}
  if(!s.sw||!fahrt.fahren(s,karte(s.op),bewegung,0,takt.flight,emit,takt.move)){if(s.fahrt138)bewegung138(s,bewegung,takt.move,emit);else locomotion(s,bewegung,takt.move,emit)}
  zielSchritt(s,bewegung,takt.aim)
  fly(s,0,emit,takt.flight)
  return
 }
 gangStart(s)
 s.t+=takt.world
 if(unbewaffnet(s))auftaktSchritt(s,emit)
 if(i.order&&!s.sw)command(s,i.order,emit)
 const {p,w,t,flags:f}=s
 if(s.practice){
  if(trainingsplatz(s))nachbesetzen(s,enemies)
  else if(!s.papier)for(const e of s.enemies.slice(0,3))if(e.hp<=0&&t-e.dead>1.45)Object.assign(e,{hp:85,dead:-1,state:'patrol',push:0})
  supplies(w,true);w.grenades=2
 }
 if(s.pose&&s.pose.id!=='plate'&&t>=s.pose.start+s.pose.duration)s.pose=null
 if(s.op==='depot')shunt(s,dt,emit)
 if(s.op&&s.cartTarget!=null)driveCart(s,editions[s.op].cart,dt,emit)
 if(!s.schwer142&&!s.sw&&!s.hof)updateEinrichtung(s,dt,emit)
 if(s.bolts.length)moveBolts(s)
 i={...i}
 // Beim Halten oder in Zeitlupe darf die erste Aktion nicht zum neuen Ziel wandern.
 if(i.touchZiel&&i.touchZiel!==zielId(s,focus(s)))i.use=i.hold=false
 if(s.sw){
  const m=karte(s.op)
  tueren(s,dt,emit);verkehr(s,dt)
  if(s.sw.n===13){
   const fern=amPult(s)
   // Rückkehr oder Kontrollverlust bricht den Flug vor der nächsten Kontaktprüfung ab.
   drohnenSchritt(s,i,dt,emit)
   if(fern){
    fly(s,dt,emit,takt.flight);dienstSchritt(s,m,dt,emit);if(s.mode==='play')ai(s,dt,emit,true)
    return
   }
  }
  if(!w.install&&!i.inputLocked&&i.use&&!s.pose&&fahrt.fahrtZiel(s,m)&&focus(s)?.key==='fahrt'){
   fahrt.einsteigen(s,m,emit);i.use=false
   i.fire=i.pressed=i.grenade=i.melee=i.jump=false
  }
  if(fahrt.fahren(s,m,i,dt,takt.flight,emit,takt.move)){
   fly(s,dt,emit,takt.flight);dienstSchritt(s,m,dt,emit);if(s.mode==='play')ai(s,dt,emit,true);return
  }
  if(!w.install)tuerGriff(s,i,focus,dt,emit,notice)
 }
 i=bewegung136(s,i,takt.move,emit)
 if(s.fahrt138)i=bewegung138(s,i,takt.move,emit)
 else locomotion(s,i,takt.move,emit)
 if(!s.hof&&!s.practice&&!s.sw)advanceGate(s,dt,emit)
 if(!s.papier)events(s,emit,dt)
 if(s.pose?.id==='plate'&&(i.cancel||i.pressed||i.use)){s.pose=null;hint(emit,'Plattenwechsel abgebrochen');return}
 // In der geschlossenen Kabine Zeit zum Nachladen und Wechseln lassen.
 if(s.transit?.kind==='lift')i={reload:i.reload,slot:i.slot,wheel:i.wheel}
 if(w.install)i={...i,use:false,grenade:false,melee:false,pressed:false,fire:false}
 if(i.cycleFocus&&!s.pose)focus(s,true)
 if(i.use&&s.pose&&s.pose.id!=='plate'){
  const target=focus(s)
  if(target)waiting.set(s,{until:t+.19,key:target.key,extra:target.extra})
 }
 if(!s.pose){
  const q=waiting.get(s)
  if(q){
   waiting.delete(s)
   const target=focus(s)
   if(t<=q.until&&q.key===target?.key&&q.extra===target.extra)i={...i,use:true}
  }
  if(i.ablegen&&!i.inputLocked){
   ablegen142(s,emit)
   i={inputLocked:true}
  }else if(i.use&&!p.motion){
   const q=focus(s)
   if(!i.touchZiel||i.touchZiel===zielId(s,q))use(s,q,emit)
  }
  else if(i.slot!==undefined){
   if(s.practice&&typeof i.slot==='number'){
    const id=uebung[i.slot]
    if(id){
     const abgelegt=uebungswahl142(s,id)
     if(w.rack){
      delete w.rack[current(w).id]
      if(abgelegt)w.rack[abgelegt.id]=abgelegt
     }
    }
   }else select(w,i.slot,t)
  }else if(i.wheel){
   const list=reihe.filter(j=>w.slots[j])
   const k=list.indexOf(w.slot);select(w,list[(k+i.wheel+list.length)%list.length],t)
  }
  if(!s.pose&&!i.use&&i.grenade&&w.grenades>0&&!s.held){w.grenades--;action(s,'throw',.49,'grenade');s.pose.high=!i.aim}
  else if(!s.pose&&!i.use&&i.pressed&&s.held&&s.held!=='chair'){action(s,'throw',.46,s.held);s.pose.high=!i.aim;s.held=null}
  else if(!s.pose&&!i.use&&(i.melee||i.pressed&&s.held==='chair')){action(s,'punch',.38);s.pose.force=s.held?1.8:schild53(w)||current(w).id==='shield'&&current(w).alt&&!current(w).abgestellt138?2.25:1}
 }
 if(s.mode!=='play')return
 if(amPult(s)){
  fly(s,dt,emit,takt.flight);dienstSchritt(s,karte(s.op),dt,emit);if(s.mode==='play')ai(s,dt,emit,true)
  return
 }
 if(unbewaffnet(s)){
  dienstSchritt(s,karte(s.op),dt,emit)
  ai(s,dt,emit,true)
  return
 }
 if(!s.hof&&!i.use&&!i.cycleFocus&&i.autoAmmo!==false&&(!s.sw||!i.inputLocked))gather(s,emit)
 if(s.sw)sammeln(s,i,emit)
 const sidearm=w.slots[0],scarce=s.rules?.includes('spar')
 if(!s.hof&&sidearm&&!sidearm.mag&&!sidearm.reserve&&!sidearm.left&&!s.rules?.includes('ueberleben')&&(!scarce||s.emergencyAt!==s.stage)){
  const n=Math.min(capacity(sidearm),scarce?3:12)
  if(scarce)s.emergencyAt=s.stage
  if(s.sw)vorrat(s).notreserve+=n
  sidearm.reserve=n;nachtrag(w,sidearm,n);hint(emit,'Notreserve · '+n+' Patronen')
 }
 const eye=eyes(p),d=wall(s,eye,vec(p.yaw,p.pitch),1.38).d
 let side=0
 if(d<1.38||w.near>.01){
  const l=wall(s,eye,vec(p.yaw-.62,p.pitch),1.16).d
  const r=wall(s,eye,vec(p.yaw+.62,p.pitch),1.16).d
  side=clamp((l-r)*2.6,-1,1)
 }
 w.wallSide=(w.wallSide||0)+(side-(w.wallSide||0))*(1-Math.exp(-dt*15))
 if(i.assist&&i.aim){
  let best=.092,turn,tilt
  for(const e of s.enemies){
   if(!active(s,e)||dist(p,e)>25)continue
   const ziel=e.impact?koerper(e,s.t).chest:{x:e.x,y:e.y+1.32,z:e.z}
   const a=angle(face(p,ziel)-p.yaw),b=Math.atan2(ziel.y-eye.y,dist(p,ziel))-p.pitch
   const rank=Math.hypot(a,b)
   if(rank<best&&clear(s,eye,ziel)&&smokeFree(s,eye,ziel)){best=rank;turn=a;tilt=b}
  }
  if(turn!==undefined){const r=dt*4*i.assist;p.yaw+=turn*r;p.pitch+=tilt*r}
 }
 erfassen136(s,dt,emit)
 updateWeapons(s,{...i,aimDt:takt.aim,blocked:!!s.pose||s.drill&&s.t<s.drill.start||s.t<1.88&&!s.hof&&!s.practice&&!s.op&&!s.duel,near:clamp((1.14-d)*1.6)},dt,e=>{
  if(e.type==='shot'){if(s.papier)papierSchuss(s,e);shot(s,e,emit)}
  else if(e.type==='motor')notice(s,eyes(s.p),8,true)
  else if(e.type==='melee'){action(s,'punch',.43);s.pose.force=2}
  else emit(e)
 })
 if(s.papier)return
 fly(s,takt.world,emit,takt.flight)
 if(s.sw)dienstSchritt(s,karte(s.op),dt,emit)
 if(s.mode==='play'&&s.transit?.kind!=='lift')ai(s,dt,emit,true,s.hof?hofAuftrag:s.probe53?ziel53:null)
}
