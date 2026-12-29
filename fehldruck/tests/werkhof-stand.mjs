// 8.0a/h · Bilanz, fünf Wellenaufträge, Boss, Optionen und separater Speicher.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {wellenziel,abrechnen} from '../werkhof-erfolg.js'
import {buche,credits} from '../werkhof-kasse.js'
import {sichern,fortsetzen,auspacken,rekorde,werten} from '../werkhof-stand.js'
import {plan} from '../werkhof-wellen.js'
import {system} from '../werkhof-luft.js'
import {hurt} from '../combat.js'
import {angebot,buchen} from '../werkhof-handel.js'
import {bedarfKaufen} from '../werkhof-bedarf.js'
import {alle142} from './arsenal142-liste.mjs'

const speicher=new Map([['nassfutter.fehldruck.v2','Kampagne']])
globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
const schlüssel='nassfutter.fehldruck.werkhof.stand.v1'
const neu=optionen=>werkhofStart(newGame(),37,optionen)
const still=()=>{}
function abschliessen(s){
 const h=s.hof
 assert(starten(s));h.lauf=h.plan.menge
 const ereignisse=[]
 hofSchritt(s,1/120,e=>ereignisse.push(e.type))
 assert.equal(h.phase,'pause')
 assert.equal(ereignisse.filter(e=>e==='hofPause').length,1)
}

