// Die Planansicht und die Ausrüstungshinweise verwenden dieselben Knoten
// und Ablagen wie die Simulation. Kein neuer Auftrag oder HUD-Pin.
const abschnitte={
 1:['Buchbinderei','chronos','Von den Arkaden zum Zeitungsschalter oder durch die Buchbinderei. In Bullet Time lassen sich mehrere Treffer vorwählen.'],
 2:['Zollkontrolle','hornisse','Vom Fundbüro durch den Zoll zur Annahme West. Die Drohne kann einen Zugang beobachten, während du den anderen nimmst.'],
 3:['Diagnoseplatz','murmeltier','Nach der Fahrt über die Prüfspur ins Teilelager. Schick die Raupe per Fadenkreuz zur nächsten Ecke.'],
 4:['Orangerie','luchs','Hinter der Hecke führt die Orangerie zur Garagenrampe. Ein Kamerabolzen zeigt, wann die Wache wegschaut.'],
 5:['Bootswerkstatt','steinwaechter','Über die Bootswinde in die Werkstatt. Richte am Bildwagen den Schwenkbereich auf die Zufahrt.'],
 6:['Werftpumpen','hornisse','Nach der Landung hinter den Pumpen zum Motorenservice. Prüfe mit der Drohne, ob die Umkleide frei ist.'],
 7:['Passwerkstatt','gaemse','Von der Pannenbucht über die Werkstatt zur Kontrollstiege. An massiven Fassaden kannst du dich hochziehen.'],
 13:['Prüfsteg','alpenblick','Vom Hallenpodest über den Prüfsteg zur Achsenprüfung. Bis zur Rettung des Zugs sind Aufklärung und Abwurf verfügbar.'],
 8:['Verladebucht','luchs','Vom oberen Lift über die Verladebucht zum Bergportal. Ein Sensorbolzen meldet Bewegung im Rücken.'],
 9:['Wäschesteg','gaemse','Durch die Wäscherei zur Gepäckannahme. Der Personalaufgang mündet an der Dachtreppe.'],
 10:['Frachtprüfung','hornisse','Von der Hofgasse zum Sortierhof. Das Frachttor öffnet nach dem Ausfall von P2. Die Drohne kann das Vorfeld beobachten.'],
 11:['Schreinerei','murmeltier','Vom Pausenraum durch die Schreinerei zum Kulissenbau. Die Raupe kann zwischen zwei Punkten patrouillieren.'],
 12:['Pressepassage','steinwaechter','Vom Publikumsfoyer zur Kabeltrasse. Deck die Passage mit dem Geschütz ab, während die Aufnahme läuft.']
}
export function nebenwege54(m){
 const [name,id,hinweis]=abschnitte[m.n],fund=m.auslagen.find(f=>f.waffe===id)
 const linien=m.see54?.wege??m.berg54?.wege??m.ways.filter(w=>w.stadt54).map(({a,b})=>[a,b])
 return {name,fund,linien,hinweis}
}
