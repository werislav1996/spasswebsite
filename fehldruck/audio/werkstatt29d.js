// 2.9d–3.2b · Resonanzen der Wechselgehäuse. Die Bank liefert den ursprünglichen
// Impuls und die Spieluhr den Kontakt. Zusätzliche Stimmen sind nicht nötig.
import {stimmen29fgh,antwort29fgh,grundgriff29fgh,kitBeschlag,beschlag29fgh} from './werkstatt29fgh.js'
import {kitStufe} from '../werkstatt-kits.js'
import {griff100,puffer,schwingung,stoss} from './arsenal100.js'
import {griff42} from './waffen42.js'

// Grundton und Rand in Hz, Ausklang in ms. Der optionale Holzeinsatz
// gehört nur zur ersten Stufe. Die Griffschale bleibt separat hörbar.
const stimmen={
 ...stimmen29fgh,
 steinwaechter:[153,1824,40],metalstorm:[238,3378,23],gletscher:[328,1571,19],alpenblick:[317,2427,14],
 gotthard:[117,3541,36],murmeltier:[216,2791,27],
 chronos:[540,3106,15],gaemse:[339,1632,31],javelin:[151,1167,55],intervention:[172,2071,47],
 tomahawk:[423,2264,18,1],billard:[263,1729,28],hornisse:[673,3481,11],m2:[153,1419,39],
 luchs:[431,2045,18],nitro:[115,1143,54,1],rsh12:[263,1730,36],judge:[387,1907,31,1],
 alien:[608,3248,11],axe:[245,1631,36,1],af2011:[351,2671,27],snake:[335,2511,24],
 corner:[389,2054,17],compound:[364,1838,23,1],tvrocket:[117,907,49],
 sticky:[211,1541,31],throwing:[738,3142,13,1],blade:[826,3815,17],
 saw:[147,1354,41],mortar:[176,1195,42],
 cop357:[632,3127,12],martini:[184,1523,47,1],tkb059:[292,2097,22,1],
 lemat:[319,2276,35,1],gyrojet:[681,3461,18],gm94:[127,1220,39],
 fg42:[271,1831,29,1],ash12:[118,974,32],piat:[148,1146,54],
 calico:[574,2582,19],f2000:[355,1674,24],neostead:[263,1269,27],
 rifle:[253,1867,31,1],fern:[194,1682,36],m82:[124,1207,44],m95:[152,1501,32],
 vss:[211,1143,21,1],wa2000:[294,1967,25,1],sg550sn:[328,2110,17],s18:[137,951,49],
 aug:[311,1626,15],famas:[370,1980,16],an94:[413,2182,13],g11:[498,2489,12],
 benelli:[221,1356,26],spas:[236,1721,22,1],striker:[180,1136,33],shockwave:[279,1496,17,1],
 sw500:[313,2587,39,1],vp9:[459,1663,13],
 stg44:[244,1519,19],garand:[187,2096,32,1],stgw57:[317,2270,18],
 sks:[248,1682,26,1],k31:[341,2047,31,1],mosin:[227,1811,33,1],
 fal:[196,1318,22],g3:[179,1494,24],lever:[377,2386,27,1],
 mp40:[382,1589,21],ppsh:[265,1668,24,1],thompson:[206,1103,29,1],
 mac10:[473,2029,11],vz61:[505,2510,14],
 double:[149,1466,36,1],w1887:[269,1863,29,1],w1897:[201,1394,27,1],
 hs10:[429,2413,14],pump:[257,1260,23],
 mg34:[381,2028,17],mg42:[483,2492,13],m1919:[145,1056,34],m1918:[264,1327,25,1],
 dp27:[195,1684,29,1],bren:[278,1138,21,1],lewis:[314,1492,19],rpd:[340,1945,17],
 pkm:[191,1212,21],chauchat:[163,942,33,1],
 m1911:[421,2407,24,1],p08:[531,2794,18,1],c96:[335,1911,26,1],
 saa:[303,1785,31,1],p210:[498,2671,19],revolver:[276,1451,25,1]
}
const module={werfer:771,repetier:1071,automatik:1477,flamme:543}
const gurt=new Set(['mg34','mg42','m1919','rpd','pkm'])
const teller=new Set(['dp27','lewis'])
const folge=new Set(['slide','boltBack','boltForward','boltLift','boltClose','cock','index','lever','latch','pumpBack','pumpForward','belt'])
const schlitten={match:1.073,stainless:1.14,tactical:.93,heavy:.77,extended:.86,light:1.18}
function farbe(id,stufe){
 const [f,h,ms,holz]=stimmen[id],taktisch=stufe===2
 return {
  f:f*(taktisch?.81:1),h:h*(taktisch?1.18:1),d:ms*(taktisch?.00069:.001),
  holz:!taktisch&&holz,metall:taktisch,seed:h*337
 }
}

