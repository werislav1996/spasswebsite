// 3.2c · Material der Beschläge an Pistolen, Revolvern und MPs.
// Körper und Kante in Hz, Ausschwingzeit in ms und erster Tiefpass.
import {schwingung,stoss} from './arsenal100.js'

const material={
 pistol:[433,2697,12,.44],compact:[879,3543,8,.57],eagle:[212,1641,39,.25],
 g18:[654,3834,9,.68],b93:[572,2136,15,.39],c96:[347,1987,18,.24],
 p08:[465,3182,31,.78],vp9:[798,2543,13,.46],m92:[689,2915,22,.78],
 p210:[911,3464,16,.72],revolver:[513,2671,28,.54],sw500:[244,1449,43,.39],
 saa:[382,2204,32,.49],rhino:[607,2488,13,.62],
 mp:[735,3114,12,.59],mp5:[333,1703,17,.33],uzi:[318,2191,34,.52],
 p90:[832,1963,8,.24],vector:[267,1049,11,.29],mp7:[649,2682,13,.66],
 bizon:[293,1192,19,.37],fmg9:[527,1904,9,.32],mp9:[744,3376,11,.72],
 ppsh:[283,1817,37,.59],thompson:[253,1487,24,.33],mac10:[498,2035,17,.18],
 vz61:[923,3964,12,.74]
}
export const hatKlang32c=id=>Object.hasOwn(material,id)

// Nur der Materialanteil. Der erste Anschlag, Dämpfer, Raum und Munition
// kommen weiterhin aus derselben Aufnahme wie beim unveränderten Kit.
export function antwort32c(x,id,k){
 const [f,h,ms,hell]=material[id],d=ms*.001,keim=h*73
 const klick=(t,hz,kraft=1,dauer=d,farbe=hell)=>{
  stoss(x,t,keim+Math.round(t*32000),kraft,.004,farbe)
  schwingung(x,t,hz,.49*kraft,dauer)
  schwingung(x,t+.001,hz*1.62,.21*kraft,dauer*.63)
 }
 const zug=(t,dauer,farbe=hell,kraft=2.3)=>stoss(x,t,keim+211,kraft,dauer,farbe,dauer*.42)
 if(k==='schuss'){
  // Freier Einsatz bis 9 ms, dann der kurze Impuls im Gehäuse.
  klick(.009,f,.94)
  schwingung(x,.014,h,.22,d*.53)
  if(id==='eagle'||id==='sw500')klick(.019,f*.61,1.23,.032,.17)
  if(id==='pistol'||id==='p210')schwingung(x,.017,h*1.23,.35,d)
  if(id==='m92')klick(.018,h,.91,.014)
  if(id==='b93'||id==='g18')klick(.021,h*.83,.72,.007)
  if(id==='mac10')zug(.022,.027,.13)
  return
 }
 const schliessen=['sitz','riegel','rast','lock','latch','boltForward','insert','zurueck','anschlag'].includes(k)
 if(k==='grip'||k==='loesen'||k==='ansetzen'){
  zug(0,.03,hell*.47)
  klick(.009,f,.68,d,.18)
  return
 }
 // Die Schlaufe läuft dem Gehäuse hinterher und streicht am Bügel entlang.
 if(id==='mac10'&&k==='anschlag'){
  zug(0,.029,.16,3.4)
  zug(.077,.018,.22,1.62)
  return
 }
 klick(0,schliessen?f:h,.93)
 schwingung(x,.005,schliessen?h:f,.31,d*.76)
 const magazin=k==='out'||k==='insert'
 if(id==='pistol'&&k==='anschlag')klick(.007,h,.76,.008)
 if(id==='eagle'&&k==='anschlag')klick(.006,f*.67,1.41,.028,.17)
 if(id==='m92'&&k==='anschlag')schwingung(x,.003,h*1.17,.45,.021)
 if(id==='p210'&&k==='anschlag')klick(.004,h*.76,.71,.009)
 if(id==='compact'&&magazin){
  zug(.002,.018,.36)
  klick(k==='out'?.008:.033,h*1.14,.95,.006)
 }
 if(id==='g18'&&k==='mode')klick(.029,f*2.1,1.13,.008)
 if(id==='b93'&&(k==='vor'||k==='zurueck')){
  zug(0,.019,.25)
  klick(.015,h*1.36,1.22,.009)
 }
 if(id==='c96'){
  if(k==='insert')zug(.003,.04,.35)
  if(k==='shell')klick(.008,f,.81,.01,.15)
  if(k==='boltForward')klick(.012,f*.72,1.12,.026,.2)
 }
 if(id==='p08'&&(k==='boltBack'||k==='boltForward'))
  klick(schliessen?.006:.012,h*(schliessen?.71:1.12),.83,.016)
 if(id==='vp9'&&(k==='boltBack'||k==='boltForward')){
  zug(.001,.044,.32)
  for(let i=0;i<4;i++)klick(.006+i*.011,h*.76,.53,.005)
 }
 // Die sechs Finger des Sterns klingen gegeneinander. Der Schnelllader
 // der .500 bleibt trotz fünf gleichzeitig gebuchter Patronen ein Kontakt.
 if(id==='revolver'&&k==='eject')
  for(let i=0;i<6;i++)klick(.008+i*.006,h*(.79+.09*(i%4)),.63,.018)
 if(id==='sw500'&&k==='shell'){
  klick(.008,f*.78,1.28,.021)
  for(let i=0;i<5;i++)schwingung(x,.014+i*.003,h*(.9+.043*i),.34,.023)
 }
 if(id==='saa'&&(k==='shell'||k==='cock'))klick(.028,h*1.29,.81,.013,.75)
 if(id==='rhino'&&(k==='shell'||k==='index'))klick(.013,f*1.61,.84,.009,.34)
 if(id==='mp'&&(k==='vor'||k==='lock'||k==='zurueck'))klick(.012,h*.77,.91,.007)
 if(id==='mp5'&&k==='boltForward'){
  stoss(x,0,keim,2.1,.013,.24)
  klick(.006,f*.61,1.21,.022)
  klick(.039,h,.84,.012)
 }
 if(id==='uzi'&&k==='spring')schwingung(x,.006,h*.65,.48,.031)
 if(id==='p90'&&magazin){
  zug(0,.042,.21)
  klick(k==='out'?.012:.051,h*.72,.83,.006)
 }
 if(id==='vector'&&k==='anschlag')klick(.005,f*.62,1.46,.015,.17)
 if(id==='mp7'&&(k==='vor'||k==='riegel')){
  zug(0,.027,.29)
  klick(.018,h,.93,.009)
 }
 if(id==='bizon'&&magazin)
  for(let i=0;i<5;i++)klick(.006+i*.014,f*(1.48-.12*i),.84-.06*i,.012)
 if(id==='fmg9'&&(k==='fold'||k==='vor'||k==='zurueck')){
  klick(.007,f*.52,1.31,.026,.22)
  klick(.021,h*.93,.83,.008)
 }
 if(id==='mp9'&&(k==='vor'||k==='zurueck'))klick(.008,h*1.21,.89,.009)
 if(id==='ppsh'&&magazin){
  zug(.002,.029,.35)
  schwingung(x,.008,f*1.07,.5,.046)
  klick(.038,f*.7,1.04,.022)
 }
 if(id==='thompson'&&k==='anschlag')klick(.009,f*1.74,1.05,.022,.23)
 if(id==='vz61'&&(magazin||k==='lock'))klick(.012,h*.84,.97,.009)
}

