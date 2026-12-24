// node tests/vierwaldstaettersee-spielstand.mjs [--alt] [--besatzung]
// Eigene Speicherschlüssel im RAM, keine Schreibzugriffe auf Spielstände.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {newGame,step} from '../mission.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {achse,fahrzeugMasse,eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {face,len,move,stand} from '../space.js'
import {swissSound} from '../swiss-kulisse-ton.js'
import {bordEingabe} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'
import {vorPave} from './vierwaldstaettersee-profil.mjs'

const dt=1/120,m=karte('swiss06'),r=n=>+n.toFixed(2)
const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
// Quellen vor und nach dem Laden vergleichen. Die Audiowiedergabe selbst
// ist im Node-Lauf nicht beteiligt.
function ton(s){
 const quellen=new Map()
 const merken=(...args)=>{
  const id=args.at(-1)
  assert(!quellen.has(id),'Doppelte Tonquelle '+id)
  quellen.set(id,args)
 }
 swissSound(s,new Map(),()=>{},merken,merken,false)
 assert(quellen.has('fahrRotor')&&quellen.has('offeneKabine'))
 return quellen
}
function sichern(s,name){
 const l=lauf(storage)
 assert(l.schreibe(s),name+' · '+l.hinweis())
 const q=lauf(storage).weiter(),original=JSON.parse(JSON.stringify(s))
 assert.equal(q?.t,s.t,name)
 for(const key of ['ride','reserve','konvoi','vorrat','rows','doors','phase','passed','seat'])
  assert.deepEqual(q.sw[key],original.sw[key],name+' · '+key)
 const figuren=s=>s.enemies.map(e=>[e.id,e.posten,e.board,e.hp,e.ausstieg])
 assert.deepEqual(figuren(q),figuren(original),name+' · Besatzungen')
 assert.equal(new Set(q.enemies.map(e=>e.posten)).size,q.enemies.length)
 assert.equal(new Set(q.sw.konvoi.map(v=>v.id)).size,6)
 assert.equal(q.sw.ride.flotte.length,1)
 assert(len(q.p,s.p)<1e-8)
 assert.deepEqual(q.items,original.items)
 assert.deepEqual(ton(q),ton(s),name+' · Tonquellen')
 return q
}
function start(spiel={newGame,step}){
 let s=spiel.newGame(false,'swiss06')
 s.difficulty='normal'
 // Der tiefe 142,8-s-Kurs gehört zur Stammbesatzung vor Pave Low.
 // Ein per --alt geladener alter Commit liefert sein eigenes Datenformat.
 if(spiel.newGame===newGame)s=vorPave(s)
 const v=s.sw.ride.flotte.find(q=>q.id==='heli')
 const p=achse(v,-fahrzeugMasse(v.kind).w/2-.94,.25)
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.154})
 spiel.step(s,{use:true},dt)
 for(let i=0;i<200&&v.state!=='fahrt';i++)spiel.step(s,{},dt)
 assert.equal(v.state,'fahrt')
 return s
}

// Mit --alt die unveränderten JS-Module des früheren Flugs direkt aus Git
// laden (Node >= 22.15). Die alten Importe bleiben im eigenen Namensraum.
async function altflug(){
 const {registerHooks}=await import('node:module')
 const commit='caef2ae6b48122ea146b1354519d74ec793a3ef0'
 const hook=registerHooks({
  resolve(id,ctx,next){
   if(!id.startsWith('altflug:')&&!ctx.parentURL?.startsWith('altflug:'))return next(id,ctx)
   return {url:new URL(id,ctx.parentURL).href,shortCircuit:true}
  },
  load(url,ctx,next){
   if(!url.startsWith('altflug:'))return next(url,ctx)
   const pfad=decodeURIComponent(new URL(url).pathname)
   assert(/^\/[\w.-]+\.js$/.test(pfad),pfad)
   const source=execFileSync('git',['show',commit+':fehldruck'+pfad],{
    cwd:fileURLToPath(new URL('..',import.meta.url)),maxBuffer:8*1024*1024
   })
   return {source,format:'module',shortCircuit:true}
  }
 })
 let alt
 try{
  const spiel=await import('altflug:/mission.js')
  const vor=await import('altflug:/swiss-lauf.js')
  alt=start(spiel)
  for(let i=0;i<60*120;i++)spiel.step(alt,{},dt)
  assert(vor.lesen(JSON.stringify(alt)))
 }finally{hook.deregister()}
 const s=lesen(JSON.stringify(alt))
 assert(s,'Altstand nach 60 s unlesbar')
 const v=eigeneFahrt(s)
 assert(!v.tief&&len(v,eigeneFahrt(alt))<1e-8)
 let t=60*120
 while(v.state==='fahrt'&&t<240*120){step(s,{},dt);t++}
 assert.equal(v.state,'halt')
 assert(Math.abs(v.meter-4600.49)<.02&&Math.abs(t*dt-224.51)<.03)
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 sichern(s,'Alter Flug am Landefeld')
 console.log('Altflug aus',commit,'nach 60 s übernommen ·',r(v.meter),'m in',r(t*dt),'s')
}

