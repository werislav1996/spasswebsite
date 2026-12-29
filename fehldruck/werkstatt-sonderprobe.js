// Position in Modellkoordinaten oder am bewegten Anker des Kit-II-Teils.
// Wiederholungen und Einzelbilder benutzen immer denselben Kamerastart.
const nah=(name,art,yaw=-1.4,pitch=.2,hoehe=110,ort,wechsel)=>({name,art,kamera:'detail',yaw,pitch,hoehe,ort,wechsel})
const hand=name=>({name,art:'aim',kamera:'hand'})
const nacht=(probe,name)=>({...probe,name,dunkel:true})
const licht=nah('Leuchte prüfen','inspect',-1.98,.17,158,[-48,17,-250])
const gurt=nah('Gurtwechsel von oben','reload',-1.25,1.26,169,[-30,38,-155])
const diopter=nah('Diopter bei Tag','inspect',-.52,.21,84)
const anzeige=nah('Anzeige bei Tag','inspect',-1.27,.24,94)
const frei={
 double:[nah('Eine Kammer leer','inspect',-.62,.6,98,[0,25,-65],'kammer')],
 w1887:[nah('Hebelweg','shot',-1.55,.02,153,[0,-92,15])],
 hs10:[licht,nacht(licht,'Lichtprobe bei Nacht')],
 m1911:[nah('Schlittenfang','inspect',-1.42,.18,78,[-22,-1,-51])],
 mp40:[nah('Stütze umklappen','inspect',1.46,.22,202,[0,-6,93])],
 garand:[nah('Letzter Schuss','shot',-.92,.99,126,[0,35,-122],'letzte'),
  nah('Clip vorzeitig wechseln','reload',-.92,.99,126,[0,35,-122],'teil')],
 stg44:[nah('Prägung prüfen','inspect',-1.33,.23,125,[-34,2,-72])],
 mg34:[gurt,{...gurt,art:'shot',name:'Gurt beim Schuss'}]
}
const kit={
 carbine:[nah('Handschutz prüfen','inspect')],
 sg550:[diopter,nacht(diopter,'Diopter bei Dämmerung')],
 scar:[nah('Auflage prüfen','inspect'),hand('Anlegen')],
 g28:[nah('Wangenauflage','inspect'),{name:'Prüfung aus der Hand',art:'inspect',kamera:'hand'}],
 bow:[nah('Bolzen prüfen','inspect',-1.35,.37,136)],
 taser:[nah('Trainingsanzeige','inspect',-.26,.28,77)],
 gatling:[nah('Rotor und Nachlauf','shot',-.28,.22,118)],
 rocket:[nah('Rohrblende prüfen','inspect')],
 quad:[nah('Rohrbelegung','shot',-1.14,.43,162)],
 xm25:[anzeige,nacht(anzeige,'Anzeige bei Dämmerung')],
 nail:[nah('Füllstand prüfen','inspect')],
 rivet:[nah('Druckverlauf','shot',-1.36,.18,82)],
 flamer:[nah('Tank fast leer','inspect',-1.28,.18,119,undefined,'rest')],
 bar:[nah('Griffschutz prüfen','inspect',-1.38,.21,153)],
 shield:[nah('Fensterrahmen','inspect',3,.18,202),hand('Schild heben')],
 harpoon:[nah('Seilrolle','shot',-1.52,.12,102)]
}
export function sonderproben(g){
 if(g.gehaeuse==='frei32')return frei[g.id]??[]
 if(g.gehaeuse==='kittaktik')return kit[g.id]??[]
 return []
}
