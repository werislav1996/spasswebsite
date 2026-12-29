import {laufText106} from './werkstatt-106.js'
import {laufText101} from './werkstatt-101.js'
// Die zusätzliche Länge bezieht sich immer auf die originale Front.
// Die zweite Zahl beschreibt den Übergriff der Hülse auf das Serienrohr.
// Die festen Dämpferanschlüsse der VSS bleiben Bestandteil des Modells.
import {wechsel79} from './werkstatt-79.js'
import {wechsel74} from './werkstatt-74.js'
export const lauf70={
 vss:     {rippe70:[31,215],band70:[67,234]},
 lewis:   {rippe70:[49,214],band70:[102,287]},
 dp27:    {rippe70:[38,204],band70:[87,216]},
 m1919:   {rippe70:[41,167],band70:[115,239]},
 bren:    {rippe70:[36,158],band70:[92,243]},
 chauchat:{rippe70:[48,179],band70:[79,211]},
 striker: {rippe70:[26,82],band70:[57,121]}
}
export const wechsel70=k=>Object.hasOwn(laufText106,k)||Object.hasOwn(laufText101,k)||k==='rippe70'||k==='band70'||wechsel74(k)||wechsel79(k)
// Hand und Hülse nutzen dieselbe Wechselphase. Wenn gleichzeitig der
// Vorderschaft oder das Magazin gewechselt wird, führt die Hand dieses Teil.
export function huelsenwechsel70({before,after,griffPhase}){
 return before.barrel!==after.barrel&&(wechsel70(before.barrel)||wechsel70(after.barrel))&&
  before.magazine===after.magazine&&before.muzzle===after.muzzle&&griffPhase==null
}
export const ids70=Object.keys(lauf70)
export const laufText70={
 rippe70:['Kühlrippenlauf','Kurze, abgestufte Kühlrippen. Schneller im Anschlag, dafür mehr Rückstoss.'],
 band70:['Fenstermantel','Ein offener, verlängerter Mantel dämpft den Rückstoss. Der Anschlag dauert länger.']
}
export const rahmen70={
 vss:['mulde70','Kompaktbett','Kurzes Griffbett mit zwei auslaufenden Holzwangen unter dem integrierten Dämpfer.'],
 lewis:['spange70','Offene Kühlspange','Zwei Schellen halten die freiliegenden Kühlstege vor der Telleraufnahme.'],
 dp27:['kufe70','Geteilte Laufwiege','Der tiefe Unterzug und die beiden Dreieckstreben lassen einen freien Blick auf das Rohr.'],
 bren:['sattel70','Kompaktgehäuse · Sattel','Kurze, hochgezogene Holzschalen vor dem Obermagazin und ein seitlicher Tragebogen.'],
 m1919:['steg70','Offener Kastenträger','Eine genietete, oben offene Fachwerkwiege verbindet den Gurtkasten mit dem vorderen Laufbund.'],
 chauchat:['joch70','Zweifaches Holzjoch','Zwei hölzerne Stützbacken am kurzen Vorderbau lassen den Bereich vor dem Halbmondmagazin frei.'],
 striker:['ring70','Kompaktgehäuse · Ringsteg','Ein kurzer oberer Steg fasst die Trommel ein. Seitlich bleiben die Kammern sichtbar.']
}
export const vorne70={
 vss:[156,279,35,-36,22],
 lewis:[285,503,46,-39,48],
 dp27:[311,493,38,-41,37],
 bren:[263,433,36,-37,34],
 m1919:[303,487,42,-40,38],
 chauchat:[266,452,36,-37,34],
 striker:[218,321,36,-17,56]
}
export const profile70={
 bogen70:['Muldenwangen','Zwei geformte Griffschalen mit tiefem Fingereinzug und vorderem Handstopp.'],
 leiter70:['Leitersteg','Offene Längsstege mit querliegenden Griffrippen und einem umlaufenden Abschluss.']
}
// Eigene Kamerafahrt über die jeweiligen Übergänge. Der vorhandene
// Inspektionsablauf übernimmt die Rotation und den Rückweg beim Spulen.
function fahrt(name,y,von,bis,hoehe,yaw,pitch){
 return {name,art:'inspect',kamera:'detail',ort:[-24,y,von],fahrt60:[-22,y,bis],hoehe,yaw,pitch,tempo:.75}
}
export const proben70={
 vss:fahrt('Vom kurzen Holz zum Dämpferbund',-11,-126,-363,148,-1.25,-.29),
 lewis:fahrt('Kühlspange vom Tellerrand aus prüfen',8,-247,-670,196,-1.22,.41),
 dp27:fahrt('Auflagepunkte am geteilten Unterzug',-23,-318,-601,201,-1.24,-.32),
 m1919:fahrt('Durch die offenen Felder am Kastenträger',-18,-266,-631,225,-1.12,-.36),
 bren:fahrt('Griffbogen über dem kurzen Sattel',19,-196,-394,204,1.26,.32),
 chauchat:fahrt('Holzjoch vor dem Halbmondmagazin',-32,-191,-411,171,-1.22,-.31),
 striker:fahrt('Vom Trommelsteg zur Ringfassung',31,-109,-264,176,-1.19,.47)
}
