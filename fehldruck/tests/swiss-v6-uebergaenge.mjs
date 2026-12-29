import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {stand,wall,move} from '../space.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const ergebnis=[]
for(const n of folge){
 if(process.argv[3]&&!process.argv[3].split(',').map(Number).includes(n))continue
 const s=newGame(false,kennung(n)),m=karte(s.op)
 for(const d of s.sw.doors)d.ziel=d.open=1
 if(n===13)Object.assign(s.sw.adlerauge.zug,{galerie:1,pforte:1,tor:1})
 const punkt=(a,b,u,v=0)=>{
  const {x,y,z}=a,dx=b.x-x,dz=b.z-z,l=Math.hypot(dx,dz)||1
  return {x:x+dx*u+dz/l*v,z:z+dz*u-dx/l*v,y:y+(b.y-y)*u}
 }
 function probe(art,ort,a,b,breite,door){
  const l=Math.hypot(a.x-b.x,a.z-b.z),status={n,art,ort,a:[a.x,a.y,a.z],b:[b.x,b.y,b.z],wege:0,gesperrt:0,probe:[]}
  ergebnis.push(status)
  for(const v of [0,-breite,breite])for(const zurueck of [false,true]){
   const A=zurueck?b:a,B=zurueck?a:b
   let ok=true,grund
   const schritte=Math.max(2,Math.ceil(l/.125))
   for(let i=0;i<=schritte;i++){
    const p=punkt(A,B,i/schritte,v),f=untergrund(m,p.x,p.z,p.y)
    if((!door&&Math.abs(f-p.y)>.29||door&&Math.abs(f-p.y)>.51)||!stand(s,p.x,f,p.z,.33,1.76)){
     const box=[]
     stand(s,p.x,f,p.z,.33,1.76,q=>{box.push(q.id||q.type||q.kind||'Geländer');return true})
     grund=[Math.round(i/schritte*100),...([p.x,p.y,p.z,f].map(x=>+x.toFixed(2))),...box]
     ok=false;break
    }
   }
   for(const [haltung,tempo,h] of [['stehen',3.2,1.76],['ducken',1.7,1.1],['sprint',6.4,1.76]]){
    const p=punkt(A,B,0,v),z=punkt(A,B,1,v),takte=Math.max(2,Math.ceil(l*120/tempo))
    p.crouch=h===1.1
    p.y=untergrund(m,p.x,p.z,p.y)
    if(door){
     s.sw.doors[door.id].open=0
     const strahl=wall(s,{...p,y:p.y+h*.83},{x:(z.x-p.x)/l,y:0,z:(z.z-p.z)/l},l)
     assert.equal(strahl.body?.door,door.id,[s.op,ort,haltung,zurueck,strahl.body?.kind])
     assert(!stand(s,door.x,door.y-door.h*.5,door.z,.33,h))
     s.sw.doors[door.id].open=1
    }
    const dx=(z.x-p.x)/takte,dz=(z.z-p.z)/takte
    for(let j=0;j<takte;j++)move(s,p,dx,dz,.33,false)
    const rest=Math.hypot(z.x-p.x,z.z-p.z)
    status.wege++
    if(!ok||rest>.06){status.gesperrt++;status.probe.push({zurueck,v,haltung,grund,rest})}
   }
  }
 }
 for(const d of m.doors){
  const a={x:d.x,y:d.y-d.h*.5,z:d.z},b={...a},axis=d.w>d.d?'z':'x'
  a[axis]-=.68;b[axis]+=.68
  // Bei der Raststätte R2 diagonal an der tatsächlichen Busnase vorbei.
  if(n===3&&d.from==='Busbucht')a.z-=.41
  probe('Tür',d.name,a,b,Math.max(0,Math.min(.25,Math.max(d.w,d.d)/2-.4)),d)
 }
 for(const w of m.ways)if(w.kind==='stairs'&&w.a.y!==w.b.y)probe('Treppe',w.a.name+' → '+w.b.name,w.a,w.b,Math.min(.56,w.w*.5-.43))
 // Die beiden Zugänge zur Passwerkstatt folgen der Fahrbahnrampe.
 // Mit denselben drei Spuren, Haltungen und Richtungen wie zuvor prüfen.
 if(n===7)for(const [von,bis] of [['Obere Galerie','Pannenbucht · Strasse'],['Wartungsnische · Strasse','Wendeplatz']]){
  const w=m.ways.find(e=>e.a.name===von&&e.b.name===bis)
  assert.equal(w?.kind,'walk',von+' → '+bis)
  probe('Passstrasse',von+' → '+bis,w.a,w.b,.56)
 }
 for(const {x,z,r,quer,w,h} of m.portale){
  const a={x,y:r.y,z},b={...a},axis=quer?'z':'x'
  a[axis]-=.56;b[axis]+=.56
  probe('Portal',r.name,a,b,Math.min(w*.28,.53),null)
 }
 console.log(n,ergebnis.filter(x=>x.n===n&&x.gesperrt).map(x=>x.ort+' '+x.gesperrt+' '+x.probe[0].grund).join(' | '))
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(ergebnis,null,1))
const gesperrt=ergebnis.filter(q=>q.gesperrt)
console.log(ergebnis.length,'Übergänge,',ergebnis.reduce((sum,q)=>sum+q.wege,0),'Durchgänge,',gesperrt.length,'beanstandet.')
assert.deepEqual(gesperrt,[])
if(!process.argv[3]){
 assert.equal(ergebnis.filter(q=>q.art==='Tür').length,127)
 // Mit der Kontrollstiege und den neuen Läufen in der Fahrzeughalle.
 assert.equal(ergebnis.filter(q=>q.art==='Treppe').length,152)
 assert.equal(ergebnis.filter(q=>q.art==='Passstrasse').length,2)
}
