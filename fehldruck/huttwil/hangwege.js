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

// Sechs schmale Verbindungen über die Felder und durch die Waldstücke
// beim Weierhaus. Die Mittellinien aus MOPUBE bleiben vollständig
// innerhalb des bereits vorhandenen, rund 1,1 m breiten Weges.
const paths=[
  [ // 187890
    [1427.71,-1563.14],[1426.93,-1564.27],[1383.42,-1606.84],[1368.99,-1628.23],
    [1354.3,-1649.43],[1331.79,-1680.91],[1317.75,-1692.89],[1315.54,-1694.32],
    [1313.88,-1694.92],[1311.27,-1695.26],[1308.65,-1694.89],[1307.01,-1694.27],
    [1304.81,-1692.81],[1300.67,-1688.98],[1296.98,-1685.97],[1293.11,-1683.2],
    [1289.07,-1680.68],[1284.89,-1678.41],[1280.57,-1676.4],[1276.13,-1674.67],
    [1271.6,-1673.21],[1262.43,-1671.2],[1256.25,-1670.2],[1250.02,-1669.48],
    [1240.65,-1668.93],[1231.25,-1669.02],[1189.53,-1671.31],[1169.77,-1673.86],
    [1108.05,-1703.6]
  ],
  [ // 187946
    [1087.28,-1038.57],[1085.7,-1049.32],[1085.27,-1056.59],[1085.34,-1061.46],
    [1085.69,-1066.3],[1086.73,-1073.52],[1087.68,-1082.14],[1088.28,-1093.85],
    [1088.57,-1105.57],[1088.55,-1117.3],[1088.21,-1129.01],[1087.34,-1133.78],
    [1086.77,-1138.59],[1086.51,-1143.42],[1086.56,-1148.26],[1087.22,-1155.49],
    [1092.94,-1197.22],[1093.54,-1199.6],[1094.4,-1201.9],[1096.18,-1205.13],
    [1097.65,-1207.09],[1099.34,-1208.88],[1120.83,-1229.72],[1146.65,-1268.03],
    [1159.38,-1286.23],[1160.43,-1287.45],[1162.38,-1288.89],[1164.63,-1289.78],
    [1167.03,-1290.05],[1184.61,-1289.31],[1246.02,-1283.66]
  ],
  [ // 170660
    [1499.33,-1328.54],[1497.32,-1311.89],[1498.49,-1299.06],[1502.63,-1283.9],
    [1503.95,-1280.39]
  ],
  [ // 170658
    [1530.04,-1332.84],[1508.51,-1330.36],[1464.04,-1321.56],[1436.69,-1312.76],
    [1405.58,-1303.02],[1373.68,-1292.02],[1360.64,-1286.05]
  ],
  [ // 170659
    [1225.39,-1412.82],[1247.81,-1407.18],[1279.42,-1401.18],[1322.65,-1388.47],
    [1367.76,-1385.42],[1386.67,-1388.96],[1399.27,-1393.89],[1418.77,-1405.8],
    [1449.0,-1412.3],[1503.85,-1410.13],[1548.75,-1432.68],[1572.29,-1454.95]
  ],
  [ // 170657
    [1661.07,-1390.66],[1648.42,-1375.42],[1619.41,-1362.94],[1589.59,-1346.73],
    [1576.95,-1341.22],[1547.78,-1334.08],[1534.39,-1333.24]
  ]
].map(line=>{
  const X=line.map(p=>p[0]),Z=line.map(p=>p[1])
  return {line,l:Math.min(...X)-1,r:Math.max(...X)+1,t:Math.min(...Z)-1,b:Math.max(...Z)+1}
})

// Kammernwald. Im Luftbild geht die schmale Asphaltstrasse zunächst in
// Splitt, dann in einen breiteren geschotterten Holzabfuhrweg über.
// Der Zwickel zwischen beiden Ästen wird von den AV-Kanten begrenzt.
const fork=[
  [1667.48,169.5],[1690.21,166.43],[1709.4,162.47],[1720.72,159.69],
  [1728.27,157.32],[1737.07,157.01],[1764.2,155.91],[1784.62,156.72],
  [1785.01,153.74],[1764.18,152.91],[1736.94,154.02],[1730.94,153.1],
  [1726.9,151.16],[1719.77,146.19],[1712.21,140.92],[1706.88,138.86],
  [1703.05,137.38],[1702.58,140.4],[1710.45,143.35],[1717.97,148.82],
  [1721.88,153.19],[1721.52,155.46],[1718.99,157.23],[1708.79,159.54],
  [1689.73,163.46],[1666.9,166.55],[1655,169.61],[1655,172.66]
]

