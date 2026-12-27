// Laufende Quellen im Raum. Abstand und Abschirmung übernimmt der bestehende
// Raumkanal. Keine Timer, keine eigenen AudioContexts, keine KI-Auslöser.
import {angreifer} from './swiss-bodentrupp.js'
import {sendestart,antwort} from './swiss-auftakt.js'
import {dachraum} from './swiss-bau.js'
import {karte,untergrund} from './swiss-karte.js'
import {bewegteBauten} from './swiss-requisiten.js'
import {fahrklang,vorOrt} from './swiss-fuhrpark.js'
import {kranOrt} from './swiss-werft-06.js'
import {dachfelder,ueberdacht,wetterlage} from './swiss-wetter.js'
import {anzeige} from './swiss-betrieb.js'

const daecher=new WeakMap()
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
export function swissRoom(s){
 const p=s.p,r=untergrund(karte(s.op),p.x,p.z,p.y,true)
 if(s.sw.seat)return s.sw.ride.flotte.find(v=>v.id===s.sw.seat)?.antrieb?.hall?'tube':'cabin'
 const dach=dachraum(karte(s.op),p)
 if(dach)return dach.klang||'stairs'
 if(r?.klang)return r.klang
 if(!r?.inside)return /Kai|Ufer|See|Reuss|Steg|Hafen/.test(r?.name)?'dock':'street'
 if(/treppe|flur|stiege|Lauf/i.test(r.name))return 'stairs'
 if(/Tunnel|Röhre|Stollen|Schleuse/.test(r.name))return 'tube'
 if(/Garage|Maschin|Presse|Drucksaal|Montage|Hangar|Werft/.test(r.name))return 'rotary'
 if(/Halle|Arkaden|Lauben|Hotelbar|Bühne|Markt/.test(r.name))return 'atrium'
 return 'office'
}
// Der TV und Martins Antwort teilen sich die Uhr des Audiogeräts. Beim
// Laden nur den noch ausstehenden Teil spielen. Die Simulation wartet nie.
export function auftaktTon(s,history,at,sound,now){
 if(!s.sw?.auftakt||s.sw.auftakt.nei)return
 const t=s.uiTime??s.t
 if(!s.sw.auftakt.tv&&!history.has('tvEnde')){
  const tv=karte(s.op).props.find(q=>q.type==='fernseher')
  const eintrag=at('swissNachricht',tv,.76,6.58,1,8,Math.max(0,sendestart-t),Math.max(0,t-sendestart))
  if(eintrag){
   eintrag.pulse=false
   history.set('tvEnde',eintrag.start+eintrag.duration)
  }
 }
 if(history.has('swissNei')||!history.has('tvEnde')&&!s.sw.auftakt.tv)return
 const start=history.get('tvEnde')??now+antwort-t
 if(sound('swissNei','dialog',.89,9,Math.max(start,now),1,0,18000,1,Math.max(0,now-start)))history.set('swissNei',true)
}
export function swissSound(s,history,at,bed,loop,aufgenommen){
 const m=karte(s.op),n=m.n,{p,t,sw}=s,raum=swissRoom(s),drinnen=raum!=='street'&&raum!=='dock'
 const objekt=name=>m.props.find(b=>b.type===name)
 const ort=name=>m.nodes[name]??objekt(name)
 function quelle(name,key,pegel,range,rate=1){
  const q=ort(name),d=q&&dist(p,q)
  bed(key,d<range*2.5?q:null,d<range*2.5?pegel:0,range,rate,.145,'swiss/'+name+key)
 }
 function einmal(name,key,range,volume=.83,delay=0){
  const q=ort(name)
  if(!aufgenommen||!q||history.has(key)||dist(p,q)>range)return
  if(at(key,q,volume,range*.94,1,6,delay))history.set(key,true)
 }
 function schlag(name,key,periode,laenge,pegel,rate=1){
  const i=Math.floor(t/periode),q=ort(name)
  if(!q||dist(p,q)>laenge||i===history.get(name+key)||t%periode>.17)return
  history.set(name+key,i);at(key,q,pegel,laenge*.66,rate)
 }
 fahrklang(s,loop)
 if(n===13&&sw.adlerauge?.zug){
  const q=sw.adlerauge.zug,mitte={x:q.x-11,y:9.4,z:-76}
  const wechsel=(key,wert,name,stelle,pegel,range,rate=1)=>{
   const alt=history.get(key)
   if(alt!==undefined&&alt!==wert)at(name,stelle,pegel,range,rate)
   history.set(key,wert)
  }
  // Die Schallquelle fährt zwischen beiden Wagen mit. Beim Wiedereinstieg
  // beginnt nur der Raumton, kein zweiter Pfiff und kein wiederholter Alarm.
  wechsel('Werkspfiff',q.pfiff,'shipHorn',mitte,.72,122,1.53)
  wechsel('Werkstür',q.tuer===0,'latch',mitte,.7,111,.81)
  wechsel('Werksbremse',q.v>.08,'airValve',mitte,.62,105,.91)
  wechsel('Werksportal',q.tor>0,'gateOpen',ort('Torantrieb'),.55,121,.78)
  if(q.alarm)schlag(q.alarm.ort,'reversePulse',2.18,146,.56,1.27)
  bed('railRun',mitte,q.gesichert?0:.32*q.v,116,.57+.93*q.v,.072,'swiss/Werksbahn')
  quelle('Werksbach','quayWater',drinnen?.067:.33,68,1.33)
  quelle('Pumpenraum','waterJet',.43,12,.71)
  quelle('Pumpenraum','rotor',.14,10,.66)
  quelle('Kabelkammer','vaultVent',.28,13,1.23)
  if(sw.phase>=3&&sw.phase<=5)schlag('Leitstand','tick',1.83,7,.13,1.09)
  quelle('Leitstand','vaultVent',.16,8,1.46)
  quelle('Eingang Fahrzeughalle','diesel',.48,20,.85)
  if(t<12)bed('diesel',{x:-46,y:11,z:106-t*4.55},.43,21,.93,.15,'swiss/Anlieferung')
  else bed('diesel',null,0,21,.93,.15,'swiss/Anlieferung')
  wechsel('SonnrainTor',t>5.65,'gateClose',{x:-46,y:11,z:96},.71,31,.97)
  for(const v of sw.konvoi)if(v.kind==='heli'){
   const id='swiss/Anflug/'+v.id
   bed('rotor',v,vorOrt(v)?.27*v.rotor:0,94,1.19,.12,id)
  }
 }
 const flug=sw.seat==='heli'?sw.ride.flotte.find(v=>v.id==='heli'):null
 const a=flug?.pave
 const innen=a?.station==='bug'?1:a?.station==='vor'?a.wechsel:a?.station==='zurueck'?1-a.wechsel:0
 const wind=([6,7,9,10,11].includes(n)?.219:.085)*(1-.66*innen)
 if(sw.dienstVersion===3){
  const brand=sw.konvoi.filter(v=>!v.hp&&vorOrt(v)&&t-v.hit<51)
   .sort((a,b)=>dist(a,p)-dist(b,p))
  for(let j=0;j<2;j++){
   const q=brand[j]
   bed('ember',q||null,q ? .178*(1-(t-q.hit)/51) : 0,92,.79+j*.14,.29,'swiss/Brand'+j)
  }
 }
 // An der offenen Seitentür setzt der Fahrtwind erst beim Abheben ein.
 if(n===6||n===9){
  const tempo=Math.min(1,(flug?.speed||0)/22)
  loop('roofWind',tempo*(n===9?.22:.151)*(1-.81*innen),.27,.19,8500-6250*innen,.8+tempo*.41,'offeneKabine')
 }
 const w=wetterlage(n,t)
 if(!daecher.has(m))daecher.set(m,dachfelder(m))
 const schutz=drinnen?.16:ueberdacht(daecher.get(m),p.x,p.y+1.56,p.z)?.36:1
 bed('roofWind',null,schutz*wind*(.39+.29*w.wind),1,.64+.092*w.wind,.25,'swissWind')
 const regenmenge=w.schnee?0:w.menge
 bed('rain',null,schutz*regenmenge*(n===4?.31:.196),1,.79+.18*w.menge,.16,'swissRegen')
 // Der Donner erreicht den Ort erst nach der Aufhellung. Ein ganzer
 // Übertragungszeitraum darf nur eine Stimme auslösen.
 if(w.donner!=null&&history.get('Gewitter')!==w.donner){
  history.set('Gewitter',w.donner)
  at('ferndonner',null,.27+.39*schutz,1,.88+n*.021)
 }
 const [schild,rad,leitung,mast]=m.anlagen
 const aktiv=q=>!s.damage[q.damageId]?.level
 const seite=anzeige(n,t,s.alert).seite,vorher=history.get('Anzeigeseite')
 history.set('Anzeigeseite',seite)
 if(aktiv(schild)&&vorher!=null&&vorher!==seite&&dist(p,schild)<12)
  at('anzeiger',schild,.29,6)
 const motor=aktiv(rad)&&dist(p,rad)<21
 bed('vaultVent',motor?rad:null,motor?.19:0,8,.72+.036*n,.21,'swiss/Abluft')
 const alter=t-(s.damage[leitung.damageId]?.at??-8)
 const dampf=alter>=0&&alter<7&&dist(p,leitung)<24?Math.min(1,(7-alter)/1.35):0
 bed('steamJet',dampf?leitung:null,dampf*.36,9,.86+.14*dampf,.11,'swiss/Leck')
 function geraeusch(q,key,dauer,pegel,weite){
  const u=t/dauer+n*.24
  if(u%1>.18/dauer||history.get(key)===Math.floor(u)||dist(p,q)>weite*2)return
  history.set(key,Math.floor(u))
  at(key,q,pegel,weite,.91+.12*Math.cos(u*2.6))
 }
 if(motor)geraeusch(rad,'lagerrasseln',7.12+n*.13,.19,7)
 if(aktiv(mast)&&w.wind>1.43)geraeusch(mast,'windtuch',2.71,.18+.04*w.wind,11)
 if(w.schnee&&w.menge>.34)geraeusch(mast,'schneeboe',4.83,.49*w.menge,37)
 if(regenmenge>.32)geraeusch(mast,'prasseln',3.13,.42*regenmenge,19)
 if([5,6,7,11,12].includes(n))bed('quayWater',null,drinnen?.024:n===7?.365:.142,1,n===7?1.37:.97,.21,'swissWasser')
 if(n===1){
  // Regen an der geöffneten Wohnungstür und an den offenen EG-Portalen.
  const regen=(id,q,offen)=>bed('rain',q,.166*regenmenge*offen,5.6,.955,.13,'swiss/hoftuer'+id)
  for(const i of [6,7])regen(i,m.doors[i],sw.doors[i].open)
  regen(8,{x:20.92,y:1.6,z:14.05},1)
  regen(9,{x:-2.35,y:1.6,z:22.95},1)
  if(sw.auftakt?.ausgeruestet)einmal('Nachbarwohnung','swissTuer',7,.68,.29)
  quelle('Drucksaal','rotor',.46,23);quelle('Versand','belt',.25,15)
  schlag('Marktplatz','roller',8.15,23,.17,.85)
  schlag('Drucksaal','roller',1.36,22,.315)
  quelle('Hofdurchfahrt','belt',.24,38,.86)
  quelle('Instandhaltung','rotor',.13,18,.72)
  schlag('Werkstattgang','roller',2.71,11,.159,.74)
  schlag('Rollenwechsel','roller',2.18,26,.31)
  schlag('Altpapierrückgabe','roller',2.56,11,.179,.89)
  quelle('Rollenbahn','belt',.23,19,1.13)
  schlag('Leergut','roller',3.81,18,.22,1.23)
  quelle('Lieferhof','belt',.149,17,.78)
  schlag('Lieferhof','roller',1.94,19,.187,1.09)
  const [tram]=bewegteBauten(s),fort=sw.tram||0,vor=history.get('Tramfahrt')??0
  const faehrt=fort>vor&&fort<1
  if(faehrt&&vor<=.018&&fort>.018&&dist(p,tram)<104)at('lineBell',tram,.56,76,1.11)
  if(vor<.968&&fort>=.968&&dist(p,tram)<91)at('airValve',tram,.31,44,.91)
  bed('railRun',tram,faehrt?.31*(1-fort):0,48,.69+.4*(1-fort),.091,'swiss/Tramfahrt')
  // Wenn Martin aus der Passage kommt, steht Linie 4 oft schon seit
  // einigen Sekunden. Nur unmittelbar am Wagen bleiben Lüfter und Ventil.
  const halt=fort===1
  bed('vaultVent',tram,halt?.089:0,16,.68,.145,'swiss/Tramlüfter')
  if(halt)schlag('Tramhalt','airValve',6.47,16,.129,.912)
  history.set('Tramfahrt',fort)
 }
 if(n===2){
  if(sw.freigabe!=null&&sw.rollweg<1)schlag('Parkdeck','reversePulse',1.15,24,.28,.91)
  quelle('Aufzugskern','vaultVent',.095,17,.76)
  einmal('Abflughalle','swissKloten',31,.72)
  schlag('Bandwarte','roller',2.12,10,.16,1.15)
  schlag('Rücklauf','roller',1.78,11,.19,.91)
  quelle('Gepäcktunnel','vaultVent',.18,21,.84)
  quelle('Aussentreppe','roofWind',.11,23,1.08)
  quelle('Bodenstrom','diesel',.115,12,.78)
  quelle('Bandzufuhr','belt',.17,12,1.12)
  schlag('Sortierband','roller',8.1/.86,14,.16,1.18)
  quelle('Sortierband','belt',.31,15,1.26)
  quelle('Rücklauf','belt',.19,9,.93)
  quelle('Frachtwaage','belt',.18,12,.82)
  quelle('Wartungsbucht','rotor',.14,11,1.13)
  quelle('Motorenprüfung','rotor',raum==='rotary'?.32:.115,14,.78)
  if(sw.abfahrt!=null){
   const wagen=bewegteBauten(s).at(-1)
   bed('diesel',wagen,sw.fluchtweg<1?.41:0,33,1+sw.fluchtweg,.12,'swiss/Abfahrt R17')
  }
  schlag('Fahrspur','reversePulse',4.69,10,.2,1.14)
  if(!drinnen)schlag('Busgarage','reversePulse',6.37,25,.19,.96)
 }
 if(n===3){
  quelle('Waschplatz','waterJet',.56,12,1.21);quelle('Küche','vaultVent',.19,8)
  schlag('Parkfelder','airValve',11.13,29,.18,.78)
 }
 if(n===4){
  schlag('Galerie','drip',5.19,10,.14,1.23)
  const ufer=Math.max(0,Math.min(1,(p.z-24)/47.5))
  bed('quayWater',null,(drinnen?.024:.142)*ufer,1,.97,.21,'swissWasser')
  // Der Keller verbraucht die einmalige Meldung im Wohnzimmer nicht.
  if(Math.abs(p.y-ort('Wohnzimmer').y)<.9)einmal('fernseher','swissNachricht',9,.62)
  quelle('waschturm','belt',.32,7,.83+.21*Math.sin(t*1.13))
  const studio=ort('Schnitt')
  if(!sw.nachtspur?.gestoppt&&(sw.evidence||studio&&Math.abs(p.y-studio.y)<.75&&dist(p,studio)<7)){
   einmal('Regie','swissFehler',16,.94)
   if(history.has('swissFehler'))einmal('Regie','swissRegie',16,1.04,3.69)
  }
  schlag('Wohnzimmer','tick',1,8,.12,.932)
 }
 if(n===5){
  schlag('Kaiweg','chain',6.81,17,.18,.96)
  quelle('Reusswehr','waterJet',.39,15,.78)
  quelle('Kühlraum','vaultVent',.24,11,.84)
  schlag('Alte Markthalle','roller',7.61,23,.26,.91)
  schlag('Bäckergasse','roller',5.47,12,.22,1.27)
  schlag('Anleger','drip',3.83,13,.23,.72)
  schlag('Schiffskai','shipHorn',35.13,39,.18,.89)
 }
 if(n===5||n===12){
  quelle(n===5?'Bildwagen':'Bildtechnik','vaultVent',.144,8,1.15)
  if(sw.signal>=1){
   einmal(n===5?'Bildwagen':'Bildtechnik','swissBeweis',70,.92)
   if(n===12){einmal('Dachterrasse','swissPresse',16,.88);quelle('Dachterrasse','rotor',.273,18,.876)}
  }
 }
 if(n===6){
  quelle('Landefeld','roofWind',.14,32,1.12)
  quelle('Flughalle','vaultVent',.112,16,.76)
  // Ein Seilzug auf der Laufkatze. Beim Umkehren sinken Pegel und Drehzahl.
  const kran=kranOrt(m,t),nah=dist(p,kran)<55
  bed('liftCable',nah?kran:null,nah?.052+.266*kran.tempo:0,22,.53+.14*kran.tempo,.145,'swiss/KranstandliftCable')
  // Ein leises Ufer in der Bucht und der Wellenschlag unter dem Rampenbelag.
  const bucht={x:1940,y:0,z:260},kai=m.nodes.Kaimauer
  const rampe={x:kai.x-kai.w/2+2.6,y:kai.y-.11,z:kai.z}
  const inBucht=flug&&dist(p,bucht)<330,amSteg=dist(p,rampe)<28
  bed('quayWater',inBucht?bucht:null,inBucht?.078:0,104,.81,.43,'swiss/Bucht')
  bed('quayWater',amSteg?rampe:null,amSteg?.209:0,9,1.16,.19,'swiss/Planken')
  schlag('Kaimauer','shipHorn',22,123,.42,.887)
 }
 if(n===7){
  // Das gemeinsame Wasserbett reagiert schon auf den Hallraum des Stollens.
  // Nur der Sturz selbst bekommt eine gerichtete Quelle unter der Brücke.
  quelle('Steinbrücke','roofWind',.16+.045*Math.sin(t*.67),29,1.09)
  const fall=m.reussfall,gleis=m.werksbahn
  bed('waterJet',fall,drinnen?.064:.59,56,.89,.18,'swiss/Reussfall')
  schlag('Felsgang','drip',2.85,13,.29)
  if(raum==='tube'&&p.z>3)schlag('Stollen','drip',3.71,81,.23,.92)
  if(!history.has('Werksbahn')&&dist(p,gleis)<18&&at('brake',gleis,.71,22,.78,5))
   history.set('Werksbahn',true)
 }
 if(n===8){
  quelle('Filmarchiv','vaultVent',.115,11,.86)
  quelle('Maschinensaal','rotor',.384,18,.834);quelle('Pumpenraum','pipeAir',.38,14,1.044)
  if(sw.freigabe!=null&&sw.rollweg<1)schlag('Fahrzeughalle','reversePulse',1.31,26,.25,.76)
  quelle('Rückkühler','rotor',.23,18,.63);quelle('Abluft','vaultVent',.27,13,.8)
  quelle('Bergportal','roofWind',.38,20,.92)
  schlag('Kantine','metalStep2',6.63,14,.115,1.72)
  schlag('Kantine','key',6.77,12,.095,1.31)
  einmal('Regie','swissSet',14,.64);schlag('Druckschleuse','airValve',7.31,12,.28)
 }
 if(n===9){
  quelle('Helideck','roofWind',sw.seat?0:.18+.034*Math.sin(t*.83),20,1.18)
  quelle('Talperron','liftCable',.31,26,.78)
  quelle('Bergperron','liftDrive',.32,37,.84)
  schlag('Trockenraum','drip',4.18,7,.14)
  quelle('Hotelbar','vaultVent',.063,9,.76)
 }
 if(n===10){
  const fern=sw.seat==='ac',f=sw.flugplatz
  // Die Fernstation übernimmt den Anflug vom Flugfeld. Die Raumrichtung
  // folgt der Optik und der Zeitstempel des Anflugs bleibt beim Laden bestehen.
  if(f?.trupp)for(const [j,id] of angreifer.entries()){
   const ab=f.trupp.warnung[j],alter=ab==null?Infinity:f.sekunden-ab
   const v=fern&&alter>=0&&alter<7.5&&sw.konvoi.find(q=>q.id==='swiss10/'+id)
   const aktiv=vorOrt(v)&&v.hp>0&&!v.abbruch&&f.ende==null
   const blick=aktiv&&sw.ride.flotte.find(q=>q.id==='ac')?.optik
   const winkel=blick?Math.atan2(v.x-blick.x,blick.z-v.z)-p.yaw:0
   loop('rotor',aktiv?.36*Math.min(1,7.5-alter):0,.76*Math.sin(winkel),.083,4100,1.04+j*.065,'swiss/Trupp/'+id)
  }
  quelle('Fernstation','vaultVent',fern?.047:.179,8,1.22)
  quelle('Wehrsteg','quayWater',.29,13,.91)
  quelle('Werkbucht','rotor',.13+.022*Math.sin(t*.53),14,.56)
  if(!fern){
   schlag('Nordhalle','reversePulse',8.63,24,.16,1.04)
   schlag('Rolltor West','drip',4.13,12,.24,.87)
   schlag('Westhangar','roller',9.79,22,.17,1.29)
  }
 }
 if(n===11){
  schlag('Messstrecke','chain',9.38,54,.21,.82)
  quelle('Uferweg','quayWater',.24,26,.83)
  schlag('Kohlenkai','chain',4.73,37,.24,.67)
  quelle('Uferseite','liftCable',.16,22,.73)
  quelle('Montage','belt',.292,23,.71)
  schlag('Prüfspur','airValve',6.81,17,.473)
  quelle('Ostring','roofWind',.32,117,.92)
  schlag('Waschplatz','drip',2.84,26,.36)
  const v=sw.seat==='tank'&&sw.ride.flotte.find(q=>q.id==='tank')
  const kies=v&&m.thunerKies.some(([,l,r,t,b])=>v.x>=l&&v.x<=r&&v.z>=t&&v.z<=b)
  loop('chainRun',kies?Math.min(.16,Math.abs(v.speed)*.016):0,0,.14,3700,.72,'thunKies')
 }
 if(n===12){
  const druck=sw.sendeschritt===3&&t-sw.sendestart<1.35
  quelle('Publikumsfoyer','belt',druck?.24:0,12,1.34)
  if(!sw.signal)einmal('Lauben','swissNachricht',22,.64)
  quelle('Aareufer','quayWater',.17,14,1.06)
  const lift=sw.ride.flotte.find(v=>v.id==='lift')
  const tempo=Math.min(1,Math.abs(lift?.speed||0)/3.43)
  bed('liftDrive',tempo?lift:null,.16*tempo,15,.74+.28*tempo,.09,'swiss/Uferlift')
  quelle('Dachterrasse','roofWind',.14,23,.82)
  // Ein kurzer Warnton, wenn der Lieferwagen am Gleisbogen absetzt.
  const r=sw.konvoi.find(v=>v.id==='swiss12/R1')
  if(r?.zustand==='öffnen')einmal('Endhalt','lineBell',39,.34)
  const tisch=ort('Café')
  if(dist(p,tisch)<8&&!history.has('Berner Geschirr')){
   history.set('Berner Geschirr',true)
   at('tile0',tisch,.087,7,1.54)
   at('tick',tisch,.126,7,1.39,6,.12)
  }
 }
}
