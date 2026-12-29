// Werkstatt 2.9b und 2.9c. Alle Quellen teilen sich die 32-kHz-Tonbank
// und den Raum des Spiels. Die Simulation gibt den Takt vor.
import {puffer,schwingung,stoss} from './arsenal100.js'
import {ist29bc} from '../werkstatt-29bc.js'

// Schale und Beschlag (Hz), Ausklingen der Schale und Spiel der
// bewegten Masse (ms). Eine Null lässt die Zeitmarke allein erklingen.
const stimmen={
 carbine:[348,1782,14,59],sg550:[396,1695,18,73],akm:[267,1263,25,89],
 lever:[307,2291,32,0],lmg:[195,1134,18,0],gatling:[418,2220,9,0],
 scar:[184,987,22,101],aug:[361,1270,13,74],famas:[420,1646,15,49],
 g36c:[382,1483,12,64],m60:[147,915,26,0],mg42:[466,2341,11,0],
 stgw57:[287,2157,24,69],g11:[443,1148,9,0],pkm:[216,1421,26,0],
 rifle:[271,1789,26,0],fern:[223,1232,25,0],m82:[138,872,32,0],
 bow:[571,2418,28,0],vss:[247,1165,25,74],s18:[108,731,37,168],
 svd:[256,1551,23,86],m14ebr:[274,1932,21,67],g28:[231,1354,24,91],
 sg550sn:[347,1891,19,87],sks:[294,1766,24,94],k31:[316,2113,27,0],
 fal:[226,1206,26,74],an94:[471,1817,12,29],wa2000:[199,1071,22,114],
 mosin:[245,2129,29,0],g3:[193,1544,24,82],sg553:[389,1727,15,54],
 m1919:[142,846,31,0],lewis:[241,1592,23,74],chauchat:[161,967,34,159],
 m95:[127,768,35,0],bren:[281,1349,22,62],dp27:[217,1513,27,77],
 m1918:[254,1115,24,84],mag58:[188,1281,22,0],rpd:[306,1896,19,0],
 pump:[224,1379,28,0],gl:[167,871,35,0],rocket:[118,630,38,0],
 flare:[422,1841,19,0],sechser:[163,795,27,0],rotation:[176,958,24,84],
 quad:[141,823,29,0],spas:[206,1107,26,87],aa12:[226,1233,24,72],
 xm25:[186,1044,21,109],ksg:[282,1346,18,0],nail:[618,2610,12,0],
 rivet:[169,939,32,0],flamer:[259,963,18,0],bar:[376,2751,44,0],
 shield:[369,1830,17,65],harpoon:[312,1326,31,0],benelli:[249,1275,23,78],
 w1897:[195,1661,29,0],striker:[182,1464,26,0],shockwave:[253,1554,22,0],
 six12:[231,1312,20,0]
}

const frei=g=>g.gehaeuse==='frei29b'||g.gehaeuse==='frei29c'
export const ausbau29bc=g=>!!g&&Object.hasOwn(stimmen,g.id)&&ist29bc(g.gehaeuse)

// Vier zusätzliche gedämpfte Aufnahmen für die früheren Tonbänke.
// Die 100er-Bank erzeugt ihre eigenen bereits in ladeKlang100.
const leise={
 g11:[121,192],sw500:[81,443],
 stgw57:[86,447],pkm:[72,316],sks:[96,398],k31:[81,427],ksg:[78,357]
}
export function ladeLeise29bc(ctx,clips,id){
 if(!Object.hasOwn(leise,id)||clips.has(id+'Quiet0'))return
 const [bass,ms]=leise[id],[f,h,,rueck]=id==='sw500'?[338,2802,0,0]:stimmen[id]
 for(let i=0;i<4;i++)puffer(ctx,clips,id+'Quiet'+i,ms/1000,x=>{
  const v=[1,.987,1.024,.98][i],a=h*731+i*9709
  stoss(x,0,a,.92,.009,.53)
  stoss(x,.002,a+77,1.38,.034,.106)
  schwingung(x,.002,bass*v,.53,ms*.000086)
  schwingung(x,.004,bass*2.35*v,.32,.018)
  schwingung(x,.013,f,.24,.023)
  if(id==='ksg')stoss(x,.018,a+341,1.2,.024,.23)
  if(rueck){
   stoss(x,rueck/1000,a+96,.66,.007,.73)
   schwingung(x,rueck/1000,h*.46,.21,.017)
  }
 })
}

