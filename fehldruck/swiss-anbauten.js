import {werkverkehr} from './swiss-thun-ring.js'
import {thunerAblagen} from './swiss-thun-funde.js'
import {feldwege} from './swiss-schattenried-feld.js'
// Die zusätzlichen Verbindungen sind von beiden Seiten begehbar. Der Spieler
// kann statt der Hauptachse durch den Betrieb oder am Hof entlang ausweichen.
import {bernAblagen} from './swiss-bern-funde.js'
export function nebenwege(m,{P,L}){
 const innen=(name,x,z,y,ph,w,d,inventar,seite,h=3.9)=>{
  const r=P(name,x,z,y,ph,w,d,true,null,h)
  r.inventar=inventar
  r.window=seite
  return r
 }
 const draussen=(name,x,z,y,ph,w,d,inventar)=>{
  const r=P(name,x,z,y,ph,w,d)
  r.inventar=inventar
  return r
 }
 function rundgang(zug,w=3.6,art='walk'){
  const nodes=L(zug,w,art)
  m.abstecher.push(nodes)
 }
 m.abstecher=[]
 switch(m.n){
 case 1:
  // Die Eingänge zur Druckerei trennen Materialfluss und Personal.
  innen('Zeitungsverkauf',188,279,4,5,18,11,'tresenN20 regalW21 regalW62 kisteE35 uhrS41','W')
  innen('Abonnementsbüro',211,279,4,5,14,10,'aktenW24 aktenW70 pultS60 stuhlE80 schrankE35','S')
  rundgang('Papierlager|Zeitungsverkauf|Abonnementsbüro|Drucksaal')
  break
 case 2:
  innen('Personalkontrolle',-176,-30,6,2,19,12,'schreibtischW61 stuhlW37 kofferN22 kofferN70 schrankE80','S')
  innen('Pausenraum Crew',-135,-30,6,2,22,14,'kuecheS23 tischreiheS60 regalE70 sofaN19 telefonN78','S')
  innen('Personal-WC',-156,-15,6,2,8,7,'badE36 badE65 waescheS81','E').entry=1.3
  L('Personal-WC|Personalkontrolle',2.4,'walk')
  rundgang('Schalter|Personalkontrolle|Pausenraum Crew|Abflughalle')
  break
 case 3:
  innen('Ersatzteillager',2881,16.5,0,4,22,18,'regalN20 regalN39 regalN70 reifenS17 reifenS42 kisteE63 kisteE30','E',5)
  innen('Reifenmontage',2928,37,0,5,29,23,'werkbankW70 werkbankW31 reifenN46 reifenN78 motorS31 autoE66','E',6)
  rundgang('Servicehalle|Ersatzteillager|Reifenmontage|Anlieferung',5.6)
  break
 case 4:
  innen('Gartenhaus',-36,-15,4,1,10,8,'werkbankS38 regalE45 veloN22 pflanzeS84','W',3.3)
  draussen('Rosenbeet',-46,-19,4,1,9,15,'heckeW32 heckeW74 bankN46 blumenE26 blumenS36')
  rundgang('Garagenrampe|Gartenhaus|Rosenbeet|Rosengarten',2.6)
  innen('Badehaus',-26,42,4,6,11,9,'bankS31 waescheE75 spindW26 spindW70 badN24','S',3.1)
  draussen('Liegewiese',-29,65,0,6,17,13,'bankW50 blumenN18 heckeE32 blumenE79')
  draussen('Bootsanleger',23,75,0,6,12,9,'kisteE22 bankE67 kabelS26')
  rundgang('Poolrand|Badehaus',3)
  rundgang('Badehaus|Liegewiese',2.7,'stairs')
  rundgang('Liegewiese|Badesteg',3)
  rundgang('Bootshaus|Bootsanleger|Badesteg',2.7,'bridge')
  break
 case 5:
  innen('Konditorei',-77,-73,4,2,18,12,'tresenW24 brotS68 tischE31 tischE73 pflanzeN68','W')
  innen('Mehllager',-54,-73,4,3,11,10,'regalN23 regalN56 paletteE60 kisteS75','S')
  rundgang('Kornmarkt|Konditorei|Mehllager|Kopfsteinplatz')
  break
 case 6:
  innen('Segelmacherei',3020,27.5,0,5,31,18,'tischreiheW24 stangeN18 stangeN52 rollenS16 rollenS42 werkbankS74','S',6)
  innen('Packerei',3054,27.5,0,6,21,21,'paletteN23 paletteN62 bandE53 kisteS84 wagenW75','E',6)
  rundgang('Werkzeugraum|Segelmacherei|Packerei|Transporthof',5)
  break
 case 7:
  innen('Streckenposten',-175,-69,12,2,15,11,'steuerW30 telefonS23 schrankE57 tischS74','E',4)
  draussen('Bergungsbucht',-135,-65,12,2,18,11,'sandN22 sandE42 kisteS61 fassW77')
  rundgang('Strassengalerie|Streckenposten|Bergungsbucht',3.4)
  P('Bergungssteg',-129,-81,15,2)
  rundgang('Bergungsbucht|Bergungssteg|Gischt',3,'stairs')
  break
 case 8:
  innen('Stationszimmer',-32,-32,10,3,14,12,'schreibtischW46 aktenW78 schrankE31 badS47','E')
  innen('Behandlung',-12,-32,10,3,15,12,'liegeS33 liegeS70 schrankN33 badE31 wagenN77','S')
  rundgang('Schlaftrakt|Stationszimmer|Behandlung|Sanität',3.2)
  break
 case 9:
  innen('Bergrettung',436,-26,136,3,16,12,'liegeE32 liegeE75 badN63 steuerW23 aktenN26','E')
  innen('Trockenraum',418,-26,136,3,11,10,'skistandN24 skistandN56 skibankS39 spindS77','S').entry=1.9
  rundgang('Bergstation|Bergrettung|Trockenraum|Betriebsraum',3.2)
  break
 case 10:
  innen('Reprografie',104,-41,0,6,25,17,'aktenE27 rollenN28 pultW46','E',5.6)
  innen('Druckvorstufe',161,-41,0,6,22,13,'pultN37 aktenN73 schrankE38 aktenS79','N')
  rundgang('Nordhalle|Reprografie|Druckvorstufe|Hofgasse',4.7)
  feldwege(m,P,L)
  break
 case 11:
  innen('Malersaal',1259,41,6,6,22,17,'kulisseS33 kulisseS72 werkbankE26 fassN51 fassN72','S',6)
  innen('Fundus',1293,41,6,6,25,19,'stangeN24 stangeN63 schrankE27 kisteE60 kulisseS45','E',5)
  werkverkehr(m,P,L)
  thunerAblagen(m)
  break
 case 12:
  innen('Presselounge',95,-20,12,5,24,18,'sofaS26 sofaS68 tischE41 kameraW65 fernseherN51','W',5)
  innen('Maske',126,-20,12,5,14,11,'badN24 badN51 stuhlE33 mantelS77 schrankW25','E')
  rundgang('Publikumsfoyer|Presselounge|Maske|Terrassentreppe')
  bernAblagen(m)
  break
 }
}