// Ersetze nie eine Direktaufnahme. Der erste Zugriff mischt die Antwort
// ins Duplikat und speichert dieses unter dem Namen des Original-Takes.
export function schuss29d(ctx,clips,take,g,leise){
 const stufe=kitStufe(g)
 if(!stufe||!clips.has(take))return take
 // Auch die sechs Gewehre mit serienmässigem Unterlauf können jetzt
 // ein Kit tragen. Der Schuss nennt sein Trägermodell immer selbst.
 const modul=Object.hasOwn(module,g.id),id=modul?g.carrier:g.id
 if(!Object.hasOwn(stimmen,id))return take
 const duplex=id==='double'&&g.muzzle==='duplex'
 const key='29d_'+id+'_'+stufe+'_'+take+(duplex?'_duplex':'')
 if(clips.has(key))return key
 const b=clips.get(take),x=b.getChannelData(0)
 const {f,h,d,holz,metall,seed}=farbe(id,stufe)
 const y=new Float32Array(Math.min(6144,x.length)),a=leise?.102:.19
 schwingung(y,.003,f,a,d)
 schwingung(y,.008,h,a*(metall?.86:.39),.61*d)
 stoss(y,.011,seed,a*2,.009,holz?.21:metall?.69:.42)
 if(holz)schwingung(y,.016,f*1.59,a*.89,d*1.31)
 if(metall)schwingung(y,.014,h*.56,a*.86,d)
 if(id==='double'){
  schwingung(y,.009,f*1.073,a*.89,d*1.09)
  if(duplex){
   schwingung(y,.017,h*.48,a*1.35,.039)
   stoss(y,.022,seed+71,.34,.031,.23,.007)
  }
 }
 if(modul){
  schwingung(y,.018,module[g.id],.14,.013)
  stoss(y,.023,seed+19,.25,.006,.36)
 }else if(Object.hasOwn(stimmen29fgh,id)){
  antwort29fgh(y,id,{f,h,seed,metall},leise)
 }else if(id==='gyrojet'){
  // Kurzer Luftstoss, dann das aufsteigende Pfeifen der Düse.
  stoss(y,.013,seed+14,a*2,.061,.82,.024)
  for(let i=0;i<9;i++)schwingung(y,.014+.014*i,f*(1.31+i*.31),a*.43,.016)
 }else if(id==='tkb059'){
  for(let i=0;i<3;i++)stoss(y,.022+.013*i,seed+19*i,a*2,.006,.74)
 }else if(id==='piat'){
  for(let i=0;i<5;i++)schwingung(y,.019+.009*i,f*(2.8-.31*i),a*.81,.062)
 }else if(teller.has(id)){
  stoss(y,.041,seed+43,a*2,.016,.46,.004)
  schwingung(y,.049,h*.78,a,.019)
 }
 const neu=ctx.createBuffer(1,x.length,b.sampleRate),z=neu.getChannelData(0)
 z.set(x)
 for(let j=0;j<y.length;j++){
  const v=x[j],blende=Math.min(1,(y.length-1-j)/128)
  z[j]=v+.47*(1-v*v)*blende*Math.tanh(2*y[j])
 }
 clips.set(key,neu)
 return key
}

