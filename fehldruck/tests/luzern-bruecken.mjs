// Zwei vollständige Uferwechsel in Gegenrichtung, nur über Spielereingaben.
// Auch die graphisch nicht markierten Flächen werden unabhängig abgetastet.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {stand,ground,len,dist} from '../space.js'
import {karte,untergrund} from '../swiss-karte.js'
import {weg} from '../swiss-wege.js'
import {spielen} from './swiss-weg.mjs'
const s=newGame(false,'swiss05'),m=karte(s.op),N=m.nodes
const ort=q=>[q.x,q.y,q.z].map(x=>+x.toFixed(3))
let proben=0
function quer(a,b,offset=0,{anlauf=0,auslauf=0}={}){
 const l=dist(a,b),n=Math.ceil(l/.12)
 for(let i=0;i<=n;i++){
  const u=i/n+offset/l*((1-i/n)*anlauf+i/n*auslauf),x=a.x+u*(b.x-a.x)+offset*(b.z-a.z)/l,z=a.z+u*(b.z-a.z)-offset*(b.x-a.x)/l,y=a.y+u*(b.y-a.y)
  const f=untergrund(m,x,z,y)
  assert(Math.abs(f-y)<.236&&stand(s,x,f,z,.34),JSON.stringify({a,b,offset,x,y,z,f}))
  proben++
 }
}
for(const br of m.luzern.bruecken){
 for(const teil of br.teile){
  const {a,b,w}=teil
  for(const r of [-1,0,1])quer(a,b,r*(w/2-.87),teil)
  assert(weg(s,a,b,true).length&&weg(s,b,a,true).length,'KI-Anschluss '+br.typ)
  if(br.typ==='Kapellbrücke')assert.equal(ground({x:(a.x+b.x)/2,y:4,z:(a.z+b.z)/2},s),'wood')
 }
}
for(const {a,b} of m.luzern.treppen)for(const r of [-1,0,1])quer(a,b,r)
for(const [x,z] of [[-172,-8],[-95,-10],[-66,-9],[-12,-18],[19,-15],[58,63],[65,101]]){
 for(const y of [0,4])assert.equal(untergrund(m,x,z,y),-50,'Wasser '+[x,z])
}
assert.equal(untergrund(m,7,-26,0),0)
assert.equal(untergrund(m,7,-26,4),4)
assert.equal(untergrund(m,7,-26,1),0)
for(const coords of [
 [[-111,-102.6],[-106,-102.6],[-106,-97.6],[-111,-97.6],[-111,-102.6]],
 [[-165.65,-102.26],[-162.39,-102.26],[-162.39,-98.5],[-165.65,-98.5],[-165.65,-102.26]],
 [[-114.7,-89],[-121,-73.84]],[[-92,-98],[-106,-79]],
 [[-120,-35],[-115,-32],[-110,-37]],[[-58,-49],[-49,-39]],
 [[-4,-46],[19,-38]],[[75,111],[124,122]]
]){
 const punkte=coords.map(([x,z])=>({x,y:4,z}))
 for(let i=1;i<punkte.length;i++)quer(punkte[i-1],punkte[i])
}
for(let j=0;j<6;j++){
 const x=-180.75+6.7*j
 quer({x,y:4,z:-104},{x,y:4,z:-94})
}
console.log('Boden und Stand',proben)
if(process.argv.includes('--kurz'))process.exit(0)
const hin=['Kapellplatz','Kapellknick','Kapellkai','Schwanenquai','Theaterplatz','Rathaus Süd','Rathaus Nord','Reussgasse']
const rueck=[...hin].reverse()
const leitweg=['Bootssteg','Arkaden','Unter der Egg','Waschplatz','Arkaden','Kornmarkt','Bäckergasse',
 ...hin,'Backhof','Gewölbe','Kleinmarkt','Kopfsteinplatz','Reusspfeiler','Kopfsteinplatz',
 'Brückenbogen','Bildwagen','Brückenbogen','Kopfsteinplatz','Kleinmarkt',...rueck,
 'Mühlenquai','Bäckergasse','Backhof','Gewölbe','Kleinmarkt','Hallenstiege','Kehrplatz','Kaiweg',
 'Schiffskai','Hangarrampe','Seehangar']
const besuch=[...hin,'Reusspfeiler',...rueck]
let j=0,unten=false,oben=false,alt=0
const ergebnis=spielen(s,0,()=>{},{leitweg,nachTakt(s,i,tick){
 const p=s.p
 if(j<besuch.length&&len(p,N[besuch[j]])<.48){
  const name=besuch[j]
  assert.equal(s.sw.connected,j>hin.length,name)
  if(s.sw.connected)assert.equal(s.sw.signal,1)
  console.log(name,ort(p),s.sw.signal)
  j++
 }
 if(Math.abs(p.x-7)<.4&&Math.abs(p.z+26)<.4){
  if(p.y===0)unten=true
  if(p.y===4)oben=true
 }
 assert(s.sw.signal>=alt)
 alt=s.sw.signal
 if(tick%24===0)assert(untergrund(m,p.x,p.z,p.y)>=0,'Lücke '+ort(p))
}})
assert(s.sw.done&&unten&&oben)
assert.equal(j,besuch.length)
console.log('Beide Ufer, beide Höhen, beide Richtungen',ergebnis.meter,ergebnis.sekunden)
