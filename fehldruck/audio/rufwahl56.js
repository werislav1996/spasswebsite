// Alle Sprecher verwenden dieselbe in der Simulation getroffene Wortwahl.
// Die Tonspur und die Wiederholung lesen nur den tatsächlichen Sprechtext.
import {rufwahl55} from './rufwahl55.js'
const aendern={
 'Schulter getroffen!':'Ich kann den Arm kaum heben!',
 'Meine Hand!':'Mir rutscht die Waffe weg!',
 'Mein Knie!':'Das Knie hält nicht!',
 'Ich krieg keine Luft!':'Ich muss Luft holen!',
 'Mein Visier!':'Ich seh nichts mehr!',
 'Die Platte ist durch!':'Meine Weste ist hin!',
 'Ich kann nicht mehr zielen!':'Ich kann nicht ruhig halten!',
 'Ich kann nicht mehr laufen!':'Ich komm nicht auf die Beine!',
 'Ich kann kaum stehen!':'Ich kipp gleich um!',
 'Ich brauch Hilfe!':'Kann mir jemand helfen?',
 'Hol mich hier raus!':'Zieh mich in Deckung!',
 'Ich brauche Deckung!':'Haltet mir den Rücken frei!',
 'Ich verbinde mich!':'Ich leg einen Verband an!',
 'Ich hole ihn hier raus!':'Ich bring ihn in Sicherheit!',
 'Bleib bei mir!':'Bleib wach, hörst du mich?',
 'Halt still, ich verbinde dich!':'Nicht bewegen, ich helfe dir!',
 'Er ist in Sicherheit!':'Er ist aus der Schusslinie!',
 'Ich sichere dich!':'Ich halte dir den Rücken frei!',
 'Bleib unten!':'Runter mit dem Kopf!',
 'Wir müssen hier weg!':'Los, hier raus!',
 'Ich brenne!':'Meine Kleidung brennt!',
 'Feuer!':'Hilfe, ich brenne!',
 'Weg von den Flammen!':'Vorsicht, es brennt!',
 'Lösch die Jacke!':'Klopf die Flammen aus!',
 'Bleib stehen, ich lösch das!':'Halt an, ich lösch das Feuer!'
}
export const texte56=Object.values(aendern)
export function rufwahl56(e,text){
 if(!Object.hasOwn(aendern,text))return rufwahl55(e,text)
 const akut=e.hp<=23||e.blut51?.stellen54?.length>=2||e.burn?.stark||e.panik53?.schwer
 // Auch ein unverwundeter Helfer kann die neuen Bergungsrufe sprechen.
 const hilfe=e.assisting!=null||e.behandlung!=null||e.hilftBrand!=null
 const ort=e.impact?.last||e.schreckBis!=null||e.burn||hilfe||text==='Bleib unten!'&&e.state==='combat'
 // «Feuer!» ist auch ein allgemeiner Befehl. Der persönliche Hilferuf
 // passt nur bei einem Brand der eigenen Jacke.
 if(!ort||text==='Feuer!'&&!['chest','abdomen'].includes(e.burn?.anchor))return rufwahl55(e,text)
 const t=e.rufZeit52??e.impact?.last?.at??e.behandlung??e.aidUntil??0
 const nr=((e.slot??e.id)*3+(e.generation||0)+Math.round(10*t))%11
 return nr<(akut||hilfe?6:3)?aendern[text]:rufwahl55(e,text)
}
