// Freiwillige Wegauskunft. Keine eigene Fortschrittslogik und kein Karten-Trigger.
export function wegHinweis({op,flags:f,p,stage,transit}){
 if(transit?.kind==='lift')return op==='tower'?'Nach der Glocke sofort links oder rechts hinter einen Kopierer.':'Auf Etage 1 beginnt die rote Kameraleitung.'
 switch(op){
 case 'tower':
  if(!f.ausweis)return 'Am Empfang links hinter die Westloge. Der Ausweis liegt auf der Rückseite.'
  if(!f.negativ)return 'Eine der Seitentreppen hoch. Fach 09 liegt an der Nordwand links neben dem Lift.'
  if(!f.lift)return 'Im Glaslift auf 20 drücken. Nach der Glocke seitlich in Deckung gehen.'
  if(!f.regie)return 'Im Westbüro das Band auf die Reserveleitung legen. Die Kopierer decken den Ausstieg.'
  return p.y<14.9?'Beide Seitentreppen führen aufs Dach.':'An den Lüftern vorbei zum Mast. Stell dort von Studio auf Reserve.'
 case 'depot':
  if(!f.dienstplan)return 'Rechts neben der Werkbank liegt der Schaltplan für die Neun.'
  if(!f.speisung)return 'Im Gleisfeld westlich der Neun die Stromversorgung für das Stellwerk einschalten.'
  if(!f.signal)return 'Über einen der Stege ins Stellwerk. Sperre dort die Ausfahrt.'
  return 'Steig durch eine der offenen Türen ein und zieh im vorderen Wagen die Bremse.'
 case 'port':
  if(!f.zollschein)return 'Hol den Frachtbrief links vom Zollschalter im Schuppen.'
  if(!f.plombenNr)return 'Eine Wache des Zollhofs überwältigen und die Plombe am Container vor der südlichen Kranrampe prüfen.'
  if(!f.kranCode)return 'Gib die Nummer auf der Kranbrücke ein. An beiden Enden führen Rampen hinauf.'
  return f.crane?'Zurück an den Kai. Diana wartet mit dem Beiboot am äusseren Pier.':'In der Glaskanzel die Last mit einem Druck ausklinken.'
 case 'tunnel':
  if(!f.laufzettel)return 'Der Laufzettel liegt am Sortiertisch hinter der ersten Maschine.'
  if(!f.weichenplan)return 'Durchs Tor bei den Wartungsbuchten und über die Postbahn zum Weichenpult.'
  if(!f.verdichter)return 'Überwältige eine Wache der Druckkammer. Der Verdichter steht auf der Galerie über den Kesseln.'
  if(!f.carriage)return 'Fang den roten Wagen ab. Die Kapsel bleibt an der Endstation liegen.'
  return f.freigabe?'Bring die Kapsel zur Rohrpost.':'Bei sechs Bar die Endstation sichern und die Verriegelung am Pult lösen.'
 case 'vault':
  if(!f.eingang)return 'Den Sicherheitscode an der Kapselstelle rechts vom Schalter lesen.'
  if(!f.konto)return 'Durch das breite Portal ins Kontenarchiv. Suche den Eintrag am nördlichen Schreibtisch.'
  if(!f.schliessfach)return 'Durchs Archiv nach Norden, eine Tresorwache überwältigen und Fach 17 öffnen.'
  if(!f.duplicate)return 'Das Doppelbuch fährt durchs Nordtor und bleibt am Schalter im Saal liegen.'
  return f.publish?'Im Südosten des Saals zum Personalausgang.':'Überwältige eine Wache im Kundensaal und lege das Doppelbuch unter die Dokumentenkamera.'
 case 'bahnhof':
  if(!f.billet)return 'Der Gepäckschein steckt im Automaten an der Wand vor dir.'
  if(f.fach)return 'Vom Gleis die linke Rolltreppe hoch. Gib den Beleg am Ausgabepult auf dem Perron ab.'
  if(f.gepaeck)return 'Öffne den Koffer neben dem Prellbock an der Gepäckausgabe von Gleis 2.'
  return f.emilWeg?'Links durch den Dienstweg. Der Wagen fährt westlich der Rolltreppen.':'Der Steg führt über den Pendelzug. Emils Koffer bleibt an Gleis 2 liegen.'
 case 'hotel':
  if(!f.buch)return 'Links im Foyer liegt das Gästebuch auf dem Empfangstresen.'
  if(!f.hotelLift)return 'Zum Glaslift hinter der Réception. Der Einstieg liegt auf der Seeseite.'
  if(p.y<4.95)return 'Nimm die Gästetreppe neben der Réception zurück zur Etage 1.'
  if(!f.linse)return 'Zimmer 107 liegt am Etagenflur. Die Kamera steht auf dem Schreibtisch beim Balkon.'
  if(p.y>=9.95&&p.x>34&&!f.espresso)return 'Die rote Leitung führt zum Empfänger. Hinter dem Vorhang rechts am Dachgarten steht ein Espresso für den Fokus.'
  if(p.y>=9.95)return 'Die rote Kameraleitung führt zum Empfänger am Rand des Dachgartens.'
  if(p.x>17&&p.x<22&&p.z>32)return 'Durch die offene Balkontür neben dem Schreibtisch geht es zur Westtreppe.'
  return f.laraWeg?'Die Personaltür bei 106 ist offen. Dahinter führt die Westtreppe zum Dach.':'Durch die Ostgalerie geht es zur Dachtreppe. In 107 führt eine Balkontür nach Westen.'
 case 'server':
  if(!f.strom)return 'Der Generator steht hinter der Trennwand rechts neben dem Rollwagen.'
  if(!f.kaltA&&!f.kaltB)return 'Schalte an den Tanks einen Kühlring zu. Im Norden geben die Tanks Deckung, im Süden tritt Dampf aus.'
  return f.bankrot?'Dem gelben Notlicht folgen. Links und rechts am Schott vorbei führt die Laderampe zum Lift.':'Der kurze Südring steht unter Dampf. Im Norden schützen die Tanks. Beide Wege führen zum roten Band.'
 case 'zug':
  if(!f.post)return 'Der Frachtschein steckt am grossen Sack vor der Kupplung.'
  if(!f.luke&&p.z<191)return 'Am Sortiertisch rechts im nächsten Wagen steht der Zielcode.'
  if(f.luke&&!f.bremse)return 'Nimm den Innenweg oder das Dach. Steig vor der Zugleitung zur Luftbremse ab.'
  if(f.bremse)return 'Überwältige eine Wache der Zugleitung und sende den Schiffsnamen an Diana.'
  return p.z>191?'Die gelben Brücken führen links und rechts in den nächsten Wagen. Die Kupplung wartet, bis der Übergang frei ist.':'Arbeite dich zur Zugleitung vor. Über das Dach kannst du den Innenraum umgehen.'
 case 'sturm':
  if(!f.stromkai)return 'Schalte zwischen den Containern am Kai den Strom ein.'
  if(!f.ketteA&&!f.kaiRelais&&!f.deckAlarm)return 'Der Kran steht links am Aufgang. An der Fracht östlich vom Hauptschalter lässt sich vorher der Deckruf trennen.'
  if(!f.ketteA)return 'Links vom Aufgang zum Steg lässt sich der Kran auf die Möwe schwenken.'
  if(p.y>9.8&&!f.praege&&!f.bordweste)return f.seefunk?'Auf dem Kartentisch liegt eine Weste. Die Osttreppe führt zum Einzug.':'Beim Ruder liegt der Rücklauf. Auf dem Kartentisch links liegt eine Weste.'
  if(f.praege||f.seefunk)return 'Vom Steuerhaus führt die Osttreppe zurück. Überwältige eine Deckwache und rette das Original aus dem Einzug.'
  if(p.x<42)return 'In Böen geduckt über den bewegten Steg. Hinter dem ersten Container liegt der Windfang.'
  if(p.y>5.15)return 'Durch die Tür zum Steuerhaus. Am Ruder schaltest du den Rücklauf ein.'
  return 'Von der Messe geht es durch den gedeckten Gang zum Notgriff oder über die Aussentreppe zum Steuerhaus.'
 case 'villa':
  if(!f.loge)return 'Das Lieferbuch liegt in der Gartenloge links hinter der Mauer.'
  if(!f.satzkasten&&!f.korrektur&&p.x<30&&p.z<22)return 'Vor der Bücherwand liegt Dianas Korrektur. Wer sie abzeichnet, spart bei Alarm die Zusatzprüfung an der Presse.'
  if(f.satzkasten&&!f.druckLaeuft)return 'Überwältige die Wachen der Privatdruckerei. Dann kannst du die Auflage starten.'
  return f.druckLaeuft?'Bleib bis zur Auslieferung in Deckung oder nimm den ersten Bogen vom Auslagebrett rechts der Presse.':f.presseWeg||f.buchwand?'Im Privatarchiv liegt der Drucksatz östlich der Bücherwand.':'Im Musikzimmer die Bücherwand öffnen. Dahinter führt das grüne Band zur Presse.'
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
