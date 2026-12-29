// Werkstatt 2.9a. Die Welt liefert Ereignisse, die Werkstatt spielt
// dieselben Marken auf ihrer eigenen Uhr. Kein Timer und kein Vorgriff
// auf den nächsten Schuss, das nächste Fach oder den nächsten Griff.
import {puffer,schwingung,stoss} from './arsenal100.js'
import {ist29a} from '../werkstatt-29a.js'

// Körper der Schale (Hz), obere Resonanz, Ausschwingzeit (ms) und
// der kurze mechanische Impuls im Schuss. Eine Null bedeutet, dass
// das Spiel den Mechanismus über separate Zeitmarken betätigt.
const stimmen={
 pistol:[388,1573,19,36],compact:[504,1862,14,29],
 revolver:[262,1237,24,19],eagle:[206,865,31,57],taser:[756,2745,9,0],
 g18:[478,2021,12,23],b93:[426,1463,20,26],
 sw500:[183,1241,32,42],c96:[338,1807,20,51],
 mp:[226,978,14,43],mp5:[354,1529,21,55],uzi:[411,2084,23,39],
 p90:[297,822,12,38],vector:[137,661,19,32],mp7:[467,1562,15,41],
 bizon:[212,694,27,54],fmg9:[382,1082,12,46],mp9:[446,1611,17,37],
 p08:[493,2410,18,0],saa:[294,1305,28,0],vp9:[519,1754,12,0],
 m92:[458,2150,22,51],rhino:[284,1144,18,0],p210:[424,2237,25,56],
 ppsh:[241,1630,31,39],thompson:[184,852,26,58],
 mac10:[406,1825,16,30],vz61:[454,2293,18,46]
}

export function ausbau29a(g){
 if(!g||!Object.hasOwn(stimmen,g.id))return false
 // Eigene Bauteile kann man auch ohne den passenden Vorschlag übernehmen.
 return ist29a(g.gehaeuse)||
  (g.id==='m92'||g.id==='p210')&&g.slide&&g.slide!=='standard'||
  g.id==='rhino'&&g.extra==='speedloader'
}

// Frühe C96-Takes liegen als offene Aufnahmen in der Bank. Die vier
// gedämpften Varianten entstehen erst beim ersten Einsatz des Aufsatzes.
export function ladeC96(ctx,clips){
 if(clips.has('c96Quiet0'))return
 for(let i=0;i<4;i++)puffer(ctx,clips,'c96Quiet'+i,.225,x=>{
  const f=[1,.978,1.028,.993][i]
  stoss(x,0,9130+861*i,.79,.007,.54)
  stoss(x,.002,3072+334*i,.83,.024,.095)
  schwingung(x,.001,162*f,.38,.023)
  schwingung(x,.004,598*f,.19,.018)
  schwingung(x,.016,332,.18,.019)
  stoss(x,.077,7011+173*i,.56,.006,.76)
  schwingung(x,.078,1287*f,.17,.011)
 })
}

// Der kurze Impuls sitzt in der Kopie des originalen Takes. So bleibt
// pro Schuss auch bei Doppelhaltung und Feuerstössen eine Direktstimme.
// Kein zweites Schussereignis und keine Veränderung des Serienpuffers.
export function schuss29a(ctx,clips,take,g,leise){
 if(!ausbau29a(g)||!clips.has(take))return take
 const offen=g.gehaeuse==='frei29',id=g.id
 const key='29a_'+id+'_'+take+(offen?'_frei':'_modern')
 if(clips.has(key))return key
 const b=clips.get(take),original=b.getChannelData(0)
 const [f,h,ms,impuls]=stimmen[id],t=ms*.001
 const x=new Float32Array(Math.min(original.length,6400))
 const pegel=leise?.105:.165
 schwingung(x,.004,f*(offen?.87:1),pegel,t)
 schwingung(x,.009,h*(offen?1.17:1),pegel*(offen?.93:.54),t*.57)
 if(impuls){
  const ab=impuls*.001
  // Tiefe Masse hinter der vorderen Schale der Vector. Die drei Punkte
  // der 93R erhalten je einen kurzen Anschlag pro echtem Schuss.
  if(id==='vector'){
   schwingung(x,ab,101,.46,.017)
   stoss(x,ab,f*721,1.09,.009,.22)
  }else if(id==='b93'){
   schwingung(x,ab,1832,.22,.007)
   stoss(x,ab,8192,.38,.003,.71)
  }else{
   schwingung(x,ab,h*.59,.16,t*.71)
   stoss(x,ab,h*729,.31,.006,.63)
  }
 }
 const kopie=ctx.createBuffer(1,original.length,b.sampleRate),y=kopie.getChannelData(0)
 y.set(original)
 for(let j=0;j<x.length;j++){
  const a=y[j],blende=Math.min(1,(x.length-1-j)/128)
  y[j]=a+blende*(1-a*a)*.47*Math.tanh(2*x[j])
 }
 clips.set(key,kopie)
 return key
}

