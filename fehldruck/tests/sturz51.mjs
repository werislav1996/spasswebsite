// node tests/sturz51.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure,shot,fly} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {mitfuehren} from '../impact-gelenke.js'
import {fallUebergabe,bodyStep,weaponStep,ruhePose,verlust51,druckstoss,nachstoss,validateFalls} from '../dienst-sturz.js'
import {teileLimit} from '../impact-teile.js'
import {fallarten51,sturzart} from '../sturz51.js'
import {auswurf51} from '../sturz-zeug.js'
import {loadedSpec} from '../weapons.js'
import {eyes,vec,dist,len,face,add} from '../space.js'
import {restore} from '../save.js'

const dt=1/120,nop=()=>{},pi=Math.PI
function szene(){
 const s=newGame(false,'tower'),e=s.enemies[0],log=[]
 s.t=s.uiTime=10
 Object.assign(s.p,{x:16,z:26,yaw:0})
 Object.assign(e,{x:16,y:0,z:21,yaw:pi,vest:0})
 return {s,e,log,emit:q=>log.push(q)}
}
function zeit(s,e,n,emit=nop,voll=true){
 for(let i=0;i<n;i++){
  s.uiTime=s.t+=dt
  weaponStep(s,e,dt,emit)
  if(!e.hp)bodyStep(s,e,dt,emit,voll)
 }
}
function schuss(s,q,emit){
 const id='m82',load='normal'
 shot(s,{...loadedSpec(id,null,load),id,load,hand:'R',serial:1,owner:'player',type:'shot',
  origin:eyes(s.p),yaw:face(s.p,q),pitch:Math.atan2(q.y-eyes(s.p).y,dist(s.p,q)),spread:0,seed:47,
  alt:false},emit)
 for(let k=0;k<120&&s.projectiles.length;k++){s.uiTime=s.t+=dt;fly(s,dt,emit)}
}
const fassade={x:22.6,y:10,z:5.915,fall:pi/2},tisch={x:21.8,y:10,z:6.6,fall:pi}
const treppe={x:4,y:2.5,z:13},holm={x:28,y:5,z:33.52},wand={x:13.5,z:21,fall:pi/2}
const faelle={
 strom:[{electricAt:10,ko:true}],griff:[{ko:true}],absturz:[{vy:-4}],
 boden:[{},{posture:'ground'}],abrollen:[{},{posture:'roll'}],
 brennen:[{},{thermal:true}],loeschen:[{},{posture:'crawl',brand:true}],
 holm:[holm],ueberwurf:[{...holm,push:7}],
 treppe:[{...treppe,fall:pi}],stufe:[treppe],wand:[wand],scheibe:[fassade],kante:[tisch],
 druck:[{},{explosive:true}],schleuder:[{push:7},{explosive:true}],
 kopf:[{},{headBreak:true}],nacken:[{},{bodyZone:'head'}],
 knie:[{},{bodyZone:'legR'}],stolpern:[{},{bodyZone:'legR'},{detail:'foot'}],
 schulter:[{},{bodyZone:'armL'}],griffverlust:[{},{bodyZone:'armL'},{detail:'hand'}],
 bauch:[{},{bodyZone:'abdomen'}],umdrehen:[{},{},{detail:'back'}],
 sprint:[{travelYaw:0},{walk:3}],bremsen:[{},{walk:3}],laden:[{},{reload:11}],
 anschlag:[{},{wind:1}],deckung:[{},{},{aktion:'cover'}],hocke:[{},{duck:.24}],
 ruecken:[{},{heavy:true}],seite:[{fall:pi/2}],sacken:[{}]
}
{
 const {s,e}=szene()
 assert.deepEqual(new Set(Object.keys(faelle)),new Set(fallarten51))
 for(const [art,[werte,info={},last={}]] of Object.entries(faelle)){
  const a={...e,dead:s.t,fall:0,push:2.5,...werte,impact:{last}}
  assert.equal(sturzart(s,a,koerper({...a,impact:null},s.t),info,a.push),art,art)
 }
}
// Bei identischer Ausgangsstellung, Geschwindigkeit und Orientierung muss
// jede Reaktion in einer eigenen, tatsächlich abweichenden Gelenkpose landen.
{
 const {s,e}=szene(),haltungen=new Map()
 for(const art of fallarten51){
  const a={...e,dead:s.t,hp:0,fallStyle:'back',fall:0,push:1.5}
  const welt={...s}
  fallUebergabe(welt,a);a.bodyFall.art=art
  zeit(welt,a,38)
  assert(validateFalls(welt,a),art)
  const p=ruhePose(a)
  for(const [name,q] of haltungen){
   const abstand=Math.max(...Object.keys(q).map(k=>len(p[k],q[k])))
   assert(abstand>.02,art+' und '+name+' zu ähnlich')
  }
  haltungen.set(art,p)
 }
}
for(const [art,werte] of [['wand',wand],['holm',holm],['stufe',treppe],['scheibe',fassade],['kante',tisch]]){
 const {s,e,log,emit}=szene()
 Object.assign(e,{dead:s.t,hp:0,fallStyle:'back',fall:0,push:4,...werte})
 fallUebergabe(s,e)
 assert.equal(e.bodyFall.art,art)
 zeit(s,e,135,emit)
 const geraeusch=log.filter(a=>a.name==='anprall51')
 assert.equal(geraeusch.length,1,art)
 assert.equal(geraeusch[0].detail.art,art)
 assert(geraeusch[0].detail.speed>1.5)
}
{
 const {s,e,log,emit}=szene()
 injure(s,e,300,koerper(e,s.t).chest,'pistol',emit,{owner:'player',direct:true,contact:{zone:'chest',grade:1}})
 zeit(s,e,500,emit)
 assert(e.bodyFall.rest)
 const alt=ruhePose(e),konto=()=>structuredClone([e.drop.gun,e.drop.dropId,s.stats.hits,s.stats.kills,s.stats.heads,s.stats.ko,e.dead,s.energy,e.impact.lache])
 const vorher=konto()
 const start={...alt.chest,y:alt.chest.y+2},dir={x:0,y:-1,z:0}
 for(const [id,load,weg,zeitpunkt] of [['m82','soft',3],['m82','explosive',3],['m82','normal',1],
   ['taser','normal',3],['m82','normal',3,e.dead]]){
  assert(!nachstoss(s,start,dir,weg,{id,load},emit,zeitpunkt))
 }
 assert.deepEqual(ruhePose(e),alt)
 schuss(s,alt.chest,emit)
 assert.equal(log.filter(a=>a.type==='nachstoss').length,1)
 assert.equal(log.filter(a=>a.type==='kill').length,1)
 assert(e.bodyFall.simple&&e.bodyFall.nachAt>e.dead)
 const gespeichert=restore(JSON.stringify(s),s.op)
 assert(gespeichert)
 zeit(s,e,350);zeit(gespeichert,gespeichert.enemies[0],350)
 assert.deepEqual(ruhePose(e),ruhePose(gespeichert.enemies[0]))
 assert(dist(alt.chest,ruhePose(e).chest)>.05)
 assert.deepEqual(konto(),vorher)
 const kaputt=structuredClone(e)
 kaputt.bodyFall.art='fremd'
 assert(!validateFalls(s,kaputt))
 kaputt.bodyFall.art=e.bodyFall.art;kaputt.bodyFall.nachAt=s.t+1
 assert(!validateFalls(s,kaputt))
 // Der nächste Strahl kreuzt einen Gefallenen und eine lebende Wache.
 // Der Tote ist kein Hindernis und sein Treffer zählt nie zum Konto.
 mitfuehren(s,'y',1.21,q=>q===e)
 const b=s.enemies[1],p=ruhePose(e).chest
 Object.assign(s.p,{x:p.x,y:0,z:p.z+1.6,yaw:0})
 Object.assign(b,{x:p.x,y:0,z:p.z-1,yaw:pi,vest:0})
 const hp=b.hp
 schuss(s,koerper(b,s.t).chest,emit)
 assert(b.hp<hp)
}
{
 // Lokaler Impuls vor der ersten Erweiterung der kompakten Pose.
 const {s,e,emit}=szene()
 injure(s,e,300,koerper(e,s.t).chest,'pistol',emit,{owner:'player',direct:true,contact:{zone:'chest',grade:1}})
 s.uiTime=s.t+=.09
 const h=ruhePose(e).head,quelle=add(h,{x:0,y:1,z:0},.4)
 const ziel=()=>nachstoss(s,quelle,{x:0,y:-1,z:0},.38,{id:'pistol'},emit)
 for(const k of ['ko','resigned','board','escaped','drillAbsent']){
  const alt=e[k]
  e[k]=true
  assert(!ziel(),k)
  e[k]=alt
 }
 e.impact.missing.head=true
 assert(!ziel())
 delete e.impact.missing.head
 // Eine Wand grenzt den Strahl auch bei zu gross übergebenem Weg ab.
 assert(!nachstoss(s,{...h,x:13},{x:1,y:0,z:0},5,{id:'pistol'},emit))
 assert.equal(ziel(),e)
 assert.equal(e.bodyFall.nach.i,3)
 const stand=restore(JSON.stringify(s),s.op)
 assert(stand)
 zeit(s,e,1);zeit(stand,stand.enemies[0],1)
 assert(!e.bodyFall.nach)
 assert.deepEqual(ruhePose(e),ruhePose(stand.enemies[0]))
}
{
 const {s,e}=szene()
 e.burn={since:s.t,stark:true}
 verlust51(s,e,koerper(e,s.t),{brand:true})
 zeit(s,e,27)
 assert(!e.zeug51)
 zeit(s,e,4)
 assert.deepEqual(e.zeug51.map(q=>q.art),['tasche'])
 assert(e.hp>0)
 zeit(s,e,90)
 assert.equal(e.zeug51.length,1)
}
{
 const {s,e,emit,log}=szene()
 const pose=koerper(e,s.t),v=vec(0)
 e.burn={since:s.t-.26,stark:true}
 verlust51(s,e,pose,{thermal:true})
 delete e.burn
 assert.deepEqual(e.zeug51.map(q=>q.art),['tasche'])
 e.vest=28
 for(let i=0;i<3;i++)verlust51(s,e,pose,{explosive:true,velocity:v},79)
 assert.deepEqual(e.zeug51.map(q=>q.art),['tasche','magazin','platte','splitter','splitter'])
 assert(e.zeug51.every(q=>q.motion&&!q.gun))
 zeit(s,e,8,emit)
 const gespeichert=restore(JSON.stringify(s),s.op)
 assert(gespeichert)
 zeit(s,e,300,emit);zeit(gespeichert,gespeichert.enemies[0],300)
 assert.deepEqual(e.zeug51,gespeichert.enemies[0].zeug51)
 assert(e.zeug51.every(q=>!q.motion))
 assert.equal(log.filter(q=>q.name==='teilFall'&&q.detail.teilSpeed>1.9).length,5)
 const kaputt=structuredClone(e)
 kaputt.zeug51[0].art='gun'
 assert(!validateFalls(s,kaputt))
 const z=e.zeug51[0].z
 s.faehrte51=[{x:2,y:1,z:1}]
 e.blut51={x:1,y:1,z:1};e.sohle51={x:1,y:1,z:1}
 mitfuehren(s,'z',.5,()=>true)
 assert.equal(e.zeug51[0].z,z+.5)
 assert.equal(e.blut51.z,1.5);assert.equal(e.sohle51.z,1.5);assert.equal(s.faehrte51[0].z,1.5)
 druckstoss(s,{...e.zeug51[0],y:1},6,7)
 assert(e.zeug51[0].motion)
 globalThis.window=globalThis
 await import('../../assets/cast/three.min.js')
 const root=new THREE.Group(),modell=auswurf51(root)
 const vorher=structuredClone(e.zeug51)
 modell.zeigen(s,{physik:'voll'})
 const [teile,splitter]=root.children
 assert.equal(splitter.count,2);assert(teile.count>3)
 modell.zeigen(s,{physik:'einfach'})
 assert.equal(teile.count,3)
 modell.zeigen(s,{versteckt51:new Set([e])})
 assert(!teile.count&&!splitter.count)
 assert.deepEqual(e.zeug51,vorher)
 for(const a of s.enemies)verlust51(s,a,koerper(a,s.t),{explosive:true,velocity:v},90)
 assert(s.enemies.reduce((n,a)=>n+(a.zeug51?.length||0),0)===teileLimit)
 modell.zeigen(s,{physik:'voll'})
 for(const m of root.children){
  assert(m.count<=m.userData.max)
  assert(m.instanceMatrix.array.slice(0,m.count*16).every(Number.isFinite))
 }
 modell.reset();assert(root.children.every(o=>!o.visible))
}
console.log('5.1d/e · 33 Fallreaktionen, Anprall, Nachtreffer, Ausrüstung, Aufzug, Sichtbarkeit und Laden bestanden.')
