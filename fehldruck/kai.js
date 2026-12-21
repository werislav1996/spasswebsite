// Der Zollhof erhält die alte Strasse als Durchfahrt. Das Deck und die
// Gangways schliessen weiterhin am alten Kai an. Masse in Weltmetern.
export function hafenbau(m){
 const {block,wall,ramps,decks,rails,sign}=m
 const rand=(x,z,w,d)=>block('rim',x,0,z,w,1.49,d)
 rand(48,0,96,.32);rand(96,40,.32,80);block('rim',96,0,85,.32,.82,10);rand(77.5,90,37,.32)
 rand(59,94.5,.32,9);rand(29.5,99,59,.32)
 // Gedecktes Wiegehaus. Ein freier Streifen neben der Waage verbindet
 // die Ausfahrt mit der Lastgasse, ohne dass jemand ans Pult muss.
 block('roof',17,4.86,93.1,26,.26,10.8)
 for(const x of [4.2,16,29.8])for(const z of [88.1,98])block('pier',x,0,z,.31,4.87,.31)
 wall(9,0,97.94,9.6,.23,4.86)
 wall(4.19,0,93,.23,9.8,4.86)
 block('waegung',9,.01,95.63,6.2,1.04,1.21,'wood')
 block('waegeAnzeige',16,0,96.27,.43,2.54,.44)
 block('container',47,0,91,13,3.1,4)
 sign('ZOLLWAAGE   /   04',10.25,3.87,97.78,8.3,.93,Math.PI)
 sign('NORDKAI  ↑',17,3.39,56.23,3.72,.728,0)
 wall(17,3.04,56,3.61,.4,3.96)
 // Die blickdichte Einfahrt liegt ausserhalb beider Absetzflächen.
 block('container',36,0,76,4,3.1,5)
 // Der Plan am Ersatzteillager reicht bis knapp unter die Sicht des Kranführers.
 block('stauplan',45.35,0,60.25,8.5,4.48,.22,'metal')
 // Dritter Aufstieg durch den Geräteschuppen. Sein Podest überspannt die
 // Containergasse und ist mit dem Kopf der nördlichen Galerie verbunden.
 ramps.push([30,34,50,63,'z',5,0])
 decks.push([29,53,46,50,5],[45,53,50,57,5])
 rails.push([29,46,46,46,5],[29,46,29,50,5],[29,50,30,50,5],[34,50,45,50,5])
 wall(29.76,0,54.87,.22,17.74,8.1)
 wall(34.31,0,56.98,.22,13.96,8.1)
 block('laufblech',39.5,5,50.09,11.01,1.85,.12,'metal')
 block('roof',32,8.1,55.06,5.05,.21,18.6)
 sign('GERÄTE   /   K 04   ↑',32.03,4.21,64.24,4.03,.798,0)
 block('wall',32.03,3.73,64,4.62,.28,4.47)
 sign('KANZEL  →',32.06,6.98,46.49,4.31,.771,0)
 // Klappfenster mit freier Stirnöffnung. Seitenscheiben halten den Wind ab.
 block('roof',49,8.21,53.52,8.39,.21,7.35)
 block('glass',45.05,5,53.5,.09,3.21,7,'glass')
 for(const x of [45.1,52.9])block('pier',x,0,56.88,.21,8.21,.21)
 for(const x of [45.8,52.2])block('kanzel',x,5,56.94,1.5,3.21,.11,'glass')
 block('kanzelSockel',49,5,56.94,5,.41,.11)
 // Abschirmung der Südtreppe. Die Wachen können an der Stirnkante vorbei,
 // vom Pult aus ist die gesamte Falllinie beider Gebinde einsehbar.
 for(let i=0;i<8;i++){
  const h=5-5*i/8
  block('windblech',53,Math.max(0,h-.93),56+(i+.5)*17/8,.11,2.78,17/8,'metal',{stoss:i})
 }
 // Der Maschinenaufgang hängt von der festen Kranbrücke über das Deck.
 // Die MS kann sich darunter um ihre vollen 2,2 m verschieben.
 ramps.push([73,76,46,61,'z',5,0])
 block('maschinenluke',73.65,0,66.8,2.37,1.94,1.46,'metal',{dynamic:'frachter',sweepZ:2.2})
 sign('MASCHINEN   ↓',74.5,7.26,45.6,3.19,.67,Math.PI)
 for(const x of [39.8,44.2])block('gantry',x,0,73.7,.12,1.25,7.32,'metal',{dynamic:'sperrBucht'})
 for(const z of [70.1,77.3])block('gantry',42,0,z,4.4,1.25,.12,'metal',{dynamic:'sperrBucht'})
}
