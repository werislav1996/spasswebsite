// Die Gehäuse und ihre Resonanzen. Alle Signale entstehen einmal beim
// Öffnen des Audiogeräts. Die Schussfolge hat danach nur noch Lesekosten.
// Ausklang in s, tiefer Körper, oberer Anschlag, Feder, 2. Rastung in s.
const voice={
 g18:[.152,164,3409,935,.037],b93:[.212,148,2910,774,.042],
 p90:[.171,132,2675,745,.044],vector:[.159,139,3355,918,.032],
 mp7:[.16,171,3122,873,.041],bizon:[.239,113,2430,528,.067],
 scar:[.502,67,1598,347,.103],aug:[.311,106,2171,641,.074],
 famas:[.273,123,2314,688,.049],g36c:[.32,107,2289,557,.064],
 vss:[.301,95,1372,377,.074],spas:[.419,76,1702,409,.087],
 aa12:[.297,87,1603,385,.072],m60:[.422,61,1494,272,.079],
 mg42:[.162,103,2751,719,.028],harpoon:[.39,83,727,351,.153],
 flamme:[.188,104,2874,525,.041],
 werfer:[.381,74,823,311,.093],
 repetier:[.356,79,1787,471,.071],
 automatik:[.254,96,1994,627,.043],
 quad:[.48,78,1387,395,.112],
 gatling:[.177,95,2567,679,.031],
 fern:[.791,71,1784,332,.154],
 flamer:[.216,91,3128,633,.052],
 eagle:[.547,81,1867,463,.119],
 rotation:[.318,64,1624,356,.084],
 sechser:[.572,84,842,214,.137],
 mp5:[.24,119,2830,649,.071],
 uzi:[.158,182,3960,993,.038],
 sg550:[.356,101,2027,532,.078],
 akm:[.474,77,1570,368,.096],
 m82:[1.09,52,1430,227,.192],
 gl:[.481,68,725,271,.146],
 rocket:[.83,54,981,320,.174],
 taser:[.292,193,5740,1546,.032]
}
const damping={
 ...Object.fromEntries(['g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','spas','aa12'].map(k=>[k,voice[k]])),
 lmg:[.338,73,1743,471,.079],m60:[.383,65,1304,303,.073],mg42:[.171,111,2095,654,.032],
 lever:[.393,89,1729,405,.097],double:[.371,79,1614,315,.102],both:[.41,69,1468,382,.118],
 shield:[.198,157,2236,705,.043],
 fern:voice.fern,m82:[.95,48,1081,209,.159],eagle:[.415,88,1494,506,.102],rotation:voice.rotation,
 rifle:[.386,103,1641,324,.094],revolver:[.232,127,1861,739,.062],
 pump:[.329,84,1472,296,.126],
 compact:[.172,183,2180,822,.082],
 mp:[.217,132,1840,411,.076],
 carbine:[.31,109,1320,528,.109],
 mp5:voice.mp5,uzi:voice.uzi,sg550:voice.sg550,akm:voice.akm
}
export const dampedKey=id=>id==='pistol'?'quiet':Object.hasOwn(damping,id)?id+'Quiet':null
const hz=32000,tau=Math.PI*2
function sample(id,take,quiet,mechanic){
 const [length,bass,high,spring,catchAt]=(quiet?damping:voice)[id]
 let seed=(high*907+take*79)+(quiet?2397:0),low=0,middle=0
 const duration=mechanic?catchAt+.127:quiet?length*.81:length
 const out=new Float32Array(Math.ceil(hz*duration))
 const bend=[1,.963,1.037,.987][take]
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1)
 const tone=(f,t)=>Math.sin(tau*f*bend*t)
 function latch(t,f,speed){
  if(t<0)return 0
  return (tone(f,t)+.44*tone(f*2.36,t))*Math.exp(-t*speed)
 }
 for(let i=0;i<out.length;i++){
  const t=i/hz,n=noise()
  low+=(id==='m82'?.043:.091)*(n-low)
  middle+=.38*(n-middle)
  const air=n-middle
  const frame=latch(t,spring,48)+.56*latch(t-.013,spring*1.53,79)
  const catchTone=latch(t-catchAt,spring*.79,56)
  let v
  if(mechanic){
   v=.51*frame+.28*catchTone+.73*air*Math.exp(-t*178)
   if(t>catchAt)v+=.45*middle*Math.exp(-(t-catchAt)*97)
  }else if(id==='harpoon'){
   v=.47*frame+.39*catchTone+.71*(middle+low)*Math.exp(-t*31)
   v+=.48*latch(t-.022,217,16)+.2*latch(t-.035,451,29)+.28*air*Math.exp(-t*13)
  }else if(id==='flamer'||id==='flamme'){
   // Piezozünder und kurze Druckspitze. Das Rauschen wird separat geführt.
   v=air*.93*Math.exp(-t*119)+.47*latch(t,high,97)+.57*latch(t-.023,556,51)
   v+=(1-Math.exp(-96*t))*(2.16*low+.67*middle+.2*tone(bass,t))*Math.exp(-t*16)
  }else if(id==='taser'){
   const charge=.44+.56*Math.max(0,tone(117,t))
   v=(.84*air+.23*tone(high,t+.00007*tone(67,t)))*charge*Math.exp(-t*12)
   v+=.34*frame+.15*catchTone
  }else if(id==='rocket'||id==='quad'){
   const trail=(1-Math.exp(-t*85))*Math.exp(-5.1*t)
   v=(.79*middle+.53*tone(bass,t+.017*(1-Math.exp(-64*t))))*Math.exp(-t*22)
   v+=trail*(1.53*low+.43*air+.14*tone(high,t*(1-.36*t)))+.28*frame
  }else{
   const kick=tone(bass,t+.014*(1-Math.exp(-t*94)))
   const plosive=id==='gl'||id==='sechser'||id==='werfer',heavy=id==='m82'
   const decay=(heavy?8.4:plosive?16:8.1/length)*(quiet?1.49:1)
   const body=.84*kick+(heavy?1.69:1.24)*low+.28*tone(bass*1.486,t)
   const metal=(quiet?.092:plosive?.116:.58)*air*Math.exp(-t*(quiet?184:99))
   const gas=(plosive?.32:quiet?.13:1.16)*middle*Math.exp(-t*decay*1.61)
   v=metal+gas+body*Math.exp(-decay*t)*(quiet?.43:.72)
   v+=(quiet?.22:plosive?.09:.27)*frame+.16*catchTone
   if(!quiet&&!plosive)v+=.24*latch(t-.003,high,83)
   if(heavy&&!quiet)v+=.39*low*Math.exp(-3.9*t)+.28*latch(t-.074,104,11)
   if(id==='eagle')v+=.45*latch(t-.018,271,28)+.32*latch(t-.073,647,76)
   if(id==='rotation'&&!quiet)v+=.79*(air+middle)*Math.exp(-t*45)+.34*latch(t-.032,148,42)
   if(id==='repetier'||id==='automatik')v+=.4*latch(t-.012,119,39)+.42*air*Math.exp(-t*61)
   if(id==='werfer')v+=.34*latch(t-.047,176,23)
   if(id==='sechser')v+=.31*latch(t-.019,340,41)+.26*latch(t-.077,189,33)
   if(id==='revolver')v+=.39*latch(t-.021,529,49)+.27*latch(t-.043,997,77)
   if(id==='fern')v+=(quiet?.11:.43)*latch(t-.018,147,25)
   if(id==='mg42')v+=(quiet?.54:1)*(.38*latch(t-.008,1284,102)+.48*air*Math.exp(-t*83)+.29*latch(t-.028,316,62))
   if(id==='m60')v+=(quiet?.51:1)*(.47*latch(t-.016,111,15)+.29*latch(t-.064,265,31))
   if(id==='both')v+=.17*latch(t-.009,138,22)+.11*latch(t-.051,276,35)
   if(id==='lever')v+=.13*latch(t-.061,520,50)
   if(id==='spas'||id==='aa12')v+=(quiet?.14:.57)*middle*Math.exp(-t*41)+.22*latch(t-.024,168,32)
   // Schlitten, Rücklauf und Gehäuseresonanz der einzelnen Serien.
   const gehäuse=quiet?.38:1
   if(id==='g18')v+=gehäuse*(.52*latch(t-.012,495,49)+.36*latch(t-.041,1860,76))
   if(id==='b93')v+=gehäuse*(.48*latch(t-.031,318,28)+.31*latch(t-.022,852,54))
   if(id==='mp7')v+=gehäuse*(.43*latch(t-.019,824,45)+.29*latch(t-.048,1190,48))
   if(id==='bizon')v+=gehäuse*(.41*latch(t-.02,223,30)+.35*latch(t-.052,413,35))
   if(id==='scar')v+=gehäuse*(.51*latch(t-.03,126,16)+.35*latch(t-.077,532,33))
   if(id==='g36c')v+=gehäuse*(.42*latch(t-.012,704,31)+.37*latch(t-.049,294,27))
   if(id==='aug')v+=gehäuse*.4*latch(t-.048,682,35)
   if(id==='famas')v+=gehäuse*.46*latch(t-.023,367,26)
   if(id==='vss')v=.61*v+gehäuse*(.26*latch(t-.036,239,30)+.19*latch(t-.094,602,40))
   if(id==='aa12')v+=gehäuse*(.53*latch(t-.034,109,19)+.42*latch(t-.069,338,32))
   if(id==='akm')v+=.21*latch(t-.027,184,56)
   if(id==='sg550')v+=.17*latch(t-.011,819,48)
  }
  out[i]=.88*Math.tanh(v*1.29)*Math.min(1,(out.length-i)/360)
 }
 return out
}
function brenner(rest){
 // Gleichmässig umlaufende Grundschwingung, unabhängig von der Tickrate.
 const a=new Float32Array(rest?10400:32000)
 let seed=rest?912:143,deep=0,mid=0
 for(let i=0;i<a.length;i++){
  const t=i/hz,n=(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648-1
  deep+=.051*(n-deep);mid+=.34*(n-mid)
  const spray=(n-mid)*(.17+.14*Math.sin(tau*31*t+.82*Math.sin(tau*9*t)))
  const roar=deep*2.04+.45*mid+spray+.12*Math.sin(tau*69*t+.26*Math.sin(tau*5*t))
  const flutter=.86+.12*Math.sin(tau*17*t)+.08*Math.sin(tau*33*t)
  const fade=rest?Math.exp(-t*16):Math.min(1,i/24,(a.length-1-i)/24)
  a[i]=.8*Math.tanh(roar*flutter)*fade
 }
 return a
}
export function installArsenal(ctx,clips){
 const add=(name,data)=>{
  const b=ctx.createBuffer(1,data.length,hz)
  b.getChannelData(0).set(data);clips.set(name,b)
 }
 // Die Sperrklinke streicht über drei Zähne und rastet hörbar ein.
 const pawl=sample('sechser',2,false,true)
 for(let i=0;i<pawl.length;i++){
  const t=i/hz
  for(const [n,f] of [[.027,1720],[.054,1310],[.082,860]]){
   if(t>=n)pawl[i]=Math.tanh(pawl[i]+.46*Math.cos((t-n)*tau*f)*Math.exp(-(t-n)*112))
  }
 }
 // Periodisches Motorbett und ein einzelner kurzer, weicher Visierimpuls.
 const motor=new Float32Array(hz),lock=new Float32Array(Math.floor(hz*.13))
 for(let i=0;i<hz;i++){
  const t=i/hz,sin=f=>Math.sin(tau*f*t)
  motor[i]=(.28*sin(94)+.18*sin(282)+.16*sin(470)+.07*sin(1128))*(.74+.25*sin(20))
  if(i<lock.length)lock[i]=(.52*sin(970)+.18*sin(1455))*Math.sin(Math.PI*i/lock.length)**2
 }
 add('gatlingMotor',motor);add('quadLock',lock)
 add('drumIndex',pawl)
 // Kurzer gemeinsamer Zündkern. Laufzeit und Klangfarbe variiert der
 // räumliche Anschlag passend zur getroffenen Oberfläche.
 const korn=new Float32Array(Math.floor(hz*.095))
 let r=7346,band=0
 for(let i=0;i<korn.length;i++){
  const t=i/hz,noise=(r=Math.imul(r,1664525)+1013904223>>>0)/2147483648-1
  band+=.23*(noise-band)
  korn[i]=.92*Math.tanh((band*1.2+.53*Math.sin(tau*(205*t+.84*(1-Math.exp(-t*113)))))*Math.exp(-t*57)+.46*noise*Math.exp(-t*146))
 }
 add('korn',korn)
 add('furnace',brenner(false))
 add('burnOff',brenner(true))
 for(const id of Object.keys(voice)){
  add('frame_'+id,sample(id,0,false,true))
  for(let k=0;k<4;k++)add(id+k,sample(id,k,false,false))
 }
 for(const id of Object.keys(damping))for(let k=0;k<4;k++)add(dampedKey(id)+k,sample(id,k,true,false))
}
