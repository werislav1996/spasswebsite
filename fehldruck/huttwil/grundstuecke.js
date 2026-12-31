// Private Vorzonen. Position und Richtung aus den gemessenen Garten-
// und Hauskanten, Einrichtung und Farben aus der Gestaltung des Spiels.
// Vorhandene Eingänge, Aufgänge, Bepflanzung und Sitzplätze gehen vor.
import {homepoints} from './homepoints.js'
import {places} from './ground.js'
import {keepClear} from './gardens.js'
import {byGarage} from './eichenweg.js'
import {ausstattung} from './gartenmoebel.js'
import {wandprofil} from './hofprofil.js'

const felder=[
 // Form, Breite, Tiefe, maximaler Höhenunterschied und zweite Bauweise.
 ['Hochbeet',2.09,1.12,.235,'Spalierbeet'],
 ['Schaukel',2.66,2.11,.173,'Turngerüst'],
 ['Gasgrill',1.45,.83,.116,'Smoker'],
 ['Liegestuhl',2.09,1.42,.145,'Gartensofa'],
 ['Sandkasten',1.81,1.62,.151,'Spielhaus'],
 ['Gartenbank',1.97,.89,.182,'Blumenbank'],
 ['Trampolin',3.25,3.25,.128,'Rechtecktrampolin'],
 ['Kugelgrill',.86,.84,.109,'Feuerschale'],
 ['Pflanztisch',1.65,.93,.164,'Setzlingsregal'],
 ['Picknicktisch',2.19,1.91,.133,'Bistrogruppe'],
 ['Kräuterkasten',1.69,.78,.23,'Stufenbeet'],
 ['Rutschbahn',2.69,1.11,.135,'Wippe']
]

const index=(x,z)=>Math.floor(x/10)*1024+Math.floor(z/10)
function zufall(x,z){
 let n=Math.imul(Math.round(x*100),1379321)^Math.imul(Math.round(z*100),17432963)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return (n^(n>>>16))>>>0
}

// Blätter dürfen über den Garten hängen. Die Stämme sowie Orte mit
// festem Kamerastandort bleiben frei. Abstände sind in lokalen Metern.
export function freiraum({trees,ways}){
 const raster=new Map()
 function put(x,z,r){
   const key=index(x,z)
   if(!raster.has(key))raster.set(key,[])
   raster.get(key).push({x,z,r})
 }
 for(const [x,z] of [...(trees??[]),...ways.land.crowns])put(x/4,z/4,1.15)
 for(const [x,z] of ways.land.shrubs)put(x/4,z/4,.56)
 for(const {x,z,freiraum=2.36} of places)put(x,z,freiraum)
 for(const [,x,z,dx,dz,w,d] of ways.land.patios)put(x-dz*d*.5,z+dx*d*.5,Math.min(w*.5,d*.5)+.24)
 return (x,z,r)=>{
   const k=index(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const row=raster.get(k+i*1024+j)
     if(row?.some(p=>(x-p.x)**2+(z-p.z)**2<(r+p.r)**2))return false
   }
   return true
 }
}

// Wohnhäuser nur auf der Gartenseite der Kante suchen. Ein Grundriss
// ist kein Parzellenplan. Die Zuordnung steuert lediglich den Abstand.
function wohnhaus(buildings){
 const raster=new Map()
 for(const {id,rings} of buildings){
   if(!homepoints[id])continue
   const r=rings[0]
   if(!r)continue
   let x=0,z=0
   for(let i=0;i<r.length;i+=2){x+=r[i];z+=r[i+1]}
   x/=r.length/2;z/=r.length/2
   const key=index(x,z)
   if(!raster.has(key))raster.set(key,[])
   raster.get(key).push({x,z,id})
 }
 return (x,z,dx,dz)=>{
   let nearest=23**2,owner
   const key=index(x,z)
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
     const row=raster.get(key+i*1024+j)
     if(!row)continue
     for(const b of row){
       const u=b.x-x,v=b.z-z,d=u*u+v*v
       if(d<nearest&&v*dx-u*dz>1.5){
         owner=b.id;nearest=d
       }
     }
   }
   return owner
 }
}

