// 3.2d · Zusatzteile der zwölf Gewehre, Griffpunkte und Ausschnitte der Handkamera.
import {wahl} from './werkstatt-32a.js'

export const detailsGewehre={
 akm:wahl('Handschutz','Glatte Schale','Lamellen mit Verschlussfenster','Die Rippen enden an der offenen Führung. Die helle Nase läuft mit dem Verschlussträger zurück.'),
 lever:wahl('Unterhebel','Runde Schlaufe','Breiter Hebelschuh','Zwei verschraubte Wangen und eine gerippte Unterseite folgen dem Hebel über den ganzen Bogen.'),
 aug:wahl('Optikgehäuse','Serienbrücke','Flankenbrücke mit Magazinwippe','Die flache Brücke fasst die Optik ein. Am hinteren Schacht gibt die breite Wippe das Magazin frei.'),
 famas:wahl('Tragegriff','Glatter Bügel','Lochbügel mit Stützenlager','Am vorderen Ende des offenen Tragegriffs schwenken die Stützen aus. Die Vorführung verwendet das Zweibein.'),
 g36c:wahl('Visierschiene','Glatte Aufnahme','Flache Schiene mit Klappraste','Die kurze Raste am hinteren Ende der Schiene gibt den Klappschaft für den seitlichen Schwenk frei.'),
 stgw57:wahl('Handschutz','Geschlossener Mantel','Lochmantel mit Gelenkschellen','Die Manschetten an den Stützfüssen drehen sich mit den Beinen. Die Vorführung verwendet das Zweibein.'),
 g11:wahl('Kammerabdeckung','Geschlossene Flanke','Sichtfenster der Drehkammer','Hinter dem blauen Sichtfenster zeigt die helle Kammermarke die einzelnen Takte der Dreiersalve.'),
 fal:wahl('Handschutz','Glatte Flanke','Rippen mit breitem Verschlussfang','Die Griffrippen lassen die Wippe hinter dem Magazinschacht frei. Beim Leerwechsel gibt sie den Verschluss frei.'),
 an94:wahl('Rücklaufgehäuse','Geschlossene Schale','Fenster mit Wegmarken','Zwei helle Marken laufen mit der beweglichen Gruppe unter der feststehenden Haube zurück.'),
 g3:wahl('Schäftung','Flache Wange','Profilwange mit Schlagkappe','Zur gepolsterten Wange kommt eine gerippte Kappe. Sie folgt dem Spannhebel beim Abschlag.'),
 sg553:wahl('Vorderschaft','Durchgehende Rippen','Kompaktschale mit Fangklinke','Die Klinke an der kurzen Schale nimmt den seitlich angeklappten Schaft auf.'),
 sks:wahl('Chassis','Offene Führung','Ladebrücke mit Federbacken','Die beiden Backen der Ladebrücke führen den Ladestreifen von oben. Die Vorführung verwendet den festen Magazinkasten.')
}

export const ankerGewehre={
 akm:[-44,2,-243],lever:[-16,-127,14],aug:[-26,68,-62],famas:[-41,45,-216],
 g36c:[-32,49,19],stgw57:[-44,1,-451],g11:[-65,-4,-146],fal:[-43,-33,-70],
 an94:[-54,2,-194],g3:[-59,19,-281],sg553:[-40,-4,-201],sks:[-34,23,-118]
}
const nah=(name,art,yaw,pitch,hoehe,ort,tempo=1,wechsel)=>({name,art,kamera:'detail',yaw,pitch,hoehe,ort,tempo,wechsel})
export const probenGewehre={
 akm:nah('Verschlussträger im Rücklauf','shot',1.37,.24,120,[32,6,-165],.125,'zeitlupe'),
 lever:nah('Unterhebel im Bogen','shot',-1.48,-.12,162,[0,-72,-67],.5),
 aug:nah('Magazinwechsel hinter dem Griff','reload',1.37,-.14,166,[21,-41,82],1,'taktisch'),
 famas:nah('Zweibein am Tragegriff','inspect',-1.22,.16,207,[0,-65,-108],1,'stuetzen'),
 g36c:nah('Klappschaft an der Schiene','inspect',1.35,.74,238,[54,4,12],1,'klappschaft'),
 stgw57:nah('Stützfüsse am Lochmantel','inspect',-1.16,-.14,185,[0,-101,-575],1,'stuetzen'),
 g11:nah('Drehkammer in der Dreiersalve','shot',-1.46,.09,78,[-50,0,-135],.125,'drehkammer'),
 fal:nah('Verschlussfang beim Leerwechsel','reload',-1.23,-.09,142,[-26,-21,-121]),
 an94:nah('Rücklauf beim Doppelstoss','shot',-1.42,.1,108,[-37,2,-181],.125,'doppelstoss'),
 g3:nah('HK-Slap am Spannrohr','reload',-1.42,.46,130,[-42,20,-222],.5),
 sg553:nah('Klappschaft an der Fangklinke','inspect',1.76,.5,246,[39,-4,-32],1,'klappschaft'),
 sks:nah('Ladestreifen in der Ladebrücke','reload',1.29,.46,141,[9,42,-118],1,'ladestreifen')
}
