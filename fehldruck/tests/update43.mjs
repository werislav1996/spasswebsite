// node tests/update43.mjs · Echte Waffenereignisse, ohne Browser oder Audiogerät.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {schiessstand} from '../progress.js'
import {current,applyDefault,makeGun} from '../weapons.js'
import {config,canPair} from '../ausruestung.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {vorlage,papierStart,auswertung,papierSchuss,blattwechsel} from '../zielbild.js'
import {alle100} from './arsenal100-liste.mjs'

let anzahl=0
function probe(g,profil,art){
 const vor=structuredClone(g),events=[]
 const v=vorfuehrung(g,profil,art)
 const sammle=e=>events.push(e)
 assert(v.dauer>.6&&Number.isFinite(v.dauer),g.id+' '+art)
 const halb=v.dauer*.5
 const mitte=structuredClone(v.zeige(halb,sammle))
 const ab=events.length
 const letzte=v.zeige(v.dauer,sammle)
 const nachher=structuredClone(letzte.w)
 assert.deepEqual(g,vor)
 if(art==='shot'){
  const schuss=events.filter(e=>e.type==='shot')
  assert(schuss.length,g.id)
  if(g.id==='g11'&&g.fireMode==='burst')assert.deepEqual(schuss.map(e=>e.folge),[3,2,1])
  if(g.silencer)assert(schuss[0].silencer)
 }else{
  assert(mitte.w[art],g.id+' '+art)
  assert(!letzte.w[art])
  assert(events.some(e=>e.type==='mechanic'))
  if(art==='reload')assert(current(letzte.w).mag>0,g.id)
  else assert.equal(current(letzte.w).mag,g.mag)
 }
 // Der Regler gibt beim Spulen nichts aus. Danach darf nur der zweite
 // Teil erklingen. Ein zweiter Durchlauf beginnt wieder mit demselben Stand.
 assert.deepEqual(v.zeige(halb).w,mitte.w)
 const rest=[]
 assert.deepEqual(v.zeige(v.dauer,e=>rest.push(e)).w,nachher)
 assert.deepEqual(rest,events.slice(ab))
 v.zeige(0)
 const wieder=[]
 v.zeige(v.dauer,e=>wieder.push(e))
 assert.deepEqual(wieder,events)
 assert.deepEqual(g,vor)
 anzahl++
}
for(const id of alle100){
 const g=current(schiessstand(id).w)
 for(const art of ['shot','inspect','reload'])if(id!=='bar'||art!=='reload')probe(g,{},art)
}
const teile=[['g11',{fireMode:'burst'}],['g28',{magazine:'long',muzzle:'suppressor'}],
 ['sw500',{extra:'speedloader'}],['g36c',{magazine:'coupled'}],['pkm',{magazine:'long'}]]
for(const id of alle100)if(canPair(id))teile.push([id,{akimbo:true}])
for(const [id,wahl] of teile){
 const profil={config:{...config(makeGun(id)),...wahl}}
 const g=applyDefault({mods:{[id]:profil}},makeGun(id))
 for(const k in wahl)assert.equal(g[k],wahl[k],id+' '+k)
 for(const art of ['inspect','reload','shot'])probe(g,profil,art)
}
assert.equal(auswertung([]),null)
const punkte=Array.from({length:10},(_,i)=>({x:(i+2)/100,y:0}))
const m=auswertung([{punkte:punkte.slice(0,6)},{punkte:punkte.slice(6)}])
assert.deepEqual(m,{r90:10,kern:9,punkte:10})
assert.equal(auswertung([{punkte:[{x:.06,y:-.08}]}]).kern,1)
const real=newGame()
papierStart(real)
assert(!real.papier)
const a=schiessstand('g28')
papierStart(a)
assert.equal(vorlage(a),null)
step(a,{pressed:true},1/120)
const ref=vorlage(a)
assert.equal(ref.werte.punkte,1)
assert.equal(ref.serie.length,1)
assert.notEqual(ref.serie,a.papier.serie)
const b=schiessstand('ksg')
papierStart(b,ref)
step(b,{pressed:true},1/120)
assert.equal(b.papier.werte.punkte,9)
assert.deepEqual(vorlage(b),ref)
assert.notEqual(b.papier.vorher,ref)
blattwechsel(b)
assert(!b.papier)
const c=schiessstand('g28')
papierStart(c,ref)
for(let i=0;i<91;i++)papierSchuss(c,{id:'g28',hand:'R',yaw:i?c.p.yaw:.6,pitch:c.p.pitch,pellets:1,kreis:{mitte:0,korn:0}})
assert.equal(c.papier.serie.length,90)
assert.equal(c.papier.werte.kern,90)
assert.deepEqual(vorlage(c),ref)
console.log(anzahl,'Vorschauen mit Spulen, Wiederholung und Tonmarken, 100 Modelle, Papier A/B und 90-Schuss-Grenze geprüft.')

// Nur die Werkstatt ist offen. Der Regler darf weder verdeckte Ereignisse
// auslösen noch bei jeder Bewegung den Audiokontext neu starten.
await import('./swiss-three.mjs')
const {player}=await import('../werkstatt-player.js')
const schalter=['model','shot','reload','inspect'].map(clip=>({dataset:{clip},setAttribute(){}}))
const elemente={Clips:{querySelectorAll:()=>schalter},Gun:{selectedOptions:[{textContent:'G11'}]}}
function el(k){return elemente[k]??={dataset:{},setAttribute(){},addEventListener(){}}}
const documentVorher=globalThis.document
let aus=0,an=0
const shots=[]
const audio={
 unlock(){an++},pause(){},reset(){aus++},
 waffenton(e){if(e.type==='shot')shots.push(e.folge)}
}
const renderer={clear(){}}
const arms={render(){}}
globalThis.document={addEventListener(){}}
const sp=player(el,{audio,arms},()=>{})
if(documentVorher)globalThis.document=documentVorher
else delete globalThis.document
sp.modell({...makeGun('g11'),fireMode:'burst'},{})
schalter[1].onclick()
for(let ms=0;ms<=300;ms+=50)sp.bild(renderer,ms)
assert.deepEqual(shots,[3,2,1])
for(const t of [.05,.5,.8,.1]){
 el('Time').value=t
 el('Time').oninput()
 sp.bild(renderer,400)
}
assert.equal(aus,1)
assert.equal(shots.length,3)
el('Speed').onclick();el('Play').onclick()
sp.bild(renderer,500)
sp.bild(renderer,560)
assert.equal(shots.length,3)
sp.bild(renderer,620)
assert.equal(shots.length,4)
el('Sound').onclick()
sp.bild(renderer,720)
sp.bild(renderer,820)
assert.equal(shots.length,4)
sp.ende()
assert(!sp.aktiv)
assert.equal(an,2)
assert.equal(aus,2)
console.log('Ton beim Spulen, Stummschalten und halbes Tempo geprüft.')
