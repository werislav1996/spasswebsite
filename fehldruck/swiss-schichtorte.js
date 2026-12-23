// Genauer früherer Auftrag aus den Klotener Kontrollpunkten. Die alten
// Positionen, Verletzungen, Einsätze und Fahrzeuge bleiben beim Laden erhalten.
const alteDienste={
 21:['sichern',null,222,102],22:['sichern',null],25:['lesen','liste',219,160],
 26:['sichern',null],28:['prüfen','bund'],29:['prüfen','bund',286,127],
 30:['sichern',null],31:['sichern',null,286,197],32:['prüfen','bund'],
 33:['prüfen','bund',208,253],34:['lesen','liste'],35:['lesen','liste']
}
export function klotenSchicht(e,soll){
 const a=alteDienste[e.id],{dienst,gerät,runde}=e.sw
 if(!a||dienst.pose!==a[0]||gerät!==a[1])return
 if(a.length===2?runde!=null:runde?.x!==a[2]||runde?.y!==0||runde?.z!==a[3])return
 dienst.pose=soll.dienst.pose
 e.sw.gerät=soll.gerät
 e.sw.runde=soll.runde??null
 if(e.state==='patrol'&&!e.einsatz)e.route=[]
}

// Eintrag pro Personennummer, unabhängig von der Reihenfolge sichtbarer Figuren.
// Bei einer Übergabe gibt nur der anwesende Partner das Arbeitsstück frei.
export const kataster={
 1:{
  0:{pose:'sichern',gang:'Treppenkopf',blick:'Treppenkopf'},
  1:{pose:'lesen',art:'liste',blick:'Diele',partner:2},
  2:{pose:'klopfen',art:'bund',platz:[10.71,10.56],blick:[11.38,10.56],partner:1},
  3:{pose:'lesen',art:'liste'},4:{pose:'funken',art:'funk'},
  8:{pose:'lesen',art:'liste'},13:{pose:'prüfen',art:'bund',via:[[-84,128],[-79.5,128]]},
  18:{pose:'tragen',art:'tasse',gang:'Arkaden'},22:{pose:'lesen',art:'liste'},
  23:{pose:'sichern',blick:[235.75,249.4]},
  24:{pose:'prüfen',blick:[234.4,248.8],via:[[237.68,251.4]],arbeitAmZiel:[238.33,253.96],partner:23},
  25:{pose:'lesen',art:'liste',gang:'Anlieferung',via:['Rollenwechsel','Torausfahrt'],blick:[94,236.22],arbeitAmZiel:[149.9,236.08]},
  26:{pose:'prüfen',art:'bund',blick:[49.5,216.3],via:['Personalkontrolle'],gang:'Kontrollbord',arbeitAmZiel:'Kontrollspur'},
  27:{pose:'funken',art:'funk',gang:'Versand',blick:[188.64,203.18]},
  28:{pose:'lesen',art:'liste',blick:[281,239.2]},29:{pose:'lesen',art:'liste',blick:'Ausfahrtsloge'},
  31:{pose:'sichern',blick:[309,299.3]}
 },
 2:{
  0:{pose:'fenster',art:'karte',platz:[-255,-99.35],blick:[-255,-100.3],freigabe:true},
  1:{pose:'lesen',art:'liste',platz:[-253.45,-90.25],blick:[-252.8,-91],via:[[-251,-90.2],[-250,-95.5],[-241,-99.6]],gang:'Aufzugskern'},
  4:{pose:'prüfen',art:'bund'},6:{pose:'lesen',art:'liste',via:[[-164.1,-61.16],[-151,-61.16],[-137.75,-61.16],[-121.9,-58.3]],gang:'Abflughalle'},
  11:{pose:'tragen',art:'koffer',gang:'Schalter'},12:{pose:'lesen',art:'karte',partner:13},
  13:{pose:'tragen',art:'koffer',partner:12},17:{pose:'einweisen',art:'kelle'},
  21:{pose:'sichern',platz:[244,93],gang:[241,108],blick:'Busbucht'},
  22:{pose:'einweisen',art:'kelle',blick:'Frachtannahme'},
  23:{pose:'lesen',art:'liste',blick:[219,154]},
  25:{pose:'tragen',art:'liste',via:['Frachtannahme','Frachtwaage'],gang:[242.6,186.6],arbeitAmZiel:[241.16,187.7]},
  26:{pose:'einweisen',art:'kelle',blick:'Frachtwaage'},
  27:{pose:'tragen',art:'koffer',via:['Frachthangar','Frachtwaage'],gang:'Frachtannahme'},
  28:{pose:'funken',art:'funk',blick:'Wartungstor'},
  29:{pose:'schrauben',art:'werkzeug',blick:[291,119.49],gang:[290,129.6],arbeitAmZiel:[291.52,129.64]},
  30:{pose:'prüfen',art:'bund',platz:[142,181.5],blick:[141.8,180],partner:31},
  31:{pose:'tragen',art:'werkzeug',via:['Prüfpassage','Wartungsbucht'],gang:[143.4,181.5],arbeitAmZiel:[142,181.5],partner:30,übergabeAmZiel:true},
  32:{pose:'sichern',blick:'Ausfahrt R17'},33:{pose:'lesen',art:'liste',gang:[211,253.2],arbeitAmZiel:[211,254.6]},
  34:{pose:'sichern',blick:'Hof Werkdienst'},35:{pose:'schrauben',art:'werkzeug',blick:[217.2,260.74]}
 },
 3:{
  0:{pose:'funken',art:'funk',platz:[11.5,7.7],blick:'Zubringer'},
  7:{pose:'lesen',art:'liste'},9:{pose:'trinken',art:'tasse'},10:{pose:'tragen',art:'tasse',gang:'Küche'},
  12:{pose:'tragen',art:'kiste'},15:{pose:'schrauben',art:'werkzeug'},19:{pose:'prüfen',art:'bund'},24:{pose:'prüfen',art:'bund',gang:[2999.5,2.66]}
 },
 4:{
  0:{pose:'funken',art:'funk'},1:{pose:'prüfen',art:'bund'},
  2:{pose:'tragen',art:'koffer',blick:[6.64,13.2]},3:{pose:'lesen',art:'liste',blick:[13.143,5.248]},
  5:{pose:'lesen',art:'karte',partner:6},6:{pose:'tragen',art:'tasse',platz:[18.33,6.33],via:[[15.5,6.33]],arbeitAmZiel:[15.5,.5],partner:5},
  9:{pose:'lesen',art:'liste'},12:{pose:'funken',art:'funk'},14:{pose:'lesen',art:'liste'}
 },
 5:{
  0:{pose:'prüfen',art:'bund',platz:[-233.3,-111.1],blick:[-233,-109.5]},
  1:{pose:'lesen',art:'liste',platz:[-231.9,-112.6],blick:[-230,-111]},
  3:{pose:'prüfen',art:'bund'},5:{pose:'tragen',art:'kiste',gang:'Laubengang'},
  7:{pose:'prüfen',art:'bund'},9:{pose:'lesen',art:'liste'},
  12:{pose:'tragen',art:'kiste',gang:'Laderampe'},20:{pose:'funken',art:'funk'}
 },
 6:{
  0:{pose:'einweisen',art:'kelle',platz:[-92.9,5.81],blick:'Startfeld'},
  1:{pose:'lesen',art:'liste',platz:[-66,-42,6],blick:'Flugstand',gang:[-93.1,-6.6,0]},
  2:{pose:'funken',art:'funk'},4:{pose:'tragen',art:'koffer'},20:{pose:'schrauben',art:'werkzeug'},
  22:{pose:'tragen',art:'werkzeug'},23:{pose:'einweisen',art:'kelle'},27:{pose:'lesen',art:'liste',gang:'Hoftor'}
 },
 7:{
  0:{pose:'schrauben',art:'werkzeug',platz:[-257,-23.05],blick:[-257,-22.2]},
  1:{pose:'einweisen',art:'kelle',platz:[-252,-34],blick:'Strassengalerie'},
  3:{pose:'tragen',art:'werkzeug'},10:{pose:'schrauben',art:'werkzeug'},
  12:{pose:'trinken',art:'tasse'},14:{pose:'tragen',art:'werkzeug',platz:[13.28,17.4],via:['Felsgang']},20:{pose:'einweisen',art:'kelle'}
 },
 8:{
  0:{pose:'einweisen',art:'kelle',platz:[-276,-143.1],blick:[-276,-145]},
  1:{pose:'lesen',art:'liste',platz:[-281,-135.6],blick:[-281,-136.35],freigabe:true},
  2:{pose:'schrauben',art:'werkzeug'},8:{pose:'tragen',art:'tablett',gang:'Grossküche'},
  13:{pose:'lesen',art:'liste',gang:'Unterkunft'},22:{pose:'prüfen',art:'werkzeug'},30:{pose:'tragen',art:'koffer',gang:'Schnittplatz'}
 },
 9:{
  0:{pose:'prüfen',art:'werkzeug'},1:{pose:'lesen',art:'liste'},
  4:{pose:'prüfen',art:'ski',platz:[-154.7,55.9],blick:[-153.42,55.52]},
  5:{pose:'tragen',art:'koffer',platz:[-151.28,47.7],blick:[-151,46.5],via:[[-164,47]]},
  13:{pose:'funken',art:'funk'},18:{pose:'tragen',art:'tablett'},20:{pose:'tragen',art:'koffer'}
 },
 10:{
  0:{pose:'lesen',art:'liste'},1:{pose:'funken',art:'funk'},4:{pose:'prüfen',art:'bund',gang:'Feldrand'},
  5:{pose:'schrauben',art:'werkzeug'},7:{pose:'einweisen',art:'kelle',gang:'Westhangar'},
  12:{pose:'tragen',art:'tasse',gang:'Prüfplatz'},13:{pose:'lesen',art:'liste'},15:{pose:'tragen',art:'tasse'}
 },
 11:{
  0:{pose:'lesen',art:'liste',platz:[-113.5,56.65],blick:[-113.5,57.35]},
  1:{pose:'tragen',art:'werkzeug',platz:[-117,66],blick:[-115,66],gang:'Uferseite'},
  5:{pose:'prüfen',art:'bund'},7:{pose:'tragen',art:'werkzeug'},9:{pose:'prüfen',art:'bund'},
  10:{pose:'einweisen',art:'kelle'},11:{pose:'schrauben',art:'werkzeug'},
  15:{gang:[524,-56],blick:'Werkring'},16:{gang:[531,-30],blick:'Deckung Ost'},
  17:{blick:'Bahnquerung'},24:{blick:'Liefergasse'},25:{blick:'Requisite'},
  26:{gang:[574,-261],blick:'Werkring'},
  27:{platz:[898,-246],gang:[874,-240],blick:'Ostring'},
  28:{platz:[1072,-117.5],gang:[1095,-121],blick:'Brückenkurve'},
  32:{pose:'tragen',art:'kiste',gang:'Kulissenbau'}
 },
 12:{
  0:{pose:'prüfen',art:'bund'},1:{pose:'funken',art:'funk'},3:{pose:'lesen',art:'liste',gang:'Zeitungsbüro'},
  5:{pose:'tragen',art:'tasse',gang:'Café'},9:{pose:'trinken',art:'tasse'},12:{pose:'lesen',art:'liste'},
  18:{pose:'reden',art:'karte'},22:{pose:'tragen',art:'koffer',gang:'Projektorgang'},
  23:{pose:'funken',art:'funk'},25:{pose:'prüfen',art:'bund',gang:'Bildtechnik'}
 }
}

kataster[13]={
 0:{pose:'lesen',art:'liste',blick:'Festungstor',partner:1},1:{pose:'einweisen',blick:'Lieferhof'},
 2:{pose:'prüfen',via:['Verteilervorplatz','Werkzeugausgabe']},3:{pose:'reden',via:['Verteilervorplatz']},
 4:{pose:'fenster'},5:{pose:'prüfen',art:'bund'},6:{pose:'schrauben'},7:{pose:'prüfen'},
 8:{pose:'funken',art:'funk'},9:{pose:'lesen',art:'liste'}
}
