// node tests/werkstatt22.mjs
import assert from 'node:assert/strict'
import {alle100} from './arsenal100-liste.mjs'
import {neu12} from './arsenal112-liste.mjs'
import {alle142} from './arsenal142-liste.mjs'
import {W,probe,hand,lokal,nah,V} from './animationsprobe.mjs'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {config,setConfig,groups,validConfig,fitsSlot,canLaser,canPair} from '../ausruestung.js'
import {gehaeuse,laeufe,muendungen,schaefte} from '../werkstatt-teile.js'
import {aufnahmen,vorderteile} from '../vorderschaft.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {laserOffset,aufsatzLaenge,laufDelta} from '../arms-punkte.js'
const {benchModel}=await import('../arms.js')
const namen=k=>'Vorderschaft · '+vorderteile[k][0]
let achsen=0,staende=0
const anteile={}
assert.deepEqual(Object.keys(schaefte).sort(),[...alle142].sort())
function laden(s){
 const neu=restore(JSON.stringify(s),s.op)
 assert(neu,W.current(s.w).id+' laden')
 assert.deepEqual(neu.w.install,s.w.install)
 assert.deepEqual(neu.w.slots,s.w.slots)
 staende++
}
for(const id of Object.keys(schaefte)){
 const g=W.makeGun(id),c=config(g)
 const wahl=groups(g).find(r=>r.key==='vorderschaft')
 const formenVorn=aufnahmen[id]?.[5]??[]
 assert.equal(!!wahl,!!formenVorn.length)
 if(wahl)assert.deepEqual(wahl.options.map(o=>o.value),['standard',...formenVorn])
 for(const k of [...Object.keys(vorderteile),'unbekannt',null,[]])
  assert.equal(validConfig(g,null,{...c,vorderschaft:k}),k==='standard'||formenVorn.includes(k))
 const {vorderschaft,...alt}=c
 assert.deepEqual(decodeProfiles({version:9,mods:{[id]:{config:alt}}}),{[id]:{config:c}})
 assert(!Object.hasOwn(alt,'vorderschaft'))
 const mantel=laeufe(id).includes('sleeve'),varianten=muendungen(id).filter(k=>k==='flash'||k==='linear')
 const aufsatz=varianten.length>0
 assert.deepEqual(varianten,['fal','g3','mag58'].includes(id)?['flash']:aufsatz?['flash','linear']:[],id)
 anteile[id]=[+(!!wahl||aufsatz),formenVorn.length,+mantel,+aufsatz]
 if(!wahl&&!aufsatz)continue
 const s=newGame(false,'tower'),w=s.w
 s.t=2;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp',id==='lever'?'carbine':'lever']
 w.slots=[s.startSide,...s.startGuns].map(W.makeGun)
 const bestand=W.current(w).mag+W.current(w).reserve
 const p=probe(id)
 p.draw()
 const basis=p.b.getObjectByName('Anker · Mündungsaufsatz').position.clone()
 const serie=W.weaponSpec(p.w)
 for(const k of formenVorn){
  const q={...c,vorderschaft:k}
  assert.deepEqual(decodeProfiles({version:9,mods:{[id]:{config:q}}}),{[id]:{config:q}})
  for(const key of ['none',...Object.keys(gehaeuse[id])]){
   const bild=benchModel(id,{...q,gehaeuse:key})
   const teil=bild.getObjectByName(namen(k))
   assert(teil&&teil.children.some(n=>n.isMesh),id+' '+k+' '+key)
   assert(!new THREE.Box3().setFromObject(teil).isEmpty())
   assert.equal(bild.getObjectByName('Anker · Mündungsaufsatz').position.z,basis.z-laufDelta({id,...q,gehaeuse:key}))
  }
 }
 assert(!benchModel(id).getObjectByName(namen(formenVorn[0]??'standard')))
 const opt={...c,vorderschaft:formenVorn[0]??'standard',barrel:mantel?'sleeve':c.barrel,
  muzzle:varianten.at(-1)??c.muzzle,laser:canLaser(id)?'on':'none'}
 for(const next of [opt,c]){
  assert(W.commitConfig(w,next,s.t),id)
  const r=w.install
  for(const f of [.25,.72,1.04]){
   const dt=r.start+f*r.duration-s.t
   s.t+=dt
   W.updateWeapons(s,{},dt)
   laden(s)
  }
  assert.deepEqual(config(W.current(w)),next)
  assert.equal(W.current(w).mag+W.current(w).reserve,bestand)
 }
 for(const k of aufsatz?varianten:[c.muzzle]){
  const next={...opt,muzzle:k}
  setConfig(p.g,next)
  const neu=W.weaponSpec(p.w)
  assert.equal(neu.cap,serie.cap)
  nah(neu.kick,serie.kick*(mantel?.9:1))
  nah(neu.settle,serie.settle*(k==='linear'?.86:1))
  for(const barrel of laeufe(id)){
   for(const gehaeuseKey of ['none',...Object.keys(gehaeuse[id])]){
    setConfig(p.g,{...next,barrel,gehaeuse:gehaeuseKey})
    p.draw()
    p.b.updateWorldMatrix(true,true)
    const anker=p.b.getObjectByName('Anker · Mündungsaufsatz').position
    nah(anker.z,basis.z-laufDelta(p.g)-aufsatzLaenge(p.g))
    if(canLaser(id))nah(p.b.getObjectByName('Laser').position.x,laserOffset(p.g).right*1000)
    if(!aufsatz)continue
    // Ein Strahl von vorn muss die sichtbare Öffnung treffen.
    const teile=[]
    p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint)teile.push(o)})
    const ort=p.b.localToWorld(new V(.27,anker.y+.36,-1750))
    const strahl=new THREE.Raycaster(ort,new V(0,0,1).transformDirection(p.b.matrixWorld))
    const treffer=strahl.intersectObjects(teile,false)[0]
    const z=p.b.worldToLocal(treffer.point).z
    assert(Math.abs(z-anker.z)<4.01,id+' '+k+' '+barrel+' '+gehaeuseKey+' '+z+' statt '+anker.z)
    achsen++
   }
  }
 }
 if(!wahl)continue
 setConfig(p.g,c)
 assert(W.commitConfig(p.w,opt,p.s.t))
 const r=p.w.install
 for(const f of [.1,.4,.54,.8,1.03]){
  p.phase(r,f)
  assert(lokal(hand('L'),p.b).toArray().every(Number.isFinite))
 }
 assert(p.b.getObjectByName(namen(opt.vorderschaft)).visible)
 if(canPair(id)){
  const paar=benchModel(id,{...opt,akimbo:true})
  assert.equal(paar.children.filter(n=>n.getObjectByName(namen(opt.vorderschaft))).length,2)
 }
}
// In 2.2 gab es 64 Modelle mit 128 Formen. Beim M95 kam der
// Vorderschaft neu hinzu, das MAG 58 hatte bereits die Mündung.
function summe(ids){
 return ids.reduce((sum,id)=>sum.map((zahl,i)=>zahl+anteile[id][i]),[0,0,0,0])
}
for(const id of ['m95','mag58'])assert.deepEqual(aufnahmen[id][5],['loch','rippen','steg'],id)
assert.deepEqual(anteile.m95,[1,3,0,0])
assert.deepEqual(anteile.mag58,[1,3,0,1])
assert.deepEqual(summe(alle100),[64+1+6+5,128+2*3+14+16+10+14,24+2,45])
// Modelle 101–112 in Archivfolge. Ab 113 kommen die beiden neuen
// Auflagen der Intervention, der Luchs und der Nitro Express hinzu.
assert.deepEqual(neu12.map(id=>anteile[id][1]),[2,3,3,3,2,3,3,3,5,3,3,3])
assert.deepEqual(neu12.filter(id=>anteile[id][2]),['martini','fg42','ash12','f2000'])
assert.deepEqual(neu12.filter(id=>anteile[id][3]),['martini','fg42','ash12','calico','f2000','neostead'])
assert.deepEqual(summe(neu12),[12,36,4,6])
for(const id of alle142.slice(112))assert.deepEqual(anteile[id],
 ['luchs','intervention','nitro'].includes(id)?[1,2,0,0]:[0,0,0,0],id)
