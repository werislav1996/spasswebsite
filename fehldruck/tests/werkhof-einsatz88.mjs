import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt,hofEingabe} from '../werkhof.js'
import {startLuft,endeLuft} from '../werkhof-luft.js'
import {sichern,auspacken} from '../werkhof-stand.js'
import {buche} from '../werkhof-kasse.js'
import {bezirke84,kapazitaet85,ertrag86} from '../werkhof-felder85.js'
import {trassen88} from '../werkhof-stadt88.js'
import {vorteile84} from '../werkhof-bezirke84.js'
import {erweitern85,nachschub85,entwurf85,vorlage85} from '../werkhof-logistik85.js'
import {konvoiSchritt87,konvoiText87} from '../werkhof-nachschub87.js'
import {feldgarage88,bergen88,feldhilfe88,lager88,standort88} from '../werkhof-lager88.js'
import {rollen87,rekrut87,truppSchritt87,befehl87,truppPause87,bezahlt87} from '../werkhof-trupp87.js'
import {rang88,truppService88} from '../werkhof-gruppen88.js'
import {etagen87} from '../werkhof-hqbau84.js'
import {laufweg87} from '../werkhof-karte80.js'
import {sammel87} from '../werkhof-sammel87.js'
import {plan,platz} from '../werkhof-wellen.js'
import {wetterlage} from '../werkhof-wetter82.js'
import {bauen,module82} from '../werkhof-basis82.js'
import {vorrat86} from '../werkhof-posten86.js'
import {dist,len} from '../space.js'

