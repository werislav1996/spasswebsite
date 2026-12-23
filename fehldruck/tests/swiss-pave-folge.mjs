// W10. Bei passiver Fortsetzung dürfen die beiden Transporte landen.
// Die anschliessende normale Fahrt übernimmt die vollständigen Eingaben
// des Spieltesters bis zum Bericht und öffnet danach den gesicherten Rang 07.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {lesen,lauf} from '../swiss-lauf.js'
import {step} from '../mission.js'
const [ordner,stamm]=process.argv.slice(2),dt=1/120
const gz=name=>JSON.parse(gunzipSync(readFileSync(name)))
const bericht={}
if(!process.argv.includes('--nur-bericht')){
 const s=lesen(gz(join(ordner,'luft.json.gz'))[187]),v=s.sw.ride.flotte[0]
 for(let j=0;j<66*120&&v.state==='fahrt';j++)step(s,{},dt)
 assert.equal(v.state,'halt')
 const beiLandung=s.t
 // Die Fähre setzt den letzten Soldaten je nach Überfahrt erst während
 // des Ausstiegs ab. Die KI in diesen Sekunden regulär weiterlaufen lassen.
 step(s,{use:true},dt)
 for(let j=0;j<10*120&&s.sw.konvoi.some(w=>['swiss06/boot3','swiss06/R2'].includes(w.id)&&w.zustand!=='abgesetzt');j++)step(s,{},dt)
 bericht.passiv={zeit:v.pave.zeit,hülle:v.hp,beiLandung,beobachtungBis:s.t}
 for(const id of ['boot3','R2']){
  const w=s.sw.konvoi.find(w=>w.id==='swiss06/'+id),ausstieg=w.sitze.map(j=>s.enemies[j].ausstieg)
  console.log(id,w.zustand,w.stand,ausstieg)
  assert.equal(w.zustand,'abgesetzt')
  for(const j of w.sitze)assert(!s.enemies[j].board&&s.enemies[j].ausstieg>w.stand)
  bericht.passiv[id]={zustand:w.zustand,stand:w.stand,sitze:w.sitze,ausstieg}
 }
 writeFileSync(join(ordner,'w10-boote.json'),JSON.stringify(bericht.passiv))
}
if(!process.argv.includes('--nur-boote')){
 const s=lesen(readFileSync(stamm+'-start.json','utf8'))
 assert.equal(s.sw.ride.flotte[0].pave.waffenVersion,4)
 const anzahl={}
 const info=JSON.parse(readFileSync(stamm+'-info.json','utf8'))
 for(const teil of ['','-boden'])for(const i of gz(stamm+teil+'.json.gz')){
  if(s.mode!=='play')break
  step(s,i,dt,e=>{
   if(e.type==='shot'&&e.pave)anzahl[e.pave]=(anzahl[e.pave]||0)+1
  })
 }
 const hülle=+s.sw.ride.flotte[0].hp.toFixed(3)
 console.log('Vergleich',anzahl,hülle,s.mode)
 assert.equal(s.mode,'report')
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const spiel=lauf(storage),ende=spiel.ziel(s)
 assert.equal(ende.n,6);assert(!ende.probe)
 assert.equal(spiel.naechste(ende).op,'swiss07')
 const geladen=lauf(storage),q=geladen.weiter()
 assert.equal(geladen.frei(),7)
 assert(geladen.bericht(6))
 assert.equal(q.op,'swiss07')
 assert.equal(q.sw.phase,1);assert.equal(q.difficulty,s.difficulty)
 for(let j=0;j<120;j++)step(q,{},dt)
 assert.equal(q.mode,'play');assert(q.sw.active>0)
 assert(lesen(JSON.stringify(q)))
 bericht.weiter={anzahl,hülle,modus:s.mode,kapitel:ende.n,freigabe:geladen.frei(),folge:q.op,zeit:q.sw.active,phase:q.sw.phase,stand:q.mode}
 console.log('Bericht',bericht.weiter)
 writeFileSync(join(ordner,'w10-weiter.json'),JSON.stringify(bericht.weiter))
 assert.deepEqual(anzahl,info.schuesse)
 assert.equal(hülle,info.hulle)
}
