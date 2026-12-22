// Auf dem unveränderten Spiel und im Umbau dieselben Blickpunkte aufnehmen.
// Nur Eingaben an spielen(). Die Kamera für Bauansichten setzt oberalp-bild separat.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const [quelle='fehldruck',ziel]=process.argv.slice(2)
assert(ziel,'Aufruf mit Spielordner und eigenem temporären Ausgabeordner')
mkdirSync(ziel,{recursive:true})
const modul=name=>import(pathToFileURL(resolve(quelle,name)))
const {spielen}=await modul('tests/swiss-weg.mjs'),{lauf,lesen}=await modul('swiss-lauf.js')
const {karte}=await modul('swiss-karte.js'),{aufgabe}=await modul('swiss-einsatz.js')
const m=karte('swiss09')
assert.equal(m.name,'Weisser Tod')
const save=(name,s)=>writeFileSync(join(ziel,name+'.json'),JSON.stringify(s))
const db=new Map([['nassfutter.fehldruck.swissman.v1.kapitel','9']])
const k=lauf({getItem:key=>db.get(key),setItem:(key,value)=>db.set(key,value)})
const gesehen=new Set()
function foto(name,s){
 if(gesehen.has(name))return
 gesehen.add(name);save(name,s)
 console.log(name,s.sw.phase,s.sw.seat,...[s.t,s.p.x,s.p.y,s.p.z].map(n=>n.toFixed(2)),aufgabe(s)[0])
}
for(const modus of [0,1]){
 const s=k.start(9,false,'normal')
 const sicher=name=>{
  if(gesehen.has('alt-'+name))return
  assert(k.schreibe(s)&&lesen(JSON.stringify(s)),name)
  foto('alt-'+name,s)
 }
 if(!modus){sicher('platz');foto('platz',s)}
 let sitz=null
 const r=spielen(s,modus,()=>{},{nachTakt(g,i,n){
  const {x,y,z}=g.p,q=g.sw.seat
  if(q!==sitz){console.log('Wechsel',q,g.t);sitz=q}
  if(!q&&y<1&&x<0){
   if(x>-116&&x<-109&&z<22)foto('verleih',g)
   if(x>-116&&x<-109&&z>73)foto('gasthaus',g)
   if(x>-10&&x<-3){sicher('tal');foto('tal',g)}
  }
  if(q==='gondel'){
   if(x>92)foto('viertel',g)
   if(x>201)foto('see',g)
   if(x>352)foto('anreise',g)
   if(x>393)foto('rotoren',g)
  }
  if(!q&&y>135&&x<600){
   if(x<412){sicher('berg');foto('berg',g)}
   if(x>453&&x<460)foto('bruecke',g)
   if(x>469&&x<476){sicher('hotel');foto('glasgang',g)}
   if(z>6&&x>477&&x<493)foto('bar',g)
   if(z>16&&x>477&&x<493)foto('terrasse',g)
   if(y>=139&&y<141)foto(z<0?'innen':'aussen',g)
   if(x>534&&z>24)foto('garten',g)
   if(x>542&&z<2)foto('deck',g)
   if(x>569&&x<575)sicher('heli')
  }
  if(q==='heli'){
   if(x>601)foto('abflug',g)
   if(x>841){sicher('flug');foto('grat',g)}
   if(x>956)foto('gratmitte',g)
   if(x>1090)foto('gratende',g)
   if(x>1712&&z>240)foto('raupe2',g)
   if(x>1840)foto('raupe1',g)
   if(x>2130)foto('kehre',g)
   if(x>2470)foto('aare',g)
   if(x>2770)foto('anflug',g)
  }
 }})
 console.log(JSON.stringify(r));assert(s.sw.passed.heli&&s.sw.passed.gondel)
}
for(const ort of ['platz','tal','berg','hotel','heli','flug'])assert(lesen(readFileSync(join(ziel,'alt-'+ort+'.json'),'utf8')))
