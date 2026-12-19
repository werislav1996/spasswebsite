import {nachrichten} from './funk-schicht.js'
import {voices,guardLines,afterWords} from './funk-texte.js'
export const lines={
 ...Object.fromEntries(Object.entries(voices).map(([id,v])=>['crew_'+id,[v]])),
 ...Object.fromEntries(Object.entries(afterWords).map(([id,v])=>['credit_'+id,[v]])),
 ...Object.fromEntries(guardLines.map((text,n)=>['watch7_'+n,[['Wache',text]]])),
 ...Object.fromEntries(Object.entries(nachrichten).map(([id,q])=>['shift_'+id,q])),
 intro:[['Diana','Martin. Du stehst in der Zeitung.'],['Martin','Diesmal mit Foto?']],
 debt:[['Diana','Er hat die Rentenkasse der Nachtschicht geplündert. Unter den Überweisungen steht dein Name.'],['Martin','Ich unterschreibe nicht mal meine Stundenzettel.']],
 readyVan:[['Diana','Ich warte am Tor. Gib mir ein Zeichen.']],
 van:[['Diana','Verstanden. Hinter mir hast du Deckung.']],
 vanLegacy:[['Diana','Ich nehme ihm das Licht. Hinter mir ist frei.']],
 key:[['Martin','Die Werkskarte. Jetzt zur Rollenannahme.']],
 hook:[['Martin','Durch die Luft kostet es keinen Zuschlag.']],
 blind:[['Lara','Wenn du mich siehst, duck dich.']],
 office:[['Lara','Im Fotolabor. Schau dir den Rand vom Negativ an.']],
 table:[['Lara','Die Kamera lügt nicht. Der Mann mit der Schere schon.']],
 proof:[['Martin','Das bin ja ich aus Pappe. Und Ted aus Plüsch.'],['Lara','Da ist der Originalbeleg. Das Geld ging an seine eigene Firma.'],['Martin','Kannst du mich links etwas schlanker machen?'],['Lara','Raus.']],
 plate:[['Lara','Die Platte ist belichtet. Am Turm null zwei erst die Maschine anhalten.']],
 pa:[['Lara','Achtung, Sicherheitsdienst. Gratiskaffee an der Rollenannahme. Nur solange der Vorrat reicht.']],
 ted:[['Ted','Mrrp.'],['','[Hinter dem Gitter fällt etwas sehr Teures um.]']],
 jam:[['Martin','Die eigene Todesanzeige verstopft die Lichtschranke.']],
 stop:[['Martin','So still war es hier seit dem Streik nicht mehr.']],
 boss:[['Korrektor','Ich habe deinen Abgang schon gesetzt.'],['Martin','Dann lies noch mal Korrektur.']],
 shield:[['Korrektor','Jetzt gibt es den Stempel!']],
 win:[['Diana','Das Tor ist frei. Lass die Wahrheit laufen.']],
 run:[['Lara','Achtzigtausend Exemplare. Keine weiteren Korrekturen.']],
 end:[['Martin','Ein Exemplar, bitte.'],['Diana','Das sind jetzt achtzigtausend.']],
 kurierNote:[['Diana','Das ist Papas Tasche. Er hat die Briefe sogar sonntags ausgetragen.']],
 prismaNote:[['Lara','Auf dem zweiten Abzug sieht man ihn. Links, hinter der Scheibe.']],
 caseLead:[['Lara','Drei Belege? Bring sie mir. Ich knack den Code.']],
 caseProof:[['Lara','Die Kostenstelle ist der Türcode! Nimm die Wartungstür.'],['Martin','Dann war die Buchhaltung doch für was gut.']],
 tedRoute:[['Martin','Das Gitter ist offen. Wer hat dem Kater einen Schlüssel gegeben?']],
 teamDiana:[['Diana','Ich sichere das Posttor. Nimm den Steg.']],
 afterPaper:[['Lara','Das Kleingedruckte!'],['Martin','Chefredaktion. General Ted.']],

 // Die rote Zweitschrift und die Bildzeile führen zu verschiedenen Ausgaben.
 listAsk:[['Diana','Siehst du den Namen ganz oben? Emil Keller. Mein Vater.'],['Diana','Einunddreissig Jahre fuhr er die Siebzehn. Jetzt stehen da null Franken.']],
 listYes:[['Martin','Ich nehme den Durchschlag mit.'],['Diana','Im Versand steht noch sein alter Tourenstempel.']],
 listNo:[['Martin','Die Liste bleibt hier. Da stehen auch die Adressen drauf.']],
 fotoAsk:[['Lara','Den falschen Ausschnitt habe ich gemacht. Er sagte, es sei eine Übung.'],['Lara','Diesmal kommt mein Name drunter. Wenn du mich lässt.']],
 fotoYes:[['Martin','Hast du einen Stift?'],['Lara','Seit drei Stunden in der Hand.']],
 fotoNo:[['Martin','Wir geben ihm keinen zweiten Namen für einen Nachruf.'],['Lara','Dann unterschreibe ich bei der Einvernahme.']],
 stampAsk:[['Diana','Mein Vater hielt vor jedem Haus, auch wenn nur ein Abo im Wagen lag.'],['Diana','Ich könnte seine Tour noch einmal fahren. Zu allen, die auf der Liste stehen.']],
 stampYes:[['Martin','Dann nimm für ihn die allererste mit.']],
 stampNo:[['Diana','Gut. Die Liste bleibt versiegelt, bis die Schicht hier ist.']],
 tedCopy:[['Martin','Ted, was hast du da im Halsband?'],['Diana','Der rote Durchschlag! Den brauche ich im Versand.']],
 tedBoth:[['Martin','Die zweite Kopie. Mit Pfotenabdruck.'],['Diana','Dann war der Kater schneller als die Hauspost.']],
 tape:[['Korrektor','Streichen Sie die Nachtschicht aus der Liste. Die Leute schlafen um fünf.']],
 tourRun:[['Diana','Tour siebzehn meldet sich zurück. Die erste geht an meinen Vater.']],
 fotoRun:[['Lara','Da läuft mein Name durchs ganze Haus.'],['Martin','Steht dir.']],
 bundRun:[['Lara','Diana, auf Seite zwei sind die Einspruchsfristen.'],['Diana','Ich warte, bis alle unterschrieben haben.']],
 afterTour:[['Diana','Papa hat schon das Licht an.']],
 afterFoto:[['Lara','Mein erstes Titelbild. Ungekürzt.']],
 afterBund:[['Diana','Martin? Die ganze Strasse ist schon wach.']],
 towerNote:[['Lara','Auf dem Band fehlt eine Sekunde. Genau da nennt er die Bank.']],
 depotNote:[['Diana','Das Kinderbillett ist von mir. Papa liess mich vorne mitfahren.']],
 portNote:[['Martin','Unter dem Zollstempel steht Papier. Die Fässer waren nur Tarnung.']],
 tunnelNote:[['Lara','Der Sortierer hat Ada die Briefe am Ende zu Fuss gebracht.']],
 vaultNote:[['Diana','Die Uhr auf dem Beleg gehörte dem Korrektor. Die Krone war abgebrochen.']],

 tower1:[['Diana','Der Turm sendet deinen Nachruf. Hast du den Ausweis?'],['Martin','Für wen? Den Verstorbenen?']],
 tower2:[['Lara','Im Archiv liegt die Tonspur. Der Schnitt ist mit Rotstift markiert.']],
 tower3:[['Diana','Vorsicht, direkt vor der Lifttür!']],
 tower4:[['Lara','Beide Antennen aufs Zentrum. Dann spiel das Original.']],
 towerFinal:[['Korrektor','Ja, ich habe das Geld genommen. Das schneiden Sie raus.']],

 depot1:[['Diana','Sonderkurs neun. Voll mit falschen Zeitungen.'],['Martin','Dann fällt die Fahrt heute aus.']],
 depot2:[['Diana','Die Neun kommt aufs Abstellgleis. Stell beide Weichen um.']],
 depot3:[['Lara','Rauf ins Stellwerk. Die Ausfahrt muss auf Halt.']],
 depot4:[['Diana','Lös die Bremse und trenn die Kupplung. Ich geb dir das Zeichen.']],
 depotFinal:[['Martin','Endstation. Bitte alle Lügen aussteigen.']],

 port1:[['Lara','Im Frachtbrief steht Geschirr.'],['Martin','Seit wann druckt man mit Tellern?']],
 port2:[['Diana','Eine Kiste am Bug, eine am Heck. Markier beide.']],
 port3:[['Martin','Ich nehme die Winde. Sag mir, wenn die Seile straff sind.']],
 port4:[['Diana','Ich komm mit dem Boot. Bring eine Druckprobe mit.']],
 portFinal:[['Diana','Halt dich fest!'],['Martin','Die Probe bleibt trocken!']],

 tunnel1:[['Diana','Die Belege verschwinden unter der Sihlpost.'],['Martin','Ich gehe der Sache auf den Grund.']],
 tunnel2:[['Lara','Die Kennung ist R siebzehn. Verfolg die Belege.']],
 tunnel3:[['Martin','Ich hör die Rohrpost. Da unten arbeitet noch jemand.']],
 tunnel4:[['Diana','Schick die Kapsel ins Bankgewölbe. Wir sehen uns drüben.']],
 tunnelFinal:[['Lara','Kapsel auf Kurs. Nächster Halt, Banktresor!']],

 vault1:[['Lara','Die Bank hat zwei Bücher.'],['Martin','Hoffentlich weiss sie, in welchem mein Geld ist.']],
 vault2:[['Lara','Vergleich die Buchungen. Achte auf die Empfänger.']],
 vault3:[['Diana','Mach eine Aufnahme vom zweiten Buch. Dann versiegeln wir beides.']],
 vault4:[['Martin','Die Nachtschicht wartet. Zeit für den richtigen Kontostand.']],
 vaultFinal:[['Diana','Jetzt können sie ihre Rente zurückfordern.'],['Martin','Alle.']]
}