// Der erste Druckimpuls bleibt aus der bestehenden Aufnahme erhalten.
// Der kurze Nachklang wird nur in der Kopie des Takes eingefärbt.
export function schuss29bc(ctx,clips,take,g,gedaempft){
 if(!ausbau29bc(g)||!clips.has(take))return take
 const {id}=g,offen=frei(g),pumpe=id==='spas'&&g.fireMode==='pump'
 const key='29bc_'+id+'_'+take+(offen?'_frei':'_modern')+(pumpe?'_pump':'')
 if(clips.has(key))return key
 const [f,h,d,r]=stimmen[id],t=d*.001
 const b=clips.get(take),x=b.getChannelData(0)
 const y=new Float32Array(Math.min(x.length,8192))
 const leise=gedaempft?.095:.17
 schwingung(y,.003,f*(offen?.84:1),leise,t)
 schwingung(y,.007,h*(offen?1.13:1),leise*(offen?.94:.48),.67*t)
 if(r&&!pumpe){
  const ab=r*.001
  const schwer=id==='s18'||id==='chauchat'
  schwingung(y,ab,f*1.48,schwer?.32:.18,t)
  stoss(y,ab,h*358,schwer?.81:.43,.007,schwer?.35:.7)
  if(id==='vss')schwingung(y,ab,h,.28,.018)
  if(id==='lewis'||id==='dp27'){
   // Genau ein kurzes Rattern des Tellers pro verschossenem Schuss.
   stoss(y,ab+.005,3317,.79,.021,.55,.003)
   schwingung(y,ab+.012,h*1.48,.24,.019)
  }
 }
 if(id==='bow')schwingung(y,.012,383,.3,.041)
 if(id==='harpoon')stoss(y,.011,56738,1.24,.046,.49,.018)
 if(id==='shield')schwingung(y,.024,156,.26,.033)
 if(id==='nail')stoss(y,.008,9973,.93,.013,.56)
 if(id==='g11')schwingung(y,.013,815,.16,.008)
 if(id==='m82')schwingung(y,.045,93,.29,.038)
 const neu=ctx.createBuffer(1,x.length,b.sampleRate),z=neu.getChannelData(0)
 z.set(x)
 for(let i=0;i<y.length;i++){
  const v=x[i],kante=Math.min(1,(y.length-i-1)/128)
  z[i]=v+.48*(1-v*v)*kante*Math.tanh(2*y[i])
 }
 clips.set(key,neu)
 return key
}

const gurt=new Set(['lmg','m60','mg42','pkm','gatling','m1919','mag58','rpd'])
const stoffkasten=new Set(['lmg','m60','pkm','m1919','mag58','rpd'])
const streifen=new Set(['k31','sks','mosin'])
const rahmenHolz=new Set(['fal','akm','svd','sks','mosin','wa2000','rifle','chauchat','bren','m1918','rpd','w1897','lever'])
const magazin=new Set(['unlatch','out','insert','lock'])
const ladeweg=new Set(['out','insert','boltBack','boltForward','slide','pump','pumpBack','pumpForward','lever'])
const kraft={
 grip:.36,holz:.45,wicklung:.38,marke:.48,swing:.69,riemen:.43,platte:.55,klappe:.28,
 aufsetzen:.66,zweibein:.48,einholen:.52,schaft:.54,umschalten:.52,
 shell:.49,eject:.5,lid:.62,belt:.51,glied:.34,ventil:.32,valve:.49,
 lock:.61,open:.56,latch:.62,unlatch:.5,insert:.48,out:.44,
 boltLift:.55,boltBack:.62,boltForward:.68,boltClose:.57,slide:.62,
 index:.5,lever:.66,string:.59,spring:.43,pump:.65,pumpBack:.68,pumpForward:.7,
 click:.41,tick:.4,mode:.43,suppressor:.45,dry:.4,wheel:.5
}
function form(e,g,offen){
 const {id,action:k,inspection,empty}=e
 if(k==='grip'){
  if(id==='bar')return 'wicklung'
  if(id==='shield')return 'riemen'
  if(g.grip==='wood'||!offen&&rahmenHolz.has(id))return 'holz'
 }
 if(k==='underSwitch')return 'umschalten'
 if(k==='tick'&&id==='bar'&&offen)return 'marke'
 if(id==='shield'&&inspection&&k==='unlatch')return 'platte'
 if(!inspection&&empty===undefined){
  if(k==='belt')return 'glied'
  if(k==='valve')return 'ventil'
 }
 return k
}
function bewegtesTeil(g,e,k,offen){
 const {id,magazine:m}=g
 if(k==='lock'){
  if(id==='quad'&&e.tubes)return 'rohre'+e.tubes.map(Number).join('')
  if(id==='flare'&&e.load)return e.load
  if(id==='six12')return 'kassette'
 }
 if(k==='mode'&&id==='xm25'&&e.luft!==undefined)return e.luft?'luft':'kontakt'
 if(k==='mode'&&id==='ksg')return e.rohr===undefined?'vorwahl':'rohr'
 if(k==='mode'&&id==='spas')return g.fireMode
 if(k==='boltForward'&&streifen.has(id)&&e.empty!==undefined)return 'streifen'
 if(!magazin.has(k))return ''
 if(e.koppeln)return 'schwenk'
 if(stoffkasten.has(id)&&!offen&&(k==='out'||k==='insert'))return 'stoff'
 if(id==='dp27'||id==='lewis')return 'teller'
 if(m==='drum'||m==='twin'||m==='coil'||id==='rotation'&&m!=='box')return 'trommel'
 if(m==='light')return 'kurz'
 return ''
}

