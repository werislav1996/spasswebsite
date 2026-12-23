// Fortsetzen der fünf aufeinanderfolgenden Motorstarts mit derselben
// Eingabespur. Keine Zeit- oder Positionskorrekturen zwischen den Ständen.
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
import {step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {orbit} from '../swiss-orbit.js'

const basis=process.argv[2]
assert(basis,'Belegordner von swiss-orbit-lauf.mjs erforderlich')
const daten=(name,teil)=>readFileSync(basis+'/10-'+name+teil)
const stand=(name,teil)=>lesen(daten(name,'-'+teil+'.json').toString())
const spur=name=>JSON.parse(gunzipSync(daten(name,'.json.gz')))
const info=name=>JSON.parse(daten(name,'-info.json'))
const ordnung=['panzer2','trupp4','laster2','escort','R3']
const folge=spur('schnell'),flug=info('schnell'),proben=[]
const fahrzeug=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
assert.deepEqual(Object.keys(flug.alarm),ordnung)
const s=stand('schnell','alarm-panzer2')
assert(s&&s.sw.flugplatz.ergebnis==='sicher'&&!s.sw.flugplatz.ansage)
let j=flug.alarm.panzer2.abTakt
for(const id of ordnung){
 const a=flug.alarm[id],erwartet=stand('schnell','alarm-'+id)
 assert(erwartet&&a.start<(a.plan??orbit[id]))
 for(;j<a.abTakt;j++)step(s,folge[j],1/120)
 assert.deepEqual(s.sw.flugplatz,erwartet.sw.flugplatz)
 for(const name of ordnung)assert.deepEqual(fahrzeug(s,name),fahrzeug(erwartet,name))
 const check=lesen(JSON.stringify(s))
 assert(check)
 proben.push({id,vorgezogen:a.start,normal:a.plan??orbit[id],takt:j})
}
for(;j<folge.length;j++)step(s,folge[j],1/120)
assert(Math.abs(s.sw.flugplatz.ende-flug.ende)<.01&&!s.sw.flugplatz.abbruch)
assert.equal(s.sw.ride.schuss,flug.schuesse)
const normal=[]
for(const name of ['normal1','normal2','normal3']){
 const s=stand(name,'flug'),f=s.sw.flugplatz
 assert(f.sekunden>125&&f.sekunden<127)
 assert.equal(fahrzeug(s,'trupp2').zustand,'abgesetzt')
 const t=spur(name),j=Math.round((s.t-stand(name,'start').t)*120)
 for(let i=j;f.sekunden<169;i++)step(s,t[i],1/120)
 const zeiten=ordnung.slice(0,3).map(id=>+(fahrzeug(s,id).start-f.start).toFixed(3))
 for(const [i,id] of ordnung.slice(0,3).entries()){
  const soll=fahrzeug(s,id).los
  assert(zeiten[i]>=soll-.01&&zeiten[i]<=soll+.012,name+' '+id)
 }
 normal.push({name,zeiten})
}
const bilanz={proben,normal,ausstieg:flug.ende,schuesse:flug.schuesse}
console.log(JSON.stringify(bilanz))
writeFileSync(basis+'/suedalarm.json',JSON.stringify(bilanz,null,2))
