// Sichtlinien und reale Angriffe auf das Kerndeck.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {hqHoehe} from '../werkhof-plan.js'
import {bauen,bauplan,stufen83,preisService} from '../werkhof-basis82.js'
import {buche} from '../werkhof-kasse.js'
import {posten} from '../werkhof-schutz.js'
import {clear,stand,eyes,dist,len,vec,face} from '../space.js'
import {aimHit,active} from '../combat.js'
import {sockel,muendung} from '../werkhof-dach.js'
import {dachstand} from '../werkhof-dachfeuer.js'
import {plan} from '../werkhof-wellen.js'
import {wellenziel} from '../werkhof-erfolg.js'

const ursprung=(x,z)=>muendung({x,y:hqHoehe,z})
const neigung=(p,q)=>Math.atan2(q.y-p.y,dist(p,q))
const strahl=(p,q)=>vec(face(p,q),neigung(p,q))
const still=()=>{}

function geometrie(){
 const s=werkhofStart(newGame(),71),h=s.hof
 assert(starten(s))
 hofSchritt(s,1/30,still)
 // Ein bereits erzeugter Gegner dient als unbewegliches Ziel.
 const e=s.enemies[0]
 assert(active(s,e))
 s.mode='paused'
 h.phase='pause'
 assert(buche(h,1000,'Probe','welle'))
 let standorte=0,treffer=0
 for(const {hp} of stufen83){
  h.maxHp=h.hp=hp
  for(const {id:name,x,z,yaw} of sockel){
   const tor={NW:'West',N:'Nord',NO:'Ost',SW:'West',SO:'Ost'}[name]
   const p=ursprung(x,z),id=name+' · '+hp
   assert.equal(bauplan(s,'tacker',{x,z,y:hqHoehe}).sperre,'',id)
   const seite=/^[WO][123]$/.test(name)
   const davor=seite?z:z+(z<1?1.35:-1.35),u0=seite?x-Math.sign(x)*1.35:x
   Object.assign(s.p,{x:u0,y:hqHoehe,z:davor,ground:true})
   assert(stand(s,u0,hqHoehe,davor)&&clear(s,eyes(s.p),p),id)
   assert(!focus(s),id+' · andere Aktion im Weg')
   assert(aimHit(s,p,vec(yaw,-.28),6).d>=5.99,id+' · freie Startansicht')
   if(name==='N'||name==='S'||/^[WO][123]$/.test(name)){
    assert(aimHit(s,p,vec(yaw,-.57),2).d>=1.99,id+' · Geländer im Visier')
    assert(!stand(s,x+Math.sin(yaw),hqHoehe,z-Math.cos(yaw)),id+' · fehlender Absturzschutz')
   }
   standorte++
   const ziele=seite?[[Math.sign(x)*13,z],[Math.sign(x)*14,z]]:tor?[]:[[0,22],[12,18],[-12,18]]
   for(const t of [posten[tor],...(name==='NW'||name==='NO'?[posten.Nord]:[])]){
    if(t)for(const d of [1,2.6])ziele.push([t.x+t.dx*d,t.z+t.dz*d])
   }
   for(const [u,v] of ziele){
    assert(stand(s,u,0,v),id+' · Zielstandort')
    Object.assign(e,{x:u,y:0,z:v})
    for(const y of [1.06,1.56]){
     const q={x:u,y,z:v},info=id+' → '+[u,y,v]
     assert(neigung(p,q)>=-1.56&&clear(s,p,q),info)
     assert(len(p,q)<=21&&aimHit(s,p,strahl(p,q),21).victim===e,info)
     treffer++
    }
   }
  }
 }
 // Der alte Schwenkbereich verfehlt den Nahbereich. Die seitlichen
 // Stege verdecken die Türmitten bei einem mittigen Dachplatz.
 assert(neigung(ursprung(2,-1),{x:0,y:1.06,z:0}) < -1.1)
 for(const a of [-1,1])assert(!clear(s,ursprung(a*12,7),{x:a*9,y:1.06,z:7}))
 console.log(standorte+' Standortprüfungen und '+treffer+' freie Zielstrahlen über '+stufen83.length+' HQ-Stufen')
}

// Keine Spielerhilfe, gleiche Startposition und Ausbaustufe je Vergleich.
// 90 s pro Lauf oder bis zur Niederlage / nächsten Baupause.
function versuch(seed,n,anzahl,hp){
 const s=werkhofStart(newGame(),seed),h=s.hof
 h.maxHp=h.hp=hp
 h.welle=n;h.plan=plan(seed,n);wellenziel(h)
 s.mode='paused'
 if(anzahl>1)assert(buche(h,20000,'Probe','welle'))
 for(const [i,art] of [[1,'tacker'],[0,'kurzschluss'],[2,'rotation'],[4,'feierabend']].slice(0,anzahl))
  assert(bauen(s,art,sockel[i]))
 s.mode='play'
 const liste=h.versorgung.bauten||[],summiere=f=>liste.reduce((n,b)=>n+f(b),0)
 let ersterSchuss,ohneZiel=0
 for(let i=0;i<90*30&&s.mode==='play'&&h.phase!=='pause';i++){
  step(s,{guide:i===0},1/30,still)
  if(h.phase!=='welle')continue
  if(anzahl&&!liste.some(b=>dachstand(h,b).ziel))ohneZiel+=1/30
  if(liste.some(b=>dachstand(h,b).schuss>=0))ersterSchuss??=h.zeit
 }
 const kills=summiere(b=>b.abschuss86||0)
 assert.equal(liste.length,anzahl)
 assert(Number.isFinite(h.hp))
 if(n===1&&anzahl===1&&hp===1000){
  assert.equal(h.fertig,1)
  assert.equal(kills,6)
  assert.equal(h.hp,hp)
  assert(liste[0].rest<=108&&liste[0].rest>0);assert(ersterSchuss<18)
 }
 console.log(JSON.stringify({seed,n,hp,anzahl,phase:h.phase,zeit:+h.zeit.toFixed(2),ersterSchuss:ersterSchuss?.toFixed(2),
  ohneZiel:anzahl?+ohneZiel.toFixed(1):null,kills,service:summiere(preisService),hq:h.hp,geld:h.geld}))
}
geometrie()
if(process.argv.includes('--welle'))for(const seed of [31,71,82])versuch(seed,1,1,1000)
if(process.argv.includes('--vergleich'))for(const n of [1,5,8,10,12,22])for(const anzahl of [0,1,4])
 versuch(31,n,anzahl,n===22?40000:n===12?30000:3000)
