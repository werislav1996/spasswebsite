// Einbau, Aufsatzsperre, Schuss und Rückbau über die öffentlichen Spielpfade.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {sdProfile,sdModelle} from '../werkstatt-sd.js'
import {makeGun,commitConfig,updateWeapons,hauptSpec} from '../weapons.js'
import {config,groups,validConfig,waehleTeil,canPair,fitsSlot} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {shotNoise} from '../combat.js'
import {radAktionen,radUmbau} from '../aktionen.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {muendungen} from '../werkstatt-teile.js'
import {patronen} from '../beute.js'

// Das Aktionsrad darf eine Bremse tauschen, aber keine Kit-Sperre umgehen.
{
 const s=newGame(false,'tower'),w=s.w
 w.slot=1;s.t=5
 const g=w.slots[1]=makeGun('mp5')
 g.muzzle='brake'
 assert(radAktionen(s).some(a=>a.key==='silencer'&&a.text.includes('wechseln')&&!a.locked))
 assert(radUmbau(s,'silencer',()=>{}))
 assert.equal(w.install.before.muzzle,'brake')
 assert.equal(w.install.after.muzzle,'suppressor')
 for(let i=0;i<180;i++){s.t+=1/60;updateWeapons(s,{},1/60,()=>{})}
 assert(g.silencer&&!w.install)
 w.slot=0;w.slots[0]=makeGun('cop357')
 const hinweise=[]
 assert(!radAktionen(s).some(a=>a.icon==='can'))
 assert(radUmbau(s,'silencer',e=>hinweise.push(e)))
 assert(hinweise.some(e=>e.text?.includes('Kit II'))&&!w.install)
 w.slots[0]=makeGun('vss')
 assert(!radUmbau(s,'silencer',()=>{})&&!w.install)
}
const ids=Object.keys(sdModelle)
assert.deepEqual(treffer('SD-Lauf').sort(),ids.slice().sort())
let profile=0,gesperrt=0,staende=0,paare=0,schuesse=0
for(const id of modelle){
 const serie=config({id}),name=id+' · '
 for(const [barrel,p] of Object.entries(sdProfile)){
  const c={...serie,barrel},g=makeGun(id)
  if(!sdModelle[id]?.includes(barrel)){
   assert(!validConfig(g,null,c),name+barrel)
   gesperrt++
   continue
  }
  profile++
  assert(validConfig(g,null,c))
  assert.deepEqual(waehleTeil({...g,muzzle:'suppressor'},'barrel',barrel),c)
  for(const muzzle of new Set([...muendungen(id),'duplex','suppressor','brake','flash','linear','compensator']))
   if(muzzle!=='standard')assert(!validConfig(g,null,{...c,muzzle}),id+' '+muzzle)
  const row=groups({id,...c}).find(r=>r.key==='muzzle')
  assert(row.options.every(o=>o.disabled),id)
  const mods={[id]:{config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods,id)
  const s=newGame(false,'tower'),w=s.w
  s.startSide=fitsSlot(id,1)?'pistol':id
  s.startGuns=[s.startSide===id?'mp':id,id==='pump'?'carbine':'pump']
  w.slots=[s.startSide,...s.startGuns].map(makeGun)
  w.slot=s.startSide===id?0:1;w.slots[w.slot]=g;s.t=5
  function speichern(){
   const r=restore(JSON.stringify(s),s.op)
   assert(r,name+barrel+' bei '+s.t)
   assert.deepEqual(r.w.slots,w.slots)
   assert.deepEqual(r.w.install,w.install)
   staende++
  }
  const events=[]
  function tick(input={}){
   s.t+=1/60;updateWeapons(s,input,1/60,a=>events.push(a))
  }
  function warten(){
   for(let j=0;j<800;j++){
    if(!w.install&&!w.burst&&!w.mode&&!w.reload&&s.t>Math.max(w.ready,g.nextAt,g.fireAt,g.leftFireAt)+.1)return
    tick()
   }
   assert.fail(name+'blockiert')
  }
  function montiere(ziel){
   const vorher=patronen(g)
   assert(commitConfig(w,ziel,s.t),id)
   tick();speichern()
   while(w.install&&!w.install.locked)tick()
   speichern();warten()
   assert.equal(vorher,patronen(g),name+'Bestand')
   assert.deepEqual(config(g),ziel)
  }
  const vorher=hauptSpec(w,g)
  montiere(c)
  assert(g.silencer&&laufDelta(g)>0&&!aufsatzLaenge(g))
  const nachher=hauptSpec(w,g)
  for(const key of ['ads','range','kick','rate','damage'])
   assert(Math.abs(nachher[key]-vorher[key]*(p[key]??1))<.00001,name+key)
  assert(!radAktionen(s).some(a=>a.icon==='can'),name+barrel)
  const hinweise=[]
  radUmbau(s,'silencer',e=>hinweise.push(e))
  assert(hinweise.some(e=>e.text?.includes('SD-Lauf'))&&!w.install)
  tick({pressed:true,fire:true})
  const schuss=events.find(a=>a.type==='shot')
  assert(schuss?.silencer&&schuss.silent,name+barrel)
  const vergleich=shotNoise({...schuss,barrel:'standard',muzzle:'suppressor'})
  const sd=shotNoise(schuss)
  assert(Math.abs(sd.report-vergleich.report*p.report)<1e-6)
  assert.equal(sd.mechanism,vergleich.mechanism)
  schuesse++
  speichern();warten()
  if(canPair(id)&&barrel===sdModelle[id][0]){
   const paar=waehleTeil(g,'akimbo',true)
   if(id==='double'){
    assert(!validConfig(g,null,{...c,akimbo:true}))
    assert.deepEqual(paar,{...c,akimbo:true,barrel:'short',schaft:'none'})
   }else assert.deepEqual(paar,{...c,akimbo:true})
   montiere(paar)
   assert(g.left>0,id)
   paare++
  }
  montiere(serie)
  assert(!g.silencer)
 }
}
for(const [id,v] of [['mp','kurz'],['mp','kurier'],['pistol','match'],['carbine','sturm']])
 for(const barrel of Object.keys(sdProfile))assert(!validConfig({id},v,{...config({id},v),barrel}))
assert.deepEqual([ids.length,profile,gesperrt,paare],[78,166,142*4-166,29])
console.log({modelle:ids.length,profile,gesperrt,staende,schuesse,paare})
