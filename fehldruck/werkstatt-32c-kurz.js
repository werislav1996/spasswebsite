// 3.2c · Die Schalter, Beschläge und Anzeigen bleiben bei der jeweiligen
// Waffe. Beide Hände benutzen dieselbe Teilewahl, aber ihren eigenen Takt.
import {wahl} from './werkstatt-32a.js'

export const detailsKurz={
 pistol:wahl('Brückenkontrolle','Glatte Brücke','Laufmarken','Die helle Marke fährt mit dem Schlitten unter dem feststehenden Rahmen hindurch.'),
 compact:wahl('Magazinschacht','Bündig','Trichter mit Rastnase','Die Rastnase gibt den Magazinboden beim Wechsel frei.'),
 eagle:wahl('Schlittenflanke','Satiniert','Schwere Rippen','Der breite, gerippte Einsatz läuft hinter dem festen Laufteil zurück.'),
 g18:wahl('Wahlhebel','Kurz','Verlängerter Hebel','Ein oder mehrere Punkte markieren Einzelfeuer und Dauerfeuer am beweglichen Schalter.'),
 b93:wahl('Klappgriff','Glatt','Gerippte Auflage','Die Griffauflage folgt dem Klappgriff. Drei Felder zeigen den Verlauf der Salve.'),
 c96:wahl('Ladefenster','Stahlkante','Holzwangen','Gemaserte Wangen und ein heller Verschlussring umrahmen den freien Ladespalt.'),
 p08:wahl('Kniehebel','Scheiben','Gelenkbänder','Helle Bänder folgen beiden Winkeln des aufklappenden Kniegelenks.'),
 vp9:wahl('Verschlusskappe','Rund','Gerändelter Ring','Die helle Kerbe macht die Drehung des Handverschlusses sichtbar.'),
 m92:wahl('Schlagstück','Stahl','Ringhahn','Der kontrastierende Ring folgt dem Hahn hinter dem offenen Schlitten.'),
 p210:wahl('Sportvisierung','Flach','Seitliche Visierbrücke','Die Bügel bleiben stehen, während der Schlitten mit seinen hellen Marken zurückläuft.'),
 revolver:wahl('Auswerfer','Glatt','Stern mit Messingrand','Sechs Arme zeigen beim Ausschwenken den Weg des Auswerfers.'),
 sw500:wahl('Trommelrand','Glatt','Fünf Kammerkragen','Fünf helle Kragen fassen die breiten Kammern beim Wechsel mit dem Schnelllader ein.'),
 saa:wahl('Ladeklappe','Blank','Geriffelte Klappe','Die Klappe öffnet sich seitlich. Die Hahnauflage und der Kranz folgen jedem Ladeschritt.'),
 rhino:wahl('Kammerfenster','Füllstreifen','Einzelmarken','Offene und gefüllte Felder zeigen die Belegung der sechs Kammern am tief liegenden Lauf.')
}

export const ankerKurz={
 pistol:[-30,10,-18],compact:[-21,-96,14],eagle:[-33,15,-38],g18:[-32,-10,8],
 b93:[-23,-29,-115],c96:[-23,-7,-81],p08:[-25,19,-27],vp9:[-18,15,41],
 m92:[-10,14,29],p210:[-24,16,-22],revolver:[-37,0,-55],sw500:[-33,3,-68],
 saa:[-24,5,-31],rhino:[-26,0,-61]
}
const nah=(name,art,yaw,pitch,hoehe,ort,tempo,wechsel)=>({name,art,kamera:'detail',yaw,pitch,hoehe,ort,tempo,wechsel})
export const probenKurz={
 pistol:nah('Schlitten unter der Brücke','shot',-1.29,.19,68,[-24,13,-24],.125,'zeitlupe'),
 compact:nah('Magazin mit Restladung','reload',-1.12,-.24,111,[-14,-84,14],1,'taktisch'),
 eagle:nah('Schwerer Schlitten','shot',1.42,.19,99,[20,15,-26],.125,'zeitlupe'),
 g18:nah('Feuerwahl und kurzer Feuerstoss','shot',-1.41,.15,75,[-27,0,-21],.5,'feuerwahl'),
 b93:nah('Klappgriff und Dreiersalve','shot',-1.29,.05,126,[-18,-23,-82],.5,'raffica'),
 c96:nah('Mit Ladestreifen auffüllen','reload',-1.34,.32,147,[-5,35,-52],1,'streifen'),
 p08:nah('Kniegelenk in Zeitlupe','shot',-1.43,.14,91,[-15,32,-22],.125,'zeitlupe'),
 vp9:nah('Verschluss von Hand drehen','shot',-.82,.3,88,[-12,14,33],.5),
 m92:nah('Hahn und offener Schlitten','shot',-1.25,.18,86,[-12,11,20],.125,'zeitlupe'),
 p210:nah('Sportbrücke im Rücklauf','shot',-1.44,.17,68,[-22,17,-23],.125,'zeitlupe'),
 revolver:nah('Auswerferstern und Hülsen','reload',-.68,.28,115,[-43,4,-46],1),
 sw500:nah('Fünf Kammern laden','reload',-.51,.19,107,[-39,0,-45],1),
 saa:nah('Patronen einzeln einsetzen','reload',-1.03,.29,85,[-20,0,-32],1),
 rhino:nah('Sechs Plätze im Schnelllader','reload',-.62,.17,97,[-44,1,-56],1)
}
