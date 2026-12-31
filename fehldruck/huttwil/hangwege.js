import {paintBaechPark} from './baechpark.js'
import {westChannels} from './westbruecken.js'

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
const banks=line=>line.map(([x,z,w],i)=>{
  const [a,b]=line[Math.max(0,i-1)],[c,d]=line[Math.min(i+1,line.length-1)]
  const len=Math.hypot(c-a,d-b)
  return (scale,add)=>{
    const width=w*(scale*.5)+add
    return [x+(d-b)*width/len,z-(c-a)*width/len]
  }
})

// Die Breite der Fahrspuren und die Abschnitte mit einer
// Grasnarbe folgen dem Luftbild 2024. Zwischen den AV-Rändern
// verläuft die befestigte Spur stellenweise neben der Strassenachse.
const fieldRoads=[
  [2.5,ettis],
  [2.49,[ // Heirihüsli
    [-1408.14,-744.69,0.0],[-1410.23,-747.53,0.09],[-1411.3,-749.8,0.16],
    [-1412.27,-752.13,0.25],[-1413.04,-758.6,0.48],[-1413.7,-764.05,0.51],
    [-1416.31,-781.35,0.59],[-1417.99,-791.22,0.64],[-1419.98,-799.04,0.68],
    [-1420.94,-800.8,0.69],[-1424.05,-806.18,0.53],[-1427.6,-809.3,0.41],
    [-1428.95,-809.98,0.37],[-1433.12,-812.05,0.42],[-1439.07,-813.19,0.49],
    [-1450.56,-812.62,0.62],[-1476.45,-810.51,0.75],[-1488.26,-808.72,0.81],
    [-1497.07,-806.93,0.85],[-1505.86,-805.09,0.9],[-1518.1,-800.77,0.97],
    [-1546.36,-790.7,0.93],[-1555.33,-786.57,0.48],[-1557.14,-785.71,0.38],
    [-1561.94,-781.55,0.07],[-1562.86,-780.35,0.0]
  ]],
  [2.47,[ // Fiechtenberg
    [-1815.88,-203.4,0.0],[-1821.55,-201.76,0.18],[-1822.04,-201.66,0.2],
    [-1823.55,-201.71,0.24],[-1832.49,-202.01,0.35],[-1849.94,-203.41,0.56],
    [-1855.36,-204.43,0.63],[-1860.77,-205.46,0.65],[-1876.31,-209.26,0.69],
    [-1885.55,-211.27,0.72],[-1888.99,-211.96,0.7],[-1911.41,-213.65,0.59],
    [-1929.34,-215.47,0.5],[-1934.82,-216.02,0.38],[-1943.18,-217.65,0.2],
    [-1950.54,-219.11,0.08],[-1954.89,-220.32,0.0],[-1963.52,-222.72,0.0]
  ]],
  [1.97,[ // Fiechtenberg
    [-1969.76,-224.54,0.0],[-1970.67,-224.96,0.0],[-1974.67,-227.93,0.0],
    [-1977.33,-230.15,0.0],[-1980.29,-232.86,0.0],[-1983.35,-236.02,0.0],
    [-1985.34,-238.28,0.0],[-1989.66,-243.84,0.0],[-1992.91,-248.23,0.03],
    [-1997.38,-258.29,0.09],[-1998.72,-260.42,0.11],[-2000.05,-262.02,0.12],
    [-2001.93,-263.73,0.13],[-2002.74,-264.31,0.14],[-2006.01,-265.78,0.16],
    [-2010.6,-267.92,0.21],[-2014.46,-273.53,0.27],[-2019.57,-279.57,0.34],
    [-2026.41,-286.22,0.43],[-2027.83,-287.64,0.4],[-2039.2,-300.92,0.13],
    [-2044.32,-307.7,0.0],[-2050.58,-316.11,0.09],[-2054.92,-324.49,0.18],
    [-2057.2,-328.94,0.24],[-2062.01,-341.93,0.41],[-2062.75,-345.85,0.46],
    [-2063.16,-349.83,0.51],[-2063.19,-354.79,0.42]
  ]],
  [2.36,[ // Widisberg
    [-1956.34,-455.67,0.0],[-1959.08,-454.44,0.03],[-1976.61,-443.08,0.23],
    [-1993.44,-432.29,0.42],[-2003.86,-425.39,0.61],[-2011.6,-419.88,0.76],
    [-2018.77,-414.44,0.69],[-2025.41,-409.1,0.63],[-2032.58,-402.84,0.55],
    [-2040.54,-395.25,0.47],[-2047.13,-388.39,0.4],[-2052.78,-382.03,0.34],
    [-2055.18,-378.8,0.31],[-2056.79,-376.25,0.29],[-2058.67,-372.72,0.14],
    [-2060.25,-369.04,0.0]
  ]],
  [1.98,[ // Lochmühleweg
    [-1340.99,-746.32,0.0],[-1330.63,-742.41,0.0],[-1322.29,-738.99,0.0],
    [-1313.33,-734.27,0.0],[-1309.77,-730.44,0.0],[-1306.97,-722.19,0.0],
    [-1304.19,-708.53,0.0],[-1303.87,-707.11,0.02],[-1301.05,-699.13,0.11],
    [-1295.48,-690.25,0.22],[-1288.41,-679.92,0.35],[-1286.01,-675.54,0.4],
    [-1276.19,-656.99,0.31],[-1268.07,-643.21,0.25],[-1265.53,-638.9,0.25],
    [-1260.57,-631.93,0.24],[-1250.83,-622.47,0.23],[-1244.89,-618.64,0.22],
    [-1233.89,-611.67,0.0]
  ]]
].map(([width,line])=>{
  const X=line.map(p=>p[0]),Z=line.map(p=>p[1])
  return {width,banks:banks(line),centre:line.map(([x,z])=>[x,z]),
    l:Math.min(...X)-2,r:Math.max(...X)+2,t:Math.min(...Z)-2,b:Math.max(...Z)+2}
})

