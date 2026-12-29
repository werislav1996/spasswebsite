// 3.2a / 3.2c / 3.2d · Freie Stücke und austauschbare Beschläge des zweiten Kits.
// Schuss und Handgriff erhalten eine Materialantwort in derselben Stimme.
// Nur Bewegungen ohne eigenes Spielereignis brauchen zusätzliche Kontakte.
import {frei32,hatDetail} from '../werkstatt-32a.js'
import {hatKlang32c,antwort32c,kontakte32c} from './werkstatt32c.js'
import {hatKlang32d,antwort32d,kontakte32d} from './werkstatt32d.js'
import {schwingung,stoss,puffer} from './arsenal100.js'

// Grundkörper und Beschlag in Hz, Nachklang in ms, Helligkeit des Anschlags.
const doppelspiel={
 steinwaechter:[164,2264,43,.27],metalstorm:[345,3152,36,.37],gletscher:[419,1854,32,.41],alpenblick:[442,2134,29,.39],
 gotthard:[169,2717,34,.37],murmeltier:[276,1988,22,.54],
 chronos:[648,3479,14,.68],gaemse:[305,1652,23,.39],javelin:[132,1031,51,.22],intervention:[201,1844,44,.52],
 tomahawk:[456,2122,19,.47],billard:[287,1568,26,.31],hornisse:[714,3297,11,.72],m2:[138,1654,29,.38],
 luchs:[496,2410,18,.38],nitro:[148,1157,51,.27],rsh12:[236,1641,36,.44],judge:[387,1827,22,.37],
 alien:[621,3070,13,.62],axe:[277,1271,31,.28],af2011:[336,2351,23,.49],snake:[322,2582,19,.54]
}
const zusatz=id=>Object.hasOwn(doppelspiel,id)
const material={
 ...doppelspiel,
 double:[181,1624,36,.26],w1887:[234,1147,21,.18],hs10:[472,2240,12,.46],
 m1911:[516,3154,17,.71],mp40:[287,1891,33,.56],garand:[161,1255,43,.19],
 stg44:[349,1538,25,.68],mg34:[388,2633,16,.75],
 carbine:[319,1191,14,.31],sg550:[638,3126,21,.83],scar:[174,782,12,.14],
 g28:[309,2225,23,.43],bow:[716,1932,21,.59],taser:[965,3211,10,.72],
 gatling:[545,2846,13,.69],rocket:[243,982,46,.52],quad:[391,1736,19,.63],
 xm25:[808,2567,11,.68],nail:[623,2190,16,.53],rivet:[289,1602,29,.46],
 flamer:[221,932,24,.29],bar:[157,564,16,.13],shield:[205,1529,35,.47],
 harpoon:[484,1661,19,.65]
}
const praefix=id=>zusatz(id)?'128_':hatKlang32d(id)?'32d_':hatKlang32c(id)?'32c_':'32a_'
const detailKlang=id=>zusatz(id)||hatDetail(id)||hatKlang32c(id)||hatKlang32d(id)
function ausfuehrung(g){
 if(!g)return
 if(g.gehaeuse==='frei32'&&Object.hasOwn(frei32,g.id))return 'frei'
 if(g.gehaeuse==='kittaktik'&&detailKlang(g.id)&&
   (g.detail==='plus'||g.id==='bar'&&['kappe','band'].includes(g.detail)))return g.detail
}

