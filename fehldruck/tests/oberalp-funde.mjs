// Aufruf aus dem Repository. Optional als Argument das unveränderte
// Verzeichnis fehldruck von cb77710 für den echten Vorher-/Ladevergleich.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame,step,focus} from '../mission.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {dist,eyes,face,stand,path,move} from '../space.js'
import {gang} from '../swiss-wege.js'
import {fundorte,fundziel,erreichbar,entnehmen,menge,vorhanden} from '../swiss-versorgung.js'
import {zielId} from '../eingabeart.js'
import {hurt} from '../combat.js'

const m=karte('swiss09'),dt=1/120,manuell={autoAmmo:false,autoCare:false}
assert.deepEqual([m.id,m.n,m.name],['swiss09',9,'Weisser Tod'])
const stufen=['easy','normal','hard'],arten=['hp','armor','ammo']
const wege={
 Skiverleih:'Verleih und Hof',Skikeller:'Verleih und Hof',Gasthaus:'Gasthaus und Hof',
 Talstation:'beide Talwege',Bergstation:'beide Bergwege',Bergrettung:'Rundgang',
 Empfang:'Empfang',Hotelbar:'Bar',Garderobe:'Frühstück',Dachtreppe:'innen',Dachgarten:'aussen'
}
const neu=(d,start=newGame)=>Object.assign(start(false,m.id),{difficulty:d})
const bestand=liste=>liste.map(({id,art,rang})=>[id,art,rang])
const summen=(s,liste,wert=menge)=>arten.map(typ=>liste.reduce((n,f)=>n+(f.typ===typ?wert(s,f):0),0))
const beruehrt=(a,b)=>['x','y','z'].every((k,i)=>{
 const mass=['w','h','d'][i]
 return Math.abs(a[k]-b[k])<(a[mass]+b[mass])*.5-.0001
})
function seiten(s,f,map,zugang){
 const frei=[]
 for(const [j,[dx,dz]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
  const x=f.x+dx*1.32,z=f.z+dz*1.32,y=f.boden??f.y
  Object.assign(s.p,{x,y,z})
  if(untergrund(map,x,z,y)===y&&stand(s,x,y,z)&&zugang(s,f))frei.push('NESW'[j])
 }
 return frei.join('')||'–'
}
function ausgabe(titel,s,liste,map,zugang,wert){
 console.log(titel,s.difficulty,liste.length,'Funde, HP/Schutz/Patronen',summen(s,liste,wert))
 for(const f of liste)console.log(f.id,f.art,'Rang',f.rang,wege[f.raum],seiten(s,f,map,zugang))
}
// Jede Einzelprobe beginnt am Raumanker. Beide Richtungen nutzen die
// Spielfigur und die globale Kollisionsprüfung, inklusive des letzten Meters.
function gehen(s,von,nach,id){
 const p=s.p
 Object.assign(p,{x:von.x,y:von.y,z:von.z})
 const strecke=gang(s,p,nach)?[]:path(s,p,nach,1200,.33)
 for(const q of [...strecke,nach]){
  assert(gang(s,p,q)&&gang(s,q,p),id+' Verbindung '+[p.x,p.z]+' → '+[q.x,q.z])
  const n=Math.max(1,Math.ceil(dist(p,q)/.04)),dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
  for(let j=0;j<n;j++)move(s,p,dx,dz)
  assert(dist(p,q)<.01&&Math.abs(p.y-q.y)<.01,id+' blockiert bei '+[p.x,p.y,p.z])
 }
}
function griff(s,f,vor){
 const {p}=s
 Object.assign(p,vor)
 p.yaw=face(p,f)
 p.pitch=Math.atan2(fundziel(f).y-eyes(p).y,dist(p,f))
 assert(erreichbar(s,f),f.id+' Vorderseite')
 let q=focus(s)
 for(let i=0;i<(q?.count||0);i++){
  if(q.key==='vorrat'&&q.extra===f.id)return q
  q=focus(s,true)
 }
 throw Error('Kein Fokus auf '+f.id)
}
const vorne=f=>({x:f.x+1.32*Math.sin(f.winkel),y:f.boden,z:f.z+1.32*Math.cos(f.winkel)})
function probe(s,f){
 const {id,x,y,z,boden}=f,teile=m.solids.filter(b=>b.id===id)
 assert(teile.some(b=>b.x===x&&b.z===z&&b.y+b.h/2===y),id+' Platte')
 assert.equal(untergrund(m,x,z,y),y)
 assert(stand(s,x,y,z,.36),id+' Landefläche')
 for(const a of m.solids)if(a.id!==id)
  assert(!teile.some(b=>beruehrt(a,b)),id+' schneidet '+[a.id,a.kind,a.type,a.x,a.z])
 const vor=vorne(f),r=m.nodes[f.raum]
 gehen(s,r,vor,id)
 gehen(s,vor,r,id)
 Object.assign(s.p,{x:2*x-vor.x,y:boden,z:2*z-vor.z})
 assert(!erreichbar(s,f),id+' Rückwand')
 Object.assign(s.p,{...vor,y:boden-1.9})
 assert(!erreichbar(s,f),id+' Boden')
 Object.assign(s.p,vor)
 s.sw.seat='gondel'
 assert(!erreichbar(s,f),id+' Sitz')
 s.sw.seat=null
 // Erst den örtlichen Kontrollpunkt auslösen, dann eine eindeutige
 // Entnahmemenge herstellen. Auf dem Rückweg greift die Automatik nicht.
 step(s,manuell,dt)
 s.p.hp=2;s.p.armor=0
 for(const g of s.w.slots)g.reserve=0
 const q=griff(s,f,vor),meldungen=[]
 step(s,{...manuell,use:true,touchZiel:zielId(s,q)},dt,e=>{if(e.type==='versorgung')meldungen.push(e)})
 assert.deepEqual(meldungen.map(e=>e.id),[id])
 const v=s.sw.vorrat.funde[id]
 assert(v.genommen>0&&v.genommen===meldungen[0].amount,id)
 const weiter=lesen(JSON.stringify(s))
 assert(weiter,id+' speichern')
 assert.deepEqual(weiter.sw.vorrat,s.sw.vorrat,id+' Restmenge')
 assert.equal(menge(weiter,f),menge(s,f))
 assert.equal(vorhanden(weiter,f),vorhanden(s,f))
}
const alt=process.argv[2]&&((name)=>import(pathToFileURL(resolve(process.argv[2],name))))
const vorher=alt&&await alt('mission.js'),altplan=alt&&await alt('swiss-karte.js'),altfund=alt&&await alt('swiss-versorgung.js')
let count=0
for(const [i,d] of stufen.entries()){
 const s=neu(d),liste=fundorte(s)
 assert.equal(liste.length,21-3*i)
 assert.deepEqual(summen(s,liste),[[355,144,605],[290,120,390],[140,76,236]][i])
 for(const typ of arten){
  const nachArt=liste.filter(f=>f.typ===typ)
  assert.deepEqual(nachArt.filter(f=>!f.rang).map(f=>f.raum),['Talstation','Empfang'])
  assert.deepEqual(nachArt.filter(f=>f.rang).map(f=>f.rang),[1,2,3,4,5].slice(0,5-i))
 }
 for(const raum of ['Skiverleih','Gasthaus','Dachtreppe','Dachgarten'])assert(liste.some(f=>f.raum===raum))
 if(alt){
  const a=neu(d,vorher.newGame),altliste=altfund.fundorte(a)
  ausgabe('Vorher',a,altliste,altplan.karte(m.id),altfund.erreichbar,altfund.menge)
  assert.deepEqual(bestand(liste),bestand(altliste))
  assert.deepEqual(summen(s,liste),summen(a,altliste,altfund.menge))
  for(const f of altliste){
   Object.assign(a.p,{x:f.x,y:f.y,z:f.z,hp:97,armor:29})
   a.w.slots[1].reserve=149
   assert(altfund.entnehmen(a,f)>0,f.id+' Vorher')
  }
  const raw=JSON.stringify(a)
  assert((await alt('swiss-lauf.js')).lesen(raw),'Originalstand')
  const geladen=lesen(raw)
  assert(geladen,d+' Altstand')
  assert.deepEqual(geladen.sw.vorrat,a.sw.vorrat)
  assert.deepEqual(geladen.w.slots,a.w.slots)
 }
 ausgabe('Nachher',s,liste,m,erreichbar,menge)
 for(const f of liste){probe(neu(d),f);count++}
 // Verbrauchte Munition bleibt verbraucht, auch nach Tod und neuem Lesezugriff.
 const db=new Map(),storage={getItem:key=>db.get(key),setItem:(key,value)=>db.set(key,value)}
 const k=lauf(storage),f=liste.find(f=>f.raum==='Talstation'&&f.typ==='ammo')
 const q=neu(d)
 q.w.slots[1].reserve=0
 griff(q,f,vorne(f))
 assert(entnehmen(q,f)>0)
 assert.equal(menge(q,f),0)
 assert(k.schreibe(q))
 hurt(q,500,{x:0,y:0,z:0},()=>{})
 assert.equal(q.mode,'dead')
 const zurueck=lauf(storage).weiter()
 assert(zurueck)
 assert.equal(menge(zurueck,f),0)
 assert.equal(entnehmen(zurueck,f),0)
}
console.log(count,'beidseitige Möbelzugänge, Landeflächen, Fokus, Entnahmen und Restmengen geprüft. Altvergleich',alt?'ja':'nein')
