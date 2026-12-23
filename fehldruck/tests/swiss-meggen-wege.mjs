// Gesamte Villa in einem Durchlauf, ohne Startversatz oder Eingriffe in die KI.
// Der Wegpunktspieler kennt den Plan. Die Kanten werden direkt abgelaufen,
// ohne den globalen Wegfinder auf einen bequemeren Parallelweg ausweichen zu lassen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,dist,len} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss04'),N=m.nodes
const pos=(x,y,z)=>({x,y,z})
const punkt=p=>p.name||'T'+(p.door??('offen'+p.i))
const bezug=(a,b)=>punkt(a)+' → '+punkt(b)
const kante=(a,b)=>m.links[a.i].some(([i])=>i===b.i)
const aussen=new Set([N.Garagentor,N['Garten unten'],N['Garten oben'],N.Terrassentür,N.Dachausgang])
const innen=new Set(m.rooms.filter(r=>r.code))

// Lokale Bögen um den Essplatz, den Schallschutz und beide Türlaibungen
// der langen Galerie. Keine dieser Korrekturen wechselt den Durchgang.
function bogen(a,b){
 const ecken=[]
 if(!a.name&&a.door==null&&a.x===8&&b===N.Esszimmer)ecken.push([8.1,8.07],[9.63,8.07])
 if(a.door===30&&b===N.Regie)ecken.push([6.4,7.85],[9.63,7.85])
 if(b===N.Galerie&&[16,18].includes(a.door))ecken.push([a.x,6])
 return ecken.map(([x,z])=>pos(x,a.y,z))
}

// Stellplätze an der Rückwand, Besuch beider Bettseiten, hinter Kulisse
// und Paravent sowie eine vollständige Runde um den Beckenrand.
const besichtigung=new Map([
 [N.Doppelgarage,[[5.96,13.25],[5.96,11.70],[11.53,11.70],[11.53,14.70],[6.0,14.70],[6.0,13.25]]],
 [N.Gästezimmer,[[.86,13.29],[.86,15.32],[.86,13.29],[7.48,13.29],[7.48,15.32],[7.48,13.29]]],
 [N.Regie,[[9.76,7.68],[6.45,7.68],[6.45,9.8],[8.21,9.8],[6.45,9.8],[6.45,7.68],[9.76,7.68]]],
 [N.Aufnahmeraum,[[19,10.4],[23.45,10.4],[23.45,6.36],[23.45,10.4],[19,10.4]]],
 [N.Poolrand,[[3.5,21.4],[22.8,21.4],[22.8,39]]]
])
// Auch die Rasen- und Kiesfelder neben dem eigentlichen Wegnetz betreten.
const felder=new Map([
 [N.Garagenrampe,[[-10,-30],[-10,-14],[-10,-30]]],
 [N.Seitentor,[[34,-62.67]]],
 [N.Parkbucht,[[37,-19.32],[27,-20],[12,-20],[12,-5],[12,-20],[27,-20],[27,-5],[27,-20],[37,-19.32]]],
 [N.Gartenweg,[[46,35]]],
 [N.Poolrand,[[22.8,39],[29,39],[22.8,39]]],
 [N.Uferkurve,[[30,55.6],[30,50],[30,55.6]]]
])
function randplatz(s,a){
 // Vom Raummittelpunkt zu einem tatsächlich begehbaren Wandabstand.
 for(const r of [.62,.91,1.2,1.5])for(const u of [.65,-.65,0,.32,-.32])for(const v of [1,-1]){
  const q=pos(a.x+u*(a.w/2-r),a.y,a.z+v*(a.d/2-r))
  if(dist(a,q)<.8)continue
  let frei=true
  for(let i=1;i<=45;i++){
   const x=a.x+(q.x-a.x)*i/45,z=a.z+(q.z-a.z)*i/45
   if(!stand(s,x,a.y,z,.44)||untergrund(m,x,z,a.y)!==a.y){frei=false;break}
  }
  if(frei)return q
 }
 throw Error('Keine freie Randfläche: '+a.name)
}

