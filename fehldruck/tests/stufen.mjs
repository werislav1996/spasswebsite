// Einzelne Fahrt z.B. mit STUFE=hard und UNGENAU=1. Ohne Variablen
// bleiben Eingabefolgen und Zeitmarken der Browserfahrten unverändert.
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

const tiers=['easy','normal','hard']
export const difficulty=process.env.STUFE||'normal'
export const unsteady=process.env.UNGENAU==='1'
assert(tiers.includes(difficulty),'STUFE muss easy, normal oder hard sein')
assert(['0','1'].includes(process.env.UNGENAU||'0'),'UNGENAU muss 0 oder 1 sein')

// Eine Hand zielt mit langsamem, reproduzierbarem Versatz. Auf 20 Meter
// schwankt das Fadenkreuz um bis zu 25 cm quer und 19 cm in der Höhe.
// Der Finger braucht nach dem Zielwechsel zusätzlich 67 bis 133 ms.
export const delay=t=>unsteady?.10+.033*Math.sin(t*3.17):0
export function drift(dx,dy,t){
 if(!unsteady)return {dx,dy}
 return {dx:dx+.008*Math.sin(t*3.4)+.0045*Math.cos(t*8.1),
         dy:dy+.006*Math.cos(t*4.8)+.0035*Math.sin(t*7.2)}
}

export function measure(s,route){
 if(process.env.STUFENLAUF!=='1')return
 const {shots,detections=0,alarms}=s.stats
 console.log('MESSUNG '+JSON.stringify({route,hp:s.p.hp,shots,detections,alarms}))
}

// Aufruf ohne Parameter prüft beide Eingabeprofile auf allen drei Stufen.
// Erst am Schluss abbrechen, damit alle problematischen Fahrten bekannt sind.
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const failures=[],summaries=[],run=promisify(execFile)
 // Pro Stufe höchstens eine Fahrt gleichzeitig. Die Prozesse behalten
 // ihre eigenen Spielstände und die Reihenfolge der jeweiligen Testfahrten.
 await Promise.all(tiers.map(async STUFE=>{
  for(const UNGENAU of ['0','1']){
   const env={...process.env,STUFE,UNGENAU,STUFENLAUF:'1'}
   const results=[]
   for(const [test,routes] of [['route',['direkt','leise','erkunden','einsatz']],
                            ['sondereinsaetze',['tower','depot','port','tunnel','vault']]]){
    const file=fileURLToPath(new URL(test+'.mjs',import.meta.url))
    for(const route of routes){
     try{
      const {stdout}=await run(process.execPath,[file,route],{env,windowsHide:true})
      const rows=stdout.split(/\r?\n/).filter(q=>q.startsWith('MESSUNG ')).map(q=>JSON.parse(q.slice(8)))
      assert.equal(rows.length,test==='route'?1:2)
      results.push(...rows)
      for(const row of rows)console.log(STUFE,UNGENAU==='1'?'ungenau':'präzise',row.route,row.hp+' HP',row.shots+' Schüsse',row.detections+' Entdeckungen',row.alarms+' Alarme')
     }catch(err){
      failures.push([STUFE,UNGENAU,test,route])
      console.error(STUFE,UNGENAU,route,err.stderr||err.message)
     }
    }
   }
   const sum=key=>results.reduce((n,q)=>n+q[key],0)
   const lowest=results.reduce((a,b)=>a&&a.hp<=b.hp?a:b,null)
   summaries.push({Stufe:STUFE,Eingabe:UNGENAU==='1'?'ungenau':'präzise',Fahrten:results.length,
    'Wenigste LP':lowest?.hp,Route:lowest?.route,Schüsse:sum('shots'),Entdeckungen:sum('detections'),Alarme:sum('alarms')})
  }
 }))
 console.table(summaries.sort((a,b)=>tiers.indexOf(a.Stufe)-tiers.indexOf(b.Stufe)))
 assert.deepEqual(failures,[])
 assert.equal(summaries.reduce((n,q)=>n+q.Fahrten,0),84)
}
