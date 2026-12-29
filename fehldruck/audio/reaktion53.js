import {profile} from '../impact-profile.js'

// Je Kontakt laufen höchstens zwei kurze Nahquellen. Die Geräusche sind
// mono, die Ortung bleibt bei spatial() und folgt so auch im Fokus der Welt.
export function bank53(ctx,clips){
 const hz=32000,tau=Math.PI*2
 let seed=531712
 function aufnehmen(name,dauer,quelle){
  const b=ctx.createBuffer(1,Math.round(dauer*hz),hz),pcm=b.getChannelData(0)
  let oben=0,mitte=0,tief=0,peak=.001
  for(let j=0;j<pcm.length;j++){
   const n=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
   oben+=.54*(n-oben);mitte+=.19*(oben-mitte);tief+=.038*(mitte-tief)
   const v=quelle(j/hz,j/pcm.length,n-oben,oben-mitte,mitte-tief,tief)
   pcm[j]=Math.tanh(v)*Math.min(1,j/39,(pcm.length-1-j)/397)
   peak=Math.max(peak,Math.abs(pcm[j]))
  }
  for(let j=0;j<pcm.length;j++)pcm[j]*=.68/peak
  clips.set('r53'+name,b)
 }
 // Geräusch des Stoffes, Schliessen und federnde Teile. Der zweite
 // Anschlag hat je nach Material einen eigenen zeitlichen Versatz.
 for(const [name,dauer,frequenz,ring,rascheln,tiefe,nach] of [
  ['duck',.29,117,.017,1.3,.39,.131],['slip',.198,1147,.73,.54,.26,.059],
  ['taumeln',.39,94,.072,.9,.97,.187],['abfangen',.223,134,.18,.71,.73,.078],
  ['gewebe',.15,267,.06,1.17,.32,.024],['gurt',.236,612,.49,.69,.39,.067],
  ['helm',.195,895,.71,.76,.36,.031],['visier',.25,2461,.73,.99,.08,.052],
  ['platte',.22,381,.86,.85,.67,.042],['garbe',.18,284,.21,1.06,.75,.033],
  ['schwer',.255,133,.47,.96,1.28,.058],['pfeil',.23,331,.91,.44,.23,.037],
  ['weich',.34,69,.07,.87,.87,.144],['hart',.315,177,.28,.59,1.29,.084],
  ['blech',.356,449,.84,.42,.96,.096],['pfütze',.352,317,.15,1.16,.74,.108]
 ])for(let i=0;i<2;i++){
  const f=frequenz*(i?.93:1.05),ab=nach*(i?1.08:.94)
  aufnehmen(name+i,dauer,(t,x,h,o,m,b)=>{
   const p=Math.exp(-t*24),z=t-ab,q=z<0?0:Math.exp(-z*36)
   const stoss=Math.sin(tau*t*83*(1-.31*x))+.48*Math.sin(tau*t*134)
   const resonanz=Math.sin(tau*f*t)+.48*Math.sin(tau*f*1.67*t)+.27*Math.sin(tau*f*.76*t)
   const knistern=(.82*m+.66*o+.21*h)*(1+.54*Math.sin(t*231+3*Math.sin(137*t)))
   const feucht=name==='pfütze'?Math.sin(tau*431*t*(.8+1.11*x))*m:0
   return (p+q*.63)*(tiefe*(stoss*.65+2*b)+ring*resonanz)+
    (p+q+.5*Math.sin(Math.PI*x)**2)*(rascheln*knistern+feucht)
  })
 }
 // Ein einzelner Luftzug, ein abgehackter Bauchreflex und zwei kurze
 // Atemstösse nach längerer Anstrengung. Keine Dauerschleifen.
 for(const [name,dauer,f,anzahl] of [['stoss',.47,124,1],['flach',.57,142,2],['keuchen',.87,94,2]]){
  for(let i=0;i<2;i++){
   let phase=0
   aufnehmen(name+i,dauer,(t,x,h,o,m,b)=>{
    const u=(x*anzahl)%1,offen=Math.sin(Math.PI*u)**.53
    phase+=f*(i?.941:1.084)*(1+.33*offen-.31*x+.08*b)/hz
    const ton=Math.sin(tau*phase)+.51*Math.sin(tau*phase*3)+.26*Math.sin(tau*phase*5)
    const luft=.21*h+.32*o+1.27*m+1.7*b
    return offen*(luft+(name==='stoss'?.55:.18)*ton*(1-u))*(1-.39*x)
   })
  }
 }
}

// Feste Besetzung pro Dienstposten. Die zweite Besetzung spricht
// sämtliche alten Sätze, die erste verwendet die alte PCM-Bank weiter.
export function ruf53(rolle,figur,text,bank){
 const ort=(figur.slot??figur.id)%5
 const suffix=rolle+'/'+text
 const basis='ruf52/'+suffix
 if(ort>=2&&bank.has('ruf53b/'+suffix))return 'ruf53b/'+suffix
 return bank.has(basis)?basis:'ruf53/'+suffix
}
export function kontakt53(d){
 if(d.material==='shield')return
 if(d.material==='visor')return 'visier'
 if(d.material==='plate')return 'platte'
 if(d.helm||d.ort==='helmet')return 'helm'
 if(d.ort==='head'||d.ort==='face')return
 if(d.material==='belt'||d.ort==='vest'||d.ort==='shoulder'||d.ort==='back')return 'gurt'
 if(['bow','compound','harpoon','luchs','nail','rivet','throwing','blade'].includes(d.id))return 'pfeil'
 if(d.explosive||profile[d.id]?.grosskaliber||d.ladung==='slug')return 'schwer'
 if(d.pellets>1||profile[d.id]?.schrot)return 'garbe'
 return 'gewebe'
}
export function fall53(belag){
 return ['metal','glass'].includes(belag)?'blech':belag==='wet'?'pfütze':
  ['paper','filz','earth','snow'].includes(belag)?'weich':'hart'
}
