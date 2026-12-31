import {gleisrampe} from './bahnuebergaenge.js'
import {absenkungen} from './ausfallstrassen.js'
import {zebraAxes} from './roadpaint.js'

// swissALTI3D enthält unter den Brücken das Bachbett bzw. den Einschnitt.
// Strassenachse und Widerlager aus der AV des Kantons Bern und SWISSIMAGE,
// Längsprofil aus freien Punkten auf dem Deck in swissSURFACE3D ©swisstopo.
// x,z, Richtung, Anfang/Ende auf der Achse, Halbbreite, Höhe an beiden Enden.
const bridges=[
  [291.2,-201,.0642,-.9979,-6,8,4.75,1.03,.36],        // Staldenstrasse
  [-36.5,-338.1,-.1956,.9807,-5,7,5.65,-6.42,-6.48],  // Sonneggstrasse mit Trottoir
  [-722.7,-505.2,.4234,-.9059,-4,10,3.9,-18.84,-17.86], // Friloweg
  [889.3,254.6,.916,-.401,-5,5,3.28,13.82,14.43],     // Rüttistaldenstrasse
  [704.7,7.8,-.5092,.8607,-6,4,3,7.32,7.39]          // Krummackerweg
  // Die sieben westlichen Brücken haben eigene Decks in westbruecken.js.
]

const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const key=(x,z)=>Math.floor(x/32)*1024+Math.floor(z/32)

// Bei der Terrainerzeugung werden pro Stützpunkt auch die vier Nachbarn
// abgetastet. Den zugehörigen Ausschnitt erst beim Zellwechsel neu suchen.
function regional(height,cells){
  let last=NaN,patch
  return (x,z)=>{
    const k=key(x,z)
    if(k!==last){last=k;patch=cells.get(k)}
    return patch?patch(x,z):height(x,z)
  }
}

export function bridgeLevel(height,sampler){
  const cells=new Map()
  for(const [x,z,dx,dz,start,end,width,from,to,step=1] of bridges){
    const margin=step*2
    const reach=Math.ceil((Math.max(-start,end)+width+2*margin)/step)
    const x0=(Math.floor(x/step)-reach)*step,z0=(Math.floor(z/step)-reach)*step
    const w=2*reach+2,patch=new Float32Array(w*w)
    for(let i=0;i<patch.length;i++){
      const a=x0+i%w*step,b=z0+Math.floor(i/w)*step
      const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
      const deck=from+(to-from)*clamp((u-start)/(end-start))
      const blend=smooth(1+(width-Math.abs(v))/margin)*smooth(1+Math.min(u-start,end-u)/margin)
      const old=height(a,b)
      patch[i]=old+blend*Math.max(0,deck-old)
    }
    const sample=sampler(height,x0,z0,w,w,patch,step)
    for(let i=Math.floor(x0/32);i<=Math.floor((x0+w*step)/32);i++)
      for(let j=Math.floor(z0/32);j<=Math.floor((z0+w*step)/32);j++)cells.set(i*1024+j,sample)
  }
  return regional(height,cells)
}

// Gemeinsame Kanten von Gewässer und Fahrbahn bzw. Trottoir aus der AV.
// Die Geländerform und der Pfostenabstand sind für das Spiel angenähert.
const parapets=[
  [288.18,-202.49,288.04,-197.01],[294.77,-199.04,295.01,-204.51],
  [-39.26,-339.99,-40.24,-335.55],[-33.4,-332.47,-32.57,-336.8,.11],
  [-722.78,-511.84,-725.49,-504.31],[-720.82,-502.01,-717.25,-510.52],
  [883.61,253.94,889.48,250.93],[889.43,258.16,894.55,255.76],
  [705.7,3.21,703.35,7],[706.21,8.88,708.53,4.99]
]

