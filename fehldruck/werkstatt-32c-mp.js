// 3.2c · Beschläge der 13 Maschinenpistolen und ihre Werkstattproben.
// Die Kameraziele liegen im lokalen Koordinatensystem des Gehäuses.
import {wahl} from './werkstatt-32a.js'

export const detailsMP={
 mp:wahl('Magazinsicherung','Kurzer Hebel','Prüfbügel','Der gerippte Bügel am Magazinschacht schwenkt bei der Kontrolle nach unten.'),
 mp5:wahl('Spannhebel','Schmale Nase','Breite Schlagfläche','Die geriffelte Fläche macht den Abschlag des verriegelten Spannhebels sichtbar.'),
 uzi:wahl('Deckelzug','Flacher Knopf','Seitliche Griffflügel','Zwei kurze Griffflügel folgen dem Spannstück auf dem Deckel.'),
 p90:wahl('Obermagazin','Rauchglas','Sichtstreifen','Im Streifen über dem Gehäuse siehst du die Restladung und den Wechsel zum vollen Magazin.'),
 vector:wahl('Massenschlitten','Offene Führung','Wegskala','Der helle Zeiger fährt bei jedem Schuss des Doppelstosses an der Skala nach unten.'),
 mp7:wahl('Schubkappe','Glatte Kappe','Gummipolster mit Raste','Die Raste löst sich kurz, wenn die gepolsterte Schulterstütze ein- und ausfährt.'),
 bizon:wahl('Schneckenmagazin','Glatter Mantel','Drehkranz','Der helle Strich am Kranz zeigt die Stellung der Schnecke beim Magazinwechsel.'),
 fmg9:wahl('Transportgehäuse','Offene Seiten','Schliessplatten','Beim Prüfen schwenken Schaft, Griff und Magazin zusammen. Die seitlichen Platten schliessen sich darüber.'),
 mp9:wahl('Griffaufnahme','Flacher Riegel','Spannhebel mit Lasche','Die breite Lasche schwenkt aus der Aufnahme des Vordergriffs und rastet wieder ein.'),
 ppsh:wahl('Magazinhalter','Kurze Klinke','Verlängerter Drücker','Der lange Drücker schwenkt beim Entriegeln hinter dem Magazin aus.'),
 thompson:wahl('Spannknopf','Rund','Gerändelter Knauf','Die Rändelung und der helle Ring zeigen den Rücklauf des Spannknopfs.'),
 mac10:wahl('Riemenöse','Einfache Öse','Gewebeschlaufe','Beim Schuss schwingt die Schlaufe unter der Laufmündung verzögert nach.'),
 vz61:wahl('Magazinraste','Flacher Knopf','Gerippte Wippe','Die federnde Wippe am Magazinschacht gibt das gebogene Magazin frei.')
}

export const ankerMP={
 mp:[-32,-35,-88],mp5:[-42,27,-226],uzi:[-24,45,-52],p90:[-24,43,-40],
 vector:[-43,-55,-152],mp7:[-26,-36,183],bizon:[-30,-57,-118],fmg9:[-34,-15,-36],
 mp9:[-38,-29,-143],ppsh:[-30,-39,-68],thompson:[-12,48,-71],mac10:[-30,-35,-133],vz61:[-28,-27,-74]
}
const nah=(name,art,yaw,pitch,hoehe,ort,tempo=1,wechsel)=>({name,art,kamera:'detail',yaw,pitch,hoehe,ort,tempo,wechsel})
export const probenMP={
 mp:nah('Prüfbügel am Magazinschacht','inspect',-1.32,-.24,112,[-21,-45,-93]),
 mp5:nah('HK-Slap nach Leerwechsel','reload',-1.38,.27,151,[-32,16,-166],.5),
 uzi:nah('Deckelzug im Rücklauf','shot',-1.17,.66,89,[-10,37,-38],.125,'zeitlupe'),
 p90:nah('Füllstand im Obermagazin','reload',-1.9,.32,137,[-12,69,-35],1,'taktisch'),
 vector:nah('Massenschlitten beim Doppelstoss','shot',-1.5,.04,115,[-36,-53,-144],.125,'doppelstoss'),
 mp7:nah('Schulterstütze einschieben','inspect',-1.17,.18,144,[-16,-27,71],1,'einschieben'),
 bizon:nah('Schneckenmagazin wechseln','reload',-1.22,-.37,149,[-20,-78,-211],1,'taktisch'),
 fmg9:nah('Zum Koffer zusammenklappen','inspect',-1.44,.15,215,[-12,-54,-12],1,'koffer'),
 mp9:nah('Vordergriff verriegeln','inspect',-1.17,-.34,88,[-23,-33,-142]),
 ppsh:nah('Magazinhalter entriegeln','reload',-.91,-.2,158,[-27,-80,-112]),
 thompson:nah('Rändelknauf im Rücklauf','shot',-1.26,.58,97,[-8,37,-54],.125,'zeitlupe'),
 mac10:nah('Schwingende Halteschlaufe','shot',-1.3,-.17,136,[-18,-68,-133],.5),
 vz61:nah('Magazinwippe lösen','reload',-1.16,-.25,119,[-18,-58,-78],1,'taktisch')
}