function antwort(x,id,art,k){
 if(hatKlang32d(id))return antwort32d(x,id,k)
 if(hatKlang32c(id))return antwort32c(x,id,k)
 const [f,h,ms,rau]=material[id],d=ms*.001,seed=h*103
 const schuss=k==='schuss',ab=schuss?.009:.001
 const weich=k==='grip'||k==='swing'||k==='ansetzen'||k==='loesen'
 const zu=['sitz','riegel','rast','lock','latch','boltForward','insert'].includes(k)
 const kontakt=(t,hz,a=1,zeit=d,hell=rau)=>{
  stoss(x,t,seed+Math.round(t*32000),a,.006,hell)
  schwingung(x,t,hz,.51*a,zeit)
  schwingung(x,t+.001,hz*1.79,.23*a,.55*zeit)
 }
 const reiben=(t,zeit,hell=rau,a=1.8)=>stoss(x,t,seed+817,a,zeit,hell,zeit*.46)
 // Zeigeranschlag und Druckabbau werden von der Waffenuhr ausgelöst.
 if(k==='druck'){
  kontakt(0,h,.79,.012)
  stoss(x,0,seed,1.15,.125,.81,.005)
  stoss(x,.027,seed+37,1.92,.107,.28,.026)
  return
 }
 if(k==='ablauf'||k==='aufrollen'){
  kontakt(0,k==='ablauf'?h:h*.72,.86,.009)
  reiben(.002,.013,.38)
  return
 }
 if(weich){
  reiben(0,.036,.15+rau*.31)
  kontakt(.008,f,.62,d,.21)
 }else{
  kontakt(ab,zu||schuss?f:h,.89)
  schwingung(x,ab+.006,zu||schuss?h:f,zu?.44:.27,d*.7)
 }
 if(id==='double'){
  // Die feine Schiene lässt den zweiten Lauf etwas höher nachklingen.
  if(!weich)schwingung(x,ab+.006,f*1.084,.38,.046)
  if(k==='open'||k==='tick'||k==='insert')kontakt(.036,h*.84,.77,.018)
 }else if(id==='w1887'){
  if(k==='lever'||k==='lock'||k==='latch'){
   reiben(.004,.049,.24,2.9)
   kontakt(k==='lever'?.102:.041,h*.74,1.03,.023,.63)
  }else reiben(ab,.022,.18)
 }else if(id==='hs10'&&(k==='tick'||k==='latch')){
  kontakt(0,k==='tick'?2930:2164,1.21,.006,.91)
  kontakt(k==='tick'?.018:.029,f*1.57,.84,.012)
 }else if(id==='m1911'){
  if(k==='tick'||k==='lock'||k==='slide')kontakt(zu?.019:.032,h*1.2,1.09,.011)
 }else if(id==='mp40'&&!weich){
  schwingung(x,ab+.009,709,.38,.041)
  if(k==='tick'||k==='lock'){
   reiben(0,.025,.54)
   kontakt(zu?.038:.064,zu?425:549,1.22,.036,.71)
  }
 }else if(id==='garand'){
  schwingung(x,ab+.011,f*1.45,.42,.041)
  if(k==='boltBack'||k==='boltForward')reiben(.002,.043,.35,2.52)
  // Beim vorzeitigen Wechsel liegt der teilgefüllte Clip in der Hand.
  // Nur die letzte Patrone darf den freien, langen Ping auslösen.
  if(k==='clip'){
   reiben(.008,.048,.46,2.43)
   kontakt(.073,742,.89,.012)
   kontakt(.091,429,.81,.018)
  }
 }else if(id==='stg44'&&!weich){
  for(let n=0;n<4;n++)kontakt(ab+n*(k==='tick'?.023:.006),h*(.65+.09*n),.55,.015)
 }else if(id==='mg34'&&(k==='lid'||k==='lock'||k==='belt')){
  for(let n=0;n<(k==='belt'?5:3);n++)kontakt(.015+.022*n,h*(.71+.14*(n%3)),.73,.01)
 }else if(id==='bar'){
  if(art!=='kappe')reiben(ab,.047,.35,2.21)
  if(art!=='band'&&!weich){
   kontakt(ab+.006,103,1.45,.024,.15)
   if(k==='sitz'||k==='riegel')kontakt(.026,326,1.19,.012,.33)
  }
 }else if(id==='carbine'||id==='scar'){
  reiben(ab,.026,rau,2.15)
  if(zu)kontakt(.029,f*1.24,.81)
 }else if(id==='g28'||id==='sg550'||id==='nail'){
  if(k==='vor'||k==='zurueck'||k==='insert'){
   reiben(.002,.028,id==='nail'?.38:.53)
   kontakt(.039,k==='vor'?h*.78:f*1.51,.93,.014)
  }
 }else if(id==='taser'||id==='xm25'){
  if(k==='riegel'||k==='sitz')schwingung(x,.044,id==='taser'?2584:1531,.39,.017)
 }else if(id==='gatling'||id==='bow'){
  if(!weich)kontakt(ab+.021,h*.87,.64,.011)
 }else if(id==='rocket'||id==='shield'){
  schwingung(x,ab+.005,f*1.61,.37,.036)
  schwingung(x,ab+.012,f*2.91,.32,.028)
 }else if(id==='quad'&&k!=='riegel'&&!weich){
  for(let n=1;n<4;n++)kontakt(ab+n*.011,h*(1+n*.057),.48,.008)
 }else if(id==='flamer'||id==='rivet'){
  if(k==='insert'||k==='riegel'||k==='valve')reiben(.013,.043,.63)
 }else if(id==='harpoon'&&(k==='string'||k==='einholen'))reiben(.007,.042,.32)
}

// Der unveränderte Einsatz erhält die Phasenlage des ursprünglichen Impulses.
// Nur der kurze Nachklang wird berechnet. Knoten, Hall und Panning bleiben gleich.
function mischen(ctx,clips,key,basis,id,art,k,kraft){
 if(clips.has(key))return
 const x=basis.getChannelData(0),n=x.length
 const y=new Float32Array(Math.min(n,8192))
 antwort(y,id,art,k)
 const b=ctx.createBuffer(1,n,basis.sampleRate),z=b.getChannelData(0)
 z.set(x)
 for(let i=0;i<y.length;i++){
  const v=x[i],blende=Math.min(1,(y.length-1-i)/128)
  z[i]=v+kraft*(1-v*v)*blende*Math.tanh(y[i])
 }
 clips.set(key,b)
}