function grundriss(model,raum,x,z,dx,dz,typ,seed){
 const {ground,ways,footEdge,height}=model
 const [kind,w,d,limit,alternative]=felder[typ]
 const motiv=seed&0x1000000?alternative:kind
 const radius=Math.hypot(w,d)*.5
 if(ground.occupied(x,z,radius+.47)||ways.cover(x,z)!=='garden'||!raum(x,z,radius))return
 if(footEdge(x,z,radius+.49)||keepClear(x,z,radius)||byGarage(x,z,radius))return
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 let low=Infinity,high=-Infinity
 const a=w/2,b=d/2,n=Math.ceil(w/.53),m=Math.ceil(d/.53)
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const [X,Z]=at(i*w/n-a,j*d/m-b)
   if(ways.cover(X,Z)!=='garden'||ground.occupied(X,Z,.62))return
   const y=height(X,Z)
   high=Math.max(high,y);low=Math.min(low,y)
   if(high-low>limit)return
 }
 // Die rechteckige Aufstellfläche bleibt für die Platzprüfung massgebend.
 // Beim Vorbeigehen sind runde Körper nur bis zum tatsächlichen Rand fest.
 const ring=[]
 if(motiv==='Trampolin'||kind==='Kugelgrill'){
   const r=kind==='Trampolin'?1.525:.4
   for(let i=0;i<12;i++){
     const phi=i*Math.PI/6
     ring.push(...at(r*Math.sin(phi),-r*Math.cos(phi)))
     if(!i&&kind==='Trampolin')ring.push(...at(.56,-1.55))
   }
 }else ring.push(...at(-a,-b),...at(a,-b),...at(a,b),...at(-a,b))
 return {x,z,dx,dz,kind,motiv,seed,w,d,low,high,ring}
}

function gaerten(model){
 const {ways,ground}=model
 const haus=wohnhaus(model.buildings),raum=freiraum(model)
 const records=[],used=new Set()
 // Grosse ebene Rasenstücke zuerst prüfen. Auf kleinen Grundstücken
 // bleibt so Platz für niedrigere Beete oder einzelne Möbelstücke.
 const kanten=model.edges.map(edge=>{
   const {x,z,dx,dz,len}=edge
   const X=x+dx*.5*len,Z=z+dz*.5*len,seed=zufall(X,Z)
   return {edge,X,Z,seed,typ:(seed>>>8)%felder.length}
 }).filter(p=>p.edge.len>=.71)
 kanten.sort((a,b)=>felder[b.typ][2]-felder[a.typ][2]||a.seed-b.seed)
 for(const {edge,X,Z,seed,typ} of kanten){
   const {dx,dz}=edge
   if(['Trampolin','Schaukel','Sandkasten','Rutschbahn'].includes(felder[typ][0])&&seed%3)continue
   if(!['road','walk','path'].includes(ways.cover(X+dz*.48,Z-dx*.48)))continue
   // Weder Vorplätze der Läden noch öffentliche Anlagen ummöblieren.
   if(X> -418&&X<305&&Z> -391&&Z< -80||X>138&&X<390&&Z> -77&&Z<224)continue
   const id=haus(X,Z,dx,dz)
   if(!id||used.has(id))continue
   const depth=felder[typ][2]/2+(edge.bed||edge.kind===1?2.26:1.46)+(seed>>>15)%8*.27
   for(const t of [depth,depth+1.48,depth+2.78]){
     const u=X-dz*t,v=Z+dx*t
     if(records.some(p=>(p.x-u)**2+(p.z-v)**2<(p.kind===felder[typ][0]?49**2:12**2)))continue
     const record=grundriss(model,raum,u,v,dx,dz,typ,seed)
     if(!record)continue
     record.id=id
     used.add(id)
     records.push(record)
     ground.block(record.ring)
     break
   }
 }
 return records
}

// Zusätzliche Körper mit den bestehenden Schraffurmaterialien bündeln.
// Die Daten für die erste Anordnung werden nach dem Aufbau freigegeben.
export function grundstuecke(model){
 const seiten=model.hofseiten??[]
 delete model.hofseiten
 if(!seiten.length)return {gaerten:[],waende:[]}
 const gaertenListe=gaerten(model),waende=[],gruppen=new Map()
 for(const part of [...gaertenListe,...seiten]){
   const x=Math.floor(part.x/120)*120+60,z=Math.floor(part.z/120)*120+60
   const key=x*8192+z
   if(!gruppen.has(key))gruppen.set(key,{x,z,parts:[]})
   gruppen.get(key).parts.push(part)
 }
 for(const {x,z,parts} of gruppen.values()){
   const gruppe=model.kit.begin(x,0,z)
   gruppe.name='Huttwil · Grundstücke'
   for(const p of parts){
     if(p.s)wandprofil(p,waende)
     else ausstattung(model,p)
   }
   model.kit.end()
 }
 return {gaerten:gaertenListe,waende}
}
