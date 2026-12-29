// Kurze örtliche Nachgeräusche. Die Quelle bleibt an der getroffenen
// Figur, die Position und der Abstand werden im Web-Audio-Mischer bestimmt.
export function kontakt55(d){
 if(!d.id||!d.ort||d.ladung==='soft'||d.material==='shield')return
 if(d.material==='visor')return 'glasrand'
 if(d.material==='plate')return 'keramik'
 if(d.helm||d.ort==='helmet')return 'helmrand'
 if(d.explosive)return 'druck'
 if(d.pellets>1)return 'koerner'
 if(d.ort==='hand'||d.ort==='forearm')return 'griff'
 if(d.zone==='leg')return 'schoner'
 if(d.ort==='abdomen'||d.ort==='back')return 'polster'
 return 'tasche'
}
export function fall55(art){
 switch(art){
  case 'wet':return 'wasser'
  case 'wood':return 'dielen'
  case 'metal':case 'glass':return 'rost'
  case 'snow':case 'earth':case 'filz':case 'paper':return 'boden'
  default:return 'stein'
 }
}
export const hilfe55=action=>({
 selfCare:'binde',treat:'binde',bandaged:'klett',quench:'klopfen',doused:'dampf'
})[action]
export function atem55(e,art){
 if(art==='husten'&&e.burn?.stark)return 'rauch'
 if(e.impact?.spuren?.length>1&&['atem','flach','stoss','keuchen','zittern','ausatmen'].includes(art))return 'luft'
}
// Resonanzen und zeitlich versetzte Anschläge. Jeder Take bekommt
// eigenes Rauschen, einen eigenen Ausklang und einen anderen Kontaktabstand.
const koerper=[
 // Ort, Sekunden, Resonanz in Hz, Ausschwingrate, hell, tief, Reibung, Echo
 ['glasrand',.31,3120,30,.77,.04,.27,.037],
 ['keramik',.23,830,46,.56,.23,.7,.014],
 ['helmrand',.32,621,17,.68,.21,.35,.056],
 ['druck',.42,90,15,.21,1.33,.31,.14],
 ['koerner',.185,1920,69,.24,.11,.97,.019],
 ['griff',.225,451,35,.35,.22,.63,.087],
 ['schoner',.28,238,20,.47,.46,.51,.059],
 ['polster',.285,108,29,.11,.91,.73,.067],
 ['tasche',.247,1249,37,.19,.29,1.25,.049],
 ['wasser',.43,491,28,.15,.39,1.32,.134],
 ['dielen',.52,167,13,.61,.72,.41,.09],
 ['rost',.49,371,10,.73,.36,.48,.112],
 ['boden',.476,108,26,.08,.83,.54,.136],
 ['stein',.407,317,27,.37,1.2,.64,.072]
]
const stoff=[['binde',.55,42,2],['klett',.314,117,1],['klopfen',.49,25,3],['dampf',.64,16,1]]
const atem=[['rauch',.754,159,2],['luft',.928,99,1]]
export const farben55=[...koerper,...stoff,...atem].map(q=>q[0])
export function bank55(ctx,clips){
 const hz=32000,tau=2*Math.PI
 let seed=559837
 function nehmen(art,dauer,quelle){
  for(let i=0;i<4;i++){
   const f=[1,.926,1.073,.973][i],ab=[.91,1.21,1.04,.83][i]
   const b=ctx.createBuffer(1,Math.round(hz*dauer*ab**.29),hz),x=b.getChannelData(0)
   let a=0,m=0,tief=0,peak=.001
   for(let j=0;j<x.length;j++){
    const r=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1
    a+=.63*(r-a);m+=.176*(a-m);tief+=.041*(m-tief)
    const y=quelle(j/hz,j/x.length,f,ab,r-a,a-m,m-tief,tief)
    x[j]=Math.tanh(y)*Math.min(1,j/28,(x.length-j-1)/461)
    peak=Math.max(peak,Math.abs(x[j]))
   }
   for(let j=0;j<x.length;j++)x[j]*=.61/peak
   clips.set('r55'+art+i,b)
  }
 }
 for(const [art,dauer,hz0,rate,hell,tief,rau,abstand] of koerper){
  nehmen(art,dauer,(t,u,f,ab,h,o,m,b)=>{
   const z=t-abstand*ab
   const schlag=Math.exp(-t*rate),nach=z<0?0:Math.exp(-z*rate*1.33)
   const ton=t*tau*hz0*f
   const rand=Math.sin(ton)+.52*Math.sin(ton*1.53)+.27*Math.sin(ton*2.74)
   const kern=Math.sin(tau*t*f*(95-32*u))+1.47*b
   const breit=.51*h+.81*o+.64*m
   const rieseln=art==='koerner'||art==='glasrand'?Math.sin((ton*.027)+Math.sin(t*175))**8:0
   const spritzer=art==='wasser'?.47*Math.sin(ton*(.64+1.11*u))*m*Math.sin(Math.PI*u):0
   return (schlag+.52*nach)*(hell*rand+tief*kern)+spritzer+
    rau*(breit*(schlag+.7*nach)+(.32+rieseln)*o*(1-u)**2)
  })
 }
 for(const [art,dauer,rate,pulse] of stoff){
  nehmen(art,dauer,(t,u,f,ab,h,o,m,b)=>{
   const v=u*pulse%1,zug=Math.sin(Math.PI*v)
   const rippe=Math.sin(tau*rate*t*ab+2*Math.sin(47*t))**4
   if(art==='klopfen')return (1-.32*u)*Math.exp(-7*v)*(2.1*b+.71*Math.sin(tau*145*t*f)+1.53*m+.72*o)
   if(art==='dampf')return (h+.36*o+.65*m)*Math.min(1,u*13)*(1-u)**1.7*(.71+.31*rippe)
   if(art==='klett')return (rippe**2+.12)*(.71*h+o+.55*m)*zug
   return (.3*o+m+b)*zug**1.41*(.52+.66*rippe)
  })
 }
 for(const [art,dauer,hz0,pulse] of atem){
  nehmen(art,dauer,(t,u,f,ab,h,o,m,b)=>{
   const v=u*pulse%1
   const zittern=.03*Math.sin(47*t*ab)
   const offen=Math.sin(Math.PI*v)**.68
   const phase=tau*hz0*f*t*(1.13-.21*u)+zittern
   const stimme=Math.sin(phase)+.31*Math.sin(phase*3)+.23*Math.sin(phase*5)
   const wind=.43*o+1.43*m+1.18*b+.07*h
   return art==='rauch'?offen*(1-v)**2*(wind+.49*stimme)*(1-.63*u):
    offen*(wind+.19*stimme*(1-u))*(.48+.17*Math.sin(24*t*ab))
  })
 }
}