export function schuss32(ctx,clips,take,g,leise){
 const art=ausfuehrung(g)
 if(!art||!clips.has(take))return take
 const key=praefix(g.id)+g.id+'_'+art+'_'+take
 mischen(ctx,clips,key,clips.get(take),g.id,art,'schuss',leise?.21:.36)
 return key
}

const pegel={anschlag:.43,loesen:.39,sitz:.59,vor:.45,zurueck:.37,ruhen:.34,druck:.49,ablauf:.37,aufrollen:.31}
export function griff32(ctx,clips,e,g,alt,einbau){
 const {id,action}=e
 if(!g||g.id!==id||action==='ping'||action==='ready')return null
 const montage=einbau?.id===id&&['grip','suppressor','lock'].includes(action)
 const art=ausfuehrung(montage?{id,...einbau.after}:g)
 if(!art)return null
 const k=e.phase32||((montage||e.montage)?action==='lock'?'rast':'ansetzen':
  id==='garand'&&action==='boltBack'&&e.empty===false?'clip':
  action==='belt'&&!e.inspection&&e.empty===undefined?'glied':action)
 const key=praefix(id)+id+'_'+art+'_'+k
 if(e.phase32){
  if(!clips.has(key))puffer(ctx,clips,key,k==='druck'?.455:.181,x=>antwort(x,id,art,k))
  if(k==='anschlag'||g.akimbo&&hatKlang32c(id))return {clip:key,pegel:pegel[k],oberflaeche:false,folge:k==='anschlag'}
  return {clip:key,pegel:pegel[k],oberflaeche:false,pan:k==='druck'?.11:-.18}
 }
 // Der Kipplauf nutzt die allgemeinen Handgriffe der ersten Klangbank.
 if(!alt&&id==='double')alt={clip:action==='eject'?'shell':action,pegel:e.inspection?.46:.56,rate:.85}
 if(!alt||!clips.has(alt.clip))return null
 const clip=key+'_'+alt.clip
 mischen(ctx,clips,clip,clips.get(alt.clip),id,art,k,.48)
 return {...alt,clip,folge:alt.folge||k==='glied'||k==='lever'&&!e.inspection,
  abwurf:id==='mg34'?false:alt.abwurf}
}

const zweitePruefung=new Set(['g28','carbine','sg550','nail'])
// Die Vierteldrehungen folgen auch in Zeitlupe dem Bild. Eine Pause oder
// ein Sprung holt keine vergangenen Marken nach.
export function bewegung32(){
 let alt,bis
 return (s,g,ton)=>{
  if(!g||g!==alt){alt=g;bis=s?.t}
  if(!g)return
  const {w,t}=s,{id}=g,von=Math.max(bis,t-.12)
  bis=t
  const a=w.install
  if(!detailKlang(id))return
  function marke(phase32,time,teil=g,hand='L'){
   if(time>von&&time<=t)ton({type:'mechanic',id,action:phase32,phase32,time,hand},teil)
  }
  if(a?.id===id&&a.before.detail!==a.after.detail){
   const vorher={id,...a.before},danach={id,...a.after}
   const ab=ausfuehrung(vorher)?vorher:danach
   if(ausfuehrung(ab))marke('loesen',a.start+.28*a.duration,ab)
   if(ausfuehrung(danach))marke('sitz',a.start+.64*a.duration,danach)
  }
  if(!ausfuehrung(g))return
  if(hatKlang32d(id))return kontakte32d(s,g,marke)
  if(hatKlang32c(id))return kontakte32c(s,g,marke)
  if(w.inspect){
   const {start,duration}=w.inspect
   if(zweitePruefung.has(id)){
    marke('vor',start+.33*duration)
    marke('zurueck',start+.53*duration)
   }
   // Das Einrasten bei .73 liefert bereits der Riegel des taktischen Kits.
   marke('ruhen',start+.84*duration)
  }
  if(id==='harpoon'||id==='rivet'){
   const ab=w.pulses?.at(-1)?.time
   if(id==='rivet'){marke('druck',ab+.095);return}
   const rolle=(phase,start,dauer)=>{
    if(t>=start&&von<start+dauer)for(let i=0;i<8;i++)marke(phase,start+i*dauer/8)
   }
   rolle('ablauf',ab,.74)
   rolle('aufrollen',w.einholZeit,.35)
   if(w.reload)rolle('aufrollen',w.reload.start,w.reload.duration)
  }
 }
}