const alias={index:'drumIndex',mode:'click',shell:'shellIn',pump:'pumpBack',belt:'feedBelt',eject:'shell',
 senken:'grip',anlegen:'grip'}
const anschlag={grip:.35,tick:.39,switch:.41,senken:.2,anlegen:.26,mode:.46,dry:.39,
 belt:.51,shell:.49,lock:.63,lever:.68,pumpBack:.67,pumpForward:.71,riegel:.28,auflage:.31,zweibein:.49}
const unterlauf={underSwitch:.45,underOpen:.57,underClose:.62,underPump:.63,underInsert:.54,underMag:.59,dry:.38}
function kontakt(x,k,teil,material,schalter){
 const {f,h,d,holz,metall,seed}=material
 function rast(t,hz,pegel=1,dauer=d,rau=.71){
  stoss(x,t,seed+Math.round(32000*t),pegel,.005,rau)
  schwingung(x,t,hz,.53*pegel,dauer)
  schwingung(x,t+.001,hz*2.29,.24*pegel,dauer*.49)
 }
 function reiben(t,dauer,rau=.36){
  stoss(x,t,seed+919,1.87,dauer*.52,rau,dauer*.29)
 }
 if(k==='ansetzen'){
  reiben(.001,.103,holz?.19:.32)
  rast(.001,f,.71,d,.27)
  for(let i=0;i<4;i++)rast(.024+i*.018,h*(.64+i*.1),.53,.009)
 }else if(k==='einrasten'){
  rast(0,f,1.32,d,.45)
  rast(.021,h,.87,metall?.027:.012)
  if(Object.hasOwn(module,teil))schwingung(x,.013,module[teil],.52,.019)
  if(schalter==='light'||schalter==='combo')rast(.042,1180,.64,.006)
  if(schalter==='on'||schalter==='combo')rast(.061,2240,.56,.005)
 }else if(teil&&Object.hasOwn(module,teil)){
  const z=module[teil]
  if(k==='underPump'){
   reiben(0,.096,.51)
   rast(.004,z)
   rast(.089,f,1.22)
   // Vorlauf derselben Bewegung, wie beim bisherigen Unterlauf-Repetierer.
   reiben(.149,.071,.42)
   rast(.21,h)
  }else if(k==='underSwitch'||k==='dry'){
   rast(0,k==='dry'?f:z,1,.013)
   if(k!=='dry'){reiben(.003,.037);rast(.023,h,.75,.011)}
  }else{
   const offen=k==='underOpen',lang=k==='underMag'||k==='underInsert'
   rast(0,offen?h:z,1,.019)
   reiben(.002,lang?.084:.036)
   rast(lang?.063:.026,offen?z:f,1.11)
   if(teil==='flamme')reiben(.027,.092,.75)
  }
 }else if(k==='riegel'||k==='auflage'||k==='zweibein'){
  const weich=k==='auflage'
  rast(0,weich?f:h,.91,.014,weich?.25:.73)
  if(k==='zweibein')rast(.036,h*.81,1,.014)
  schwingung(x,.013,f*.78,.49,d)
 }else if(k==='glied'){
  rast(.001,h,.83,.008)
  rast(.012,f*1.58,.61,.01)
 }else if(k==='grip'||k==='anlegen'||k==='senken'||k==='switch'){
  rast(0,f,.87,d,holz?.22:.29)
  reiben(.002,.064,metall?.37:.21)
  if(holz)schwingung(x,.009,f*1.44,.32,d*1.27)
  if(metall)rast(.018,h,.39,.01)
 }else{
  const auf=['out','unlatch','open','boltBack','boltLift','lid','eject','tick'].includes(k)
  rast(0,auf?h*.79:f,.78,d,holz?.37:.71)
  schwingung(x,.007,auf?f:h,metall?.33:.24,metall?d:d*.69)
  if(teil==='lader'){
   for(let j=0;j<5;j++)rast(.004*j,h*(1.24+.11*j),.41,.009)
   rast(.033,f,1.15,.021)
  }
  if(teil==='teller'||teil==='trommel'){
   schwingung(x,.012,teil==='teller'?193:139,.57,.041)
   if(teil==='teller')rast(.023,h*1.42,.39,.026)
  }
 }
}

