// Eine Patrone gehört immer genau einer Zuführung oder der Reserve. Die
// vorhandenen rounds-Listen bleiben die einzige Quelle für ihre Sorte.
// Bei der Judge merkt sich die Bitmaske auch Lücken mitten in der Trommel.
// Bei der Snake stehen erst die Patronen im linken, dann die im rechten
// Magazin. "left" bleibt dadurch für die zweite Hand reserviert.
import {roundsOf,setRounds,addReserve,reserveOf,bank,limit} from './munition.js'
import {capacity} from './ausruestung.js'
import {belegung128} from './arsenal128.js'

// Platz für die bei einer Sortenwahl entnommenen Serienpatronen.
export const reserve128={judge:35,axe:32,nitro:12,rsh12:32}
export const zwilling128=id=>id==='snake'||id==='af2011'||id==='nitro'
export function belegungGeaendert128(id,vor,nach){
 return belegung128[id]?.some(key=>vor[key]!==nach[key])
}
const wahl=(g,i,k=g.selected)=>{
 const key=belegung128[g.id]?.[i]
 return key&&g[key]&&g[key]!=='standard'?g[key]:k
}
const achse=left=>left?'chamberLeft128':'chamber128'
const maske=left=>left?'liveLeft128':'live128'
export function kammern128(g,left=false){
 const patronen=roundsOf(g,left),kammern=Array(5).fill(null)
 const mask=g[maske(left)]??(1<<patronen.length)-1
 for(let j=0;j<5;j++){
  const i=((g[achse(left)]||0)+j)%5
  if(mask&(1<<i))kammern[i]=patronen.shift()??null
 }
 return kammern
}
function trommel(g,kammern,left,start){
 const patronen=[]
 let mask=0,erste=0
 for(let j=0;j<5;j++){
  const i=(start+j)%5
  if(!kammern[i])continue
  if(!mask)erste=i
  mask|=1<<i
  patronen.push(kammern[i])
 }
 setRounds(g,patronen,left)
 g[maske(left)]=mask;g[achse(left)]=erste
}
export function drehen128(g,left=false,schuss=false){
 const sitze=kammern128(g,left),i=g[achse(left)]||0
 if(schuss)sitze[i]=null
 trommel(g,sitze,left,i+1)
}
export function seiten128(g,left=false){
 const n=left?g.left:g.mag,patronen=left?g.leftRounds:g.rounds
 const l=g.id==='snake'?g.links128??Math.floor(n/2):Math.floor(n/2)
 return [l,n-l].map((anzahl,i)=>({n:anzahl,load:anzahl?patronen?.[i?l:0]??'normal':wahl(g,i)}))
}
function magazine(g,seiten,next=g.next128){
 setRounds(g,seiten.flatMap(({n,load})=>Array(n).fill(load)))
 g.links128=seiten[0].n;g.next128=next??0
}
export function abwerfen128(g,i){
 const seiten=seiten128(g),rest=seiten[i].n
 seiten[i].n=0
 magazine(g,seiten)
 return rest
}
// Beim schnellen Wechsel fällt der Inhalt des alten Magazins weg.
// Auch für das zweite muss danach noch Ersatz vorhanden sein.
export function schnell128(g,folge){
 const probe={...g,stock:{...g.stock}}
 return folge.every(i=>{
  abwerfen128(probe,i)
  return laden128(probe,false,i)
 })
}
export function kuerzen128(g){
 const seiten=seiten128(g),cap=capacity(g)/2
 for(const s of seiten)if(s.n>cap){
  addReserve(g,s.load,s.n-cap);s.n=cap
 }
 magazine(g,seiten)
}
export function entnehmen128(g,k,max,left){
 let n=0
 if(g.id==='judge'){
  const sitze=kammern128(g,left)
  for(let i=0;i<5&&n<max;i++)if(sitze[i]===k){sitze[i]=null;n++}
  trommel(g,sitze,left,g[achse(left)]||0)
 }else if(!left){
  const seiten=seiten128(g)
  for(const seite of seiten)if(seite.load===k){
   const m=Math.min(max-n,seite.n)
   n+=m;seite.n-=m
  }
  magazine(g,seiten)
 }
 return n
}
export function laeufe128(g,left=false){
 const seiten=seiten128(g,left)
 const start=g.id==='snake'&&g.next128?1:0
 const folge=[start,1-start].filter(i=>seiten[i].n)
 if(g.id!=='af2011'&&!['both','dualauto','burst'].includes(g.fireMode))folge.length=Math.min(folge.length,1)
 return folge.map(lauf=>({lauf,load:seiten[lauf].load}))
}
export function abzug128(g,folge){
 const seiten=seiten128(g)
 for(const {lauf} of folge)seiten[lauf].n--
 magazine(g,seiten,1-folge[0].lauf)
}
export function wechseln128(g,left,k){
 if(g.id==='judge')return kammern128(g,left).some((wert,i)=>wert&&wert!==wahl(g,i,k))
 if(g.id==='snake')return seiten128(g).some((s,i)=>s.n&&s.load!==wahl(g,i,k))
 return roundsOf(g,left).some(v=>v!==k)
}
// Auch die Vorschau rechnet mit den wirklichen Vorräten. Bei leerem Fach
// oder vollem Rückgabefach bleibt die bisherige Ladung unberührt.
function umtausch(g,alt,n,neu,cap){
 const behalten=alt===neu?n:0
 const zufuhr=Math.min(cap-behalten,reserveOf(g,neu))
 if(!zufuhr)return 0
 if(n&&!behalten){
  const max=bank(g,alt)==='reserve'?reserve128[g.id]??capacity({id:g.id})*5:limit(g.id,alt)
  if(reserveOf(g,alt)+n>max)return 0
  addReserve(g,alt,n)
 }
 addReserve(g,neu,-zufuhr)
 return behalten+zufuhr
}
export function laden128(g,left,i){
 const neu=wahl(g,i)
 if(g.id==='judge'){
  const sitze=kammern128(g,left),alt=sitze[i]
  if(!umtausch(g,alt,+!!alt,neu,1))return false
  sitze[i]=neu
  trommel(g,sitze,left,g[achse(left)]||0)
 }else if(g.id==='snake'){
  const seiten=seiten128(g),alt=seiten[i]
  const n=umtausch(g,alt.load,alt.n,neu,capacity(g)/2)
  if(!n)return false
  seiten[i]={n,load:neu}
  magazine(g,seiten)
 }else{
  // Nitro: Der rechte Lauf bleibt beim Nachladen nach einem Einzelschuss
  // belegt. Eine volle Patrone im linken Lauf kommt zurück in die Reserve.
  const liste=[...Array(2-g.mag).fill(null),...roundsOf(g)],alt=liste[i]
  if(!umtausch(g,alt,+!!alt,neu,1))return false
  liste[i]=neu
  setRounds(g,liste.filter(Boolean))
 }
 return true
}
export function bestuecken128(g){
 if(!belegung128[g.id]?.some(k=>g[k]&&g[k]!=='standard'))return
 for(const left of g.akimbo&&g.leftLoaded?[false,true]:[false])
  for(const [i] of belegung128[g.id].entries())laden128(g,left,i)
}
// Die Probe legt nur Reihenfolge und Zeitmarken fest. Erst die echte
// Einrastmarke bucht den Wechsel. Wegstecken davor kostet keine Patrone.
export function ladeplan128(g,spec,marks){
 const probe={...g,stock:{...g.stock}},links=g.akimbo&&g.left===0&&g.mag!==0
 const plan=[]
 for(const hand of g.akimbo?(links?['L','R']:['R','L']):['R']){
  const reihe=g.id==='judge'?[0,1,2,3,4]:g.id==='nitro'?[1,0]:[0,1]
  const plaetze=reihe.filter(i=>laden128(probe,hand==='L',i))
  if(plaetze.length)plan.push({hand,plaetze})
 }
 if(!plan.length)return
 const basis=!g.mag||g.akimbo&&!g.left?spec.empty:spec.tactical
 if(g.id==='snake'){
  const seiten128=plan[0].plaetze,len=basis*(seiten128.length===1?.59:.5)
  seiten128.forEach((i,j)=>{
   for(const [f,aktion] of [[.1,'grip'],[.2,'unlatch'],[.32,'out'],[.62,'insert'],[.69,'lock'],[.86,'slide']]){
    if(aktion==='slide'&&g.mag)continue
    marks.push([(j+f)*len,aktion,'R',i])
   }
  })
  return {duration:seiten128.length*len,seiten128}
 }
 if(g.id==='nitro'){
  marks.push([.13*basis,'open'],[.25*basis,'eject'])
  plan[0].plaetze.forEach((i,j)=>marks.push([(j?.71:.48)*basis,'shell','R',i]))
  marks.push([.9*basis,'latch'])
  return {duration:basis}
 }
 const schnell=g.zubehoer==='speedloader',anzahl=Math.max(...plan.map(p=>p.plaetze.length))
 const len=schnell?1.52:.73+(spec.empty-.73)*anzahl/5
 plan.forEach(({hand,plaetze},j)=>{
  const start=len*j
  marks.push([start+.1,'open',hand],[start+.27,'grip',hand],[start+.31,'eject',hand])
  plaetze.forEach((i,n)=>marks.push([start+(schnell?.94+n*.006:.41+(len-.73)*(n+1)/plaetze.length),'shell',hand,i]))
  marks.push([start+len-.14,'latch',hand])
 })
 return {duration:len*plan.length,...(g.akimbo?{hands:plan.map(p=>p.hand)}:{})}
}