// An der Kabinentür angesetzt. Ab Sitzübernahme mit echter KI, auch nach
// dem erneuten Einlesen vor und hinter der Felsnase.
function besatzung(angriff){
 let s=start(),v=eigeneFahrt(s),t=0
 for(;t<150*120&&v.state==='fahrt';t++){
  if([60*120,84*120,130*120].includes(t)){
   s=sichern(s,'Tiefflug '+t/120+' s')
   v=eigeneFahrt(s)
   assert(v.tief&&v.state==='fahrt')
   assert.equal(fahrtZiel(s,m),null)
   step(s,{use:true},dt)
   assert.equal(v.state,'fahrt','Ausstieg vor dem Halt')
  }else step(s,angriff?bordEingabe(s,m,{ziele:['boot3']}):{},dt)
 }
 assert.equal(v.state,'halt')
 assert(Math.abs(v.meter-2900.80)<.02&&Math.abs(t*dt-142.8)<.03)
 assert.equal(fahrtZiel(s,m)?.aktion,'aus')
 step(s,{use:true},dt)
 for(let i=0;i<200&&s.sw.seat;i++)step(s,{},dt)
 assert(!s.sw.seat&&v.state==='abgestellt')
 s=sichern(s,'Nach Ausstieg')
 // Die echte Hülle einschliesslich ihrer Ausrichtung nach der Landung.
 const p={...v,x:v.x+6.2}
 for(let j=1;j<=360;j++){
  const a=j*Math.PI/180,x=v.x+6.2*Math.cos(a),z=v.z+6.2*Math.sin(a)
  move(s,p,x-p.x,z-p.z,.32)
  assert(stand(s,x,0,z,.32)&&Math.hypot(x-p.x,z-p.z)<.001,'Heli nicht umrundbar')
 }
 // Die Fähre läuft später ein. Martin verlässt die freie Schusslinie am
 // Helikopter regulär zu Fuss, bis der letzte Fahrgast am Kai steht.
 let rampe=false
 const ende=Symbol('Abgesetzt')
 try{
  spielen(s,0,()=>{},{leitweg:['Aussentor','Werkportal','Stegaufgang','Hallensteg','Abstieg'],
   nachTakt(q){
    const f=q.sw.konvoi.find(v=>v.kind==='ferry')
    if(!rampe&&f.ausstieg?.u>.3){sichern(q,'Auf der Fährrampe');rampe=true}
    if(f.zustand==='abgesetzt')throw ende
   }})
 }catch(e){if(e!==ende)throw e}
 assert(rampe&&!s.sw.ride.flotte[0].lafette.rotor)
 s=sichern(s,'Fähre am Kai')
 const boot=s.sw.konvoi.find(q=>q.id==='swiss06/boot3')
 const faehre=s.sw.konvoi.find(q=>q.id==='swiss06/R2')
 const crew=q=>q.sitze.map(id=>s.enemies[id])
 assert.deepEqual(crew(boot).map(e=>e.posten),['swiss06/C/9','swiss06/C/10'])
 assert.deepEqual(crew(faehre).map(e=>e.posten),['swiss06/R2/33','swiss06/R2/34','swiss06/R2/35'])
 assert.equal(boot.hp===0,angriff)
 assert(crew(boot).every(e=>angriff?e.board===boot.id&&!e.ausstieg:!e.board&&e.ausstieg>boot.stand))
 assert(crew(faehre).every(e=>!e.board&&e.ausstieg>faehre.stand))
 console.log('Tiefflug nach drei Ladevorgängen ·',r(v.meter),'m in',r(t*dt),'s ·',
  boot.zustand,faehre.zustand,'· Schüsse',s.sw.ride.schuss)
}

// Wegwechsel ab einem echten Kontrollpunkt, ohne Versetzen oder Änderung
// der Gegner. Der erste Durchlauf beginnt regulär in der Flughalle.
function wechsel(){
 let s=newGame(false,'swiss06'),kai
 s.difficulty='normal'
 s=vorPave(s)
 s=sichern(s,'Flughalle')
 const saves=[]
 function pruefen(e,q){
  if(e.type!=='swissSave')return
  const neu=sichern(q,'Kontrollpunkt '+q.stage)
  saves.push([q.stage,e.landung||'-'])
  if(e.landung==='heli'){
   assert(neu.sw.passed.heli&&!neu.sw.seat&&neu.p.ground)
   kai=neu
  }
 }
 const leitweg=['Flughalle','Flugstand','Startfeld','Seeausflug','Kaimauer','Aussentor',
  'Hallensteg','Abstieg','Werkbank','Hoftor','Werkzeugraum','Tauwerk','Werkstrasse',
  'Unterführung','Werkstrasse','Transporthof']
 const hin=spielen(s,0,pruefen,{leitweg})
 assert(kai&&s.mode==='report'&&s.sw.done)
 assert(s.sw.rows.every(row=>row.t>0&&row.end))
 // Eine ausstehende Speicherung aus dem Anflug wird in mission.step
 // durch die tatsächliche Landung ersetzt, sobald eine sichere Lücke besteht.
 assert.deepEqual(saves,[[2,'-'],[3,'-'],[4,'heli'],[5,'-']])
 console.log('Ab Flughalle via Kai und Steg zur Unterführung',hin.sekunden,'s · Kontrollpunkte',JSON.stringify(saves))
 const rueck=['Aussentor','Unterführung','Werkstrasse','Tauwerk','Werkzeugraum','Hoftor','Werkbank',
  'Abstieg','Hallensteg','Stegaufgang','Kranstand','Umkleide','Fahrweg','Hoftor','Werkzeugraum',
  'Segelmacherei','Packerei','Transporthof']
 const weg=spielen(kai,0,pruefen,{leitweg:rueck})
 assert(kai.mode==='report'&&kai.sw.done)
 console.log('Nach Ausstieg geladen · Unterführung, Hallensteg zurück, Umkleide, Packerei',
  weg.sekunden,'s kumuliert · Abschnitte',kai.sw.rows.map(row=>r(row.t)))
 assert(kai.sw.rows.every(row=>row.t>0&&row.end))
}

if(process.argv.includes('--alt'))await altflug()
besatzung(false)
besatzung(true)
if(!process.argv.includes('--besatzung'))wechsel()
