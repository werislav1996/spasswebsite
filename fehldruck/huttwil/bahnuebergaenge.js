// Gummiplatten nach SWISSIMAGE 2024 ©swisstopo. Jeweils vom ersten
// zum letzten sichtbaren Plattenstoss, Schienen nach MOPUBE © Kanton Bern.
// Die Durchfahrt am Krummackerweg liegt noch vor der Strassenverzweigung.
const panels=[
  [-461.08,-260.90,-450.37,-261.28,2.85],
  [-461.21,-256.80,-448.94,-256.59,2.29],
  [-461.48,-254.75,-446.95,-253.59,2.42],
  [-462.34,-249.77,-444.52,-251.27,1.77],
  [731.40,-118.79,741.02,-120.22,1.92],
  [-500.8,-240.9,-493.2,-243.3,1.84],
  [-493.2,-243.3,-485.5,-245.4,1.84],
  [-485.5,-245.4,-470.79,-248.52,1.84]
]

// Quer zur Bahn sind die Platten mit dem Asphalt bündig. Die Schienen
// werden weiter aus den echten Gleisachsen aufgebaut, nicht doppelt gemalt.
export function paintPanels(ctx,x,z,span){
  for(const [l,a,r,b,w] of panels){
    if(r<x||l>x+span||b>z+span+2||a<z-2)continue
    const len=Math.hypot(r-l,b-a)
    ctx.save()
    ctx.translate(l,a)
    ctx.rotate(Math.atan2(b-a,r-l))
    ctx.fillStyle='#414851'
    ctx.fillRect(-.03,-1.52,len+.06,3.04)
    ctx.fillStyle='#343538'
    ctx.fillRect(0,-w/2,len,w)
    ctx.fillStyle='#242728'
    for(const d of [-.755,.755])ctx.fillRect(0,d-.103,len,.206)
    const n=Math.ceil(len/1.39)
    for(let j=0;j<=n;j++)ctx.fillRect(len*j/n-.016,-w/2,.032,w)
    ctx.restore()
  }
}

// Faktor 1 auf den Gummiplatten, danach kurzer Auslauf im Schotter.
// Die Langenthalstrasse quert zudem ein schräg auslaufendes Abstellgleis.
export function embedded(x,z){
  if(x< -518||x>744||z< -264||z> -115||x> -440&&x<729)return 0
  let weight=0
  for(const [l,a,r,b] of panels){
    if(x<l-2||x>r+2||Math.abs(z-a-(b-a)*(x-l)/(r-l))>1.21)continue
    weight=Math.max(weight,Math.min(1,(x-l+2)/1.35,(r+2-x)/1.35))
  }
  return weight
}