// Der Index dient auch dem Sprachrenderer. Pro Posten bleibt die gleiche
// Stimme erhalten. Funksprüche mit Antwort entstehen nur bei bestätigter Deckung.
const serviceVoices={
 radio:['Zentrale, hört ihr mich?', 'Zentrale, kommen!', 'Leitstelle, hört ihr mich?'],
 lost:['Wo ist er hin?', 'Kein Sichtkontakt mehr!', 'Jetzt ist er weg!'],
 found:['Da vorne!', 'Ich seh ihn!', 'Da ist er!'],
 down:['Mann am Boden!', 'Hier liegt jemand!', 'Kollege am Boden!'],
 flank:['Ich nehme die andere Seite.', 'Ich geh aussen rum.', 'Ich komme von der Seite.'],
 coverMe:['Gib mir Deckung!', 'Halt ihn auf Abstand!', 'Deck mich!'],
 covering:['Los, ich deck dich!', 'Ich halte ihn auf!', 'Geh schon, ich hab ihn!'],
 rearm:['Hab die Waffe!', 'Ich bin wieder dabei!', 'Waffe gesichert!'],
 evidence:['Hier ist Blut.', 'Blut auf dem Boden!', 'Da ist eine Blutspur.'],
 gateCheck:['Die Tür war doch zu!', 'Wer hat das aufgebrochen?', 'Die Tür ist hin!'],
 damageCheck:['Die Maschine ist hin!', 'Woher kam der Krach?', 'Wer macht hier alles kaputt?'],
 elite:['Für dich ist hier Schluss.', 'Bis hierher und nicht weiter!', 'Jetzt übernehme ich.'],
 eliteBreak:['Dann eben ohne Schutz!', 'Alle auf meine Seite!', 'Schluss mit dem Versteckspiel!']
}
const guards=['Wache','Streife','Wachleiter']
for(const [key,variants] of Object.entries(serviceVoices))
 for(let i=0;i<guards.length;i++)lines[key+(i||'')]=[[guards[i],variants[i]]]
for(let i=0;i<guards.length;i++)
 lines['crossfire'+(i||'')]=[...lines['coverMe'+(i||'')],...lines['covering'+((i+1)%3||'')]]

export function spokenLines(e){
 if(!Object.hasOwn(serviceVoices,e.key)&&e.key!=='crossfire')return lines[e.key]
 const speaker=Number.isInteger(e.actor)?Math.abs(e.actor)%3:0
 if(e.key==='crossfire'&&Number.isInteger(e.partner)){
  const other=Math.abs(e.partner)%3
  if(other!==speaker)return [...lines['coverMe'+(speaker||'')],...lines['covering'+(other||'')]]
 }
 return lines[e.key+(speaker||'')]
}