// Alle Zeitversätze innerhalb eines Puffers sind Resonanzen derselben
// Handlung. Der nächste Schritt kommt nur mit seiner Simulationsmarke.
function kontakt(x,id,k,teil,offen){
 const [f,h,d]=stimmen[id],seed=h*1937+k.charCodeAt(0)*512
 const koerper=f*(offen?.91:1),kante=h*(offen?1.15:1),dauer=d*.001
 function anschlag(t,ton,pegel=1,r=dauer,rau=.68){
  stoss(x,t,seed+Math.round(32000*t),pegel,.005,rau)
  schwingung(x,t,ton,pegel*.54,r)
  schwingung(x,t+.001,ton*2.52,pegel*.22,r*.51)
 }
 function reiben(t,laenge,rau=.32,pegel=1.65){
  stoss(x,t,seed+627,pegel,laenge*.48,rau,laenge*.33)
 }
 if(k==='swing'){
  reiben(.001,.102,.36,3.08)
  schwingung(x,.026,koerper*.49,.27,.038)
  if(offen)anschlag(.052,kante,.34,.013)
 }else if(k==='wicklung'||k==='riemen'||k==='grip'||k==='holz'||teil==='stoff'){
  const holz=k==='holz',stoff=teil==='stoff'||k==='riemen'
  anschlag(0,koerper,stoff?.27:holz?1.13:.65,.016,holz?.33:.16)
  reiben(.002,stoff?.122:.055,stoff?.46:.22)
  if(stoff||k==='wicklung'){
   for(let j=0;j<4;j++)stoss(x,.015+.017*j,seed+190*j,.56,.013,.47,.004)
  }
  if(holz)schwingung(x,.017,koerper*1.52,.21,.029)
 }else if(k==='marke'||k==='platte'||k==='schaft'||k==='klappe'){
  const leicht=k==='marke'||k==='klappe'
  anschlag(0,leicht?kante:koerper,1,leicht?.012:.028)
  if(k==='marke')for(let j=1;j<4;j++)anschlag(.031*j,kante*(1+.39*j),.57/j,.02)
  if(!leicht)reiben(.003,.058)
  if(k==='platte')schwingung(x,.011,141,.54,.059)
 }else if(k==='aufsetzen'||k==='zweibein'){
  if(k==='aufsetzen'){
   anschlag(0,92,1.41,.042,.29)
   stoss(x,.003,seed,1.78,.019,.28)
  }else{
   anschlag(0,kante*.75,.88,.013)
   anschlag(id==='famas'?.058:.034,kante,1,.014)
   schwingung(x,.015,koerper,.4,.028)
  }
 }else if(k==='string'||k==='einholen'||k==='ventil'||k==='valve'){
  const lauf=k==='einholen',sehne=id==='bow'
  const zeit=lauf?.299:k==='ventil'?.033:sehne?.137:.106
  reiben(.001,zeit,sehne?.23:.67,1.97)
  if(lauf||sehne){
   const n=lauf?13:6
   for(let j=0;j<n;j++)anschlag(zeit*j/n,kante*(.61+.5*j/n),.44,.01)
  }
  if(sehne)schwingung(x,.015,528,.37,.068)
  else if(lauf)anschlag(.296,koerper,.94,.014)
  else if(k==='valve')anschlag(.071,koerper,.78)
 }else if(k==='glied'||k==='belt'||k==='lid'){
  if(k==='lid'){
   anschlag(0,kante*.64,1,.019)
   reiben(.003,.074)
   anschlag(.071,koerper,1.09)
  }else{
   const n=k==='glied'?1:6
   for(let j=0;j<n;j++)anschlag(.024*j,kante*(1.16-.093*j),.88,.011)
   schwingung(x,.007,koerper*1.74,.46,.014)
  }
 }else if(k==='shell'||k==='eject'||k==='index'){
  const rast=k==='index',aus=k==='eject'
  anschlag(0,kante*(rast?.7:aus?1.67:1.25),.93,.013)
  reiben(.001,rast?.034:.044,.44)
  schwingung(x,.006,koerper*(rast?1.55:1),.51,.022)
 }else if(k==='pump'||k==='pumpBack'||k==='pumpForward'||k==='lever'){
  const auf=k!=='pumpForward',hebel=k==='lever',holz=id==='w1897'||hebel
  const zeit=hebel?.104:auf?.092:.076
  anschlag(0,holz?koerper:kante*.82,1,.019,holz?.26:.74)
  reiben(.002,zeit,hebel?.13:.48,2.15)
  anschlag(zeit,auf?kante:koerper,1.1,.029)
  if(id==='shockwave')reiben(.037,.084,.31)
 }else if(k==='suppressor'||k==='wheel'){
  for(let i=0;i<6;i++)anschlag(.016*i,kante*(1.81-.127*i),.65,.012)
  anschlag(.11,koerper)
 }else if(k==='mode'||k==='umschalten'||k==='dry'||k==='tick'||k==='click'){
  const kurz=k==='dry'||teil==='vorwahl'
  anschlag(0,kante*(kurz?.48:k==='umschalten'?.64:1.23),.97,.013)
  if(!kurz)schwingung(x,.002,koerper*(teil==='luft'?3.1:teil==='rohr'?1.92:1),.61,.017)
  if(k==='umschalten')reiben(.002,.042)
  if(teil==='luft'||teil==='kontakt')schwingung(x,.003,teil==='luft'?3168:1372,.41,.03)
  if(teil==='pump')schwingung(x,.001,141,.53,.045)
 }else if(teil==='schwenk'){
  // Der gekoppelte Kasten bleibt in der Hand. Ein Anschlag am Ende.
  if(k==='out'||k==='insert')reiben(0,.061,.32,k==='insert'?1.34:1.92)
  else anschlag(0,k==='lock'?koerper:kante*.81)
 }else if(teil.startsWith('rohre')){
  // Nur die belegten Plätze melden sich am Ende des Einsetzens.
  anschlag(0,koerper,1,.024,.39)
  for(let i=0;i<4;i++)if(teil[5+i]==='1')anschlag(.024+i*.037,kante*(1.69-.18*i),.73,.014)
 }else if(k==='lock'&&id==='flare'&&teil){
  anschlag(0,koerper,.97,.019)
  schwingung(x,.006,({normal:1143,signal:2573,smoke:687})[teil],.46,.03)
 }else{
  const weg=ladeweg.has(k),auf=k==='out'||k==='boltBack'||k==='unlatch'||k==='boltLift'||k==='open'
  const schnell=k==='slide'||k==='spring',zeit=schnell?.016:id==='k31'?.078:.046
  if(teil==='streifen'){
   reiben(0,.063,.71,2.09)
   schwingung(x,.004,kante*1.65,.37,.036)
  }
  anschlag(0,auf?kante*.75:schnell?koerper*1.6:koerper,weg?.77:1.11)
  if(weg){
   reiben(.002,zeit,auf?.57:.4)
   if(k!=='insert')anschlag(zeit,auf?koerper:kante,.94,.018)
  }
  if(teil==='trommel'||teil==='teller'||teil==='kassette'){
   schwingung(x,.007,teil==='teller'?171:121,.57,.04)
   if(teil==='teller')schwingung(x,.021,kante*1.74,.32,.035)
  }
  if(teil==='kurz')schwingung(x,.004,kante*2.14,.32,.009)
  if(id==='g3'&&k==='boltForward')stoss(x,.003,seed+32,2.77,.019,.42)
  if((id==='bren'||id==='rocket')&&k==='lock')schwingung(x,.012,113,.64,.039)
  if(id==='rivet'&&k==='insert')schwingung(x,.024,105,.59,.038)
  if(id==='s18'&&k==='lock')stoss(x,.013,seed+614,1.81,.022,.27)
  if(id==='stgw57'&&k==='boltForward')schwingung(x,.013,kante*1.35,.38,.046)
  if(id==='rocket'&&k==='latch')anschlag(.009,87,1.2,.038,.23)
 }
}

