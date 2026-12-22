// Erdgeschoss und Verkehr. Die Trottoirs gehören zur jeweiligen Spielzone,
// ohne weitere Ziele oder Wegpunkte im Dienstplan anzulegen.
export const laeden=Array.from({length:7},(_,i)=>-175+8.31*i)
export const galerie=[-231.69,-226.69,-217.21,-212.31]
export const buchen=[-210,-203,-195,-187]
export const ladenTiefe=[1.28,1.12,.72,.55,.89,1.03,.86]
export function altstadtPlan(m,solid){
 const N=m.nodes
 const pflaster=(ort,x1,x2,z1,z2)=>{
  const {name,phase,y}=N[ort]
  ;(m.podeste??=[]).push({name,phase,y,x:(x1+x2)/2,z:(z1+z2)/2,w:x2-x1,d:z2-z1})
 }
 const bau=(id,x,y,z,w,h,d,farbe,stil=17,mat='concrete',modell=false)=>
  solid('sbau',x,y,z,w,h,d,mat,{bau:true,id,farbe,stil,modell})
 // Die Seitenstützen sitzen jenseits der Kabine. Die obere Brüstung
 // trägt das vorhandene Wegschild auf der Wasserseite der Plattform.
 pflaster('Uferlift',-239,-231,134.5,149.5)
 for(const z of [133.31,150.69])for(const x of galerie)
  bau('Galeriepfeiler',x,5.46,z,.97,11.1,1.1,0x998a6c,2)
 bau('Wegtafel',-230.47,12.59,142,.38,1.18,4.8,0x7a8575)
 bau('Uferlinde',-260,1.65,138,.42,3.3,.42,0x49362b,19,'wood',true)
 for(const x of [-246.93,-243.07])bau('Velodach',x,1.33,151.7,.11,2.66,.11,0x506563,6,'metal')
 for(const z of [133.08,140.92])bau('Zytbogen',-196,13.5,z,2.6,3,1.24,0xa69779,2)
 for(const x of buchen)bau('Promenadenbaum',x,13.9,130.5,.42,3.8,.42,0x63513e,19,'wood')
 pflaster('Laubenausgang',-211.5,-179.5,130,146.5)
 for(const z of [130.1,146.4])bau('Promenadenrand',-195.5,12.44,z,32,.88,.32,0xaaa790,2)
 bau('Laubenabschluss',-179.38,12.53,152.75,.24,1.06,12.2,0xa09680,2)
 for(const x of [-164.75,-135.25])bau('Gassenrand',x,12.46,158.83,21.5,.92,.32,0xada488,2)
 // Die bestehenden zwei Pfeilerreihen sind feste Möbel. Das grosse
 // Wandfeld gegen die Fahrgasse entfällt einschliesslich Verglasung.
 Object.assign(N.Lauben,{h:5.2,sides:{S:[[-179.5,-120.5]]},inventar:'bankS32 bankS68'})
 pflaster('Lauben',-179.5,-120.5,151,158.85)
 pflaster('Endhalt',-154,-146,158.85,166)
 pflaster('Läuferbrunnen',-120.5,-115.5,132.8,138)
 pflaster('Läuferbrunnen',-120.5,-115.5,152,155)
 for(const [j,x] of laeden.entries()){
  const d=ladenTiefe[j]
  bau('Ladenauslage',x,13.45,133+d/2,7.98,2.9,d,0x4a4a3d,19,'wood',true)
 }
 // Der Brunnenrand und die beiden Umgänge um den Marktstand stammen
 // aus dem Gefechtsraum. Die Säule beginnt erst oberhalb der Wanne.
 N.Marktgasse.inventar='blumenN72 telefonE32'
 bau('Brunnensäule',-103.87,14.18,138.2,.4,2.3,.4,0xc4b295)
 // Die bestehenden Trottoirs Laubengasse, Zeitungsplatz und Bogenhof
 // lassen sich zwischen den Kopfbauten in voller Breite queren.
 for(const s of [-1,1]){
  for(const [z,d] of [[95.5,4.95],[119.6,9.45]])
   bau('Randhaus',-90+s*4.66,14.42,z,.58,4.84,d,0xaea084,2)
  bau('Cafégasse',-90+s*3.71,14.2,56,.4,4.4,22,0xa79879,2)
 }
 for(const x of [-99.84,-79.31])bau('Hofwand',x,14.41,106.42,.45,4.84,16.86,0xaaa081,2)
 bau('Passagendecke',-90,17.12,119.55,9.4,.48,9.45,0xb8ae94)
 pflaster('Passage',-93.51,-86.49,45,67)
 Object.assign(N.Passage,{portal:4.8,inventar:'regalW22',sides:{S:[[-93.75,-87.45]],N:[[-93.75,-86.25]]}})
 N.Café.portal=6.8
 bau('Gefallener Stuhl',-98.05,12.105,39.27,.94,.21,.55,0x75533c,19,'wood',true)
 N.Setzerei.inventar='rollenN26 bandN69 regalS76'
 for(const x of [-215.4,-211.8,-208.2])bau('Setzkasten',x,12.68,88.35,3.28,1.36,1.12,0x795136,19,'wood')
 // Schmale, tiefe Leibungen statt einer einzigen durchgehenden Glaswand.
 const s=N.Setzerei
 s.sides={S:[[s.x-s.w/2,s.x+s.w/2]]}
 for(const [y,h] of [[12.53,1.06],[15.875,.65]])solid('swall',s.x,y,89,s.w,h,.15)
 for(let j=0;j<13;j++){
  const b=s.w/13,x=s.x-s.w/2+(j+.5)*b
  solid('sglass',x,14.305,89,b-.34,2.49,.11,'glass')
  solid('swall',x-b/2+.085,14.305,89,.17,2.49,.15)
  solid('swall',x+b/2-.085,14.305,89,.17,2.49,.15)
 }
 // Das Bürofenster blickt nach Süden auf die Rückseite der Lauben.
 N.Zeitungsbüro.window='S'
 N.Zeitungsbüro.sides={S:[[-166.46,-164.48]]}
 for(const [y,h] of [[12.45,.9],[15.34,1.72]])solid('swall',-165.47,y,90.5,1.98,h,.15)
 solid('sglass',-166.39,13.69,89.54,.09,1.54,1.87,'glass')
 N.Zeitungsbüro.inventar='regalW31 aktenW69 pultS26 pultS36 pultS69 uhrE24'
}
