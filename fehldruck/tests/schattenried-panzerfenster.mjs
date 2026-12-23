// Ohne Argumente werden Sicht, Tor, Geschosse und Spielstände geprüft.
// Mit --alt <Spielordner> zusätzlich die Stände der Fassung vor dem Umbau.
// Reguläre Eingaben von beiden Fusswegen bis zur Übergabe nach Thun.
// node tests/schattenried-panzerfenster.mjs --lauf 0 1
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame,step} from '../mission.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {flugauftrag} from '../swiss-flugplatz.js'
import {flugwarnung} from '../swiss-flugabwehr.js'
import {tore,torhub} from '../swiss-schattenried-feld.js'
import {eigeneFahrt,achse,panzerKontur} from '../swiss-fuhrpark.js'
import {fahrtBlick,fahren} from '../swiss-fahrt.js'
import {dienstSchritt} from '../swiss-dienst.js'
import {clear,dist,face,len,vec,wall} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {steuerung} from './swiss-orbit-lauf.mjs'
import {sichtfenster,nachfuehren} from './swiss-fahrer.mjs'

const rund=t=>+t.toFixed(3),wagen=(s,id)=>s.sw.konvoi.find(w=>w.id==='swiss10/'+id)
function durchlauf(weg){
 const s=newGame(false,'swiss10'),m=karte(s.op),f=s.sw.flugplatz
 s.difficulty='normal'
 const fahrer=steuerung('normal'+(weg+1)),p1=wagen(s,'panzer1'),p2=wagen(s,'panzer2')
 let j=0,erstesBild,offen,schaden,proben=0
 const spur=spielen(s,weg,(e,g)=>{
  if(e.type==='swissSave')assert(lesen(JSON.stringify(g)),'Kontrollpunkt '+g.t)
 },{ziele:[],vorTakt(g,i){
  const v=eigeneFahrt(g)
  if(v.state!=='fahrt')return
  const info=flugauftrag(g)
  if(!j){
   const b=fahrtBlick(g,m)
   erstesBild={zeit:rund(g.t),fuss:g.enemies.filter(e=>e.hp>0&&!e.board&&!e.resigned&&!e.escaped&&e.y<1&&
    len(b,e)<500&&clear(g,b,{x:e.x,y:e.y+1.11,z:e.z},.1)).length}
   assert(sichtfenster(g,m,p1))
  }
  if(j++%12===0){
   if(info.bogen===1){
    proben++
    assert(!sichtfenster(g,m,p2))
    assert.equal(p2.zustand,'bereit')
    assert.equal(p2.hp,p2.maxHP)
   }else if(offen==null&&sichtfenster(g,m,p2))offen=rund(f.sekunden)
   if(schaden==null&&p2.hp<p2.maxHP)schaden=rund(f.sekunden)
  }
  Object.assign(i,fahrer(g,v,m))
  const warn=flugwarnung(g)
  if(warn?.anflug&&warn.bereit&&warn.rest<2.28)i.flare=true
  if(info.fertig)i.use=true
 }})
 assert(s.sw.done&&s.mode==='report')
 assert.equal(f.abbruch,null)
 assert(proben>=720&&f.trupp.abfahrt>=72&&Math.abs(p2.start-f.start-f.trupp.abfahrt)<.02)
 assert(offen>f.trupp.abfahrt)
 assert(schaden>=offen)
 assert.equal(p2.hp,0)
 assert.equal(f.ergebnis,'sicher')
 const storage=new Map(),l=lauf({getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)})
 const ausgabe=l.ziel(s),neu=l.weiter()
 assert.equal(neu.op,'swiss11')
 assert.deepEqual(neu.sw.carry,ausgabe.carry)
 console.log({weg,erstesBild,proben,abfahrt:rund(f.trupp.abfahrt),offen,schaden,hp:p2.hp,
  crew:f.ergebnis,flug:rund(f.sekunden),gesamt:spur.sekunden,weiter:neu.op})
}

