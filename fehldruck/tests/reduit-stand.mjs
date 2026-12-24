// Mit --sichern im alten Checkout erzeugen, danach auf dem neuen Stand laden.
// Ein eigenes Speicherprofil je Ort. Im Repository liegt kein Spielstand.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spielen} from './swiss-weg.mjs'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {lauf} from '../swiss-lauf.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {stand,len} from '../space.js'
import {erwartet} from './arsenal47-bestand-vergleich.mjs'

// Frühere Profile haben noch keinen eigenen Schaft. Alle vorhandenen
// Waffenfelder und Füllstände werden auch nach dem Laden verglichen.
const bestandswaffe=g=>g&&!Object.hasOwn(g,'schaft')?erwartet(g):g

const m=karte('swiss08')
assert.equal(m.name,'Réduit')
assert.equal(m.n,8)
const ordner=process.env.REDUIT_STAENDE||join(tmpdir(),'swissman-reduit-09-alt-cb77710')
const datei=ort=>join(ordner,ort+'.json')
const profil=db=>lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const orte=['Fahrzeughalle','Montageweg','Regie','Lastenlift']
if(process.argv.includes('--sichern')){
 mkdirSync(ordner,{recursive:true})
 const s=newGame(false,m.id)
 s.difficulty='normal'
 let gesichert=0
 spielen(s,0,()=>{},{nachTakt(q){
  const ort=orte[gesichert]
  if(!ort||q.sw.seat||!q.p.ground)return
  if(ort==='Lastenlift'?fahrtZiel(q,m)?.aktion!=='ein':
     ort==='Regie'?!q.sw.evidence:len(q.p,m.nodes[ort])>1)return
  const db=new Map()
  assert(profil(db).schreibe(q),ort)
  writeFileSync(datei(ort),JSON.stringify([...db]),{flag:'wx'})
  gesichert++
  console.log('Gesichert',ort,q.sw.phase,q.t)
 }})
 assert.equal(gesichert,orte.length)
}
for(const ort of orte){
 const db=new Map(JSON.parse(readFileSync(datei(ort),'utf8')))
 const alt=JSON.parse([...db.values()][0]),s=profil(db).weiter()
 assert(s,ort)
 assert.equal(s.op,'swiss08')
 assert.equal(s.sw.n,8)
 for(const k of ['phase','evidence','reserve','doors','vorrat','ride','active'])assert.deepEqual(s.sw[k],alt.sw[k],ort+' '+k)
 for(const e of alt.enemies)for(const teil of [e.drop,e.rearm])
  if(teil?.gun)teil.gun=bestandswaffe(teil.gun)
 for(const k of ['checkpoint','stage','p','enemies','stats'])assert.deepEqual(s[k],alt[k],ort+' '+k)
 assert.deepEqual(s.w.slots,alt.w.slots.map(bestandswaffe))
 for(const [k,g] of Object.entries(alt.items))assert.deepEqual(s.items[k],bestandswaffe(g))
 const {x,y,z}=s.p
 assert(stand(s,x,y,z),ort+' blockiert')
 assert(Math.abs(untergrund(m,x,z,y)-y)<.06,ort+' Boden')
 for(const e of s.enemies)if(e.hp>0)
  assert(stand(s,e.x,e.y,e.z,.3,1.76),ort+' · '+e.posten+' ohne Standfläche')
 for(let j=0;j<55;j++)step(s,{z:ort==='Lastenlift'?-1:1},1/120)
 assert.equal(s.mode,'play')
 assert(len(s.p,{x,y,z})>.35,ort+' unbeweglich')
 // Nach der Neuaufteilung der Treppen lagen einzelne Altpatrouillen
 // zunächst über dem Abgrund. Sturz und Stillstand getrennt prüfen.
 for(let j=0;j<480;j++)step(s,{},1/120)
 for(const e of s.enemies)assert(e.y>-.4,ort+' · '+e.posten+' unter dem Mindestboden')
 console.log('Fortgesetzt',ort,x,y,z)
}