// Der Griff kommt vom Spiel oder aus der Werkstatt. Der erste Kontakt
// erfolgt noch vor der Buchung, die zweite Marke nur bei erfolgreichem Umbau.
export function griff29d(ctx,clips,e,g,einbau){
 const {id,action}=e
 if(!g||action==='ready'||action==='ping')return null
 const wechselt=einbau&&einbau.id===id&&einbau.before.gehaeuse!==einbau.after.gehaeuse
 const montage=(wechselt||e.montage)&&['grip','suppressor','lock'].includes(action)
 const kit=montage&&wechselt?kitStufe(einbau.after)?einbau.after:einbau.before:g
 const stufe=kitStufe(kit)
 if(!stufe||!Object.hasOwn(stimmen,g.id))return null
 const modul=id===g.support&&Object.hasOwn(module,id)&&Object.hasOwn(unterlauf,action)
 if(id!==g.id&&!modul)return null
 const glied=action==='belt'&&!e.inspection&&e.empty===undefined
 const k=montage?action==='lock'?'einrasten':'ansetzen':glied?'glied':action
 const kasten=['out','insert','lock','unlatch'].includes(k)
 const neu=Object.hasOwn(stimmen29fgh,g.id)
 const beschlag=neu&&!modul?kitBeschlag(g.id,kit,k,e,stufe):''
 const teil=g.id==='shockwave'&&g.support==='loop'&&k.startsWith('pump')?'schlaufe':
  g.id==='wa2000'&&k==='riegel'&&kit.optic==='thermal'?'sensor':
  g.id==='g11'&&k==='einrasten'&&kit.laser!=='none'?kit.laser:modul?id:montage&&Object.hasOwn(module,kit.support)?kit.support:
  beschlag?beschlag:k==='insert'&&g.extra==='speedloader'?'lader':
  kasten&&teller.has(id)?'teller':kasten&&['drum','twin'].includes(g.magazine)?'trommel':''
 // Die Originalkontakte behalten Hebel, Kniegelenk, Schlitten und Hahn.
 // Ein Gurt gibt im Schuss genau ein Glied ab. Das längere Band gehört
 // ausschliesslich zum Laden und Prüfen.
 const eigen=montage||modul||glied||k==='riegel'||k==='auflage'||k==='zweibein'
 const grund=neu&&!eigen?grundgriff29fgh(ctx,clips,e,g,stufe):null
 // Bei gleichzeitigem Einbau bleiben Modul und Lichtschalter hörbar.
 const zusatz=k==='einrasten'&&beschlag&&beschlag!==teil?'_'+beschlag:''
 const clip='29d_'+g.id+'_'+stufe+'_'+k+(teil?'_'+teil:'')+zusatz+(grund?'_'+grund.clip:'')
 if(!clips.has(clip)){
  const alt=eigen?null:grund||griff100(ctx,clips,e)||griff42(e)
  const basis=eigen?null:clips.get(alt?.clip)||clips.get(alias[k]??k)
  const orig=basis?.getChannelData(0)
  const zeit=k==='underPump'?.359:glied?.08:Math.max(.176,(orig?.length||0)/32000)
  puffer(ctx,clips,clip,zeit,x=>{
   const material=farbe(g.id,stufe)
   kontakt(x,k,teil,material,beschlag||teil)
   // Die bewegten Teile antworten an ihren eigenen Spielmarken.
   const {f,h,seed}=material
   if(id==='cop357'&&k==='open')for(let j=0;j<4;j++)schwingung(x,.016+.007*j,h*(.68+j*.08),.32,.012)
   if(id==='martini'&&k==='open'||id==='ash12'&&k==='lock'){
    stoss(x,.019,seed,.95,.028,.31)
    schwingung(x,.057,f*.68,.65,.041)
   }
   if(id==='lemat'&&k==='mode'||id==='neostead'&&k==='shell'){
    schwingung(x,.018,h,.58,.011)
    stoss(x,.036,seed,.96,.008,.83)
   }
   if(id==='gm94'&&k==='shell'||id==='fg42'&&k==='insert'){
    stoss(x,.004,seed,.71,.04,.48)
    schwingung(x,.062,f,.62,.029)
   }
   if(id==='calico'&&k==='insert')for(let i=0;i<6;i++)schwingung(x,.008+i*.012,f*(1.3+i*.13),.38,.014)
   if(id==='piat'&&k==='open')for(let i=0;i<7;i++)schwingung(x,.016*i,f*(2.1+i*.21),.36,.04)
   if(id==='f2000'&&k==='slide')stoss(x,.028,seed,.93,.031,.63)
   if(beschlag&&k!=='einrasten')beschlag29fgh(x,beschlag,k,material)
   if(teil==='schlaufe'){
    stoss(x,.028,12657,.89,.035,.21,.014)
    stoss(x,.092,5934,.42,.022,.14)
   }
   if(teil==='sensor')for(let j=0;j<3;j++)schwingung(x,.012+j*.024,1450+j*420,.13,.009)
   if(orig)for(let j=0;j<orig.length;j++)x[j]=x[j]*.55+orig[j]*1.09
  })
 }
 const rate=k==='slide'?schlitten[g.slide]??1:k==='underSwitch'&&g.under?.active===false?.82:grund?.rate??1
 const pegel=modul?unterlauf[k]:glied?.34:montage?k==='einrasten'?.67:.51:anschlag[k]??.57
 return {clip,pegel:grund?.pegel??pegel*(e.inspection?.86:1),rate,
  pan:modul?-.19:glied||k==='belt'?id==='pkm'?.3:-.25:undefined,
  abwurf:!e.koppeln&&!gurt.has(id)&&grund?.abwurf!==false,oberflaeche:!eigen&&grund?.oberflaeche!==false,
  folge:grund?.folge||!e.inspection&&e.empty===undefined&&folge.has(k)}
}