// Bauteilprüfung über den gesamten langen ersten Bogen. Nur für diese
// Prüfung beginnt der Spieler direkt neben der Fernstation.
function einstieg(neu=newGame,schritt=step){
 const s=neu(false,'swiss10'),v=s.sw.ride.flotte[0],p=achse(v,0,1.45)
 s.difficulty='normal'
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.1})
 schritt(s,{use:true},1/120)
 for(let j=0;v.state!=='fahrt'&&j<200;j++)schritt(s,{},1/120)
 assert.equal(v.state,'fahrt')
 return s
}
function laden(s){
 const q=lesen(JSON.stringify(s))
 assert(q,'Laden bei '+s.t)
 const w=wagen(s,'panzer2')
 assert.deepEqual(wagen(q,'panzer2'),JSON.parse(JSON.stringify(w)))
 assert.equal(q.sw.flugplatz.trupp.abfahrt,s.sw.flugplatz.trupp.abfahrt)
 return q
}
function kursfehler(s){
 for(const feld of ['ursprung','kurs']){
  const q=structuredClone(s),p=wagen(q,'panzer2')
  if(feld==='ursprung')p.ursprung.z+=1
  else p.kurs[0].x+=1
  assert.equal(lesen(JSON.stringify(q)),null)
 }
}
// Dieselbe Schussfolge gegen die verdeckte und die offene Stellung.
// Der Fahrer folgt auch dann den Koordinaten, wenn die Sichtprobe scheitert.
function feuer(s,schritt=step){
 const m=karte(s.op),p=wagen(s,'panzer2'),treffer=[p.hp]
 for(let j=0;j<7*120;j++){
  schritt(s,nachfuehren(s,m,p,'schwer',1,true),1/120)
  if(p.hp!==treffer.at(-1)){treffer.push(p.hp);laden(s)}
 }
 assert.equal(s.sw.ride.schuss,2)
 assert.equal(s.sw.ride.flug.length,0)
 laden(s)
 return treffer
}
function sichtprobe(){
 let s=einstieg()
 const m=karte(s.op),p=wagen(s,'panzer2'),tor=tore.find(t=>t.id==='panzer2')
 assert(sichtfenster(s,m,wagen(s,'panzer1')))
 assert(!sichtfenster(s,m,p))
 assert.equal(flugauftrag(s).auftrag,'Panzer am Rollweg')
 assert.deepEqual(feuer(laden(s)),[490])
 kursfehler(s)
 const ecken=panzerKontur(p).flatMap(({p,w,h,d})=>[-.499,.499].flatMap(x=>
  [-.499,.499].flatMap(z=>[.01,.99].map(y=>achse(p,x*w,z*d,y*h)))))
 const still=()=>{},dt=1/30
 let proben=0,halle=0,rolltor=0,abfahrt,offen,torstand,ankunft
 for(let j=0;j<30*150;j++){
  const f=s.sw.flugplatz,v=wagen(s,'panzer2')
  if(f.trupp.abfahrt==null){
   assert.equal(v.start,undefined)
   assert.equal(torhub(s,tor),0)
   if(j%3===0){
    proben++
    assert(!sichtfenster(s,m,v))
    const b=fahrtBlick(s,m)
    for(const z of ecken){
     const richtung=vec(face(b,z),Math.atan2(z.y-b.y,dist(b,z)))
     const h=wall(s,b,richtung,len(b,z)+7).body
     if(h?.id==='Halle P2')halle++
     else{assert.equal(h?.tor,'panzer2','Lücke bei '+f.sekunden);rolltor++}
    }
   }
  }else{
   if(abfahrt==null){
    abfahrt=f.trupp.abfahrt
    assert(Math.abs(v.start-f.start-abfahrt)<.04)
    assert.equal(v.strecke,0)
    assert.equal(flugauftrag(s).bogen,2)
    s=laden(s)
   }
   const hub=torhub(s,tor)
   if(torstand==null&&hub>.5){
    assert(hub<1&&v.strecke===0)
    s=laden(s)
    torstand=hub
    assert.equal(torhub(s,tor),hub)
   }
   if(offen==null&&sichtfenster(s,m,v)){
    assert(v.z>tor.z&&hub===1)
    offen=f.sekunden
    s=laden(s)
   }
   if(v.zustand==='Posten'&&ankunft==null){
    ankunft=f.sekunden
    assert.deepEqual([v.x,v.z],[42,72])
   }
  }
  s.t+=dt
  fahren(s,m,{flare:!!eigeneFahrt(s).flugschutz.flug.length},dt,dt,still)
  dienstSchritt(s,m,dt,still)
 }
 assert(abfahrt===110&&proben>=1100&&halle+rolltor===16*proben)
 assert(torstand&&offen>abfahrt&&offen<abfahrt+10&&ankunft>offen)
 assert.deepEqual(feuer(laden(s)),[490,25,0])
 console.log({proben,halle,rolltor,abfahrt,offen:rund(offen),ankunft:rund(ankunft)})
}
// Optionaler Referenzordner mit einer unveränderten Spielversion vor dem Umbau.
async function alt(ordner){
 const a=await import(pathToFileURL(resolve(ordner,'mission.js')))
 const s=einstieg(a.newGame,a.step),q=laden(s)
 assert.equal(flugauftrag(q).auftrag,'Panzer am Rollweg und Südhof')
 assert(sichtfenster(q,karte(q.op),wagen(q,'panzer2')))
 kursfehler(q)
 assert.deepEqual(feuer(s,a.step),[490,25,0])
 assert.deepEqual(feuer(q),[490,25,0])
 console.log('Alte Stellung, beide Treffer und Wrack geladen. Fortsetzung ab Einstieg stimmt überein.')
}
const argumente=process.argv.slice(2)
if(argumente[0]==='--lauf'){
 const wege=argumente.length>1?argumente.slice(1).map(Number):[0,1]
 for(const weg of wege){assert([0,1].includes(weg));durchlauf(weg)}
}else{
 sichtprobe()
 if(argumente[0]==='--alt')await alt(argumente[1])
}
