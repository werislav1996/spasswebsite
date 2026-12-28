// node tests/werkstatt29bc-klang.mjs
// Echte Werkstatt-Takte mit der lokalen PCM-Bank und dem Offline-Synthesizer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {werk} from '../audio/werk.js'
import {arsenal42} from '../audio/arsenal42.js'
import {ladeKlang100} from '../audio/arsenal100.js'
import {installArsenal,dampedKey} from '../arsenalklang.js'
import {installSpecial} from '../sonderklang.js'
import {ausbau29bc,griff29bc,ladeLeise29bc,schuss29bc,bewegung29bc,abkuehlen29bc} from '../audio/werkstatt29bc.js'
import {mischeEigenklang} from '../audio/nahklang.js'
import {ids29b,ids29c} from '../werkstatt-29bc.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,makeGun,updateWeapons} from '../weapons.js'
import {muendungen} from '../werkstatt-teile.js'
import {setRounds} from '../munition.js'

const ids=[...ids29b,...ids29c]
assert.equal(new Set(ids).size,64)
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
 for(const id of ids)for(const base of [id,id+'Quiet'])for(let j=0;j<4;j++){
  const key=base+j
  if(!bank[key])continue
  const [start,n]=bank[key],clip=ctx.createBuffer(1,n,32000)
  clip.getChannelData(0).set(Float32Array.from(pcm.subarray(start,start+n),x=>x/32768))
  clips.set(key,clip)
 }
}
installSpecial(ctx,clips)
installArsenal(ctx,clips)
abkuehlen29bc(ctx,clips)
const muster=(id,stil='frei')=>{
 const p=entwurf(id,null,stil)
 return current(schiessstand(id,{[id]:p}).w)
}
const neueDaempfer=['stgw57','pkm','sks','k31','wa2000','mosin','m1918','rpd','ksg','w1897','striker','shockwave','six12']
const quellen=new Set()
let marken=0,gedaempft=0
for(const id of ids){
 ladeKlang100(ctx,clips,id)
 ladeLeise29bc(ctx,clips,id)
 const serie=makeGun(id)
 assert(!ausbau29bc(serie))
 const ruhig=muendungen(id).includes('suppressor')
 if(neueDaempfer.includes(id)){
  assert(ruhig,id)
  for(let n=0;n<4;n++){
   const key=id+'Quiet'+n
   assert(energie(lesen(key))>1,key)
   assert.equal(schuss29bc(ctx,clips,key,{...serie,muzzle:'suppressor'},true),key)
  }
 }
 for(const stil of [true,'frei']){
  const p=entwurf(id,null,stil),g=muster(id,stil)
  assert(ausbau29bc(g),id)
  for(const art of ['shot','inspect','reload']){
   if(id==='bar'&&art==='reload')continue
   const f=vorfuehrung(g,p,art),ev=[]
   f.zeige(f.dauer,e=>{
    if(e.type!=='mechanic'||e.action==='ready')return
    const q=griff29bc(ctx,clips,e,g)
    assert(q&&q.pegel>.1&&q.pegel<.81&&q.rate>.7&&q.rate<1.3,id+' '+e.action)
    const b=clips.get(q.clip)
    assert(b&&energie(lesen(q.clip))>.7,q.clip)
    assert.equal(b,clips.get(griff29bc(ctx,clips,e,g).clip))
    if(e.koppeln)assert(!q.abwurf)
    ev.push(e)
    marken++
   })
   if(art==='inspect')assert(ev.length>=3,id)
   if(art==='shot'&&id==='spas')assert.equal(ev.some(e=>e.action==='pumpBack'),g.fireMode==='pump')
   if(art==='reload'&&id==='benelli')assert.equal(ev.filter(e=>e.action==='shell').length,g.mag)
   if(art==='reload'&&id==='quad')assert.deepEqual(ev.find(e=>e.action==='lock').tubes,[true,true,true,true])
   if(art==='reload'&&id==='flare')assert.equal(ev.find(e=>e.action==='lock').load,g.selected)
  }
  for(let n=0;n<4;n++){
   const take=(base,leise)=>{
    const key=base+n,org=lesen(key)
    mischeEigenklang(clips.get(key),id,leise)
    const vorher=org.slice(),clip=schuss29bc(ctx,clips,key,g,leise),x=lesen(clip)
    assert.notEqual(clip,key)
    assert.deepEqual(org,vorher,'Serienpuffer '+id)
    assert.notDeepEqual(x,org,'Gehäuse '+id)
    assert.equal(x,lesen(schuss29bc(ctx,clips,key,g,leise)))
    return x
   }
   const laut=take(id,false)
   quellen.add(laut.subarray(128,224).join())
   if(!ruhig)continue
   const leise=take(clips.has(id+'Quiet0')?id+'Quiet':dampedKey(id),true)
   const schwer=['s18','pkm','m82','rotation','lmg','mg42','m60','m95','m1919','mag58','rpd'].includes(id)
   const lang=['svd','g28','m14ebr','sg550sn','k31','stgw57','sks','ksg','fern','rifle','pump','lever','wa2000','fal','g3','sg553'].includes(id)
   const gain=schwer?.715:lang?.606:.54
   const anteil=energie(leise)*gain**2/(energie(laut)*.91**2)
   assert(anteil<.54,id+' Dämpfung '+anteil)
   gedaempft++
  }
 }
}
assert.equal(quellen.size,64*2*4)
const ton=(id,action,e={},teile={})=>griff29bc(ctx,clips,{id,action,...e},{...muster(id),...teile})
for(const [id,auf,zu] of [['k31','boltBack','boltForward'],['rifle','boltBack','boltForward'],
 ['lever','lever','latch'],['ksg','mode','pumpBack'],['bow','string','lock'],['six12','insert','lock'],
 ['bar','grip','tick'],['shield','unlatch','lock'],['rivet','insert','lock']])
 assert.notDeepEqual(lesen(ton(id,auf).clip),lesen(ton(id,zu).clip),id)