// Die sichtbaren Kontakte des Riegels sind Posen ohne Munitionsbuchung.
// Beim Springen oder nach einer Pause keine verpassten Griffe nachholen.
export function bewegung29d(){
 let alt,steht=false,montage,pruefung,eingeholt
 return (s,g,ton)=>{
  if(!g||g!==alt){
   alt=g;steht=false;montage=pruefung=null;eingeholt=undefined
   if(!g)return
  }
  const {w,t}=s,{id}=g
  if(!kitStufe(g)&&!w.install)return
  const marke=(action,hand='L',time=t,teil=g)=>ton({type:'mechanic',action,id,hand,time,inspection:action==='riegel'},teil)
  const a=w.install
  if(a&&a!==montage&&a.id===id&&kitStufe(a.after)&&a.before.gehaeuse!==a.after.gehaeuse){
   const at=a.start+a.duration*.25
   if(t>=at){
    montage=a
    if(t-at<.12)marke('auflage','L',at,{...a.after,id})
   }
  }
  if(!kitStufe(g))return
  if(w.inspect!==pruefung?.vorgang)pruefung=w.inspect?{vorgang:w.inspect,marke:0}:null
  if(pruefung){
   const {start,duration}=w.inspect
   const at=start+duration*(g.akimbo?(pruefung.marke?.62:.27):.73)
   if(pruefung.marke<(g.akimbo?2:1)&&t>=at){
    if(t-at<.12)marke('riegel',g.akimbo&&!pruefung.marke?'R':'L',at)
    pruefung.marke++
   }
  }
  if(id==='harpoon'&&w.einholZeit!==eingeholt){
   eingeholt=w.einholZeit
   if(t>=eingeholt&&t-eingeholt<.1)marke('einholen','L',eingeholt)
  }
  if(g.support!=='bipod'||w.brace<.15)steht=false
  else if(!steht&&w.brace>=.8){steht=true;marke('zweibein')}
 }
}