assert.equal(credits(50120),'50’120 Cr')
assert.equal(fortsetzen(),null)
{
 const s=neu(),h=s.hof
 assert(!sichern(s))
 for(const wert of [-1001,1.5,NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER]){
  assert(!buche(h,wert,'Test',wert<0?'waffe':'welle'))
 }
 assert(!buche(h,40,'Test','waffe'));assert(!buche(h,-10,'Test','abschuss'))
 assert.equal(h.konto.nr,0)
 for(let i=0;i<90;i++)assert(buche(h,i+1,'Test','abschuss'))
 assert.equal(h.konto.posten.length,32)
 assert.equal(h.konto.posten.at(-1).nr,90)
 assert.equal(h.geld,5095)
}
for(let n=1;n<=5;n++){
 const s=neu(),h=s.hof
 h.welle=n;wellenziel(h)
 const a=h.aufgabe
 const kill=(id,auftrag=false)=>abrechnen(h,{hp:0,hofWaffe:id,auftrag},50)
 if(n===1)kill('ac_schwer')
 if(n===2){kill('pistol');hurt(s,4,{x:0,z:0},still)}
 if(n===3||n===4)kill('pistol')
 assert.equal(a.wert,0)
 for(let j=0;j<a.ziel;j++)kill(n===3?'predator':j%2?'mp':'pistol',true)
 assert(a.fertig);assert.equal(h.konto.summen.aufgabe,a.bonus)
 kill('pistol');assert.equal(h.statistik.aufgaben,1)
 assert.equal(h.konto.summen.aufgabe,a.bonus)
}
for(const stufe of ['normal','easy','hard']){
 const s=neu({stufe,tempo:true,ohneHeilung:true}),h=s.hof
 s.p.hp=49
 abschliessen(s);assert.equal(h.bis-h.zeit,10);assert.equal(s.p.hp,49)
 assert.equal(h.abschluss.bonus,225);assert.equal(h.geld,1225)
 assert(sichern(s));const q=fortsetzen()
 assert.equal(q.difficulty,stufe);assert.equal(q.p.hp,49);assert.equal(q.hof.bis-q.hof.zeit,10)
 assert.deepEqual(h.modus,q.hof.modus)
 assert.deepEqual(q.hof.plan,plan(h.seed,2))
 assert(!q.hof.konto.posten.length);assert.equal(q.hof.geld,h.geld)
 werten(q);werten(q);assert.deepEqual(rekorde()[stufe],{fertig:1,verdient:225,kills:0,aufgaben:0})
}
{
 const s=neu(),h=s.hof
 h.welle=10;h.plan=plan(h.seed,10);wellenziel(h)
 assert(starten(s))
 for(let n=0;n<50&&!h.boss;n++){
  s.t=h.zeit=Math.max(h.zeit+.5,h.naechste)
  hofSchritt(s,1/120,still)
  for(const e of s.enemies)if(e.typ!=='boss')e.hp=0
  for(const v of h.wagen)v.hp=0
 }
 const e=s.enemies.find(e=>e.typ==='boss')
 assert(e&&h.boss&&h.boss.max===e.hp)
 e.hp=h.boss.max/2
 for(let j=0;j<5;j++)hofSchritt(s,1/120,still)
 assert.equal(h.rufe,1);assert(h.boss.verstärkt)
 e.hp=0;hofSchritt(s,1/120,still)
 assert(!h.boss);assert.equal(h.statistik.bosse,1)
}
for(const id of alle142){
 const s=neu(),h=s.hof
 abschliessen(s)
 assert(buche(h,4000,'Prämie','welle'))
 h.shop='schrank'
 const q=angebot(s,id)
 if(!q.besitz)assert(buchen(s,id,q.slot),id)
 assert.equal(sichern(s),'gespeichert',id)
 const r=fortsetzen()
 assert.deepEqual(r.w.slots[q.slot],s.w.slots[q.slot],id)
 assert.equal(r.hof.geld,h.geld,id)
 assert.equal(r.hof.shop,undefined)
 if(!q.besitz){
  r.hof.shop='schrank'
  assert.equal(angebot(r,id).verkauf,Math.floor(q.grund/2),id)
 }
}
{
 const s=neu(),h=s.hof
 s.p.hp=45;abschliessen(s);assert.equal(s.p.hp,70)
 assert(buche(h,9000,'Prämie','welle'));h.shop='schrank'
 for(const [art,key] of [['schutz','weste'],['schutz','helm'],['ausbau','ausbau'],['ausbau','ausbau'],['abwehr','sperre'],['abwehr','geschütz']]){
  h.zeit++
  assert(bedarfKaufen(s,art,key,'Nord'),key)
 }
 s.w.grenades=4
 const ac=h.systeme.ac=system('ac',h.zeit)
 ac.waffe='schwer';ac.stufe=2;ac.waerme=false;ac.flugschutz.vorrat=2;ac.flugschutz.kuehlung=4
 ac.bord.schwer={...ac.bord.schwer,mag:0,reload:3,takt:3}
 h.systeme.predator={...system('predator',h.zeit),wahl:1,waerme:true,schuss:h.zeit+1.3,flug:{ab:0}}
 assert.equal(sichern(s),'gespeichert')
 const q=fortsetzen(),k=q.hof
 assert.deepEqual(k.versorgung,h.versorgung);assert.equal(k.hp,1300)
 assert.equal(q.p.armor,60);assert.equal(q.w.grenades,4)
 assert.equal(k.systeme.ac.flugschutz.vorrat,2);assert.equal(k.systeme.ac.waerme,false)
 assert.equal(k.systeme.ac.stufe,2);assert.deepEqual(k.systeme.ac.bord,ac.bord)
 assert(!k.systeme.predator.flug);assert.equal(k.systeme.predator.schuss,h.zeit+1.3)
 const original=speicher.get(schlüssel)
 assert(!auspacken(''));assert(!auspacken('{'));assert(!auspacken('x'.repeat(1000001)))
 for(const ändern of [a=>a.version++,a=>a.hof.geld++,a=>a.hof.konto.ausgaben++,a=>a.hof.konto.summen.welle++,
   a=>a.hof.modus.tempo=2,a=>a.hof.hp=1301,a=>a.hof.versorgung.helm=26,a=>a.hof.systeme.ac.vorrat=9,
   a=>a.hof.systeme.ac.bord.schwer.mag=1,a=>a.w.slots[0].mag=-1,a=>a.w.grenades=5,a=>a.w.slots[1]=a.w.slots[0]]){
  const a=JSON.parse(original);ändern(a);assert.equal(auspacken(JSON.stringify(a)),null,String(ändern))
 }
 h.geld=-1;assert(!sichern(s));assert.equal(speicher.get(schlüssel),original)
}
assert.equal(speicher.get('nassfutter.fehldruck.v2'),'Kampagne')
assert([...speicher.keys()].slice(1).every(k=>k.startsWith('nassfutter.fehldruck.werkhof.')))
delete globalThis.localStorage
const s=neu();abschliessen(s);assert.equal(sichern(s),'nur Sitzung');assert.equal(fortsetzen().hof.welle,2)
console.log('OK · 142 Waffen, getrennte Spielstände, 3 Stufen, 5 Aufträge, Eskorte, Flugsysteme, Schutz, beschädigte Daten und Sitzung')