assert.notEqual(ton('rotation','lock',{},{magazine:'box'}).clip,ton('rotation','lock',{},{magazine:'drum'}).clip)
assert.notEqual(ton('m1918','lock',{},{magazine:'light'}).clip,ton('m1918','lock',{},{magazine:'twin'}).clip)
assert.notEqual(ton('xm25','mode',{luft:true}).clip,ton('xm25','mode',{luft:false}).clip)
for(const id of ['lmg','m60','pkm','mag58','m1919','rpd']){
 const q=griff29bc(ctx,clips,{id,action:'insert'},muster(id,true))
 assert(q.clip.endsWith('_stoff')&&!q.oberflaeche&&!q.abwurf,id)
}
for(const id of ['sg550','g36c']){
 const g=muster(id),p=entwurf(id,null,'frei')
 const s=vorfuehrung(g,p,'shot').zeige(0),ev=[]
 for(let i=0;i<100;i++){
  s.t+=1/120
  updateWeapons(s,i?{}:{koppeln:true},1/120,e=>{if(e.koppeln)ev.push(e)})
 }
 assert.equal(ev.filter(e=>e.action==='lock').length,1,id)
 assert.equal(griff29bc(ctx,clips,ev.find(e=>e.action==='out'),g).abwurf,false)
}
for(const id of ['g11','an94'])for(const n of [1,2,3]){
 const g=muster(id),p=entwurf(id,null,'frei')
 setRounds(g,Array(n).fill(g.selected))
 const f=vorfuehrung(g,p,'shot'),schuesse=[]
 f.zeige(f.dauer,e=>{if(e.type==='shot')schuesse.push(e.folge)})
 assert.deepEqual(schuesse,id==='g11'&&n===3?[3,2,1]:n===1?[1]:[2,1],id)
}
for(const id of ['fern','s18','famas','g28','harpoon']){
 const g=muster(id,id==='famas'?true:'frei'),w={},s={w,t:1}
 const bewege=bewegung29bc(),ev=[]
 for(const wert of [0,.18,.64,.81,.91,.78,.86,.42,.12,0]){
  w.aim=w.brace=wert
  if(wert===.64)w.einholZeit=s.t
  bewege(s,g,e=>ev.push(e.action))
  s.t+=1/60
 }
 assert.deepEqual(ev,({fern:['klappe','klappe'],s18:['aufsetzen'],harpoon:['einholen']})[id]??['zweibein'],id)
}
for(const [name,b] of clips){
 if(!name.startsWith('29bc_')&&!name.includes('Quiet'))continue
 const x=b.getChannelData(0)
 assert(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1),name)
 assert(Math.abs(x.at(-1))<.004,name)
}
console.log(ids.length,'Modelle,',quellen.size,'Schussvarianten,',gedaempft,'gedämpfte Varianten,',marken,'Kontakte und 13 neue Serien-Dämpfer geprüft.')