// Schmale Verbindungen über Wiesen und durch die Waldstücke.
// Die Mittellinien aus MOPUBE bleiben vollständig
// innerhalb des bereits vorhandenen, rund 1,1 m breiten Weges.
const paths=[
  // Widisberg, Huttwilwald und Fiechtenberg
  [ // 187897
    [-1762.59,-682.53],[-1764.47,-681.26],[-1766.64,-680.6],[-1768.15,-680.53],
    [-1770.38,-680.98],[-1772.37,-682.07],[-1773.48,-683.1],[-1774.71,-685.01],
    [-1775.19,-686.44],[-1775.38,-687.95],[-1775.1,-690.2],[-1767.93,-708.1],
    [-1755.14,-730.87],[-1749.88,-738.21],[-1744.06,-745.11],[-1739.89,-749.44],
    [-1733.22,-755.52],[-1726.09,-761.05],[-1716.11,-771.03],[-1714.51,-773.21],
    [-1713.15,-775.55],[-1712.07,-778.03],[-1710.98,-781.93],[-1710.55,-785.97],
    [-1710.8,-790.01],[-1711.72,-793.96],[-1712.7,-796.48],[-1713.95,-798.88],
    [-1715.46,-801.13],[-1718.17,-804.14],[-1736.39,-828.96],[-1737.85,-830.14],
    [-1739.62,-830.73],[-1740.87,-830.74],[-1742.09,-830.46],[-1743.7,-829.51],
    [-1744.86,-828.04],[-1745.43,-826.26],[-1746.97,-808.77],[-1747.4,-806.28],
    [-1748.13,-803.85],[-1749.73,-800.42],[-1751.13,-798.3],[-1753.66,-795.48],
    [-1756.65,-793.14],[-1758.85,-791.89],[-1761.68,-790.77],[-1765.11,-789.83],
    [-1770.38,-788.98],[-1773.94,-788.79],[-1777.49,-788.92],[-1786.56,-790.35],
    [-1789.43,-790.1],[-1791.29,-789.59],[-1793.88,-788.32],[-1802.52,-782.37],
    [-1810.69,-777.46],[-1816.3,-774.47],[-1834.21,-765.9],[-1853.57,-762.07],
    [-1856.71,-761.05],[-1859.58,-759.43],[-1861.29,-758.04],[-1862.8,-756.43],
    [-1863.47,-755.56],[-1865.82,-750.44],[-1867.71,-747.19],[-1869.84,-744.09],
    [-1872.21,-741.18]
  ],
  [ // 187927
    [-1525.58,608.69],[-1528.05,604.01],[-1529.34,600.72],[-1530.32,597.33],
    [-1531.0,593.87],[-1535.11,535.46],[-1541.32,518.49],[-1565.5,485.76],
    [-1570.18,474.42],[-1572.37,457.04],[-1574.1,434.26],[-1572.66,411.62],
    [-1572.98,397.83],[-1573.86,391.19],[-1579.34,371.78],[-1581.43,367.45],
    [-1586.0,346.65],[-1586.42,345.35],[-1587.44,342.83],[-1588.7,340.41],
    [-1590.18,338.12],[-1591.88,335.98],[-1625.39,306.51],[-1641.59,289.7],
    [-1645.51,283.86],[-1647.84,279.79],[-1649.93,275.59],[-1657.32,255.34],
    [-1660.24,245.33]
  ],
  [ // 187947
    [-1801.01,185.44],[-1798.33,182.9],[-1793.95,179.53],[-1790.82,177.58],
    [-1785.85,175.15],[-1782.4,173.87],[-1778.85,172.88],[-1758.51,165.3],
    [-1748.0,160.89],[-1722.43,153.8],[-1720.13,152.9],[-1716.94,151.05],
    [-1715.01,149.51],[-1713.29,147.76],[-1711.78,145.81],[-1710.52,143.69],
    [-1708.86,133.8],[-1707.38,127.28],[-1704.6,117.64],[-1701.04,107.31],
    [-1698.45,105.95],[-1695.67,105.07],[-1691.86,105.75],[-1680.01,102.41],
    [-1662.8,91.3],[-1644.18,78.91]
  ],
  [ // 187951
    [-2239.17,323.07],[-2237.13,320.34],[-2229.73,305.95],[-2225.21,299.64],
    [-2212.28,291.09],[-2205.91,284.21],[-2203.66,280.73],[-2199.82,275.83],
    [-2196.98,272.81],[-2192.32,268.7],[-2188.97,266.24],[-2185.46,264.04],
    [-2170.47,256.28],[-2166.51,252.97],[-2164.13,250.48],[-2162.07,247.91],
    [-2159.52,243.92],[-2154.76,233.62],[-2151.48,227.87],[-2149.0,224.22],
    [-2146.29,220.74],[-2141.82,215.86],[-2137.58,213.49],[-2133.19,211.39],
    [-2128.69,209.56],[-2124.08,208.01],[-2117.02,206.22],[-2112.23,205.39],
    [-2107.4,204.85],[-2103.49,203.72],[-2101.02,202.59],[-2098.69,201.19],
    [-2096.55,199.53],[-2094.61,197.62],[-2092.15,194.38],[-2090.29,190.76],
    [-2087.78,183.67],[-2085.91,176.71],[-2085.05,171.97],[-2084.5,167.2],
    [-2084.26,162.4],[-2084.5,155.19],[-2083.7,147.17],[-2081.86,142.94],
    [-2079.73,138.85],[-2076.02,133.02],[-2071.72,127.6],[-2068.56,124.25],
    [-2063.39,119.65],[-2057.78,115.61],[-2053.82,113.25],[-2049.7,111.17],
    [-2043.29,108.6],[-2028.11,101.39]
  ],
  // Weierhaus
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
  westChannels(ctx,x,z,span)
  paintBaechPark(ctx,x,z,span)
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
    stroke(line,.74,'rgba(145,116,79,.34)')
    stroke(line,.493,'rgba(190,158,113,.42)')
  }
  if(x<=1198&&x+span>=1123&&z<=-2062&&z+span>=-2164)stroke(woods,.48,'#b8a889')
  for(const {width,banks,centre,l,r,t,b} of fieldRoads)if(x<=r&&x+span>=l&&z<=b&&z+span>=t){
    stroke(centre,width+.12,'#938b70')
    stroke(centre,width-.19,'#ae9e80')
    stroke(centre,width-.41,'#bcae91')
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
    stroke(fluh,.88,'#9f865c')
    stroke(fluh,.59,'#b8aa8c')
    stroke(fluh.slice(2,4),.34,'#c7b998')
  }
  if(x<=-421&&x+span>=-441&&z<=-502&&z+span>=-589)stroke(farm,.51,'#b8aa8c')
}

