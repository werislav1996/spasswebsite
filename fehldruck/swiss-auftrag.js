// Der Zustand gehört zur Simulation. Weder Kameraposition noch Wegsuche sind
// Eingaben der Anzeige. Ein verpasster Orientierungspunkt sperrt keinen Ausgang.
import {karte,untergrund} from './swiss-karte.js'
import {koffer,unbewaffnet,zieltext} from './swiss-auftakt.js'
import {flugauftrag} from './swiss-flugplatz.js'
import {buehnen,vorlage,schirme,projektorpult} from './swiss-bildbeweis.js'
import {buchse} from './swiss-abschleppdienst.js'

const schwelle={1:5,2:4,4:3,5:5,7:3,8:5,12:4}
export function etappe(s,m=karte(s.op)){
 const {sw,p}=s,n=m.n
 if(!schwelle[n]||sw.seat||unbewaffnet(s))return
 const alt=sw.orientierung??0
 if(alt===(n===7?2:1))return
 const o=untergrund(m,p.x,p.z,p.y,true)
 if(!o||Math.abs(o.y-p.y)>.85)return
 const name=o.name
 let stufe=o.phase>=schwelle[n]?1:0
 if(n===1&&['Marktplatz','Café','Arkaden','Ladenpassage','Backstube','Hofdurchfahrt','Südtrottoir'].includes(name))stufe=1
 if(n===2&&['Abgang','Annahme West','Sortierband','Bandaufsicht','Zwischenlager','Fahrspur','Werkstatt','Rücklauf','Gepäckzüge','Wartung','Gepäcktunnel'].includes(name))stufe=1
 if(n===4&&o.phase<=3)stufe=Number(o.phase>=2&&o.inside&&!name?.startsWith('Gartenstiege'))
 if(n===7&&['Gischt','Stollen'].includes(name))stufe=1
 if(n===5&&Math.hypot(p.x-m.nodes.Bildwagen.x,p.z-m.nodes.Bildwagen.z)<3.6&&Math.abs(p.y-m.nodes.Bildwagen.y)<1.3)stufe=1
 if(n===7&&(o.phase>=5||['Kehre','Kanzel','Parktasche'].includes(name)))stufe=2
 if(stufe>alt)sw.orientierung=stufe
}
export function ladeEtappe(s,m){
 const q=s.sw
 if(q.orientierung!==undefined)return Number.isInteger(q.orientierung)&&q.orientierung>=0&&q.orientierung<=(m.n===7?2:schwelle[m.n]?1:0)
 // Aus Altständen nur nachweisbaren Fortschritt übernehmen.
 q.orientierung=m.n===7&&q.phase>=5?2:Number(q.phase>=schwelle[m.n])
 etappe(s,m)
 return true
}

