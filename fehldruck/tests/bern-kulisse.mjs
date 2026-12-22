// Die tatsächlichen bewegten Gruppen auch in den Eingabeläufen auswerten.
// Der Testkontext baut keine GPU-Geometrie und ändert keinen Spielzustand.
import assert from 'node:assert/strict'
import {medienhaus} from '../swiss-bern-medienhaus.js'
import {projektion} from '../blick.js'
import {eyes,clear} from '../space.js'
const leer=()=>{}
export function kulisse(m){
 const gruppen=[],bewegt=[]
 let g
 const k={
  box:leer,quad:leer,cyl:leer,ell:leer,wire:leer,sign:leer,stamp:key=>key,
  poster:key=>{g.bild=key},
  begin(x=0,y=0,z=0){
   g={add:leer,position:{x,y,z,set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{set:leer}}
   gruppen.push(g)
   return g
  },end:()=>{g=null}
 }
 medienhaus(k,m,{},bewegt,leer)
 const papier=gruppen.filter(g=>g.name?.startsWith('Morgenrot · Bogen'))
 const wagen=gruppen.filter(g=>g.name?.startsWith('Fahrzeug · Abzug'))
 assert.equal(papier.length,8)
 assert.equal(wagen.length,4)
 return {gruppen,bewegt,papier,wagen}
}

export function aussicht(m){
 const {bewegt,papier,wagen}=kulisse(m),zeiten={}
 return {zeiten,pruefe(q){
  if(q.mode!=='play'||q.sw.abzug==null||Object.keys(zeiten).length===3)return
  const imBild=projektion(q)
  const a=eyes(q.p)
  const sichtbar=p=>{
   // Die geschlossene Verkleidung unter dem Terrassenboden ist Kulisse.
   // Eine freie Linie in der Spiellogik allein reicht hier nicht aus.
   if(a.z<28){
    const f=Math.min((186.5-a.x)/(p.x-a.x),p.z>28?(28-a.z)/(p.z-a.z):1)
    if(a.y<24||a.y+f*(p.y-a.y)<24)return false
   }
   return imBild(p)&&clear(q,a,p,.01,true)
  }
  for(const f of bewegt)f(q)
  // Proben auf der Westflanke der Fahrzeuge im offenen Brückenabschnitt,
  // an den Achsen der Maschine und am Falz eines laufenden Bogens.
  if(wagen.some(({visible,position:p})=>visible&&p.z>-59&&p.z<77&&sichtbar({x:p.x-1.02,y:p.y+1.63,z:p.z})))
   zeiten.kolonne??=+q.t.toFixed(3)
  if(Array.from({length:5},(_,j)=>j).some(j=>sichtbar({x:199.38,y:23.87,z:24.33+4.11*j})))
   zeiten.walzen??=+q.t.toFixed(3)
  if(papier.some(({position:p})=>p.z>23&&p.z<41&&sichtbar({x:p.x-1.95,y:p.y-.26,z:p.z+.71})))
   zeiten.papier??=+q.t.toFixed(3)
 }}
}
