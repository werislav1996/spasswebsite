// Der erste Abzug und der Abstand zwischen den Händen sind pro Paar
// hinterlegt. Negative Abstände beginnen links. Ein Schritt dauert 1/120 s.
// Name, Abstand, Höhe des Blicks und zweite Vorführung beim taktischen Kit.
const abfolge={
 pistol:['P226 · Schlitten im Wechsel',47,.23,'Beide P226 am Magazinschacht fassen'],
 compact:['P229 · Links vor rechts',-39,.31,'Kurze Griffstücke der P229 nachladen'],
 revolver:['Zwei Hähne nacheinander spannen',72,.49,'Trommeln nacheinander ausschwenken'],
 eagle:['Desert Eagle · Versetzter Rücklauf',-92,.22,'Schwere Pistolen am Griffboden stützen'],
 g18:['Glock 18 · Kurzer Doppeltakt',31,.38,'Kästen der Glock 18 einzeln einsetzen'],
 b93:['Raffica · Zwei Abzugsfolgen',-64,.36,'Raffica am zweiten Schacht abfangen'],
 sw500:['Model 500 · Rückstoss beider Hände',97,.52,'Links und rechts fünf Kammern laden'],
 c96:['C96 · Verschlüsse von oben',-57,.65,'Zwei Mauserkästen von oben laden'],
 mp:['Zwei Maschinenpistolen im Gegentakt',41,.25,'Kästen vor beiden Griffen einsetzen'],
 mp5:['MP5 · Rücklauf aus der Seitenansicht',-45,.32,'Beide MP5 an der Aufnahme führen'],
 uzi:['Mini Uzi · Beide Griffmagazine im Anschlag',35,.12,'Die Uzi-Griffe einzeln füllen'],
 p90:['P90 · Wechsel über den Obermagazinen',-53,.78,'Zwei Obermagazine der P90 einschieben'],
 vector:['Vector · Zwei kurze Rücklaufwege',33,.14,'Die kurzen Vector-Schächte wechseln'],
 mp7:['MP7 · Linke Hand eröffnet',-38,.28,'MP7 · Vom linken zum rechten Griff'],
 bizon:['Bizon · Schnecken unter den Läufen',57,-.16,'Bizon · Beide Schnecken von unten ansetzen'],
 fmg9:['FMG-9 · Abziehen unter den Tragebügeln',-42,.37,'FMG-9 · Wechsel unter den Griffen'],
 mp9:['MP9 · Schneller Handwechsel',30,.41,'MP9 · Übergabe am Griffende'],
 double:['MP-43 · Zwei Laufpaare im Rückstoss',-85,.51,'Beide Laufpaare aufklappen und bestücken'],
 w1887:['Winchester 1887 · Zwei Hebelwege',96,.08,'Patronen nacheinander an beide Ladeklappen führen'],
 hs10:['Model 10B · Linker Anschlag zuerst',-69,.35,'Model 10B · Beide Röhren unter dem Lauf laden'],
 shockwave:['Shockwave · Repetieren im Wechsel',89,.22,'Zwei kurze Röhren der Shockwave laden'],
 p08:['P08 · Zwei Kniegelenke im Auflauf',-55,.66,'P08 · Rastung unter beiden Griffschalen'],
 saa:['Single Action · Vom Hahn zur zweiten Hand',81,.45,'Beide Ladeklappen am Single Action öffnen'],
 m1911:['Colt · Rechte und linke Schlittenbahn',-53,.32,'Colt · Wechsel unter den Griffschalen'],
 vp9:['VP9 · Wiederholen mit der zweiten Hand',105,.49,'VP9 · Abwechselnd am Griff laden'],
 m92:['Beretta · Offene Schlitten im Gegentakt',48,.58,'Beretta · Vom ersten zum zweiten Griffstück'],
 rhino:['Rhino · Zweiter Impuls unter der Trommel',-62,.12,'Zwei tiefliegende Trommeln der Rhino laden'],
 p210:['P210 · Schlittenführung auf beiden Seiten',50,.39,'P210 · Beide Magazinböden bis zur Raste führen'],
 ppsh:['PPSh · Zwei Lochmäntel im Anschlag',-43,.4,'PPSh · Die beiden Magazine von unten anheben'],
 thompson:['Thompson · Zwei kurze Feuerimpulse',56,.29,'Thompson · Schachtwechsel vor beiden Griffen'],
 mp40:['MP 40 · Zwei offene Schachtseiten',-52,.15,'MP 40 · Beide Magazine nacheinander ansetzen'],
 mac10:['MAC-10 · Beide Verschlüsse in Zeitlupe',29,.53,'MAC-10 · Griffmagazine nacheinander lösen'],
 vz61:['Škorpion · Zwei Schlitten unter den Bügeln',-37,.43,'Škorpion · Einsetzen in beide Schächte'],
 cop357:['COP 357 · Zwei Laufblöcke von oben',78,.63],
 lemat:['LeMat · Trommelwechsel im Anschlag',-73,.45],
 gyrojet:['Gyrojet · Zwei Austritte von der Seite',69,.21],
 calico:['Calico · Blick über zwei Wendeln',-43,.74],
 rsh12:['RSh-12 · Zwei tiefe Laufachsen',96,.06],
 judge:['Judge · Trommeln im Rücklauf',-77,.4],
 alien:['Alien · Zwei feste Visierbrücken',45,.68],
 axe:['Henry Axe · Beide Drehhebel von unten',-87,-.15],
 af2011:['AF2011 · Vier Läufe in zwei Takten',69,.57],
 chronos:['Chronos · Zwei Rückläufe aus der Nähe',-53,.26]
}
const sondersitze={
 fmg9:{falte80:'Faltblöcke von beiden Seiten prüfen'},
 w1887:{bogen85:'Beide Doppelbogenhecks unter den Hebeln prüfen'},
 m1911:{wiege80:'Colt · Keilwiegen nebeneinander kippen',offen84:'Colt · Durch beide Bogenfachwerke blicken'},
 m92:{wiege80:'Beretta · Fensterbrücken einzeln anheben',schale84:'Beretta · Paarweise über die Vollschale schwenken'},
 p210:{wiege80:'P210 · Griffbögen seitlich vergleichen',lang84:'P210 · Beide Langbetten nacheinander neigen'},
 thompson:{heck80:'Thompson · Hintere Schächte im Paar prüfen'},
 mac10:{block80:'MAC-10 · Die kurzen Blöcke eindrehen'},
 vz61:{kern80:'Škorpion · Blick unter beide Kerngehäuse'},
 compact:{spant90:'P229 · Beide Spantenschalen aufrichten'},
 sw500:{gabel90:'Model 500 · Beide Trommeln zwischen den Gabeln zeigen'},
 p08:{holz90:'P08 · Beide Langholzrahmen kippen'},
 p90:{keil90:'P90 · Die Keilhecks gegeneinander neigen'},
 ppsh:{heck90:'PPSh · Beide Heckmagazine prüfen'}
}
export const paare92={}
export const abstand92=id=>abfolge[id]?.[1]
for(const [id,[name,versatz,pitch,kit]] of Object.entries(abfolge)){
 const seite=Math.sign(versatz)
 const liste=paare92[id]={}
 function film(teil92,name,art,yaw,pitch,bogen,tempo,wechsel){
  liste[teil92]={teil92,name,art,yaw,pitch,bogen,tempo,wechsel,kamera:'paar'}
 }
 film('none',name,'shot',seite*2.34,pitch,seite*.43,.5,'folge92')
 if(kit)film('kittaktik',kit,'reload',-seite*2.1,pitch*.42-.12,seite*.52,.75,'leer')
 for(const [k,t] of Object.entries(sondersitze[id]??{})){
  film(k,t,'inspect',k==='wiege80'?-2.65:2.16,pitch*.58+.19,k==='wiege80'?.45:-.65,.75)
 }
}
export const titel92=id=>Object.values(paare92[id]??{}).map(q=>q.name)
export const paarprobe92=g=>g.akimbo?paare92[g.id]?.[g.gehaeuse]:undefined
