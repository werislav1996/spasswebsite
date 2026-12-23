// Reale Eingabefolge ab festem Prüfstand. Ohne KI-Druck und mit geöffneten
// Türen. Absprung, Flug, Aufsetzen und Überstieg laufen vollständig in step().
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const param=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null
const alt=param('--vorher')
const modul=k=>import(alt?pathToFileURL(resolve(alt,k)):new URL('../'+k,import.meta.url))
const {karte,untergrund}=await modul('swiss-karte.js')
const {newGame,step}=await modul('mission.js')
const {stand,wall}=await modul('space.js')
const proben=[
 [5,-206.34,-109,3.48,3.48],[5,-206.34,-109,4.16,3.48],
 [7,-129.511875,-79.635,14.61,14.61],[7,-129.511875,-79.635,15.29,14.61],
 [8,38.573916,6.500402,3.533,2.883],[8,38.579462,6.540016,3.533,0],
 [12,34.26,8.9075,15.56,14.91],[12,34.22,8.9075,15.56,12]
]
const id=n=>'swiss'+String(n).padStart(2,'0'),rund=x=>+x.toFixed(4)
const protokoll=[],fehler=[]
const muster=[[1/30],[1/60],[1/60,1/30,.105,1/60,1/60]]
function zustand(s,m,p){
 const teile=[]
 // Diagnose wie bei reduit-sprung.mjs bis zum nächsten 30-Hz-Teilschritt.
 // Für die wirkliche Bewegung und die Landung gilt immer der Radius .32.
 stand(s,p.x,p.y,p.z,.48,1.76,b=>{teile.push(b.id||b.type||b.kind||(b.floor?'Platte':'Geländer'));return true})
 return {x:rund(p.x),y:rund(p.y),z:rund(p.z),vy:rund(p.vy),boden:rund(untergrund(m,p.x,p.z,p.y)),
  flaeche:untergrund(m,p.x,p.z,p.y,true)?.name||'Lauf',kontakt:[...new Set(teile)],
  bewegung:s.transit?.kind||(p.ground?'Boden':p.vy>0?'Aufstieg':'Fall')}
}
for(const n of [5,7,8,12]){
 const m=karte(id(n)),start=protokoll.length
 // Die Testhülle protokolliert den ersten positiven Profiltest in step().
 // Radius, Höhenbereich und Rückgabewert werden unverändert weitergegeben.
 let aktiv=null
 const original=new Map()
 for(const b of m.treppensperren||[]){
  const test=b.test
  original.set(b,test)
  b.test=(x,y,z,r,h)=>{
   const trifft=test(x,y,z,r,h)
   if(trifft&&aktiv&&!aktiv.treffer&&r===.32)aktiv.treffer={koerper:b.id,x:rund(x),y:rund(y),z:rund(z),radius:r,hoehe:rund(h),von:aktiv.vorher}
   return trifft
  }
 }
 for(const [,x,z,y,soll] of proben.filter(q=>q[0]===n)){
  const boden=untergrund(m,x,z,y)
  console.log(m.id,x,z,y,'→',rund(boden))
  if(!alt)assert(Math.abs(boden-soll)<.0001)
  if(!alt&&n>=8){
   const s=newGame(false,m.id),teile=[]
   stand(s,x,y,z,.32,1.76,b=>{teile.push(b.id);return true})
   assert(teile.includes('Treppenholm')&&!stand(s,x,y,z,.32,1.76),[n,x,z,teile])
  }
 }
 const lauf=m.ways.find(e=>e.kind==='stairs'&&(n===5?e.a.name==='Treppenfuss':n===7?e.a.name==='Bergungsbucht':e.b.name===(n===8?'Abgang':'Seitensteg')))
 function test(name,e,u,v,vor,quer,modus='Lauf'){
  const {a,b}=e,L=Math.hypot(b.x-a.x,b.z-a.z),X=(b.x-a.x)/L,Z=(b.z-a.z)/L
  const x=a.x+(b.x-a.x)*u+v*Z,z=a.z+(b.z-a.z)*u-v*X,y=a.y+(b.y-a.y)*u
  const yaw=Math.atan2(X*vor+Z*quer,-Z*vor+X*quer)
  for(const hz of muster){
   const s=newGame(false,m.id),p=s.p
   for(const e of s.enemies)e.drillAbsent=true
   for(const d of s.sw.doors)d.ziel=d.open=1
   Object.assign(p,{x,y:untergrund(m,x,z,y),z,yaw,ground:true,vy:0})
   const zeile={karte:m.id,name,dt:hz.map(rund),start:zustand(s,m,p)}
   protokoll.push(zeile)
   let max=p.y,hindernis=false,vault=false,kontakt=false
   try{
    assert(stand(s,p.x,p.y,p.z,.32,2.12),'Start versperrt')
    let t=0
    for(let i=0;i<130;i++){
     zeile.vorher=zustand(s,m,p)
     const dt=hz[i%hz.length]
     aktiv=zeile
     step(s,{jump:!i,z:modus==='Decke'||modus==='Überstieg'?0:t<.34?1:0,sprint:modus!=='Überstieg'},dt)
     aktiv=null
     t+=dt
     const q=zustand(s,m,p)
     if(!i)zeile.absprung=q
     if(zeile.treffer&&!zeile.treffer.nach)zeile.treffer.nach=q
     if(q.kontakt.includes('Treppenholm')||q.kontakt.includes('Kanzelrand')){kontakt=true;zeile.kontakt=q}
     if(s.transit?.kind==='vault')vault=true
     if(p.y>max){max=p.y;zeile.scheitel=q}
     if(!i&&modus!=='Überstieg')assert(p.vy>0&&!p.ground,'Kein Sprung')
     if(modus==='Lauf'||modus==='Steg'){
      const entlang=(p.x-a.x)*X+(p.z-a.z)*Z,seitlich=(p.x-a.x)*Z-(p.z-a.z)*X
      if(entlang>=0&&entlang<=L&&(modus==='Lauf'||entlang>1.1&&entlang<(quer<0?17:13.45))&&Math.abs(seitlich)>e.w*.5+.001)hindernis=true
     }
     if(p.ground&&!s.transit&&i>0)break
    }
    const ende=zeile.nachher=zustand(s,m,p)
    assert.equal(vault,modus==='Überstieg','Überstieg')
    assert(!hindernis,'Durchtritt seitlich')
    assert(p.ground&&stand(s,p.x,p.y,p.z,.32,1.76)&&Math.abs(ende.y-ende.boden)<.001,'Landung')
    if(modus==='Decke'){
     assert(max>0&&max<.51&&p.y===0,'Deckenanschlag')
     if(!alt)assert.equal(zeile.treffer?.koerper,'Treppenplatte')
    }
    if(modus==='Steg')assert(p.y>=14.6,'Steg verlassen')
    if(modus==='Überstieg')assert(p.z<-149,'Hindernis nicht überstiegen')
    if(modus==='Brüstung')assert(p.x<-10.25,'Brüstung passiert')
    if(modus==='Lauf'&&n>=8){
     assert(kontakt&&p.y>y-.9,'Holm verfehlt')
     if(!alt)assert.equal(zeile.treffer?.koerper,'Treppenholm')
    }
   }catch(err){
    aktiv=null
    zeile.nachher=zustand(s,m,p)
    zeile.fehler=err.message
    fehler.push([n,name,hz.length,err.message,zeile.nachher.x,zeile.nachher.y,zeile.nachher.z])
   }
  }
 }
 if(n===5||n===7){
  test('Antritt vor dem oberen Podest',lauf,.87,0,1,0)
  test('Abwärts am linken Holm',lauf,.86,-lauf.w/2+.71,-.32,-1)
  test('Abwärts am rechten Holm',lauf,.86,lauf.w/2-.71,-.32,1)
 }else{
  // Negative Querachse ist die im Auftrag genannte Aussenkante.
  for(const j of [-1,1]){
   test('Diagonal am Abgang '+j,lauf,.16,j*.78,.23,j)
   test('Seitlich am Abgang '+j,lauf,.13,j*.78,0,j)
  }
 }
 if(n===7){
  const steg=m.ways.find(e=>e.a.name==='Bergungssteg'&&e.b.name==='Gischt')
  for(const j of [-1,1])for(const [ort,l] of [['Knick',.74],['Mitte',9],['Mündung',j<0?16.45:12.9]])
   test('Steg '+ort+' '+j,steg,l/Math.hypot(steg.b.x-steg.a.x,steg.b.z-steg.a.z),j*.64,0,j,'Steg')
 }
 const ort=(x,y,z,dx,dz)=>({a:{x,y,z},b:{x:x+dx,y,z:z+dz}})
 if(n===5)test('Intakte Kaibrüstung',ort(-10.6265,4,-31.675,1,0),0,0,1,0,'Brüstung')
 if(n===8){
  test('Untersicht',ort(38.9,0,4.84,0,-1),0,0,1,0,'Decke')
  test('Erlaubte Ablage',ort(-225.3,10,-146.8,0,-1),0,0,1,0,'Überstieg')
  if(!alt){
   // Schuss durch das Feld, nicht durch den geschlossenen Holm.
   const s=newGame(false,m.id),q=lauf.treppe,u=.29
   const ray=h=>wall(s,{x:q.a.x+q.x*u,y:q.a.y+q.y*u+h,z:q.a.z+q.z*u},{x:q.Z,y:0,z:-q.X},1.83)
   assert.equal(ray(1.04).body?.kind,'Treppenholm')
   assert(!ray(.78).body)
   // Wirkliche Ausfahrt der Alternativroute am Fuss der Schaltgangtreppe.
   // Die letzte Stufe muss den schrägen Schritt in den Südgang zulassen.
   const p=s.p
   for(const e of s.enemies)e.drillAbsent=true
   Object.assign(p,{x:42.79,y:untergrund(m,42.79,5.55,.24),z:5.55,yaw:Math.atan2(.21,-1.45),ground:true,vy:0})
   for(let j=0;j<53;j++)step(s,{z:1},1/120)
   assert(Math.hypot(p.x-43,p.z-7)<.1&&p.y===0,'Abgang zum Südgang versperrt')
  }
 }
 for(const [b,test] of original)b.test=test
 console.log(m.id,protokoll.length-start,'Durchgänge')
}
if(param('--json'))writeFileSync(param('--json'),JSON.stringify(protokoll,null,1)+'\n')
console.log(protokoll.length,'Eingabeproben,',fehler.length,'Abweichungen',fehler.slice(0,14))
if(!alt)assert.equal(fehler.length,0)
