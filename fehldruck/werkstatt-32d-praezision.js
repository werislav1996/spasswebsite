// Die Aufnahme sitzt am Kit. Das Kameraziel umfasst zusätzlich den
// Bewegungsweg von Kammer, Magazin, Lauf oder Auflage.
import {wahl} from './werkstatt-32a.js'

export const detailsPraezision={
 svd:wahl('Schaftbacke','Feste Auflage','Hubbacke mit Skala','Das Polster lässt sich auf zwei Führungen anheben. Die Kerben zeigen die Höhe.'),
 m14ebr:wahl('Chassis','Kurze Seitenwange','Längsschlitten','Am seitlichen Auszug fährt die gerippte Rasttaste über die Stellmarken.'),
 sg550sn:wahl('Heckauflage','Glatte Unterseite','Klappbare Heckstütze','Beim Prüfen schwenkt die hintere Auflage aus und der gummierte Fuss fährt aus.'),
 rifle:wahl('Präzisionschassis','Offene Kammer','Kammerführung','Der helle Mitnehmer am Verschluss gleitet über die geteilte Schiene des Chassis.'),
 fern:wahl('Wangenauflage','Festes Polster','Absenkbare Backe','Beim Repetieren senkt sich das Polster mit dem seitlichen Stellrad unter die Kammerbahn.'),
 m82:wahl('Laufmantel','Glatter Bund','Rücklauffenster','Der markierte Laufbund fährt unter dem gelochten Schutzbügel zurück und federt wieder vor.'),
 vss:wahl('Dämpferverkleidung','Freiliegende Ringe','Geteilter Hitzeschild','Die gelochte Aussenschale schwenkt zur Kontrolle vom integrierten Dämpfer weg.'),
 s18:wahl('Seitenschacht','Flache Sperre','Doppelhebel','Der Hebel gibt das seitliche Magazin frei. Beim Einsetzen schnellen beide Klinken in die Aufnahme.'),
 k31:wahl('Geradezuggriff','Glatte Griffrolle','Geriffelte Griffrolle','Die beiden Griffhälften und der helle Mittelsteg folgen dem geraden Weg der Kammer.'),
 wa2000:wahl('Griffschale','Glatte Flanke','Nussbaum mit Daumenauflage','Beim Prüfen schwenkt die eingelassene Daumenauflage aus der gemaserten Griffschale.'),
 mosin:wahl('Systembett','Offene Bettung','Chassis mit Spannzeiger','Die Zeigernase am Kammergriff dreht aus dem Chassis und läuft mit dem Verschluss zurück.'),
 m95:wahl('Magazinschacht','Flacher Rand','Hinterer Einführtrichter','Die federnde Sperre am hinteren Schacht rastet ein, bevor sich der Kammergriff bewegt.')
}

export const ankerPraezision={
 svd:[-32,25,139],m14ebr:[-38,-7,104],sg550sn:[-31,-87,228],
 rifle:[39,0,-43],fern:[-36,24,147],m82:[-33,14,-612],
 vss:[-29,6,-403],s18:[-62,54,-124],k31:[51,16,-16],
 wa2000:[-43,-30,9],mosin:[31,0,-25],m95:[-43,-47,108]
}

const nah=(name,art,yaw,pitch,hoehe,ort,tempo=1,wechsel)=>({name,art,kamera:'detail',yaw,pitch,hoehe,ort,tempo,wechsel})
export const probenPraezision={
 svd:nah('Schaftbacke anheben','inspect',-1.26,.23,155,[-22,17,139],1,'schaftprobe'),
 m14ebr:nah('Auszug am EBR-Chassis','inspect',-1.79,-.14,144,[-27,-10,132],1,'schaftprobe'),
 sg550sn:nah('Heckstütze ausklappen','inspect',-1.18,-.24,200,[-14,-55,194],1,'schaftprobe'),
 rifle:nah('Kammerweg im Präzisionschassis','shot',1.41,.33,189,[28,11,-5],.5),
 fern:nah('Wangenauflage und Verschluss','shot',-1.03,.38,182,[-21,17,105],.5,'schaftprobe'),
 m82:nah('Kurzer Laufrücklauf in Zeitlupe','shot',-1.45,.36,147,[-16,6,-618],.125,'zeitlupe'),
 vss:nah('Hitzeschild am Integraldämpfer','inspect',-1.29,.32,142,[-21,8,-404]),
 s18:nah('Seitenmagazin entriegeln','reload',-2.14,.77,240,[-103,16,-124]),
 k31:nah('Geradezug in Zeitlupe','shot',1.28,.33,150,[43,18,36],.5),
 wa2000:nah('Daumenauflage ausschwenken','inspect',-1.18,-.25,136,[-36,-37,13]),
 mosin:nah('Kammergriff drehen und zurückziehen','shot',1.24,.48,169,[27,7,8],.5),
 m95:nah('Magazin hinter dem Griff wechseln','reload',1.34,-.13,225,[30,-29,116])
}
