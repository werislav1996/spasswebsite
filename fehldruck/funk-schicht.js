// Schnittfassung für die Aufnahmen. Die erste Stimme gibt jeweils den Weg vor.
export const nachrichten={
 bahnhof:[
  ['Diana','Emils Gepäck ist auf dem roten Wagen. Er rollt zum Nachtzug.'],
  ['Lara','Westlich der Rolltreppen. Schau nach dem roten Lederkoffer.'],
  ['Diana','Wenn du ihn verpasst, warte an der Ausgabe bei Gleis zwei.'],
  ['Lara','Keller, Emil. Der Anhänger trägt den Stempel vom Seehotel.'],
  ['Diana','Es steht noch ein Name auf dem Anhänger. Meiner.']
 ],
 hotel:[
  ['Lara','Über dem Glaslift läuft ein rotes Kabel. Das gehört zur Kamera.'],
  ['Diana','Zimmer hundertundsieben. Auf dem Beleg steht mein Name. Ich war nie hier.'],
  ['Lara','Das Signal geht über den Balkon. Beide Leitungen führen aufs Dach.'],
  ['Diana','Da ist der Empfänger. Wer schaut uns da zu?'],
  ['Lara','Ihre Unterschrift ist gestohlen. Ich habe die Adresse des Rechners.']
 ],
 server:[
  ['Diana','Hier unten kopieren sie die Unterschriften der ganzen Belegschaft.'],
  ['Lara','Beide Kühlringe führen zum Bandarchiv. Bleib bei den Rohren.'],
  ['Lara','Blau sind die Kopien. Das rote Band enthält die echten Namen.'],
  ['Diana','Laufwerk null vier. Zieh das rote Band ab.'],
  ['Lara','Die zweite Hälfte des Vertrags ist schon unterwegs zum Hafen.']
 ],
 zug:[
  ['Diana','Güterzug vierzig. Ich bin vorn. Du musst durch den Postwagen.'],
  ['Lara','Unter dem Dach gibt es zwei schmale Gänge zwischen den Kisten.'],
  ['Diana','Die Zugleitung ist ganz vorne. Da liegt der Frachtbrief am Funkgerät.'],
  ['Lara','Sieh auf den Frachtbrief. Welches Schiff übernimmt die Ladung?'],
  ['Diana','Die Möwe. Und sie legt bei diesem Wetter tatsächlich ab.']
 ],
 sturm:[
  ['Diana','Die Möwe liegt hinter den Kränen. Sie vernichten das Original.'],
  ['Lara','Über den Steg. An Deck siehst du den roten Notgriff.'],
  ['Diana','Du kannst die Walzen auch vom Steuerhaus aus zurückdrehen.'],
  ['Lara','Der Prägestempel klemmt im Einzug. Zieh das Original raus!'],
  ['Diana','Er wartet in seiner Villa. Jetzt haben wir seine Unterschrift.']
 ],
 villa:[
  ['Lara','Dianas Gegendarstellung liegt auf der Presse. Durchs Archiv oder die Bibliothek.'],
  ['Diana','Papa hat dieses Klavier gestimmt. Gegenüber ist die verschiebbare Bücherwand.'],
  ['Lara','Das grüne Band am Boden führt zur Privatdruckerei.'],
  ['Diana','Eine Unterschrift fehlt noch. Diesmal schreibe ich meinen Namen selbst.'],
  ['Lara','Die Gegendarstellung ist draussen. Martin, ich drucke dich heute nicht noch einmal.']
 ]
}
export function spreche(s,i,emit){
 const [speaker,text]=nachrichten[s.op][i]
 emit({type:'say',speaker,text,interrupt:true})
}