// Am unteren Ende der Fluhstrasse steigt ein einzelnes ALTI-Dreieck
// um 1,4 m pro Meter an. Den Anstieg über die Länge des Pfads verteilen,
// die beiden Strassen und den seitlich ansteigenden Hang erhalten.
export function trailGrade(edits,height,cover,margins,trails){
  hillGrade(edits,height,cover,margins,trails)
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
function hillGrade(edits,height,cover,margins,trails){
  const nodes=new Map(),rows=[]
  let narrow=false
  const natural=new Set(['garden','field','forest','path','yard','grove','crop',undefined])
  function point(a,b){
    const id=a*8192+b
    if(nodes.has(id))return nodes.get(id)
    const original=height(a,b),old=edits.get(id)
    const y=old?original+(old.target-original)*old.weight:original
    const kind=cover(a,b)
    const fixed=narrow?old!==undefined||!natural.has(kind):kind==='water'
    // In Wald und Feld liegt die vermessene Trittspur häufig zwischen
    // zwei weiter auseinanderliegenden Höhen des 4-m-Rasters. Innerhalb
    // eines Gartens bleiben wesentlich kleinere Korrekturen zulässig.
    const radius=(kind==='path'||kind==='field'||kind==='forest')?.54:.32
    const p={a,b,y,original:y,id,fixed,radius,low:narrow?y-radius:-Infinity,high:narrow?y+radius:Infinity}
    nodes.set(id,p)
    return p
  }
  function profile(x,z,u,v,limit,minimum=narrow||x< -1450?.072:.18){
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
    // Nahe einer gemeinsamen Rasterdiagonale haben die beiden
    // Randpunkte des Waldwegs oft fast identische Gewichte.
    if(denom>minimum)rows.push({terms,denom,limit})
  }
  for(const {name,x,z,u,v} of margins){
    if(!(name==='Alte Rohrbachstrasse'&&x> -1077&&x< -1048&&z> -746&&z< -704)&&
       !(name==='Weierhaus'&&x>1478&&x<1490&&z> -1539&&z< -1529)&&
       !(name==='Häbernbadstrasse'&&x> -1414&&x< -1363&&z> -772&&z< -698)&&
       !(name==='Widisberg'&&x> -1886&&x< -1869&&z> -738&&z< -711))continue
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    for(const a of [.23,.5,.77]){
      const X=x+(u-x)*a,Z=z+(v-z)*a
      profile(X,Z,X+dz*1.28,Z-dx*1.28,.097)
    }
  }
  for(const {line} of paths)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],len=Math.hypot(u-x,v-z)
    const dx=(u-x)/len,dz=(v-z)/len
    // Die steilen, diagonal durch den Hang laufenden Pfade am
    // Widisberg und im Huttwilwald schneiden oft zwei Geländedreiecke
    // pro Meter. Dort auch kurze Spitzen in Längsrichtung verteilen.
    const hillside=x< -1450
    for(let s=0;s<len;s+=hillside?.35:.71){
      const a=x+dx*s,b=z+dz*s
      if(a< -2192||cover(a,b)!=='path')continue
      profile(a+.44*dz,b-.44*dx,a-.44*dz,b+.44*dx,.064)
      if(hillside)profile(a+.39*dx,b+.39*dz,a-.39*dx,b-.39*dz,.261)
    }
  }
  // Querprofile auch im interpolierten Aussengitter. Die Wegmitte
  // steigt weiter mit dem Hang. Strasse, Wasser und bereits bearbeitete
  // Knoten bleiben stehen. Nur einzelne sehr steile Knicke längs mildern.
  // Beide Enden mit einbeziehen. Gerade an einer Spitzkehre treffen
  // zwei unterschiedliche Tangenten auf dasselbe Geländedreieck.
  narrow=true
  for(const {pieces} of trails?.values()??[])for(const {x,z,dx,dz,len} of pieces){
    const n=Math.ceil(len/.36)
    for(let i=0;i<=n;i++){
      const s=i*len/n,a=x+dx*s,b=z+dz*s
      const X=.43*dz,Z=-.43*dx
      const cross=Math.abs(height(a+X,b+Z)-height(a-X,b-Z))
      const climb=Math.abs(height(a-Z,b+X)-height(a+Z,b-X))
      if(cross<.028&&climb<.44||cover(a,b)!=='path')continue
      profile(a+X,b+Z,a-X,b-Z,.054)
      if(climb>.4||a< -1450)profile(a-Z,b+X,a+Z,b-X,a< -1450?.34:.396)
    }
  }
  function ausgleichen(durchlaeufe){
    for(let i=0;i<durchlaeufe;i++)for(const {terms,denom,limit} of rows){
      let d=0
      for(const [p,w] of terms)d+=p.y*w
      if(Math.abs(d)<=limit)continue
      const adjustment=(d-Math.sign(d)*limit)*.78/denom
      for(const [p,w] of terms)if(!p.fixed){
        p.y=Math.max(p.low,Math.min(p.high,p.y-adjustment*w))
      }
    }
    rows.length=0
  }
  ausgleichen(12)

  // Auf einem geraden Wegstück ist der Höhenunterschied zwischen
  // beiden Rändern stückweise linear. Spitzen liegen genau bei einem
  // Wechsel des Dreiecks links oder rechts, auch mitten in einer Kurve.
  function schnitte({x,z,dx,dz,len},u,v,besuch){
    function gitter(t,k){
      const end=t+k*len
      for(let i=Math.floor(Math.min(t,end))+1;i<Math.max(t,end);i++)besuch((i-t)/k)
    }
    besuch(0)
    for(const sign of [-1,1]){
      const a=x+sign*u,b=z+sign*v
      gitter(a,dx)
      gitter(b,dz)
      gitter(a-b,dx-dz)
    }
    besuch(len)
  }

  // Die noch nicht geschriebenen Rasterkorrekturen direkt auswerten.
  // Auch bislang nicht angefasste Profilstücke neben einem Knick zählen.
  function ziel(a,b){
    const id=a*8192+b,p=nodes.get(id)
    if(p)return p.y
    const alt=edits.get(id),h=height(a,b)
    return alt?h+(alt.target-h)*alt.weight:h
  }
  function hoehe(x,z){
    const a=Math.floor(x),b=Math.floor(z),s=x-a,t=z-b
    return ziel(a,b)*(1-Math.max(s,t))+ziel(a+1,b+1)*Math.min(s,t)+
      (s>t?ziel(a+1,b):ziel(a,b+1))*Math.abs(s-t)
  }
  // Der Waldpfad nordwestlich des Widisbergs gewinnt über 16 m
  // Höhe in einer einzigen Kurve. Die beidseitigen Hangkanten dürfen
  // weder in die Trittspur ragen noch in der Wegmitte einen Grat bilden.
  // Den Anstieg zwischen den beiden flacheren Stellen entlang der
  // vermessenen Kurve verteilen und seitlich in den Hang auslaufen lassen.
  for(const {pieces} of trails?.values()??[]){
    const start=pieces.find(p=>Math.hypot(p.x+1845.35,p.z+1124.46)<.05)
    const ende=pieces.find(p=>Math.hypot(p.x+1879.805,p.z+1128.66)<.05)
    if(!start||!ende)continue
    const weg=pieces.filter(p=>p.dist>start.dist-8&&p.dist<ende.dist+8)
    for(let a=-1886;a<=-1838;a++)for(let b=-1132;b<=-1118;b++){
      let dist=3.4,s
      for(const p of weg){
        const x=a-p.x,z=b-p.z,u=Math.max(0,Math.min(p.len,x*p.dx+z*p.dz))
        const d=Math.hypot(x-p.dx*u,z-p.dz*u)
        if(d<dist){dist=d;s=p.dist+u}
      }
      if(s===undefined)continue
      const p=point(a,b)
      if(p.fixed)continue
      const rand=Math.min(1,(3.4-dist)/1.82,1+(s-start.dist)/4,1+(ende.dist-s)/4)
      const y=28.79+16.13*(s-start.dist)/(ende.dist-start.dist)
      if(rand>0)p.y+=(y-p.y)*rand*rand*(3-2*rand)
    }
  }
  // Nur bei Restspitzen auch die angrenzenden 4-m-Zellen nacharbeiten.
  // Am Querprofil bleibt Reserve für interpolierte Bodenübergänge.
  const umfeld=new Set(),key=(x,z)=>Math.floor(x/4)*4096+Math.floor(z/4)
  for(const {pieces} of trails?.values()??[])for(const p of pieces){
    const {x,z,dx,dz}=p
    // Ein steiler Hang kann quer zur Achse fast eben sein. Die
    // Diagonalen für die Schrittlinie liegen an anderen Stellen als
    // jene für die Wegränder. Beide unabhängig abtasten.
    for(const [u,v,limit] of [[.42*dz,-.42*dx,.105],[.19*dx,.19*dz,.194]]){
      schnitte(p,u,v,s=>{
        const a=x+dx*s,b=z+dz*s
        if(Math.abs(hoehe(a+u,b+v)-hoehe(a-u,b-v))<limit)return
        const k=key(a,b)
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)umfeld.add(k+i*4096+j)
      })
    }
  }
  for(const {pieces} of trails?.values()??[])for(const p of pieces){
    const {x,z,dx,dz,len}=p
    if(!umfeld.has(key(x,z))&&!umfeld.has(key(x+dx*len,z+dz*len)))continue
    // Quer zur Gehlinie auch Punkte mit kleinem Anteil am Dreieck
    // beachten, wenn der Rest zur unveränderlichen Fahrbahn gehört.
    // Gleichzeitig den Anstieg entlang der Schrittlinie begrenzen.
    for(const [u,v,limit] of [[.42*dz,-.42*dx,.09],[.19*dx,.19*dz,.188]]){
      schnitte(p,u,v,s=>{
        const a=x+dx*s,b=z+dz*s
        profile(a+u,b+v,a-u,b-v,limit,.003)
      })
    }
  }
  // Nur in Wald, Feld und auf der Trittspur ist zusätzlicher Abtrag
  // möglich. Wasser, versiegelte Flächen und Strassenkanten sind fix.
  for(const {terms} of rows)for(const p of terms.keys()){
    const r=p.radius>.4?.61:.155
    p.low=p.y-r
    p.high=p.y+r
  }
  ausgleichen(96)
  for(const {a,b,id,y,original} of nodes.values()){
    if(Math.abs(y-original)>.003)edits.set(id,{a,b,target:y,weight:1})
  }
}
