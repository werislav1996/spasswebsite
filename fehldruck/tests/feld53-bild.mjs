import assert from 'node:assert/strict'
import {entwurf} from '../werkstatt-vorschlag.js'
import {probe,rig,W} from './animationsprobe.mjs'
import {newGame} from '../mission.js'
import {feldmenue53} from '../einsatz53.js'
const feuer={pressed:true,fire:true}
const p=probe('eagle')
p.w.slots[1]=W.makeGun('shield')
p.w.schild53=1
p.draw()
const schild=rig.scene.getObjectByName('Schild mit Holsterwaffe')
assert(schild?.visible)
let nachladen=false
for(const i of [feuer,...Array(60).fill({}),{reload:true},...Array(154).fill({})]){
 p.step(i)
 if(p.w.reload)nachladen=true
 schild.updateWorldMatrix(true,false)
 assert(schild.visible&&schild.matrixWorld.elements.every(Number.isFinite))
}
assert(nachladen&&p.mag()===p.cap)
delete p.w.schild53
p.draw()
assert(!schild.visible)
const t=probe('taser',60,entwurf('taser',null,'frei').config)
t.draw()
const zweite=t.b.getObjectByName('Kartusche 2')
assert(zweite?.visible)
t.step(feuer)
assert.equal(t.mag(),1)
assert(!zweite.visible)
t.until(()=>t.s.t>6)
t.step(feuer)
assert.equal(t.mag(),0)
t.step({reload:true})
t.until(()=>t.mag()===2&&!t.w.reload)
assert(zweite.visible)

const knoten=()=>({dataset:{},focus(){},kinder:[],append(k){this.kinder.push(k)},replaceChildren(){this.kinder=[]}})
const dom={section:knoten(),output:knoten(),button:knoten(),h2:knoten()}
const el={querySelector:k=>dom[k],close(){this.open=false},showModal(){this.open=true}}
globalThis.document={getElementById:()=>el,createElement:knoten}
const spiel=newGame('schwer')
spiel.w.slots[spiel.w.slot]=W.makeGun('alpenblick')
let gesperrt=true,stumm=false
const menu=feldmenue53(()=>spiel,{flush(){},lock(){gesperrt=true},unlock(){gesperrt=false}},{pause(v){stumm=v}},()=>{},()=>{})
assert(menu.oeffnen())
assert(!gesperrt&&el.open&&stumm&&spiel.mode==='feld53')
const luft=dom.section.kinder.filter(k=>k.dataset.auftrag?.startsWith('funkLuft'))
assert.equal(luft.length,6)
luft.find(k=>k.dataset.auftrag==='funkLuftac').onclick()
assert.equal(spiel.luftwahl53,'ac')
dom.button.onclick()
assert(gesperrt&&!el.open&&!stumm&&spiel.mode==='play')
console.log('Schild, beide Kartuschen und Menü mit sechs Luftaufträgen geprüft')