// Nur Bewegungen ohne vorhandenes Waffenereignis. Die Anschläge folgen
// der Simulationsuhr, auch bei Zeitlupe, Salven und getrennten Händen.
// MP und MP7 schliessen mit lock bzw. dem Riegel des Kits. Das
// Einklappen der FMG-9 besitzt bereits die Marke fold.
const pruefen={mp:[.34,.55],mp7:[.61],fmg9:[.32,.76],mp9:[.34,.57]}
const anschlag={pistol:.079,eagle:.172,m92:.077,p210:.092,vector:.027,thompson:.079,mac10:.045}
export function kontakte32c(s,g,marke){
 const {w}=s,{id}=g
 if(w.inspect&&pruefen[id]){
  const {start,duration}=w.inspect,[a,b]=pruefen[id]
  if(id==='mp7'&&(g.akimbo||g.geklappt||g.schaft!=='telescopic'))return
  // Beim Paar ersetzt die gemeinsame Handprüfung die Einzelmarken
  // lock und fold. Die jeweils angehobene Waffe ist vorne im Stereobild.
  if(id!=='fmg9'||g.akimbo)marke('vor',start+a*duration,g,g.akimbo?'R':'L')
  if(b&&(id!=='mp'||g.akimbo))marke('zurueck',start+b*duration)
 }
 if(id==='b93'&&s.probenStart!=null){
  marke('vor',s.probenStart+.36)
  marke('zurueck',s.probenStart+1.36)
 }
 const ab=anschlag[id]
 if(ab&&w.pulses)for(const p of w.pulses){
  // Bei leerem Magazin bleibt der Schlitten hinten. Masse und
  // Schlaufe schlagen auch beim letzten Schuss an.
  if(!p.under&&(!p.last||id==='vector'||id==='mac10'||id==='thompson'))
   marke('anschlag',p.time+ab,g,p.hand)
 }
}