export function bridgeRails({kit,ground},base){
  for(const [x,z,u,v,h=0] of parapets){
    const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
    const from=base(x,z)+h,slope=(base(u,v)+h-from)/length
    const point=(t,y)=>[x+t*dx,from+t*slope+y,z+t*dz]
    const side=(t,w)=>[x+t*dx-w*dz,z+t*dz+w*dx]
    const l=-.34,r=length+.34
    ground.block([...side(l,-.086),...side(r,-.086),...side(r,.086),...side(l,.086)])
    kit.wire(...point(l,.026),...point(r,.026),.18,0xb8b4a7,'box')
    kit.wire(...point(l,.26),...point(r,.26),.047,0x596966,'box')
    kit.wire(...point(l,1.09),...point(r,1.09),.073,0x89948e)
    const n=Math.ceil((r-l)/1.65)
    for(let i=0;i<=n*7;i++){
      const t=l+(r-l)*i/(n*7)
      if(i%7===0){
        kit.wire(...point(t,.11),...point(t,1.09),.073,0x525e5e,'box')
        kit.wire(...point(t,.097),...point(t,.153),.13,0x7b8581,'box')
      }else kit.wire(...point(t,.26),...point(t,1.09),.024,0x717c79,'box')
    }
  }
}

// Achsen der gleichen Fussgängerstreifen wie in markings.js sowie
// abgesenkte Anschlüsse an Einmündungen, Vorplätze und Bushaltestellen.
const ramps=[
  ...zebraAxes,...absenkungen,
  [-443.88,-247.5,-448,-235.9],[-349,-223.4,-351.1,-216.6],
  [-404,-207.6,-396.1,-204.5],[-414.12,-163.38,-418.88,-155.88],
  [259.89,-135,258.44,-131.22],[-312,-215,-313,-208],
  [-232,-201,-234,-191],[-189,-191,-190,-185],[-18,-192,-17,-186],
  [93,-196,97,-189],[117,-188,114,-180],[195,-159,193,-153],
  [224,-149,221,-143],[205,-155,204,-148],
  // Zusätzliche Enden der Gehwege an Querstrassen nach SWISSIMAGE.
  // Stadthausstrasse, Viehmarkt und Hofmattstrasse
  [117.69,-144.4,113.94,-149.8],[118,-159,123,-159],[140,-126,142,-128],
  [176,-66,183,-67],[-113.8,-112,-102,-110],[-28,-97.6,-17.8,-96.5],
  // Friedhofweg und Oberdorfstrasse
  [251,-80,250,-86],[264,-100,259,-103],[273.1,-85.8,278.7,-85.9],
  [195.4,-26,200,-26],[210,68,217,71],[197,6,197,12],
  // Staldenstrasse, Ostast der Luzernstrasse und Mühleweg
  [287.2,-179,289,-176],[291,-229,290,-233],[287.6,-127,292,-128],
  [420,-139,425,-139],[155,-278,161,-276],
  // Weitere Trottoirenden gemäss AV und SWISSIMAGE. Die Absenktiefe
  // ist eine Annäherung. Hier entstehen keine zusätzlichen Zebrastreifen.
  // Spitalstrasse vom Zentrum über den Bahnübergang nach Westen
  [95.43,-200.86,88.85,-198.37],[-4.26,-255.28,-1.55,-253.98],
  [-32.23,-266.14,-34.77,-267.73],[-44.32,-281.73,-45.42,-284.51],
  [-114.07,-288.26,-117.02,-287.73],[-157.47,-279.12,-154.49,-278.77],
  [-293.76,-337.31,-295.83,-339.49],[-296.55,-352.05,-297.18,-352.82],
  [-326.44,-362.11,-323.7,-360.89],[-339.57,-369.67,-342.56,-369.96],
  // Eriswilstrasse und Anschluss Dornackerweg
  [320.81,-111.63,323.07,-109.66],[546.29,-34.57,548.87,-30.02],
  [752.53,232.48,753.91,230.82],[765.74,249.28,764.28,251.63],
  [759.86,227.16,760.6,230.07],[215.47,71.68,212.68,72.29],
  // Schultheissenstrasse, Südstrasse bis zum Weidweg
  [-224.09,-201.44,-223.03,-198.67],[-234.58,-203.17,-236.31,-201.16],
  [-16.68,-182.25,-20.46,-181.99],[-49.3,41.59,-52.2,42.27],
  [-46.45,49.33,-47.8,47.68],
  // Sonneggstrasse und Sonnhaldenstrasse
  [-34.46,-324.41,-34.06,-325.88],[-7.24,-468.23,-9.43,-470.25],
  [-206.01,-469.22,-208.91,-463.59],
  // Trottoirenden an den AV-Kanten der Quartiere 27 bis 42. Tiefe
  // und Länge der Ausrundung sind im Luftbild nicht einzeln messbar.
  // Weidweg, Moosstrasse, Anschluss der Alpenstrasse
  [-126.56,34.14,-123.6,34.65],[-125.81,29.7,-122.85,30.21],
  [-238.76,-185.85,-237.54,-188.58],[-266.42,-130.99,-268.68,-132.9],
  [-262.51,-119.37,-261.77,-122.28],[0.84,-526.09,-1.11,-524.06],
  // Hohlenstrasse und unterer Abzweig zur Haldenstrasse
  [-325.33,-583.9,-324.96,-581.17],[-334.57,-595.38,-337.06,-596.06],
  [-351.09,-668.67,-352.44,-667.03],[-351.35,-679.9,-352.85,-681.4],
  [-353.1,-690.04,-353.01,-687.04],[-577.2,-479.54,-580.01,-478.54],
  [-674.74,-514.09,-673.0,-511.69],[-565.6,-477.57,-563.54,-475.55],
  // Walkestrasse bis zu den Gleisen, Langenthalstrasse nach Westen
  [-319.66,-343.21,-318.69,-346.05],[-369.54,-302.0,-369.95,-303.52],
  [-374.03,-302.08,-376.36,-303.67],[-449.76,-264.45,-450.47,-266.42],
  [-477.65,-238.69,-476.0,-240.09],[-481.59,-239.39,-482.57,-241.24],
  [-546.7,-251.14,-548.48,-252.89],[-596.91,-259.79,-595.47,-261.37],
  [-600.84,-260.16,-601.25,-262.51],[-941.23,-427.85,-943.33,-429.99],
  [-962.71,-448.33,-960.05,-446.95],
  // Ladenpodest, seitliche Hofzufahrten und Garagen der inneren Luzernstrasse.
  [374.92,-128.44,379.07,-129.62],[399.05,-144.75,403.36,-145.36],
  [589.13,-135.17,594.64,-135.63],[671.49,-141.49,677.52,-142.63],
  [696.17,-137.42,699.53,-138.01],
  // Einfahrten und Hauszugänge an der Luzernstrasse 40–71.
  [764.5,-151.95,768.1,-152.58],[848.1,-167.55,856.1,-169.06],
  [851.2,-174.8,855,-175.5],[870.8,-178.46,874.2,-179.1],
  [887.1,-181.42,890.4,-182.05],[895,-183,897.2,-183.45],
  [907.2,-185.31,910.4,-185.85],[929,-189.43,938.1,-191.11],
  [1026.1,-215.6,1040.5,-221.72],[1080.3,-238.7,1088.2,-242.02],
  [1094.9,-244.9,1100,-247.1],[1113.3,-253.0,1126.1,-258.4],
  // Bernstrasse und die beiden Anschlüsse der Verkehrsinseln
  [-461.33,-123.98,-461.13,-126.34],[-463.13,-123.04,-464.68,-124.54],
  [-494.84,-123.96,-497.82,-123.65],[-596.63,-108.59,-599.52,-107.8],
  [-618.37,-104.5,-615.42,-104.0],[-658.12,-91.78,-655.23,-92.57],
  [-747.57,-41.63,-747.46,-44.17],[-750.27,-39.42,-752.05,-40.36],
  [-977.27,175.35,-974.93,173.47],[-987.16,182.87,-989.7,184.47],
  [-1004.75,193.97,-1002.21,192.37],[-1009.1,185.04,-1006.75,183.88],
  [-1253.68,361.91,-1255.88,363.95],[-1273.27,380.1,-1271.07,378.06],
  [-1344.76,469.2,-1347.03,471.17],[-1382.73,505.38,-1385.05,507.28],
  [-1389.03,510.54,-1386.71,508.64],[-1393.0,509.54,-1390.68,507.63],
  [-1404.3,510.41,-1401.99,508.49],
  // Lindenstrasse bis zum Rosenweg
  [707.88,-592.77,709.66,-590.38],[827.49,-497.32,830.47,-497.35],
  [939.3,-469.84,940.59,-467.13],[942.13,-467.2,943.68,-464.72],
  [973.23,-440.35,970.49,-441.54],[979.98,-430.55,980.44,-427.6],
  [996.32,-407.41,994.35,-409.67],[1002.65,-404.92,1005.55,-405.59],
  // Enden der vermessenen Gehwege an den Einmündungen im Osten
  [789.65,252.19,787.09,250.63],[961.76,-197.59,961.13,-195.49],
  [970.87,-199.55,972.35,-197.88],[1008.59,-408.18,1006.47,-406.08],
  [1041.97,-384.48,1039.99,-382.24],[1011.68,-405.78,1009.99,-403.3],
  [1046.27,-381.81,1044.79,-379.21],[1016.73,157.31,1019.39,155.96],
  [802.16,-528.1,799.26,-527.35],
  // Einmündungen der Fiechten-, Weierhaus- und Brückenstrasse und ihrer Seitenwege
  [1299.91,-448.93,1299.03,-451.8],[1319.63,-497.18,1317.03,-495.84],
  [1193.85,-557.29,1194.32,-554.38],[1145.84,-438.92,1147.76,-439.69],
  [-933.63,-410.95,-931.44,-412.96],[-727.24,-289.48,-724.45,-290.52],
  [-1117.66,-92.65,-1120.38,-91.41],[-1003.33,-212.02,-1006.3,-211.69],
  [-992.63,-215.01,-992.3,-217.98],[-866.02,-257.26,-868.65,-258.41],
  [-755.46,-276.36,-754.73,-278.43],[-1046.28,-15.93,-1049.04,-14.81],
  [-1060.88,-19.12,-1063.73,-19.87],[-1110.54,-90.73,-1112.85,-88.84],
  [1145.02,-436.86,1145.84,-434.86],[1153.32,-304.94,1151.32,-302.72],
  [1101.58,-344.5,1099.99,-341.96],[1297.14,-442.43,1294.64,-441.32],
  [-854.33,-258.71,-852.07,-260.66],[-758.07,-275.89,-759.5,-277.57],
  // Gehwegenden Silostrasse und Neuhausstrasse
  [-1292.67,305.11,-1295.01,303.64],[-1310.04,266.81,-1308.91,269.59],
  [-1091.12,-42.85,-1089.15,-40.59],[-1075.33,-22.48,-1075.77,-25.29],
  [-1301.73,295.18,-1300.33,297.83],[-1003.82,169.78,-1003.14,172.7],
  [-1047.34,-0.65,-1049.31,-2.92],[-1042.44,11.75,-1041.27,14.48],
  [-1048.08,25.88,-1045.34,24.69]
]

