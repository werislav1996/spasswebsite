// Kleine, ortsfeste Nachgeräusche. Ein Kontakt kann höchstens eine
// zusätzliche Schicht wählen. Die Waffe liefert ihre bestehende Klangkurve.
export function kontakt56(d){
 if(!d.id||!d.ort||d.ladung==='soft'||d.material==='shield')return
 if(d.material==='visor')return 'scheibensteg'
 if(d.material==='plate')return 'weste'
 if(d.helm||d.ort==='helmet')return 'kinnriemen'
 if(d.explosive)return 'beschlag'
 if(d.pellets>1)return 'streuung'
 if(d.ort==='shoulder'||d.ort==='upperarm')return 'schulter'
 if(d.ort==='hand'||d.ort==='forearm')return 'handschuh'
 if(d.weight>=.65||d.ladung==='slug')return 'ausriss'
}
export function fall56(mat){
 switch(mat){
  case 'wood':return 'holzfuge'
  case 'wet':return 'pfütze'
  case 'metal':case 'glass':return 'gitter'
  case 'snow':case 'filz':case 'earth':case 'paper':return 'streu'
  default:return 'beton'
 }
}
const hilfe={hold:'andrücken',selfCare:'abrollen',treat:'gaze',bandaged:'knoten',quench:'ärmel',doused:'zischen'}
export function bewegung56(name,d){
 if(name==='hilfe51')return hilfe[d.action]
 if(name==='teilFall'){
  if(d.art==='tasche'||d.art==='fetzen')return 'beutel'
  if(d.art==='magazin'||d.art==='platte')return 'magazinfuss'
 }
}
export function atem56(e,art){
 if(art==='husten'&&e.burn?.stark&&e.russ?.stufe>=2)return 'rauchstoss'
 if(!['atem','stoss','flach','ausatmen','keuchen','zittern'].includes(art))return
 if(e.blut51?.stellen54?.length>1)return 'doppelatem'
 if(e.wundSeit52!=null&&(e.impact?.posture==='crawl'||e.rescuedBy!=null||art==='keuchen'))return 'anstrengung'
}

// Grundfrequenz, Abklingrate, Metallanteil, Reibung und Folgeanschlag.
// Die Impulsfolge variiert mit Material und der Dauer des Kontakts.
const anschlag=[
 ['scheibensteg',.287,2269,24,.73,.23,.038],
 ['weste',.223,394,28,.2,.91,.077],
 ['kinnriemen',.264,916,34,.46,.65,.128],
 ['beschlag',.402,216,14,.54,.85,.152],
 ['streuung',.182,1677,48,.11,1.26,.029],
 ['schulter',.245,264,25,.09,.65,.102],
 ['handschuh',.146,744,42,.08,.89,.054],
 ['ausriss',.287,115,23,.02,1.84,.086],
 ['holzfuge',.473,192,10,.41,.41,.192],
 ['pfütze',.409,1014,19,.05,2.25,.084],
 ['gitter',.495,573,9,.79,.38,.122],
 ['streu',.372,328,16,.02,1.63,.19],
 ['beton',.319,111,14,.18,.65,.099],
 ['beutel',.274,109,19,.06,.92,.132],
 ['magazinfuss',.314,1373,31,.62,.45,.117],
 ['abbruch',.135,1824,61,.19,1.78,.072]
]
const gewebe=[
 ['andrücken',.291,1,47,.26],['abrollen',.647,3,82,.36],
 ['gaze',.538,2,26,.52],['knoten',.372,2,148,.68],
 ['ärmel',.691,4,62,.19],['zischen',.786,1,10,.83]
]
const atem=[['rauchstoss',.738,117,3,.68],['doppelatem',.861,158,2,.54],['anstrengung',.893,96,1,.32]]
export const farben56=[...anschlag,...gewebe,...atem].map(q=>q[0])
export function bank56(ctx,clips){
 const hz=32000,tau=2*Math.PI
 function quelle(name,dauer,kurve){
  for(let i=0;i<4;i++){
   // Vier verschiedene Rauschfolgen, Resonanzen und Anschlagabstände.
   let seed=(56309+i*137+farben56.indexOf(name)*4117)>>>0
   const f=[.979,1.116,.893,1.031][i],ab=[.87,1.23,1.04,.95][i]
   const b=ctx.createBuffer(1,Math.round(hz*dauer*(.65+.35*ab)),hz),x=b.getChannelData(0)
   let tief=0,mitte=0,hoch=0,peak=.0001
   for(let j=0;j<x.length;j++){
    const r=(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1
    tief+=.034*(r-tief);mitte+=.235*(r-mitte);hoch+=.56*(r-hoch)
    const y=kurve(j/hz,j/x.length,ab,f,tief,mitte-tief,hoch-mitte,r-hoch)
    x[j]=Math.tanh(y)*Math.min(1,j/34,(x.length-j-1)/383)
    peak=Math.max(peak,Math.abs(x[j]))
   }
   for(let j=0;j<x.length;j++)x[j]*=.62/peak
   clips.set('r56'+name+i,b)
  }
 }
 for(const [name,dauer,ton,rate,metall,reib,abstand] of anschlag){
  quelle(name,dauer,(t,u,ab,f,l,m,h,z)=>{
   const k=t-abstand*ab,a=Math.exp(-rate*t),b=k<0?0:Math.exp(-rate*k*1.21)
   const p=t*tau*ton*f,g=metall*(Math.sin(p)+.49*Math.sin(p*2.17)+.28*Math.sin(p*3.76))
   const n=name==='pfütze'?h+m+.13*Math.sin((1+u)*p*.71):name==='streu'?m+z*.71:m+.54*h+.1*z
   const dumpf=(1-metall)*(.46*Math.sin(t*tau*f*(129-56*u))+l*2)
   const streu=name==='streuung'?Math.max(0,Math.cos(t*177*ab))**3:0
   return (a+.57*b)*(g+dumpf+n*reib)+streu*(1-u)*z+.42*reib*h*(1-u)**3
  })
 }
 for(const [name,dauer,impulse,rau,hell] of gewebe){
  quelle(name,dauer,(t,u,ab,f,l,m,h,z)=>{
   const zug=(u*impulse)%1,griff=Math.sin(zug*Math.PI)**1.65
   const knick=.54+.46*Math.sin(tau*t*rau*f+.8*Math.sin(12*ab*t))
   const stoff=(m+l*.48)*(1-hell)+(h+.48*z)*hell
   return stoff*griff*(.5+.65*knick)*(1-.38*u)+(name==='ärmel'?1.2*l*(1-zug)**4:0)
  })
 }
 for(const [name,dauer,ton,impulse,luft] of atem){
  quelle(name,dauer,(t,u,ab,f,l,m,h)=>{
   const at=(u*impulse)%1,p=tau*t*ton*f*(1.11-.087*u+.006*Math.sin(23*t*ab))
   const stimme=Math.sin(p)*.18+.55*Math.sin(3*p)+.29*Math.sin(7*p+.16)
   const contour=Math.sin(Math.PI*at)**.67*(1-.56*at)
   return ((1-luft)*stimme+luft*(l+2*m+.52*h))*contour
  })
 }
}