export function rundgang({spur=()=>{},abschnitt=()=>{}}={}){
 const s=newGame(false,m.id),{p,sw}=s
 s.difficulty='normal'
 const offen=new Set(),besucht=new Set(),durch=new Set(),erkundet=new Set()
 const offenFeld=new Set(m.podeste),querungen=new Map(felder)
 const richtungen=m.links.reduce((n,l)=>n+l.length,0)
 for(const {a,b} of m.ways){
  assert.equal(kante(a,b),kante(b,a),bezug(a,b))
  if(kante(a,b))offen.add([a.i,b.i].sort().join('/'))
  else assert(a.door===12&&b===N.Wohnküche,'Keine Verbindung '+bezug(a,b))
 }
 assert.equal(offen.size*2,richtungen)
 // Die beiden früheren Querungen teilen sich nun den Weg um den Inselkopf.
 const sued=m.points.find(q=>q.door===14)
 for(const a of [sued,N.Spülplatz]){
  assert(!kante(a,N.Wohnküche))
  assert(kante(a,N.Thekenende))
 }
 assert(kante(N.Thekenende,N.Inselgang)&&kante(N.Inselgang,N.Wohnküche))
 assert.deepEqual([2,3,4,5].map(ph=>m.rooms.filter(r=>r.phase===ph&&r.code).length),[9,10,9,10])
 assert.equal(m.doors.length,40)
 let ziel,vor,schritte=0
 for(const q of m.points)if(q.door==null)assert(stand(s,q.x,q.y,q.z,.33),'Wegpunkt versperrt '+punkt(q))
 const ergebnis=spielen(s,0,()=>{},{
  leitweg:['Schnitt','Seitengang','Dachausgang','Seeweg','Badesteg'],
  zuFuss(q,i){
   vor={x:p.x,y:p.y,z:p.z}
   if(ziel&&i.z===1&&!i.fire&&!i.use&&!i.aim&&dist(p,ziel)>2)i.sprint=true
  },
  nachTakt(q,i,takt){
   spur(q,i,takt,ziel)
   if(ziel){
    assert(p.ground&&Math.abs(p.y-untergrund(m,p.x,p.z,p.y))<.025,'Boden '+punkt(ziel))
    schritte++
    for(const r of offenFeld){
     if(Math.abs(r.y-p.y)<.025&&Math.abs(r.x-p.x)<r.w/2-.08&&Math.abs(r.z-p.z)<r.d/2-.08)
      offenFeld.delete(r)
    }
   }
   for(const t of m.doors){
    if(Math.abs(p.y-t.y+t.h/2)>.15||dist(p,t)>1.3)continue
    const [u,v]=t.w>t.d?['z','x']:['x','z']
    if((p[u]-t[u])*(vor[u]-t[u])<=0&&p[u]!==vor[u]&&Math.abs(p[v]-t[v])<Math.max(t.w,t.d)/2)
     durch.add(t.id+'/'+Math.sign(p[u]-vor[u]))
   }
  },
  begehung({lauf,gehe}){
   function direkt(q,abstand=.095){
    ziel=q
    lauf(q,abstand,false)
    assert(len(p,q)<.1,punkt(q)+' '+[p.x,p.y,p.z])
   }
   function entlang(a,b){
    const anfang=sw.active,meter=sw.meters
    const ecken=[...bogen(a,b),...bogen(b,a).reverse()]
    assert(len(p,a)<.11,'Start '+bezug(a,b))
    for(const e of ecken)direkt(e)
    direkt(b)
    assert(sw.meters-meter<1.65*len(a,b)+1,'Umweg '+bezug(a,b))
    abschnitt(a,b,anfang,sw.active,sw.meters-meter,ecken)
    besucht.add(a.i+'/'+b.i)
   }
   function runde(a,park){
    if(querungen.has(a)){
     for(const [x,z] of querungen.get(a))direkt(pos(x,a.y,z))
     direkt(a)
     querungen.delete(a)
    }
    if(m.rooms.includes(a)&&!erkundet.has(a)){
     erkundet.add(a)
     const tour=besichtigung.get(a)
     if(tour){
      for(const [x,z] of tour)direkt(pos(x,a.y,z),.027)
     }else direkt(randplatz(s,a))
     direkt(a)
    }
    // Das Küchenportal hat drei Anschlüsse. Zuerst die Schwelle
    // überqueren, dann über den zweiten Küchenweg zurückkehren.
    const links=m.links[a.i].slice()
    if(a===sued)links.sort(([j],[k])=>Number(m.points[k]===N.Wintergarten)-Number(m.points[j]===N.Wintergarten))
    for(const [j] of links){
     const b=m.points[j],id=[a.i,j].sort().join('/')
     if(park&&aussen.has(a)&&innen.has(b))continue
     if(!offen.delete(id))continue
     entlang(a,b)
     runde(b,park)
     entlang(b,a)
    }
   }
   direkt(N.Waldtor)
   runde(N.Waldtor,true)
   assert(!sw.done&&!sw.evidence&&besucht.has(N.Badesteg.i+'/'+N.Seeweg.i),'Frühbesuch am Steg')
   ziel=null
   gehe(N.Garagentor)
   direkt(N.Garagentor)
   runde(N.Garagentor,false)
   assert.equal(offen.size,0)
   ziel=null
  }
 })
 assert.equal(offenFeld.size,0,'Ausgelassene Zusatzflächen '+[...offenFeld].map(punkt))
 assert.equal(erkundet.size,m.rooms.length)
 assert.equal(besucht.size,richtungen)
 assert.equal(durch.size,m.doors.length*2,'Türseiten '+[...durch].join(','))
 assert.equal(s.mode,'report')
 assert(sw.evidence&&sw.done)
 return {...ergebnis,richtungen,schritte,tuerseiten:durch.size,raeume:m.rooms.length,zusatzflaechen:m.podeste.length}
}
if(process.argv[1]?.endsWith('swiss-meggen-wege.mjs'))console.log(rundgang())
