// Die zusätzlichen Querungen folgen den MOPUBE-Gleisachsen.
// Die Einlagen reichen vom einen äusseren AV-Strassenrand bis zum
// anderen, einschliesslich Trottoir. Die Teilung ist angenähert.
function uebergang(links,rechts,n,knoten){
  function mitte(x){
    for(let i=2;i<knoten.length;i+=2){
      const a=knoten[i-2],b=knoten[i-1],u=knoten[i],v=knoten[i+1]
      if(x<=u)return b+(v-b)*(x-a)/(u-a)
    }
  }
  const anfang=mitte(links),ende=mitte(rechts)
  const laenge=Math.hypot(rechts-links,ende-anfang),dx=(rechts-links)/laenge,dz=(ende-anfang)/laenge
  const ort=(s,d)=>{
    const x=links+dx*s
    return [x-dz*d,mitte(x)+dx*d]
  }
  function anteil(x,z){
    if(x<links-2.6||x>rechts+2.6)return 0
    const a=x-links,b=z-anfang
    if(Math.abs(b*dx-a*dz)>1.45)return 0
    const s=a*dx+b*dz
    return Math.max(0,Math.min(1,(s+1.7)/1.42,(laenge+1.7-s)/1.42))
  }
  return {n,ort,laenge,anteil,druck:[links,anfang,rechts,ende,2.752]}
}
const hirsch=uebergang(-546.4,-537.4,8,[-569.89,-210.5,-521.9,-232.47])
const feldstrasse=uebergang(-786.24,-783.58,3,[-786.91,-111.02,-785.88,-111.49,
  -784.69,-112.04,-783.98,-112.37,-783.35,-112.66])
const frilo=uebergang(-683.11,-674.36,8,[-687.77,-299.91,-683.12,-298.05,
  -682.85,-297.94,-681.03,-297.24,-678.46,-296.24,-676.34,-295.45,-673.78,-294.49])
const stalden=uebergang(287.75,295.08,6,[282.98,-192.83,288.23,-192.1,294.67,-191.21,298.45,-190.68])
// Die schräg versetzten Stränge an der Silostrasse liegen in derselben
// 100-m-Kachel. Jedes Gleis hat seinen eigenen Verlauf und Auslauf.
const siloNord=uebergang(-1048.4,-1043.72,4,[-1049.42,5.73,-1045.03,3.33,-1040.62,.98])
const siloSued=uebergang(-1045.38,-1040.46,5,[-1046.11,9.38,-1043.69,8.08,-1041.67,7.01,
  -1041.02,6.67,-1032.79,2.41])
const einlagen=[hirsch,feldstrasse,frilo,stalden,siloNord,siloSued]

function anteil(x,z){
  if(x< -1052||x>298||z>14||z< -302||x> -534&&x<285)return 0
  for(const u of einlagen){
    const w=u.anteil(x,z)
    if(w)return w
  }
  return 0
}

