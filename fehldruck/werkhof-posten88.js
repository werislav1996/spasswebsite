// Fluggeschwindigkeit und Ladedauer sind Spielwerte. Ein Nachladezyklus
// verbraucht keinen separaten Vorrat, nur abgefeuerte Patronen zählen.
const turm=(name,zeichen,preis,ab,radius,vorrat,takt,schaden,info,profil)=>({
 name,zeichen,preis,ab,radius,vorrat,takt,schaden,limit:3,strom:!profil.mobil,optik:!profil.luft,
 einheit:profil.lenkung?'Raketen':profil.spreng?'Granaten':'Schuss',...profil,
 info:info+(profil.luft?' Nur Flugziele.':' Übernahme mit F oder in der Leitstelle.')+
 (profil.mobil?' Besatzung beschleunigt den Betrieb.':' Benötigt Strom.')
})
const dienst=(name,zeichen,preis,ab,radius,vorrat,takt,einheit,info,strom=true)=>({
 name,zeichen,preis,ab,radius,vorrat,takt,einheit,strom,info:info+(strom?' Benötigt Strom.':''),limit:3})
const sperre=(name,zeichen,preis,ab,höhe,vorrat,kurz,info)=>({
 name,zeichen,preis,ab,höhe,vorrat,kurz,info,radius:1.1,einheit:'Halt',limit:6})
export const posten88={
 mk19:turm('Mk 19','Ⅲ',17200,16,88,112,.37,302,'Automatischer Granatwerfer mit weiter Splitterwirkung.',{serie:8,spreng:4.6,bogen:46,rohr:.96,achse:1.47}),
 ags30:turm('AGS-30','Ⅳ',15800,16,76,145,.24,226,'Leichte Granatmaschinenwaffe mit kurzen Feuerpausen.',{serie:12,spreng:3.6,bogen:53,rohr:.86,achse:1.31}),
 vulcan:turm('M61 Vulcan','ϟ',25200,17,112,1520,.034,146,'Sechs rotierende Läufe. Kurzer Vorlauf vor der ersten Salve.',{serie:66,rotor:true,rohr:1.93,achse:1.69}),
 oerlikon:turm('Oerlikon 35 mm','Θ',23700,17,141,328,.18,314,'Zwei Kanonen feuern abwechselnd Sprengpatronen.',{serie:16,spreng:3.8,rohr:2.13,achse:1.95}),
 l118:turm('L118','Ⅼ',26300,16,158,62,1.93,810,'Leichte Feldhaubitze. Steiler Geschossbogen über niedrige Deckung.',{spreng:8.5,bogen:42,serie:3,rohr:2.1,achse:1.52}),
 m777:turm('M777','Ⅶ',34800,17,197,48,3.26,1390,'Schwere Feldhaubitze mit grossem Wirkungsbereich.',{spreng:12.6,bogen:58,serie:1,rohr:2.52,achse:1.65}),
 m109:turm('M109','Ⅸ',47200,18,177,55,2.94,1180,'Geschützte Kettenhaubitze mit automatischem Nachladen.',{spreng:11.5,bogen:59,mobil:.96,panzer:1550,serie:2,rohr:2.26,achse:1.53}),
 caesar:turm('CAESAR','Ⅽ',43800,18,190,46,2.46,1040,'Radhaubitze mit schnellem Stellungswechsel.',{spreng:10.8,bogen:62,mobil:1.32,panzer:920,serie:2,rohr:2.48,achse:1.61}),
 phalanx:turm('Phalanx C-RAM','◉',28200,16,127,1150,.047,167,'Radar und Rotationskanone mit langer Feuerfolge.',{luft:true,rotor:true,serie:58,rohr:1.77,achse:1.86}),
 nasams:turm('NASAMS','↟',31600,17,191,40,1.13,1140,'Sechsfachstarter gegen schnelle Angriffsgruppen.',{luft:true,lenkung:132,splitter:5.6,rohr:1.14,achse:1.63}),
 patriot:turm('Patriot','⇑',53600,18,264,21,2.76,2290,'Vier grosse Startbehälter. Weitreichende Abfangraketen.',{luft:true,lenkung:173,splitter:8.4,rohr:1.42,achse:1.98,limit:2}),
 iris:turm('IRIS-T SLM','⇡',42600,18,222,34,1.46,1550,'Kompakte Achtfachbatterie mit schneller Zielverfolgung.',{luft:true,lenkung:197,splitter:6.6,rohr:1.25,achse:1.85}),
 abrams:turm('M1A2 Abrams','◆',57400,18,164,85,1.92,1260,'Schwerer Kampfpanzer mit hoher Frontpanzerung.',{mobil:1.4,panzer:2780,spreng:8.5,serie:1,rohr:2.32,achse:1.47}),
 leopard:turm('Leopard 2A7','◇',54800,18,174,76,1.67,1150,'Kampfpanzer mit langer Glattrohrkanone.',{mobil:1.62,panzer:2450,spreng:7.8,serie:1,rohr:2.48,achse:1.42}),
 bradley:turm('M2 Bradley','◈',35400,17,126,370,.216,275,'Gepanzerte Kettenplattform mit 25-mm-Maschinenkanone.',{mobil:1.84,panzer:1630,spreng:3.2,serie:19,rohr:1.52,achse:1.71}),
 stryker:turm('Stryker','◊',25500,16,113,820,.096,142,'Schnelles achträdriges Infanteriefahrzeug mit schwerem MG.',{mobil:2.52,panzer:1220,serie:28,rohr:1.18,achse:1.69}),
 fahrzeugdepot:dienst('Fahrzeugdepot','▧',12400,16,42,60,2.4,'Kisten','Versorgt zuerst das Fahrzeug mit dem geringsten Munitionsanteil.'),
 drohnenhangar:dienst('Drohnenhangar','✣',18200,17,86,60,3.5,'Starts','Eine Aufklärungsdrohne markiert feindliche Gruppen hinter Deckung.'),
 kran:dienst('Reparaturkran','⌐',14300,16,19,52,2.9,'Reparaturen','Hebt ausgefallene Fahrzeuge an oder repariert schwer beschädigte Deckungen.'),
 umspann:dienst('Umspannstation','Ϟ',17700,17,32,72,2,'Impulse','Überbrückt Netzausfälle für Stellungen im Umkreis. Abgeschaltete Stromkreise bleiben aus.',false),
 drehbruecke:sperre('Panzerdrehbrücke','↻',6200,16,1.61,2700,'Drehbrücke','Gesperrt als Stahlriegel. F schwenkt die Fahrplatte in den Durchgang.'),
 schutzwand:sperre('Versenkbare Schutzwand','▥',6450,16,2.56,3200,'Schutzwand','Versenkt die Panzersegmente mit F im Boden. Schützt im ausgefahrenen Zustand vor Beschuss.'),
 wachtturm:dienst('Beobachtungsturm','⌂',14100,17,131,160,1.55,'Meldungen','Erhöhte Rundumsicht. Markiert sichtbare Ziele und stoppt feindliche Saboteure.',false),
 unterstand:{...sperre('Gepanzerter Mannschaftsunterstand','▣',12600,18,2.09,3650,'Unterstand','Schützt Verbündete und versorgt sie hinter der Deckung mit Verbänden und Munition.'),takt:2.1,radius:8}
}
export const klang88=art=>'hof'+art[0].toUpperCase()+art.slice(1)+'88'