// Nur kurze, durchgehend befestigte Streifen hinter einem Trottoir als
// Zufahrten interpretieren. Die Öffnungen sind modelliert, nicht vermessen.
const hard=new Set(['paved','parking','yard','path'])
function access(cover,x,z,u,v){
  // Die Ladenzeilen und der Busplatz haben eigene Absenkungen.
  if(x> -393&&x<285&&z> -246&&z< -149+.36*Math.max(0,x-130))return false
  if(cover(x+.8*u,z+.8*v)!=='walk')return false
  let t=1.2
  for(;t<4;t+=.4){
    const area=cover(x+t*u,z+t*v)
    if(area==='walk')continue
    if(!hard.has(area))return false
    break
  }
  if(t>=4||!hard.has(cover(x+(t+1.5)*u,z+(t+1.5)*v))||!hard.has(cover(x+(t+3)*u,z+(t+3)*v)))return false
  return t-.2
}

export function kerbHeight(cover){
  // Die Trottoirdreiecke sind am 1-m-Raster geschnitten. Dieselbe Ebene
  // für die Gehprobe interpolieren, auch mitten in den Ausrundungen.
  const corners=new Map()
  const id=(x,z)=>8192*x+z
  const normal=x=>.11-.02*smooth((x-75)/30)
  const at=(x,z)=>corners.get(id(x,z))??normal(x)
  function lower(a,b,u,v,floor=.014,flat=1.68,fade=1.72){
    const dx=u-a,dz=v-b,r=flat+fade
    for(let x=Math.ceil(Math.min(a,u)-r);x<=Math.max(a,u)+r;x++)
      for(let z=Math.ceil(Math.min(b,v)-r);z<=Math.max(b,v)+r;z++){
        const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))
        const d=Math.hypot(x-a-dx*t,z-b-dz*t)
        if(d<r)corners.set(id(x,z),Math.min(at(x,z),floor+smooth((d-flat)/fade)*(normal(x)-floor)))
      }
  }
  for(const [a,b,u,v] of ramps)lower(a,b,u,v)
  gleisrampe(lower)
  // Drei AV-Fusswege münden direkt in die Trottoirhinterkante.
  // Deren Breite übernehmen und die Höhe neben dem Weg auslaufen lassen.
  lower(77.49,-217.22,78.38,-216.53,.009,.82,1.64)
  lower(-1443.81,1355.29,-1443.68,1356.4,.009,.82,1.64)
  lower(-1494.06,932.17,-1494.08,933.29,.009,.82,1.64)
  // Durch die beiden Lücken zwischen den Betonelementen an der Ribimatte.
  lower(-180.265,-290.645,-179.828,-291.816,.012,1.13,1.62)
  lower(-199.236,-297.727,-198.799,-298.898,.012,1.52,1.62)
  // Die durchlaufenden Gehwege vor den Tankstellen sind an beiden
  // Kanten abgesenkt. Bei der Garage bleibt der Belag als Band erhalten.
  lower(-146.93,-178.99,-130.53,-178.66,.018,1.85,1.18)
  lower(-457.83,-126.16,-434.18,-150.44,.017,1.49,1.37)
  // Hof- und Garagentore gegenüber der Migros und an der Nr. 15.
  lower(-530.33,-112.92,-525.48,-113.36,.017,1.52,1.15)
  lower(-511.62,-114.52,-504.91,-115.12,.017,1.52,1.15)
  lower(-572.73,-106.46,-563.84,-107.98,.018,1.52,1.12)
  // Hofzufahrten in Schwarzenbach, ausserhalb der schmalen Hecken.
  lower(-1305.34,403.8,-1303,400.46,.02,1.39,1.27)
  lower(-1328.96,439.92,-1326.49,436.53,.018,1.15,1.2)
  lower(-1367.66,475.34,-1372.98,479.82,.018,1.44,1.31)
  lower(-1397.94,503.82,-1402.6,507.72,.02,1.55,1.38)
  function driveways(r,front){
    if(!cover)return
    let first,last,length=0,depth=0
    function end(){
      if(length>=2.2&&length<=10){
        const dx=last[0]-first[0],dz=last[1]-first[1],span=Math.hypot(dx,dz)
        if(span>.85*length){
          lower(...first,...last,.035,.4,1.45)
          // Den Anschluss am Hof ebenfalls absenken. Sonst bliebe hinter
          // der Rampe quer durch die Zufahrt eine zweite, hohe Stufe.
          const offset=depth/length/span
          lower(first[0]+dz*offset,first[1]-dx*offset,last[0]+dz*offset,last[1]-dx*offset,.014,.5,1.6)
        }
      }
      length=0;depth=0
    }
    for(let i=0;i<r.length;i+=2){
      if(!front[i/2]){end();continue}
      const j=(i+2)%r.length,dx=r[j]-r[i],dz=r[j+1]-r[i+1]
      const size=Math.hypot(dx,dz),n=Math.ceil(size/.75)
      for(let k=0;k<n;k++){
        const x=r[i]+dx*(k+.5)/n,z=r[i+1]+dz*(k+.5)/n
        const width=access(cover,x,z,dz/size,-dx/size)
        if(!width){end();continue}
        last=[x,z]
        if(!length)first=last
        length+=size/n
        depth+=width*size/n
      }
    }
    end()
  }
  function rise(x,z){
    const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j
    return a>b?at(i,j)*(1-a)+at(i+1,j)*(a-b)+at(i+1,j+1)*b
      :at(i,j)*(1-b)+at(i,j+1)*(b-a)+at(i+1,j+1)*a
  }
  return {rise,driveways,lower}
}

