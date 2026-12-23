// Der alte Testspieler erzeugt die acht Stände im Speicher. Kein Zugriff
// auf Browserprofile und keine Freischaltungen für die Prüfungen nötig.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {step} from '../mission.js'
import {steuern} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'
import {readFileSync} from 'node:fs'
const pfad=process.argv[2]
assert(pfad,'Pfad zu fehldruck im vorigen Stand angeben')
const alt=p=>import(pathToFileURL(resolve(pfad,p)))
const m=karte('swiss03')
for(const ast of [0,1]){
 const staende=new Map()
 if(process.argv.includes('--dateien')){
  for(const k of ['start','car1','fuss','car2'])staende.set(k,readFileSync(resolve(pfad,'alt-'+ast+'-'+k+'.json'),'utf8'))
 }else{
  const {newGame}=await alt('mission.js'),{spielen:vorher}=await alt('tests/swiss-weg.mjs')
  const q=newGame(false,'swiss03')
  q.difficulty='normal'
  staende.set('start',JSON.stringify(q))
  vorher(q,0,()=>{},{ufer:!!ast,obst:!!ast,vorTakt(s){
   const v=s.sw.ride.flotte.find(v=>v.id===s.sw.seat)
   if(v.km>(v.id==='car1'?1450:410)&&!staende.has(v.id))staende.set(v.id,JSON.stringify(s))
  },zuFuss(s){if(s.p.x>2750&&!staende.has('fuss'))staende.set('fuss',JSON.stringify(s))}})
 }
 assert.equal(staende.size,4)
 for(const [ort,raw] of staende){
  const vorher=JSON.parse(raw),neu=lesen(raw)
  assert(neu,ort)
  const s=lesen(JSON.stringify(neu))
  assert(s&&s.sw.strasse===2&&s.sw.ride.flotte.every(v=>v.dach))
  for(const daten of [
   q=>q.sw.doors,q=>q.sw.rows,q=>q.w.slots,q=>q.sw.passed,
   q=>q.enemies.map(e=>[e.posten,e.hp,e.board,e.seat,e.escaped]),
   q=>q.sw.konvoi.map(w=>[w.id,w.hp,w.escaped,w.sitze,w.zustand]),
   q=>q.sw.ride.flotte.map(v=>[v.id,v.km,v.hp])
  ])assert.deepEqual(daten(s),daten(vorher))
  if(vorher.sw.vorrat)assert.deepEqual(s.sw.vorrat,vorher.sw.vorrat)
  else assert(Object.values(s.sw.vorrat.funde).every(f=>!f.genommen))
  if(ort==='car1'||ort==='car2'){
   steuern(s,m,i=>step(s,i,1/120),!!ast)
   assert(s.sw.passed[ort]&&!s.sw.seat)
   if(ort==='car2'&&s.mode==='play')spielen(s,0,()=>{},{leitweg:['Waldrand']})
   if(ort==='car2')assert.equal(s.mode,'report')
  }else{
   for(let j=0;j<120;j++)step(s,{z:1},1/120)
   assert.equal(s.mode,'play')
   assert(Math.hypot(s.p.x-neu.p.x,s.p.z-neu.p.z)>.4)
  }
  console.log(ast,ort,neu.p.x.toFixed(1),neu.p.z.toFixed(1),'→',s.mode)
 }
}
