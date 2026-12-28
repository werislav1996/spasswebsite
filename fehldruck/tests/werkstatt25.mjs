// node tests/werkstatt25.mjs
import assert from 'node:assert/strict'
import {W,probe,rig,V,hand,lokal,nah} from './animationsprobe.mjs'
import {config,groups,validConfig,fitsSlot,capacity,canPair} from '../ausruestung.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {gehaeuse,schaefte} from '../werkstatt-teile.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {treffer} from '../werkstatt-suche.js'
const {benchModel}=await import('../arms.js')
const neu={
 twin:'mp5 uzi mp7 sg550 aug famas m14ebr stgw57',
 curve:'mp mp5 carbine sg550 akm scar g36c vss vector aa12',
 stick:'pistol compact eagle b93 mp mp5 uzi vector mp9 fmg9',
 clear:'mp mp5 vector carbine akm scar g36c famas vss aa12 rifle fern m82 m14ebr g28 svd'
}
const ohne=['bow','harpoon','sechser','s18']
function get(o,name){const teil=o.getObjectByName(name);assert(teil,name);return teil}
function box(o){o.updateWorldMatrix(true,true);return new THREE.Box3().setFromObject(o)}
let magazine=0,staende=0,umbauten=0,modelle=0,schub=0,stummel=0,paare=0,wechsel=0,rahmengriffe=0
// Im Umbau bleibt die Unterkante der langen Magazine über der Teileleiste.
// Die zweite Hand hat bei Akimbo einen eigenen Kameraversatz.
function vorschau(p,name){
 p.s.montage={gun:p.g,time:.75}
 p.draw()
 for(const seite of p.g.akimbo?['R','L']:['R']){
  const mag=get(get(rig.scene,p.id+'-'+seite),name)
  mag.updateWorldMatrix(true,true)
  let unten=0
  mag.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry.attributes.paint)return
   const pos=o.geometry.attributes.position,q=new V()
   for(let i=0;i<pos.count;i++){
    q.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).project(rig.camera)
    unten=Math.max(unten,(1-q.y)*.5)
   }
  })
  assert(unten>0&&unten<.79,p.id+' '+seite+' '+name+' bei '+unten)
 }
 delete p.s.montage
}
function montage(id,c){
 const s=newGame(false,'tower'),w=s.w
 s.t=2;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp',id==='lever'?'carbine':'lever']
 w.slots=[s.startSide,...s.startGuns].map(W.makeGun)
 const g=W.current(w),init=g.mag+g.reserve
 for(const next of [c,config(g)]){
  assert(W.commitConfig(w,next,s.t),id)
  const r=w.install
  for(const f of [.31,.74,1.03]){
   const dt=r.start+f*r.duration-s.t
   s.t+=dt
   W.updateWeapons(s,{},dt)
   const q=restore(JSON.stringify(s),s.op)
   assert(q,id+' bei '+f)
   assert.deepEqual(q.w.install,w.install)
   assert.deepEqual(W.current(q.w),g)
   staende++
  }
  assert.equal(g.mag+g.reserve,init,id)
  assert.deepEqual(config(g),next)
  umbauten++
 }
}
for(const id of Object.keys(schaefte)){
 const form=Object.keys(gehaeuse[id]??{})[2]
 const arten=Object.keys(neu).filter(k=>neu[k].split(' ').includes(id))
 const zusatz=schaefte[id].filter(k=>k==='draht'||k==='stumpf'||k==='none'&&ohne.includes(id))
 const g=W.makeGun(id),serie=config(g)
 if(!form&&!arten.length&&!zusatz.length)continue
 modelle++
 for(let j=0;j<Math.max(arten.length,zusatz.length,1);j++){
  const magazineKey=arten[j]??serie.magazine
  const c={...serie,gehaeuse:form??'none',magazine:magazineKey,schaft:zusatz[j]??serie.schaft}
  assert(validConfig(g,null,c),id)
  const mods={[id]:{config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  montage(id,c)
  const n=capacity({id,...c}),bild=benchModel(id,{...c,mag:n})
  if(zusatz[j]==='draht'){
   const kurz=benchModel(id,{...c,geklappt:true})
   const schulter=b=>box(get(b,'Drahtkappe'))
   const lager=b=>get(b,'Schaft · draht')
   assert(schulter(bild).max.z>schulter(kurz).max.z+12,id)
   nah(lager(kurz).position.z,lager(bild).position.z)
   nah(schulter(bild).max.z-schulter(bild).min.z,schulter(kurz).max.z-schulter(kurz).min.z)
   assert(box(get(kurz,'Drahtholme')).min.z>=lager(kurz).position.z-1)
   schub++
  }
  if(zusatz[j]==='stumpf'){get(bild,'Schaft · stumpf');stummel++}
  if(zusatz[j]==='none')get(bild,'Abschlusskappe')
  if(form==='karabinerrahmen'){
   const p=probe(id,60,c)
   p.draw()
   const griff=get(p.b,'Rahmengriff')
   assert(griff.visible)
   const ort=lokal(hand('L'),griff)
   nah(ort.z,-2);nah(ort.y,-28)
   if(id==='b93')assert(!benchModel(id,{...c,support:'fold'}).getObjectByName('Rahmengriff'))
   rahmengriffe++
  }
  if(!arten[j])continue
  magazine++
  const k=arten[j],name='Magazin · '+k,teil=get(bild,name)
  assert(groups(g).find(r=>r.key==='magazine').options.some(o=>o.value===k&&o.label.endsWith(String(n))))
  if(k==='twin'){
   assert(get(teil,'Doppeltrommel · links').position.x<0)
   assert(get(teil,'Doppeltrommel · rechts').position.x>0)
  }else{
   if(k==='clear'){
    assert.equal(n,capacity(g))
    assert(get(teil,'Klarsichthülle').material.transparent)
   }else get(teil,k==='curve'?'Bogenmagazin':'Überlanges Magazin')
   const wenig=benchModel(id,{...c,mag:3})
   for(const [o,zahl] of [[get(wenig,name),3],[teil,n]]){
    const reihe=get(o,'Sichtpatronen')
    assert.equal(reihe.children[0].geometry.drawRange.count,zahl*reihe.userData.indices,id+' '+k)
   }
  }
  // Reste eines halbgeleerten Magazins werden beim normalen Wechsel
  // aufgehoben. Beim Schnellwechsel landen sie im abgeworfenen Modell.
  if(W.usesMagazine(id))for(const schnell of [false,true]){
   const p=probe(id,60,c)
   p.fill(3);p.g.reserve=n
   p.step({reload:true});p.step();p.step()
   p.step({reload:schnell})
   const r=p.w.reload
   assert.equal(!!r.fast,schnell,id+' '+k)
   for(const u of [.29,.36,.47,.67,.72,.87,1.04])p.phase(r,u)
   const abwurf=p.events.filter(e=>e.type==='spentMag')
   assert.deepEqual(abwurf.map(e=>[e.magazine,e.remaining]),schnell?[[k,3]]:[],id+' '+k)
   assert.equal(p.count(),n+(schnell?0:3),id+' '+k)
   wechsel++
  }
  for(const akimbo of canPair(id)?[false,true]:[false]){
   if(akimbo)paare++
   const p=probe(id,60,{...c,akimbo}),ziel=n*(akimbo?2:1)
   if(k==='stick'||k==='curve')vorschau(p,name)
   p.fill(0);p.g.reserve=ziel;p.draw()
   const m=get(p.b,name).parent,ort=m.position.clone()
   p.step({reload:true})
   const r=p.w.reload
   assert(r,id+' '+k)
   for(let i=1;i<=40;i++){
    p.phase(r,i/40)
    assert(lokal(hand('L'),p.b).toArray().every(Number.isFinite))
    assert.equal(p.count(),ziel,id+' '+k)
    if(i===11&&['stick','curve','twin'].includes(k))assert(m.position.distanceTo(ort)>10,id+' '+k)
   }
   p.phase(r,1.04)
   assert.equal(p.mag(),ziel,id+' '+k)
   assert(m.position.distanceTo(ort)<.001,id+' '+k+' eingerastet')
  }
 }
}
assert.deepEqual([magazine,modelle,schub,stummel,rahmengriffe],[44,47,17,25,5])
for(const [q,n] of Object.entries({Doppeltrommel:17,Bogenmagazin:10,Transparent:22,Bullpup:13,Skelettchassis:9}))
 assert.equal(treffer(q).length,n,q)
console.log({magazine,modelle,schub,stummel,paare,umbauten,staende,wechsel,rahmengriffe})