// Direkt nach dem Schuss getaktete Einträge benutzen dessen Uhr auch
// dann, wenn mehrere Simulationsschritte in ein Renderbild fallen.
const nachlauf=new Set(['glied','ventil','slide','boltBack','boltForward','index','spring','lever','string','pumpBack','pumpForward'])
export function griff29bc(ctx,clips,e,g){
 if(!ausbau29bc(g)||e.id!==g.id&&!(e.action==='underSwitch'&&g.support===e.id))return null
 return grundgriff29bc(ctx,clips,e,g,frei(g))
}
export function grundgriff29bc(ctx,clips,e,g,offen){
 if(!Object.hasOwn(stimmen,g.id))return null
 const k=form(e,g,offen)
 if(!Object.hasOwn(kraft,k))return null
 const {id}=g,teil=bewegtesTeil(g,e,k,offen)
 const clip='29bc_'+id+'_'+k+(offen?'_frei':'')+(teil?'_'+teil:'')
 if(!clips.has(clip))puffer(ctx,clips,clip,k==='einholen'?.35:k==='glied'?.084:.238,
  x=>kontakt(x,id,k,teil,offen))
 const rate=k==='swing'&&e.alt?.76:k==='klappe'&&e.zu?.82:teil==='kurz'?1.15:id==='shield'&&k==='slide'&&g.slide==='light'?1.13:1
 const pan=k==='umschalten'?-.19:k==='glied'||k==='belt'?id==='pkm'?.3:-.25:undefined
 return {clip,pegel:kraft[k]*(e.inspection?.87:1),rate,pan,
  folge:!e.inspection&&e.empty===undefined&&nachlauf.has(k),
  abwurf:!e.koppeln&&!gurt.has(id)&&!['rocket','flamer','quad','nail','six12'].includes(id),
  oberflaeche:!e.koppeln&&teil!=='stoff'&&!['klappe','zweibein','aufsetzen','einholen','schaft','marke'].includes(k)}
}