export function paintTrails(ctx,x,z,span){
  const stroke=(line,w,colour)=>{
    ctx.beginPath()
    ctx.moveTo(...line[0])
    for(let i=1;i<line.length;i++)ctx.lineTo(...line[i])
    ctx.strokeStyle=colour
    ctx.lineWidth=w
    ctx.stroke()
  }
  if(x<=1788&&x+span>=1653&&z<=174&&z+span>=124){
    const approach=[[1660.86,127.03],[1680.48,132.58],[1690.1,135.3],[1702.8,138.89],[1711.33,142.14]]
    stroke(approach,3.04,'#98917f')
    stroke(approach.slice(1),2.92,'#a89c80')
    stroke(approach.slice(2),2.78,'#b3a382')
    ctx.beginPath()
    ctx.moveTo(...fork[0])
    for(let i=1;i<fork.length;i++)ctx.lineTo(...fork[i])
    ctx.fillStyle='#bcab87'
    ctx.fill()
    const road=[[1656,170.76],[1667.19,168.02],[1689.97,164.94],[1709.1,161.01],
      [1719.82,158.45],[1727.95,155.8],[1736.98,155.52],[1764.19,154.41],[1784,155.2]]
    const join=[[1703.11,138.94],[1711.6,142.27],[1718.7,147.49],[1724.86,152.73],[1730.3,155.09],[1738,155.45]]
    for(const line of [road,join]){
      stroke(line,2.31,'#c2b18d')
      stroke(line,1.37,'#a99979')
      stroke(line,.94,'#b5a582')
    }
  }
  for(const {line,l,r,t,b} of paths)if(x<=r&&x+span>=l&&z<=b&&z+span>=t){
    stroke(line,.74,'#998d6e')
    stroke(line,.493,'#bcad8e')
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
export function trailGrade(edits,height,cover,margins){
  hillGrade(edits,height,cover,margins)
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

// Beim Weierhaus durchqueren die schmalen Pfade steile Böschungen.
// An der Alten Rohrbachstrasse laufen zwei Hoframpen bis 2,5 m tiefer
// als die Fahrbahn. An den Spitzen der Grasinsel teilen sie sich einige
// Rasterpunkte mit der Strasse. Das Quergefälle der eng benachbarten
// Wege gemeinsam ausgleichen und dabei die Längsprofile erhalten.
function hillGrade(edits,height,cover,margins){
  const nodes=new Map(),rows=[]
  function point(a,b){
    const id=a*8192+b
    if(nodes.has(id))return nodes.get(id)
    const original=height(a,b),old=edits.get(id)
    const y=old?original+(old.target-original)*old.weight:original
    const p={a,b,y,original:y,id,fixed:cover(a,b)==='water'}
    nodes.set(id,p)
    return p
  }
  function profile(x,z,u,v,limit){
    const terms=new Map()
    // Dieselben Dreiecke wie der Renderer. Gemeinsam benutzte Ecken
    // für die Höhendifferenz nur mit ihrem Nettogewicht einrechnen.
    function sample(x,z,sign){
      const a=Math.floor(x),b=Math.floor(z),s=x-a,t=z-b
      function add(p,c){terms.set(p,(terms.get(p)??0)+sign*c)}
      add(point(a,b),1-Math.max(s,t))
      add(point(a+1,b+1),Math.min(s,t))
      add(s>t?point(a+1,b):point(a,b+1),Math.abs(s-t))
    }
    sample(x,z,1)
    sample(u,v,-1)
    let denom=0
    for(const [p,w] of terms)if(!p.fixed)denom+=w*w
    if(denom>.18)rows.push({terms,denom,limit})
  }
  for(const {name,x,z,u,v} of margins){
    if(!(name==='Alte Rohrbachstrasse'&&x> -1077&&x< -1048&&z> -746&&z< -704)&&
       !(name==='Weierhaus'&&x>1478&&x<1490&&z> -1539&&z< -1529))continue
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    for(const a of [.23,.5,.77]){
      const X=x+(u-x)*a,Z=z+(v-z)*a
      profile(X,Z,X+dz*1.28,Z-dx*1.28,.097)
    }
  }
  for(const {line} of paths)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z)
    const dx=(u-x)/len,dz=(v-z)/len
    for(let s=0;s<len;s+=.71){
      const a=x+dx*s,b=z+dz*s
      if(cover(a,b)!=='path')continue
      profile(a+.44*dz,b-.44*dx,a-.44*dz,b+.44*dx,.064)
    }
  }
  for(let i=0;i<5;i++)for(const {terms,denom,limit} of rows){
    let d=0
    for(const [p,w] of terms)d+=p.y*w
    if(Math.abs(d)<=limit)continue
    const adjustment=(d-Math.sign(d)*limit)*.78/denom
    for(const [p,w] of terms)if(!p.fixed)p.y-=adjustment*w
  }
  for(const {a,b,id,y,original} of nodes.values()){
    if(Math.abs(y-original)>.003)edits.set(id,{a,b,target:y,weight:1})
  }
}
