// Spaltenfolge entspricht der Figurenwahl. Im Kampf hat die Warnung Vorrang.
const lines={
  start:['Wer hat die Einkaufsliste verlegt?','Wir machen das vor dem Znacht.','Eine Dose. Vier Verträge. Interessant.','Mein Personal ist eingetroffen.'],
  wave:['Diese Schicht dauert ewig.','Noch eine Runde? Gerne.','Bewegung am Horizont.','Haltet die Lieferwege frei.'],
  weapon:['Passt knapp in die Bauchtasche.','Damit geht es schneller.','Ich teste die Streuung.','Beschaffung genehmigt.'],
  rare:['Fast wie eine zweite Portion.','Den behalte ich.','Gute Qualität für Schrott.','Ein angemessenes Geschenk.'],
  legend:['Das kommt in die gute Schublade.','Jetzt wird es laut.','So etwas findet man nur einmal.','Endlich etwas auf meinem Niveau.'],
  evo:['Garantie ist jetzt wohl weg.','So klingt Fortschritt!','Das Experiment ist geglückt.','Ich ernenne dich zum Dosenwart.'],
  low:['Eine kurze Essenspause?','Noch stehe ich.','Deckung wäre sinnvoll.','Der Betriebsarzt. Sofort.'],
  core:['Das war eine tragende Wand!','Zurück zur Dose!','Wir verlieren das Zentrum.','Meine Sauce ist in Gefahr!'],
  boss:['Der passt durch keine Drehtür.','Na endlich.','Erst das Muster beobachten.','Das ist kein autorisierter Besucher.'],
  bossDown:['Der geht ins Altmetall.','Wer ist der Nächste?','Schwachstelle bestätigt.','Das Gespräch ist beendet.'],
  destroy:['War die Schraube wichtig?','Wer hat das gebaut?','Das Fundament war zu schmal.','Martin. Werkzeug. Jetzt.'],
  win:['Ich bestelle jetzt einen Burger.','Feierabend. Pünktlich.','Die letzte Dose bleibt versiegelt.','Jetzt bitte den kleinen Teller.'],
  loss:['Ich war nur kurz am Kühlschrank.','Wir probieren die andere Flanke.','Nächstes Mal mit Rückweg.','Das hat personelle Konsequenzen.']
}
const replies={
  start:['Nur rasch einkaufen, hiess es.','Ich nehme die erste Schicht.','Ich sehe sechs Wege. Wer deckt die anderen fünf?','Die Dose hat absolute Priorität.'],
  wave:['Kann jemand kurz meine Pommes halten?','Diesmal nehme ich die ganze Reihe.','Sie ändern die Formation.','Die Pause ist hiermit gestrichen.'],
  weapon:['Wo ist die Kindersicherung?','Endlich das richtige Kaliber.','Ich muss das Visier nachstellen.','Geht auf Spesen.'],
  rare:['Hat das jemand bestellt?','Den Fund behalte ich.','Ein brauchbares Einzelstück.','Das Inventar hat sich verbessert.'],
  legend:['Sogar mit Goldrand!','Dafür räume ich ein Fach frei.','Die Seriennummer ist einstellig.','Das gehört in meinen Tresor.'],
  evo:['Das stand so nicht im Handbuch.','Gleich noch einmal!','Die beiden Teile passen doch zusammen.','Die Technikabteilung erhält ein Leckerli.'],
  low:['Ein Pflaster wäre jetzt gut.','Eine Sekunde zum Durchatmen.','Ich brauche Deckung.','Wo bleibt mein Notfallkissen?'],
  core:['Weg von meinem Znacht!','Ich brauche euch an der Dose!','Die hintere Linie bricht.','Hände weg von meinem Vorrat!'],
  boss:['Braucht der zwei Parkplätze?','Dich habe ich gesucht.','Grosses Ziel. Kleine Schwachstelle.','Dafür haben wir keine Bewilligung erteilt.'],
  bossDown:['Kann man den noch eintauschen?','Der Nächste darf kommen.','Ein Treffer am richtigen Ort.','Der Posten ist wieder frei.'],
  destroy:['Das sah im Bauplan stabiler aus.','Wer hat hier den Beton gemischt?','Eine interessante Auslegung von Statik.','Martin, reparier das.'],
  win:['Jetzt fehlt nur noch der Dosenöffner.','Die nächste Runde geht auf Ted.','Der Deckel sitzt noch.','Man serviere.'],
  loss:['Ich hätte die Quittung behalten sollen.','Wir holen uns die Dose zurück.','Ich empfehle einen neuen Anmarschweg.','Dieses Ergebnis wird intern untersucht.']
}
const retorts={
  start:['Riecht noch jemand Rösti?','Ladung drin. Los gehts!','Der Wind kommt von rechts.','Der Napf wartet.'],
  wave:['Schon wieder Lieferverkehr.','Gut. Mir war gerade langweilig.','Ich zähle mehr als vorhin.','Das ist keine ordentliche Schlange.'],
  weapon:['Mit Griff. Sehr praktisch.','Die nehme ich gleich mit.','Mal sehen, wie ruhig sie liegt.','Lieferung quittiert.'],
  rare:['Fast zu schade zum Auspacken.','Genau das hat mir gefehlt.','Guter Zustand, kaum gebraucht.','Für die obere Schublade.'],
  legend:['Meine Fingerabdrücke sind schon drauf.','Dafür hat sich der Umweg gelohnt.','Ungewöhnlich sauber verarbeitet.','Das wird Chefsache.'],
  evo:['Und keine Schraube übrig!','So muss das klingen.','Die Feinabstimmung hat sich gelohnt.','Das Patent läuft auf mich.'],
  low:['Ich spüre meine Knie wieder. Leider.','Haltet mir kurz den Rücken frei.','Mein Rückweg wird knapp.','Ich verlange eine Sitzgelegenheit.'],
  core:['Gleich ist die Küche offen!','Alle zur Mitte!','Sie sind durch die erste Linie.','Rettet wenigstens die Sauce!'],
  boss:['Wie viel Schrott gibt der wohl?','Zeig mir, was du kannst!','Ich suche eine Lücke im Panzer.','Der steht nicht auf der Gästeliste.'],
  bossDown:['Jetzt ist er handlicher.','Das war der grosse?','Das Muster war vorhersehbar.','Ich habe die Lage im Griff.'],
  destroy:['Zum Glück war das kein Mietobjekt.','Da kommt ein stärkerer Turm hin.','Die Flanke ist jetzt offen.','Das ziehe ich vom Lohn ab.'],
  win:['Wer wäscht eigentlich ab?','Kein Kratzer an der Dose.','Ich notiere das als Erfolg.','Ein ausgezeichneter Jahrgang.'],
  loss:['Ich fange diesmal mit einer Mauer an.','Das kann ich besser.','Wir sollten den Plan überarbeiten.','Ich war nur beratend tätig.']
}
export const situations=Object.keys(lines)
const scripts=[lines,replies,retorts]
// Der Funk verwendet seinen eigenen Zähler pro Situation. Wiederholtes Zeichnen,
// Pausen und Laden eines Spielstands dürfen weder Spruch noch Spielzufall ändern.
export function nextLine(s,event){
  const i=situations.indexOf(event)
  if(i<0)return
  s.radioTurns??=Array(situations.length).fill(-1)
  const last=s.radioTurns[i]
  s.radioTurns[i]=last<0?(s.seed>>>0)%scripts.length:(last+1)%scripts.length
}
export function line(s){
  const i=situations.indexOf(s.comment)
  return i<0?'':scripts[Math.max(0,s.radioTurns?.[i]??0)][s.comment][s.char]
}