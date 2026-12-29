// node tests/schoellenen-berg.mjs [fahrt|wechsel]
// Durchgehend mit step() ab dem Portal. Der Beobachter prüft den wirklichen
// Wagen. Nach einem Nothalt ist seine Parkposition in der Kehre begehbar.
import assert from 'node:assert/strict'
import {newGame,focus} from '../mission.js'
import {GUNS} from '../weapons.js'
import {karte,untergrund} from '../swiss-karte.js'
import {wegAchse} from '../swiss-roehren.js'
import {achse,ausstieg,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {stand,dist,face,angle,eyes} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss07'),N=m.nodes
const start=schwierigkeit=>{
 const s=newGame(false,m.id)
 s.difficulty=schwierigkeit
 return s
}
const rund=x=>+x.toFixed(2)
function querschnitte(){
 const s=start('normal')
 let anzahl=0
 for(const e of m.ways){
  if(e.a.x<N['Steinbrücke'].x||e.a.x>=N.Wendeplatz.x||e.kind==='indoor')continue
  const q=wegAchse(e)
  if(!q||q.L<5)continue
  const {a,b,x,y,z,w,L}=q
  for(const seite of [-1,0,1])for(let u=0;u<L;u+=.5){
   const v=seite*(w/2-.66),X=a.x+(x*u+z*v)/L,Y=a.y+y*u/L,Z=a.z+(z*u-x*v)/L
   assert(Math.abs(untergrund(m,X,Z,Y)-Y)<=.2351&&stand(s,X,Y,Z,.325,1.76),
    [a.name,b.name,seite,rund(u)].join(' / '))
   anzahl++
  }
 }
 console.log(anzahl,'Standproben in der Mitte und 66 cm vom jeweiligen Rand')
}
function fahrt(not){
 const s=start('easy'),v=s.sw.konvoi.find(q=>q.id==='swiss07/R2')
 assert.deepEqual(m.konvoi.R2.map(q=>[q.name,q.y]),[['Parktasche',48],['Talfahrt',48],['Bremsstreifen',42],['Kehre',42]])
 const {w,h,d}=fahrzeugMasse(v.kind),sitze=v.sitze.slice()
 assert.equal(sitze.length,3)
 const leitweg=m.guides[1].map(p=>p.name),aus=new Set()
 if(!not)leitweg.splice(leitweg.indexOf('Kehre')+1,0,'Bremsstreifen','Talfahrt','Parktasche','Talfahrt','Bremsstreifen','Kehre')
 let strecke=0,maximal=0,besuch=false,schritte=0,ausfall=0
 const lauf=spielen(s,1,()=>{},{
  leitweg,
  zwischenhalt({z,lauf,tick,nach}){
   if(not&&z===N.Kehre)assert(dist(s.p,z)<1&&Math.abs(s.p.y-z.y)<.25,'Freie Mitte der Kehre')
   if(!not||z!==N.Brückenansatz)return
   // Der Brückenalarm startet R2 schon vor der Felsbank. Für die längere
   // Schusslinie das FG 42 am Brückenansatz regulär gegen das SG 550 tauschen.
   const fach=m.auslagen.find(f=>f.raum===z.name&&f.waffe==='fg42')
   const ziel={...fach,y:fach.y+.106},gewehr=s.items[fach.id]
   lauf({x:fach.x,z:fach.z-1.36,y:fach.boden},.1)
   tick({slot:2})
   for(let j=0;j<130;j++)tick(nach(ziel))
   assert.equal(focus(s)?.key,fach.id)
   tick({...nach(ziel),use:true})
   assert.equal(s.w.slots[2],gewehr)
   lauf(z,.18)
  },
  zuFuss(s,i){
   const p=s.p
   if(!v.start&&p.x<133&&(p.x>55||not&&s.w.slots[s.w.slot].id==='fg42'))i.pressed=i.fire=false
   if(!not||v.zustand!=='unterwegs'||!v.hp)return
   // Im Fokus heranlaufen, vor Erreichen der Schussweite anlegen und
   // zwischen den Einzelschüssen den Rückstoss abklingen lassen.
   assert.equal(s.w.slots[s.w.slot].id,'fg42')
   const d=dist(p,v),reichweite=GUNS.fg42.range
   if(d>reichweite+5){
    i.slow=v.x<211
    Object.assign(i,{aim:false,fire:false,pressed:false,sprint:true,dx:angle(Math.PI/2-p.yaw),dy:-p.pitch,x:0,z:1})
   }else{
    const schuss=d<=reichweite&&s.t-s.w.last>=.26
    Object.assign(i,{dx:angle(face(p,v)-p.yaw),dy:Math.atan2(v.y+.86-eyes(p).y,d)-p.pitch,
     x:0,z:0,aim:true,fire:schuss,pressed:schuss})
   }
  },
  nachTakt(s){
   if(dist(s.p,N.Parktasche)<1)besuch=true
   if(!v.start||v.zustand==='abgesetzt')return
   if(!v.hp&&!ausfall)ausfall=v.x
   assert(v.strecke>=strecke&&v.strecke-strecke<=v.tempo/120+.001)
   assert(Math.abs(v.z-61)<.001&&Math.abs(v.y-untergrund(m,v.x,v.z,v.y))<.001)
   assert(Math.abs(v.x-v.ursprung.x)<=v.strecke+.001)
   strecke=v.strecke
   for(const side of [-w/2,w/2])for(const rad of [-d/2,0,d/2]){
    const q=achse(v,side,rad),f=untergrund(m,q.x,q.z,v.y+.16)
    maximal=Math.max(maximal,Math.abs(f-v.y))
    assert(maximal<.33&&stand(s,q.x,f,q.z,.04,h,b=>b.fahrzeug===v.id),'Karosserie auf dem Strassenprofil')
   }
   if(v.door>0){
    assert.equal(v.speed,0)
    for(const [j,id] of sitze.entries()){
     const p=ausstieg(v,j),e=s.enemies[id]
     assert(stand(s,p.x,p.y,p.z,.31,1.73,b=>b.fahrzeug===v.id),'Türfreiraum '+id)
     if(e.ausstieg!=null&&!aus.has(id)){
      assert(dist(e,p)<.2)
      aus.add(id)
     }
    }
   }
   schritte++
  }
 })
 const log=s.sw.protokoll.filter(q=>q.id===v.id),ereignis=name=>log.filter(q=>q.aktion===name)
 assert(s.sw.done&&schritte>480)
 assert.deepEqual(v.sitze,sitze)
 assert.deepEqual([...aus],sitze)
 assert.deepEqual(ereignis('Zu Fuss').map(q=>q.figur),sitze)
 assert.deepEqual(ereignis('Ausstieg').map(q=>q.figur),sitze)
 for(const name of ['Abfahrt','Tür offen',not?'Nothalt':'Halt'])assert.equal(ereignis(name).length,1,name)
 assert.equal(ereignis(not?'Halt':'Nothalt').length,0)
 assert.equal(ereignis('Ausfall · waffe').length,Number(not))
 if(not)assert(ausfall>v.x&&v.x>N.Kehre.x+.5)
 else assert(besuch&&dist(v,N.Kehre)<.01&&strecke>67)
 console.log(not?'R2 · Nothalt':'R2 · mit Rückweg über Parktasche',{schritte,höhendifferenz:rund(maximal),
  meter:rund(strecke),ausfall:rund(ausfall),halt:rund(v.x),ausgestiegen:[...aus],zeit:lauf.sekunden,weg:lauf.meter})
}
function wechsel(modus){
 const s=start('normal'),leitweg=m.guides[modus].map(q=>q.name)
 if(modus)leitweg.splice(leitweg.indexOf('Obere Galerie')+1,0,'Messkanzel','Steig','Grat')
 else leitweg.splice(leitweg.indexOf('Kanzel')+1,0,'Felsweg','Messkanzel')
 const offen=new Set(leitweg.slice(leitweg.indexOf('Steinbrücke'),-1))
 const lauf=spielen(s,modus,()=>{},{leitweg,
  zwischenhalt({z,lauf}){
   if(z!==N.Kehre)return
   // Bei regulärem Halt steht R2 auf dem Mittelpunkt. Vom Brückenkopf
   // aus bis zum tatsächlichen Ausstieg auf der Beifahrerseite gehen.
   const v=s.sw.konvoi.find(q=>q.id==='swiss07/R2')
   assert.equal(v.zustand,'abgesetzt')
   assert(dist(v,z)<.01&&Math.abs(v.y-z.y)<.01)
   assert(!stand(s,z.x,z.y,z.z))
   const tuer=ausstieg(v,1)
   lauf(tuer,.15)
   assert(dist(s.p,tuer)<.2&&Math.abs(s.p.y-z.y)<.25)
   offen.delete(z.name)
  },
  nachTakt(s){
   for(const name of offen)if(dist(s.p,N[name])<1&&Math.abs(s.p.y-N[name].y)<.25)offen.delete(name)
  }
 })
 assert(s.sw.done)
 assert.deepEqual([...offen],[])
 console.log(modus?'Kehre → Obere Galerie → Messkanzel → Steig':'Kanzel → Felsweg → Messkanzel → Obere Galerie',{zeit:lauf.sekunden,weg:lauf.meter})
}

const teil=process.argv[2]
assert(!teil||['fahrt','wechsel'].includes(teil))
querschnitte()
if(!teil||teil==='fahrt'){fahrt(false);fahrt(true)}
if(!teil||teil==='wechsel'){wechsel(0);wechsel(1)}
