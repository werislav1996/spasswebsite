// Start im Spielordner. Ohne Filter alle 25 Missionen in drei Varianten.
// --liste nennt die genauen Einzelaufrufe, --mission=8 --stil=leise wählt einen aus.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {folge} from '../swiss-reihenfolge.js'

const stile=['offensiv','leise','nebenweg']
const kapitel=[...folge,'druck','tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa']
const jobs=[]
for(let i=0;i<kapitel.length;i++)for(const stil of stile){
 const id=kapitel[i]
 let args
 if(i<folge.length){
  // Die grossen Aussenrouten besitzen eigene Prüfungen für Halte und Fahrzeuge.
  if(stil==='nebenweg'&&[6,10,11,12].includes(id))
   args=[id===6?'see54':'swiss-nebenwege54',String(id)]
  else args=['swiss-spielweisen',String(id),stil]
 }else if(id==='druck'){
  const plan={offensiv:['direkt'],leise:['leise'],nebenweg:['erkunden','--anlieferung']}
  args=['route',...plan[stil]]
 }else args=[i<19?'sondereinsaetze':'zweite-schicht',id,'--'+stil]
 args[0]='tests/'+args[0]+'.mjs'
 jobs.push({nr:i+1,stil,args})
}

const root=fileURLToPath(new URL('..',import.meta.url))
let auswahl=jobs,liste=false
for(const opt of process.argv.slice(2)){
 if(opt==='--liste')liste=true
 else if(opt.startsWith('--mission='))auswahl=auswahl.filter(j=>j.nr===Number(opt.slice(10)))
 else if(opt.startsWith('--stil='))auswahl=auswahl.filter(j=>j.stil===opt.slice(7))
 else throw Error('Unbekannte Option '+opt)
}
if(!auswahl.length)throw Error('Bitte Mission 1 bis 25 und offensiv, leise oder nebenweg wählen.')
let fehler=0
for(const {nr,stil,args} of auswahl){
 console.log(String(nr).padStart(2,'0'),stil,'· node',args.join(' '))
 if(liste)continue
 const test=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'})
 if(test.error)throw test.error
 if(test.status!==0){console.error('Fehlgeschlagen',nr,stil);fehler++}
}
if(!liste)console.log(auswahl.length-fehler,'von',auswahl.length,'Läufen bestanden')
if(fehler)process.exitCode=1
