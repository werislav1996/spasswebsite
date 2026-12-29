import {modul33} from '../werkstatt-33.js'
// node tests/werkstatt29d-klang.mjs
// Bank, echte Spielereignisse und Kontakte beider Kitstufen, ohne Audiogerät.
import assert from 'node:assert/strict'
import {aufnahme} from './klangvergleich.mjs'
import {alle142} from './arsenal142-liste.mjs'
import {readFileSync} from 'node:fs'
import {werk} from '../audio/werk.js'
import {arsenal42} from '../audio/arsenal42.js'
import {ladeKlang100,griff100} from '../audio/arsenal100.js'
import {installSpecial} from '../sonderklang.js'
import {installArsenal,dampedKey} from '../arsenalklang.js'
import {ladeC96} from '../audio/werkstatt29a.js'
import {ladeLeise29bc} from '../audio/werkstatt29bc.js'
import {griff29d,schuss29d,bewegung29d} from '../audio/werkstatt29d.js'
import {mischeEigenklang} from '../audio/nahklang.js'
import {kitIds,kitStufe,kitTraeger} from '../werkstatt-kits.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,makeGun,updateWeapons,commitConfig} from '../weapons.js'
import {muendungen} from '../werkstatt-teile.js'
import {config,traeger} from '../ausruestung.js'
import {moduleNamen} from '../unterlauf.js'