// Eine kurze Kontur je tatsächlichem Kontakt. Der Materialkanal für
// Griffbelag und der Fall auf den Boden bleiben separat.
function kontur(e,g,frei){
 const {action:k,inspection,empty,id}=e
 if(e.schnell||k==='insert'&&id==='revolver'&&g.extra==='speedloader')return 'lader'
 if(k==='slide'&&!inspection&&empty===undefined)return 'fang'
 if(k==='dry')return 'leer'
 if(k==='suppressor')return 'gewinde'
 if(k==='mode')return 'wahl'
 if(k==='shell')return 'patrone'
 if(k==='eject')return 'auswurf'
 if(k==='grip'){
  if(id==='thompson'||id==='c96'&&g.schaft==='wood')return 'holz'
  if(id==='mac10')return 'schlaufe'
  return 'griff'
 }
 if(id==='fmg9'&&inspection)return k==='fold'?'falten':'entfalten'
 if(id==='g18'&&inspection&&frei)return k==='click'?'anzeigeAuf':'anzeigeZu'
 if(id==='mp7'&&inspection){
  if(k==='tick'&&g.support==='fold')return 'klappgriff'
  if(k==='lock'&&g.schaft==='telescopic'&&!g.geklappt)return 'stuetze'
 }
 if(id==='p08'&&(k==='boltBack'||k==='boltForward'))return k==='boltBack'?'knieAuf':'knieZu'
 if(id==='mp5'&&k==='boltForward')return 'schlag'
 if(id==='saa'&&k==='cock')return 'hahn'
 if(k==='index'||id==='revolver'&&k==='tick')return 'klinke'
 if(k==='open'||k==='unlatch')return 'entriegeln'
 if(k==='out')return 'ziehen'
 if(k==='insert')return 'einsetzen'
 if(k==='lock'||k==='latch')return 'raste'
 if(k==='boltBack')return 'spannen'
 if(k==='boltForward'||k==='slide')return 'schliessen'
 if(k==='spring')return 'feder'
 if(k==='click'||k==='tick')return 'taster'
 return null
}

const pegel={
 griff:.29,schlaufe:.35,holz:.42,leer:.41,wahl:.47,taster:.44,patrone:.44,auswurf:.48,
 falten:.61,entfalten:.64,anzeigeAuf:.49,anzeigeZu:.53,klappgriff:.53,stuetze:.55,
 knieAuf:.64,knieZu:.62,schlag:.78,hahn:.61,klinke:.48,fang:.68,lader:.56,
 entriegeln:.49,ziehen:.5,einsetzen:.54,raste:.62,spannen:.62,schliessen:.63,
 feder:.41,gewinde:.44
}
const gleiten=new Set(['spannen','ziehen','einsetzen','schliessen','gewinde'])
const metall=new Set(['feder','fang','schliessen','spannen','taster','anzeigeAuf','anzeigeZu'])
const magazin=new Set(['ziehen','einsetzen','entriegeln','raste','taster'])
const schlitten={match:1.073,stainless:1.14,tactical:.93,heavy:.77,extended:.86,light:1.18}

