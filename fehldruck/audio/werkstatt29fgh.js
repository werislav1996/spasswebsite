// 2.9f–h · Materialantwort auf den Impuls der Spieluhr. Aufnahmen werden
// erst bei Bedarf gerendert und mit den vorhandenen Kontakten kombiniert.
import {schwingung,stoss} from './arsenal100.js'
import {grundgriff29a} from './werkstatt29a.js'
import {grundgriff29bc} from './werkstatt29bc.js'

// Körper und Kante in Hz, Nachklang in ms, Holzeinsatz der ersten Schale.
// Bei jeder Waffe mit einem eigenen Rücklauf im Take bleibt der Takt des
// Schusses erhalten. Gurt, Pumpgriff und Walze haben separate Zeitmarken.
export const stimmen29fgh={
 svd:[198,1477,34,1],m14ebr:[292,2108,21],gl:[153,884,48,1],sechser:[177,1276,26],
 akm:[263,1622,34,1],sg550:[374,1846,19],mag58:[155,1028,31],m60:[133,979,36],
 lmg:[228,1517,21],mp5:[321,1793,21],uzi:[479,2341,17],bizon:[215,1081,28],
 ksg:[261,1494,18],six12:[278,1374,23],rotation:[166,1001,24],aa12:[203,1439,28],
 pistol:[437,2276,20],compact:[550,2671,14],eagle:[231,1332,34],g18:[541,2889,11],
 b93:[486,1964,18],m92:[419,2281,26],rhino:[279,1694,23],mp:[234,1392,17],
 p90:[350,1692,14],vector:[162,943,18],mp7:[502,2261,12],fmg9:[384,1438,16],
 mp9:[465,2197,14],carbine:[377,1823,19],scar:[189,1194,28],g36c:[395,1906,11],
 sg553:[429,2171,16],g28:[207,1743,32],
 bow:[549,2386,41],taser:[812,3347,8],gatling:[427,2322,9],rocket:[106,748,53,1],
 flare:[469,2466,14],quad:[152,911,27],xm25:[244,1612,18],nail:[651,2971,11],
 rivet:[165,1145,39],flamer:[251,1274,24],bar:[559,2819,58],shield:[196,1731,37],
 harpoon:[301,1767,26]
}

// Verschluss oder Massenausgleich innerhalb der Direktstimme. Bei den
// kurzen Salven zählt jeder tatsächlich abgegebene Impuls genau einmal.
const ruecklauf={
 svd:79,m14ebr:68,akm:93,sg550:78,mp5:51,uzi:37,bizon:56,rotation:88,aa12:73,
 pistol:32,compact:26,eagle:62,g18:21,b93:27,m92:48,mp:39,p90:36,vector:29,
 mp7:33,fmg9:44,mp9:38,carbine:60,scar:98,g36c:47,sg553:50,g28:82,xm25:108
}
export function antwort29fgh(x,id,{f,h,seed,metall},leise){
 const rueck=ruecklauf[id],a=leise?.61:1
 if(rueck){
  const t=rueck*.001
  stoss(x,t,seed+83,.49*a,.006,id==='vector'?.17:.62)
  schwingung(x,t,id==='vector'?99:h*.57,id==='vector'?.41:.19*a,.014)
 }
 if(id==='mp5'&&leise&&metall){
  // Tiefer Nachhall der langen SD-Hülle und kurzer Federanschlag.
  stoss(x,.013,seed+32,.68,.039,.084,.006)
  schwingung(x,.019,141,.21,.043)
  schwingung(x,.059,692,.11,.013)
 }else if(id==='bow'){
  for(const hz of [439,456])schwingung(x,.011,hz,.19,.052)
 }else if(id==='taser'){
  for(let j=0;j<4;j++)stoss(x,.009+j*.027,seed+821*j,.38,.001,.98)
 }else if(id==='bar'||id==='shield'){
  const platte=id==='shield'
  schwingung(x,.018,platte?118:h*.71,.28*a,platte?.059:.043)
  schwingung(x,.027,platte?206:h*.86,.2*a,.036)
 }else if(id==='nail'||id==='harpoon'||id==='flamer'){
  stoss(x,.009,seed+311,id==='flamer'?.89:.71,id==='nail'?.018:.048,.51,.006)
 }else if(id==='gl'||id==='sechser'||id==='rocket'||id==='quad'){
  stoss(x,.019,seed+211,.96,.047,.12,.013)
  schwingung(x,.031,f*.71,.23,.032)
 }
}

