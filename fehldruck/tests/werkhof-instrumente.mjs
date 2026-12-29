// Dieselben Instrumente wie in SWISSMAN, mit Uhr und Zielmarken des Hofs.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,hofEingabe,hofSchritt,starten} from '../werkhof.js'
import {startLuft,endeLuft,ladezeit} from '../werkhof-luft.js'
import {ladezeit as mission} from '../swiss-adlerauge-drohnen.js'
import {waermeVisier} from '../swiss-waerme.js'
import {hofZeichen} from '../werkhof-anzeige.js'

assert.equal(ladezeit,2)
assert.equal(mission,10)
const s=werkhofStart(newGame(),31),h=s.hof,still=()=>{},schuss={pressed:true,fire:true}
const tick=(i={},dt=1/60)=>hofEingabe(s,i,dt,still)
Object.assign(s.p,{x:5.33,z:4})
const texte=[],farben=[],punkte=[]
const c=new Proxy({measureText:t=>({width:t.length*7}),fillText:t=>texte.push(t),
 fillRect(...p){punkte.push([this.fillStyle,...p])},
 stroke(){farben.push(this.strokeStyle)}},{get:(obj,key)=>obj[key]??still})
function bild(){
 texte.length=farben.length=punkte.length=0
 hofZeichen(s,c,844,390,()=>({x:422,y:195,visible:true}),still,still,true)
}
assert(startLuft(s,'predator'))
assert(!waermeVisier(s))
assert(starten(s))
hofSchritt(s,1/60,still)
Object.assign(s.enemies[0],{x:0,y:0,z:-10})
tick();bild()
assert(farben.includes('#ff8068')&&texte.includes('BEREIT'))
assert(texte.includes('PREDATOR · WEST · 1×'))
assert(farben.includes('#ffd77bad'))
h.radiusAus=true;bild();assert(!farben.includes('#ffd77bad'));h.radiusAus=false
tick({reload:true,alt:true,aim:true});bild()
assert(waermeVisier(s)&&texte.includes('PREDATOR · OST · 3×'))
tick({alt:true});tick(schuss);bild()
assert(texte.includes('NACHLADEN · 2 s')&&texte.includes('PREDATOR · ANFLUG'))
tick();tick(schuss);bild()
assert(texte.includes('BOOST')&&texte.includes('NACHLADEN · 2 s'))
tick({alt:true});bild()
assert(!h.luft.flug&&h.ladungen.length===1&&texte.includes('PREDATOR · WEST · 1×'))
tick({cancel:true})
assert(!waermeVisier(s)&&startLuft(s,'ac'))
assert(waermeVisier(s))
s.enemies[0].z=-21
tick();bild()
assert(farben.includes('#ff8068')&&texte.includes('▶ MINIGUN HE'))
assert(!farben.includes('#ffd77bad'))
assert(texte.includes('SPRENG')&&texte.includes('SCHWER'))
assert(punkte.some(([farbe,x,y])=>farbe==='#ff6047'&&x===420.75&&y===193.75))
assert(texte.some(t=>t.startsWith('IR  53°')))
tick({reload:true,alt:true});bild()
assert(!waermeVisier(s)&&texte.some(t=>t.startsWith('TAG  53°')))
assert(texte.includes('▶ SPRENG'))
assert(!farben.includes('#ffd77bad'))
h.luft.waffe='schwer';bild()
assert(texte.includes('▶ SCHWER')&&!farben.includes('#ffd77bad'))
h.luft.waffe='spreng'
h.stoerung=h.zeit+1;bild();assert(!farben.includes('#ff8068'))
assert(endeLuft(s)&&startLuft(s,'predator'))
assert(waermeVisier(s))
while(h.zeit+1e-8<h.luft.schuss)tick()
bild();assert(texte.includes('BEREIT'))
assert(endeLuft(s)&&startLuft(s,'ac'))
assert(!waermeVisier(s)&&h.luft.waffe==='spreng')
console.log('OK · beide Instrumentensätze, Zielmarken, IR, Wechsel und getrennte Nachladezeiten')
