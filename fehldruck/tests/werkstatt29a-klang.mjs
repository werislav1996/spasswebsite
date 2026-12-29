import {ladeLeise29bc} from '../audio/werkstatt29bc.js'
// node tests/werkstatt29a-klang.mjs
// Alle 56 Entwürfe durch dieselbe Simulation wie in der 3D-Werkstatt führen.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {werk} from '../audio/werk.js'
import {arsenal42} from '../audio/arsenal42.js'
import {ladeKlang100} from '../audio/arsenal100.js'
import {installArsenal,dampedKey} from '../arsenalklang.js'
import {ausbau29a,griff29a,ladeC96,schuss29a} from '../audio/werkstatt29a.js'
import {mischeEigenklang} from '../audio/nahklang.js'
import {auswahl29a} from '../werkstatt-29a.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,makeGun,updateWeapons} from '../weapons.js'
import {canPair,validConfig,config} from '../ausruestung.js'
import {muendungen} from '../werkstatt-teile.js'
import {neu29a} from './werkstatt29a-liste.mjs'

const ctx={createBuffer(c,length,sampleRate){
 assert.equal(c,1)
 assert.equal(sampleRate,32000)
 const x=new Float32Array(length)
 return {sampleRate,getChannelData:()=>x}
}}
const clips=new Map()
const lesen=name=>{
 assert(clips.has(name),name)
 return clips.get(name).getChannelData(0)
}
const energie=x=>x.reduce((sum,v)=>sum+v*v,0)
for(const [bank,name] of [[werk,'werk'],[arsenal42,'arsenal42']]){
 const b=readFileSync(new URL('../audio/'+name+'.wav',import.meta.url))
 const pcm=new Int16Array(b.buffer,b.byteOffset+44,(b.length-44)/2)
 for(const id of [...Object.keys(auswahl29a),'quiet','mp9Quiet','fmg9Quiet'])for(let j=0;j<4;j++){
  const key=id+j
  if(!bank[key])continue
  const [start,n]=bank[key],clip=ctx.createBuffer(1,n,32000)
  clip.getChannelData(0).set(Float32Array.from(pcm.subarray(start,start+n),x=>x/32768))
  clips.set(key,clip)
 }
}
installArsenal(ctx,clips)
ladeC96(ctx,clips)
assert.deepEqual(new Set(Object.keys(auswahl29a)),new Set(neu29a))
const paare=new Set(),quellen=new Set()
let marken=0,gedaempft=0
for(const id of Object.keys(auswahl29a)){
 ladeKlang100(ctx,clips,id)
 ladeLeise29bc(ctx,clips,id)
 assert(!ausbau29a(makeGun(id)))
 for(const stil of [true,'frei']){
  const profil=entwurf(id,null,stil),g=current(schiessstand(id,{[id]:profil}).w)
  assert(ausbau29a(g),id)
  // Abbruch nach dem ersten Drittel. Keine späteren Prüfgeräusche.
  const s=vorfuehrung(g,profil,'inspect').zeige(.81),rest=[]
  assert(s.w.inspect)
  for(let j=0;j<270;j++){
   s.t+=1/120
   updateWeapons(s,j===0?{inspect:true}:{},1/120,e=>{if(e.inspection)rest.push(e)})
  }
  assert(!s.w.inspect)
  assert.deepEqual(rest,[],id)
  for(const art of ['shot','inspect','reload']){
   const film=vorfuehrung(g,profil,art),haende=new Set()
   film.zeige(film.dauer,e=>{
    if(e.type!=='mechanic'||e.action==='ready'||e.schnell&&!e.erster)return
    const q=griff29a(ctx,clips,e,g)
    assert(q&&q.pegel>.1&&q.pegel<.81&&q.rate>.7&&q.rate<1.3,id+' '+e.action)
    const b=clips.get(q.clip)
    assert(b&&energie(lesen(q.clip))>1,q.clip)
    const erneut=griff29a(ctx,clips,e,g)
    assert.equal(b,clips.get(erneut.clip))
    haende.add(e.hand)
    marken++
   })
   if(g.akimbo&&art!=='shot'){assert.equal(haende.size,2,id+' '+art);paare.add(id)}
  }
  for(let k=0;k<4;k++){
   const take=(name,leise)=>{
    const basis=name+k,org=lesen(basis)
    mischeEigenklang(clips.get(basis),id,leise)
    const vorher=org.slice(),clip=schuss29a(ctx,clips,basis,g,leise),x=lesen(clip)
    assert.notEqual(clip,basis)
    assert.deepEqual(org,vorher,'Serienpuffer '+id)
    assert.notDeepEqual(x,org,'Gehäuse '+id)
    assert.equal(x,lesen(schuss29a(ctx,clips,basis,g,leise)))
    assert(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1),clip)
    return x
   }
   const laut=take(id,false)
   quellen.add(laut.subarray(128,224).join())
   if(!muendungen(id).includes('suppressor'))continue
   const leise=take(clips.has(id+'Quiet0')?id+'Quiet':dampedKey(id),true)
   // Der Mischer hält den mechanischen Anteil hörbar. Den Tiefpass auf
   // dem leisen Weg ignorieren wir hier zugunsten einer oberen Schranke.
   const gain=id==='eagle'?.715:.54
   assert(energie(leise)*gain**2<.4*energie(laut)*.91**2,id+' Dämpfung')
   gedaempft++
  }
 }
}
assert.equal(quellen.size,28*2*4)
assert.equal(paare.size,8)
let paartests=0
for(const id of neu29a.filter(canPair))for(const gehaeuse of ['modern29','frei29']){
 const g=makeGun(id),p={config:{...config(g),gehaeuse,akimbo:true}}
 assert(validConfig(g,null,p.config),id)
 const muster=current(schiessstand(id,{[id]:p}).w)
 const s=vorfuehrung(muster,p,'shot').zeige(0)
 current(s.w).handwahl=true
 const ev=[]
 function tick(i={}){s.t+=1/120;updateWeapons(s,i,1/120,e=>ev.push(e))}
 tick({fire:true,pressed:true,links:true,rechts:true,linksDruck:true,rechtsDruck:true})
 tick()
 assert.deepEqual(ev.filter(e=>e.type==='shot').map(e=>e.hand),['L','R'],id)
 if(['mp','mp5','uzi'].includes(id))
  assert.deepEqual(ev.filter(e=>e.action==='spring').map(e=>e.hand).sort(),['L','R'],id)
 paartests++
}
assert.equal(paartests,34)
for(const [name,b] of clips){
 if(!name.startsWith('29a_')&&!name.startsWith('c96Quiet'))continue
 const x=b.getChannelData(0)
 assert(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1),name)
 assert(Math.abs(x.at(-1))<.002,name)
}
function klang(id,k,a={}){
 const g={...makeGun(id),gehaeuse:'frei29',...a}
 return griff29a(ctx,clips,{id,action:k,inspection:true},g)
}
for(const [id,a,b] of [['fmg9','fold','lock'],['g18','click','slide'],['p08','boltBack','boltForward'],
 ['mp7','tick','lock'],['thompson','grip','lock'],['c96','grip','insert'],['vp9','boltBack','boltForward']])
 assert.notDeepEqual(lesen(klang(id,a).clip),lesen(klang(id,b).clip),id)
for(const id of ['ppsh','thompson'])assert.notEqual(klang(id,'lock',{magazine:'drum'}).clip,klang(id,'lock').clip)
for(const id of ['p210','m92'])assert.notEqual(klang(id,'slide',{slide:'match'}).rate,klang(id,'slide',{slide:'stainless'}).rate)
console.log(quellen.size,'Schussvarianten,',gedaempft,'gedämpfte Varianten,',marken,'Kontakte und',paartests,'Paar-Konfigurationen geprüft.')
