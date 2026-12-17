'use strict';
// Short, optional radio captions. The reels keep priority over chatter.
window.boardingBanter=(()=>{
  const lines={
    desk:['Martin, wir haben ein nationales Futterproblem.','Schalter drei. Ich rieche schon die Bürokratie.','Ein Koffer, sechs Dosen, null diplomatischer Spielraum.'],
    papers:['Auf der Liste fehlt mein Dienstgrad.','Mallorca? Ich vertrage schon die Badewanne nicht.','Flug eins vier eins. Das ist mein Napf in Zahlen.'],
    missing:['Martin, ich kann deine Schritte nicht mehr hören.','Ich halte die Stellung. Du hältst uns auf.','Der Sammelpunkt ist bei der Katze mit dem Hut.'],
    hurry:['Wir wollten gemeinsam zu spät kommen!','Lass mir wenigstens die erste Kurve.','Vorauskommando Martin, Lagebericht!'],
    idle:['Ich habe inzwischen zweimal Geburtstag.','Martin, schläfst du im Stehen? Zeig mir das.','Die Uhr tickt. Mein Magen antwortet.'],
    alarm:['Der Alarm klingt wie mein Dosenöffner.','Die Papiere! Er will durch die Kontrolle.','Die Schlange löst sich auf. Endlich.'],
    aid:['Eine Rettung mehr. Schreib das auf meinen Ärmel.','Zivilisten zuerst. Dann der Lachs.','Du hast heute jemanden nach Hause gebracht.'],
    kitten:['Kleine, du bist jetzt offiziell meine Stellvertretung.','Zwei Katzen. Sechs Dosen. Schwierige Rechnung.','Das Schnurren im Funk gehört zur Ausrüstung.'],
    find:['Geheimakte gesichert. Riecht nach Druckertinte.','Steht da drin, wer den Kühlschrank abschliesst?','Streng vertraulich. Also unter uns dreien.'],
    contact:['Kontakt! Ich markiere dir das Ziel.','Du zielst. Ich übernehme den bösen Blick.','Deckung links. Schnurrhaare einziehen!'],
    danger:['Martin, runter! Die nächste Salve gilt dir.','Atmen. Deckung halten. Ich passe auf.','Deine Lebenszeichen gefallen mir nicht.'],
    stairs:['Links gehen, rechts dramatisch stehen.','Oben wartet der Kurier. Keine Pause!','Die Stufe hat meinen Schwanz angefasst.'],
    cafe:['Küche rechts. Ich ermittle undercover.','Der Dampf verrät die Suppe. Und die Wache.','Einmal Deckung zum Mitnehmen!'],
    lounge:['Leise. Wir haben hier keine Mitgliedschaft.','Hinter den Sesseln bleiben. Die kosten mehr als der Flug.','Wer so schläft, hat nichts zu verbergen.'],
    door:['Ich probiere die Karte. Du probierst Geduld.','Meine Pfote ist jetzt biometrisch erfasst.','Die Tür gehorcht. Befördern!'],
    tower:['Ich nehme das Pult. Du nimmst den Blitzableiter.','Auf meinem Radar bewegt sich ein Sandwich.','Alle Maschinen warten auf mein Miau.'],
    radar:['Ziel erfasst. Ein sehr kleiner Punkt für sechs Dosen.','Die Reserve ist am Band. Wir bleiben dran.','Strom ist da. Jetzt noch der Fisch.'],
    belt:['Siehst du den goldenen Griff? Bleib dran!','Ich prüfe die Weiche. Hände weg von den Rollen.','Falls der Koffer miaut, sofort anhalten!'],
    trick:['Diana packt sogar ihre Ausreden einzeln ein.','Das ist der traurigste Inhalt meiner Laufbahn.','Eine Socke ist noch kein Abendessen.'],
    ride:['Anschnallen. Mein Führerschein gilt für Einkaufswagen.','Falls jemand fragt, du bist gefahren.','Ich bremse auch für Wollknäuel.'],
    apron:['Wind von links. Beide Ohren festhalten.','Der Tankwagen hat Vorfahrt. Das ist ein Befehl.','Flughafenregel eins. Nie hinter das Triebwerk.'],
    gate:['Lara hält die Brücke. Ich lese die Karte.','Gate B sieben. Das B steht für Beute.','Meine Bordkarte hat Kratzspuren. Gültig!'],
    cabin:['Reihe drei. Da riecht etwas nach Verrat.','Bitte bringen Sie Ihre Ohren in Startposition.','Im Gang gilt Überholverbot für Servierwagen.'],
    diana:['Diana hat den falschen Kater bestohlen.','Sie wechselt die Seite. Warte auf die Lücke.','Ich sichere den Riegel. Du holst die Freigabe.'],
    win:['Ausgezeichnet. Du bekommst den grossen Löffel.','Martin, das war fast vorschriftsmässig.','Hiermit ernenne ich dich zum Oberdosenöffner.'],
    safe:['Alle durch. Gut gemacht, Martin.','Der Puls sinkt. Der Appetit steigt.','Die Lage beruhigt sich. Wer hat einen Teller?']
  };
  function next(s,a,p,stage,t,idle){
    if(t<(s.nextRemark||6))return;
    s.nextRemark=t+1;
    const gap=Math.hypot(a.x-p.x,a.z-p.z);
    const event=s.remark;
    const topic=p.hp<35?'danger':event|| (a.state==='ENGAGE'?'contact':a.state==='REGROUP'?'hurry':
      gap>11?'missing':idle>9?'idle':s.ride?.active?'ride':s.sector==='tower'?s.tedRadar?'radar':'tower':
      s.sector==='hall'?s.beat>=2?'trick':'belt':s.sector==='apron'?'apron':stage===0?'desk':stage===1?'papers':
      stage===2?'alarm':stage===3?'stairs':stage===4?s.gate?'gate':s.pass?'door':s.route==='lounge'?'lounge':'cafe':
      stage===5?'gate':stage===6?s.boarding===2?'diana':'cabin':'win');
    const key='remark_'+topic,i=s[key]||0;
    if(event===topic)s.remark='';
    if(!Array.isArray(lines[topic])||i>=lines[topic].length)return;
    s[key]=i+1;s.nextRemark=t+8.6;
    return lines[topic][i];
  }
  return {lines,next};
})();
