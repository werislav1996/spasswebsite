// Quellen unmittelbar vor audio.js / locationBed und loop. Keine Tonausgabe,
// keine Aussage über den von Wänden, Filtern und Ausgabegerät geprägten Pegel.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {swissRoom,swissSound} from '../swiss-kulisse-ton.js'
import {karte} from '../swiss-karte.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {fahrzeugMasse,achse} from '../swiss-fuhrpark.js'
import {face,len,ground} from '../space.js'
const m=karte('swiss09'),N=m.nodes
assert.equal(m.n,9);assert.equal(m.name,'Weisser Tod')
function start(){
 const s=newGame(false,m.id)
 for(const e of s.enemies)e.drillAbsent=true
 return s
}
const seil='swiss/TalperronliftCable',motor='swiss/BergperronliftDrive',bar='swiss/HotelbarvaultVent'
const kennung=new Map([[seil,'liftCable'],[motor,'liftDrive'],[bar,'vaultVent'],
 ['fahrKette','belt'],['swissWind','roofWind'],['offeneKabine','roofWind'],['fahrRotor','rotor']])
function messen(s,geschichte=new Map()){
 const ton=new Map(),schlag=[]
 function kanal(id,key,pegel,rate,range,pos){
  assert(!ton.has(id),'Doppelte Schleife '+id)
  ton.set(id,{key,pegel,rate,range,pos})
 }
 swissSound(s,geschichte,key=>schlag.push(key),
  (key,pos,pegel,range,rate,zeit,id)=>kanal(id,key,pegel,rate,range,pos),
  (key,pegel,pan,zeit,filter,rate,id)=>kanal(id,key,pegel,rate),true)
 for(const [id,key] of kennung)assert.equal(ton.get(id)?.key,key,id)
 return {raum:swissRoom(s),ton,schlag,laut:id=>ton.get(id).pegel}
}
const s=start()
const hier=(p,t=0)=>({...s,p,t})
const wind=messen(s).laut('swissWind')
for(const [name,raum,mat] of [
 ['Dorfplatz','street','wet'],['Gasthaus','office','wood'],['Talperron','street'],
 ['Bergperron','street'],['Betriebsraum','office'],['Trockenraum','office'],
 ['Hotelbar','office','tile'],['Terrasse','street'],['Helideck','street']]){
 const p=N[name],q=messen(hier(p))
 assert.equal(q.raum,raum)
 if(mat)assert.equal(ground(p,s),mat)
 assert(Math.abs(q.laut('swissWind')/wind-(raum==='street'?1:.18))<1e-6)
 if(name==='Betriebsraum')assert(q.laut(motor)>0)
 if(name==='Trockenraum')assert(q.schlag.includes('drip'))
 console.log(name,raum,ground(p,s),'Wind',+q.laut('swissWind').toFixed(4),
  'Rollen, Antrieb, Lüftung',...[seil,motor,bar].map(q.laut))
}
// Die zweimal 1 cm versetzten Hörpositionen prüfen die Schaltschwelle
// des Quellencodes. Der Mixer dämpft bereits davor kontinuierlich.
for(const [id,ort,radius] of [[seil,N.Talperron,26],[motor,N.Bergperron,37],[bar,N.Hotelbar,9]]){
 const q=messen(hier(ort)).ton.get(id)
 assert.equal(q.pos,ort)
 assert.equal(q.range,radius)
 for(const d of [-.01,.01]){
  const a=messen(hier({...ort,x:ort.x+2.5*radius+d})).ton.get(id)
  assert.equal(a.pegel>0,d<0)
  assert.equal(a.pos,d<0?ort:null)
 }
 console.log(q.key,id,'Pegel',q.pegel,'Rate',q.rate,'Bezugsdistanz',radius,'Abschaltung',2.5*radius)
}
const tick=(s,use=false)=>step(s,{use},1/60,()=>{})
Object.assign(s.p,{x:-.25,z:2.69,yaw:Math.PI/2,pitch:0})
for(let i=0;i<30;i++)tick(s)
const geschichte=new Map()
for(const berg of [true,false]){
 assert.equal(fahrtZiel(s,m)?.aktion,'ein')
 tick(s,true)
 const folge=[]
 let n=0
 for(;n<3400&&s.sw.seat;n++){
  const q=messen(s,geschichte)
  assert.equal(q.raum,'cabin')
  assert.equal(q.laut('fahrKette'),.13)
  assert.equal(q.laut(bar),0)
  assert.equal(q.laut('offeneKabine'),0)
  assert(!(q.laut(seil)&&q.laut(motor)))
  const aktiv=q.laut(seil)?seil:q.laut(motor)?motor:'frei'
  if(folge.at(-1)!==aktiv)folge.push(aktiv)
  tick(s,fahrtZiel(s,m)?.aktion==='aus')
 }
 assert.deepEqual(folge,berg?[seil,'frei',motor]:[motor,'frei',seil])
 assert(!s.sw.seat)
 assert.equal(messen(s,geschichte).laut('fahrKette'),0)
 console.log(berg?'Bergfahrt':'Rückfahrt',n,'Proben',folge)
}
// Der zweite Versuch beginnt vor der echten Einstiegstür des Kamerahelis.
const luft=start(),heli=luft.sw.ride.flotte.find(v=>v.kind==='heli')
const a=achse(heli,-fahrzeugMasse('heli').w/2-.94,.25)
Object.assign(luft.p,a,{yaw:face(a,heli),pitch:-.154})
assert.equal(fahrtZiel(luft,m)?.aktion,'ein')
const vor=messen(luft)
assert.equal(vor.raum,'street')
assert.equal(vor.laut('offeneKabine'),0)
tick(luft,true)
let rotor=0,zug=0
for(let n=0;n<900;n++){
 tick(luft)
 const q=messen(luft)
 assert.equal(q.raum,'cabin')
 for(const id of [bar,motor,seil,'fahrKette'])assert.equal(q.laut(id),0)
 rotor=Math.max(rotor,q.laut('fahrRotor'))
 zug=Math.max(zug,q.laut('offeneKabine'))
}
assert(rotor>.3&&zug>.1&&len(heli,a)>100)
console.log('Heli 15 s · Rotor vor Einstieg',vor.laut('fahrRotor'),'Flugspitzen',rotor,zug)