// Eine geänderte Variante darf nicht den Puffer einer anderen Variante
// erben. Das betrifft insbesondere gemischte Füllungen und Schaltstellungen.
export function kitBeschlag(id,g,k,e,stufe){
 if(k==='einrasten'&&g.laser&&g.laser!=='none')return g.laser
 if(k==='riegel'){
  if(id==='quad'&&g.tubes)return 'rohre'+g.tubes.map(Number).join('')
  if(id==='flamer')return g.mag?'bereit':'leer'
  if(id==='taser')return 'akku'
  if(id==='nail'&&!g.mag)return 'leiste'
  if(id==='lmg'&&g.schaft==='telescopic')return 'schub'
  if(id==='b93'&&(g.support==='fold'||g.schaft==='wire'))return 'gelenk'
  if(id==='shield'&&(g.laser==='light'||g.extra==='light'))return 'lampe'
  if(id==='bar'&&g.detail!=='kappe')return 'band'
  if(!g.akimbo&&g.optic==='thermal')return 'waerme'
  if(!g.akimbo&&(g.optic==='hybrid'||g.optic==='side'))return 'glas'
 }
 if(k==='mode'&&id==='ksg')return e.rohr==null?'vorwahl':e.rohr?'rechts':'links'
 if(k==='open'&&id==='rhino')return 'walze'
 if(id==='fmg9'&&e.inspection&&(k==='fold'||k==='lock'))return 'klappglas'
 if(k==='unlatch'&&id==='p90')return 'haube'
 if(k==='insert'||k==='out'){
  if(id==='six12')return 'kassette'
  if(id==='m60'||id==='mag58'||id==='lmg')return stufe===1?'stoff':'blech'
  if(id==='rotation')return g.magazine==='box'||g.magazine==='clear'?'kasten':'trommel'
  if(g.magazine==='clear')return 'glasboden'
 }
 return ''
}

export function grundgriff29fgh(ctx,clips,e,g,stufe){
 // Schlitten, Faltschale, Schnelllader, Sehne und Ventil bleiben dieselben
 // Mechaniken wie an den beiden älteren Werkstattentwürfen des Modells.
 return grundgriff29a(ctx,clips,e,g,stufe===2)||grundgriff29bc(ctx,clips,e,g,stufe===2)
}

export function beschlag29fgh(x,teil,k,{f,h,seed}){
 const klick=(t,hz,a=.69)=>{
  stoss(x,t,seed+Math.round(t*32000),a,.004,.77)
  schwingung(x,t,hz,.55*a,.014)
 }
 if(teil.startsWith('rohre')){
  for(let i=0;i<4;i++)if(teil[5+i]==='1')klick(.009+i*.037,h*(1.28-i*.12))
 }else if(teil==='glas'||teil==='gelenk'||teil==='schub'||teil==='haube'||teil==='klappglas'){
  const schub=teil==='schub',glas=teil==='glas'||teil==='klappglas'
  stoss(x,.003,seed,.98,schub?.038:.022,.42,.016)
  klick(schub?.082:.031,glas?h*1.21:f*1.54)
  if(teil==='gelenk'||teil==='klappglas')klick(.071,h*.74)
 }else if(teil==='vorwahl'||teil==='links'||teil==='rechts'){
  if(teil==='vorwahl')klick(.015,h*1.6,.53)
  else klick(.028,teil==='links'?267:417,1.14)
 }else if(teil==='lampe'||teil==='leiste'){
  klick(.021,h*1.17)
 }else if(teil==='waerme'||teil==='akku'||teil==='bereit'||teil==='leer'){
  const hz=teil==='waerme'?2581:teil==='akku'?1945:teil==='bereit'?1237:561
  schwingung(x,.024,hz,.24,.018)
  if(teil==='waerme')klick(.051,h*.7,.47)
 }else if(teil==='walze'){
  klick(.016,387,1.2)
  stoss(x,.022,seed,1.46,.038,.36,.011)
  klick(.074,194,.97)
 }else if(teil==='band'||teil==='stoff'){
  stoss(x,.003,seed,1.47,.043,.33,.016)
  stoss(x,.039,seed+7,.81,.024,.49,.009)
 }else if(teil==='blech'||teil==='kassette'){
  klick(.016,teil==='blech'?126:221,1.04)
  klick(.046,h*.67,.88)
  if(teil==='kassette')klick(.071,f*1.25)
 }else if(teil==='kasten'||teil==='glasboden'){
  klick(k==='out'?.011:.058,h*1.33,.94)
 }
}