// Gummiplatten nach SWISSIMAGE 2024 ©swisstopo. Jeweils vom ersten
// zum letzten sichtbaren Plattenstoss, Schienen nach MOPUBE © Kanton Bern.
// Die Durchfahrt am Krummackerweg liegt noch vor der Strassenverzweigung.
const panels=[
  ...einlagen.map(u=>u.druck),
  [-461.08,-260.90,-450.37,-261.28,2.85],
  [-461.21,-256.80,-448.94,-256.59,2.29],
  [-461.48,-254.75,-446.95,-253.59,2.42],
  [-462.34,-249.77,-444.52,-251.27,1.77],
  [731.40,-118.79,741.02,-120.22,1.92],
  [-500.8,-240.9,-493.2,-243.3,1.84],
  [-493.2,-243.3,-485.5,-245.4,1.84],
  [-485.5,-245.4,-470.79,-248.52,1.84],
  // Huttwilwald, schmaler Weg 187927 über das Gleis 170745.
  [-1581.27,370.52,-1579.53,368.64,2.28],
  // Am Zugang zum Mühleweg ist nur die schräge Querung vermessen.
  // Länge und Belag der Einlage sind aus Gehwegbreite und Winkel modelliert.
  [121.22,-246.15,123.96,-245.13,2.32]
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
  // Höhe der Einlage 22 mm, die Schienen stehen 8 mm vor.
  if(x> -1052&&x< -534||x>285&&x<298)return anteil(x,z)*(.116/.132)
  if(x< -518){
    if(Math.abs(x+1580.4)>3.4||Math.abs(z-369.57)>3.4)return 0
    // Der Waldweg quert das Gleis schräg. Die Enden der Einlagen
    // quer zur Schiene bestimmen, nicht entlang der Kartenachse.
    const u=x+1580.404,v=z-369.575
    if(Math.abs(.734*u+.679*v)>1.21)return 0
    return Math.max(0,Math.min(1,(3.17-Math.abs(.679*u-.734*v))/1.25))
  }
  if(x>744||z< -264||z> -115||x> -440&&x<729&&Math.abs(x-122.59)>3.4)return 0
  let weight=0
  for(const [l,a,r,b] of panels){
    if(x<l-2||x>r+2||Math.abs(z-a-(b-a)*(x-l)/(r-l))>1.21)continue
    weight=Math.max(weight,Math.min(1,(x-l+2)/1.35,(r+2-x)/1.35))
  }
  return weight
}

export function gleisrampe(lower){
  // Das 11 cm hohe Trottoir der Hirschmattstrasse vor den Platten absenken.
  lower(...hirsch.ort(5.7,0),...hirsch.ort(hirsch.laenge,0),.004,2.63,1.85)
}

export function unterPlatte(x,z){
  return anteil(x,z)===1
}

export function einlage(cell,height){
  const gummi=[],fuge=[]
  for(const teil of einlagen){
    const [x,z]=teil.druck
    if(Math.floor(x/100)*100!==cell.ox||Math.floor(z/100)*100!==cell.oz)continue
    if(cell.items.some(p=>p.kind==='rail'&&teil.anteil(p.x,p.z)===1))platten(teil,height,gummi,fuge)
  }
  return {gummi,fuge}
}

function platten({ort,n,laenge},height,gummi,fuge){
  const quad=(out,a,b,c,d)=>out.push(...a,...b,...d,...b,...c,...d)
  // Kurze Felder mit geschlossenen Stirnseiten. Raster anstelle
  // flacher Bretter, damit die Quer- und Längsneigung erhalten bleibt.
  // Je 69 mm von der Innenkante beider Schienen für den Spurkranz.
  function feld(out,l,r,a,b,h){
    const n=Math.ceil((r-l)/.14),m=Math.ceil((b-a)/.14)
    const at=(i,j)=>{
      const [x,z]=ort(l+(r-l)*i/n,a+(b-a)*j/m)
      return [x,height(x,z)+h,z]
    }
    const unten=([x,y,z])=>[x,y-.081,z]
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const A=at(i,j),B=at(i,j+1),C=at(i+1,j+1),D=at(i+1,j)
      quad(out,A,B,C,D)
      if(!i)quad(out,A,unten(A),unten(B),B)
      if(i===n-1)quad(out,C,unten(C),unten(D),D)
      if(!j)quad(out,D,unten(D),unten(A),A)
      if(j===m-1)quad(out,B,unten(B),unten(C),C)
    }
  }
  const w=laenge/n
  for(let i=0;i<n;i++){
    for(const [a,b]of [[-1.376,-.806],[-.648,.648],[.806,1.376]]){
      feld(gummi,i*w+.009,(i+1)*w-.009,a,b,.022)
      if(i)feld(fuge,i*w-.011,i*w+.011,a,b,.017)
    }
  }
  for(const s of [-1,1])feld(fuge,0,laenge,.727*s-.081,.727*s+.081,.019)
}
