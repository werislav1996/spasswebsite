// Die Kontaktgeräusche entstehen einmal beim Freischalten des Audiographen.
// Keine Zufallszahlen der Simulation und keine neuen Quellen pro Einzelkorn.
const hz=32000,tau=2*Math.PI
const glatt=t=>Math.min(1,Math.max(0,t))
const stoss=(t,f,d)=>t<0?0:Math.sin(t*tau*f)*Math.exp(-d*t)

export function trefferBank(ctx,clips){
 let seed=15821
 const rauschen=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 function baue(name,dauer,fn,pegel=.77){
  const b=ctx.createBuffer(1,Math.round(hz*dauer),hz),v=b.getChannelData(0)
  let tief=0,mitte=0,peak=.001
  for(let j=0;j<v.length;j++){
   const n=rauschen()
   tief+=(n-tief)*.044;mitte+=(n-mitte)*.31
   v[j]=Math.tanh(fn(j/hz,n,tief,mitte))*Math.min(1,j/24,(v.length-1-j)/192)
   peak=Math.max(peak,Math.abs(v[j]))
  }
  for(let j=0;j<v.length;j++)v[j]*=pegel/peak
  clips.set(name,b)
 }
 // Die offene Druckwelle ist bereits im Explosionsereignis hörbar. Hier
 // treffen nur Gewebe und lose Beschläge am bestätigten Kontaktpunkt auf.
 for(const [key,bass,knacken,d,breite] of [
  ['kopfSchwer',121,739,39,.06],['kopfPlatz',81,448,26,.16],['sprengTreffer',75,283,23,.22]
 ]){
  const splitter=Array.from({length:9},(_,j)=>[.008+breite*(j+.3*rauschen())/9,256+1460*(.5+.5*rauschen())])
  baue(key,.34,(t,n,tief,mitte)=>{
   let a=(n*.61+mitte+2.3*tief)*Math.exp(-154*t)+.86*stoss(t,knacken,111)
   a+=stoss(t-.003,bass,d)+2.6*tief*Math.exp(-d*t)+.52*stoss(t-.012,bass*1.71,d*1.5)
   for(const [ab,f] of splitter){
    const u=t-ab
    if(u>0&&u<.046)a+=(.36*stoss(u,f,130)+(.85*mitte+.25*n)*Math.exp(-198*u))*(1-ab/breite*.71)
   }
   return a
  })
 }
 baue('helmKontakt',.165,(t,n,tief,mitte)=>.83*stoss(t,521,36)+.41*stoss(t,1462,42)+
   .36*stoss(t-.012,307,41)+(n+mitte+2*tief)*Math.exp(-171*t))
 baue('koerperFall',.37,(t,n,tief,mitte)=>.86*stoss(t,76,21)+.46*stoss(t-.06,127,31)+
   (tief*3+mitte*.7+n*.07)*(Math.exp(-15*t)+.57*Math.exp(-39*Math.abs(t-.068))))
 baue('stoffSchlag',.23,(t,n,tief,mitte)=>.7*stoss(t-.043,157,47)+
   (.94*mitte+tief*1.18+.16*n)*(.43*Math.exp(-34*t)+Math.exp(-63*Math.abs(t-.043))))
 baue('ausglut',.52,(t,n,tief,mitte)=>(n*.16+mitte*.4+tief)*glatt(t/.028)*Math.exp(-7*t),.5)
 let knacks=0
 baue('stoffFeuer',1.87,(t,n,tief,mitte)=>{
  knacks=rauschen()>.9983?1:knacks*.974
  return (tief*1.21+.18*mitte)*(.54+.12*Math.sin(27*t)+.14*Math.sin(17*t))+
    knacks*(n*.46+mitte*.87)
 },.65)
 // Ein kurzer gepresster Vokal und ein offener, in die Ausatmung
 // übergehender Ruf. Drei gedämpfte Formanten formen denselben Kehlpuls.
 for(const offen of [false,true]){
  const resonanz=(f,band)=>{
   const r=Math.exp(-Math.PI*band/hz),a=2*r*Math.cos(tau*f/hz)
   let y=0,z=0
   return x=>{
    const u=x*(1-r)+a*y-r*r*z
    z=y;y=u
    return u
   }
  }
  const mund=resonanz(offen?784:493,103),hals=resonanz(offen?1220:1083,152),nase=resonanz(2590,265)
  let phase=0
  const dauer=offen?.67:.31
  baue(offen?'abwehrRuf':'atemStoss',dauer,(t,n,tief,mitte)=>{
   const u=t/dauer
   const druck=glatt(t/.042)*glatt((1-u)/.54),stimme=glatt((.88-u)*4)
   const f=(offen?159:134)+Math.sin(u**.58*Math.PI)*(offen?114:42)-u*63+3*Math.sin(61*t)
   phase=(phase+f*(1+.065*tief)/hz)%1
   const ton=stimme*(Math.sin(tau*phase)*.22-Math.exp(-41*phase))+
     (.21+.46*u*u)*mitte+.021*n
   return druck*(.45*mund(ton)+.83*hals(ton)+.57*nase(ton)+tief*.045)
  },.66)
 }
}

export function trefferArt(d){
 if(d.material==='shield'||d.material==='visor')return
 if(d.kopfStufe>=3)return 'kopfPlatz'
 if(d.explosive)return 'sprengTreffer'
 if(d.kopfStufe)return 'kopfSchwer'
 if(d.helm)return 'helmKontakt'
}
