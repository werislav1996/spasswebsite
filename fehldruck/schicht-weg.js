// Abschnitte geben Nachschub. Der nächste Handgriff folgt den erledigten Aufträgen.
import {angebot,nutzen,umwegeGueltig} from './schicht-umwege.js'
import {bahn} from './gueterzug.js'
import {see} from './seefluegel.js'
import {alterGrundriss} from './schicht-bestand.js'
import {editions} from './extras.js'
import {gepaeckZ,druckVerzug} from './schicht-orte.js'
import {angle,move,sound} from './space.js'
import {resetTrigger} from './weapons.js'
import {nachschub,wache} from './assignments.js'
import {spreche} from './funk-schicht.js'
import {alarmStreife,villaReserve} from './dienst-wege.js'
import {kuehlung,zuruf,bahnsteig,glasfront,trennung,boee} from './schicht-lage.js'

const ziel={bahnhof:'perron',hotel:'antenne',server:'bankrot',zug:'brief',sturm:'original',villa:'ausgabe'}
// Pro Gruppe genügt ein Handgriff. Eine offene Archivpforte ersetzt die
// Bücherwand, lässt aber die längere Route durch den Salon spielbar.
function erledigt(f,gruppe){
 return gruppe.some(k=>f[k])||gruppe[0]==='buchwand'&&f.presseWeg
}
function druckwache(s){
 return s.enemies.find(e=>e.group===4&&e.hp>0&&!e.ko&&!e.resigned&&!e.escaped&&!e.disarmed)
}
export function schichtOrt(s,key){
 if(s.op==='bahnhof'&&key==='gepaeck'){
  // Der Anhänger hält an der Gepäckausgabe. Ein verpasster Wagen bleibt dort.
  return [9.65,1.04,gepaeckZ(s)]
 }
}
export function schichtPending(s){
 const offen=pflicht(s),extra=angebot(s)
 return extra?[...offen,extra]:offen
}
function pflicht(s){
 const {op,flags:f}=s
 if(s.mode==='finale'||s.mode==='report')return []
 if(op==='villa'&&f.druckLaeuft)return s.t-s.druckStart>=2.25+druckVerzug(s)?['probe']:[]
 for(const teil of editions[op].steps)for(const gruppe of teil){
  if(erledigt(f,gruppe))continue
  if(wache(s,gruppe[0]))return []
  if(op==='villa'){
   const wand=f.presseWeg&&!f.buchwand
   if(gruppe[0]==='ausgabe'&&druckwache(s))return wand?['buchwand']:[]
   if(wand&&f.loge)return [...gruppe,'buchwand']
  }
  return gruppe
 }
 return []
}
export function schichtZiel(s){
 const {op,p,flags:f}=s,m=editions[op]
 if(s.transit?.kind==='lift')return ['Etage 1 · Der roten Leitung folgen',null]
 const auftrag=k=>{
  const e=wache(s,k)
  return e?[(k==='brief'?'Zugleitung':'Möwe')+' · Eine Wache überwältigen',[e.x,e.y+1.36,e.z]]:[m.tasks[k].title,m.spots[k]]
 }
 if(op==='bahnhof'){
  if(!f.billet)return auftrag('billet')
  if(f.fach){
   if(p.y<.1&&p.x<16.85&&p.z<8.08){
    if(p.x<12.55&&p.z>6.12)return ['Gleis 2 · Links am Schliessfach vorbei',[12,1.2,5.86]]
    return ['Gleis 2 · Zum Aufgang',[17.25,1.2,5.9]]
   }
   if(p.y<4.95||p.z<23.6)return p.z<11&&Math.abs(p.x-18)>1?['Zum Perron · Linke Rolltreppe',[18,1.2,10.6]]:['Rolltreppe · Hinauf zum Perron',[18,6.2,24]]
   return auftrag('perron')
  }
  if(f.gepaeck)return auftrag('fach')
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
  if(p.y<.1&&p.x>=28&&p.x<39&&p.z>56.3&&p.z<=65){
   const mitte=m.cart.x+(s.cartProgress??0)*m.cart.dx
   const links=mitte>35.5
   const seitlich=Math.abs(p.x-mitte)<1.88&&p.z>59
   return [links?'Links am Rollwagen vorbei':'Rechts am Rollwagen vorbei',[mitte+(links?-2.6:2.6),1.2,seitlich?59.5:55]]
  }
  const x=p.x<25?18.75:36
  if(p.y>4.9&&x===36){
   if(p.z>26.8&&p.x<39.7)return ['Gleis 2 · Rechts an den Fächern vorbei',[40.5,6.2,28.5]]
   if(p.z>24.8&&p.x>39.6)return ['Gleis 2 · An der Stirnseite vorbei',[40.5,6.2,24]]
   if(p.x>37.5)return ['Gleis 2 · Zum Abgang',[36,6.2,24]]
  }
  if(p.y>4.9||p.y>0&&p.z<24)return ['Gleis 2 · Rolltreppe hinunter',[x,1.2,10]]
  if(p.x>=21&&p.z>=47)return ['Über Gleis 1 · Zur Rolltreppe',[36,1.2,46]]
  if(p.z>33&&(p.y>.1||p.x>=21||p.x>=16&&p.x<=20&&p.z<48))return ['Rolltreppe · Hinauf zum Steg',[x,6.2,32]]
  if(q[2]<8.2&&p.x>16.8&&p.z>6.15){
   if(p.z>10.42&&p.x>34.5)return ['Gleis 2 · Von der Rolltreppe',[36,1.2,10]]
   return ['Gleis 2 · Zum Gepäckschalter',[17.8,1.2,5.73]]
  }
  return [q[2]<=6?'Gleis 2 · Emils Koffer abholen':'Roten Gepäckwagen abfangen',q]
 }
 if(op==='hotel'){
  if(!f.buch){
   if(p.z<13.66&&p.x>20&&p.x<28)return ['Réception · Durch den Windfang',[24,1.2,14.2]]
   if(p.x>18.03&&p.z<14.48)return ['Réception · Nach links zum Gästebuch',[17.5,1.2,13.88]]
   return auftrag('buch')
  }
  if(f.hotelLift&&p.x>8&&p.x<11&&p.z>15&&p.z<27)return ['Gästetreppe · Hinauf zur Etage 1',[9.5,6.2,28]]
  if(f.hotelLift&&p.y<4.95)return ['Gästetreppe · Zurück zur Etage 1',[9.5,1.2,16]]
  if(!f.hotelLift&&p.z<16.4&&p.x<20.2)return ['Glaslift · Rechts am Tresen vorbei',[20.5,1.2,14.3]]
  if(!f.hotelLift&&p.z<28.8&&(Math.abs(p.x-24)>3||p.z<23))return ['Glaslift · Einstieg auf der Seeseite',[p.x<24?19:29,1.2,29]]
  if(!f.hotelLift&&p.z>=28&&Math.abs(p.x-24)>2.2)return ['Glaslift · Vor die offene Kabine',[24,1.2,29]]
  if(f.hotelLift&&!f.linse){
   if(p.z<29.9&&p.x>=21&&p.x<=27)return ['Etage 1 · Zum Zimmerflur',[24,6.2,30.5]]
   if(p.z<32)return ['Zimmer 107 · Durch die Tür',[20.91,6.2,Math.abs(p.x-20.91)>.14?30.5:35.5]]
   if(p.z<35.53)return ['Zimmer 107 · Am Bad vorbei',[20.91,6.2,36]]
   return auftrag('linse')
  }
  if(f.linse&&p.x>17&&p.x<22&&p.z>30.79&&p.z<see.balkon&&p.y<5.1&&!s.damage.balkon1&&!s.damage.balkon2){
   if(p.z>34.5&&p.x<20.6)return ['Zum Flur oder durch die Glasfront',[21,6.2,35.2]]
   return ['Durch Tür 107 oder über den Balkon',[21,6.2,30.5]]
  }
  if(p.y>=4.95&&p.y<9.95){
   if(p.y>5||p.z>39.8&&Math.abs(p.x-see.west)<.7||p.z>40.3&&Math.abs(p.x-see.ost)<.55)
    return p.x<20?['Westtreppe · Zum Dachgarten',[see.west,11.2,27]]:['Osttreppe · Zum Dachgarten',[see.ost,11.2,30]]
   if(p.z<29.9&&p.x>=21&&p.x<=27)return ['Glaslift · In den Etagenflur',[24,6.2,30.5]]
   if(f.laraWeg&&p.z<32&&p.x<26)return ['Laras Kontakt · Durch die Westtür',[see.tuer,6.2,Math.abs(p.x-see.tuer)>.31?30:33]]
   if(f.laraWeg&&p.x<12&&p.z>=32&&p.z<40.7)return ['Westtür · Zum Balkon',[see.tuer,6.2,41.45]]
   if(p.x>17&&p.x<22&&p.z>32&&p.z<40.7)return ['Zimmer 107 · Durch die Glasfront',[see.glas,6.2,41.45]]
   if(p.z>=see.balkon&&p.x<25)return ['Kamerakabel · Westbalkon zum Dach',[see.west,6.2,41.45]]
   if(p.x>40.69&&p.z<40.7)return ['Ostgalerie · Zum Balkon',[42,6.2,41.45]]
   if(p.z<32)return ['Rote Leitung · Ostgalerie zum Dach',[42,6.2,see.gang]]
   return ['Osttreppe · Über den Balkon',[see.ost,6.2,41.45]]
  }
  if(f.linse&&p.y>=9.95){
   if(p.x>32&&p.z>21)return ['Dachgarten · Zwischen den Beeten hindurch',[36,11.24,20]]
   if(p.x>16.5&&p.z>=12.13)return ['Dachgarten · Dem roten Kabel folgen',[15,11.24,13]]
   if(p.x>12.5&&p.x<=16.5&&p.z>9.43)return ['Dachgarten · Zwischen den Beeten hindurch',[15,11.24,9]]
   if(p.z>9.8&&p.x<12.5)return ['Dachgarten · Links am Pflanzkasten vorbei',[5,11.24,9]]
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
  // Am Rack zuerst die Schultern aus dem Gang drehen. Erst wenn die
  // Figur die Ecke passiert hat, darf die Raute nach Norden springen.
  if(p.y<.2&&p.z>28.8){
   const links=p.x<55||p.z>37.04&&p.x<56.9
   const zu=s.klappe>.24
   const text=zu?(links?'Links am Schott vorbei':'Rechts am Schott vorbei'):'Notlicht · Zur Laderampe'
   // Vom Bedienplatz an der Südseite des Laufwerks aus erst um das Pult.
   if(p.z>42.74&&Math.abs(p.x-56)<1.07)return [text,[zu&&links?52.5:58.2,1.22,43.15]]
   if(links&&(zu||p.x<55.12||p.z<=37.04))return [text,[52.5,1.22,p.x>52.72&&p.z>37.04?37.55:28.45]]
   if(p.z>37.04&&p.x<57.3)return [text,[58.2,1.22,37.55]]
   if(zu&&p.z>30.45)return [text,[62,1.22,p.x>61.25?28.6:32.4]]
  }
  if(p.y>4.65)return ['Im gelben Tor · Zum Lastenlift',[57.5,6.23,4.13]]
  if(p.y>.2||p.z<27.8&&p.x>54)return ['Die Rampe hoch · Verlad',[57.5,6.23,10]]
  return ['Notlicht · Zur Laderampe',[57.5,1.2,26.5]]
 }
 if(op==='server'&&f.bandBereit)return ['Laufwerk 04 · Ausgeworfenes Band sichern',m.spots.bankrot]
 if(op==='server'&&!f.strom){
  if(p.x<13.1&&p.z>53.55)return ['Netzersatz · Rechts an der Wand vorbei',[13.6,1.2,54.2]]
  return auftrag('strom')
 }
 if(op==='server'&&!f.kaltA&&!f.kaltB){
  const nord=p.z<31
  if(p.x<22)return ['Kühlring A im Norden oder B im Süden',[22.8,1.24,nord?12:56]]
  if(!nord&&p.x<24&&p.z<57.24)return ['Südleitung · Links an den Tanks vorbei',[23,1.24,57.61]]
  if(!nord&&p.x<27.2)return ['Südleitung · Zwischen Tank und Vorräten',[27.8,1.24,57.57]]
  return auftrag(nord?'kaltA':'kaltB')
 }
 if(op==='server'&&p.x<42){
  const nord=p.z<31,z=nord?13.4:58
  if(p.x<33&&Math.abs(p.z-z)>1)return ['Kühlring · Zwischen den Tanks hindurch',[32,1.24,z]]
  return [nord?'Kühlring A · Zum roten Band':'Kühlring B · Zum roten Band',[43,1.24,z]]
 }
 if(op==='server'&&p.x>=42&&p.z<38){
  if(p.x<46.5&&p.z<27)return ['Bandarchiv · Links an den Racks vorbei',[44,1.24,27.5]]
  if(p.x<51.5&&p.z>=26.9)return ['Bandarchiv · Durch den Quergang',[52,1.24,27.6]]
  if(p.x>50.9&&p.x<53)return ['Laufwerk 04 · Zwischen den Racks',[52,1.24,39]]
 }
 if(op==='zug'){
  if(!f.post)return auftrag('post')
  if(p.z>bahn.kupplung-.45){
   const links=p.x<bahn.mitte,x=bahn.bruecken[links?0:1]
   if(p.z>195.25&&Math.abs(p.x-x)>.22)return [links?'Links am Postsack vorbei':'Rechts am Postsack vorbei',[x,1.21,195.82]]
   return ['Postwagen · Gelbe Brücken',[x,1.21,bahn.kupplung-1.5]]
  }
  if(!f.luke&&p.z>182)return ['Sortierung · Zwischen den Regalen',[2.3,1.2,181]]
  if(!f.luke)return auftrag('luke')
  if(p.z>178.4&&p.x<2.9)return ['Sortierung · Am Postsack vorbei',[2.3,1.2,178.1]]
  if(p.z>177&&p.x<3.9)return ['Aufstieg · Rechts am Vorrat vorbei',[4,1.2,177.5]]
  if(p.z>bahn.ausstieg+.12)return ['Werkstatt · Innenweg oder Dach',[3.5,1.2,bahn.ausstieg]]
  if(p.y>.1&&p.z>165)return ['Werkstatt · Hinauf aufs Dach',[3.5,4.42,164]]
  if(p.y>=bahn.dach-.1&&p.z>158)return ['Dach · Zum Mittelgang',[2.04,4.42,157.7]]
  if(p.y>=bahn.dach-.1&&p.z>36)return ['Dach · Zwischen den Lüftern',[2.08,4.42,35]]
  if(p.y>=bahn.dach-.1&&p.z>bahn.abstieg+.15)return ['Bremsstand · Zur vorderen Dachluke',[3.5,bahn.dach+1.22,bahn.abstieg]]
  if(p.y>.1&&p.z<=bahn.abstieg+.15)return ['Bremsstand · Vom Dach absteigen',[3.5,1.24,23]]
  if(p.z>bahn.bremse)return ['Durch die Fracht zum Bremsstand',[2,1.24,bahn.bremse]]
  if(!f.bremse)return auftrag('bremse')
  if(p.z>bahn.leitung)return ['Bremsstand · Rechts in die Zugleitung',[3.6,1.24,bahn.leitung-1]]
  if(p.z>8.6)return ['Zugleitung · Zum Funkgerät',[3.4,1.23,8]]
  return auftrag('brief')
 }
 if(op==='sturm'&&!f.stromkai){
  if(p.z>64&&p.x<17)return ['Kai West · Links an der Ablage vorbei',[12,1.2,63.5]]
  if(p.z>62&&p.x<13.5)return ['Kai West · Rechts zum Schaltpult',[14.3,1.2,63.5]]
  return auftrag('stromkai')
 }
 if(op==='sturm'&&!f.ketteA){
  if(p.z>46.82&&(p.x>30||p.x<26.21))return ['Drehkran · Durch die Containerzeile',[26.8,1.24,48.5]]
  return auftrag('ketteA')
 }
 if(op==='sturm'&&p.x<42.62){
  if(p.y<.1&&p.x<28.2&&p.z>33.76)return ['Zur Möwe · Rechts am Kran vorbei',[29,1.24,35]]
  if(p.y<.1&&p.z>=30)return ['Zur Möwe · Über den Steg',[30.5,1.24,29]]
  if(p.y<4.95||p.z>13.29&&p.x<32.8)return ['Aufgang · Zur Gangway',[30.5,6.25,12]]
  return ['Die Möwe entern',[43.1,6.25,12]]
 }
 if(op==='sturm'&&(f.seefunk||f.praege)){
  if(p.y>5.1){
   if(p.z>57&&(p.x<53.45||p.x>54.55))return ['Steuerhaus · Zur Tür der Brücke',[54,11.2,58.35]]
   if(p.z>55.46)return ['Steuerhaus · Zurück zur Aussentreppe',[54,11.2,55]]
   if(p.x>45.1&&p.x<65)return ['Über die Osttreppe zum Einzug',[65.56,11.2,54]]
   return ['Zum Arbeitsdeck hinunter',[p.x<54?44:65.56,6.22,38]]
  }
  if(p.z>37.4)return ['Einzug · Durch den Ostgang',[64,6.2,36]]
  return auftrag('original')
 }
 if(op==='sturm'&&p.y>9.95&&p.x<51.57&&p.z<62.05)return ['Steuerhaus · Am Kartentisch vorbei',[52,11.2,61.3]]
 if(op==='sturm'&&p.y>5.1)return p.y<9.96?['Aussentreppe · Steuerhaus',[p.x<54?44:65,11.2,55]]:['Steuerhaus · Einzug umkehren',m.spots.seefunk]
 if(op==='sturm'&&p.x<52&&p.z<40){
  // Zwischen Container und Messe ist nur ein schmaler freier Streifen.
  // Erst vor dem Eingang eindrehen, dann das versetzte Schott passieren.
  if(p.z<24.88&&p.x<45.18)return ['Messe · Am Container entlang',[43.9,6.22,24.95]]
  if(p.z<25.12&&Math.abs(p.x-47)>.26)return ['Messe · Zur ersten Tür',[47,6.22,24.91]]
  if(p.z<26.12)return ['Messe · Durch die Tür',[47,6.22,26.37]]
  if(p.z<28.47&&p.x<49.77)return ['Messe · Rechts am Glas vorbei',[50,6.22,27.1]]
  if(p.z<35.91)return ['Messe · Durchs Schott zum Notgriff',[50,6.22,36]]
  return ['Messe · Durch die Seitentür',[52.5,6.22,36]]
 }
 if(op==='sturm'&&p.z>40)return ['Aussentreppe zum Steuerhaus',[44,6.21,40]]
 if(op==='villa'&&f.druckLaeuft){
  const zeit=s.t-s.druckStart-druckVerzug(s)
  return [zeit<2.25?'In Deckung · Erster Bogen in '+Math.ceil(2.25-zeit)+' s':'Abzug nehmen oder '+Math.ceil(8.4-zeit)+' s durchhalten',m.spots.probe]
 }
 if(op==='villa'){
  if(!f.loge){
   if(p.x>29&&p.x<42&&p.z>55)return ['Gartenloge · Durch den Mauerdurchgang',[28,1.2,61.5]]
   if(p.z>55&&p.x>21.5&&p.x<29.1)return ['Gartenloge · Links um die Mauer',[21,1.2,56]]
   if(p.z>54&&p.x<21.6)return ['Gartenloge · Zwischen den Beeten',[21.2,1.2,53.5]]
   return auftrag('loge')
  }
  if(f.satzkasten){
   const e=druckwache(s)
   if(e)return ['Druckerei sichern · Wache ausschalten',[e.x,e.y+1.3,e.z]]
   if(p.z<24){
    const west=p.x<42.5&&p.z>19,x=west?34:51
    if(!west&&p.x>50.61&&p.z<18.99)return ['Archiv · Vor dem Regal links',[50,1.2,17.8]]
    if(!west&&p.z<21.25)return ['Archiv · Zwischen den Regalen',[50,1.2,22]]
    return [west?'Privatdruckerei · Durch das Westportal':'Privatdruckerei · Zurück durch das Ostportal',[x,1.24,Math.abs(p.x-x)>1.4?22.4:26]]
   }
   if(p.x>42.31&&p.z<34.45)return ['Druckerei · Rechts an der Presse vorbei',[42.65,1.2,35.5]]
   return auftrag('ausgabe')
  }
  if(!f.buchwand&&(!f.presseWeg||p.z<19&&p.x<30)){
   if(p.z>47.53&&p.x>20)return ['Gartenloge · Links am Beet vorbei',[19.5,1.2,48.5]]
   if(p.z>35)return ['Musikzimmer · Zur Bücherwand',[16,1.2,34]]
   if(p.x<19&&p.z>22)return ['Musikzimmer · Rechts am Wagen vorbei',[18.25,1.2,21]]
   if(p.x<19&&p.z>=3.1)return ['Musikzimmer · Hinter dem Flügel vorbei',[17.8,1.2,2.3]]
   if(p.x<28.32&&p.z<3.1)return ['Bibliothek · Um das Regal herum',[28.6,1.2,2.3]]
   return auftrag('buchwand')
  }
  if(p.x>30&&p.z<48){
   if(p.z>36&&p.x<48.18)return ['Satzkasten · Zwischen den Pressen hindurch',[47,1.2,35.5]]
   if(p.z>24)return ['Zum Satzkasten · Durchs Ostportal',[51,1.24,22]]
   if(p.x>46.5&&p.x<51.02&&p.z>18.74)return ['Archiv · Links am Regal vorbei',[49.9,1.2,18]]
   if(p.x<46.5&&p.z<19)return ['Archiv · Durch den Geheimgang',[47,1.24,11.5]]
   return auftrag('satzkasten')
  }
 }
 if(op==='villa'&&f.presseWeg&&p.z>48)return ['Offenes Archiv · Privatdruckerei',[47,1.23,47]]
 if(op==='villa'&&f.buchwand&&p.x<29.26&&p.z<10.48)return ['Bibliothek · Zum geöffneten Durchgang',[29.18,1.2,11.23]]
 if(op==='villa'&&f.buchwand&&p.x<30)return ['Zum Satzkasten · Durch die Bücherwand',[32,1.2,12]]
 const key=pflicht(s)[0]||ziel[op]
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
 const quittung=nutzen(s,key)
 if(quittung){
  s.pose={id:'use',start:t,duration:.42}
  emit({type:'hint',text:quittung})
  return
 }
 if(key==='buchwand'){
  s.pose={id:'use',start:t,duration:.4}
  emit({type:'hint',text:'Bücherwand offen · Dem grünen Band folgen'})
  return
 }
 if(key==='bankrot'){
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
 if(key===ziel[op]||key==='probe'){
  schichtEnde(s,emit)
  return
 }
 s.pose={id:'use',start:t,duration:.44}
 // Die vorhandenen Streifen laufen selbst zu den Engstellen. Niemand
 // wird teleportiert oder nach einem Ausfall durch neue Wachen ersetzt.
 if(key==='gepaeck')alarmStreife(s,emit,[[14,0,10],[19,0,10],[11,0,7]],e=>e.home.y===0&&e.home.z<30)
 if(key==='linse')alarmStreife(s,emit,[[14,10,22],[37,10,20]],e=>e.home.y===10)
 if(key==='bremse')alarmStreife(s,emit,[[3.5,0,17],[2,0,8]],e=>e.home.y===0&&e.home.z<20)
 if(key==='ketteA'&&!s.flags.kaiRelais)alarmStreife(s,emit,[[60,5,13],[62,5,20],[64,5,28]],e=>e.home.y===5&&e.home.z<33)
 if(key==='praege'||key==='seefunk')sound(emit,'lever',[61,6.2,35])
 if(key==='satzkasten')alarmStreife(s,emit,[[51,0,26],[46,0,31]],e=>e.group===4)
 emit({type:'hint',text:schichtZiel(s)[0]})
 if(['gepaeck','linse','kaltA','kaltB','bremse','seefunk','satzkasten'].includes(key)&&p.ground)emit({type:'extraSave'})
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
  if(!f.kaiRelais&&!f.deckAlarm&&s.stats.alarms&&p.x>33&&p.y>4.5){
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
 // v1 speicherte nur die Endaktionen. Nach Liftfahrt, Abkupplung
 // oder laufender Presse lassen sich frühe Aufgaben nicht mehr nachholen.
 if(s.schichtWeg===1){
  if(op!=='server'&&op!=='villa'&&(f[ziel[op]]||f.gepaeck||f.praege||f.seefunk))return false
  const nachtragen=(...keys)=>{
   for(const k of keys){f[k]=true;(s.actionAt??={})[k]??=0}
  }
  if(op==='bahnhof'&&stage>=2)nachtragen('billet')
  if(op==='hotel'&&f.hotelLift){
   nachtragen('buch','hotelLift')
   if(stage>=3)nachtragen('linse')
  }
  if(op==='server'){
   delete f.kaltA;delete f.kaltB
   if(stage>=2||f.bankrot)nachtragen('strom')
   if(stage>=3||f.bankrot)nachtragen(s.p.z<31?'kaltA':'kaltB')
  }
  if(op==='zug'&&(stage>=2||f.wagenAb||s.p.z<bahn.kupplung))nachtragen('post','luke')
  if(op==='sturm'&&stage>=3)nachtragen('stromkai','ketteA')
  if(op==='villa'){
   if(stage>=2||f.buchwand||f.druckLaeuft)nachtragen('loge')
   if(f.buchwand||f.druckLaeuft&&!f.presseWeg)nachtragen('buchwand')
   if(f.druckLaeuft)nachtragen('satzkasten')
  }
  s.schichtWeg=2
 }
 if(![2,3,4].includes(s.schichtWeg)||op!=='server'&&op!=='villa'&&f[ziel[op]]||f.probe)return false
 // Die Folge prüft dieselben Alternativen wie die Eingabe. Ein gültiger
 // Stand besteht nur aus vollständig abgeschlossenen Vorgängergruppen.
 let offen=false
 for(const teil of m.steps)for(const gruppe of teil){
  let anzahl=0
  for(const k of gruppe){
   if(!!f[k]!==Number.isFinite(s.actionAt?.[k]))return false
   if(f[k]&&++anzahl>1)return false
  }
  if(offen&&anzahl)return false
  if(!erledigt(f,gruppe))offen=true
 }
 if(op==='zug'&&f.wagenAb&&!f.post||op==='villa'&&!!f.satz!==!!f.druckLaeuft)return false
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
 if(!umwegeGueltig(s)||!alterGrundriss(s))return false
 s.schichtWeg=4
 return true
}
