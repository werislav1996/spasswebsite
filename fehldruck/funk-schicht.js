// Schnittfassung für die Aufnahmen. Die erste Stimme gibt jeweils den Weg vor.
export const nachrichten={
 bahnhof:[
  ['Diana','Martin, der Nachtzug ist da. Hol Emils Koffer aus der Gepäckhalle.'],
  ['Lara','Ein falscher Boden. Die Nummer passt zum Schliessfach über dem Perron.'],
  ['Diana','Stell die Weiche um. Ich halte den Zug am zweiten Gleis.'],
  ['Lara','Im Fach liegt ein Zimmerschlüssel. Das Hotel steht gleich am See.'],
  ['Diana','Es steht noch ein Name auf dem Anhänger. Meiner.']
 ],
 hotel:[
  ['Lara','Such im Gästebuch nach Keller. Wer hat für Diana eingecheckt?'],
  ['Diana','Mein Zimmer ist im ersten Stock. Und ich war nie hier.'],
  ['Lara','Die Kamera auf dem Balkon zeigt auf die falsche Seeseite.'],
  ['Diana','Aufs Dach! Da oben kommt das Kabel wieder raus.'],
  ['Lara','Ihre Unterschrift ist gestohlen. Ich habe die Adresse des Rechners.']
 ],
 server:[
  ['Diana','Hier unten kopieren sie die Unterschriften der ganzen Belegschaft.'],
  ['Lara','Öffne beide Kühlkreise. Sonst überhitzen die Laufwerke.'],
  ['Lara','Blau sind die Kopien. Das rote Band enthält die echten Namen.'],
  ['Diana','Bring das Band zur Laderampe. Der Nachtzug fährt gleich wieder ab.'],
  ['Lara','Die zweite Hälfte des Vertrags ist schon unterwegs zum Hafen.']
 ],
 zug:[
  ['Diana','Güterzug vierzig. Ich bin vorn. Du musst durch den Postwagen.'],
  ['Lara','Die Schiebetür klemmt. Geh über das Dach zum nächsten Wagen.'],
  ['Diana','Sie haben die Bremsleitung getrennt. Hol den Druck zurück.'],
  ['Lara','Sieh auf den Frachtbrief. Welches Schiff übernimmt die Ladung?'],
  ['Diana','Die Möwe. Und sie legt bei diesem Wetter tatsächlich ab.']
 ],
 sturm:[
  ['Diana','Die Möwe liegt hinter den Kränen. Mach zuerst den Kai wieder hell.'],
  ['Lara','Der Wind dreht. Löse die Ketten, bevor die Brücke fällt.'],
  ['Diana','Geh über den Steg. Der Frachtbrief gehört dem Verleger persönlich.'],
  ['Lara','Hol das Siegel aus dem Steuerhaus und ruf mich über Schiffsfunk.'],
  ['Diana','Er wartet in seiner Villa. Jetzt haben wir seine Unterschrift.']
 ],
 villa:[
  ['Lara','Wir brauchen das unterschriebene Original aus dem Musikzimmer.'],
  ['Diana','Papa hat dieses Klavier gestimmt. Schau unter den Deckel.'],
  ['Lara','Hinter der Bibliothek geht es weiter. Die Mappe liegt im Tresor.'],
  ['Diana','Eine Unterschrift fehlt noch. Diesmal schreibe ich meinen Namen selbst.'],
  ['Lara','Die Gegendarstellung ist draussen. Martin, ich drucke dich heute nicht noch einmal.']
 ]
}
export function spreche(s,i,emit){
 const [speaker,text]=nachrichten[s.op][i]
 emit({type:'say',speaker,text,interrupt:true})
}
