import {abstand95} from './werkstatt-95.js'
import {abstand92} from './werkstatt-92.js'
import {zug136} from './arsenal136.js'
import {ladeDauer138} from './arsenal138.js'
import {bestuecken128} from './mechanik128.js'
import {belegung128} from './arsenal128.js'
// Eigenes Exemplar, dieselben Simulationsschritte wie im Spiel. Die Zeitachse
// kann rückwärts laufen, ohne Munition zu buchen oder Töne erneut auszugeben.
import {huelsen100} from './arsenal100-mechanik.js'
import {config,setConfig,waehleTeil} from './ausruestung.js'
import {kits} from './werkstatt-kits.js'
import {ausgabe} from './unterlauf.js'
import {makeGun,commitConfig,createWeapons,current,updateWeapons,supplies,capacity,planConfig,usesMagazine} from './weapons.js'
import {roundsOf,setRounds,addReserve,reserveOf} from './munition.js'

export const hz=120
const start=4
function entladen(w){
 const g=current(w),n=capacity(g)
 setRounds(g,[])
 if(g.akimbo)setRounds(g,[],true)
 if(g.tubes)g.tubes.fill(false)
 if(g.chambers){
  g.chambers.fill('spent')
  g.chamberLoads.fill(null)
 }
 if(huelsen100(g.id)||['double','revolver','gl','flare','sechser','sw500','rsh12','judge','nitro'].includes(g.id))g.spent=n
 if(g.akimbo&&g.id==='sw500'){
  g.leftChambers.fill('spent')
  g.leftChamberLoads.fill(null)
 }
 if(g.akimbo&&(['revolver','rsh12','judge','double','sw500'].includes(g.id)||huelsen100(g.id)))g.leftSpent=n
 supplies(w,true)
}

export const wechselwahl=g=>g.id!=='snake'&&usesMagazine(g.id)&&capacity(g)>1

function vorfuehrladung(g,n){
 const muster=g.id==='metalstorm'&&g.bau53?.rohre
 return muster?Array.from({length:n},(_,j)=>muster[(g.count+j)%4]):Array(n).fill(g.selected??'normal')
}

function ladeprobe(w,art){
 const g=current(w),n=capacity(g)
 entladen(w)
 // Auch Einzelpatronen, Gurte, Röhren und beide Hände brauchen die
 // volle Menge der gewählten Sorte. Nur die Vorführkopie ergänzen.
 const bedarf=n*(g.akimbo?2:1)
 addReserve(g,g.selected,Math.max(0,bedarf-reserveOf(g)))
 if(!wechselwahl(g)&&!(g.id==='garand'&&art==='teil'))return
 if(art==='leer')return
 // Eine halbe Füllung aus der gewählten Sorte. Bei gekoppelten Kästen
 // muss der zweite leer sein, sonst dreht das Spiel nur die Kupplung um.
 const rest=vorfuehrladung(g,Math.floor(n/2))
 if(g.magazine==='coupled'){g.zweitMag=0;delete g.zweitRounds}
 setRounds(g,rest)
 if(g.akimbo)setRounds(g,rest.slice(),true)
}