function kontakt(x,id,k,frei,trommel){
 const [f,h,ms]=stimmen[id],d=ms*.001,seed=h*5303+k.charCodeAt(0)
 const resonanz=f*(frei?.88:1),kante=h*(frei?1.12:1)
 const klack=(ab,ton,kraft,zeit=d,rau=.68)=>{
  stoss(x,ab,seed+Math.round(ab*32000),kraft,.0048,rau)
  schwingung(x,ab,ton,.51*kraft,zeit)
  schwingung(x,ab+.001,ton*2.21,.21*kraft,.49*zeit)
 }
 const abrieb=(ab,dauer,rau=.32)=>stoss(x,ab,seed+131,1.47,dauer*.48,rau,dauer*.48)
 if(k==='holz'||k==='griff'||k==='schlaufe'){
  const holz=k==='holz'
  klack(0,resonanz,holz?1.03:.59,.017,holz?.29:.16)
  abrieb(.003,k==='schlaufe'?.094:.054,k==='schlaufe'?.54:.22)
  if(holz)for(let j=0;j<5;j++)schwingung(x,.018+.009*j,f*(1.64+.052*j),.156,.012)
  if(k==='schlaufe')klack(.073,kante,.54,.009)
 }else if(k==='knieAuf'||k==='knieZu'){
  // P08 öffnet und schliesst über zwei verschiedene Marken im Spiel.
  klack(0,k==='knieAuf'?kante:kante*.73,1,.016)
  schwingung(x,.004,resonanz,.35,d)
 }else if(k==='falten'||k==='entfalten'||k==='stuetze'||k==='klappgriff'){
  const falt=k==='falten',griff=k==='klappgriff'
  klack(0,kante*(falt?.45:griff?.78:1),.88)
  abrieb(.003,falt?.071:.04)
  klack(falt?.084:griff?.022:.052,resonanz*(falt?1:griff?1.7:1.26),1.04)
  if(k==='entfalten')klack(.076,kante,.73)
 }else if(k==='schlag'){
  stoss(x,0,seed,2.15,.013,.37)
  klack(.002,174,1.5,.028,.29)
  abrieb(.006,.047,.57)
  klack(.046,kante*.83,1,.022)
 }else if(k==='auswurf'||k==='lader'||k==='patrone'){
  const einzeln=k==='patrone',lader=k==='lader'
  klack(0,kante*(einzeln?1.34:.64),.93,.016)
  if(!einzeln)for(let j=0;j<4;j++)klack(.007+j*(lader?.004:.019),kante*(1.9+j*.27),.58-j*.073,.016)
  klack(einzeln?.016:lader?.04:.086,resonanz*1.54,lader?1.3:.73,.023)
 }else if(k==='klinke'||k==='hahn'||k==='gewinde'){
  klack(0,kante*.69,.8)
  const n=k==='gewinde'?6:3
  for(let j=1;j<=n;j++)klack(j*(k==='hahn'?.026:.013),kante*(1.41-j*.109),j===n?.98:.51,.011)
 }else if(k==='anzeigeAuf'||k==='anzeigeZu'||k==='wahl'||k==='leer'){
  klack(0,kante*(k==='leer'?.61:k==='anzeigeAuf'?1.26:1),.86,.009)
  if(k!=='leer')klack(k==='wahl'?.011:.023,resonanz*(k==='anzeigeZu'?1:1.63),1,.014)
 }else{
  const weg=gleiten.has(k),aus=k==='ziehen'||k==='spannen'||k==='entriegeln'
  const weich=id==='p90'||id==='taser'||id==='mp'
  const ziel=aus?kante*(k==='entriegeln'?1:.71):resonanz*(k==='fang'?1.91:k==='feder'?2.09:1)
  klack(0,ziel,1,d,weich?.37:.79)
  if(weg)abrieb(.001,id==='vp9'?.108:.061)
  if(k==='feder'||k==='taster')schwingung(x,.008,kante,.4,d*1.23)
  if(k!=='fang')klack(weg?(id==='vp9'?.09:.043):.013,aus?resonanz:kante*.89,.77,.016)
  if(trommel){
   // Deckel und breite Hülse der Trommel reagieren auch beim Prüfen.
   klack(.018,kante*1.57,.68,.035)
   schwingung(x,.012,148,.58,.042)
  }
  if(id==='bizon'&&weg)for(let j=1;j<=6;j++)klack(.013*j,kante*(.96-.05*j),.46,.008)
  if(id==='p90'&&weg)klack(.071,550,.86,.012,.29)
  if(id==='taser'&&k==='raste')klack(.027,2530,.53,.006)
  if(id==='mp'&&k==='raste'||id==='eagle'&&k==='schliessen')klack(.017,117,1.37,.032,.26)
  if(id==='p210'&&k==='schliessen')schwingung(x,.024,3541,.24,.045)
  if(id==='uzi'&&k==='einsetzen')klack(.056,592,.94,.014)
  if(id==='vz61'&&k==='schliessen')klack(.022,kante*.83,.77,.019)
 }
}

export function griff29a(ctx,clips,e,g){
 if(!ausbau29a(g)||g.id!==e.id)return null
 return grundgriff29a(ctx,clips,e,g,g.gehaeuse==='frei29')
}
export function grundgriff29a(ctx,clips,e,g,frei){
 if(!Object.hasOwn(stimmen,g.id))return null
 const k=kontur(e,g,frei)
 if(!k)return null
 const {id}=g
 const trommel=magazin.has(k)&&(g.magazine==='drum'||g.magazine==='twin')
 const clip='29a_'+id+'_'+k+(frei?'_frei':'')+(trommel?'_trommel':'')
 if(!clips.has(clip))puffer(ctx,clips,clip,gleiten.has(k)||trommel?.244:.182,
  x=>kontakt(x,id,k,frei,trommel))
 const rate=metall.has(k)?schlitten[g.slide]??1:1
 return {clip,pegel:pegel[k]*(e.inspection?.89:1),rate}
}
