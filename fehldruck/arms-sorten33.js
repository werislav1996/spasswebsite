// Dieselben Farben und Piktogramme wie auf den Patronen. Beim Sortenwechsel
// bleibt die alte Ladung bis zur tatsächlichen Entnahme sichtbar.
import {group,bake,box,bevel,ring,screw,PI,K,iron,steel,coal,brass} from './arms-mesh.js'
import {farbe,zeichen} from './arms-ladung.js'
import {loadTypes,reserveOf} from './munition.js'

// Die Geometrie teilen, die Sichtbarkeit pro Anzeige getrennt schalten.
const muster=new Map()
function feld(p,id,name,x,y,z,groesse,rund=false){
 const q=group(p,x,y,z)
 q.name=name
 if(rund)q.rotation.x=-PI/2
 else q.rotation.y=-PI/2
 const teile=loadTypes(id).map(k=>{
  const symbol=!!groesse,art=(symbol?'Schild ':'Streifen ')+k
  if(!muster.has(art)){
   const b=group()
   if(symbol)zeichen(b,k)
   else box(b,farbe[k],0,0,0,7,12,3)
   muster.set(art,bake(b))
  }
  const b=muster.get(art).clone()
  b.name='Sorte · '+k
  if(symbol)b.scale.setScalar(groesse)
  q.add(b)
  return {b,k}
 })
 return sorte=>{for(const t of teile)t.b.visible=t.k===sorte}
}
function ksg(p,zeichen){
 const laenge=zeichen?36:89
 p.position.set(-46,9,zeichen?-33:-98)
 bevel(p,iron,0,0,0,22,49,laenge,4)
 const reihen=[]
 for(const i of [0,1]){
  const y=i?11:-11,name='KSG · Röhre '+(i?'B':'A')
  box(p,K,-12,y,0,4,20,laenge-4)
  if(zeichen)reihen.push(feld(p,'ksg',name,-14,y,0,1))
  else{
   const plaetze=[]
   for(let j=0;j<7;j++){
    const z=11*j-33
    box(p,coal,-14,y,z,2,17,9)
    plaetze.push(feld(p,'ksg',name+' · '+(j+1),-16,y,z))
   }
   reihen.push(rohr=>plaetze.forEach((zeige,j)=>zeige(rohr[j])))
  }
 }
 // Ein Umschalten ändert die Wahl sofort, kann aber die bereits
 // zugeführte Patrone der anderen Röhre bis zum Schuss stehen lassen.
 const schieber=group(p,-16,0,-laenge/2+2)
 schieber.name='KSG · Gewählte Röhre'
 box(schieber,steel,0,0,0,5,16,4)
 const bereit=group(p,-16,0,laenge/2-2)
 bereit.name='KSG · Zugeführt'
 box(bereit,brass,0,0,0,4,10,4)
 return g=>{
  const k=g.ksg
  schieber.position.y=k.aktiv?11:-11
  bereit.visible=k.zu!=null
  bereit.position.y=k.zu?11:-11
  for(let i=0;i<2;i++)reihen[i](zeichen?k.rohre[i][0]:k.rohre[i])
 }
}
function kassette(a,p){
 p.position.set(...a.magHome)
 // Die oberste Kammer sitzt unter der Brücke. An der linken Wange
 // bleibt ihre Sorte auch mit eingesetzter Kassette ablesbar.
 bevel(p,iron,-39,19,-87,24,29,32,4)
 const vorne=feld(p,'six12','SIX12 · Zugeführt',-52,19,-87,1.15)
 // Der Ring bleibt beim Herausziehen an der jeweiligen Kassette.
 // Einschub und Ersatz tragen während der Übergabe verschiedene Sorten.
 const ringe=[a.mag,a.spare].map((mag,ersatz)=>{
  const q=group(p)
  q.name=ersatz?'SIX12 · Ersatzring':'SIX12 · Kassettenmarken'
  ring(q,iron,0,0,-19,56,3)
  const plaetze=[]
  for(let i=0;i<6;i++){
   const lager=group(q)
   lager.rotation.z=-i*PI/3
   bevel(lager,coal,0,57,-19,27,9,24,3)
   plaetze.push(feld(lager,'six12','SIX12 · Kammer '+(i+1),0,62,-19,1,true))
  }
  return g=>{
   q.visible=mag.visible
   if(!q.visible)return
   q.position.copy(mag.position).sub(p.position)
   q.quaternion.copy(mag.quaternion)
   const n=ersatz?a.spareFeeder[g.magazine].mag.userData.rest:g.mag
   for(let i=0;i<6;i++){
    const j=ersatz?i:(i+6-g.spent)%6
    plaetze[i](j<n?(ersatz?g.selected:g.rounds?.[j]??'normal'):null)
   }
  }
 })
 return g=>{
  vorne(a.mag.visible&&g.mag?g.rounds?.[0]??'normal':null)
  for(const aktualisieren of ringe)aktualisieren(g)
 }
}
function gm94(p){
 p.position.set(-42,2,-66)
 bevel(p,coal,0,0,0,26,40,97,4)
 box(p,iron,-13,0,0,3,28,91)
 const plaetze=[]
 for(let j=0;j<4;j++){
  const z=22*j-33
  box(p,K,-15,0,z,3,21,20)
  plaetze.push(feld(p,'gm94','GM-94 · Platz '+(j+1),-17,0,z,.85))
 }
 const deckel=group(p,-18,0,33)
 deckel.name='GM-94 · Kurze Röhre'
 box(deckel,iron,0,0,0,4,24,21)
 screw(deckel,-2,0,0)
 box(p,brass,-14,-15,-33,3,4,18)
 return g=>{
  deckel.visible=g.magazine!=='long'
  for(let i=0;i<4;i++)plaetze[i](i<g.mag?g.rounds?.[i]??'normal':null)
 }
}
function rpg(p){
 p.position.set(-63,11,-55)
 bevel(p,coal,0,0,0,22,47,85,6)
 for(const z of [-35,35])screw(p,-11,0,z)
 ring(p,brass,-12,0,-14,18,2,0,-PI/2)
 box(p,iron,-12,0,19,4,26,25)
 const geladen=feld(p,'rocket','RPG-7 · Geladen',-13,0,-14,1.18)
 const reserve=feld(p,'rocket','RPG-7 · Reserve',-15,0,19,.95)
 return g=>{
  geladen(g.mag?g.rounds?.[0]??'normal':null)
  reserve(reserveOf(g,g.selected)?g.selected:null)
 }
}
export function sortenanzeige(a,p,k){
 let zeichne
 switch(a.id){
  case 'ksg':zeichne=ksg(p,k==='modus');break
  case 'six12':zeichne=kassette(a,p);break
  case 'gm94':zeichne=gm94(p);break
  case 'rocket':zeichne=rpg(p);break
  default:return
 }
 // Nach jeder Montagebewegung vom festen Sitz aus neu zeichnen.
 const sitz=p.position.clone()
 return g=>{p.position.copy(sitz);zeichne(g)}
}
