// Fluhstrasse zur Alpenstrasse nach SWISSIMAGE 2024 ©swisstopo.
// Der helle Pfad im Hang ist deutlich schmaler als der asphaltierte
// Zugang der Nachbarhäuser. Im Norden verläuft er auf offenem Kies.
const fluh=[
  [-66.61,-532.54],[-65.41,-536.54],[-63.5,-537.44],
  [-56.14,-546.55],[-54.64,-551.03]
]
// Schmaler Weg 187958 aus MOPUBE © Kanton Bern, Mitte des bereits
// erfassten Wegs von der Bubenbergstrasse zur Haldenstrasse.
const farm=[
  [-424.56,-587.77],[-438.26,-576.48],[-439.38,-575.21],[-439.98,-573.62],
  [-440,-571.93],[-439.38,-570.77],[-437.98,-570.14],[-432.2,-569.85],
  [-430.69,-569.4],[-429.53,-568.35],[-428.92,-566.91],[-428.89,-565.86],
  [-429.6,-563.92],[-431.58,-549.68],[-432.45,-544.04],[-434.43,-536.99],
  [-438.45,-527.91],[-438.73,-526.05],[-438.38,-524.2],[-437.4,-522.56],
  [-435.91,-521.33],[-423.06,-516.60],[-421.79,-515.96],[-421.12,-514.32],
  [-423.09,-503.16]
]

// Ettishäusern. Der 2.5 m breite Feldweg weicht stellenweise um
// über einen Meter vom Strassenverzeichnis ab. Stützpunkte zwischen
// den beiden AV-Rändern, Breite der Grasnarbe nach SWISSIMAGE 2024.
// An den Hofzufahrten und den stärker befahrenen Stellen läuft sie aus.
const ettis=[
  [1133.45,-2061.06,0],[1131.14,-2042.17,0],[1130.4,-2036.7,.24],
  [1127.98,-2019.32,.74],[1121.6,-1997.15,.83],[1107.57,-1964.93,.87],
  [1087.61,-1934.95,.81],[1080.77,-1926.29,.65],[1073.39,-1918.13,.17],
  [1066.25,-1911.13,.25],[1060.25,-1905.84,.36],[1051.61,-1899.03,.47],
  [1042.54,-1892.79,0],[1028.18,-1883.72,0],[1013.81,-1874.65,.29],
  [985.07,-1856.5,.54],[977.34,-1851.89,.37],[966.01,-1845.57,.28],
  [957.13,-1840.97,0],[948.15,-1836.62,.12],[938.08,-1832.09,0],
  [932.5,-1827.91,0],[928.35,-1825.78,0],[924.39,-1825.14,0],
  [922.39,-1825.11,0],[895.3,-1827.33,0],[884.54,-1828.21,.58],
  [874.47,-1828.83,.79],[846.48,-1830.55,.9],[825.64,-1831.83,.61],
  [822.55,-1831.76,.69],[818.59,-1831.21,.85],[814.64,-1830.13,.9],
  [810.9,-1828.58,.58],[806.61,-1826.01,.22],[802.77,-1822.81,.14],
  [800.09,-1819.82,.08],[797.31,-1815.64,.31],[795.97,-1812.95,.65],
  [794.88,-1810.12,.9],[790.5,-1793.69,.71],[789.25,-1789.88,.49],
  [786.86,-1784.37,.22],[783.31,-1778.38,.34],[780.29,-1774.4,.58],
  [776.2,-1770.04,.65],[769.39,-1764.26,.44],[763.07,-1759.35,.1],
  [752.44,-1751.88,0],[742.26,-1745.57,0],[716.46,-1731.23,0],
  [705.9,-1725.37,.56],[696.64,-1720.22,.72],[686.33,-1714.48,.38],
  [679.74,-1712,0],[662.82,-1705.64,0],[645.73,-1705.22,0]
]
// Der anschliessende Waldweg ist in der AV bereits als schmaler Weg
// (170661) erfasst. Keine breite Fahrbahn durch den Bestand legen.
const woods=[
  [1133.5,-2063.85],[1131.85,-2085.21],[1126.87,-2102.13],[1124.13,-2116.47],
  [1124.68,-2126.59],[1130.32,-2136.67],[1144.82,-2146.19],[1165.28,-2153.25],
  [1187.03,-2159.08],[1196.55,-2162.45]
]
const banks=ettis.map(([x,z,w],i)=>{
  const [a,b]=ettis[Math.max(0,i-1)],[c,d]=ettis[Math.min(i+1,ettis.length-1)]
  const len=Math.hypot(c-a,d-b)
  return (scale,add)=>{
    const width=w*(scale*.5)+add
    return [x+(d-b)*width/len,z-(c-a)*width/len]
  }
})