// Handgriffe ohne diskrete Simulationsmarke werden an der Stellung des
// Bauteils abgelesen. Hysterese verhindert mehrfaches Klicken am Anschlag.
export function bewegung29bc(){
 let alt,offen=false,steht=false,eingeholt
 return (s,g,ton)=>{
  if(!ausbau29bc(g)){alt=null;return}
  const {w,t}=s,{id}=g
  if(g!==alt){
   alt=g;offen=false;steht=false;eingeholt=undefined
  }
  function marke(action,zu=false){ton({type:'mechanic',id,action,zu,hand:'L',time:t},g)}
  if(id==='fern'&&frei(g)){
   if(!offen&&w.aim>=.6){offen=true;marke('klappe')}
   else if(offen&&w.aim<=.17){offen=false;marke('klappe',true)}
  }
  if(g.support==='bipod'&&(id==='s18'||id==='famas'||id==='g28')){
   if(!steht&&w.brace>=.8){steht=true;marke(id==='s18'?'aufsetzen':'zweibein')}
   if(w.brace<.15)steht=false
  }
  if(id==='harpoon'&&w.einholZeit!==eingeholt){
   eingeholt=w.einholZeit
   if(t-eingeholt>=0&&t-eingeholt<.1)marke('einholen')
  }
 }
}

export function abkuehlen29bc(ctx,clips){
 const key='29bc_mg42_abkuehlen'
 if(!clips.has(key))puffer(ctx,clips,key,1.13,x=>{
  stoss(x,0,15341,.84,1.6,.72,.018)
  for(const t of [.079,.28,.44,.739,1.056]){
   stoss(x,t,5314,.45,.005,.58)
   schwingung(x,t,1923*(1+t*.13),.28,.016)
  }
 })
 return key
}
