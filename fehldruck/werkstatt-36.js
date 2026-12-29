// Bei Kit II sitzt die Nahkamera auf der linken Wange. Die Mitte kommt
// vom selben Beschlag wie das 3D-Modell. Der Ausschnitt lässt auch den
// angrenzenden Ladeweg oder den ganzen Hub der Mechanik erkennen.
import {anker35} from './werkstatt-35.js'

function nah(name,art,yaw,pitch,hoehe,tempo=1,wechsel){
 return {name,art,kamera:'detail',yaw,pitch,hoehe,tempo,wechsel}
}
const proben={
 // Bei kurzen Impulsen wird die echte Schussfolge verlangsamt. Pump-
 // und Kippwaffen behalten auch die Rückkehr in die Ausgangslage im Bild.
 stg44:nah('Magazinwippe am Bogenmagazin','reload',-1.34,-.19,168,1,'bogen'),
 garand:nah('Clipklinke beim letzten Schuss','shot',-1.43,.33,153,.5,'letzte'),
 mp40:nah('Wippe am langen Magazinschacht','reload',-1.29,-.2,174,1,'taktisch'),
 double:nah('Doppellauf am Gelenk abkippen','reload',-1.61,.19,197),
 w1887:nah('Gelenk des Unterhebels','inspect',-1.19,-.26,148),
 w1897:nah('Schubstange im Rücklauf','shot',-1.73,-.14,239,.5),
 hs10:nah('Feder des Selbstladers','shot',-1.33,.14,116,.125,'zeitlupe'),
 pump:nah('Pumpweg am Schieber','shot',-1.32,-.18,224,.5),
 // Gurte, Teller und Obermagazine. Der kurze Feuerstoss endet am
 // dritten Schuss, auch bei unterschiedlichen Takten der Modelle.
 mg34:nah('Zuführrad am Gurtdeckel','shot',-1.25,.37,139,.5,'gurtstoss'),
 mg42:nah('Gurtgreifer bei hoher Kadenz','shot',-1.59,.19,111,.125,'gurtstoss'),
 m1919:nah('Vorschub unter dem Kastendeckel','shot',-1.71,.32,153,.5,'gurtstoss'),
 m1918:nah('Halter am Kastenmagazin','reload',-1.31,-.22,165,1,'taktisch'),
 dp27:nah('Tellerrand und Mitnehmer','shot',-1.46,.41,184,.5,'gurtstoss'),
 bren:nah('Obermagazin ausklinken','reload',-1.62,.33,189,1,'taktisch'),
 lewis:nah('Vorschubrollen unter dem Teller','shot',-1.29,.34,181,.5,'gurtstoss'),
 rpd:nah('Gurtrad über der Trommel','shot',-1.67,-.07,185,.5,'gurtstoss'),
 pkm:nah('Gurt vom Kasten zur Kralle','shot',-1.36,.22,193,.5,'gurtstoss'),
 chauchat:nah('Füllstand im Halbmondmagazin','reload',-1.43,-.19,217,1,'taktisch'),
 m1911:nah('Magazinknopf und Griffboden','reload',-1.26,-.14,144,.5),
 benelli:nah('Stossdämpfer des Verschlusses','shot',-1.28,.15,126,.125,'zeitlupe'),
 spas:nah('Führungsmantel beim Pumpen','shot',-1.39,-.16,215,.5,'pumpe'),
 striker:nah('Trommel um eine Kammer drehen','shot',-1.75,.21,158,.5),
 shockwave:nah('Kurze Pumpführung im Vorlauf','shot',-1.69,-.16,210,.5),
 gl:nah('Gelenk beim Öffnen des Werfers','reload',-1.3,.23,193),
 sechser:nah('Eine Sechstelumdrehung','shot',-1.21,.18,155,.5),
 mag58:nah('Gurtzug bei drei Schüssen','shot',-1.27,.19,165,.5,'gurtstoss'),
 m60:nah('Transportstern unter dem Gurt','shot',-1.76,.24,171,.5,'gurtstoss'),
 lmg:nah('Greifer an der Gurtzuführung','shot',-1.36,.26,157,.5,'gurtstoss'),
 ksg:nah('Röhren vom Heck aus füllen','reload',-1.63,-.17,190),
 six12:nah('Kassette seitlich entriegeln','reload',-1.74,-.13,201),
 rotation:nah('Trommel aus der Klinke lösen','reload',-1.19,-.24,210,1,'trommel'),
 aa12:nah('Feder über der Doppeltrommel','shot',-1.39,-.12,207,.5,'paarrolle'),
 flare:nah('Signallauf aufklappen','reload',-1.63,.26,131,.5)
}
for(const [id,probe] of Object.entries(proben))probe.ort=anker35[id]
export const proben36=proben