const ctx={createBuffer(c,n,sampleRate){
 assert.equal(c,1)
 assert.equal(sampleRate,32000)
 const x=new Float32Array(n)
 return {sampleRate,getChannelData:()=>x}
}}
const clips=new Map(),takes=new Set(),module=new Set()
const lese=key=>{assert(clips.has(key),key);return clips.get(key).getChannelData(0)}
const energie=x=>x.reduce((r,v)=>r+v*v,0)
for(const [bank,name] of [[werk,'werk'],[arsenal42,'arsenal42']]){
 const b=readFileSync(new URL('../audio/'+name+'.wav',import.meta.url))
 const pcm=new Int16Array(b.buffer,b.byteOffset+44,(b.length-44)/2)
 for(const [key,[ab,n]] of Object.entries(bank)){
  if(n>64000)continue
  const clip=ctx.createBuffer(1,n,32000)
  clip.getChannelData(0).set(Float32Array.from(pcm.subarray(ab,ab+n),x=>x/32768))
  clips.set(key,clip)
 }
}
installSpecial(ctx,clips)
installArsenal(ctx,clips)
ladeC96(ctx,clips)
let marken=0,gedaempft=0,paare=0
function kontakt(e,g,a){
 const ton=griff29d(ctx,clips,e,g,a)
 assert(ton&&ton.pegel>.1&&ton.pegel<.8&&ton.rate>.69&&ton.rate<1.31,g.id+' '+e.action)
 const daten=lese(ton.clip)
 assert(energie(daten)>.5,ton.clip)
 assert.equal(daten,lese(griff29d(ctx,clips,e,g,a).clip))
 marken++
 return ton
}
function quelle(g,take,ruhig){
 const org=lese(take)
 mischeEigenklang(clips.get(take),g.id,ruhig)
 const vorher=org.slice(),name=schuss29d(ctx,clips,take,g,ruhig),pcm=lese(name)
 assert.notEqual(name,take)
 assert.deepEqual(vorher,org,take+' unverändert')
 assert.deepEqual(vorher.subarray(0,96),pcm.subarray(0,96),take+' Anschlag')
 assert.notDeepEqual(vorher,pcm,name)
 assert.equal(pcm,lese(schuss29d(ctx,clips,take,g,ruhig)))
 return pcm
}
assert.deepEqual([...kitIds].sort(),[...alle142].sort())
const stufen=['kitmodern','kittaktik']
for(const id of kitIds){
 ladeKlang100(ctx,clips,id)
 ladeLeise29bc(ctx,clips,id)
 const original=makeGun(id)
 assert.equal(schuss29d(ctx,clips,id+'0',original,false),id+'0')
 assert.equal(griff29d(ctx,clips,{id,action:'grip'},original),null)
 for(const art of stufen){
  const p=entwurf(id,null,art),g=current(schiessstand(id,{[id]:p}).w)
  assert.equal(g.gehaeuse,art)
  if(g.akimbo)paare++
  for(let j=0;j<4;j++){
   const laut=quelle(g,id+j,false)
   const klang=aufnahme(laut)
   assert(!takes.has(klang),id+' '+art+' · doppelte Aufnahme '+j)
   takes.add(klang)
   if(muendungen(id).includes('suppressor')){
    const key=clips.has(id+'Quiet0')?id+'Quiet':dampedKey(id)
    const leise=quelle({...g,muzzle:'suppressor'},key+j,true)
    assert(energie(leise)*.715**2<energie(laut)*.91**2*.56,id+' Dämpfer')
    gedaempft++
    if(id==='double')assert.notDeepEqual(leise,quelle({...g,muzzle:'duplex'},key+j,true))
   }
  }
  for(const typ of ['shot','inspect','reload']){
   if(id==='bar'&&typ==='reload')continue
   const f=vorfuehrung(g,p,typ),bewegung=bewegung29d(),haende=new Set(),riegel=[]
   for(let t=0;t<f.dauer+.04;t+=.04){
    const s=f.zeige(t,e=>{
     if(e.type!=='mechanic'||e.action==='ready'||e.schnell&&!e.erster)return
     const ton=kontakt(e,g),{clip}=ton
     if(e.koppeln)assert(!ton.abwurf,clip)
     if(id==='revolver'&&e.action==='insert')assert.equal(clip.endsWith('_lader'),g.extra==='speedloader')
     if(e.action==='belt')assert.equal(clip.endsWith('_glied'),typ==='shot')
     haende.add(e.hand)
    })
    bewegung(s,current(s.w),(e,q)=>{
     kontakt(e,q)
     if(e.action==='riegel')riegel.push(e.hand)
    })
   }
   if(typ==='inspect'){
    assert.deepEqual(riegel,g.akimbo?['R','L']:['L'],id)
    // Nach einem Abbruch ist auch der noch nicht berührte Riegel still.
    const s=f.zeige(.17)
    bewegung(s,current(s.w),()=>assert.fail('Riegel vor dem Kontakt'))
    for(let i=0;i<44;i++){
     s.t+=.09
     updateWeapons(s,i?{}:{inspect:true},.09,()=>{})
     bewegung(s,current(s.w),()=>assert.fail('Riegel nach dem Abbruch'))
    }
   }
   if(g.akimbo&&typ!=='shot')assert.equal(haende.size,2,id)
  }
  // Im Einsatz ist beim Ansetzen noch das alte Modell aktiv.
  const s=schiessstand(id,{[id]:{config:config({id})}}),w=s.w,bewege=bewegung29d()
  const liste=[],emit=e=>{
   if(e.type==='mechanic'&&e.action!=='ready')liste.push(kontakt(e,current(w),w.install).clip)
  }
  s.t=5
  assert(commitConfig(w,p.config,s.t,emit),id)
  for(let j=0;w.install&&j<250;j++){
   s.t+=1/120
   updateWeapons(s,{},1/120,emit)
   bewege(s,current(w),(e,q)=>liste.push(kontakt(e,q).clip))
  }
  assert(!w.install,id)
  const basis='29d_'+id+'_'+kitStufe(g)+'_'
  assert(liste[0].startsWith(basis+'ansetzen')&&liste[1]===basis+'auflage'&&liste[2].startsWith(basis+'einrasten'),liste.join(' '))
 }
}
assert.equal(takes.size,kitIds.length*stufen.length*4)
assert.equal(gedaempft,102*2*4)

