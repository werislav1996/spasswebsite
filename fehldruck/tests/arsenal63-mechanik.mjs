import assert from 'node:assert/strict'
import * as W from '../weapons.js'
import {neu16} from './arsenal63-liste.mjs'
import {config,setConfig} from '../ausruestung.js'
import {setRounds,roundsOf,initialAmmo,validAmmo} from '../munition.js'
import {rohrStand} from '../arsenal63-mechanik.js'
import {newGame} from '../mission.js'
import {shot,fly,hurt} from '../combat.js'
import {validProjectiles} from '../flugbahn.js'
import {patronen} from '../beute.js'
import {panzerwirkung} from '../swiss-panzerwirkung.js'

const dt=1/120
function probe(id){
 const s=newGame(),{w}=s,g=w.slots[1]=W.makeGun(id),events=[]
 w.slot=1;s.t=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.08})
 const tick=(i={},n=1)=>{for(let j=0;j<n;j++){s.t+=dt;W.updateWeapons(s,i,dt,e=>events.push(e))}}
 const feuer=()=>tick({pressed:true})
 const typ=k=>events.filter(e=>e.type===k)
 const laden=()=>{tick({reload:true});assert(w.reload,id);tick({},640);assert(!w.reload)}
 return {s,w,g,tick,feuer,typ,laden}
}
for(const id of neu16){
 const {g,feuer,typ,tick,laden}=probe(id)
 const cap=g.mag
 feuer();tick({},180)
 assert.equal(typ('shot').length,1,id)
 assert.equal(g.mag,cap-1,id)
 laden()
 assert.equal(g.mag,cap,id)
 assert.equal(typ('case').length,id==='g11'?0:1,id)
 assert(validAmmo(g))
}
for(const n of [1,2,3,5]){
 const {g,feuer,tick,typ}=probe('g11')
 g.fireMode='burst';g.mag=n
 feuer();tick({},130)
 const list=typ('shot')
 assert.equal(list.length,Math.min(n,3))
 assert.equal(n-g.mag,list.length)
 assert.equal(typ('case').length,0)
 for(let j=1;j<list.length;j++)assert(Math.abs(list[j].time-list[j-1].time-.034)<1e-6)
}
for(const id of ['fmg9','mp9'])for(const left of [true,false]){
 const {g,w,tick}=probe(id)
 setConfig(g,{...config(g),akimbo:true,optic:'dot'})
 g.leftLoaded=true;g.left=left?0:g.mag
 if(!left)g.mag=0
 tick({reload:true});assert.deepEqual(w.reload.hands,[left?'L':'R'])
 tick({},400);assert.equal(g.mag,g.left);assert(g.mag>0&&g.optic==='dot')
}
for(const id of ['sks','k31','c96']){
 const {g,w,tick}=probe(id)
 setRounds(g,['normal','hard']);g.selected='fire';g.stock.fire=2
 tick({reload:true});assert.equal(w.reload.marks.filter(m=>m[1]==='shell').length,2)
 tick({},400);assert.deepEqual(roundsOf(g),['normal','hard','fire','fire'])
 assert.equal(g.stock.fire,0)
}
for(const extra of ['none','speedloader']){
 const {w,g,tick,feuer,typ}=probe('sw500')
 g.extra=extra
 for(let i=0;i<3;i++){feuer();tick({},98)}
 assert.equal(g.chambers.length,5);assert.equal(g.spent,3);assert.equal(typ('case').length,0)
 tick({reload:true})
 assert.equal(new Set(w.reload.marks.filter(m=>m[1]==='shell').map(m=>m[0])).size,extra==='none'?3:1)
 tick({},470);assert.equal(typ('case').length,3)
 assert.equal(g.mag,5);assert.equal(g.spent,0);assert(g.chambers.every(k=>k==='live'))
}
{
 const {g,tick,typ,feuer}=probe('k31')
 g.mag=1;feuer();tick({},35);assert.equal(typ('case').length,0)
 tick({cancel:true});tick({},6);assert.equal(typ('case').length,1)
 tick({},135);assert.equal(typ('case').length,1)
}
{
 const {g,w,tick,typ,feuer}=probe('ksg'),k=g.ksg
 k.rohre[1]=[]
 tick({alt:true})
 assert.equal(g.mag,0)
 assert.equal(W.cartridge(w,g),'normal')
 feuer();tick({},12);tick({alt:true});assert.equal(k.wechsel,0)
 tick({cancel:true});tick({},120)
 assert.equal(k.aktiv,1);assert.equal(k.zu,null);assert.equal(k.rohre[0].length,6)
 feuer();tick({},120);assert.equal(typ('shot').length,1)
 g.reserve=0;tick({reload:true});assert(!w.reload)
 k.rohre=[['normal','slug'],['dragon','explosive']];k.zu=1;rohrStand(g)
 feuer();tick({},8);tick({alt:true});assert.equal(k.aktiv,1)
 tick({},110);assert.equal(k.aktiv,0);assert.equal(k.zu,0)
 feuer();tick({},150);assert.deepEqual(typ('shot').map(q=>q.load),['normal','dragon','normal'])
 g.reserve=3;tick({reload:true});tick({},100);assert(w.reload)
 const vorher=structuredClone(k.rohre)
 tick({alt:true});assert(!w.reload);assert.equal(k.aktiv,1)
 tick({},150);assert.deepEqual(k.rohre,vorher)
 assert(validAmmo(g)&&!g.left)
}
function treffpunkt(id,load,frueh=true,luft=false,gueltig=true){
 const {s,g,w,tick,typ}=probe(id),e=s.enemies[0],events=[]
 Object.assign(e,{x:frueh?17:24,y:0,z:58,hp:4000,yaw:Math.PI})
 for(const other of s.enemies.slice(1))other.hp=0
 initialAmmo(g,load);w.aim=gueltig?1:0
 if(id==='xm25')g.luft=luft
 const d=W.messweite(s)
 tick({pressed:true,aim:gueltig})
 const [a]=typ('shot'),emit=q=>events.push(q)
 shot(s,a,emit)
 if(id==='xm25'){
  assert.equal(s.projectiles.length,1);assert(validProjectiles(s))
  assert.equal(s.projectiles[0].zuendweg,luft&&gueltig?d:undefined)
  if(gueltig)assert(d>10&&d<74)
  s.p.yaw=1.4
 }
 for(let i=0;i<600;i++){s.t+=dt;fly(s,dt,emit)}
 const boom=events.filter(q=>q.type==='boom')
 assert(boom.length<=1,id+' Mehrfachwirkung')
 return {schaden:4000-e.hp,boom,d,events,s}
}
for(const id of neu16.filter(k=>k!=='xm25')){
 const basis=treffpunkt(id,'normal').schaden
 assert(basis>0,id)
 for(const k of [id==='ksg'?'dragon':'fire','explosive']){
  const {schaden,boom}=treffpunkt(id,k)
  assert(schaden>basis,id+' '+k+' '+schaden+' ≤ '+basis)
  if(k==='explosive')assert.equal(boom.length,1,id)
 }
}
{
 const frueh=treffpunkt('xm25','normal',true,true)
 const frei=treffpunkt('xm25','normal',false,true)
 const ungueltig=treffpunkt('xm25','normal',true,true,false)
 for(const r of [frueh,frei,ungueltig])assert.equal(r.boom.length,1)
 assert(frueh.boom[0].pos.z>frei.boom[0].pos.z+5)
 assert.equal(ungueltig.d,null)
 for(const k of ['signal','smoke','flash','gas']){
  const r=treffpunkt('xm25',k,true,true)
  assert(!r.boom.length)
  if(['signal','smoke'].includes(k))assert.equal(r.schaden,0)
 }
}
// Ein Werkzeugwechsel darf beim Aufheben keine zusätzliche Patrone erzeugen.
{
 const {g,w,s,tick}=probe('ksg')
 const quelle=W.makeGun('ksg')
 quelle.ksg.rohre=[['dragon','slug','normal'],['explosive','normal']]
 rohrStand(quelle)
 g.reserve=0
 const sum=()=>patronen(quelle)+patronen(g),vor=sum()
 const n=W.transfer(w,g,quelle,true)
 assert.equal(sum(),vor);assert.equal(W.transfer(w,g,quelle),n)
 assert.equal(sum(),vor);assert(validAmmo(quelle)&&validAmmo(g))
 setRounds(g,['normal','slug'])
 assert(W.commitConfig(w,config(g),s.t,()=>{},'dragon'))
 assert.equal(g.ksg.wahl[0],'dragon')
 tick({},101)
 assert.deepEqual(g.ksg.rohre[0],['normal','slug','dragon'])
 const stand=structuredClone(g)
 hurt(s,5000,{x:10,y:0,z:65},()=>{})
 assert.equal(s.mode,'dead');assert.deepEqual(g,stand)
}
// Die Panzerwirkung folgt dem vorhandenen Fahrzeugmodell.
{
 const norm=id=>panzerwirkung({kind:'tank'},W.GUNS[id].damage,id,false,{load:'normal'}).wert
 assert(norm('s18')>norm('m82')&&norm('s18')<norm('rocket'))
}
console.log('16 Mechaniken, Teilfüllung, Einzelauswurf, Akimbo, Gesamtschäden und XM25-Zündung geprüft.')
