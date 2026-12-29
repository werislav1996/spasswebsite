// Die zweite Kammer des LeMat hat eine unabhängige Bilanz. Eine
// Feuerartenwahl allein darf keine Schrotpatrone erzeugen oder entfernen.
export const zentral=g=>g.id==='lemat'&&g.alt
// Vor dem ersten Ziehen eines voreingestellten Paars ist der linke
// Schrotlauf noch nicht bestückt. Das Waffenrad zeigt ihn bereits an.
export const handVorrat=(g,hand,schrot=zentral(g))=>schrot?(hand==='L'?g.leftSchrot??0:g.schrot):(hand==='L'?g.left:g.mag)
export const zentralProfil=Object.freeze({pellets:8,damage:13,spread:.096,range:18,rate:.63,kick:9.5,settle:.31})
export function zentralPlan(g,t){
 if(g.akimbo){
  const hands=['R','L'].filter(h=>!handVorrat(g,h)).slice(0,g.schrotReserve)
  if(!hands.length)return null
  const marks=[]
  hands.forEach((h,j)=>{
   for(const [v,k] of [[.1,'open'],[.27,'grip'],[1.04,'shell'],[1.3,'latch']])marks.push([1.45*j+v,k,h])
  })
  const duration=1.45*hands.length
  marks.push([duration,'ready'])
  return {id:g.id,kind:'zentral',initial:g.mag,initialLeft:g.left,initialReserve:g.reserve,initialSchrot:g.schrotReserve,
   initialSpent:g.spent,initialLeftSpent:g.leftSpent,schrotRechts:g.schrot,schrotLinks:g.leftSchrot,
   start:t,empty:true,closing:false,at:0,duration,hands,marks}
 }
 if(g.schrot||!g.schrotReserve)return null
 return {id:g.id,kind:'zentral',initial:g.mag,initialLeft:g.left,initialReserve:g.reserve,initialSchrot:g.schrotReserve,
  ...(g.spent?{initialSpent:g.spent}:{}),...(g.leftSpent?{initialLeftSpent:g.leftSpent}:{}),start:t,empty:true,closing:false,at:0,duration:1.45,
  marks:[[.1,'open'],[.27,'grip'],[1.04,'shell'],[1.3,'latch'],[1.45,'ready']]}
}
export const wechselrohre=g=>g.id==='neostead'&&g.alt
// Vor dem Laden die tatsächlich verfügbaren Sorten auf beide Röhren
// verteilen. Beim Abbruch wurden nur die erreichten Marken abgebucht.
export function rohrfolge(g,platz,vorrat){
 const a=g.selected,b=a==='normal'?'slug':'normal'
 let n=vorrat(g,a),m=vorrat(g,b)
 const folge=[]
 for(let i=0;i<platz&&(n||m);i++){
  if(n&&(!m||(g.mag+i)%2===0)){folge.push(a);n--}
  else {folge.push(b);m--}
 }
 return folge
}
export const salvoLeer=g=>zentral(g)?!g.schrot:g.mag<(g.id==='tkb059'?3:1)

// Die erste Kammer ist links unten. Bei der COP wird die jeweils letzte
// noch gefüllte Kammer ausgelöst. Das Visier bleibt über der Blockmitte.
export function laufversatz(g,hand='R'){
 if(g.id==='cop357'){
  const i=Math.max(0,handVorrat(g,hand)-1)
  return [(i%2?1:-1)*.01,i>1?-.01:.01]
 }
 return [0,zentral(g)?.032:0]
}

// Kennlinie in Welt-Einheiten. Die Strecke ist das Integral des Tempos,
// damit verschiedene Bildraten dieselbe Position liefern.
export const schubzeit=.45
export function gyroTempo(t){
 return 16+106*Math.min(t,schubzeit)
}
export function gyroWeg(t){
 const u=Math.min(t,schubzeit)
 return 16*u+53*u*u+gyroTempo(t)*(t-u)
}
export const gyroFaktor=d=>.31+.69*Math.min(1,d/gyroWeg(schubzeit))
