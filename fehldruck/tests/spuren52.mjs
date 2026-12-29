import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {eyes} from '../space.js'
import {investigateTrace} from '../dienst-taktik.js'
import {bodenspuren} from '../anzeige-spuren.js'
import {findeSpur,spurTakt,spurProfil52,spurRest52} from '../faehrte51.js'

const ort={x:16,y:0,z:21}
const vorlage=newGame(false,'tower')
function welt(o){
 const s=structuredClone(vorlage),[e,w]=s.enemies
 Object.assign(s.p,ort,{ground:true,vy:0})
 Object.assign(w,ort,{z:22,yaw:0})
 s.t=10;e.hp=0
 s.faehrte51=[{...ort,id:-1,at:3,nass:1,d:.21,w:0,art:'tropfen'}]
 e.impact={lache:{...ort,at:1,d:1,nass:1}}
 e.stain={...ort,at:2}
 spurProfil52(s,o)
 return {s,e,w}
}
for(const gore of ['off','reduced','full','extreme'])for(const kurz of [true,false]){
 const o={spurdauer:kurz?0:.5,low:true,gore},sicht=[]
 const {s,e,w}=welt(o)
 bodenspuren(s,o,(...werte)=>sicht.push(werte),{})
 assert.equal(sicht.length,Number(!kurz))
 assert.equal(!!findeSpur(s,w,true,()=>true),!kurz)
 const beweise=[]
 for(let i=0;i<2;i++)investigateTrace(s,w,eyes(w),()=>{},(s,w,b)=>beweise.push(b))
 assert.deepEqual(beweise,kurz?[]:[e.impact.lache,e.stain])
 spurTakt(s)
 assert.equal(!!s.p.sohle51,!kurz)
 assert.equal(s.faehrte51.length,Number(!kurz))
}
{
 const o={spurdauer:0,gore:'full',blutmenge:0}
 const {s,e,w}=welt(o)
 const q=s.faehrte51[0]
 q.at=8;q.nass=.37
 assert(spurRest52(s,q,o)<0)
 assert(!findeSpur(s,w,true,()=>true))
 q.at=9
 const zeichen=[]
 bodenspuren(s,o,(...x)=>zeichen.push(x),{})
 assert.equal(zeichen[0][7],0x28262a)
 e.impact.lache.at=5
 spurTakt(s)
 assert(!s.p.sohle51)
 s.t=16
 assert(spurRest52(s,e.impact.lache,o,24)<0)
}
console.log('5 und 30 Sekunden, vier Gewaltstufen, Regen, Spurensuche, Sohlen und farblose Hinweise.')
// Reale Wand im Erdgeschoss. Nur die grössere Wandspur bekommt im
// Extrem-Modus eine senkrechte Bahn. Die Kontaktposition bleibt fest.
{
 globalThis.window=globalThis
 globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
 await import('../../assets/cast/three.min.js')
 const {createFX}=await import('../fx.js')
 const szene=new THREE.Scene(),fx=createFX(szene)
 const o={gore:'extreme',spurdauer:2,wand52:1}
 const s=structuredClone(vorlage)
 s.t=10;Object.assign(s.p,ort)
 Object.assign(s.enemies[0],ort)
 const hit={type:'blood',id:'m82',at:{...ort,y:1.24},bodyZone:'chest',zone:'torso',
  velocity:{x:-1,y:0,z:0},target:0,weight:.94,heavy:true}
 const m=szene.getObjectByName('Boden- und Wandspuren'),textur=m.geometry.getAttribute('offset')
 function bahn(dt){
  s.t+=dt;fx.update(s,dt,o)
  let lang=0
  for(let i=0;i<m.count;i++)if(textur.getY(i)===0&&textur.getX(i)>=.75){
   const p=new THREE.Matrix4()
   m.getMatrixAt(i,p)
   assert(Math.abs(p.elements[12]-14.2)<.01)
   lang=Math.max(lang,p.elements[5])
  }
  return lang
 }
 fx.event(s,hit,o)
 const a=bahn(.17),b=bahn(.56)
 assert(a>0&&b>a)
 assert(bahn(60)>0)
 o.wand52=0
 assert.equal(bahn(0),0)
 o.wand52=1
 assert.equal(bahn(0),0)
 fx.event(s,hit,o);o.low=true
 assert.equal(bahn(.7),0)
 console.log('Wandlauf und Restzeit an der Hochhauswand, Regler und niedrige Grafikstufe geprüft.')
}
