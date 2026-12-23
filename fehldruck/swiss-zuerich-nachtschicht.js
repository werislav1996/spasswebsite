// Auf demselben Hofpflaster liegen die schnelle Fahrgasse und der gedeckte
// Personalweg. An beiden Enden bleiben die Querverbindungen begehbar.
const blech=0x395455,kalk=0xb5aa91,stahl=0x697b81
// Lichte Durchfahrt zwischen den beiden Gebäudeflügeln. Die geschlossene
// Schranke steht bündig an der Plattenkante des Rangierhofs.
export const ausfahrt={x:291.5,z:224,w:8}
export function nachtwerk(m,{P,L,W,solid}){
 const punkt=(name,x,z,phase=5)=>P(name,x,z,4,phase)
 punkt('Instandhaltung',54,238.85)
 punkt('Werkstattgang',76,238.85)
 punkt('Warenprüfung',94,238.85)
 punkt('Rollenwechsel',114,238.85)
 punkt('Torausfahrt',122,245)
 punkt('Rampenbogen',63,249.9)
 punkt('Fahrgasse',81,249.9)
 punkt('Personalkontrolle',50.99,223)
 punkt('Kontrollspur',46,223)
 punkt('Kontrollbord',49.58,223)
 punkt('Personalschleuse',50.99,228)
 punkt('Ausfahrtsloge',279,241,6)
 punkt('Leergut',293,263,6)
 punkt('Ausgabe',300,286,6)
 L('Werkplatz|Rampenbogen|Fahrgasse|Gewerbehof',5,'walk')
 L('Werkplatz|Instandhaltung|Werkstattgang|Warenprüfung|Rollenwechsel|Torausfahrt|Anlieferung',3.15,'walk')
 W('Warenprüfung','Gewerbehof',3)
 L('Hallentor|Kontrollspur|Kontrollbord|Personalkontrolle|Personalschleuse|Werkplatz',2.1,'walk')
 W('Hofausgang','Ausfahrtsloge',2.1)
 L('Hofausgang|Leergut|Ausgabe|Lieferhof',3.2,'walk')
 // Der Gleisweg bleibt frei. Wer an der Innenseite des beladenen Wagens
 // vorbeigeht, erreicht die Annahme hinter der Gebäudeecke.
 punkt('Altpapierrückgabe',134.1,240.85)
 L('Torausfahrt|Altpapierrückgabe|Anlieferung',1.72,'walk')

 // Jedes grosse Werkstück hat genau einen Baukörper. Individuelle Modelle
 // werden am gleichen Mittelpunkt und mit derselben Grundfläche gezeichnet.
 const bau=(id,x,z,w,h,d,farbe=blech,stil=6,basis=4,modell=false)=>
  solid('sbau',x,basis+h/2,z,w,h,d,stil===17?'concrete':stil===19?'wood':'metal',
   {id,bau:true,farbe,stil,modell,nacht:true})
 const glas=(x,z,w,d,y=5.02,h=1.68)=>solid('sglass',x,y+h/2,z,w,h,d,'glass',{zuerich:'glas'})
 const dach=(id,x,z,w,d,h)=>{
  bau(id,x,z,w,.23,d,blech,6,4+h)
  m.schutz.push({x,z,y:4+h/2,w,d,h,klang:'rotary'})
 }
 // Der Pförtner erreicht die Fahrspur durch den offenen Südabschluss.
 // Der massive Nordgiebel schützt vor der Sichtachse von der Haltestelle.
 dach('Kontrolldach',51.12,217.35,4.72,10.65,3.72)
 bau('Torhaus Nord',51.21,212.46,4.31,3.72,.27,kalk,17)
 bau('Torhaus Ost',53.3,217.435,.24,3.72,10.18,kalk,17)
 bau('Pförtnerfenster',49.17,217.32,.23,1.02,9.54,kalk,17)
 glas(49.17,217.32,.085,9.54)
 bau('Fenstersturz',49.17,217.32,.23,1.02,9.54,kalk,17,6.7)
 bau('Schlüsseltisch',49.73,216.3,.87,.92,4.28,0x866447,19)
 bau('Dienstpforte',49.1,207.74,.24,4.64,5.49,stahl)
 // Am Kontrollbord steht die Wache hinter der Stirnwand der Ausgabe.
 // Die Fahrspur und der Zugang auf der Hofseite bleiben offen.
 bau('Ausweisprüfung',48.14,220.91,2.11,2.28,.21,blech)
 // Die Werkstatt öffnet sich zum Hof und seitlich zum Schichtweg.
 dach('Werkstattdach',65.62,237.1,25.32,8.1,4.44)
 bau('Werkstattrückwand',65.62,233.19,25.32,4.44,.34,kalk,17)
 for(const x of [53.18,64.85,77.92])bau('Werkstattstütze',x,240.93,.27,4.44,.27)
 bau('Werkbank',55.44,233.98,4.26,.96,1.12,0x8e623e,19)
 bau('Walzenlager',69.97,235.4,4.01,1.68,2.74,stahl,6,4,true)
 bau('Reparatur',74.41,235.46,2.17,2.08,2.86,stahl,6,4,true)
 bau('Ladepodest',72,241.06,6.28,.81,2.06,stahl)
 bau('Rampe A',72,245,2.18,2.55,5.7,stahl,6,4,true)
 dach('Hoflaube',99.06,236.31,41.5,13.57,4.44)
 for(const x of [78.54,89,100,109.82,117.28]){
  bau('Stütze an der Traufe',x,242.9,.24,4.44,.24)
  if(x>108)bau('Hallenrückwand',x,233.13,.26,4.44,.28)
 }
 bau('Prüftisch',94,236.22,3.35,1.04,1.24,0x96683d,19)
 bau('Ladeschleuse',102.52,230.53,5.46,.81,1.99,stahl)
 bau('Rampe B',102.52,234.42,2.18,2.55,5.7,stahl,6,4,true)
 bau('Sammelwagen',99.37,234.14,1.27,1.67,.84,stahl,6,4,true)
 bau('Sammelwagen',98.11,232.68,1.27,1.67,.84,stahl,6,4,true)
 bau('Trennwand der Kontrolle',110.5,241.77,10.89,2.12,.32,kalk,17)
 bau('Schleusenfenster',110.5,241.77,10.89,.2,.32,blech,6,7.81)
 glas(110.5,241.77,10.89,.09,6.12,1.69)
 // Übergabezähler vor der geschlossenen Ziegelwand. Die kurze
 // Rückgabebucht steht neben den Schienen und ausserhalb der Fahrgasse.
 bau('Rollenzähler',120.86,237.87,1.28,1.05,3.15,blech)
 bau('Rücknahmewaage',134.76,236.22,4.1,1.38,2.04,blech,6,4,true)
 bau('Altpapierwagen',134.65,243.28,1.06,1.56,1.53,blech,6,4,true)
 dach('Wiegedach',134.76,237.4,6.54,5.78,3.6)
 for(const x of [131.73,137.79])bau('Wiegestütze',x,235.09,.22,3.6,.22)
 // Das Auslegerschild sitzt an der bestehenden Werkstattstütze.
 bau('Wegweiser',49.1,240.93,8.24,.98,.18,blech,6,7.08)

 // Rückseitiger Warenweg um die Ladenpassage und gedeckte Rollenbahn.
 dach('Durchgang zur Annahme',161.5,199.13,16,5.15,3.91)
 for(const x of [154,168.98])for(const z of [196.78,201.5])
  bau('Annahmejoch',x,z,.31,3.91,.31)
 dach('Auslauf',213.27,199,29.54,8.56,4.73)
 dach('Rollenbahndach',225,217.64,8.46,28.72,4.73)
 for(const x of [210.12,220.96,227.86])bau('Nordbinder Auslauf',x,194.95,.28,4.73,.28)
 for(const x of [210.12,220.96])bau('Südbinder Auslauf',x,203.05,.28,4.73,.28)
 for(const x of [220.96,229.04])for(const z of [205,217,231.52])
  bau('Stahlbinder Rollenbahn',x,z,.28,4.73,.28)
 bau('Paketband',213.785,196.23,29.67,.88,1.06,stahl,6,4,true)
 bau('Paketband',228.09,213.94,1.06,.88,34.36,stahl,6,4,true)
 bau('Rollennachschub',200.51,241.62,3.41,1.88,1.68,stahl,6,4,true)
 // Loge, Rücknahme und Ausgabe lassen das breite Tor und den Personalweg
 // sowie den Rangierbogen zum Lieferhof offen.
 dach('Ausfahrtsdach',281.43,236.63,8.88,7.15,3.74)
 for(const z of [233.24,239.98]){
  bau('Ausfahrtsloge',281.36,z,8.36,1.02,.24,kalk,17)
  glas(281.36,z,8.36,.085)
  bau('Logensturz',281.36,z,8.36,1.04,.24,kalk,17,6.7)
 }
 bau('Logenwand',285.53,236.61,.26,3.74,6.8,kalk,17)
 bau('Logentisch',281,239.2,5.93,.93,1.11,0x865c39,19)
 const {x,z,w}=ausfahrt
 solid('swall',x,4.68,z-.11,w,1.36,.22,'metal',
  {id:'Ausfahrtsschranke',bau:true,modell:true,nacht:true})
 dach('Rücknahmedach',301.21,261.25,10.32,16.8,4.8)
 for(const x of [296.38,306.05])for(const z of [253.14,269.36])bau('Rücknahmestütze',x,z,.27,4.8,.27)
 for(let j=0;j<5;j++)bau('Leergutwagen',302.31+j%2*1.31,256.16+j*2.64,1.27,1.67,.84,blech,6,4,true)
 bau('Paketauto',271.5,264.7,2.18,2.55,5.7,stahl,6,4,true)
 dach('Expeditionsdach',311.17,299.01,17.07,12.4,4.45)
 for(const x of [302.91,319.43])for(const z of [293.14,304.87])
  bau('Ausgabestütze',x,z,.23,4.45,.24)
 bau('Zustellwagen',312.17,298.47,1.27,1.249,.84,stahl,6,4,true)
 bau('Ladebrücke',309.05,299.23,1.26,.63,.97,stahl)
}