export function vorfuehrung(exemplar,profil,art,wechsel='leer'){
 const {id}=exemplar
 const w=createWeapons()
 const einbau=art==='install',modul=art==='under',schaft=art==='schaft'
 const rueckbau=einbau&&(wechsel==='gehaeuse'||wechsel==='barrel')
 const serie=rueckbau&&waehleTeil(exemplar,wechsel,wechsel==='gehaeuse'?'none':'standard',profil.variant)
 w.slots[0]=einbau&&!rueckbau?makeGun(id):structuredClone(exemplar)
 // Für das Vorführstück gilt der Übungsbestand. Auch ein im Einsatz
 // teilgeladenes Modul beginnt hier mit der gewählten Patronensorte.
 if(modul){
  const u=current(w).under
  u.active=false;u.rounds=[];u.spent=false;u.pump=null;u.ready=0
  w.underStock=ausgabe(true)
 }
 w.mods={[id]:structuredClone(profil)}
 const wirbel=id==='axe'&&wechsel==='wirbel',vierfach=id==='af2011'&&wechsel==='vierfach'
 if(wirbel||vierfach){
  exemplar=current(w)
  const paar=waehleTeil(exemplar,'akimbo',true)
  if(wirbel)paar.zubehoer='spin'
  setConfig(exemplar,paar)
 }
 // Im Spiel lädt die zweite Hand erst beim Ziehen. Die Vorschau beginnt
 // nach dieser Montage, sonst würde sie den ersten Tastendruck abfangen.
 if(!einbau&&exemplar.akimbo&&!exemplar.leftLoaded){
  supplies(w,true)
  const paar=planConfig(w,config(exemplar,profil.variant))
  if(paar.ok)w.slots[0]=paar.gun
 }
 // Die Sonderproben verändern nur die Kopie im Vorführraum. Die C96
 // braucht das feste Magazin schon vor dem Berechnen der Ladekapazität.
 const probe=current(w)
 const takt=!probe.akimbo?0:wechsel==='folge92'?abstand92(id):wechsel==='folge95'?abstand95(probe):0
 const paar=(wechsel==='wechselpaar'||takt)&&probe.akimbo
 const koppel=wechsel==='koppeln'&&probe.magazine==='coupled'
 if(wirbel||vierfach||paar)probe.handwahl=true
 else if(art==='shot'&&probe.handwahl)probe.handwahl=false
 const hahn=id==='rsh12'&&wechsel==='hahn'
 if(hahn)probe.alt=false
 // Nur wenn alle Plätze der Hauptladung folgen, belegt die Vorführung
 // zwei davon als Beispiel. Eine eigene Reihenfolge hat immer Vorrang.
 const frei=belegung128[id]?.every(k=>probe[k]==='standard')
 if(id==='judge'&&wechsel==='gemischt'&&frei){
  setConfig(probe,{...config(probe),kammer1:'normal',kammer2:'buck',kammer3:'bird',kammer4:'slug',kammer5:'dragon'})
 }
 if(id==='snake'&&wechsel==='zwilling'){
  setConfig(probe,{...config(probe),fireMode:'both',...(frei?{links:'normal',rechts:'tracer'}:{})})
  entladen(w)
  bestuecken128(probe)
 }
 const wahl=wechsel==='feuerwahl'&&id==='g18'
 const salve=wechsel==='raffica'&&id==='b93'
 // Klappgriff und Ladestreifen brauchen im Schwenkbereich freie Sicht.
 if(wahl)setConfig(probe,{...config(probe),akimbo:false,fireMode:'single'})
 if(salve)setConfig(probe,{...config(probe),akimbo:false,fireMode:'burst',support:'fold',laser:'none'})
 // Das Vorführstück braucht den beweglichen Schaft auch dann, wenn
 // im eigenen Entwurf ein anderer oder gar keiner montiert ist.
 const klappen=wechsel==='klappschaft'&&(id==='g36c'||id==='sg553')
 const stuetzen=wechsel==='stuetzen'&&(id==='famas'||id==='stgw57')
 if(klappen||stuetzen){
  const teile=klappen?{schaft:'fold',geklappt:false,support:'none'}:{support:'bipod'}
  setConfig(probe,{...config(probe),...teile,laser:'none'})
  delete probe.under
 }
 if(wechsel==='schaftprobe'&&(probe.geklappt||['none','stumpf'].includes(probe.schaft)))
  setConfig(probe,{...config(probe),schaft:kits[id].kittaktik.teile.schaft,geklappt:false})
 if(wechsel==='ladestreifen'&&id==='sks')
  setConfig(probe,{...config(probe),magazine:'standard',optic:'iron',zoom:0})
 // Modus und Zuführung der Nahaufnahme gehören ausschliesslich zum
 // Vorführstück. Das gespeicherte Profil bleibt auch beim Spulen intakt.
 // Auf den halb gefüllten Bahnen sind Feder und Mitnehmer bereits
 // vor dem ersten Impuls sichtbar. Nur das Vorführstück bekommt Munition.
 const folge76=art==='shot'&&wechsel==='folge76'
 if(folge76)setRounds(probe,vorfuehrladung(probe,Math.floor(capacity(probe)/2)))
 const stativ=id==='steinwaechter'&&art==='stativ'
 const programm=id==='metalstorm'&&wechsel==='takt142'
 if(programm){
  probe.salven142=1
  if(probe.mag<10)setRounds(probe,vorfuehrladung(probe,10))
 }
 if(id==='metalstorm'&&(wechsel==='salve142'||wechsel==='sechs142'))probe.salven142=wechsel==='sechs142'?6:3
 const spulenZeit=art!=='shot'?0:id==='alpenblick'?Math.ceil(1.14*hz):
  id==='gletscher'&&wechsel==='druck142'?Math.ceil(1.16*hz):
  id==='gletscher'&&wechsel==='schaum142'?Math.ceil(.42*hz):
  id==='gotthard'?Math.ceil(ladeDauer138(probe)*hz*(wechsel==='vollladung'?1.04:.57)):0
 const schnellfolge=wechsel==='schnellfolge'&&id==='chronos'
 const abbau=wechsel==='abbau'&&id==='m2'
 const lafette=abbau||wechsel==='lafette'&&id==='m2'
 const bergen=wechsel==='bergen'&&id==='tomahawk'
 const seil=id==='gaemse'&&art==='shot'
 const zusatz=wechsel==='messwahl'&&id==='xm25'||wechsel==='aufklaerung'&&id==='hornisse'||bergen||wechsel==='beilwurf'&&id==='tomahawk'||
  wechsel==='direkt'&&id==='billard'
 const stoss=wechsel==='gurtstoss'&&['mg34','mg42','m1919','dp27','lewis','rpd','pkm','mag58','m60','lmg'].includes(id)
 const impuls=wechsel==='doppelstoss'&&(id==='vector'||id==='an94')||wechsel==='drehkammer'&&id==='g11'
 if(wechsel==='dreifach'&&id==='b93')setConfig(probe,{...config(probe),fireMode:'burst'})
 if((schnellfolge||lafette)&&probe.mag<3)setRounds(probe,Array(3).fill(probe.selected??'normal'))
 if(impuls||stoss||wechsel==='pumpe'&&id==='spas'){
  setConfig(probe,{...config(probe),fireMode:impuls?'burst':stoss?'auto':'pump'})
  if((impuls||stoss)&&probe.mag<3)setRounds(probe,Array(3).fill(probe.selected??'normal'))
 }
 const magazin=wechsel==='bogen'&&id==='stg44'?'curve':wechsel==='paarrolle'&&id==='aa12'?'twin':
  wechsel==='trommel'&&id==='rotation'?'long':null
 if(magazin){
  setConfig(probe,{...config(probe),magazine:magazin})
  delete probe.zweitMag
  delete probe.zweitAktiv
  delete probe.zweitRounds
  if(art==='shot')setRounds(probe,Array(capacity(probe)).fill(probe.selected??'normal'))
 }
 // Ein angeschlossener Gurt füllt während des Feuerstosses nach.
 // Für dessen Länge zählt deshalb der Schusszähler, nicht der Füllstand.
 const nachStoss=probe.count+3
 if(wechsel==='streifen'&&id==='c96')setConfig(probe,{...config(probe),schaft:'wood',magazine:'standard',optic:'iron',zoom:0})
 if(wechsel==='einschieben'&&id==='mp7')setConfig(probe,{...config(probe),akimbo:false,geklappt:false,schaft:'telescopic'})
 if(wechsel==='koffer'&&id==='fmg9'){
  setConfig(probe,{...config(probe),akimbo:false,geklappt:false,schaft:'fold',magazine:'standard',muzzle:'standard'})
  if(probe.mag>capacity(probe))setRounds(probe,roundsOf(probe).slice(0,capacity(probe)))
 }
 w.optic=probe.zoom
 if(koppel){
  // Ein voller zweiter Kasten wird an der Kupplung seitlich umgesetzt.
  // Mit der üblichen Leerprobe würden beide Kästen geleert.
  setRounds(probe,[])
  probe.zweitMag=capacity(probe)
  delete probe.zweitRounds
 }else if(art==='reload')ladeprobe(w,wechsel)
 const zentral=wechsel==='zentral'&&id==='lemat'
 if(zentral){probe.alt=false;probe.schrot=1}
 if(wechsel==='vier'&&id==='cop357'){
  setRounds(probe,Array(2).fill(probe.selected??'normal'))
  probe.spent=0
 }
 if(wechsel==='kanal'&&id==='f2000'){
  probe.kanal=3
  probe.count=Math.max(probe.count,probe.kanal)
 }
 if(wechsel==='roehren'&&id==='neostead'){
  setRounds(probe,Array(capacity(probe)-5).fill(probe.selected??'normal'))
  probe.alt=true
 }
 if(wechsel==='letzte'&&id==='garand')setRounds(probe,[probe.selected??'normal'])
 if(wechsel==='rest'&&id==='flamer')setRounds(probe,Array(3).fill('normal'))
 if(wechsel==='kammer'&&(id==='double'||id==='nitro')){
  setRounds(probe,[probe.selected??'normal'])
  probe.spent=1
 }
 const schnell=art==='reload'&&wechsel==='schnell'&&wechselwahl(current(w))
 const s={t:start,practice:true,w,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100}}
 // Nur die Werkbank stellt eine Kante bereit. Auf- und Abbau laufen
 // wie im Einsatz über die Zeit und den Anschlag der Spielerwaffe.
 if(art==='aim'&&exemplar.bau53?.stativ)s.probenKante={x:0,y:.86,z:-.73,yaw:0}
 if(id==='alpenblick'){s.schaufenster142=true;s.flags={}}
 if(programm)s.flags={}
 if(stativ){
  // Die freie Mittelbahn im Übungshof besteht die gleichen Boden-
  // und Platzprüfungen wie das Aufstellen im Spiel.
  s.training='combat';s.flags={};s.enemies=[]
  s.p.x=18;s.p.z=48
 }
 if(wahl||salve)s.probenStart=start
 const anfang=structuredClone(w)
 const dt=1/hz
 let schritt=0,abzug=Infinity,wieder=Infinity
 // Vor dem Schuss kurz in Ruhe zeigen. Der Motor der Gatling und die
 // Zündflamme laufen über ihre regulären Tasten und Vorlaufzeiten an.
 function tick(emit){
  schritt++
  s.t=start+schritt/hz
  const ausgabeTon=(einbau||schaft)&&emit?e=>emit({...e,montage:true}):emit
  if(rueckbau&&schritt===1){
   // Die Probenkopie wechselt über dieselbe Verriegelung wie im Spiel.
   // Eine kurze Pause trennt das Ablegen und die Rückkehr des Teils.
   // Manche langen Schlitten setzen den passenden Lauf voraus. Für
   // die Gegenprobe dann auch den Serienschlitten einlegen.
   if(!commitConfig(s.w,serie,s.t,ausgabeTon)&&
      !commitConfig(s.w,{...serie,slide:'standard'},s.t,ausgabeTon))
    commitConfig(s.w,config({id},profil.variant),s.t,ausgabeTon)
   s.w.install.probe81=wechsel
   wieder=schritt+Math.ceil(s.w.install.duration*hz)+22
  }else if(einbau&&(schritt===1||schritt===wieder)){
   commitConfig(s.w,config(exemplar),s.t,ausgabeTon,undefined,exemplar.under?.selected,exemplar.bau53)
   if(rueckbau)s.w.install.probe81=wechsel
  }
  if(schaft&&(schritt===13||schritt===108)){
   const ziel={...config(exemplar),geklappt:schritt===13?!exemplar.geklappt:!!exemplar.geklappt}
   commitConfig(s.w,ziel,s.t,ausgabeTon)
  }
  // Die echte Handsteuerung löst beide Schüsse aus. Beim Spulen
  // reproduzieren die festen Simulationsschritte auch kurze Doppeltakte.
  const rechts=schritt===18+Math.max(0,-takt)
  const links=vierfach?rechts:schritt===(takt?18+Math.max(0,takt):77)
  // Die Vorführung bedient die normale Waffe. Der Schiessstand der
  // Werkstatt hat keine KI und erzeugt keine künstlichen Fokusziele.
  const impuls136=schritt===18||schritt===49||schritt===80
  // Drei einzelne Impulse oder eine echte Dreiersalve des G11.
  const impuls76=folge76&&(schritt===21||probe.fireMode!=='burst'&&(schritt===62||schritt===103))
  const impuls142=schritt===18||schritt===107||schritt===206
  const input=einbau||schaft?{}:stativ?{under:schritt===18||schritt===156}:
   folge76?{pressed:impuls76,fire:impuls76}:
   programm?{alt:schritt===76||schritt===177,pressed:impuls142,fire:impuls142}:
   koppel?{koppeln:schritt===1}:modul?{under:schritt===1,reload:schritt===54,
   pressed:schritt===abzug,fire:schritt>=abzug&&schritt<abzug+(exemplar.support==='flamme'?30:1)}:
   wechsel==='bogen111'?{aim:schritt>=98&&schritt<148,alt:schritt===35||schritt===179}:
   art==='aim'?{aim:schritt>=20&&schritt<159,alt:(id==='shield'||id==='corner')&&(schritt===15||schritt===175)}:
   spulenZeit?{pressed:schritt===18,fire:schritt>=18&&schritt<18+spulenZeit}:
   schnellfolge?{pressed:impuls136,fire:impuls136}:
   lafette?{alt:schritt===16||abbau&&schritt===167,pressed:schritt===101,fire:schritt>=101&&current(s.w).count<nachStoss}:
   stoss?{pressed:schritt===18,fire:schritt>=18&&current(s.w).count<nachStoss}:
   wahl||salve?{alt:wahl&&schritt===30,pressed:schritt===66,fire:schritt===66||wahl&&schritt>66&&schritt<96}:
   wirbel||vierfach||paar?{fire:links||rechts,pressed:links||rechts,links,linksDruck:links,rechts,rechtsDruck:rechts}:
   zentral||hahn||zusatz?{alt:schritt===30,pressed:schritt===75,fire:schritt===75}:
   art==='shot'?{pressed:schritt===18,fire:schritt>=18&&
   (id==='compound'?schritt<110:id==='saw'?schritt<124:id==='gatling'?schritt<86:id==='flamer'?schritt<67:schritt===18)}:
   schritt===1||schnell&&schritt===8?{[art]:true}:{}
  const verriegelt=s.w.install?.locked
  updateWeapons(s,input,dt,ausgabeTon)
  // Feldteile und Mischladungen gehören zum Exemplar, nicht zum
  // gespeicherten Profil. Erst beim Einrasten die Probenkopie einsetzen.
  if(einbau&&(!rueckbau||schritt>=wieder)&&exemplar.bau53&&!verriegelt&&s.w.install?.locked){
   s.w.slots[0]=structuredClone(exemplar)
   s.w.optic=exemplar.zoom
  }
  // Die Werkstatt hat keine Zielobjekte oder begehbare Welt. Nur die
  // Kopie erhält hier die Kontakte für den entsprechenden Bildtakt.
  const w=s.w,g=current(w)
  if(seil&&schritt===18){
   w.seil136={start:s.t,art:'leer',slot:w.slot,tempo:zug136(g).tempo,ziel:{x:0,y:1.65,z:-12}}
  }
  if(seil&&schritt===69){
   delete w.seil136
   g.mag=1
   emit?.({type:'mechanic',action:'loesen',time:s.t,id,hand:'L'})
  }
  if(bergen&&schritt===115&&s.beil136){
   delete s.beil136
   g.beil136=true
   w.bergen136=s.t
   emit?.({type:'mechanic',action:'bergen',time:s.t,id,hand:'L'})
  }
  if(art==='inspect'&&w.inspect){
   const u=(s.t-w.inspect.start)/w.inspect.duration
   if(wechsel==='fokusreihe')w.marken136=Array(Math.min(5,Math.floor(u*8))).fill(null)
   if(wechsel==='suchlauf')w.sucher136={fortschritt:Math.min(1,u*1.46)}
   if(wechsel==='nullpunkt')w.null136=Math.round(188*Math.min(6,Math.floor(u*8))/6)
  }else if(art==='inspect'){
   delete w.marken136
   delete w.sucher136
   delete w.null136
  }
 }
 // Dauer aus dem echten Ladeplan, einschliesslich Paar und Schnelllader.
 // Der zweite echte Tastendruck verkürzt nur den verbleibenden Weg.
 do tick();while(schnell&&schritt<8)
 if(rueckbau)while(schritt<wieder)tick()
 if(modul){
  while(schritt<54)tick()
  abzug=schritt+Math.ceil(w.reload.duration*hz)+20
 }
 const kurz=['salve','strahl','kanal','zeitlupe','doppelstoss','drehkammer','sechs142'].includes(wechsel)
 const schusszeit=spulenZeit?spulenZeit/hz+1:lafette?1.85:kurz?.61:stoss?.85:id==='gatling'?1.65:1.5
 const dauer=stativ?2.32:programm?2.46:schaft?1.58:wirbel?1.72:vierfach?.83:art==='aim'?1.9:modul?abzug/hz+1.25:art==='shot'?schusszeit:
  (w[art]?.start-start||dt)+(w[art]?.duration??0)+.16
 function zeige(zeit,emit){
  const ziel=Math.floor(Math.min(dauer,Math.max(0,zeit))*hz+1e-6)
  if(ziel<schritt){
   s.w=structuredClone(anfang)
   // Der Wurf legt das abgelöste Beil neben dem Waffenstand ab.
   if(id==='tomahawk')delete s.beil136
   if(stativ)delete s.turm142
   s.t=start
   schritt=0
  }
  while(schritt<ziel)tick(emit)
  return s
 }
 zeige(0)
 // Die Zeitmarken liegen auf dem ersten Takt mit dem Ereignis. Die
 // leise Vorberechnung berührt weder Audio noch eine laufende Partie.
 function ablauf(){
  zeige(0)
  const anfang=structuredClone(s),marken=[],auswurf=[],magazine=[]
  while(schritt<Math.floor(dauer*hz+1e-6)){
   const events=[]
   const hub=s.w.brace||0
   tick(e=>events.push(e))
   if(art==='aim'){
    const [an,ab]=wechsel==='bogen111'?[98,148]:[20,159]
    if(schritt===an||schritt===ab)marken.push({zeit:schritt/hz,art:schritt===an?'anlegen':'absetzen'})
   }
   if(s.probenKante&&s.w.brace!==hub&&(s.w.brace===1||s.w.brace===0)){
    marken.push({zeit:schritt/hz,art:s.w.brace?'aufgelegt':'eingeklappt'})
   }
   if(!events.length)continue
   const zeit=schritt/hz
   const huelsen=events.filter(e=>e.type==='case')
   if(huelsen.length)auswurf.push({zeit,huelsen,pose:structuredClone(s)})
   const fall=events.find(e=>e.type==='spentMag')
   if(fall){
    magazine.push({zeit,e:fall,pose:structuredClone(s)})
    marken.push({zeit,art:'abwurf',hand:fall.hand,rest:fall.remaining})
    continue
   }
   const e=huelsen[0]||events.find(e=>e.type==='shot')||events.find(e=>e.type==='mechanic')
   if(e){
    const m={zeit,art:e.type==='shot'?'shot':e.action,hand:e.hand,anzahl:huelsen.length}
    if(rueckbau&&(schritt===1||schritt===wieder))m.art=schritt===1?'abnehmen81':'einsetzen81'
    if(stativ)m.art=current(s.w).stand142?'aufstellen':'abbauen'
    if(programm&&e.type==='mechanic')m.art='mode'
    if(wechsel==='bogen111'&&e.action==='mode')m.art=s.w.hoch120?'hoch111':'flach111'
    if(!modul&&e.action==='out'&&wechselwahl(current(s.w))&&s.w.reload?.kind!=='koppeln'){
     m.rest=e.hand==='L'?s.w.reload.initialLeft:s.w.reload.initial
     m.art='halten'
    }
    marken.push(m)
   }
  }
  zeige(0)
  return {anfang,marken,auswurf,magazine}
 }
 return {dauer,zeige,ablauf}
}
