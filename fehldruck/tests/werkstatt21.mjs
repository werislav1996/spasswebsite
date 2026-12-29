// node tests/werkstatt21.mjs
import assert from 'node:assert/strict'
import {probe,W,hand,lokal} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {config,groups,capacity,validConfig,fitsSlot,doppeltrommel,canPair} from '../ausruestung.js'
import {schaefte,gehaeuse,klappbar} from '../werkstatt-teile.js'
import {decodeProfiles} from '../werkstatt-profil.js'
const {benchModel}=await import('../arms.js')
const paar={g18:64,mp:90,vector:70,akm:100,scar:80,g28:45,aa12:32}
const formen={...paar,nail:40,rivet:12,c96:20,sks:20,k31:12,bow:4}
const ohne=['rifle','m82','vss','lmg','m60','mg42','sks','k31']
const extra={
 rifle:['fold'],m82:['skeleton','precision'],vss:['fold','precision'],lmg:['skeleton'],
 m60:['skeleton'],mg42:['skeleton'],sks:['skeleton'],k31:['precision'],g28:['fold'],
 carbine:['fold'],fern:['skeleton'],scar:['precision']
}
let modelle=0,staende=0,stellungen=0
function start(id){
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(W.makeGun)
 s.t=2
 return s
}
function lesen(s){
 const q=restore(JSON.stringify(s),s.op)
 assert(q,W.current(s.w).id+' bei '+s.t)
 assert.deepEqual(W.current(q.w),W.current(s.w))
 assert.deepEqual(q.w.install,s.w.install)
 assert.deepEqual(q.w.reload,s.w.reload)
 staende++
}
for(const [id,cap] of Object.entries(formen)){
 const magazine=paar[id]?'twin':id==='bow'?'cassette':['nail','rivet'].includes(id)?'coil':'long'
 const s=start(id),{w}=s,g=W.current(w),serie=config(g),c={...serie,magazine}
 const tick=(dt,input={})=>{s.t+=dt;W.updateWeapons(s,input,dt)}
 const init=g.mag+g.reserve
 assert(validConfig(g,null,c),id)
 assert.equal(capacity({id,magazine}),cap)
 assert(groups(g).find(r=>r.key==='magazine').options.some(o=>o.value===magazine&&o.label.endsWith(String(cap))))
 const mods={[id]:{config:c}}
 assert.deepEqual(decodeProfiles({version:9,mods}),mods)
 assert(!validConfig(g,null,{...c,magazine:'fremd'}))
 if(paar[id]){
  assert(!doppeltrommel(id,'drum')&&doppeltrommel(id,magazine))
  assert(validConfig(g,null,{...c,magazine:'drum'}))
  assert(capacity({id,magazine:'drum'})<cap)
 }
 for(const gehaeuseKey of ['none',...Object.keys(gehaeuse[id])]){
  const bild=benchModel(id,{...c,gehaeuse:gehaeuseKey,mag:cap})
  const teil=name=>bild.getObjectByName(name)
  if(paar[id]){
   const l=teil('Doppeltrommel · links'),r=teil('Doppeltrommel · rechts')
   assert(l&&r&&l.position.x<0&&r.position.x===-l.position.x,id)
   assert(!teil('Magazin · drum'))
  }else if(magazine==='coil')assert(teil('Nagelrolle')&&!teil('Nagelschiene'),id)
  else if(magazine==='cassette')assert(teil('Kassettenbolzen 3')&&teil('arrow'))
  else assert(teil('Langer Kasten')&&teil('Patronen im Kasten'))
  modelle++
 }
 assert(W.commitConfig(w,c,s.t))
 const dauer=w.install.duration
 for(const f of [.33,.43,.26]){tick(dauer*f);lesen(s)}
 assert.equal(g.mag+g.reserve,init)
 assert.equal(W.weaponSpec(w).cap,cap)
 assert.equal(g.mag,capacity({id}),id+' Einbau ohne Gratisladung')
 tick(.1,{reload:true})
 assert(w.reload,id+' Nachfüllen')
 const r=w.reload
 for(const f of [.23,.53,.89,1.03]){tick(r.start+f*r.duration-s.t);lesen(s)}
 assert.equal(g.mag,Math.min(init,cap),id)
 assert.equal(g.mag+g.reserve,init)
 assert(W.commitConfig(w,serie,s.t))
 tick(w.install.duration+.1)
 assert.deepEqual(config(g),serie)
 assert.equal(g.mag+g.reserve,init)
 lesen(s)
 const p=probe(id,60,{magazine})
 p.fill(0);p.g.reserve=cap
 p.step({reload:true})
 const lade=p.w.reload
 if(magazine==='long'){
  assert.equal(lade.marks.filter(m=>m[1]==='insert').length,2)
  assert.equal(lade.marks.filter(m=>m[1]==='shell').length,cap)
 }
 for(let j=1;j<=64;j++){
  p.phase(lade,j/64)
  const h=lokal(hand('L'),p.b)
  assert(h.toArray().every(Number.isFinite),id)
  assert.equal(p.count(),cap,id+' Ladestand')
 }
 assert.equal(p.g.mag,cap,id)
 if(W.usesMagazine(id)){
  for(const schnell of [false,true]){
   const t=probe(id,60,{magazine})
   t.fill(3);t.g.reserve=cap
   t.step({reload:true});t.step();t.step()
   t.step({reload:schnell})
   assert.equal(!!t.w.reload.fast,schnell,id)
   t.until(()=>!t.w.reload)
   const abwurf=t.events.filter(e=>e.type==='spentMag')
   assert.deepEqual(abwurf.map(e=>[e.magazine,e.remaining]),schnell?[[magazine,3]]:[],id)
   assert.equal(t.count(),cap+(schnell?0:3))
  }
 }
 if(canPair(id)){
  const q=probe(id,60,{magazine,akimbo:true})
  const fest=id==='c96'
  assert.equal(W.usesMagazine(id),!fest,id)
  for(const rest of [0,2]){
   const start=q.events.length
   q.fill(rest);q.g.reserve=2*cap
   q.step({reload:true})
   if(rest){q.step();q.step();q.step({reload:true})}
   const schnell=!!rest&&!fest
   assert.equal(!!q.w.reload.fast,schnell,id)
   const abwurf=()=>q.events.slice(start).filter(e=>e.type==='spentMag')
   q.until(()=>{
    const verloren=abwurf().reduce((summe,e)=>summe+e.remaining,0)
    assert.equal(q.count()+verloren,2*(cap+rest),id+' Munitionsbilanz')
    return !q.w.reload
   })
   assert.deepEqual(abwurf().map(e=>[e.hand,e.magazine,e.remaining]),
    schnell?[['R',magazine,2],['L',magazine,2]]:[],id)
   assert.deepEqual([q.g.mag,q.g.left,q.g.reserve],[cap,cap,fest?2*rest:0],id)
   if(fest){
    // Die C96 behält die Restpatronen. Nur der zweite Ladestreifen je Hand wird kürzer.
    const streifen=[]
    for(const e of q.events.slice(start)){
     if(e.action==='insert')streifen.push([e.hand,0])
     if(e.action==='shell'){
      assert.equal(streifen.at(-1)?.[0],e.hand,id)
      streifen.at(-1)[1]++
     }
    }
    assert.deepEqual(streifen,[['R',10],['R',10-rest],['L',10],['L',10-rest]],id)
   }
  }
 }
}
for(const id of ['sks','k31','c96']){
 // Die zweite Ladehilfe darf nach dem Abbruch keine freie Patrone erzeugen.
 const p=probe(id,60,{magazine:'long'})
 p.fill(0);p.g.reserve=p.cap
 p.step({reload:true})
 p.phase(p.w.reload,.54)
 W.cancelReload(p.w)
 assert.equal(p.g.mag,p.cap/2)
 assert.equal(p.count(),p.cap)
 p.step({reload:true})
 assert.equal(p.w.reload.marks.filter(m=>m[1]==='insert').length,1)
 p.until(()=>!p.w.reload)
 assert.equal(p.g.mag,p.cap)
}
for(const id of ['bow','sehne']){
 const p=probe(id,60,{magazine:'cassette'})
 p.g.reserve=0
 for(let i=3;i>=0;i--){
  p.step({pressed:true,fire:true})
  assert.equal(p.g.mag,i)
  assert.equal(p.shots().length,4-i)
  p.step()
  if(i){
   assert.equal(p.w.queuedReload,false)
   assert(p.b.getObjectByName('arrow').position.y<0)
  }
  p.until(()=>p.s.t>=p.g.fireAt)
  assert(!p.w.reload)
  assert.equal(p.b.getObjectByName('arrow').visible,i>0)
 }
}
for(const [id,arten] of Object.entries(extra)){
 for(const schaft of [...arten,...(ohne.includes(id)?['none']:[])]){
  assert(schaefte[id].includes(schaft),id)
  for(const geklappt of klappbar(schaft)?[false,true]:[false]){
   const c={...config({id}),schaft,geklappt}
   assert(validConfig({id},null,c))
   for(const key of ['none',...Object.keys(gehaeuse[id])]){
    const bild=benchModel(id,{...c,gehaeuse:key})
    if(schaft==='none'){
     assert(bild.getObjectByName('Abschlusskappe'),id)
     assert(!bild.getObjectByName('Serienschaft')&&!bild.getObjectByName('Holzschaft'),id)
    }else{
     const p=bild.getObjectByName('Schaft · '+schaft)
     assert(p,id+' '+schaft)
     if(schaft==='fold')assert.equal(Math.abs(p.quaternion.y)>.99,geklappt,id+' Klapprichtung')
     if(schaft==='skeleton'){
      // Beim M82 mit Heckschacht endet die Rücklaufbrücke hinter dem Magazin.
      if(id==='m82'&&key==='heck61'){
       assert.equal(p.position.z,213)
       assert.equal(p.scale.z,.36)
      }else assert(p.position.z<100,id+' Streben beginnen am Gehäuse')
      assert.equal(getrennt(bild).length,1,id+' '+key+' Schaftanschluss')
     }
    }
    stellungen++
   }
  }
 }
}
console.log({modelle,staende,stellungen})