export function paintTrails(ctx,x,z,span){
  const stroke=(line,w,colour)=>{
    ctx.beginPath()
    ctx.moveTo(...line[0])
    for(let i=1;i<line.length;i++)ctx.lineTo(...line[i])
    ctx.strokeStyle=colour
    ctx.lineWidth=w
    ctx.stroke()
  }
  if(x<=1198&&x+span>=1123&&z<=-2062&&z+span>=-2164)stroke(woods,.48,'#b8a889')
  if(x<=1136&&x+span>=643&&z<=-1703&&z+span>=-2063){
    const centre=ettis.map(([a,b])=>[a,b])
    stroke(centre,2.62,'#938b70')
    stroke(centre,2.31,'#ae9e80')
    stroke(centre,2.09,'#bcae91')
    const ribbon=(scale,add,colour)=>{
      ctx.beginPath()
      ctx.moveTo(...banks[0](scale,add))
      for(let i=1;i<banks.length;i++)ctx.lineTo(...banks[i](scale,add))
      for(let i=banks.length-1;i>=0;i--)ctx.lineTo(...banks[i](-scale,-add))
      ctx.fillStyle=colour
      ctx.fill()
    }
    ribbon(1.13,.03,'#9c936f')
    ribbon(1,0,'#859456')
    ribbon(.67,0,'#75914d')
  }
  if(x<=-54&&x+span>=-67&&z<=-532&&z+span>=-552){
    stroke(fluh,.88,'#998c6b')
    stroke(fluh,.59,'#b8aa8c')
    stroke(fluh.slice(2,4),.34,'#c7b998')
  }
  if(x<=-421&&x+span>=-441&&z<=-502&&z+span>=-589)stroke(farm,.51,'#b8aa8c')
}

// Am unteren Ende der Fluhstrasse steigt ein einzelnes ALTI-Dreieck
// um 1,4 m pro Meter an. Den Anstieg über die Länge des Pfads verteilen,
// die beiden Strassen und den seitlich ansteigenden Hang erhalten.
export function trailGrade(edits,height,cover){
  let distance=0
  const local=new Map()
  for(let j=1;j<fluh.length;j++){
    const [x,z]=fluh[j-1],[u,v]=fluh[j]
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    for(let a=Math.floor(x-3);a<u+3;a++)for(let b=Math.floor(v-3);b<z+3;b++){
      const t=Math.min(len,Math.max(0,(a-x)*dx+(b-z)*dz))
      const lateral=Math.hypot(a-x-t*dx,b-z-t*dz),id=a*8192+b
      if(lateral>2.54||lateral>=(local.get(id)?.d??Infinity)||cover(a,b)==='road')continue
      const s=distance+t
      const target=s<=8?25.99+.415*s:s<=17?29.31+.141*(s-8):30.579+.164*(s-17)
      local.set(id,{a,b,d:lateral,s,target})
    }
    distance+=len
  }
  // Fixpunkt ist die Fahrbahn der Alpenstrasse. Die Tangente am
  // Abzweig folgt der gemessenen Höhe am oberen Ende des Trampelpfads.
  const terminal=height(...fluh.at(-1))
  for(const [id,{a,b,d,s,target}] of local){
    const weight=Math.min(1,(2.54-d)/1.58,s/1.35,(distance-s)/1.3)
    if(weight>0)edits.set(id,{a,b,target:target+(terminal-(30.579+.164*(distance-17)))*s/distance,weight})
  }
}
