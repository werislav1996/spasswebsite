// Lokale Monoquellen mit festen Startwerten. Das Mischpult setzt Distanz,
// Raumfilter und Richtung erst am tatsächlichen Kontaktort.
const hz=32000,tau=Math.PI*2
const aus=t=>Math.min(1,Math.max(0,t))
const bogen=(t,a,d)=>aus(t/a)*aus((d-t)/(.46*d))
export function reaktionsbank(ctx,clips){
 let seed=51021
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 function klang(name,d,fn){
  const b=ctx.createBuffer(1,Math.round(hz*d),hz),a=b.getChannelData(0)
  let peak=.00001,w=0,m=0
  for(let i=0;i<a.length;i++){
   const n=noise()
   m+=.36*(n-m);w+=.054*(n-w)
   a[i]=Math.tanh(fn(i/hz,n,m,w))*aus(i/32)*aus((a.length-1-i)/320)
   peak=Math.max(peak,Math.abs(a[i]))
  }
  for(let i=0;i<a.length;i++)a[i]*=.71/peak
  clips.set(name,b)
 }
 // Kurze Ausrufe, Ausatmen und Husten. Eine unregelmässig schliessende
 // Stimmritze speist drei Resonanzen. Der Mund schliesst zum Ende hin.
 for(const [name,d,ton,f1,f2,luft,brueche] of [
  ['kurz',.255,145,560,1390,.42,0],['bauch',.52,106,433,948,.52,0],
  ['ruf',.78,182,751,1460,.23,1],['schreck',.345,171,674,1656,.47,0],
  ['atem',.715,94,467,1190,1.4,0],['husten',.61,128,623,1115,1.3,2],
  ['bein',.437,139,791,1343,.35,0],['arm',.299,173,480,1960,.38,0]
 ])for(let k=0;k<2;k++){
  const f=ton*(k?.907:1.064)
  let phase=.63,last=0
  const z=[0,0,0],alt=[0,0,0],rad=[.986,.981,.965]
  let resonanz=[0,0,0]
  klang('r51'+name+k,d,(t,n,m,w)=>{
   const x=t/d,u=brueche?x*(brueche+1)%1:x
   if(Math.round(t*hz)%64===0){
    const offen=.79+.21*Math.sin(u*Math.PI)
    resonanz=[f1*offen,f2*(k?.94:1.01)*(1+.046*Math.sin(t*19)),k?2430:2770].map((b,j)=>2*rad[j]*Math.cos(tau*b/hz))
   }
   phase=(phase+f*(1.08+.21*Math.sin(u*4.45)+.042*Math.sin(39*t)-.174*x+.059*w)/hz)%1
   const puls=phase<.63?Math.sin(phase*4.987)**2:0
   const atem=(luft+.45*x)*(.19*m+.039*n)
   const antrieb=(puls-last)*17*(name==='atem'?.18:1)+atem
   last=puls
   for(let j=0;j<3;j++){
    const q=antrieb+resonanz[j]*z[j]-rad[j]*rad[j]*alt[j]
    alt[j]=z[j];z[j]=q
   }
   const energie=bogen(u,name==='atem'?.26:.091,1)*(brueche===2?Math.exp(-3.4*u):1-.49*x)
   return energie*((z[0]+.84*z[1]+.45*z[2])*.024+atem*.435)
  })
 }
 const schlag=(t,f,a)=>t<0?0:Math.sin(tau*f*t)*Math.exp(-t*a)
 for(const [name,freq,tiefe,klirr,d] of [
  ['tasche',138,1,.12,.24],['magazin',420,.29,1,.28],['platte',231,.52,.87,.39],
  ['splitter',1970,.09,.72,.22],['holz',122,.71,.13,.32],['wand',86,1,.058,.38],
  ['nach',104,.94,.06,.225],['stoff',246,.26,.085,.138],['riemen',353,.18,.61,.185]
 ]){
  klang('r51'+name,d,(t,n,m,w)=>{
   const a=schlag(t,freq,18)+.47*schlag(t,2.78*freq,29)+.38*schlag(t-.058,1.54*freq,54)
   const b=schlag(t,78,33)+.51*schlag(t-.016,113,33)
   return a*klirr+tiefe*b+(n*.43+m+3*w)*(Math.exp(-t*84)+.39*Math.exp(-Math.abs(t-.055)*103))
  })
 }
 for(const [name,d,niedrig,hoch,folge] of [
  ['verband',.53,.87,.61,3],['ziehen',.49,3.6,.21,2],['knie',.293,2.1,.23,1],
  ['loeschen',.82,.55,.9,5],['nass',.64,2.21,.6,4],['verschluss',.206,.71,.81,2]
 ]){
  klang('r51'+name,d,(t,n,m,w)=>{
   const u=t/d*folge%1,rascheln=(m-w)*hoch+w*niedrig+(n-m)*hoch*.21
   const trenn=name==='verschluss'||name==='verband'?.29*Math.sin(507*t+1.38*Math.sin(117*t)):0
   return bogen(t,.017,d)*(.27+.72*bogen(u,.24,1))*(rascheln*(1+trenn)+
    (name==='nass'?schlag(u,190+97*u,24):name==='knie'?schlag(t,147,16):0))
  })
 }
}
export function schmerzArt(q){
 if(['knee','shin','foot','thigh'].includes(q))return 'bein'
 if(['shoulder','hand','forearm','upperarm'].includes(q))return 'arm'
 return q==='abdomen'||q==='back'?'bauch':'kurz'
}
export function geraeusch(name,d){
 if(name==='teilFall')return d.art
 if(name==='anprall51')return ({metal:'platte',wood:'holz',glass:'splitter'})[d.surface]||'wand'
 if(name==='nachstoss')return 'nach'
 return ({selfCare:'verband',quench:'loeschen',doused:'nass',treat:'verband',bandaged:'verschluss'})[d.action]
}