let stand
const ton=new Set(),emit=e=>{if(e.type==='sound')ton.add(e.name)}
globalThis.localStorage={setItem:(k,v)=>{if(k.includes('stand.'))stand=v},getItem:()=>null}
const dt=1/30
function neu(maxHp=180000){
 const s=werkhofStart(newGame(),31),h=s.hof
 s.mode='play';starten(s);h.lauf=h.plan.menge;hofSchritt(s,dt,emit)
 Object.assign(h,{maxHp,hp:maxHp,reviere84:15})
 vorteile84(h);buche(h,4000000,'Bauprobe','welle');s.mode='paused'
 return s
}
function ausbau(s){
 for(let i=0;i<4;i++){
  for(let st=2;st<=10;st++){
   assert(erweitern85(s,i,emit))
   assert.equal(kapazitaet85(s.hof.versorgung,i),[0,4,8,12,16,20,24,32,40,48,64][st])
  }
  assert(!erweitern85(s,i,emit))
 }
 assert.equal(ertrag86(s.hof),5600)
}
function speichern(s){
 assert.equal(sichern(s),'gespeichert')
 const t=auspacken(stand)
 assert(t);t.mode='paused';return t
}
function lauf(s,n){
 for(let i=0;i<n;i++){
  s.t+=dt;s.hof.zeit+=dt
  truppSchritt87(s,dt,emit)
 }
}
{
 const s=neu(1000),h=s.hof
 s.mode='play'
 Object.assign(s.p,{x:5.33,z:4})
 assert(startLuft(s,'blackhawk',emit))
 hofEingabe(s,{pressed:true,fire:true},dt,emit)
 endeLuft(s,emit)
 const t=speichern(s)
 assert.equal(t.hof.soldaten87.length,3)
 assert.equal(t.hof.systeme.blackhawk.schuss,h.systeme.blackhawk.schuss)
 assert.equal(bezahlt87(t.hof),0)
 truppPause87(t.hof);assert.equal(t.hof.soldaten87.length,0)
}
for(const hp of [1000,180000]){
 const s=neu(hp),h=s.hof
 for(const r of bezirke84){
  const weg=laufweg87(s,{...r,y:0})
  assert(weg.weg.length&&!weg.text.includes('Luftlinie'),r.name)
  if(hp>1000)assert(weg.weg.some(p=>p.fahrt88))
  assert(rekrut87(s,'infanterie',4,emit))
  assert(befehl87(h,h.soldaten87.at(-1),'erobern',r.id,emit))
 }
 lauf(s,1200)
 for(const [i,e] of h.soldaten87.entries()){
  assert.equal(e.befehl,'halten')
  assert(dist(e,bezirke84[i])<3.6)
 }
}
{
 const s=neu(),h=s.hof
 assert.equal(etagen87.length,12)
 assert.equal(Object.keys(rollen87).length,16)
 for(const [i,rolle] of Object.keys(rollen87).entries()){
  assert(rekrut87(s,rolle,4,emit),rolle)
  const e=h.soldaten87[i]
  if(i<12)assert(befehl87(h,e,'etage',i,emit))
 }
 lauf(s,1100)
 for(const [i,e] of h.soldaten87.slice(0,12).entries()){
  assert(Math.abs(e.y-etagen87[i].y)<.5,JSON.stringify([i,e.x,e.y,e.z,e.stand88,e.weg.length]))
  assert(len(e,e.stand88)<1.2,'Etage '+i)
 }
 const b=h.soldaten87[12]
 b.route88=[{x:-4,y:0,z:-25},{x:-4,y:0,z:-48}]
 assert(befehl87(h,b,'weg',0,emit))
 b.gruppe88=3;b.treffer86=35;b.abschuss86=26
 assert.equal(rang88(b),3)
 const t=speichern(s);lauf(t,900)
 const e=t.hof.soldaten87[12]
 assert.equal(e.gruppe88,3);assert.equal(e.befehl,'halten')
 assert(dist(e,{x:-4,z:-48})<1.2)
 assert(befehl87(t.hof,e,'rueckzug',0,emit));lauf(t,1200)
 assert.equal(e.befehl,'halten')
}
{
 const s=neu(),h=s.hof
 ausbau(s);lauf(s,1)
 for(const r of bezirke84){
  const geld=h.geld
  assert(feldgarage88(s,r.id,'bradley').sperre)
  const ort={x:s.p.x,y:s.p.y,z:s.p.z}
  Object.assign(s.p,{x:r.x,y:0,z:r.z})
  assert(feldgarage88(s,r.id,'bradley').preis>0)
  assert.equal(h.geld,geld)
  assert.equal(h.versorgung.bauten.length,0)
  Object.assign(s.p,ort)
 }
 assert.equal(h.soldaten87.length,24)
 for(let i=0;i<24;i++)assert(rekrut87(s,'schwer',4,emit))
 assert(!rekrut87(s,'mg',4,emit))
 h.feldmodus88=true
 const b=h.soldaten87[0];b.mag=0;b.reserve88=0;b.hp=0
 truppPause87(h)
 const t=speichern(s),e=t.hof.soldaten87[0]
 assert(!e.hp&&!e.mag&&!e.reserve88)
 const kosten=truppService88(t).preis,geld=t.hof.geld
 assert(truppService88(t,emit).ok);assert.equal(t.hof.geld,geld-kosten)
 assert(e.hp===e.maxHp&&e.mag===e.magMax&&e.reserve88===4)
 for(const fehler of [q=>q.gruppe87[1].gruppe88=4,q=>q.gruppe87[0].reserve88=-1,q=>q.gruppe87[2].stock88=50,
   q=>q.abschluss.reparatur=q.abschluss.ausgaben+1,q=>q.lager88=[],q=>q.baureserve88=-50,q=>q.versorgung.fest86[1]=11,q=>q.feldmodus88='ja']){
  const alt=JSON.parse(stand)
  fehler(alt.hof)
  if(alt.hof.gruppe87[2].stock88===50)alt.hof.gruppe87[2].befehl='etage'
  assert.equal(auspacken(JSON.stringify(alt)),null)
 }
 h.phase='welle';h.reviere84=14;h.besetzt86=1;lauf(s,80)
 assert.equal(h.soldaten87.filter(e=>e.dienst==='reserve'&&e.zielBezirk===0).length,3)
}
{
 const s=neu(),h=s.hof
 ausbau(s)
 for(const b of trassen88)s.damage[b.damageId]={level:1}
 h.phase='welle'
 konvoiSchritt87(h,dt,emit,s)
 const w=h.konvoi87[1];w.hp=0
 assert(bergen88(h,1,emit));assert(!bergen88(h,1,emit))
 const umweg=new Set()
 for(let i=0;i<1200;i++){
  h.zeit+=dt;konvoiSchritt87(h,dt,emit,s)
  for(const q of h.konvoi87){
   const t=trassen88[q.bezirk]
   if(Math.abs(t.dx?t.z-q.z:t.x-q.x)<3){
    assert(Math.abs(t.dx?t.x-q.x:t.z-q.z)>3.8)
    umweg.add(q.bezirk)
   }
  }
 }
 assert.equal(umweg.size,4)
 for(const q of h.konvoi87){assert(q.fertig);assert.equal(konvoiText87(h,q.bezirk),'')}
 assert(lager88(h).every(q=>q.material&&q.munition))
 h.phase='pause';assert.deepEqual(speichern(s).hof.lager88,h.lager88)
 h.phase='welle';h.plan=plan(h.seed,180);konvoiSchritt87(h,dt,emit,s);standort88(s,emit)
 assert.equal(h.konvoi87.length,0);assert(ton.has('hofBlockade88'))
}
{
 const s=neu(),h=s.hof
 assert(bauen(s,'abrams',{x:0,y:0,z:-5}))
 assert(rekrut87(s,'besatzung',4,emit))
 const e=h.soldaten87[0],b=h.versorgung.bauten[0]
 b.gruppe88=3
 assert(befehl87(h,e,'besetzen',0,emit));lauf(s,300)
 assert.equal(e.fahrzeug88,b)
 const bauplan=vorlage85(h)
 bauplan.push({x:4,y:0,z:17,art:'mg',yaw:0})
 assert(entwurf85(s,undefined,bauplan).ok)
 assert.equal(h.versorgung.bauten.length,1)
 assert(bauen(s,'mg',bauplan[1]))
 lauf(s,4)
 assert.equal(e.fahrzeug88,h.versorgung.bauten[0])
 const geladen=speichern(s);lauf(geladen,4)
 assert.equal(geladen.hof.soldaten87[0].fahrzeug88,geladen.hof.versorgung.bauten[0])
 assert(befehl87(h,e,'halten',0,emit));assert(!e.fahrzeug88)
 const vorher=h.geld,preis=module82.abrams.preis
 assert(sammel87(s,[b,b],3,emit).ok)
 assert.equal(h.geld,vorher-[5,8,11,14,17].reduce((n,v)=>n+Math.ceil(preis*v/10),0))
 assert.equal(b.stufe86,6);assert.equal(b.rest,vorrat86(b))
 b.rest=0;h.budget85=5000;h.geld=5000;h.baureserve88=5000
 assert.equal(nachschub85(h,emit),0)
 lager88(h)[4].munition=1
 assert(feldhilfe88(h,4,emit));assert(b.rest>0)
}
for(const n of [160,170,175,180,190,200,225,250]){
 const p=plan(31,n);assert(p.spezial&&p.hinweis);assert.equal(p.limit,18)
 if(n===190)assert.equal(wetterlage({plan:p,welle:n,zeit:0,seed:31}).himmel,'Gewitter')
 for(let i=0;i<p.menge;i++)assert(platz(p,i)?.id)
}
console.log('8.8 · Lufttrupp, 4 Bezirke, 12 HQ-Ebenen, 16 Rollen, Lager, Besatzung, Reserven, Gegenstoss und 8 Spezialwellen geprüft')
