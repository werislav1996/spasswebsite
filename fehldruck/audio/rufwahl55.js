// Derselbe Wortlaut geht als Ereignis in Textblase, Film und Ton.
// Die drei ersten Sätze kommen direkt aus der Dienstlogik. Für die
// übrigen entscheidet die Lage der Wache, nicht der Wiedergabezeitpunkt.
export const fest55=['Meine Ohren!', 'Ich kann nicht mehr zielen!', 'Hol mich hier raus!']
const wechsel={
 'Ich hole ihn hier raus!':'Ich zieh ihn zurück!',
 'Er ist in Sicherheit!':'Er ist in Deckung!',
 'Bleib bei mir!':'Schau mich an!',
 'Halt still, ich verbinde dich!':'Ruhig, ich leg den Verband an!',
 'Ich verbinde mich!':'Ich drück die Wunde zu!',
 'Ich sichere dich!':'Ich geb dir Deckung!',
 'Nicht schiessen, ich gebe auf!':'Ich ergebe mich!',
 'Weg hier!':'Ich muss raus!',
 'Ich kann nicht mehr laufen!':'Meine Beine geben nach!',
 'Meine Hand!':'Ich kann nicht mehr greifen!',
 'Mein Knie!':'Mein Knie gibt nach!',
 'Ich krieg keine Luft!':'Ich kann kaum atmen!',
 'Mein Visier!':'Das Glas ist hin!',
 'Die Platte ist durch!':'Die Weste hält nicht mehr!',
 'Ich brenne!':'Meine Jacke brennt!',
 'Weg von den Flammen!':'Zurück, das Feuer greift über!',
 'Lösch die Jacke!':'Jacke aus, schnell!'
}
export const texte55=[...fest55,...Object.values(wechsel)]
export function rufwahl55(e,text){
 if(!Object.hasOwn(wechsel,text))return text
 const schwer=e.hp<=23||e.burn?.stark||e.impact?.posture==='ground'
 const akut=e.impact?.spuren?.length>=2||e.panik53?.schwer
 // Einmal je Szene auswählen. Alle Rollen behalten auch ihre bisherigen
 // Formulierungen. Die zweite Fassung ist bei akutem Bedarf häufiger.
 const takt=Math.round(10*Math.max(0,e.rufZeit52??e.hit??0))
 const wahl=((e.slot??e.id)+(e.generation||0)+takt)%7
 return wahl<(schwer||akut?5:3)?wechsel[text]:text
}
