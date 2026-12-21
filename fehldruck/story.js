// Die Arbeitsaufträge und ihre Bedienpunkte gehören zum selben Druckhaus.
// Nur der freigegebene Bildnachweis und der Versandstempel ändern das Blatt.
export const desks={
 list:{pos:[7.21,1.02,54.88],flag:'list',prefix:'list',speaker:'Diana',tag:'Fahrerliste',
  prompt:'Mit Diana die Fahrerliste prüfen',title:'Ein Fahrer fehlt',folio:'01   /   PFÖRTNERLOGE',
  detail:'Tour 17   ·   E. Keller   ·   31 Dienstjahre   ·   Guthaben 0.–',
  options:[['Durchschlag mitnehmen','Im Versand kannst du Diana ihre alte Tour freigeben.'],['Liste liegen lassen','Die Adressen bleiben in der Loge.']]},
 byline:{pos:[86.14,5.98,25.59],flag:'foto',prefix:'foto',speaker:'Lara',tag:'Bildzeile',
  prompt:'Mit Lara die Bildzeile festlegen',title:'Wer hat das Foto gemacht?',folio:'02   /   FOTOLABOR',
  detail:'Negativ 09   ·   Originalformat   ·   Bildnachweis offen',
  options:[['Lara zeichnet das Foto','Lara steht öffentlich für das ungeschnittene Bild ein.'],['Quelle schützen','Die Redaktion übernimmt die Verantwortung.']]},
 dispatch:{pos:[54.93,1.08,58],flag:'tour',prefix:'stamp',speaker:'Diana',tag:'Tour 17',
  prompt:'Diana die Tour bestätigen',title:'Die erste Zustellung',folio:'03   /   VERSAND',
  detail:'Nachtschicht   ·   Sonderfahrt 17   ·   Freigabe vor Druckbeginn',
  options:[['Tour 17 stempeln','Diana bringt den Betroffenen die Belege persönlich.'],['Im Haus versiegeln','Die Schicht holt ihre Belege in der Redaktion ab.']]}
}
export const optionsAt=Object.keys(desks)
export function offered(s,key){
 if(s.op||s.practice)return false
 const f=s.flags
 switch(key){
  case 'list':return !!f.call&&!f.entry&&!f.listDecided
  case 'byline':return !!f.proof&&s.t-s.proofAt>=1.05&&!f.plate&&!f.fotoDecided
  case 'dispatch':return !!f.bossDead&&!!(f.list||f.postTed)&&!f.started&&!f.tourDecided
  default:return false
 }
}
export function suggestion(s){
 if(s.op||s.practice)return ''
 if(offered(s,'list'))return 'Loge · Auf dem Tisch liegt Dianas Fahrerliste.'
 if(offered(s,'byline'))return 'Fotolabor · Vor der Platte mit Lara über die Bildzeile sprechen.'
 if(offered(s,'dispatch'))return 'Versand · Tourenstempel am Wagen neben der Munition.'
 const f=s.flags
 if(f.started)return 'Im Druck · '+endings[outcome(s)].name
 if(f.plate&&!f.calledTed&&!f.list)return 'In der Plattenkammer kann Ted die rote Kopie aus dem Schacht holen.'
 if(f.tour)return 'Tour 17 bestätigt · Jetzt die Presse starten.'
 if(f.tourDecided)return 'Liste versiegelt · Jetzt die Presse starten.'
 if(f.list||f.postTed)return 'Durchschlag gesichert · Vor dem Druck im Versand abstempeln.'
 if(f.foto)return 'Laras Bildzeile ist freigegeben.'
 if(!f.call)return 'Diana wartet vor der Einfahrt. Gib ihr am Knopf das Zeichen.'
 if(!f.entry)return f.remoteEntry?'Ted hat das Rolltor geöffnet.':'Rollenannahme hinter der Rampe · F am Tor oder Ted über Funk rufen.'
 if(!f.plate)return 'Lara wartet im Fotolabor. Achte auf ihren Rotstift.'
 return ''
}
export function decide(s,i,emit){
 const key=s.conversation,desk=desks[key]
 if(i.cancel){close(s);return}
 if(i.row)s.reply=s.reply===0?1:0
 const choice=i.choose??(i.use?s.reply:null)
 if(choice!==0&&choice!==1)return
 const {flag,prefix}=desk,yes=choice===0
 s.flags[flag+'Decided']=true
 s.flags[flag]=yes
 if(yes)s[flag+'At']=s.t
 close(s)
 emit({type:'sound',name:key==='dispatch'&&yes?'latch':key==='byline'?'camera':'paper',pos:desk.pos})
 emit({type:'say',key:prefix+(yes?'Yes':'No'),interrupt:true})
 emit({type:'hint',text:yes?({list:'Durchschlag eingesteckt · Im Versand stempeln',byline:'Bildnachweis · Lara unterschreibt',dispatch:'Tour 17 · Freigabe erteilt'})[key]:desk.options[1][0]})
 emit({type:'storySave'})
}
function close(s){
 delete s.conversation;delete s.reply;s.mode='play'
}
export const outcome=s=>s.flags.tour?(s.flags.foto?'bund':'tour'):(s.flags.foto?'foto':'original')
export const endings={
 original:{name:'Die echte Ausgabe',run:'run',last:'afterPaper',time:'05.07',place:'Am Kiosk',
  copy:'Martin blättert bis zum Impressum. Über Nacht hat jemand General Ted zum Chefredaktor gemacht. Auf dem warmen Stapel schläft er durch seine erste Sitzung.'},
 tour:{name:'Die erste Zustellung',run:'tourRun',last:'afterTour',time:'05.18',place:'Vor Haus Nummer sieben',
  copy:'Emil Keller steigt im Morgenmantel zu Diana ins Führerhaus. Er kennt jede Klingel auswendig. Als sie zurückkommen, ist die Liste voller Unterschriften. In der letzten Zeile steht wieder sein Name.'},
 foto:{name:'Mit eigenem Namen',run:'fotoRun',last:'afterFoto',time:'05.26',place:'Im Fotolabor',
  copy:'Lara legt den falschen Ausschnitt neben das Original. Beim ersten Anruf nennt sie ihren Namen, noch bevor jemand fragt. Am Mittag hängt die ganze Serie in der Berufsschule. Martin hat die Bildzeilen gesetzt.'},
 bund:{name:'Die offene Redaktion',run:'bundRun',last:'afterBund',time:'06.12',place:'Am Schichtwechsel',
  copy:'Diana fährt mit den ersten Unterzeichnern vor. Lara öffnet das Labor und zeigt, wie aus einem Bild ein Nachruf wurde. Martin stellt die Stempeluhr ab. Heute kommt die ganze Nachtschicht in die Redaktion.'}
}
export function postscript(s){
 const f=s.flags,parts=[]
 if(f.postTed)parts.push(f.list?'Teds rote Kopie hängt mit Pfotenabdruck neben dem Original.':'Ein roter Papierfetzen steckt noch in Teds Halsband.')
 if(f.caseClosed)parts.push('Die drei Belege aus der Redaktion gehen zusammen mit der Tonaufnahme an die Kasse.')
 if(f.crushed)parts.push('Die letzte Korrektur des Sicherheitschefs steckt im Altpapier.')
 else if(f.bossDead)parts.push('Der rote Dienststempel des Korrektors liegt als Beweis unter Verschluss.')
 return parts.join(' ')
}
