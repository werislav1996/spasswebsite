// Restmenge der Karte nach den Hauptfahrten, den zwei Umfahrungen und dem
// Fussgraphen. Die Fahrbefehle laufen ausschliesslich durch step(). Alle
// Winkel in Grad. Bei der KI ist nur die Wagenrichtung beobachtbar.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {achse} from '../swiss-mittelland-achse.js'
import {angle,clamp,face,len,point} from '../space.js'
import {steuern} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss03'),N=m.nodes,dt=1/120
const fuss=m.ways.filter(e=>['indoor','walk'].includes(e.kind)).flatMap(e=>[e.a,e.b])
const erfasst=new Set([...Object.values(m.routes).flat(),...m.mittellandWege.hof,...m.mittellandWege.spange,...fuss])
const rest=Object.values(N).filter(p=>p.name&&!erfasst.has(p))
const r=x=>+x.toFixed(3),grad=x=>r(x*180/Math.PI),ort=p=>[p.x,p.y,p.z].map(r)
const name=p=>p.name||'Punkt '+p.i+' ('+p.anzeige+')'
const proben=new Map(),offen=[]
const start=()=>{const s=newGame(false,m.id);s.difficulty='normal';return s}
function messen(s,v,p,lauf){
 const d=len(v,p),key=p.name+'/'+v.id
 if(d>15||d>=(proben.get(key)?.d??Infinity))return
 const probe={name:p.name,lauf,akteur:v.id,sekunden:r(s.t),position:ort(v),wagenGrad:grad(v.yaw),tempo:r(v.speed),d}
 if(v===eigeneFahrt(s)){
  const b=fahrtBlick(s,m)
  Object.assign(probe,{kamera:ort(b),blickGrad:grad(b.yaw),neigungGrad:grad(b.pitch)})
 }
 proben.set(key,probe)
}
// Eine eigene kurze Probe am Deckende. Der Verfolger parkt etwas vor dem
// Ende und fährt auf seiner linken Spur am rückwärts fahrenden Wagen vorbei.
function deck(){
 const s=start(),v=eigeneFahrt(s),w=s.sw.konvoi.find(q=>q.id==='swiss03/verfolger')
 for(let i=0;i<1200;i++){
  messen(s,w,N['Parkdeck West'],'Deck')
  messen(s,v,N['Parkdeck West'],'Deck')
  const halt=len(v,N['Parkdeck West'])<1.2
  if(halt&&!v.speed)break
  step(s,{z:halt?0:-.55,jump:halt},dt)
 }
 assert(v.speed===0&&len(v,N['Parkdeck West'])<1.3)
}
// Nur der Testfahrer erhält die Liste der Wegpunkte über die Parkbucht.
// Die Spielwelt, die aktive Karte und die Kurse der anderen Wagen bleiben gleich.
function bucht(){
 const s=start(),v=eigeneFahrt(s),u=m.routes.ufer
 const kanten=m.ways.filter(e=>e.ast==='bucht')
 const a=u.indexOf(kanten[0].a),b=u.indexOf(kanten.at(-1).b)
 assert(a>0&&b>a)
 const ufer=[...u.slice(0,a+1),...kanten.map(e=>e.b),...u.slice(b+1)]
 const fahrplan={...m,routes:{...m.routes,ufer}}
 steuern(s,fahrplan,i=>{
  for(const e of kanten.slice(1))messen(s,v,e.a,'Ufer')
  step(s,i,dt)
 },true,{spur:0})
 assert(s.sw.passed.car1)
}
// Die Forstzufahrt ist eine Sackgasse. Ab der Feldkurve auf der
// gemeinsamen Fahrbahn bremsen, abbiegen und am Ende der Stichstrasse halten.
function anschluesse(){
 const s=start(),halt=Symbol(),w=m.mittellandWege.schluss
 const a=achse(null,[...w.slice(0,w.indexOf(N.Forstweg)+1),N.Forstzufahrt])
 const kolonne=s.sw.konvoi.find(v=>v.id==='swiss03/kolonne'),R1=s.sw.konvoi.find(v=>v.id==='swiss03/R1')
 let j=0
 try{
  // Die Eskorte auf dem Weg zur Querstrasse beobachten und passieren
  // lassen. Ein früher Treffer kann ihre Abfahrt ganz verhindern.
  spielen(s,0,undefined,{ziele:['vorhut'],nachTakt(s){
   for(const p of [N.Aussenring,N.Nordtor])messen(s,kolonne,p,'Tunnel')
   for(const p of [N.Querstrasse,N.Vorfahrt,N.Einfädelspur])messen(s,R1,p,'Tunnel')
  },vorTakt(s,i){
   const v=eigeneFahrt(s)
   if(v.id!=='car2'||v.state!=='fahrt'||v.x<N.Feldkurve.x)return
   messen(s,v,N.Forstzufahrt,'Forst')
   const vor=q=>(v.x-q.a.x)*q.X+(v.z-q.a.z)*q.Z
   while(j<a.seg.length-1&&vor(a.seg[j])>a.seg[j].L-.5)j++
   const q=a.seg[j],t=q.t+vor(q),ziel=point(a.ort(Math.min(a.L,t+8)))
   const stopp=t>a.L-2.6
   if(stopp&&v.speed===0)throw halt
   Object.assign(i,{x:clamp(3*angle(face(v,ziel)-v.yaw),-1,1),z:stopp?0:v.speed>9?-1:.24,jump:stopp,use:false})
  }})
 }catch(e){if(e!==halt)throw e}
}
try{
 deck()
 bucht()
 anschluesse()
}finally{
 const punkte=rest.map(p=>{
  const kanten=m.ways.filter(e=>e.a===p||e.b===p)
  const probenAmOrt=[...proben.values()].filter(q=>q.name===p.name)
  if(!probenAmOrt.some(q=>q.d<Math.min(5,...kanten.map(e=>e.w/2))))offen.push(p.name)
  return {name:p.name,verbindung:kanten.map(e=>[name(e.a),name(e.b)]),
   proben:probenAmOrt.map(({d,...probe})=>({...probe,abstand:r(d)}))}
 })
 const daten={punkte,offen}
 if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(daten,null,1)+'\n')
 console.log(JSON.stringify(daten))
}
assert.deepEqual(offen,[])
