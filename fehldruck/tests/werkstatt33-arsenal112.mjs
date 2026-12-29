// node tests/werkstatt33-arsenal112.mjs · Montage, Füllstände und Bewegungsachsen
import assert from 'node:assert/strict'
import {probe,W,hand,lokal,nah} from './animationsprobe.mjs'
import {neu12} from './arsenal112-liste.mjs'
import {config,groups,validConfig,waehleTeil,capacity,klappbar} from '../ausruestung.js'
import {treffer} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {getrennt} from './werkstatt-kontakt.mjs'
const {benchModel}=await import('../arms.js')

const neu={
 tkb059:{clear:45,stick:75},gyrojet:{stick:12,clear:9},gm94:{clear:3},
 fg42:{curve:35,clear:20},ash12:{clear:10,curve:25,twin:48},
 calico:{clear:50,light:30},f2000:{light:20,curve:45,twin:80},neostead:{clear:12}
}
function sichtbar(root,name){
 let teil
 root.traverseVisible(o=>{if(o.name===name)teil=o})
 assert(teil,root.name+' ohne '+name)
 return teil
}
let profile=0,wechsel=0,rohre=0
assert.deepEqual(treffer('3.3'),neu12)
for(const id of neu12){
 const basis=config({id})
 const werte=(c,key)=>groups({id,...c}).find(r=>r.key===key)?.options.map(o=>o.value)??[]
 assert(werte(basis,'vorderschaft').length>=3)
 assert(werte(basis,'grip').length>=6)
 assert(werte(basis,'optic').length>=4)
 if(!neu[id])assert.equal(werte(basis,'magazine').length,0,id+' feste Kammern')
 for(const gehaeuse of werte(basis,'gehaeuse')){
  const c=waehleTeil({id,...basis},'gehaeuse',gehaeuse)
  for(const {key,options} of groups({id,...c}))for(const {value,disabled} of options){
   const wahl=waehleTeil({id,...c},key,value)
   assert.equal(validConfig({id},null,wahl),!disabled,id+' '+key+' '+value)
   if(disabled)continue
   const mods={[id]:{config:wahl,variant:''}}
   assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(mods)}),mods)
   profile++
  }
 }
 const frei=entwurf(id,null,'frei').config
 const p=probe(id,60,frei)
 p.draw()
 if(klappbar(frei.schaft)){
  assert(W.commitConfig(p.w,{...frei,geklappt:true},p.s.t))
  const a=p.w.install
  for(const f of [.23,.47,.69,1])p.phase(a,f)
  assert(p.g.geklappt)
 }
 p.step({inspect:true})
 const blick=p.w.inspect
 for(const t of [.24,.48,.76,1])p.phase(blick,t)
 for(const [magazine,n] of Object.entries(neu[id]??{})){
  const q=probe(id,60,{...frei,magazine:'standard'})
  const c={...config(q.g),magazine}
  assert.equal(capacity({id,...c}),n)
  q.draw()
  const achse=id==='fg42'||id==='calico'
  const anfang=achse&&lokal(sichtbar(q.b,'Magazin · standard').parent,q.b)
  const bestand=q.count()
  assert(W.commitConfig(q.w,c,q.s.t))
  const a=q.w.install
  q.phase(a,.28)
  if(achse){
   const weg=lokal(sichtbar(q.b,'Magazin · standard').parent,q.b).sub(anfang)
   assert(id==='fg42'?weg.x< -100:weg.y>90,id+' falsche Entnahmeachse')
  }
  q.phase(a,1.1)
  assert.equal(q.g.magazine,magazine)
  assert.equal(q.count(),bestand)
  const rohr=id==='gm94'||id==='neostead'
  const pruefen=()=>{
   if(magazine!=='clear')return
   if(rohr){
    let zahl=0
    sichtbar(q.b,'Sichtröhren').traverseVisible(o=>{if(o.name.startsWith('Rohrpatrone '))zahl++})
    assert.equal(zahl,q.mag(),id+' sichtbare Ladungen')
    rohre++
   }else{
    const m=sichtbar(q.b,'Magazin · clear')
    const rund=m.getObjectByName('Sichtpatronen')
    assert.equal(rund.visible,q.mag()>0,id)
    assert.equal(rund.children[0].geometry.drawRange.count,q.mag()*rund.userData.indices,id)
   }
  }
  q.g.reserve=n
  for(const rest of [n,Math.floor(n/2),1,0]){
   q.fill(rest)
   q.draw()
   pruefen()
  }
  q.step({reload:true})
  const r=q.w.reload
  for(const [zeit,marke] of r.marks){
   q.phase(r,zeit/r.duration)
   if(marke==='shell')pruefen()
  }
  assert.equal(q.mag(),n)
  assert.equal(q.count(),n)
  pruefen()
  if(achse)nah(lokal(sichtbar(q.b,'Magazin · '+magazine).parent,q.b).distanceTo(anfang),0)
  if(magazine==='twin')for(const seite of ['links','rechts'])sichtbar(q.b,'Doppeltrommel · '+seite)
  wechsel++
 }
}
// Die Stützhand folgt dem beweglichen Vordergriff über den ganzen Pumpweg.
for(const id of ['gm94','neostead'])for(const support of ['kurz','vertical','angled']){
 const p=probe(id,120,{support,vorderschaft:'sport',magazine:'clear'})
 p.draw()
 const schlitten=sichtbar(p.b,'Pumpenschlitten')
 const griff=sichtbar(schlitten,{kurz:'Kurzgriff',vertical:'Vordergriff',angled:'Handstopp'}[support])
 const start=lokal(griff,p.b),sitz=lokal(hand('L'),griff)
 p.step({pressed:true,fire:true})
 p.step({},.40)
 assert(lokal(griff,p.b).z<start.z-55,id+' '+support)
 nah(lokal(sichtbar(p.b,'Anker · Stütze'),p.b).z,lokal(griff,p.b).z)
 nah(lokal(hand('L'),griff).distanceTo(sitz),0,.1)
}
// Die beiden Modulträger nutzen im Kit eine tiefere gemeinsame Schiene.
// Auch bei leerem Zubehörplatz müssen Griffe und Unterläufe Kontakt haben.
let montagen=0
for(const id of ['ash12','f2000'])for(const gehaeuse of ['kitmodern','kittaktik']){
 const c={...config({id}),gehaeuse}
 const werte=key=>groups({id,...c}).find(r=>r.key===key).options.filter(o=>!o.disabled).map(o=>o.value)
 for(const support of werte('support'))for(const vorderschaft of werte('vorderschaft')){
  const bau={...c,support,vorderschaft}
  assert(validConfig({id},null,bau))
  const inseln=getrennt(benchModel(id,{config:bau}))
  assert.equal(inseln.length,1,[id,gehaeuse,support,vorderschaft,...inseln.map(o=>o.name)].join(' '))
  montagen++
 }
}
assert.equal(wechsel,16)
assert.equal(montagen,104)
console.log({profile,wechsel,rohre,montagen})
