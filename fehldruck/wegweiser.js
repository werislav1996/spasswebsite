// Freiwillige Wegauskunft. Keine eigene Fortschrittslogik und kein Karten-Trigger.
export function wegHinweis({op,flags:f,p,stage,transit}){
 if(transit)return op==='tower'?'Nach der Glocke sofort links oder rechts hinter einen Kopierer.':'Auf Etage 1 beginnt die rote Kameraleitung.'
 switch(op){
 case 'tower':
  if(!f.lift)return p.y<4.9?'Geh über die Loge oder an den Säulen vorbei zu einer der beiden Seitentreppen.':'Durchs Regal oder quer durch den Lesesaal. In der Kabine auf 20 drücken.'
  if(p.y<14.9)return p.z<8?'Hinter den Kopierern kommst du in beide Seitengänge.':'Folge der Bürofront. Beide Treppen führen aufs Dach.'
  return 'An den Lüftern vorbei zum Mast. Stell dort von Studio auf Reserve.'
 case 'depot':return p.y>4?'Im Stellwerk das Ausfahrsignal auf Halt stellen.':f.weiterfahrt?'Die Neun hält in Hardturm. Steig dort ein oder nimm den Steg 09 zum Stellwerk.':'Über die Grube zum vorderen Führerstand. Verpasst du die Neun, nimm den Steg zum Stellwerk.'
 case 'port':return f.crane?'Zurück an den Kai. Diana wartet mit dem Beiboot am äusseren Pier.':'In der Glaskanzel die Last mit einem Druck ausklinken.'
 case 'tunnel':return f.carriage?'Bring die Kapsel zur Rohrpost an der Endstation.':'Am roten Gleis bleiben oder über die Galerie abkürzen. R 17 hält am Ende der Strecke.'
 case 'vault':return f.duplicate?'Das Doppelbuch unter die Dokumentenkamera im Kundensaal legen.':stage===4?'Am Nordtor fährt der Wagen langsam. Du kannst das Buch auch am Schalter abholen.':'Fang den Transport im Gang ab oder nimm im Kundensaal die Übergabe am Nordtor.'
 case 'bahnhof':return f.emilWeg?'Links durch den Dienstweg. Der Wagen fährt westlich der Rolltreppen.':'Der Steg führt über den Pendelzug. Emils Koffer bleibt an Gleis 2 liegen.'
 case 'hotel':
  if(!f.hotelLift)return 'Zum Glaslift hinter der Réception. Der Einstieg liegt auf der Seeseite.'
  if(p.y<4.95)return 'Nimm die Gästetreppe neben der Réception zurück zur Etage 1.'
  if(p.y>=9.95)return 'Die rote Kameraleitung führt zum Empfänger am Rand des Dachgartens.'
  if(p.x>17&&p.x<22&&p.z>32)return 'Durch die offene Balkontür neben dem Schreibtisch geht es zur Westtreppe.'
  return f.laraWeg?'Die Personaltür bei 106 ist offen. Dahinter führt die Westtreppe zum Dach.':'Durch die Ostgalerie geht es zur Dachtreppe. In 107 führt eine Balkontür nach Westen.'
 case 'server':return f.bankrot?'Dem gelben Notlicht folgen. Links und rechts am Schott vorbei führt die Laderampe zum Lift.':'Der kurze Südring steht unter Dampf. Im Norden schützen die Tanks. Beide Wege führen zum roten Band.'
 case 'zug':return p.z>191?'Die gelben Brücken führen links und rechts in den nächsten Wagen. Die Kupplung wartet, bis der Übergang frei ist.':'Arbeite dich zur Zugleitung vor. Über das Dach kannst du den Innenraum umgehen.'
 case 'sturm':
  if(p.x<42)return 'In Böen geduckt über den bewegten Steg. Hinter dem ersten Container liegt der Windfang.'
  if(p.y>5.15)return 'Durch die Tür zum Steuerhaus. Am Ruder schaltest du den Rücklauf ein.'
  return 'Von der Messe geht es durch den gedeckten Gang zum Notgriff oder über die Aussentreppe zum Steuerhaus.'
 case 'villa':return f.druckLaeuft?'Bleib bis zur Auslieferung in Deckung oder nimm den ersten Bogen vom Auslagebrett rechts der Presse.':f.presseWeg||f.buchwand?'Durchs Archiv zur Privatdruckerei. Lege die Gegendarstellung auf.':'Im Musikzimmer die Bücherwand öffnen. Dahinter führt das grüne Band zur Presse.'
 }
 if(!f.call)return 'Am Hoftor ruft der Knopf Diana. Ihr Wagen gibt dir Deckung.'
 if(!f.entry)return 'Hinter der Rampe liegt die Rollenannahme. Am offenen Rolltor kannst du direkt rein.'
 if(stage===2)return 'Haken, Leiter und Nordtreppe führen auf den Steg über der Rotation.'
 if(!f.proof)return 'Im Fotolabor die Maske am Leuchttisch verschieben, bis das ganze Bild erscheint.'
 if(!f.plate)return 'Die freigegebene Druckplatte liegt am Ausgabefach des Labors.'
 if(!f.side&&p.x>=64)return 'Durch Teds Gitter oder über die Osttreppe zum Falzwerk.'
 if(!f.swap)return f.stopped?'Setze die Beweisplatte in den stillstehenden Turm 02 ein.':'An Turm 02 die Presse anhalten. Dort wechselst du die Platte.'
 if(!f.bossDead)return 'Ziel auf die Scharniere des Schilds. Weiche dem Stempel seitlich aus.'
 return f.started?'Durch den Versand zur Strasse. Die fertige Ausgabe liegt am Kiosk.':'Am grünen Schalter die Presse wieder anlaufen lassen.'
}
