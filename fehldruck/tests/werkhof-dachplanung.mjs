// Planungsprobe für WERKHOF-DACHGESCHUETZE.md. Verändert keine Spielmodule.
// --welle ergänzt einen isolierten Versuch mit einem virtuellen Tacker.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {hqHoehe} from '../werkhof-plan.js'
import {bauplan,stufen83} from '../werkhof-basis82.js'
import {buche} from '../werkhof-kasse.js'
import {posten} from '../werkhof-schutz.js'
import {clear,stand,eyes,dist,len,vec,face,smokeFree} from '../space.js'
import {aimHit,active} from '../combat.js'
import {schaden86} from '../werkhof-treffer86.js'

const sitze=[
 ['NW',-11,-1,'West'],['N',2,-1,'Nord'],['NO',11,-1,'Ost'],
 ['SW',-11,15,'West'],['S',1,17,null],['SO',11,15,'Ost']
]
const ursprung=(x,z)=>({x,y:hqHoehe+1.56,z})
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
  for(const [name,x,z,tor] of sitze){
   const p=ursprung(x,z),id=name+' · '+hp
   // Das M2 hat dieselbe geplante Baufläche und Mündungshöhe.
   assert.equal(bauplan(s,'mg',{x,z,y:hqHoehe}).sperre,'',id)
   const davor=z+(z<1?1.35:-1.35)
   Object.assign(s.p,{x,y:hqHoehe,z:davor,ground:true})
   assert(stand(s,x,hqHoehe,davor)&&clear(s,eyes(s.p),p),id)
   assert(!focus(s),id+' · andere Aktion im Weg')
   standorte++
   const ziele=tor?[]:[[0,22],[12,18],[-12,18]]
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

function versuch(seed,radius){
 const s=werkhofStart(newGame(),seed),h=s.hof
 const p=ursprung(2,-1),b={rest:120}
 assert(buche(h,-750,'Tacker · Probe','abwehr'))
 let bereit=0,suche=0,ziel,ersterSchuss
 for(let i=0;i<120*30&&s.mode==='play'&&h.phase!=='pause';i++){
  step(s,{guide:i===0},1/30,still)
  if(h.phase!=='welle'||!b.rest)continue
  const punkt=e=>({x:e.x,y:e.y+1.06-(e.duck||0),z:e.z})
  const sichtbar=e=>{
   if(!active(s,e)||e.y>=hqHoehe)return false
   const q=punkt(e)
   return len(p,q)<=radius&&neigung(p,q)>=-1.56&&clear(s,p,q)&&smokeFree(s,p,q)
  }
  if(ziel&&!sichtbar(ziel))ziel=null
  if(!ziel&&h.zeit+1e-6>=suche){
   suche=h.zeit+.1
   ziel=s.enemies.filter(sichtbar).sort((a,b)=>Number(b.auftrag)-Number(a.auftrag)||len(p,punkt(a))-len(p,punkt(b)))[0]
   if(ziel)bereit=Math.max(bereit,h.zeit+.2)
  }
  if(!ziel||h.zeit+1e-6<bereit)continue
  const hit=aimHit(s,p,strahl(p,punkt(ziel)),radius)
  ersterSchuss??=h.zeit
  bereit=h.zeit+.16
  b.rest--
  // Für die bestehende Abrechnung vertritt die bekannte Fernturm-ID das Testmodell.
  if(hit.victim)schaden86(b,s,hit.victim,46,hit.at,'m2',still,{
   owner:'player',direct:true,source:p,distance:hit.d,contact:hit.contact,hofWaffe:'posten_fern'
  })
 }
 console.log({seed,radius,phase:h.phase,wellen:h.fertig,ersterSchuss:ersterSchuss?.toFixed(2),
  abschuesse:b.abschuss86||0,schuesse:120-b.rest,hq:h.hp,gesundheit:s.p.hp,geld:h.geld})
}
geometrie()
if(process.argv.includes('--welle'))for(const radius of [24,38])for(const seed of [31,71,82])versuch(seed,radius)
