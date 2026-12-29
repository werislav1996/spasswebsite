import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
import {rueckblick56} from '../labor-spur56.js'
import {entzuendeTeil52,teileLimit} from '../impact-teile.js'
import {auswurf51} from '../sturz-zeug.js'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const {createFX}=await import('../fx.js')
const s=aufstellung53(newGame('combat'),{id:'m82',ladung:'normal',distanz:6,haltung:'stand',anzahl:1,tempo:1})
const band=aufnahme53(),e=s.enemies[0],opt={gore:'uncut',film53:true,blutmenge:1}
const punkt={x:e.x,y:e.y+.24,z:e.z}
const a={type:'nachstoss',at:punkt,dir:0,bodyZone:'chest',velocity:{x:1,y:0,z:0},target:0,id:'m82'}
const scene=new THREE.Scene(),fx=createFX(scene)
band.bild(s)
s.t=.12
band.event(s,a)
band.bild(s)
s.t=1.28
band.bild(s)
const film=band.serie,alt=JSON.stringify([film,s])
assert.equal(rueckblick56(film,1,opt).length,0)
const r=rueckblick56(film,2,opt)
assert.equal(r.length,1)
assert.equal(rueckblick56(film,2,{...opt,gore:'off'}).length,0)
assert.equal(rueckblick56(film,2,{...opt,gore:'full'}).length,0)
const viel=[{t:0,ereignisse:Array(610).fill(a)},{t:2,ereignisse:[]}]
for(const low of [false,true])assert.equal(rueckblick56(viel,1,{...opt,low})[0].treffer.length,low?8:24)
const {f,treffer,alter}=r[0],welt=standbild53(f)
const vorher=JSON.stringify(welt)
for(let j=0;j<3;j++){
 fx.reset()
 fx.abdruecke56(welt,treffer,alter,opt)
 assert.equal(fx.statistics().particles,0)
 assert.equal(fx.statistics().decals,1)
}
fx.reset()
fx.abdruecke56(welt,treffer,alter,{...opt,versteckt51:new Set([s.enemies[0]])},s)
assert.equal(fx.statistics().decals,0)
fx.abdruecke56(welt,treffer,160,opt)
assert.equal(fx.statistics().decals,0)
assert.equal(JSON.stringify(welt),vorher)
assert.equal(JSON.stringify([film,s]),alt)
const gruppe=new THREE.Group(),teile=auswurf51(gruppe)
const fetzen={art:'fetzen',...punkt,yaw:0,pitch:0,roll:0}
entzuendeTeil52(s,fetzen,true)
const erste={...e,zeug51:Array(teileLimit).fill(fetzen)}
const stoff=gruppe.children[0]
teile.zeigen({...s,enemies:[erste]},opt)
assert.equal(stoff.count,6*teileLimit)
assert(stoff.count<=stoff.instanceMatrix.count)
teile.zeigen({...s,t:5,enemies:[erste]},opt)
assert(stoff.count<6*teileLimit&&stoff.count>0)
console.log('5.6 · Zeitsprung, Zeitlimit, Bodenabdruck, unveränderte Welt, keine neuen Partikel und voller Stoffpuffer')