for(const id of kitIds.filter(traeger))for(const gehaeuse of stufen)for(const support of Object.keys(moduleNamen)){
  if(modul33[id]&&modul33[id]!==support)continue
 const p={config:config({id,gehaeuse,support})}
 const s=schiessstand(id,{[id]:p}),g=current(s.w),aktionen=[]
 if(gehaeuse==='kitmodern'&&kitTraeger(id)){
  assert(!g.under,id+' erst ab Stufe II')
  continue
 }
 s.t=4
 function emit(e){
  if(e.type==='mechanic'){
   const q=kontakt(e,g)
   assert(q.clip.endsWith('_'+support),q.clip)
   if(e.action==='underSwitch')assert.equal(q.rate===1,g.under.active)
   aktionen.push(e.action)
  }else if(e.type==='shot'){
   assert.equal(e.id,support)
   const x=quelle(e,support+'0',false)
   module.add(aufnahme(x))
  }
 }
 function tick(i={},n=1){
  for(let j=0;j<n;j++){s.t+=1/120;updateWeapons(s,i,1/120,emit)}
 }
 tick({under:true});tick({},42)
 if(!g.under.rounds.length){tick({reload:true});tick({},321)}
 tick({fire:true,pressed:true});tick({},120)
 tick({reload:true});tick({},321)
 tick({under:true});tick({},42)
 assert.equal(aktionen.filter(k=>k==='underSwitch').length,2)
 assert.equal(aktionen.includes('underPump'),support==='repetier')
 assert(aktionen.includes('underOpen')&&aktionen.includes('underClose'),support)
}
assert.equal(module.size,(14+6)*4+4)
// Ein Kit mit geänderter Mechanik muss auch aus dem warmen Cache
// noch die richtige Aufnahme liefern.
function probe(id,action,teile={},status={}){
 const g={...makeGun(id),gehaeuse:'kittaktik',...teile}
 return lese(kontakt({id,action,...status},g).clip)
}
const rechts=probe('ksg','mode',{},{rohr:1})
const links=probe('ksg','mode',{},{rohr:0})
const vorwahl=probe('ksg','mode')
assert.notDeepEqual(rechts,links)
assert.notDeepEqual(vorwahl,links)
assert.notDeepEqual(vorwahl,rechts)
const kombi=probe('sg550','lock',{support:'werfer',laser:'combo'},{montage:true})
assert.notDeepEqual(kombi,probe('sg550','lock',{support:'werfer',laser:'none'},{montage:true}))
assert.notDeepEqual(kombi,probe('sg550','lock',{support:'none',laser:'combo'},{montage:true}))
for(const [id,k,a,b] of [
 ['quad','riegel',{tubes:[true,false,false,true]},{tubes:[false,true,true,false]}],
 ['shield','riegel',{laser:'light'},{laser:'none'}],
 ['flamer','riegel',{mag:0},{mag:1}],
 ['nail','riegel',{mag:1},{mag:0}],
 ['m14ebr','riegel',{optic:'hybrid'},{optic:'iron'}],
 ['g36c','riegel',{optic:'thermal'},{optic:'prism'}],
 ['rotation','insert',{magazine:'clear'},{magazine:'long'}],
 ['m60','insert',{gehaeuse:'kitmodern'},{gehaeuse:'kittaktik'}]
]){
 const x=probe(id,k,a)
 assert.notDeepEqual(x,probe(id,k,b),id+' '+k)
 assert.equal(x,probe(id,k,a))
}
const rolle=bewegung29d(),harpune={id:'harpoon',gehaeuse:'kitmodern'},winden=[]
for(const [t,einholZeit] of [[2,1],[3,3],[3.03,3],[3.12,3],[4.02,4]])
 rolle({t,w:{einholZeit}},harpune,e=>winden.push(kontakt(e,harpune).clip))
assert.equal(winden.length,2)
assert(winden.every(k=>k.startsWith('29d_harpoon_1_einholen')))

const g={id:'garand',gehaeuse:'kittaktik'},e={id:g.id,action:'ping'}
assert.equal(griff29d(ctx,clips,e,g),null)
assert(energie(lese(griff100(ctx,clips,e).clip).slice(6400))>1)
const bewege=bewegung29d(),w={},s={w,t:0},signale=[],k31={id:'k31',...entwurf('k31',null,'kittaktik').config}
for(const x of [0,.5,.81,.73,.91,.48,.14,.83]){
 w.brace=x
 bewege(s,k31,e=>signale.push(kontakt(e,k31).clip))
}
assert.deepEqual(signale,['29d_k31_2_zweibein','29d_k31_2_zweibein'])
for(const [key,b] of clips)if(key.startsWith('29d_')){
 const x=b.getChannelData(0)
 assert(x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1),key)
 assert(Math.abs(x.at(-1))<.004,key)
}
console.log(kitIds.length*stufen.length,'Kits,',takes.size,'Direktaufnahmen,',gedaempft,'gedämpft,',marken,'Kontakte,',paare,'Paare und',module.size,'Modulwechsel geprüft.')
