// Schüsse vom Abzug über die Flugbahn bis zum gespeicherten Einschlag.
import assert from 'node:assert/strict'
import {kennung,folge} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {anzeige136,vorschau136} from '../anzeige136.js'
import {abprall136,erfassen136,kamera136,seitenwind136} from '../spezial136.js'
import {newGame,step} from '../mission.js'
import {shot,fly} from '../combat.js'
import {makeGun,current,muzzle,applyDefault,updateWeapons} from '../weapons.js'
import {fitsSlot,config} from '../ausruestung.js'
import {validProjectiles} from '../flugbahn.js'
import {loadTypes} from '../munition.js'
import {restore} from '../save.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {neu136} from '../arsenal136.js'
import {stand} from '../space.js'
function spiel(id){
 const s=newGame(false,'tower'),w=s.w
 s.t=s.uiTime=5
 s.startSide=fitsSlot(id,0)?id:'pistol'
 s.startGuns=[s.startSide===id?'mp':id,'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=s.startSide===id?0:1
 const g=current(w),alle=[],emit=a=>alle.push(a)
 function tick(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=1/120;s.uiTime=s.t
   updateWeapons(s,j?{fire:i.fire,aim:i.aim}:i,1/120,e=>e.type==='shot'?shot(s,e,emit):emit(e))
   fly(s,1/120,emit)
  }
 }
 function pruefen(){
  const art=id+' '+g.selected+' '+s.t+' '+w.reload?.at
  assert(pruefeWaffe(g,s,w.slot),'Waffe '+art)
  assert(pruefeMontage(s),'Montage '+art)
  assert(validProjectiles(s),'Flug '+art)
  const kopie=restore(JSON.stringify(s),s.op)
  assert(kopie,'Kontrollpunkt '+art)
  assert.deepEqual(current(kopie.w),g)
 }
 return {s,w,g,alle,tick,pruefen}
}

