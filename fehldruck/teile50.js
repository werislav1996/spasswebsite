// Alle Längen in den Modellkoordinaten der Handkamera. Die Düse wird
// auf das gewählte Sprührohr gesteckt und verändert den Austritt mit.
export const duesen50={
 punkt50:['Bündeldüse','Schmaler Strahl für Lücken. 0,85 m breite Schicht, zwei Meter mehr Reichweite.'],
 spalt50:['Schlitzdüse','Breite Schicht von 1,95 m, zwei Meter weniger Reichweite.']
}
export const laenge50=k=>k==='duese'?22:k==='punkt50'?41:k==='spalt50'?14:0
export const breite50=g=>g.zubehoer==='duese'?1.6:g.zubehoer==='punkt50'?.85:g.zubehoer==='spalt50'?1.95:1.2
export const weite50=g=>{
 const basis=g.id==='alpenblick'?198:g.beschlag==='druck'?23:18
 const versatz=g.zubehoer==='punkt50'?2:g.zubehoer==='spalt50'?-2:0
 return basis*(g.barrel==='short'?.92:g.barrel==='long'?1.1:1)+versatz
}
export const rohre50={
 steinwaechter:['Lauf',{
  short:['Kompaktlauf','Schnellerer Anschlag und kürzeres Rohr, etwas weniger Reichweite.'],
  standard:['Serienlauf','Serienlänge und unveränderte Abstimmung.'],
  long:['Langlauf','Mehr Reichweite, langsamer im Anschlag.'],
  heavy:['Schwerer Lauf','Weniger Streuungszuwachs bei Schussfolgen, träger im Anschlag.']
 }],
 gletscher:['Sprührohr',{
  short:['Kurzrohr','Schneller anlegen, weniger Reichweite. Die gewählte Düse bleibt montiert.'],
  standard:['Serienrohr','Ausgewogene Reichweite und Grifflänge.'],
  long:['Langrohr','Grössere Reichweite, langsamer im Anschlag.']
 }],
 metalstorm:['Rohrblock',{
  compact61:['Kurzblock','Vier gekürzte Rohre. Sehr schnell im Anschlag, mit weniger Reichweite und mehr Rückstoss.'],
  short:['Kompaktblock','Kürzeres Rohrbündel mit schnellerem Anschlag und etwas geringerer Reichweite.'],
  standard:['Serienblock','Vier lange Einzelrohre mit getrennten Zündringen.']
 }],
 alpenblick:['Objektivpaar',{
  short:['Kompaktobjektive','Kürzere Tuben für schnelles Anlegen, weniger Erfassungsreichweite.'],
  standard:['Serienobjektive','Zwei gleich lange Tuben mit gerändeltem Frontring.'],
  long:['Fernobjektive','Längere Objektivfassungen für grössere Erfassungsreichweite.']
 }]
}
export const speicher50={
 steinwaechter:{standard:'Gurtkasten',light:'Leichter Gurtkasten',long:'Grosser Gurtkasten',beltDrum:'Gurttrommel'},
 gletscher:{standard:'Drucktank',light:'Kompakttank',long:'Langtank',clear:'Klarsichttank',pack:'Doppeltank',clearPair:'Klarsicht-Doppeltank'},
 metalstorm:{standard:'Vierfachkassette',light:'Kurzkassette',long:'Langkassette',clear:'Klarsichtkassette',extra:'Tiefkassette',clearPair:'Röhrenkassette'},
 alpenblick:{standard:'Kartensatz',light:'Kurzmodul',long:'Kartenmagazin'}
}