const [modelle,formen,laeufeNeu,koepfe]=summe(alle142)
assert.deepEqual([modelle,formen,laeufeNeu,koepfe],[91,230,30,51])
for(const id of ['pump','spas','ksg','w1897','shockwave'])for(const vorderschaft of aufnahmen[id][5]){
 const p=probe(id,60,{vorderschaft})
 p.draw()
 const griff=p.b.getObjectByName(namen(vorderschaft)),sitz=lokal(griff,p.b).z
 p.step({pressed:true,fire:true})
 let hub=0
 for(let j=0;j<60;j++){
  p.step()
  hub=Math.max(hub,lokal(griff,p.b).z-sitz)
 }
 assert(hub>80,id+' '+vorderschaft+' Hub '+hub)
 nah(lokal(griff,p.b).z,sitz)
}
// Bei einem Doppelwechsel bleibt der jeweils andere Teil am Modell.
{
 const p=probe('carbine',60,{muzzle:'linear',vorderschaft:'rippen',gehaeuse:'langrahmen'})
 const c={...config(p.g),muzzle:'flash',vorderschaft:'sport'}
 assert(W.commitConfig(p.w,c,p.s.t))
 const r=p.w.install
 p.phase(r,.17)
 const alt=p.b.getObjectByName('Linearkompensator')
 const schale=p.b.getObjectByName(namen('rippen'))
 assert(schale.position.y<-50&&alt.visible)
 nah(alt.position.x,0)
 assert(lokal(hand('L'),schale).length()<65)
 p.phase(r,.62)
 const sport=p.b.getObjectByName(namen('sport'))
 assert(sport.visible&&alt.visible&&alt.position.x<-12)
 nah(sport.position.x,0)
 assert(lokal(hand('L'),alt).length()<50)
 p.phase(r,.83)
 assert(!alt.visible&&p.b.getObjectByName('Mündungsfeuerdämpfer').visible)
 p.phase(r,1.01)
 assert.deepEqual(config(p.g),c)
}
function feuer(muzzle){
 const p=probe('carbine',60,{muzzle})
 p.step({pressed:true,fire:true})
 p.step()
 const blitz=p.b.getObjectByName('Mündungslicht')
 assert(blitz.visible)
 assert(!p.shots()[0].silent)
 return blitz.scale.x
}
nah(feuer('flash')/feuer('standard'),.33)
console.log({modelle,formen,laeufeNeu,koepfe,achsen,staende})