const abzug={fire:true,pressed:true}
let n=0
for(const id of neu136){
 if(id==='gaemse')continue
 for(const load of loadTypes(id)){
  const {s,w,g,alle,tick,pruefen}=spiel(id)
  w.mods={[id]:{config:config(g),variant:'',load}}
  applyDefault(w,g)
  s.p.pitch=.14
  pruefen()
  tick(abzug)
  const anzahl=1
  const schuss=alle.filter(e=>e.type==='shot')
  assert.equal(schuss.length,anzahl,id+' '+load)
  assert(schuss.every(e=>e.load===load))
  pruefen()
  tick({},5);pruefen()
  tick({},169);pruefen()
  tick({reload:true},61);pruefen()
  tick({},470);pruefen()
  n++
 }
}
// Die echte Eingabeschleife trennt Fernsicht, Bewegung und Waffenzustand.
function einsatz(id){
 const a=spiel(id),{s,w,g,alle}=a,e=s.enemies[0]
 Object.assign(s.p,{pitch:-.066,yaw:0})
 Object.assign(e,{x:29,z:37,yaw:Math.PI})
 function taste(i={},n=1){
  for(let j=0;j<n;j++)step(s,i,1/120,q=>alle.push(q))
 }
 function bild(){
  const zeilen=[],check=(...v)=>v.forEach(n=>assert(Number.isFinite(n)))
  const c=new Proxy({},{get:()=>check})
  const project=p=>{check(p.x,p.y,p.z);return {visible:true,x:p.x+120,y:136-p.y}}
  anzeige136(s,g,c,620,340,project,str=>zeilen.push(str),muzzle,true,0,0)
  return zeilen.join(' ')
 }
 return {...a,taste,bild,e}
}
for(const id of neu136){
 const {w,bild}=einsatz(id)
 w.aim=1
 bild()
}
for(const direkt of [false,true]){
 const {s,w,alle,taste,pruefen,e,bild}=einsatz('javelin')
 e.z=35.8
 if(direkt){taste({alt:true});taste({},22)}
 w.aim=1
 for(let j=0;j<85;j++)erfassen136(s,1/120,a=>alle.push(a))
 assert.match(bild(),/ERFASST/);pruefen()
 taste(abzug)
 const q=s.projectiles.find(q=>q.item==='javelin')
 assert.equal(q.ziel136.id,e.id);assert.equal(q.hoehe136===0,direkt)
 e.x+=.14
 const vorSchritt=e.x
 taste({alt:true});assert.equal(q.ende136.x,vorSchritt)
 assert.equal(kamera136(s).art,'lenk');assert.match(bild(),/FLUGKAMERA/);pruefen()
 taste({},36)
 assert.equal(kamera136(s),null);assert.equal(s.kamera136,undefined);assert(alle.some(a=>a.type==='boom'));assert(!e.hp)
 pruefen()
}
{
 const {s,w,e,tick,pruefen,bild}=einsatz('intervention')
 tick({alt:true},22);assert.equal(w.null136,8)
 w.aim=1;assert.match(bild(),/Null 8 m/)
 tick(abzug);assert.equal(s.projectiles[0].korrektur136,8);pruefen()
 tick({},21);assert(w.einschlag136.bis>s.t);assert(!e.hp);pruefen()
 e.impact.last.stress=1000
 assert.equal(restore(JSON.stringify(s),s.op),null)
 assert(seitenwind136({sw:{n:9}})*seitenwind136({sw:{n:13}})<0)
 assert.equal(seitenwind136(s),0)
}
for(const direkt of [false,true]){
 const {s,w,g,taste,pruefen,bild,alle}=einsatz('billard')
 if(direkt){taste({alt:true});taste({},22)}
 s.p.pitch=.62;w.aim=1
 const pfad=vorschau136(s,g,muzzle(s))
 assert.equal(pfad.some(a=>a.prall),!direkt)
 assert.match(bild(),direkt?/DIREKT/:/ABPRALL/)
 taste(abzug);taste({},19);pruefen()
 if(!direkt)assert.equal(s.projectiles[0].prall136,false)
 taste({},50);pruefen()
 assert.equal(alle.filter(a=>a.action==='prall').length,direkt?0:1)
 assert(!abprall136({prall136:true},{body:{mat:'glass'}}))
}
for(const spion of [false,true]){
 const {s,w,g,e,taste,pruefen,bild,alle}=einsatz('hornisse')
 if(spion){taste({alt:true});taste({},22)}
 const z=s.p.z
 taste(abzug);assert.equal(kamera136(s).art,'fpv')
 taste({z:1},33)
 assert.equal(s.p.z,z);assert(s.drohne136.z<z-2)
 assert.match(bild(),spion?/AUFKLÄRUNG/:/ANGRIFF/);pruefen()
 taste(abzug)
 if(spion){
  assert(e.markUntil>s.t);pruefen()
  taste({reload:true});taste({},60)
 }
 assert(!s.drohne136);assert.equal(alle.some(a=>a.type==='boom'),!spion)
 pruefen()
}
{
 const {s,taste,alle,pruefen}=einsatz('hornisse')
 taste(abzug);s.drohne136.zeit=s.drohne136.limit-.001
 taste();assert(!s.drohne136);assert(!alle.some(a=>a.type==='boom'));pruefen()
}
const funde=[]
for(const kapitel of folge){
 const op=kennung(kapitel),alt=newGame(false,op),m=karte(op)
 alt.difficulty='normal'
 const neu=m.auslagen.filter(f=>f.ausgabe===8)
 for(const f of neu){
  assert(stand(alt,f.x+Math.sin(f.winkel)*1.36,f.boden,f.z+Math.cos(f.winkel)*1.36,.34),f.waffe+' · '+f.raum)
 }
 for(const f of m.auslagen.filter(f=>f.ausgabe>7))delete alt.items[f.id]
 alt.sw.auslagen=7
 const jetzt=lesen(JSON.stringify(alt))
 assert.equal(jetzt?.sw.auslagen,10,op)
 for(const [k,g] of Object.entries(alt.items))assert.deepEqual(jetzt.items[k],g)
 for(const f of neu){
  assert.equal(jetzt.items[f.id].id,f.waffe)
  funde.push(f.waffe)
  const altfach=m.auslagen.find(a=>a.ausgabe<8&&jetzt.items[a.id].id!==f.waffe).id
  ;[jetzt.items[f.id],jetzt.items[altfach]]=[jetzt.items[altfach],jetzt.items[f.id]]
 }
 assert.deepEqual(lesen(JSON.stringify(jetzt))?.items,jetzt.items)
}
assert.deepEqual(funde.sort(),neu136.slice().sort())
console.log('Einsatz 8 ·',n,'Munitionsprofile und',funde.length,'Fundorte geprüft')