// Schnittstelle zur Geschichte bleibt ein Tupel. Die ID dient dem Wechsel,
// der Fortschritt (z. B. 62 %) ist davon unabhängig.
export function aufgabe(s){
 const {sw:q}=s,m=karte(s.op),N=m.nodes,n=m.n,o=q.orientierung||0
 const ziel=(id,text,b,h=1.14,status='')=>[text,b?[b.x,b.y+h,b.z]:null,text,s.op+'/'+id,status]
 const aus=text=>ziel('abzug',text,m.exit)
 const fahrzeug=id=>q.ride.flotte.find(v=>v.id===id)
 const ein=(id,text)=>ziel('einstieg-'+id,text,fahrzeug(id))
 switch(n){
  case 1:{
   if(unbewaffnet(s))return q.auftakt.nei?ziel('koffer',zieltext,koffer,0):ziel('intro','Zürich · 22.15 Uhr',null)
   if(q.evidence)return aus('Lieferhof verlassen')
   if(!o)return ziel('markt','Den Marktplatz erreichen',N.Marktplatz)
   const b=m.props.find(q=>q.type==='ausgabe')
   return ziel('r17','R17 am Lieferwagen identifizieren',b,1.73-b.h/2)
  }
  case 2:
   if(q.evidence)return ziel('wagen','Geländewagen in der Fahrzeughalle übernehmen',N.Fahrzeughalle)
   return o?ziel('verladung','R17 an der Verladung finden',m.studiowand,0):ziel('sortierung','Gepäcksortierung erreichen',N.Sortierband)
  case 3:
   if(!q.passed.car1)return q.seat==='car1'?ziel('rast','Raststätte erreichen',m.routes.car1.at(-1)):ein('car1','Geländewagen übernehmen')
   if(!q.passed.car2&&q.seat!=='car2')return ein('car2','Werkstattwagen übernehmen')
   return aus('Waldrand bei Meggen erreichen')
  case 4:
   if(q.evidence)return aus('Badesteg erreichen')
   return o?ziel('original','Originalaufnahme sichern',N.Dachflur):ziel('villa','In die Villa gelangen',N.Entrée)
  case 12:{
   if(q.signal===1)return aus('Dachterrasse erreichen')
   if(q.unterbruch)return ziel('leitung','Bildleitung in der Regie sichern',N.Bildtechnik,1.14,'Kontakt am Sender lösen')
   if(q.sendeschritt===2)return ziel('kontrolle','Übertragung im Saal oder Foyer ansehen',schirme[s.p.x>61?0:1],0,'3/3 · Bestätigung')
   if(q.connected)return ziel('projektor','Réduit und Thun am Projektor zuschalten',projektorpult(m),1.14,'2/3 · Gegenüberstellung')
   return o?ziel('kamera','Original in der Bildtechnik einspeisen',N.Bildtechnik,1.14,'1/3 · Meggen'):ziel('sender','Sendegebäude erreichen',N.Bühne)
  }
  case 5:{
   const b=buchse(q,N.Bildwagen)
   if(q.signal>=1)return aus('Seehangar erreichen')
   if(q.bergung?.offen)return ziel('winde',q.bergung.zieht?'Bildwagen zur Haltebucht folgen':'Einspeisung wiederherstellen',b)
   if(q.connected)return ziel('signal','Übertragung schützen',b,1.14,q.unterbruch?'Kontakt am Sender lösen':'Sendung '+(1+Math.floor(q.signal*3))+'/3 · '+Math.floor(q.signal*100)+' %')
   if(o)return ziel('kamera','Kamera anschliessen',b)
   return ziel('bildwagen','Bildwagen erreichen',b)
  }
  case 6:{
   if(q.passed.heli)return aus('Transporthof erreichen')
   if(q.seat!=='heli')return ein('heli','Pave Low besteigen')
   const v=fahrzeug('heli'),r=m.routes.heli,t=v.pave?.zeit??v.meter/12
   if(t<83.4)return ziel('see','Seezufahrt sichern',r[4])
   return t<183.4?ziel('werft','Werftangriff abwehren',r[12]):ziel('landung','Landefeld sichern',N.Landefeld)
  }
  case 7:
   if(o>=2)return aus('Festungstor erreichen')
   return o?ziel('bruecke','Steinbrücke passieren',N.Steinbrücke):ziel('galerie','Strassengalerie überwinden',N.Gischt)
  case 13:
   if(q.phase<3)return ziel('plattform','Beobachtungsplattform erreichen',N.Beobachtung)
   if(q.phase===6)return aus('Fahrzeughalle erreichen')
   return ziel('zug-'+q.phase,[q.adlerauge.zug.zeit<15?'Beschütze die 8 Techniker':'Zugabfahrt schützen','Viadukt sichern','Ostportal freihalten'][q.phase-3],[N.Abfahrtssignal,N.Brückensignal,N.Torantrieb][q.phase-3])
  case 8:
   if(q.evidence)return aus('Bergportal erreichen')
   return o?ziel('beleg','Aufnahme sichern',N.Schnittplatz):ziel('trakt','Aufnahmetrakt erreichen',N.Regie)
  case 9:
   if(q.passed.heli)return aus('Flugplatzrand erreichen')
   if(!q.passed.gondel)return q.seat==='gondel'?ziel('berg','Schwarzen Wagen und Spur zum Hotel suchen',N.Bergstation):ein('gondel','Gondel besteigen')
   if(q.seat==='heli')return ziel('transport',q.oberalp?.verdeckt&&!q.oberalp.erkannt?'Am Grat nach dem gelben Heckband suchen':'Transport verfolgen',N.Flugplatzrand)
   return q.oberalp?.empfang||q.oberalp?.ladung!=null?ziel('deck','Kameraheli auf Platz 02 besteigen',N.Kameraplatz):
    ziel('deck','Abflugtafel am Empfang oder Beladung am Helideck prüfen',N.Helideck)
  case 10:{
   if(q.passed.ac)return aus('Fahrzeugausgang erreichen')
   if(q.seat!=='ac')return ziel('station','Fernstation erreichen',N.Fernstation)
   const f=flugauftrag(s)
   return f.bogen===2?ziel('trupp','Bodentrupp schützen',f.ziel??N.Westhangar,0):ziel('platz','Flugplatz sichern',f.ziel??N.Rollweg,0)
  }
  case 11:
   if(q.seat==='tank'){
    const v=fahrzeug('tank'),{x,z}=v
    if(q.passed.tank){
     const text=Math.abs(v.speed)>1.1?'Glasdach · Bremsen bis zum Stillstand':'Aussteigen · weiter zum Kulissenbau'
     return ziel('aussteigen',text,N.Glasdach)
    }
    if(x<150)return ziel('messstrecke','Zur Messstrecke fahren',N.Messstrecke)
    if(z< -72){
     if(x<554)return ziel('ostring','Containerweg sichern',N.Ostring)
     if(x<861)return ziel('kurve','Zur Brückenkurve vorstossen',N.Brückenkurve)
     if(x<1066)return ziel('lieferung','Liefergasse durchbrechen',N.Liefergasse)
    }else if(x<1070){
     if(z>47||x>719){
      if(x<345)return ziel('waschplatz','Waschplatz durchqueren',N.Waschplatz)
      if(x<819)return ziel('innenhof','Gegenstoss im Innenhof abwehren',N.Innenhof)
      if(x<1000)return ziel('allee','Werkallee sichern',N.Werkallee)
     }else{
      if(x<336)return ziel('ring','Zum Werkring oder rechts zum Waschplatz',N.Werkring)
      if(x<495)return ziel('bahn','Bahnquerung oder links zum Ostring',N.Bahnquerung)
      return ziel('tunnel','Durch die Unterführung fahren',N.Unterführung)
     }
    }
    return ziel('glasdach','Unter dem Glasdach anhalten',N.Glasdach)
   }
   if(q.passed.tank&&!q.evidence){
    const d=p=>Math.hypot(p.x-s.p.x,p.z-s.p.z)
    const motiv=buehnen(m).map(b=>vorlage(b)).sort((a,b)=>d(a)-d(b))[0]
    return ziel('nachbau','Im Kulissenbau Vorlage und Bühne zusammen ansehen',motiv,0)
   }
   if(q.passed.tank)return aus('Ausfalltor erreichen')
   return ein('tank','Panzer übernehmen')
 }
}
