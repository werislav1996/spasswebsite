import {nachrichten} from './funk-schicht.js'
import {voices,guardLines,afterWords} from './funk-texte.js'
export const lines={
 ...Object.fromEntries(Object.entries(voices).map(([id,v])=>['crew_'+id,[v]])),
 ...Object.fromEntries(Object.entries(afterWords).map(([id,v])=>['credit_'+id,[v]])),
 ...Object.fromEntries(guardLines.map((text,n)=>['watch7_'+n,[['Wache',text]]])),
 ...Object.fromEntries(Object.entries(nachrichten).map(([id,q])=>['shift_'+id,q])),
 // Zurufe an den tatsächlichen Abzweigungen. Kein Gespräch hält die Bewegung an.
 falzWarnung:[['Lara','Gelber Streifen! Der Stempel löst den Einzug aus.']],
 hofPause:[['Wache','Einen Kaffee für den Pförtner?'],['Wache','Den gibt es erst nach dem Nachruf.']],
 redaktionGlas:[['Lara','Das war die Scheibe vom Chefbüro. Die Rechnung geht an mich.']],
 turmPapier:[['Diana','Jetzt schneit es sogar im Versand. Geh hinter den Bogen durch.']],
 zugangHB:[['Diana','Emil hält den Dienstweg frei. Links an den Schaltern vorbei.']],
 gleisFrei:[['Lara','Der Pendelzug verdeckt die andere Seite. Oben kommst du rüber.']],
 hotelKontakt:[['Lara','Der Portier hat Wort gehalten. Nimm den Westbalkon bei hundertundsieben.']],
 hotelGlas:[['Diana','Am See haben sie wohl keine Türen.']],
 kuehlA:[['Lara','Am Nordring ist die Leitung noch ganz. Bleib hinter den Tanks.']],
 kuehlB:[['Diana','Vorsicht am Südring. Die Leitung über dir ist gerissen.']],
 bandFlucht:[['Lara','Ich habe die Namen. Die Notbeleuchtung führt zur Rampe.']],
 zugTrennt:[['Diana','Sie hängen den Postwagen ab. Rüber zur gelben Brücke!']],
 zugAb:[['Martin','Die Post kommt heute etwas später.']],
 stegBoee:[['Diana','Der Steg schert aus. Bleib in der Mitte.']],
 ruecklauf:[['Lara','Das Siegel kommt wieder hoch. Das Papier ist noch ganz.']],
 villaLeise:[['Diana','Die erste Seite ist durch. Sie haben uns nicht gehört.']],
 villaAlarm:[['Lara','Die Männer aus der Bibliothek kommen. Halt dich hinter der Presse!']],
 villaSicher:[['Diana','Der Weg aus der Bibliothek ist frei. Ich lasse die Auflage laufen.']],
 intro:[['Diana','Martin. Du stehst in der Zeitung.'],['Martin','Diesmal mit Foto?']],
 debt:[['Diana','Er hat die Rentenkasse der Nachtschicht geplündert. Unter den Überweisungen steht dein Name.'],['Martin','Ich unterschreibe nicht mal meine Stundenzettel.']],
 readyVan:[['Diana','Ich warte am Tor. Gib mir ein Zeichen.']],
 van:[['Diana','Verstanden. Hinter mir hast du Deckung.']],
 vanLegacy:[['Diana','Ich nehme ihm das Licht. Hinter mir ist frei.']],
 hook:[['Martin','Durch die Luft kostet es keinen Zuschlag.']],
 blind:[['Lara','Wenn du mich siehst, duck dich.']],
 office:[['Lara','Im Fotolabor. Schau dir den Rand vom Negativ an.']],
 table:[['Lara','Die Kamera lügt nicht. Der Mann mit der Schere schon.']],
 proof:[['Martin','Das bin ja ich aus Pappe. Und Ted aus Plüsch.'],['Lara','Da ist der Originalbeleg. Das Geld ging an seine eigene Firma.'],['Martin','Kannst du mich links etwas schlanker machen?'],['Lara','Raus.']],
 plate:[['Lara','Die Platte ist belichtet. Am Turm null zwei erst die Maschine anhalten.']],
 pa:[['Lara','Achtung, Sicherheitsdienst. Gratiskaffee an der Rollenannahme. Nur solange der Vorrat reicht.']],
 ted:[['Ted','Mrrp.'],['','[Hinter dem Gitter fällt etwas sehr Teures um.]']],
 stop:[['Martin','So still war es hier seit dem Streik nicht mehr.']],
 boss:[['Korrektor','Ich habe deinen Abgang schon gesetzt.'],['Martin','Dann lies noch mal Korrektur.']],
 shield:[['Korrektor','Jetzt gibt es den Stempel!']],
 win:[['Diana','Das Tor ist frei. Lass die Wahrheit laufen.']],
 run:[['Lara','Achtzigtausend Exemplare. Keine weiteren Korrekturen.']],
 end:[['Martin','Ein Exemplar, bitte.'],['Diana','Das sind jetzt achtzigtausend.']],
 kurierNote:[['Diana','Das ist Papas Tasche. Er hat die Briefe sogar sonntags ausgetragen.']],
 prismaNote:[['Lara','Auf dem zweiten Abzug sieht man ihn. Links, hinter der Scheibe.']],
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

 tower1:[['Lara','Martin, das Studio sendet deinen Nachruf. Ich speise die Kopie des Interviews auf der Reserveleitung ein.']],
 towerFake:[['Korrektor','Wir trauern um unseren Mitarbeiter Martin. Er starb heute um fünf.']],
 towerWest:[['Lara','Die Westseite ist dunkel. Hinter den Schreibtischen geht es weiter.']],
 depotWarn:[['Diana','Sie fährt raus! Vorn im anderen Wagen ist die Bremse.']],
 depotWeiter:[['Martin','Nächster Halt, Hardturm. Die Falschmeldung fährt nicht weiter.']],
 depotSpaet:[['Lara','Das Signal greift noch. Oben im Stellwerk!']],
 portWarn:[['Diana','Die Leinen sind los. Pass auf die Last auf!']],
 portFest:[['Lara','Die Platten bleiben hier. Runter zum Südsteg!']],
 portSperre:[['Wache','Südsteg sperren! Quer über die Bucht!']],
 portFall:[['Wache','Die Klinke! Weg da!']],
 tunnelWarn:[['Diana','Postzug von links! In die Nische!']],
 vaultWarn:[['Lara','Der Tresor schliesst. Nimm den Seitengang zum Saal.']],
 vaultRuhe:[['Martin','Einzahlungen links. Ausreden am Schalter gegenüber.']],
 towerPost:[['Wache','Kabine kommt. In Stellung!']],
 tower2:[['Lara','Die Treppe ist weg. Nimm den Lift auf zwanzig.']],
 tower3:[['Diana','Links und rechts stehen Kopierer!']],
 tower4:[['Lara','Die Reserveleitung steht. Leg den Schalter unten am Mast um.']],
 towerFinal:[['Korrektor','Ja, ich habe das Geld aus der Rentenkasse genommen. Das schneiden Sie raus.']],

 depot1:[['Diana','Die Neun rollt schon. Steig ein und zieh die Bremse!']],
 depot2:[['Martin','Über die Grube komme ich an die Türen.']],
 depot3:[['Lara','Vom Stellwerk aus kannst du die Ausfahrt sperren.']],
 depot4:[['Diana','Der Wagen steht am Ausfahrsignal. Jetzt auf Halt!']],
 depotFinal:[['Martin','Endstation. Bitte alle Lügen aussteigen.']],

 port1:[['Lara','Die Platten hängen über dem Kai. Klink sie aus, bevor der Frachter sie mitnimmt.']],
 port2:[['Diana','Über die Rampen im Norden oder Süden kommst du auf die Kranbrücke.']],
 port3:[['Martin','Die Bucht liegt unter mir. Ein Druck genügt.']],
 port4:[['Diana','Ich komme zum Südpier. Durch die Lücke bei den Containern!']],
 portFinal:[['Diana','Halt dich fest!'],['Martin','Noch eine solche Schicht und ich lerne schwimmen.']],

 tunnel1:[['Diana','Die Kapsel ist adressiert. Folge dem Wagen mit der roten Siebzehn.']],
 tunnel2:[['Lara','Die Bahn nimmt den langen Weg. Auf der Galerie kannst du sie überholen.']],
 tunnel3:[['Martin','Die Kapsel geht direkt zur Bank.']],
 tunnel4:[['Diana','Die Kapsel liegt bereit. Ab in die Rohrpost!']],
 tunnelFinal:[['Lara','Kapsel auf Kurs. Nächster Halt, Banktresor!']],

 vault1:[['Lara','Das Doppelbuch ist auf dem Weg in den Kundensaal. Fang den Transport ab.']],
 vault2:[['Diana','Du kannst den Transport auch an der Dokumentenkamera erwarten.']],
 vault3:[['Lara','Die Kunden stehen schon vor der Anzeige.']],
 vault4:[['Martin','Zeit für den richtigen Kontostand.']],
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
