// Vermessen wird der an pressKit übergebene Körper, einschliesslich seiner Rotation.
// Der Test braucht weder eine GPU noch einen Nachbau des Stadtgrundrisses.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const {newGame}=await import('../mission.js')
const {stand,wall}=await import('../space.js')
const {karte,untergrund}=await import('../swiss-karte.js')
const {licht,umfeld}=await import('../swiss-kulisse.js')
const {ortsbau}=await import('../swiss-ortsbau.js')
const {kontrolleBild}=await import('../swiss-fahrbild.js')
const {strassenBau}=await import('../swiss-zuerich-strasse.js')
function zeichnung(m){
 const bauteile=[],belag=[],kai=[]
 let seed=1729,gruppe=0
 const leer=()=>{}
 const k={uniforms:{tick:{value:0},details:{value:1}},wire:leer,quad:leer,ell:leer,halo:leer,sign:leer,flat:leer,poster:leer,stamp:leer,shade:leer,shaft:leer,cyl:leer,
  random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
  begin(){gruppe=1;return {add(a){if(a.name==='Hafendecke')kai.push(...a.userData.felder)},position:{set:leer},scale:{set:leer},rotation:{set:leer}}},end(){gruppe=0},
  box(x,y,z,w,h,d,c,t,rx=0,ry=0,rz=0){
   if(gruppe)return
   for(const v of [x,y,z,w,h,d,rx,ry,rz])assert.ok(Number.isFinite(v),m.id+' ungültiges Bauteil bei '+[x,y,z])
   if(h===.006)belag.push({x,y,z,w,d,c,t})
   if(w<.39||d<.39||h<.58||w*d<.82)return
   const a=Math.sin(rx),b=Math.cos(rx),u=Math.sin(ry),v=Math.cos(ry),l=Math.sin(rz),r=Math.cos(rz)
   bauteile.push({x,y,z,w,h,d,c,t,enthält(X,Y,Z){
    const q=(X-x)*v-(Z-z)*u,p=(Z-z)*v+(X-x)*u,n=(Y-y)*b+p*a
    return Math.abs(q*r+n*l)<w/2-.025&&Math.abs(n*r-q*l)<h/2-.025&&Math.abs(p*b-(Y-y)*a)<d/2-.025
   }})
  }}
 for(const b of m.solids)if(b.zuerich==='parzelle'||b.zuerich==='laden')strassenBau(k,b)
 umfeld(k,m,licht(m.n),[])
 kontrolleBild(k,m,[])
 ortsbau(k,m,[])
 for(const r of m.trottoirs){
  const gleich=(x,y)=>Math.abs(x-y)<1e-5
  const feld=belag.find(a=>a.x===r.x&&a.z===r.z&&a.w===r.w&&a.d===r.d&&a.c===r.farbe&&a.t===r.stil&&gleich(a.y-.003,r.y))
  if(r.hafen){
   const anteil=kai.reduce((a,[l,u,t,b])=>a+Math.max(0,Math.min(u,r.x+r.w/2)-Math.max(l,r.x-r.w/2))*
    Math.max(0,Math.min(b,r.z+r.d/2)-Math.max(t,r.z-r.d/2)),0)
   assert.ok(!feld&&gleich(anteil,r.w*r.d),m.id+' Hafenbelag fehlt oder überlagert sich '+r.name)
  }else assert.ok(feld,m.id+' ohne sichtbaren Belag '+r.name)
  assert.ok(m.decks.some(([l,u,t,f,y])=>gleich(r.x-r.w/2,l)&&gleich(r.x+r.w/2,u)&&gleich(r.z-r.d/2,t)&&gleich(r.z+r.d/2,f)&&gleich(y,r.y)),r.name+' ohne Trefferfläche')
  for(const dx of [-.48,0,.48])for(const dz of [-.48,0,.48]){
   const x=r.x+r.w*dx,z=r.z+r.d*dz
   assert.ok(m.boden(x,z).some(o=>o.r===r),r.name+' fehlt im Bodenindex')
   assert.ok(untergrund(m,x,z,r.y)>=r.y-.001,r.name+' unbegehbar bei '+[x,z])
  }
 }
 return bauteile
}
function proben(m){
 const punkte=[]
 for(const r of [...m.rooms,...m.trottoirs]){
  for(let x=r.x-r.w/2+.4;x<r.x+r.w/2;x+=.76)for(let z=r.z-r.d/2+.4;z<r.z+r.d/2;z+=.76)
   punkte.push({x,y:r.y,z,name:r.name})
 }
 for(const {a,b,kind,w,length} of m.ways){
  if(['air','cable','water'].includes(kind))continue
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1
  for(let i=0;i<=length;i+=.6){
   const u=length?i/length:0
   for(const k of [0,-.33,.33])punkte.push({x:a.x+dx*u+k*w*dz/L,y:a.y+(b.y-a.y)*u,z:a.z+dz*u-k*w*dx/L,name:a.name+'–'+b.name})
  }
 }
 return punkte
}
function bodenkontakt(m){
 const s=newGame(false,m.id)
 const achse=(x0,z0,x1,z1,y)=>{
  const schritte=Math.ceil(Math.hypot(x1-x0,z1-z0)/.1)
  for(let i=0;i<=schritte;i++){
   const x=x0+(x1-x0)*i/schritte,z=z0+(z1-z0)*i/schritte,h=untergrund(m,x,z,y)
   assert.ok(h>=y&&stand(s,x,h,z),m.id+' Gehweg blockiert bei '+[x,z,h])
  }
 }
 if(m.n===1){
  achse(-91,183.14,29.5,183.14,4)
  achse(36.5,183.13,79,183.13,4)
  achse(-25,164,-25,183.12,4)
  achse(32,164,32,182,4)
 }
 if(m.n===12)achse(-90,93,-90,129,12)
 for(const b of m.strassenraum){
  assert.ok(m.solids.includes(b),b.id+' hat keine physische Entsprechung')
  const y=b.y-b.h/2
  assert.ok(!stand(s,b.x,y,b.z),b.id+' blockiert den Standplatz nicht')
  // Unter der Kavernendecke ist die zugängliche Trefferseite innen.
  const kaverne=b.type==='kaverne',seite=b.w<b.d?'x':'z'
  const dir={x:0,y:kaverne?0:-1,z:0},start={x:b.x,y:kaverne?b.y:y+b.h+.21,z:b.z}
  if(kaverne){
   dir[seite]=Math.sign(b[seite]-m.nodes.Liftvorraum[seite])
   start[seite]-=dir[seite]*(Math.min(b.w,b.d)/2+.21)
  }
  const hit=wall(s,start,dir,.56)
  assert.equal(hit.body?.id,b.id,b.id+' ohne Trefferfläche')
  assert.ok(Math.abs(hit.d-.21)<.0001,b.id+' abweichende Trefferfläche')
  assert.ok(Math.abs(untergrund(m,b.x,b.z,y)-y)<.03,b.id+' hat keinen Bodenkontakt')
  for(const q of m.solids){
   if(q===b)continue
   const trifft=Math.abs(q.x-b.x)<(q.w+b.w)/2-.018&&Math.abs(q.z-b.z)<(q.d+b.d)/2-.018&&Math.abs(q.y-b.y)<(q.h+b.h)/2-.06
   assert.ok(!trifft,b.id+' überschneidet '+(q.id||q.kind))
  }
  if(m.n===11)for(const e of m.ways){
   if(!['road','tunnel'].includes(e.kind))continue
   const x=e.b.x-e.a.x,z=e.b.z-e.a.z,t=Math.max(0,Math.min(1,((b.x-e.a.x)*x+(b.z-e.a.z)*z)/(x*x+z*z)))
   const dist=Math.hypot(b.x-e.a.x-t*x,b.z-e.a.z-t*z)
   assert.ok(dist>e.w/2+Math.hypot(b.w,b.d)/2,b.id+' ragt auf die Fahrspur '+e.a.name+'–'+e.b.name)
  }
 }
 if(m.n===1){
  const haus=m.solids.find(b=>b.zuerich==='parzelle'&&b.index===0)
  assert.ok(haus.ueberbaut,'Geschossdecke als freies Dach markiert')
  for(let x=-90;x<=80;x+=.17){
   assert.ok(untergrund(m,x,182.32,4)>=4,'Lücke vor der südlichen Häuserzeile '+x)
   assert.ok(untergrund(m,x,183.12,4)>=4,'Lücke im Südweg '+x)
  }
  for(const x of [-25,32]){
   for(let z=164;z<182;z+=.07)assert.ok(Math.abs(untergrund(m,x,z,4)-4)<.15,'Absatz im Fussgängerstreifen '+[x,z])
   assert.ok(untergrund(m,x,170,4)<untergrund(m,x-3,170,4),'Randstein Nord nicht abgesenkt')
   assert.ok(untergrund(m,x,181,4)<untergrund(m,x-3,181,4),'Randstein Süd nicht abgesenkt')
  }
  for(const x of [-90,-81,-75,-67,57,65,74])for(let z=169;z<180;z+=.3)assert.ok(untergrund(m,x,z,4)>=4,'Loch am Gleisbogen '+[x,z])
 }
}
let fehler=0
const kapitel=process.argv.slice(2).map(Number)
assert(kapitel.every(n=>Number.isInteger(n)&&n>0&&n<=13))
for(const n of kapitel.length?kapitel:Array.from({length:12},(_,i)=>i+1)){
 const m=karte('swiss'+String(n).padStart(2,'0'))
 bodenkontakt(m)
 const bild=zeichnung(m),probe=proben(m)
 const falsch=new Map()
 for(const b of bild){
  const radius=Math.hypot(b.w,b.d,b.h)/2
  const test=probe.filter(p=>Math.abs(p.x-b.x)<radius&&Math.abs(p.z-b.z)<radius&&Math.abs(p.y+1-b.y)<radius+1)
  for(const p of test){
   const {x,y,z}=p
   if(![.66,1.51].some(h=>b.enthält(x,y+h,z)))continue
   if(m.solids.some(q=>Math.abs(q.x-x)<q.w/2+.12&&Math.abs(q.z-z)<q.d/2+.12&&q.y-q.h/2<y+1.78&&q.y+q.h/2>y+.47))continue
   if(!falsch.has(b)){falsch.set(b,new Set());b.p=p}
   falsch.get(b).add(p.name)
  }
 }
 fehler+=falsch.size
 console.log(n,bild.length,probe.length,'Proben',falsch.size,'Kandidaten')
 for(const [b,l] of falsch)console.log([b.x,b.y,b.z,b.w,b.h,b.d].map(v=>+v.toFixed(2)).join(' '),[b.p.x,b.p.z,b.p.y].map(v=>+v.toFixed(2)).join('/'),[...l].join(' | '))
}
assert.equal(fehler,0,'Sichtbare massive Kulisse auf freier Spielfläche')