// In Hanglagen läuft das Raster der höher gelegenen Haus- oder Gartenfläche
// in den Gehweg. Besonders an der diagonal verlaufenden Oberdorfstrasse
// entstanden dadurch Zacken im Belag. Das Längsprofil auf der Fahrbahn
// abgreifen, mit 2 % Quergefälle bis hinter die Gehwegkante fortführen und
// dort in das ursprüngliche Gelände überblenden. Begehung, Boden, Markierung
// und Trottoir benutzen anschliessend wieder dieselben 1-m-Dreiecke.
export function sideGrade(height,parts,cover,sampler,edits=new Map()){
  if(!cover)return height
  const cells=new Map()
  const id=(x,z)=>x*8192+z
  for(const {r,kind,front} of parts){
    if(kind!=='walk')continue
    for(let i=0;i<r.length;i+=2){
      if(!front[i/2])continue
      const j=(i+2)%r.length,x=r[i],z=r[i+1],u=r[j],v=r[j+1]
      const len=Math.hypot(u-x,v-z)
      if(len<4||Math.min(x,u)< -2194||Math.max(x,u)>1794||Math.min(z,v)< -2394
        ||Math.min(z,v)< -1394&&Math.min(x,u)<206||Math.max(z,v)>1394||Math.max(z,v)>794&&Math.max(x,u)> -1206)continue
      const dx=(u-x)/len,dz=(v-z)/len
      const mx=(x+u)*.5,mz=(z+v)*.5
      // Vorplätze an Bahnhofstrasse und Marktgasse sind einzeln modelliert.
      if(mx> -399&&mx<286&&mz> -246&&mz< -150+.36*Math.max(0,mx-130))continue
      if(cover(mx-1.15*dz,mz+1.15*dx)!=='road'||cover(mx+.8*dz,mz-.8*dx)!=='walk')continue
      let width=1
      while(width<3&&cover(mx+width*dz,mz-width*dx)==='walk')width+=.25
      const y=(s,t)=>height(x+dx*s+dz*t,z+dz*s-dx*t)
      let peak=0
      for(let s=.5;s<len;s+=1)peak=Math.max(peak,Math.abs(y(s,width)-y(s,0)))
      if(peak<.11)continue
      const reach=width+1.35
      for(let a=Math.floor(Math.min(x,u)-7);a<=Math.max(x,u)+7;a++)
        for(let b=Math.floor(Math.min(z,v)-7);b<=Math.max(z,v)+7;b++){
          const s=(a-x)*dx+(b-z)*dz,t=(a-x)*dz-(b-z)*dx
          if(t< -1.15||t>reach+2||s< -3||s>len+3)continue
          const weight=smooth(1+t/1.15)*smooth(1+(reach-t)/2)*smooth(1+Math.min(s,len-s)/3)
          const target=(y(s-.65,-1.15)+2*y(s,-1.15)+y(s+.65,-1.15))*.25+.02*(t+1.15)
          const p=id(a,b),prev=edits.get(p)
          if(!prev||weight>prev.weight)edits.set(p,{a,b,weight,target})
        }
    }
  }
  // Sonnhaldenstrasse: Die spitz auslaufenden drei AV-Kanten sind
  // kürzer als vier Meter. Hinter der Stützmauer beginnt ein höherer
  // Garten. Das Längsgefälle direkt aus der Fahrbahn bis ans Ende
  // des Trottoirs übernehmen, bevor der Hang ansteigt.
  for(let b=-475;b<=-468;b++){
    if(cover(-10,b)!=='road')continue
    const edge=Math.max(-8.8,-7.24+.615*(b+468.23))
    for(let a=-9;a<=-6;a++){
      const weight=smooth((edge+1.61-a)/.85)*smooth((b+476)/2)
      const target=height(-10,b)+.018*(a+10)
      if(weight&&height(a,b)>target)edits.set(id(a,b),{a,b,weight,target})
    }
  }
  // Teilraster nur dort aufbauen, wo sich Stützpunkte tatsächlich ändern.
  for(const {a,b} of edits.values()){
    for(let x=Math.floor((a-1)/32);x<=Math.floor(a/32);x++)
      for(let z=Math.floor((b-1)/32);z<=Math.floor(b/32);z++){
        const k=x*1024+z
        if(!cells.has(k))cells.set(k,[x*32,z*32])
      }
  }
  for(const [k,[x,z]] of cells){
    const patch=new Float32Array(33*33)
    for(let i=0;i<patch.length;i++){
      const a=x+i%33,b=z+Math.floor(i/33),old=height(a,b),change=edits.get(id(a,b))
      patch[i]=change?old+change.weight*(change.target-old):old
    }
    cells.set(k,sampler(height,x,z,33,33,patch))
  }
  return regional(height,cells)
}
