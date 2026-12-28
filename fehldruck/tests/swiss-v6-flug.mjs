import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {validSwissDienst,dienstSchritt,uebergabe} from '../swiss-dienst.js'
import {achse,fahrzeugSchaden,eigeneFahrt} from '../swiss-fuhrpark.js'
import {einsteigen,fahren,fahrtBlick,fahrtZiel,pruefeFahrt,fluganteil} from '../swiss-fahrt.js'
import {abfahrt,einschlagWagen} from '../swiss-konvoi.js'
import {flugauftrag,flugbericht,platzSchritt,platzTreffer,bodencrew} from '../swiss-flugplatz.js'
import {flugschutzEnde,flugwarnung,werfer} from '../swiss-flugabwehr.js'
import {bedroht,angreifer} from '../swiss-bodentrupp.js'
import {trefferbild} from '../swiss-trefferbild.js'
import {waermePerson,restwaerme} from '../swiss-waerme.js'
import {angle,face,stand,clear,eyes} from '../space.js'
import {mkdirSync,writeFileSync} from 'node:fs'
import './swiss-three.mjs'
const ordner=process.argv[2]
if(ordner)mkdirSync(ordner,{recursive:true})
const rund=x=>+x.toFixed(2)
const wagen=(s,id)=>s.sw.konvoi.find(q=>q.id==='swiss10/'+id)
const daten=s=>JSON.stringify(s)
const speichern=(s,name)=>{
 const raw=daten(s)
 const neu=lesen(raw)
 assert(neu,name+' Laden bei '+s.t+' Dienst '+validSwissDienst(s,karte(s.op))+' Fahrt '+pruefeFahrt(s,karte(s.op)))
 if(ordner&&name)writeFileSync(ordner+'/'+name+'-start.json',raw)
 return neu
}
// Isolierte Einstiege ohne Versetzen eines Gegners oder einer Missionstür.
// Getrennte Vollstreckenläufe in swiss-orbit-lauf.mjs und swiss-heliflug.mjs.
function einstieg(n){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),v=s.sw.ride.flotte[0]
 s.difficulty='normal'
 const p=achse(v,n===10?0:-2.31,n===10?1.45:.25)
 Object.assign(s.p,p,{yaw:face(p,v),pitch:-.1})
 const m=karte(s.op)
 assert(einsteigen(s,m),JSON.stringify(fahrtZiel(s,m)))
 for(let j=0;v.state!=='fahrt'&&j<200;j++)takt(s)
 assert.equal(v.state,'fahrt')
 return s
}
const still=()=>{}
function takt(s,i={},dienst=false,emit=still,dt=1/30){
 s.t+=dt
 const m=karte(s.op)
 fahren(s,m,i,dt,dt,emit)
 if(dienst)dienstSchritt(s,m,dt,emit)
 else if(s.sw.flugplatz)platzSchritt(s,dt,emit,still)
}
function flugabwehr(n){
 const s=einstieg(n),v=eigeneFahrt(s),starts=[],erfassung=[]
 const zaehlen=e=>{if(e.name==='raketenstart')starts.push(rund(s.t))}
 let geladen,vorher
 while(v.state==='fahrt'&&s.t<262){
  const warn=flugwarnung(s)
  if(warn?.lock&&!vorher){
   const id=warn.ziele[0].id
   erfassung.push([id,rund(s.t)])
   const test=speichern(s,erfassung.length===1?'lock-'+n:null)
   if(n===9){
    const m=karte(s.op),u=fluganteil(m,test.sw)
    assert(u>0&&u<1)
    assert.equal(u,fluganteil(m,s.sw),'Dämmerung beim Laden im Flug')
   }
   test.enemies[id].hp=0
   takt(test)
   assert.equal(flugwarnung(test).lock,0)
   assert.equal(flugwarnung(test).anflug,0)
  }
  vorher=warn?.lock
  if(warn?.anflug&&!geladen){
   geladen=speichern(s,'anflug-'+n)
   const snapshot=daten(geladen)
   // V6 + B · Bei aktiver Warnung bleiben eigener Rumpf und beide Ziele getrennt.
   if(n===10)for(const name of ['panzer1','panzer2','schuetze1']){
    const fall=lesen(snapshot),ac=eigeneFahrt(fall),r=fall.sw.ride
    const ziel=wagen(fall,name),gedeckt=name==='schuetze1'||name==='panzer2'
    assert.equal(ziel.hp,ziel.maxHP)
    const hp=ac.hp,vorrat=ac.flugschutz.vorrat,quelle={x:ziel.x,y:30,z:ziel.z}
    r.flug.push({...quelle,nr:++r.schuss,quelle,richtung:{x:0,y:-1,z:0},art:'ac',waffe:'schwer',flug:0})
    for(let j=0;j<120&&r.flug.length;j++)takt(fall,{},false,still,1/120)
    assert.equal(r.flug.length,0)
    // W1 und P2 schützen die dort noch abgestellten Fahrzeuge.
    assert.equal(ziel.hp,gedeckt?ziel.maxHP:0)
    assert.equal(trefferbild(fall)?.art,gedeckt?undefined:'zerstoert')
    assert.equal(flugwarnung(fall).anflug,1)
    takt(fall,{flare:true})
    assert.equal(flugwarnung(fall).anflug,0)
    assert.equal(ac.flugschutz.vorrat,vorrat-1)
    assert.equal(ac.hp,hp)
    speichern(fall)
   }
   const kontroll=lesen(snapshot),w=eigeneFahrt(kontroll)
   const id=warn.ziele.find(p=>p.art==='rakete').id
   kontroll.enemies[id].hp=0
   kontroll.p.yaw=angle(kontroll.p.yaw+2)
   const hp=w.hp,sekunden=w.flugschutz.zeit,anzahl=w.flugschutz.vorrat
   kontroll.mode='paused'
   for(let j=0;j<60;j++)step(kontroll,{flare:true},1/120)
   assert.equal(w.flugschutz.zeit,sekunden)
   kontroll.mode='play'
   for(let j=0;j<100;j++)takt(kontroll,{x:1})
   assert.equal(w.hp,hp-(n===10?96:70))
   assert.equal(flugwarnung(kontroll).anflug,0)
   takt(kontroll,{flare:true})
   assert.equal(w.hp,hp-(n===10?96:70))
   assert.equal(w.flugschutz.vorrat,anzahl-1)
   for(let j=0;j<60;j++)takt(kontroll)
   assert.equal(w.hp,hp-(n===10?96:70))
   const mehrfach=lesen(snapshot),a=eigeneFahrt(mehrfach).flugschutz
   const weitere=werfer(mehrfach).find(e=>e.id!==id)
   a.abgefeuert.push(weitere.id)
   a.flug.push({id:weitere.id,x:weitere.x,y:weitere.y+1.37,z:weitere.z,rest:1.6})
   assert.equal(flugwarnung(speichern(mehrfach)).anflug,2)
   const warten=lesen(snapshot),rest=eigeneFahrt(warten).flugschutz.flug[0].rest
   for(let j=0;j<30;j++)takt(warten,{inputLocked:true,flare:true})
   assert.equal(eigeneFahrt(warten).flugschutz.flug[0].rest,rest)
   assert.equal(eigeneFahrt(warten).flugschutz.vorrat,anzahl)
   takt(warten,{flare:true})
   for(let j=0;j<45;j++)takt(warten,{inputLocked:true})
   assert.equal(eigeneFahrt(speichern(warten)).flugschutz.taeuschung,undefined)
   a.flug[0].rest=.001
   takt(mehrfach);assert.equal(flugwarnung(mehrfach).anflug,1)
   const zwischen=eigeneFahrt(mehrfach).hp
   takt(mehrfach,{flare:true});assert.equal(flugwarnung(mehrfach).anflug,0)
   assert.equal(eigeneFahrt(mehrfach).hp,zwischen)
   a.flug.push({...eigeneFahrt(geladen).flugschutz.flug[0],rest:.01})
   flugschutzEnde(eigeneFahrt(mehrfach));assert.equal(flugwarnung(mehrfach).anflug,0)
   const falsch=JSON.parse(snapshot)
   eigeneFahrt(falsch).flugschutz.flug[0].rest=150
   assert.equal(lesen(daten(falsch)),null)
   assert.equal(flugwarnung(lesen(snapshot)).anflug,1)
  }
  takt(s,{flare:!!warn?.anflug},false,zaehlen)
 }
 assert.equal(v.state,'halt')
 assert.equal(v.hp,v.maxHP)
 assert.equal(flugwarnung(s),null)
 assert.deepEqual(starts.length,v.flugschutz.abgefeuert.length)
 assert.equal(starts.length,n===6?6:n===9?3:8)
 if(n===6)assert.deepEqual(erfassung.map(([id])=>id),[58,60,62,63,64,65])
 assert(new Set(v.flugschutz.abgefeuert).size===starts.length)
 assert(s.sw.passed[v.id])
 console.log('Luftabwehr',n,JSON.stringify({erfassung,starts,hp:v.hp}))
 if(n===10){
  const t=einstieg(10),pos=t.p,effekte=[]
  fahrzeugSchaden(t,eigeneFahrt(t),450,e=>effekte.push(e))
  assert.equal(t.mode,'dead')
  assert.equal(effekte.filter(q=>q.type==='dead').length,1)
  assert(Math.hypot(effekte.find(q=>q.type==='boom').pos.x-pos.x,effekte.find(q=>q.type==='boom').pos.y-pos.y)>100)
 }
}
function schutz(art,ausfaelle=[],anlegen=true){
 const s=einstieg(10),f=s.sw.flugplatz,v=eigeneFahrt(s),m=karte(s.op)
 // Auf den ersten sichtbaren Takt des jeweiligen Fahrzeugs warten.
 const abzuschalten=new Set()
 const versenken=id=>abzuschalten.add(id)
 if(art==='umweg')versenken('R2')
 if(art==='schnell')for(const id of ['panzer1','panzer2','begleitheli','transportheli','westheli'])versenken(id)
 if(art==='teilweise')for(const id of ['begleitheli','transportheli'])versenken(id)
 if(art==='nothalt')for(const id of angreifer)versenken(id)
 let wagenKaputt=false,erste=true,wechsel=0,schritt=0,helis=[0,0,0],schluss=0
 for(let j=0;j<120*250&&v.state==='fahrt';j++){
  const i={flare:!!flugwarnung(s)?.anflug}
  if(f.trupp.abfahrt!==null&&!wechsel){
   wechsel=f.trupp.abfahrt
   if(anlegen)speichern(s,'trupp-'+art)
  }
  if(art==='nothalt'&&wechsel&&!wagenKaputt&&f.sekunden>wechsel+5){
   platzTreffer(s,500,still);wagenKaputt=true
  }
  if(f.ansage&&erste){
   erste=false
   for(const id of ausfaelle)versenken(id)
  }
  for(const id of abzuschalten){
   const q=wagen(s,id)
   if(!q||q.zustand==='bereit')continue
   assert(einschlagWagen(s,q.id,600,still),id);abzuschalten.delete(id)
  }
  for(const [i,k] of angreifer.entries()){
   const q=wagen(s,k)
   if(q.y>14&&!helis[i])helis[i]=rund(f.sekunden)
  }
  if(flugauftrag(s).fertig){
   schluss=f.sekunden
   assert.equal(fahrtZiel(s,m)?.aktion,'aus');assert(einsteigen(s,m))
  }
  takt(s,i,true)
  if(wechsel&&!schritt&&f.fuss.every(x=>x>1)){
   schritt=f.sekunden
   if(anlegen)speichern(s,'fuss-'+art)
  }
  if(anlegen&&v.state==='fahrt'&&j%300===0)speichern(s)
 }
 if(v.state==='halt'){schluss=f.sekunden;assert(einsteigen(s,m))}
 for(let j=0;v.state==='aus'&&j<70;j++)takt(s,{},true)
 assert.equal(s.sw.seat,null)
 assert.equal(flugwarnung(s),null)
 const zustand=speichern(s,'ende-'+art)
 const geleit=uebergabe(s).map(q=>q.id.slice(8))
 assert.deepEqual(uebergabe(zustand),uebergabe(s))
 console.log(art,{wechsel:rund(wechsel),schritt:rund(schritt),helis,feuer:f.trupp.feuer,
  lage:f.ergebnis,rettung:f.trupp.sicher.map(x=>x&&rund(x)),weg:f.kurs,geleit,schluss:rund(schluss)})
 return {s,f,v,geleit,helis}
}
function fusswege(){
 const s=einstieg(10),f=s.sw.flugplatz
 f.wagen.z=75;f.trupp.abfahrt=110;f.ausladen=21
 for(const kurs of ['rollweg','schutz']){
  f.kurs=kurs;f.trupp={...f.trupp,abstieg:126}
  for(let i=0;i<3;i++)for(let j=0;j<1890;j++){
   f.fuss[i]=j/10
   const q=bodencrew(f,i)
   assert(stand(s,q.x,0,q.z,.21,1.75,b=>b.fahrzeug===f.wagen.id),kurs+' B'+(i+1)+' '+j/10+' m')
  }
 }
 console.log('Beide Fusswege frei · 11 340 Standproben')
}
function waerme(){
 const r=new THREE.Group(),q=new THREE.Group()
 const geo=new THREE.BoxGeometry()
 geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3))
 const a=new THREE.Mesh(geo,new THREE.MeshBasicMaterial()),b=a.clone(),original=a.material
 r.add(a);q.add(b)
 const tot={hp:0,dead:2.1},wach={hp:65,impact:{posture:'crawl'}},ko={hp:0,ko:true}
 assert.equal(restwaerme(wach,4),1)
 assert.equal(restwaerme(ko,4),.36)
 assert(restwaerme(tot,2.4)<.34&&restwaerme(tot,3.6)<.05)
 waermePerson(r,true,tot,3.6);waermePerson(q,true,wach,3.6)
 const kalt=a.material
 assert.notEqual(kalt,b.material)
 assert.equal(b.material.uniforms.warm.value,1)
 waermePerson(r,false);assert.equal(a.material,original)
 waermePerson(r,true,structuredClone(tot),23.6);assert.equal(a.material,kalt)
 assert.equal(b.material.uniforms.warm.value,1)
 console.log('IR lebend, KO und 0 / 0.3 / 1.5 s nach Tod',1,.36,...[2.1,2.4,3.6].map(t=>rund(restwaerme(tot,t))))
}
function wirkung(){
 const s=einstieg(10),t=wagen(s,'panzer1')
 const basis=daten(s)
 // Ein Geschoss trifft nach der realen Flugzeit auf dieselbe Kartenhülle.
 function schuss(s,waffe,x,z){
  const r=s.sw.ride,quelle={x,y:30,z}
  const e=[]
  r.flug.push({...quelle,nr:++r.schuss,quelle,richtung:{x:0,y:-1,z:0},art:'ac',waffe,flug:0})
  while(r.flug.length)takt(s,{},false,q=>e.push(q),1/120)
  return e
 }
 const art=s=>trefferbild(s)?.art
 schuss(s,'minigun',t.x,t.z)
 assert.equal(art(s),'abpraller')
 assert.equal(t.hp,490);assert(!t.waffenausfall)
 const turm=lesen(basis)
 schuss(turm,'spreng',t.x,t.z)
 assert.equal(art(turm),'geschuetz')
 assert(wagen(turm,'panzer1').waffenausfall)
 const audio=schuss(s,'schwer',t.x,t.z)
 assert.equal(t.hp,0);assert.equal(art(s),'zerstoert')
 assert.equal(audio.filter(e=>e.name==='bord_zerstoert').length,1)
 assert.equal(schuss(s,'schwer',t.x,t.z).filter(e=>e.name?.startsWith('bord_')).length,0)
 const motor=lesen(basis),h=wagen(motor,'panzer1')
 // Die schwere Ladung zerstört den Panzer sofort. Für den Antriebstest
 // trifft eine kleinere Sprenggranate auf ein vorgeschädigtes Fahrzeug.
 einschlagWagen(motor,h.id,300,still)
 schuss(motor,'spreng',h.x+Math.sin(h.yaw)*2.8,h.z-Math.cos(h.yaw)*2.8)
 assert.equal(h.hp,25);assert.equal(art(motor),'antrieb')
 assert(h.antriebAus&&!h.waffenausfall)
 abfahrt(motor,wagen(motor,'panzer2'),still)
 assert(einschlagWagen(motor,'swiss10/panzer2',500,still))
 assert(bedroht(motor),'Ein bewegungsunfähiger Panzer deckt den Weg weiter')
 const druck=lesen(basis),w=wagen(druck,'panzer1')
 schuss(druck,'schwer',w.x+11.8,w.z)
 assert(w.hp>25&&w.hp<490);assert.equal(art(druck),'treffer')
 const nah=lesen(basis),posten=nah.enemies[86],hp=posten.hp
 const splitter=schuss(nah,'minigun',posten.x+1.3,posten.z)
 assert(splitter.some(e=>e.type==='boom')&&posten.hp<hp,'Explosivgeschoss neben dem Posten')
 const daneben=lesen(basis)
 schuss(daneben,'minigun',-51,108);assert.equal(art(daneben),undefined)
 console.log('Direkt 820 von 490, Flächentreffer',rund(490-w.hp),'Abpraller, Motor, Turm, Wrack und Fehlschuss')
}
{
 const s=newGame(false,'swiss10'),f=s.sw.flugplatz
 s.difficulty='normal'
 for(let i=0;i<3;i++){
  const p=bodencrew(f,i)
  assert(stand(s,p.x,p.y,p.z,.31,1.75))
  assert(clear(s,eyes(karte(s.op).nodes.Rollweg),{...p,y:p.y+1.6},.04,true))
  assert.deepEqual(bodencrew(speichern(s).sw.flugplatz,i),p)
 }
 f.sekunden=9
 for(let i=0;i<3;i++)assert.equal(bodencrew(f,i).duck,.48)
}
fusswege()
waerme()
wirkung()
for(const n of [6,9,10])flugabwehr(n)
const uebernahmen={}
for(const [art,aus] of [['umweg',[]],['teilweise',['R3']],['nothalt',['escort']],['schnell',['escort','R3']]]){
 const {s,f,geleit,helis}=schutz(art,aus)
 assert.deepEqual(geleit,['escort','R3'].filter(id=>!aus.includes(id)))
 const liste=uebergabe(s),bericht=flugbericht(s,liste)
 for(let i=0;i<3;i++)assert.equal(bericht.includes('B'+(i+1)),f.trupp.sicher[i]!=null)
 assert.equal(bericht.includes('Personenwagen R3'),geleit.includes('R3'))
 assert.equal(bericht.includes('Transporter'),geleit.includes('escort'))
 uebernahmen[geleit.length===2?'beide':geleit[0]||'keine']=liste
 const folge=newGame(false,'swiss11',2,structuredClone(uebergabe(s)))
 folge.difficulty='normal'
 assert.deepEqual(speichern(folge,'thun-'+art).sw.carry,uebergabe(s))
 if(art==='umweg'){
  for(const id of ['westtrupp','nordtrupp']){
   const bus=wagen(s,id)
   assert.equal(bus.zustand,'abgesetzt')
   assert.equal(bus.sitze.length,3)
   assert(bus.sitze.every(i=>!s.enemies[i].board))
  }
  assert.equal(f.kurs,'schutz')
  assert.equal(f.ergebnis,'ausfall')
  assert(helis.every((t,j)=>t>f.trupp.abfahrt&&(!j||t>helis[j-1]+15)))
  assert(f.trupp.feuer.every(n=>n>0))
 }else if(art==='teilweise'){
  assert.equal(f.ergebnis,'teilweise')
  assert.equal(f.trupp.sicher.filter(Boolean).length,2)
 }else{
  assert.equal(f.ergebnis,'sicher')
  assert.equal(f.trupp.sicher.filter(Boolean).length,3)
  if(art==='nothalt')assert.equal(f.wagen.hp,0)
  if(art==='schnell')assert.equal(helis.filter(Boolean).length,0)
 }
}
if(ordner)writeFileSync(ordner+'/geleit.json',JSON.stringify(uebernahmen))
