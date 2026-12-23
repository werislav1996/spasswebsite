// Je ein isolierter Teilstart am Ortsknoten. Um die Anzeige unabhängig
// vom Feuerwechsel zu prüfen, bleiben Wachen während des Versuchs betäubt.
// Nach dem Einsetzen nur Eingaben an step(), keine Positionskorrektur.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {aufgabe} from '../swiss-auftrag.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {lesen} from '../swiss-lauf.js'
import {dist,face,angle,stand,add,vec} from '../space.js'
import {steuern} from './swiss-fahrer.mjs'

const probe={
 1:['Marktplatz','Marktgasse','Arkaden'],
 2:['Schalter','Vorfahrt','Personalkontrolle'],
 3:['Servicehalle','Waschplatz','Ersatzteillager'],
 4:['Waldtor','Heckenweg','Rosengarten'],
 5:['Kornmarkt','Laubengang','Marktbogen'],
 6:['Startfeld','Flughalle','Startvorplatz'],
 7:['Strassengalerie','Gischt','Streckenposten'],
 8:['Kantine','Druckschleuse','Schichtausgabe'],
 9:['Dorfplatz','Hinterhof','Posthalt'],
 10:['Entwässerung','Rolltor West','Wehr Süd'],
 11:['Eingang','Spindreihe','Personaltor'],
 12:['Lauben','Endhalt','Läuferbrunnen'],
 13:['Werkzeugausgabe','Verteilervorplatz','Treppenfuss']
}
const dt=1/120,pos=({x,y,z})=>({x,y,z})
let fehler=0
for(const n of process.argv[2]?.split(',').map(Number)??folge)try{
 const s=newGame(false,kennung(n)),m=karte(s.op),p=s.p
 s.difficulty='normal'
 if(n===1)s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 if(n===3)steuern(s,m,i=>step(s,i,dt))
 assert(!s.sw.seat)
 for(const e of s.enemies)if(e.hp&&!e.board)e.stun=s.t+60
 const [a,b,c]=probe[n].map(k=>m.nodes[k])
 assert(m.links[a.i].length>=3&&[b,c].every(q=>m.links[a.i].some(([j])=>j===q.i)),a.name)
 const d=Math.min(21,dist(a,b)-1,n===11?15.4:n===13?12:22)
 const u=face(a,b),v=face(a,c)
 assert(Math.abs(angle(u-v))>.52)
 Object.assign(p,pos(a),{yaw:u,pitch:0,ground:true,vy:0})
 assert(stand(s,p.x,p.y,p.z,.33))
 step(s,{},dt)
 const [text,ort,,id]=aufgabe(s)
 const fest=structuredClone(ort)
 assert(id&&fest&&text)
 let takte=0
 function pruefen(stand){
  const [aktuell,ziel,,kennung]=aufgabe(stand)
  assert.equal(kennung,id,a.name+' · Takt '+takte)
  assert.deepEqual(ziel,fest)
  assert.equal(aktuell,text)
 }
 function gehen(winkel,meter,sekunden){
  const von=pos(p),ende=add(von,vec(winkel),meter)
  assert(gang(s,von,ende)&&gang(s,ende,von),a.name+' Weg')
  const start=s.t
  for(let i=0;i<120*sekunden;i++){
   step(s,{z:meter/sekunden/3.45,dx:angle(winkel-p.yaw)},dt)
   takte++
   assert.equal(s.mode,'play')
   pruefen(s)
  }
  assert(Math.abs(s.t-start-sekunden)<.005)
  assert(dist(p,ende)<.14,a.name+' Rest '+dist(p,ende))
 }
 gehen(u,d,7)
 const hin=lesen(JSON.stringify(s))
 assert(hin,a.name+' Speichern am Umkehrpunkt')
 pruefen(hin)
 gehen(u+Math.PI,d,10)
 assert(dist(p,a)<.16)
 gehen(v,9,4)
 pruefen(hin)
 const geladen=lesen(JSON.stringify(s))
 assert(geladen,a.name+' Laden nach dem Abzweig')
 pruefen(geladen)
 console.log(s.op,a.name,'→',b.name,d.toFixed(1),'m · 10 s retour →',c.name,'·',id,fest,takte)
}catch(e){fehler++;console.log(n,e.stack)}
assert.equal(fehler,0)
