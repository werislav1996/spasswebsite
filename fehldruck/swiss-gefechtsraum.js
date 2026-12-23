import {bergBau} from './swiss-schoellenen-berg.js'
import {schluchtbau} from './swiss-schoellenen.js'
import {talbau} from './swiss-schoellenen-talbau.js'
import {fundablagen} from './swiss-schoellenen-funde.js'
// Baukörper in Ortskoordinaten. An den Inseln laufen die kürzere
// Innenkurve und der längere geschützte Weg um dieselbe Deckung herum.
// Die ungeteilte Wegplatte bleibt erhalten, nur ihre Graphkante verzweigt.
export function gefechtsraum(m,{P,W}){
 const N=m.nodes
 m.umläufe=[]
 const bau=(ort,taktik,art,x,z,w,d,h,mat='metal',farbe)=>{
  const r=m.rooms.find(q=>q.name===ort)||N[ort]
  if(!r)throw Error(m.id+' · Ort fehlt '+ort)
  const o={kind:'sbau',bau:true,taktik,art,id:taktik,room:r.name,x,z,w,d,h,y:r.y+h/2,mat,farbe}
  m.solids.push(o)
  return o
 }
 function umlauf(ort,nach,name,art,ab,tiefe,quer,h,versatz,links,rechts,material='metal',farbe){
  const r=N[ort],p=typeof nach==='string'?N[nach]:m.links[r.i].map(([i])=>m.points[i]).find(nach)
  const dx=p.x-r.x,dz=p.z-r.z,ost=Math.abs(dx)>Math.abs(dz),j=ost?Math.sign(dx):Math.sign(dz)
  if(Math.abs(ost?dz:dx)>.001||p.y!==r.y||!m.links[r.i].some(([i])=>i===p.i))throw Error(m.id+' · Anschluss '+ort+' / '+p.name)
  function ortsPunkt(u,v){return [r.x+(ost?j*u:v),r.z+(ost?v:j*u)]}
  const [x,z]=ortsPunkt(ab,versatz)
  const b=bau(ort,name,art,x,z,ost?tiefe:quer,ost?quer:tiefe,h,material,farbe)
  const knoten=(u,v)=>{const q=P('',...ortsPunkt(u,v),r.y,r.phase);q.innenweg=true;return q}
  const vor=ab-tiefe/2-1.46,nachher=ab+tiefe/2+1.46
  // Auf einer langen Verbindung muss der Weg vor dem Türsturz wieder in die Achse münden.
  const mitte=nachher+Math.min(3.1,Math.max(1.1,Math.min(ost?r.w/2:r.d/2,Math.hypot(dx,dz))-nachher-.46))
  const zurück=knoten(mitte,0)
  for(const [a,b] of [[r,p],[p,r]])m.links[a.i]=m.links[a.i].filter(([i])=>i!==b.i)
  const anschluss=(a,b)=>{const e=W(a,b,1.35,'indoor');e.umgang=true}
  const arme=[]
  for(const v of [links,rechts]){
   const hin=knoten(v===links?vor:vor+.24,v),weg=knoten(nachher,v)
   anschluss(r,hin);anschluss(hin,weg);anschluss(weg,zurück)
   arme.push([r,hin,weg,zurück])
  }
  anschluss(zurück,p)
  m.umläufe.push({ort,nach:p.name,b,arme,ende:p})
 }
 switch(m.n){
 case 1:
  // Der Hof bekommt eine ruhige Leseseite und eine Spielfläche. Die Rampe
  // bleibt in beiden Richtungen auch mit den abgestellten Autos passierbar.
  bau('Gemeinschaftshof','Sitzmauer am Kräuterbeet','beet',-28,82.2,8.2,1.6,.93,'concrete')
  bau('Gemeinschaftshof','Hofkompost und Gartenfach','holz',-32,86.5,1.55,5.4,1.84,'wood')
  bau('Gemeinschaftshof','Einfassung des Sandplatzes','beet',-8,86,5.4,1.37,.68,'wood')
  bau('Spielhof','Spielhaus mit Klettergriffen','spiel',31.4,54.8,3.1,2.8,2.37,'wood')
  bau('Tiefgarage','Kasseninsel B','automat',-68.4,125.4,2.75,1.38,2.1)
  bau('Tiefgarage','Ladesäulen im Schutzsockel','strom',-43.7,130.9,3.9,.94,1.31)
  umlauf('Drucksaal','Rollenbahn','Vierfarbwerk','presse',8.1,3.76,7.6,2.78,.92,-4.54,6.4)
  bau('Drucksaal','Papierauslauf','band',238.82,240.4,3.12,1.57,.94)
  bau('Papierlager','Bogenstapel im Zwischenlager','papier',177.9,240.3,4.32,1.8,1.54,'wood')
  bau('Marktplatz','Blumenkiosk','markt',86.8,137.6,4.85,2.3,2.32,'wood',0x577d50)
  bau('Lieferhof','Versandkäfig am Retourentor','fracht',314.4,302.5,6.3,2.55,2.37,'metal',0x30555e)
  break
 case 2:
  umlauf('Abflughalle','Schalter','Zollfilter B','kontrolle',12,3.7,7.45,2.64,-.8,-6.2,4.6)
  umlauf('Abflughalle','Fluggastbrücke','Abflugtafel und Gepäckautomat','automat',15.4,2.47,6.65,2.43,1.25,-3.88,6.56)
  for(const seite of ['Nord','Süd']){
   // Treppen liegen jenseits der beiden Schalterinseln.
   W('Schalterseite '+seite,m.umläufe[0].arme[0].at(-1),2.89,'indoor')
   W('Brückenseite '+seite,m.umläufe[1].arme[0].at(-1),2.89,'indoor')
  }
  bau('Schalter','Sperrgepäck','band',-168.2,-67.2,7.8,1.42,1.11)
  for(const [seite,z] of [['Nord',-76.91],['Süd',-47.09]]){
   bau('Galerie '+seite,'Reiseinformation '+seite,'automat',seite==='Nord'?-101:-126,z+Math.sign(z+62)*2.22,2.8,1.07,1.91)
  }
  bau('Galerie Nord','Wartesitze beim Nordfenster','sitzreihe',-130.7,-79.43,6.16,.91,1.18,'metal',0x416381)
  bau('Galerie Nord','Familienbereich','sitzreihe',-112.3,-79.43,4.62,.91,1.18,'metal',0x387568)
  bau('Galerie Nord','Gepäckfächer der Zuschauer','spind',-137.47,-76.79,1.17,4.9,2.11)
  bau('Galerie Nord','Sichtungstisch','kontrolle',-92.46,-75.03,4.37,1.08,1.19)
  bau('Galerie Nord','Grünrand am Fernglas','beet',-132.45,-74.65,3.74,.85,.81,'concrete')
  bau('Galerie Süd','Fensterbank der Besucherterrasse','sitzreihe',-99.24,-44.67,7.7,.91,1.18,'metal',0xa35037)
  bau('Galerie Süd','Sitze vor der Passkontrolle','sitzreihe',-116.3,-44.67,3.85,.91,1.18,'metal',0x416381)
  bau('Galerie Süd','Aussichtsbar','kontrolle',-133.78,-46.91,1.7,4.84,1.23,'metal',0x96523c)
  bau('Galerie Süd','Glasfaserkasten','strom',-88.56,-47.25,1.14,3.6,2.03)
  bau('Galerie Süd','Pflanztrog beim Treppenauge','beet',-96.56,-49.29,4.72,.91,.83,'concrete')
  bau('Frachthangar','Luftfracht ULD 053','fracht',276.9,188.3,5.9,3.4,2.48,'metal',0x778896)
  bau('Standplatz','Bodendienst und Zugdeichseln','strom',150.4,98.7,6.1,2.66,1.51)
  break
 case 3:
  umlauf('Servicehalle','Hebebühnen','Hebebühne mit ausgebautem Motor','motor',11.4,5.2,4.6,2.19,1.18,-3.2,5.7)
  bau('Servicehalle','Schweisskabine','trennwand',2848,11.8,7.3,.26,2.33,'metal',0x8b4430)
  bau('Servicehalle','Ausgabe für Austauschgetriebe','strom',2844,24.3,2.63,3,1.19)
  bau('Reifenmontage','Ersatzräder im Fachgestell','holz',2935,36.6,2.1,5.4,1.65)
  break
 case 4:
  bau('Rosengarten','Schnitthecke zur Remise','hecke',-44.64,-6.2,1.4,5.7,1.86,'wood')
  bau('Pergola','Pflanztrog mit Sitzkante','beet',-51,43.64,6.25,1.17,.83,'concrete')
  bau('Liegewiese','Sichtschutz am Umkleideplatz','holz',-34.1,63.9,.42,4.4,1.94,'wood')
  bau('Gästeplatz','Buchsbaum vor dem Pförtner','hecke',47.36,-22.91,4.6,1.15,1.39,'wood')
  break
 case 5:
  umlauf('Alte Markthalle','Laubengang','Kühltheke der Fischhalle','markt',12.6,3.4,7.85,2.5,-1.35,-7.1,4.5,'wood',0x38646d)
  umlauf('Alte Markthalle','Laderampe','Leergutlager','holz',11.6,3.1,6.3,2.29,1.09,-3.4,5.8,'wood')
  bau('Kornmarkt','Saisonobst','markt',-111,-89,5.2,2.3,2.3,'wood',0xa73827)
  bau('Kornmarkt','Kräuterstand','markt',-92,-100,4.7,2.15,2.36,'wood',0x316251)
  bau('Brückenbogen','Sandsteinwange am Brückenbogen','mauer',17.4,1.35,3.7,.69,1.22,'concrete')
  bau('Hallenstiege','Brückenzoll und Stadtplan','plan',2.23,1.52,3.14,.72,2.38)
  bau('Brückenkopf','Blumen am Widerlager','beet',-.84,12.42,1.37,4.11,.82,'concrete')
  bau('Brückenbogen','Sitzbank am Brückenfeld','sitzreihe',26.22,-1.53,4.62,.91,1.18,'metal',0x3b635c)
  bau('Ufertreppe Brücke','Billettschalter am See','automat',43.8,1.51,3.1,1.15,1.98)
  bau('Geländer','Gelbe Rosen an der Schiffslände','beet',18.39,30.96,6.17,1.24,.85,'concrete')
  bau('Kehrplatz','Schutzsockel neben dem Kiosk','mauer',46.43,19.7,1.34,3.47,1.23,'concrete')
  bau('Kaiweg','Ufersockel an der Schiffslände','mauer',43,29.35,6.1,.72,1.02,'concrete')
  break
 case 6:{
  umlauf('Hallensteg',q=>q.x<2912,'Steuerstand der Laufkatze','strom',8.44,2.57,4.32,2.06,-.88,-4.52,2.88)
  bau('Hallensteg','Gelbe Seilwinde','motor',2937.5,-2.44,4.36,2.38,1.48)
  bau('Hallensteg','Brüstung am Kranauge','mauer',2939,5.5,9.8,.54,1.05,'metal')
  bau('Kaimauer','Schiffsdiesel','motor',2791.85,29.8,3.9,2.4,1.69)
  bau('Transporthof','Material der Hafenwache','fracht',3067.8,78.1,9.1,2.6,2.57,'metal',0x9d4a26)
  // Erst nach dem Aufbau der Empore ergänzen. Die bisherigen Punkt- und
  // Türnummern bleiben bestehen. Die offene Bodenfläche hält den automatisch
  // gezeichneten Sockel unter dem Steg aus dem Durchgang heraus.
  const steg=N.Hallensteg
  const unten=P('Unter dem Hallensteg',steg.x,steg.z,0,5,steg.w,steg.d,false,null,steg.y-.23)
  unten.klang='rotary'
  for(const r of [N.Stegaufgang,N.Abstieg]){
   const ecke=P('',r.x,-4,0,5),gang=P('',steg.x+(r.x<steg.x?-13:13),-4,0,5)
   W(r,ecke,2,'indoor');W(ecke,gang,2,'indoor');W(gang,unten,2,'indoor')
  }
  break
 }
 case 7:
  // Die Felsspur bleibt hinter dem Lastwagen offen. Strassenseitig staffeln
  // Betonschuhe und Gerätekoffer den Vormarsch bis zum Bergungssteg.
  bau('Strassengalerie','Liegen gebliebener Kieskipper','kipper',-188.6,-95,8.5,3.06,2.77)
  bau('Strassengalerie','Gerätemagazin der Felssicherung','fracht',-161.1,-99.2,6.2,2.42,2.46,'metal',0xc28629)
  bau('Strassengalerie','Leitelement Süd','sperre',-179.6,-91.36,5.62,.74,1.07,'concrete')
  bau('Strassengalerie','Bohrschutz','sperre',-153.1,-94.27,4.22,.75,1.22,'concrete')
  bau('Strassengalerie','Trennwand am Bauhof','sperre',-195.3,-99.2,4.8,.7,.96,'concrete')
  bau('Strassengalerie','Druckluftversorgung','motor',-149.7,-101.3,3.85,1.54,1.66)
  bau('Bauhof','Schalung am Stollenportal','holz',-201.3,61.5,6.2,2.16,1.72,'wood')
  bau('Obere Galerie','Bergungscontainer','fracht',212.7,-28.9,5.8,2.48,2.35,'metal',0x486661)
  bau('Wendeplatz','Sicherung der Festungszufahrt','sperre',346.4,-137.22,3.87,.73,1.14,'concrete')
  talbau(m,{P,W})
  bergBau(m)
  schluchtbau(m)
  fundablagen(m)
  break
 case 8:
  umlauf('Druckschleuse','Grossküche','Druckschott mit Handrad','schott',5.15,1.24,5.3,3.35,.76,-3.5,4.85)
  umlauf('Grossküche','Wäscheausgabe','Kühlzelle der Truppenküche','kuehl',7.38,3.3,6.58,2.85,-.95,-5.75,3.97)
  umlauf('Schlaftrakt','Sanität','Spindwand der Nachtschicht','spind',7.5,1.28,7,2.24,1.17,-3.76,6.33)
  bau('Kantine','Rückgabe und Geschirrschleuse','band',-134.4,-110.15,6.7,1.61,1.15)
  bau('Fahrzeughalle','Druckluftstation','motor',-269.15,-150.3,5.2,2.13,1.66)
  bau('Materialgang','Brandschott','schott',-215.1,-72.25,.49,3.87,2.44)
  bau('Schlaftrakt','Abschirmung der Waschplätze','trennwand',-38.1,-60.1,6.22,.24,2.23,'metal',0x647964)
  umlauf('Lift oben','Bergportal','Kavernenausgang','schott',5.65,1.36,3.8,2.85,-.37,-3.6,3.22)
  break
 case 9:
  umlauf('Skiverleih','Skikeller','Rücknahme und Trocknung','holz',6.5,1.4,5,2.06,1.08,-2.9,5,'wood')
  umlauf('Bergstation','Bergperron','Seilbahnantrieb','motor',7.4,4.1,3.43,2.08,-.7,-4,2.7)
  bau('Dorfplatz','Räumkante vor dem Brunnen','schnee',-174.2,55.25,9.5,1.74,1.09,'concrete')
  bau('Dorfplatz','Brennholzlager','holz',-157.4,68.7,5.62,1.7,1.79,'wood')
  bau('Dachgarten','Schutz an der Schneefräse','schnee',541.6,30.3,6,1.72,.91,'concrete')
  break
 case 10:
  umlauf('Westhangar','Rolltor West','Triebwerk auf Wartungsbock','motor',17.5,5.26,7.78,2.81,-1.05,-6.88,5.48)
  umlauf('Westhangar','Werkbucht','Mobile Prüfkabine','kontrolle',14.3,4.15,8.28,3.24,1.12,-4.91,7.32)
  bau('Westhangar','Schwenkschutz am Prüfstand','trennwand',-126.6,-38.68,10.1,.33,2.54,'metal',0x576457)
  bau('Westhangar','Elektrik und Schubumkehr','strom',-141,-16.93,6.77,2.2,1.61)
  bau('Westhangar','Ersatzflügel im Transportgestell','fracht',-114,-13,8.3,2.38,2.25,'metal',0x666744)
  umlauf('Werkbucht','Werkstiege','Düsenprüfstand','motor',8,3.34,4.32,1.96,.53,-3.88,4.26)
  umlauf('Nordhalle','Hofgasse','Materialkontrolle','fracht',12,5,4.7,2.23,-.77,-5.12,3.45)
  break
 case 11:
  bau('Montage','Ausgebautes Kettengetriebe','motor',46,37.95,5.21,1.73,1.68)
  bau('Prüfstand','Messwand','strom',55.45,10.65,4.92,1.2,1.99)
  bau('Kulissenbau','Lackierwand','trennwand',1262.85,-4.6,.27,6.89,2.71,'wood',0x995939)
  bau('Messstrecke','Aufprallkörper','sperre',157.4,36.74,13,.9,1.27,'concrete')
  bau('Innenhof','Überseecontainer','fracht',853,136.55,12.06,2.54,2.59,'metal',0x943f2b)
  bau('Werkallee','Leitungskasten','strom',1038.8,135,6.1,1.24,1.52)
  bau('Waschplatz','Ölabscheider','motor',358,207.3,7.09,2.76,1.68)
  bau('Werkring','Werkleitung und Prüfprogramm','plan',380.25,-32.28,4.3,.89,2.55)
  bau('Werkring','Mulde am Schrottplatz','fracht',338,-69.77,8.39,2.77,1.87,'metal',0xb36432)
  bau('Bahnquerung','Warnwand am Gleiskopf','sperre',533.97,-62.57,6.88,1.07,1.28,'concrete')
  bau('Gegentor','Gleiswartung Süd','strom',507.7,-141,1.47,5.72,2.15)
  bau('Westtor','Prellbock im Ladehof','sperre',769.93,151.99,2.21,10.11,1.33,'concrete')
  bau('Ostring am Containerweg','Fremdspedition','fracht',566,-272,12.13,2.54,2.6,'metal',0x366687)
  bau('Ostring am Containerweg','Zolllager 42','fracht',554,-267.5,2.54,12.13,2.6,'metal',0x8a3d2f)
  bau('Brückenkurve','Schaltschrank Trafostation','strom',901.8,-248.6,7,2.24,2.68)
  bau('Fahrzeuglift','Steuertisch am Lastenschacht','kontrolle',770.1,229.4,5.32,1.68,2.47)
  bau('Nebenstrasse','Rampenbegrenzung Süd','sperre',1201.2,-136,1.47,12.02,1.22,'concrete')
  bau('Glasdach','Ladestation für die Werksflotte','strom',1205.46,-15.36,6.99,1.45,1.84)
  bau('Liefergasse','Verladekante','sperre',1077,-115.4,9.7,.9,1.08,'concrete')
  break
 case 12:
  umlauf('Marktgasse','Passage','Berner Wochenmarkt','markt',7,2.24,5.38,2.45,-.79,-5.4,3.52,'wood',0xa4362b)
  umlauf('Passage','Café','Zeitungskiosk','automat',6.43,2.27,4.2,2.37,.55,-3.2,4.1,'metal',0x3b6458)
  umlauf('Café','Hoftreppe','Kaffeerösterei','kuehl',5.9,2.3,4.18,2.42,-1,-4.48,2.87,'metal',0x8e4732)
  bau('Marktgasse','Sandsteinbrunnen','beet',-102.3,138.2,5.34,1.73,1.03,'concrete')
  bau('Marktgasse','Laubentheken','markt',-78.61,147.2,6.4,2.44,2.28,'wood',0x5c7d54)
  bau('Marktgasse','Bücher im Ausverkauf','holz',-98,150.47,3.9,1.08,1.41,'wood')
  bau('Innenhof','Absatz der Hofmauer','mauer',-3.81,76.05,1.18,9.6,1.27,'concrete')
  bau('Publikumsfoyer','Presseakkreditierung','kontrolle',100,7.77,7.6,2.42,2.24)
  bau('Bühne','Linker Bildflügel','kulisse',15.38,11.7,.52,3.1,2.43,'wood')
  bau('Bühne','Rechter Bildflügel','kulisse',25.4,16.9,.52,2.95,2.29,'wood')
  bau('Dachterrasse','Kabelverteilung','strom',161,7.6,3.1,1.62,1.39)
  break
 }
}
