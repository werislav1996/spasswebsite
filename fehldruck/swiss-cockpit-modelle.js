// Die Fahrzeuge teilen Papier, Schraffur und Instanzchargen mit dem Ort.
// Die Sitze, Türöffnungen und der Fährsteg nutzen dieselben lokalen Masse
// wie der physische Ein- und Ausstieg. Alle Scharniere sind echte Gruppen.
import {werkverkehr,kennfarbe} from './swiss-werktross.js'
import {karte,untergrund} from './swiss-karte.js'
import {paveKabine} from './swiss-pave-kabine.js'
import {bordstand,suchscheinwerfer} from './swiss-helibild.js'
import {dachAchse,dachWaffe,geleitWaffe} from './swiss-dachstation.js'
import {fahrzeugMasse,platz,schachtOffen,bootshaus,achse,vorOrt} from './swiss-fuhrpark.js'
import {zufahrtWest} from './swiss-adlerauge-talplan.js'
const P=Math.PI,R=P*.5,B=0x111418,K=0x272d32,S=0x555d61,E=0x909797,L=0xd2d0bf,W=0xfffcec,
 rot=0xd82b2d,ox=0x7d2726,gelb=0xf6ba41,gruen=0x397966,heu=0xbdbba2,petrol=0x2ce2cc,blau=0x2c5c7e
function teil(k,parent,x=0,y=0,z=0){
 const q=k.begin()
 parent.add(q);q.position.set(x,y,z)
 return q
}
function sitzreihe(k,v,anzahl){
 const {box:b}=k
 for(let i=0;i<anzahl;i++){
  const {x,y,z}=platz(v.kind,i)
  b(x,y+.32,z,.66,.17,.57,K,7)
  b(x,y+.77,z+.33,.64,.95,.12,S,7,-.09)
  b(x,y+1.28,z+.37,.42,.18,.135,K,0,-.09)
  b(x,y+.72,z+.412,.37,.048,.055,rot)
  b(x,y+.21,z,.43,.37,.28,B)
 }
}
function streifen(k,x,y,z,d,a,color){
 k.box(x,y,z,.054,.103,d,color)
 for(const sign of [-1,1])k.box(x+.027*a,y,z+sign*(d*.5-.247),.041,.078,.31,W,12)
}
function tuer(k,v,root,m,a,y,hoehe,start,lang,ziel,farbe,sensor=0){
 const x=a*(m.w/2-.025),z=start,teilgruppe=teil(k,root,x,0,z)
 const {box:b}=k
 b(0,y+.315,0,.107,.69,lang,farbe,0)
 if(sensor)b(-a*.061,y+.318,0,.046,.598,lang-.035,K)
 b(0,y+hoehe-.055,0,.11,.113,lang,K)
 for(const s of [-1,1])b(0,y+hoehe*.5,s*(lang*.5-.05),sensor?.068:.106,hoehe,sensor?.047:.075,sensor?K:farbe)
 b(0,y+hoehe*.63,0,.025,hoehe*.68,lang-.16,0x6b9fa6,sensor?8:9)
 b(a*.069,y+.594,lang*.28,.072,.073,.245,K)
 streifen(k,.07*a,y+.214,0,lang-.05,a,sensor?gelb:W)
 k.end()
 return o=>{teilgruppe.position.z=z+ziel*o;teilgruppe.position.x=x+a*.135*Math.min(1,o*5)}
}
function automodell(k,v,root,m,bewegung,mittelland){
 const {box:b,cyl:c,wire}=k,{w,h,d}=m
 const bus=['tram','bus'].includes(v.kind),schnee=v.kind==='snow',auto=v.kind==='car',
  hub=v.kind==='tow',baustelle=v.kind==='tractor',fracht=v.kind==='truck',eigen=v.id==='car1'||v.id==='car2',
  hell=werkverkehr(v.id)?ox:v.id==='car2'?gelb:eigen?W:bus?L:hub||schnee||baustelle?gelb:v.id?.endsWith('rot')?rot:K,
  band=bus?blau:eigen?rot:schnee?ox:S
 const vorne=-d*.5,ende=d*.5,r=auto?.345:bus?.46:schnee?.58:.43,
  fuß=auto?.28:bus?.46:schnee?.62:.36,pult=auto?.96:1.16,haube=auto?.625:bus?.22:.66
 const x=w/2,glas=vorne+haube
 b(0,fuß+.11,0,w-.1,.23,d-.11,B)
 b(0,fuß+.305,0,w-.295,.32,d-.166,hell,7)
 // Motorhaube, Kühlerlamellen, Stossfänger und Doppellicht.
 b(0,(fuß+pult)*.5,vorne+haube*.5,w-.1,pult-fuß,haube,hell,7)
 b(0,fuß+.15,vorne,w+.035,.212,.21,B)
 b(0,fuß+.23,ende,w-.06,.17,.127,S)
 for(let j=0;j<5;j++)b(0,fuß+.245+j*.049,vorne-.043,w*.49,.024,.091,j%2?B:S)
 b(0,fuß+.085,vorne-.115,.51,.105,.023,W,12)
 b(0,fuß+.13,ende+.081,.51,.105,.023,W,12)
 for(const a of [-1,1]){
  b(a*w*.365,pult-.177,vorne-.043,w*.187,.23,.084,B)
  if(!mittelland)for(const y of [-.043,.043])b(a*w*.365,pult-.177+y,vorne-.092,w*.155,.057,.025,W,12)
  b(a*w*.365,pult-.222,ende-.01,w*.132,.14,.076,0xb33132,7)
  b(a*w*.365,pult-.353,ende-.01,w*.132,.052,.076,gelb,12)
  const pneus=bus&&v.kind==='tram'?[-.36,-.25,.25,.36]:schnee?[-.32,-.16,0,.16,.32]:[-.32,.33]
  if(schnee)b(a*(x-.24),r*.79,0,.62,r*1.44,d*.89,B,6)
  for(const off of pneus){
   const z=off*d
   c(a*(x-.14),r,z,r*2,.38,r*2,B,6,0,0,R)
   c(a*(x+.066),r,z,r*1.22,.063,r*1.22,bus?E:S,7,0,0,R)
   c(a*(x+.104),r,z,r*.52,.076,r*.52,B,7,0,0,R)
   for(let l=0;l<5;l++){
    const t=l*P*.4
    b((x+.104)*a,r+Math.cos(t)*r*.417,z+Math.sin(t)*r*.417,.032,.06,.06,L)
   }
  }
 }
 if(v.id==='swiss10/dienst'){
  // Dienst 03. Zweifarbige Schachfelder, ein einzelner Querbügel und
  // ein helles Dachkreuz unterscheiden ihn auch im monochromen Bild.
  b(0,h-.007,.36,w+.014,.048,d*.78,gelb,7)
  b(0,h+.035,.57,1.88,.048,2.66,B,6)
  for(const r of [-1,1]){
   b(0,h+.081,.57,.39,.056,2.16,W,12,0,r*.72)
   for(let j=0;j<8;j++)for(let i=0;i<2;i++)
    b(r*(x+.03),.73+i*.235,-1.93+j*.55,.044,.235,.55,(i+j)%2?K:gelb)
  }
  b(0,h+.127,-1.35,1.8,.235,.36,gelb,12)
  b(0,h+.192,-1.35,.62,.159,.38,B)
 }
 const geleit=v.id==='swiss10/escort'||v.id==='swiss10/R3'
 if(geleit){
  const farbe=v.id.endsWith('R3')?W:gelb
  for(const a of [-1,1]){
   b(a*w*.23,h+.007,0,.215,.026,d*.664,farbe)
   b(a*w*.21,.947,ende+.032,.193,.481,.035,farbe)
  }
  b(0,h+.026,0,w*.527,.051,.211,farbe,7,0,.31)
 }
 const heck=hub||fracht||baustelle?.58:ende-.059,breite=heck-glas,mitte=(heck+glas)*.5
 b(0,h-.115,mitte,w,.184,breite+.1,hell,7)
 b(0,h-.241,mitte,w-.05,.122,breite-.025,eigen?K:band)
 if(!eigen)b(0,(pult+h-.29)*.5,glas,w-.23,h-.29-pult,.034,0x74abbb,9,auto?-.18:-.05)
 b(0,(pult+h-.29)*.5,heck,w-.217,h-.29-pult,.039,0x7298a2,9)
 b(0,.83,heck,w-.085,.61,.104,hell,7)
 b(0,pult-.125,glas+.265,w-.19,.26,.49,B,7)
 if(eigen){
  // Freie Frontscheibe mit Gummidichtung und echten Instrumententrägern.
  b(0,1.075,glas+.167,w-.18,.295,.243,K)
  b(0,1.225,glas+.135,w-.21,.045,.256,S)
  for(const x of [-.61,-.317]){
   c(x,1.091,glas+.296,.266,.061,.266,B,0,R)
   c(x,1.091,glas+.333,.225,.018,.225,0x344348,0,R)
   for(let i=0;i<15;i++){
    const t=(i-7)*.315
    b(x+Math.sin(t)*.091,1.091+Math.cos(t)*.091,glas+.352,.009,.027,.009,i>=12?rot:W,12,0,0,-t)
   }
   b(x-.024,1.109,glas+.363,.016,.088,.01,rot,12,0,0,1.018)
  }
  b(.23,1.116,glas+.297,.519,.153,.043,B)
  for(let z=0;z<7;z++)b(.018+z*.067,1.116,glas+.323,.041,.062,.031,z===2?rot:E)
  b(.61,1.147,glas+.32,.135,.062,.032,petrol,12)
  if(mittelland){
   // Eine flache Servicekonsole unterhalb der Scheibe bleibt auch am
   // linken Fahrersitz sichtbar. Die zwei Geräte haben andere Gehäuse.
   const schwer=v.id==='car2'
   b(.088,1.228,glas+.21,.425,.19,.082,schwer?gelb:K,7,-.21)
   b(.088,1.229,glas+.254,.382,.146,.026,0x102932,7,-.21)
   b(.072,1.278,glas+.264,.299,.012,.014,schwer?gelb:W,12)
   if(schwer){
    for(let j=0;j<3;j++)b(.337+j*.071,1.24,glas+.21,.035,.106,.091,K,7,-.12)
    b(.53,1.23,glas+.193,.065,.091,.127,ox,7,-.16)
   }
  }
  for(const a of [-1,1])wire(a*.633,1.043,glas-.036,a*.147,1.111,glas-.025,.021,B)
 }

 for(const a of [-1,1]){
  b(a*(x-.065),(fuß+h)*.5,glas,eigen?.074:.12,h-fuß,eigen?.086:.165,eigen?K:hell,0,auto?-.145:-.06)
  b(a*(x-.065),(fuß+h)*.5,heck,.12,h-fuß,.162,hell)
  b(a*(x+.082),pult+.29,glas+.16,.31,.126,.185,B)
  b(a*(x+.15),pult+.319,glas+.254,.174,.119,.025,E)
  const start=platz(v.kind,a<0?0:1).z,lim=platz(v.kind,Math.max(0,(v.sitze?.length??1)-1)).z
  const hinten=Math.min(heck,Math.max(start+.6,a>0||v.anlass==="luftdienst"&&v.sitze?.length===5?lim+.63:start+.6))
  const vorn=Math.max(glas+.065,start-.62)
  for(const [l,re] of [[glas,vorn],[hinten,heck]]){
   if(re-l<.04)continue
   const lz=(l+re)/2
   b(a*(x-.051),(pult+fuß)*.5,lz,.097,pult-fuß,re-l,band)
   b(a*(x-.051),(pult+h-.28)*.5,lz,.039,h-.28-pult,re-l,0x527582,eigen?8:9)
   if(!eigen)for(let i=l+.13;i<re;i+=1.295)b(a*(x-.053),(pult+h-.28)*.5,i,.103,h-.28-pult,.076,hell)
   streifen(k,a*x,pult-.171,lz,re-l,a,L)
  }
  b(a*(x-.06),fuß*.92,mitte,.22,.126,breite+.12,B)
  wire(a*(x-.14),pult+.045,glas+.057,a*.5,pult+.249,glas+.087,.037,K)
 }
 sitzreihe(k,v,Math.max(2,v.sitze?.length||0))
 if(mittelland){
  const chef=v.id==='swiss03/kolonne'
  const abzeichen=chef?gelb:eigen?v.id==='car2'?B:rot:0xe44932
  for(const a of [-1,1]){
   b(a*(x+.018),.874,1.719,.049,.096,.943,abzeichen,7)
   b(a*.83,.929,ende+.025,.235,.091,.044,abzeichen,7)
   if(!chef)for(let j=0;j<3;j++)b(a*(x+.036),.681,1.437+j*.257,.035,.218,.082,eigen?K:W,7,-.43)
   else b(a*(x+.023),1.34,1.948,.045,.424,.283,K)
  }
  if(chef){
   b(0,.815,ende+.066,.813,.267,.042,K)
   b(0,.81,ende+.095,.68,.112,.023,gelb,12)
   b(0,h+.019,1.43,.73,.041,.26,gelb,7)
  }
 }
 if(hub){
  b(0,.829,(heck+ende)*.5,w-.33,.11,ende-heck,B)
  wire(0,1.08,heck+.4,0,2.55,ende-.23,.235,gelb)
  wire(0,2.55,ende-.23,0,1.28,ende-.23,.049,B)
  b(0,1.181,ende-.23,.26,.19,.158,K)
 }else if(fracht){
  b(0,1.976,(heck+ende)*.5,w-.07,2.322,ende-heck,heu,6)
  for(const side of [-1,1])for(let z=heck+.12;z<ende;z+=.43)b(side*x,1.957,z,.103,2.3,.052,E)
 }else if(schnee){
  b(0,.43,vorne-.28,w+.64,.87,.21,ox,7,-.29)
  for(const a of [-1,1])b(a*(x+.24),.56,vorne-.4,.091,.77,.184,gelb,7,-.29)
 }else if(baustelle){
  b(0,.61,(heck+ende)*.5,w-.07,.49,ende-heck,gelb,7)
  c(0,.94,ende-.3,.28,.4,.28,S)
 }
 if(werkverkehr(v.id)){
  // Die waagrechte orange Binde und das weisse Doppelzeichen sind aus
  // der Seitentür und vom Brückenfenster in derselben Anordnung sichtbar.
  for(const i of [-1,1]){
   const X=i*(x+.067),Y=fracht?2.13:.836,Z=fracht?(heck+ende)*.5:1.55
   b(X,Y,Z,.045,fracht?.55:.213,fracht?ende-heck-.12:1.31,kennfarbe,7)
   for(const z of [-.18,.18])b(X+i*.031,Y,Z+z,.027,fracht?.49:.194,.14,W,7,-.29)
  }
  if(!fracht){
   b(0,.949,ende+.064,w-.22,.185,.06,kennfarbe,7)
   for(const x of [-.17,.17])b(x,.949,ende+.109,.12,.19,.039,W,7,0,0,-.26)
  }
  b(0,h+.027,fracht?(heck+ende)*.5:.5,w-.24,.045,fracht?2.48:.73,kennfarbe,7)
  for(const z of [-.17,.17])b(0,h+.062,(fracht?(heck+ende)*.5:.5)+z,w-.24,.039,.132,W,7)
  if(fracht){
   b(0,2.11,ende+.024,w-.08,.61,.043,kennfarbe,7)
   k.sign('R 17',0,2.11,ende+.058,1.42,.48,0,W,ox)
  }
 }
 if(!auto){
  for(const a of [-1,1])b(a*w*.28,h+.083,glas+.43,.22,.153,.209,gelb,12)
  if(bus)b(0,h+.17,.15,w*.78,.328,d*.36,S,7)
 }
 k.end()
 if(mittelland){
  if(eigen){
   const anzeige=teil(k,root,-.062,1.217,glas+.277)
   for(let j=0;j<6;j++)b(.015+j*.046,0,0,.03,.038+j*.006,.013,j===5?gelb:petrol,12)
   k.end()
   bewegung.push((q,s)=>{
    const t=s.sw.ride.zeit
    anzeige.scale.x=q.id==='car1'&&!s.sw.ride.schuss&&t<1.55?.04+.96*Math.sin(t*P/1.55):1-.93*q.heat
   })
  }
  for(const a of [-1,1]){
   const licht=teil(k,root)
   for(const y of [-.043,.043])b(a*w*.365,pult-.177+y,vorne-.092,w*.155,.059,.025,W,12)
   if(!eigen)b(a*w*.365,pult-.177,vorne-.111,w*.165,.181,.037,0xffefb4,12)
   k.end()
   bewegung.push(q=>{licht.visible=q.hp>q.maxHP*(a>0?.66:.19)})
  }
  if(dachWaffe(v)||geleitWaffe(v))bewegung.push(dachmodell(k,root,v))
  for(let j=0;j<4;j++){
   const dampf=teil(k,root)
   k.ell(0,0,0,.39,.41,.374,j%2?0x777f80:0x5d6367,8)
   k.end()
   bewegung.push((q,s)=>{
    dampf.visible=q.hp<q.maxHP*.47
    if(!dampf.visible)return
    const t=(s.t*.87+j*.25)%1
    dampf.position.set(.54+.14*Math.sin(j+s.t*4),1.02+t*(q.hp?1.11:2.29),-1.984+t*t*(.74+.071*Math.abs(q.speed)))
    dampf.scale.setScalar(Math.sin(t*P)*(!q.hp?2.1:1.13))
   })
  }
 }
 if(!bus){
  const bremsen=teil(k,root)
  for(const a of [-1,1])b(a*w*.365,pult-.222,ende+.043,w*.146,.112,.045,0xff5543,12)
  b(0,h-.292,heck+.044,w*.245,.043,.042,0xff5941,12)
  k.end()
  bewegung.push(q=>{bremsen.visible=!!(q.bremslicht||q.antrieb?.bremslicht)&&q.hp>0})
 }
 for(const a of [-1,1]){
  const start=platz(v.kind,a<0?0:1).z,lim=platz(v.kind,Math.max(0,(v.sitze?.length??1)-1)).z
  const hinten=Math.min(heck,Math.max(start+.6,a>0||v.anlass==="luftdienst"&&v.sitze?.length===5?lim+.63:start+.6))
  const vorn=Math.max(glas+.065,start-.62),tiefe=hinten-vorn
  const funktion=tuer(k,v,root,m,a,fuß,h-fuß-.17,(vorn+hinten)*.5,tiefe,tiefe*.971,hell,eigen)
  bewegung.push((q,s)=>{
   const f=v.id==='swiss10/dienst'&&s.sw.flugplatz
   const laden=f?.trupp&&f.trupp.abfahrt==null?Math.max(0,Math.min(1,8.1-f.sekunden)):0
   funktion(Math.max(laden,q.door||0))
  })
 }
}
// Drehkranz, Höhenlager und Licht sitzen am selben Weltpunkt wie die
// Geschossachse. Die Federbewegung des Chassis wird im Lager kompensiert.
function dachmodell(k,root,v){
 const {box:b,cyl:c}=k,T=globalThis.THREE,schwer=v.id==='car2',eigen=dachWaffe(v)
 const {lauf}=dachAchse(v),ton=schwer?gelb:eigen?L:rot,breite=schwer?.399:.31
 const kranz=teil(k,root)
 kranz.name='Dachstation · '+v.id
 c(0,schwer?-.519:-.39,0,schwer?1.24:1.03,.203,schwer?1.24:1.03,K,7)
 c(0,-.256,0,schwer?.849:.683,schwer?.344:.219,schwer?.849:.683,S,7)
 c(0,-.162,0,.74,.046,.74,ton,7)
 for(const a of [-1,1]){
  b(a*breite,-.058,0,.091,.361,.431,K,7)
  c(a*(breite+.04),0,0,.199,.073,.199,E,7,0,0,R)
  c(a*(breite+.085),0,0,.114,.034,.114,B,7,0,0,R)
 }
 k.end()
 const lager=teil(k,kranz)
 lager.name='Höhenlager · '+v.id
 b(0,0,-.024,breite*1.52,schwer?.32:.23,.684,K,7)
 b(0,.104,-.057,breite*1.36,.078,.538,S,7)
 b(-.244,.014,.075,.179,.247,.389,0x485246,7)
 b(.209,.072,-.122,.178,.114,.27,B,7)
 c(.209,.072,-.263,.084,.029,.084,eigen?petrol:ox,12,R)
 for(const a of [-1,1])b(a*breite*.58,0,.147,.061,.193,.095,ton,7)
 c(0,0,-lauf*.58,schwer?.11:.077,lauf*.84,schwer?.11:.077,B,6,R)
 c(0,0,-lauf+.099,schwer?.179:.125,.198,schwer?.179:.125,S,7,R)
 for(let j=0;j<5;j++)c(0,0,-.39-.076*j,schwer?.167:.115,.047,schwer?.167:.115,E,7,R)
 k.end()
 const schlitten=teil(k,lager)
 b(0,.104,.226,.23,.068,.237,ton,7)
 k.end()
 const warnung=teil(k,lager)
 b(0,.166,-.229,.217,.06,.093,0xff492d,12)
 k.end()
 const feuer=teil(k,lager,0,0,-lauf)
 for(let j=0;j<5;j++){
  const t=j*P*.4
  k.wire(0,0,0,.137*Math.sin(t),.137*Math.cos(t),-.193-j*.026,.033,0xffad3a,12)
 }
 k.ell(0,0,-.174,.097,.097,.367,W,12)
 k.end()
 const inv=new T.Quaternion(),hoch=new T.Vector3(0,1,0)
 return (q,s,optionen)=>{
  const {basis}=dachAchse(q)
  inv.copy(root.quaternion).invert()
  kranz.position.set(0,basis.y-root.position.y,0).applyQuaternion(inv)
  kranz.quaternion.setFromAxisAngle(hoch,-(q.turret??q.yaw)).premultiply(inv)
  lager.rotation.x=q.waffenausfall?-.29:q.pitch||0
  const stoss=eigen?q.pull:Math.max(0,1-(s.t-(q.ausgeloest??-10))*6)
  schlitten.position.z=stoss*(schwer?.145:.081)
  warnung.visible=!!(q.zielt&&q.hp&&!q.waffenausfall)
  const blitz=eigen?q.pull>(schwer?.84:.28):s.t-(q.ausgeloest??-10)<.049
  feuer.visible=!!q.hp&&blitz&&!optionen.flash
  feuer.scale.setScalar(schwer?1.32:.89)
 }
}
// Ketten, Ausrüstung und Turm nutzen die eigenen Gelenke des Werkpanzers.
import {panzer} from './swiss-werkpanzer.js'
function liegehalle(k,p){
 const {box:b,cyl:c,wire}=k,haus=k.begin(),holz=0x724f38
 haus.name='Bootshaus · Seearm'
 b(0,2.075,5,6.84,4.79,.2,holz,7)
 b(0,4.2,-5,6.84,.58,.26,gruen,6)
 b(0,4.56,0,7.43,.28,11.11,0x344c49,6)
 for(let j=0;j<11;j++)b((j-5)*.698,4.721,0,.04,.072,11.048,E,6)
 for(const a of [-1,1]){
  b(a*3.44,2.075,0,.2,4.79,10.2,holz,7)
  b(a*3.321,.19,0,.71,.238,10.105,heu,7)
  b(a*3.52,2.873,0,.147,1.05,9.533,blau,9)
  for(let j=0;j<7;j++){
   const z=j*1.666-5
   b(a*3.464,1.937,z,.337,5.07,.169,K,7)
   c(a*3.49,-.247,z,.424,1.437,.424,holz,7)
  }
  b(a*3.244,1.955,-5.189,.23,4.109,.239,W,6)
  for(let j=0;j<6;j++)b(a*3.245,.39+j*.338,-5.316,.251,.171,.067,gelb,7)
  wire(a*3.209,3.903,4.84,a*3.209,.56,-4.788,.093,E)
  b(a*3.158,4.206,-5.216,.263,.184,.166,a===1?petrol:rot,12)
  b(a*3.42,4.81,-5.057,.225,.22,.247,B)
  b(a*3.42,5.005,-5.057,.214,.183,.227,rot,12)
 }
 b(0,4.093,-5.168,2.71,.112,.064,W,12)
 k.end()
 haus.position.set(p.x,p.y,p.z);haus.rotation.y=-p.yaw
 const tor=teil(k,haus,0,0,-5)
 b(0,1.97,0,6.68,3.94,.15,gruen,6)
 for(let j=0;j<13;j++)b(0,j*.3+.24,-.082,6.635,.038,.046,K,7)
 b(0,.164,-.092,6.68,.21,.081,gelb,7)
 for(let j=0;j<14;j++)b((j-6.5)*.467,.164,-.141,.217,.189,.056,K,6)
 k.end()
 return q=>{
  const offen=q.bootstor||0
  tor.visible=offen<1;tor.position.y=offen*3.94;tor.scale.y=Math.max(.001,1-offen)
 }
}
function wasser(k,v,root,m,bewegung){
 const {box:b,wire,cyl:c}=k,{w,h,d}=m,gross=v.kind==='ferry',wache=gross?blau:K
 b(0,.11,0,w,.56,d,wache,7)
 b(0,.407,0,w-.17,.09,d-.22,S,6)
 for(const a of [-1,1]){
  if(a<0&&v.id==='swiss06/boot3'){
   for(const [z,l] of [[-2.86,1.25],[2.29,2.36]]){
    b(-w/2+.086,.593,z,.128,.372,l,wache,7)
    wire(-w/2+.072,1.24,z-l/2,-w/2+.072,1.24,z+l/2,.068,E)
    for(const s of [-1,1])c(-w/2+.072,.994,z+l/2*s,.065,.52,.065,L)
   }
   continue
  }
  b(a*(w/2-.086),.593,0,.128,.372,d,wache,7)
  b(a*(w/2-.151),.408,0,.32,.098,d-.154,W)
  for(const z of [-d*.344,0,d*.344]){
   c(a*(w/2+.055),.236,z,.32,.644,.32,B,0,.31)
   c(a*(w/2-.072),.99,z,.065,.52,.065,L)
  }
  wire(a*(w/2-.072),1.24,-d*.386,a*(w/2-.072),1.24,d*.386,.068,E)
 }
 const x=gross?1.02:.82,z=platz(v.kind,0).z
 b(0,h-.38,z,x*2.31,.137,2.14,wache)
 b(0,h-.57,z,x*2.26,.21,2.12,rot)
 b(0,.933,z-.817,x*2.16,.93,.136,W,7)
 b(0,(h-.7+1.24)/2,z-.876,x*2.08,h-.7-1.24,.039,blau,9,.104)
 for(const a of [-1,1])for(const r of [-1,1])c(a*x,h*.46,z+r*.89,.088,h-.82,.088,W)
 c(0,h-.142,z,.096,.662,.096,L)
 b(0,h+.172,z,1.21,.098,.102,W)
 sitzreihe(k,v,v.sitze.length)
 if(!gross){
  for(const side of [-1,1])b(side*.41,.561,d/2,.613,.86,.501,B,7,.136)
 }else{
  for(const a of [-1,1])b(a*2,.575,1.79,.91,.188,4.04,gelb)
 }
 k.end()
 // Seitliche Bugwelle und zwei auseinanderlaufende Schaumspuren. Die Länge
 // hängt von der Fahrt ab und wächst beim Ablegen hinter dem Heck.
 const kiel=teil(k,root,0,.039,d*.41)
 kiel.name='Kielwasser'
 for(const a of [-1,1])for(let j=0;j<14;j++){
  const z=.44*j,x=w*.433+z*.315
  k.ell(a*x,.026+(j%3)*.014,z,.27+(j%3)*.093,.062,.93-(j%4)*.091,j%3?0xb4d4d8:0x618f99)
  if(j<11)k.ell(a*(.35+.196*(j%3)),.017,z+.86,.805,.069,.8-.078*(j%3),0x91b9bd)
 }
 k.end()
 bewegung.push(q=>{
  kiel.visible=q.speed>.39
  if(kiel.visible)kiel.scale.set(1,Math.min(1.7,q.speed*.14),Math.min(2.1,q.speed*.147))
 })
 if(v.id==='swiss06/boot3'){
  const steg=teil(k,root,-w/2+.048,.45,-.56)
  b(-.538,0,0,1.097,.096,3.31,S,6)
  for(const seite of [-1,1])b(-.544,.055,seite*1.575,1.08,.035,.097,gelb)
  k.end()
  bewegung.push(q=>{steg.rotation.z=-R+(R+.326)*(q.door||0)})
 }
 if(gross){
  const rampe=teil(k,root,0,.44,-d/2)
  b(0,0,-1,3.03,.121,2.063,S,6)
  for(const a of [-1,1])b(a*1.367,.084,-1,.11,.086,2.019,gelb,7)
  for(let i=1;i<8;i++)b(0,.076,-i*.25,2.6,.02,.04,E)
  k.end()
  bewegung.push(q=>{rampe.rotation.x=R-(R+.212)*(q.door||0)})
 }
}
function heli(k,v,root,m,bewegung){
 if(v.pave)return paveKabine(k,root,bewegung)
 const {box:b,cyl:c,wire,ell}=k,{w,h,d}=m,eigen=v.id==='heli'
 const leitung=v.id==='swiss09/leitung',reserve=v.id==='swiss09/R3',transport=v.id.endsWith('/transportheli'),wache=v.id.endsWith('/begleitheli')
 const ton=eigen?W:leitung?0xeae3d5:reserve?0x21586a:transport?0x3b5254:wache?0x403c34:0x50574e,band=leitung?gelb:reserve?W:rot
 b(0,.713,.064,w-.09,.437,d-.78,ton)
 b(0,2.637,.079,w-.254,.245,d-1.037,ton)
 ell(0,2.689,.179,w-.224,.472,d-.567,ton,7)
 ell(0,.704,.092,w-.088,.781,d-.531,ton,7)
 for(const a of [-1,1]){
  wire(a*1.181,2.489,1.657,a*.456,2.287,3.136,.153,ton)
  wire(a*1.196,.883,1.749,a*.437,1.614,3.058,.204,ton)
 }
 if(eigen){
  // Mattes Bodenblech und Innenhimmel in der offenen Schiebetür.
  // Das seitliche Okular reicht bis vor die äussere Bodenkante.
  b(0,.944,.064,w-.068,.044,d-.776,0x3f494c)
  b(0,2.506,.079,w-.14,.037,d-.86,K)
  for(const seite of [-1,1]){
   b(seite*1.247,.93,.308,.087,.124,2.878,K)
   b(seite*1.261,.996,.308,.056,.017,2.823,0xc89937)
   b(seite*1.196,2.463,.308,.068,.065,2.878,S)
  }
 }
 b(0,2.312,2.295,w-.27,.962,.917,ton,7)
 b(0,1.352,2.264,w-.17,1.17,.927,ton,7)
 ell(0,1.235,-2.35,w-.129,.871,1.487,eigen?S:ton)
 // Die Scheiben treffen sich an einem schrägen Mittelholm.
 wire(0,1.427,-2.853,0,2.569,-2.313,.081,K)
 for(const a of [-1,1]){
  b(a*.553,1.99,-2.491,1.072,1.172,.064,0x42687c,9,-.405,-a*.095)
  wire(0,2.564,-2.313,a*1.084,2.569,-2.184,.092,ton)
  wire(0,1.427,-2.853,a*1.148,1.442,-2.726,.099,K)
  ell(a*.731,1.209,-2.376,.957,.729,1.207,ton,7)
  b(a*1.178,2.481,-1.816,.088,.105,1.201,ton,7)
  b(a*1.181,1.506,-1.816,.088,.081,1.201,K)
  wire(a*1.173,1.527,-2.124,a*1.173,2.477,-1.934,.066,K)
  b(a*1.216,1.371,-1.524,.09,.044,.208,E)
  b(a*1.016,.713,-.319,.533,.493,2.995,ton,7)
  c(a*.64,2.838,-.319,.493,.071,.493,B,6,R)
  c(a*.64,2.838,-.366,.293,.086,.293,E,6,R)
  b(a*.782,3.022,.462,.295,.153,1.446,band,7)
  b(a*1.334,.125,1.672,.157,.159,.533,band,7)
  k.sign(eigen?'HB • 02':leitung?'L • 01':reserve?'R • 03':transport?'T • 16':wache?'E • 19':'W • 04',a*.271,2.119,4.825,1.56,.309,a*R,eigen?B:W,null,.1*a)
 }
 b(0,.901,-3.058,.68,.19,.17,K,7)
 for(const a of [-1,1])ell(a*.174,.905,-3.135,.149,.116,.084,0xffedbf,12)
 ell(0,1.078,2.415,2.473,1.253,1.04,ton,7)
 for(const a of [-1,1]){
  wire(a*(w*.5-.12),.914,-2.876,a*(w*.5-.297),2.614,-2.218,.134,K)
  b(a*1.13,1.826,-1.79,.082,1.383,1.012,0x7f9b9e,eigen?8:9)
  b(a*1.138,1.053,-1.79,.161,.65,1.219,eigen?S:ton)
  b(a*1.199,1.755,-1.19,.105,1.84,.091,K)
  b(a*1.199,1.755,1.746,.105,1.84,.091,K)
  b(a*1.224,1.609,2.118,.084,.27,.846,eigen?rot:gelb)
  for(const z of [-1.544,1.256])wire(a*.838,.769,z,a*1.31,.122,z,.096,K)
  wire(a*1.31,.122,2.34,a*1.31,.122,-2.19,.137,K)
  wire(a*1.31,.122,-2.19,a*1.31,.39,-2.62,.111,E)
  c(a*.639,2.843,.624,.58,1.83,.58,S,7,R)
  c(a*.639,2.843,1.595,.418,.274,.418,B,6,R)
  b(a*.864,2.758,-1.34,.21,.134,.229,a<0?rot:petrol,12)
 }
 b(0,2.082,4.501,.517,.601,5.303,ton,7,-.109)
 b(0,2.918,6.722,.228,2.142,.898,ton,7,.253)
 b(0,3.36,6.834,.244,.281,.914,band,7,.253)
 if(leitung||reserve||wache){
  for(let j=0;j<(leitung?1:2);j++)b(0,2.23+j*.046,5.76+j*.45,.56,.65,.28,band,7,-.109)
  b(0,2.772,-.36,w-.054,.162,2.387,band)
  b(-1.376,1.334,.281,.705,.253,.486,K,6)
  c(-1.793,1.352,.285,.117,1.333,.117,S,7,0,0,R)
 }
 b(0,2.243,5.748,2.991,.089,.626,S)
 c(0,3.081,.081,.237,.935,.237,B)
 if(!eigen)sitzreihe(k,v,v.sitze.length)
 else{
  for(const a of [-1,1]){
   b(-.48,1.119,a*.62,.846,.141,.723,K,6)
   b(-.962,1.489,a*.62,.129,.83,.716,K)
   b(-.876,1.531,a*.62,.04,.973,.09,gelb)
  }
  b(-.743,1.162,1.301,.651,.39,.41,0x536357,6)
  b(-.743,1.376,1.301,.691,.065,.44,gelb)
 }
 k.end()
 if(leitung){
  const licht=teil(k,root)
  for(const seite of [-1,1]){
   b(seite*.312,2.26,5.78,.071,.63,.36,0xffc228,12,-.109)
   b(seite*1.252,2.49,.184,.19,.162,2.11,0xffcb59,12)
  }
  c(0,4.006,6.93,.24,.16,.24,0xffac23,12)
  k.end()
  licht.visible=false
  bewegung.push((q,s)=>{
   const ab=s.sw?.oberalp?.ladung
   licht.visible=q.hp>0&&(q.zustand!=='bereit'||ab!=null&&s.t-ab>2)&&Math.cos(s.t*5.2)>.12
  })
 }
 if(eigen)bewegung.push(bordstand(k,root))
 if(reserve)bewegung.push(suchscheinwerfer(k,root))
 const nah=teil(k,root)
 for(const a of [-1,1]){
  for(let j=0;j<8;j++){
   b(a*.637,2.841,-.365,.431,.023,.024,S,7,0,0,j*P/8)
   b(a*.907,2.834,.092+j*.115,.053,.168,.044,B,6,.31)
  }
  wire(a*.657,.638,-.988,a*1.291,.152,-.44,.066,E)
  b(a*.49,1.209,-1.69,.639,.144,.527,K,6)
  b(a*.49,1.583,-1.388,.574,.71,.136,S,6,-.15)
  b(a*.49,1.972,-1.334,.354,.224,.133,K,6,-.15)
  for(const t of [-1,1])wire(a*.49+t*.153,1.814,-1.321,a*.49+t*.168,1.336,-1.317,.049,0xab7542)
  b(a*.516,1.501,-2.212,.839,.246,.287,K,7,-.296)
  for(let j=0;j<4;j++)b(a*.516-.267+j*.174,1.549,-2.056,.135,.079,.018,j===3?gelb:petrol,12,-.296)
  c(a*.635,2.841,1.725,.412,.087,.412,K,7,R)
  c(a*.635,2.841,1.777,.34,.031,.34,B,7,R)
 }
 c(0,3.254,.08,.574,.175,.574,E,7)
 for(let i=0;i<4;i++)wire(Math.sin(i*R)*.35,3.167,.08+Math.cos(i*R)*.35,Math.sin(i*R)*.263,3.504,.08+Math.cos(i*R)*.263,.055,B)
 k.end()
 const haupt=teil(k,root,0,3.521,.08)
 haupt.name='Hauptrotor · '+v.id
 c(0,0,0,.695,.157,.695,K)
 c(0,.113,0,.417,.084,.417,E)
 c(0,.184,0,.161,.063,.161,rot,12)
 for(let i=0;i<4;i++){
  const t=i*R
  b(Math.sin(t)*2.915,0,Math.cos(t)*2.915,.306,.065,5.672,B,7,0,t)
  b(Math.sin(t)*.538,.039,Math.cos(t)*.538,.183,.104,.699,S,7,0,t)
  b(Math.sin(t)*5.343,.01,Math.cos(t)*5.343,.318,.082,.158,W,7,0,t)
  b(Math.sin(t)*5.69,.01,Math.cos(t)*5.69,.318,.082,.334,gelb,7,0,t)
 }
 k.end()
 const heck=teil(k,root,.241,3.144,6.839)
 heck.name='Heckrotor · '+v.id
 c(0,0,0,.273,.293,.273,E,7,0,0,R)
 for(const t of [0,R]){
  b(0,0,0,.079,1.8,.19,K,7,t)
  for(const a of [-1,1])b(0,.808*Math.cos(t)*a,.808*Math.sin(t)*a,.089,.187,.21,rot,7,t)
 }
 k.end()
 const schiebetuer=teil(k,root)
 for(const a of [-1,1]){
  if(eigen&&a<0)continue
  b(a*1.266,1.976,.362,.081,1.041,.066,ton)
  b(a*1.27,2.423,.277,.103,.075,2.834,ton)
  b(a*1.27,1.457,.277,.103,.06,2.834,K)
  b(a*1.302,1.316,-.792,.052,.089,.226,E)
  b(a*1.23,1.142,.277,.123,.624,2.833,ton,7)
  b(a*1.23,1.955,.277,.038,1.025,2.833,blau,9)
  b(a*1.231,1.922,-1.035,.118,1.172,.083,ton)
  streifen(k,a*1.297,1.318,.277,2.812,a,band)
 }
 k.end()
 bewegung.push((q,s)=>{
  const a=q.lafette||q
  haupt.rotation.y=a.haupt||0;heck.rotation.x=a.heck||0
  nah.visible=eigen||Math.hypot(s.p.x-q.x,s.p.y-q.y,s.p.z-q.z)<94
  const offen=eigen&&s.sw?.seat===q.id&&['fahrt','halt'].includes(q.state)
  const ab=s.sw?.oberalp?.ladung
  const laden=leitung&&q.zustand==='bereit'&&q.hp&&ab!=null?Math.max(0,Math.min(1,s.t-ab,9-(s.t-ab))):0
  schiebetuer.position.z=(offen?1:Math.max(laden,q.door||0))*2.51
 })
}
function schachtbild(k,v,altbau){
 const {box:b,wire,cyl:c}=k
 const wurzel=k.begin(v.x,0,v.z)
 const unten=Math.min(...v.halte),oben=Math.max(...v.halte),hoehe=oben-unten+3.95
 const schieber=[]
 // Wer in der Kabine steht, sieht die Schienen und an den seitlichen
 // Rahmenstäben die eigene Geschwindigkeit. Keine feste Decke im Fahrweg.
 for(const a of [-1,1]){
  for(const seite of [-1,1]){
   b(v.x+seite*1.889,unten+hoehe*.5,v.z+a*1.994,.16,hoehe,.197,K,6)
   c(v.x+seite*1.881,unten+hoehe*.5,v.z+a*1.769,.087,hoehe,.087,E)
  }
  for(let y=unten+.37;y<oben+3;y+=1.87){
   b(v.x,y,v.z+a*1.979,3.816,.147,.138,S,6)
   wire(v.x-1.806,y,v.z+a*1.98,v.x+1.806,y+1.81,v.z+a*1.98,.093,E)
  }
  // Zwischen den Halten bleibt der horizontale Schachtzugang geschlossen.
  // Das Studiorückhaus hat verzinkte Paneele, der Uferlift alte Holzschalung.
  const höhe=oben-unten-3.33
  b(v.x+a*2.081,oben-höhe*.5-.27,v.z,.086,höhe,3.812,altbau?0x815938:0x454a50,altbau?7:6)
  b(v.x,oben-höhe*.5-.27,v.z+a*2.112,3.987,höhe,.116,altbau?0x745638:0x4e585b,altbau?7:6)
  for(let y=unten+3.24;y<oben-.12;y+=altbau?.368:1.65){
   b(v.x+a*2.027,y,v.z,.053,.059,3.611,altbau?0x4e3421:E)
   b(v.x,y,v.z+a*2.046,3.615,.073,.051,altbau?0x4e3421:E)
  }
  for(const z of [-.867,.867])b(v.x+a*1.979,unten+hoehe*.5,v.z+z,.071,hoehe,.365,K,6)
  for(let y=unten+.925;y<oben+1;y+=1.51){
   b(v.x+a*1.927,y,v.z-.867,.166,.124,.758,gelb,12)
   b(v.x+a*1.927,y,v.z+.867,.166,.124,.758,gelb,12)
  }
  for(const y of v.halte){
   b(v.x+a*1.82,y+2.779,v.z,.296,.526,3.86,S,7)
   b(v.x+a*1.98,y+2.759,v.z,.048,.086,2.6,gelb,12)
   b(v.x+a*1.86,y+.014,v.z,.2,.053,3.73,E)
   for(let i=0;i<8;i++)b(v.x+a*2.036,y+.018,v.z+i*.419-1.46,.19,.04,.21,gelb)
   b(v.x+a*2.015,y+1.199,v.z+1.714,.181,.518,.277,K)
   b(v.x+a*2.12,y+1.199,v.z+1.714,.029,.098,.105,petrol,12)
   for(const sign of [-1,1])b(v.x,y+1.281,v.z+sign*1.901,3.699,2.56,.052,S,7)
  }
 }
 b(v.x,oben+3.843,v.z,3.88,.214,4.137,S)
 k.end()
 for(const a of [-1,1])for(const y of v.halte){
  const schieberblatt=teil(k,wurzel,a*1.802,y,0)
  for(let i=0;i<8;i++)b(0,.165+i*.303,0,.078,.286,3.67,i%2?0x717778:0x919594,6)
  b(0,.083,0,.096,.142,3.686,gelb)
  for(let j=0;j<12;j++)b(0,.081,(j-5.5)*.298,.111,.134,.161,K,6,.31)
  k.end()
  schieber.push(q=>{schieberblatt.position.y=y+schachtOffen(q,y)*2.54})
 }
 return {root:wurzel,update:q=>{wurzel.visible=true;for(const f of schieber)f(q)}}
}
function kabine(k,v,root,m,bewegung,altbau){
 const {box:b,wire,cyl:c}=k,{w,h,d}=m,luft=v.kind==='gondel',ton=luft?rot:altbau?0x85512a:S
 b(0,.019,0,w,.103,d,K,6);b(0,h-.09,0,w,.18,d,ton,6)
 b(0,h-.23,0,w-.2,.071,d-.2,L,12)
 for(const a of [-1,1]){
  b(0,.36,a*(d/2-.041),w,.68,.09,ton,7)
  b(0,1.639,a*(d/2-.037),w-.145,1.89,.045,luft?0x96b4c7:blau,luft?15:9)
  b(0,.743,a*(d/2-.036),w-.04,.066,.115,L)
  if(luft){
   // Helle Innenleiste als schmaler Reflex im oberen Glasrand.
   b(.06,2.254,a*(d/2-.063),w-.49,.035,.008,0xcbdee4,8,0,0,-.024)
   b(-1.153,1.84,a*(d/2-.063),.074,.83,.009,0xdbe6e5,8,0,0,-.39)
  }
  for(const r of [-1,1])b(a*(w/2-.073),h/2,r*(d/2-.095),.15,h,.126,S,7)
  wire(-1.44,1.141,a*1.617,1.44,1.141,a*1.617,.052,altbau?0xc9a358:E)
  if(altbau){
   b(0,.417,a*1.724,3.18,.384,.046,0x512f1c,7)
   for(let j=0;j<5;j++)b((j-2)*.607,.412,a*1.695,.521,.306,.067,0xa77343,7)
   for(const x of [-.85,0,.85])b(x,1.647,a*1.727,.041,1.73,.06,0xc1a265)
   b(0,2.166,a*1.727,3.23,.044,.063,0xba974a)
  }
  b(a*1.511,1.268,-1.43,.221,.513,.257,B)
  for(const y of [1.203,1.372])c(a*1.511,y,-1.286,.089,.049,.089,y<1.3?petrol:gelb,12,R)
 }
 if(luft){
  wire(0,h,0,0,h+2.98,0,.23,S)
  b(0,h+2.94,0,1.81,.241,.347,K)
  for(const a of [-1,1])c(a*.693,h+2.989,0,.309,.237,.309,E,0,R)
 }
 k.end()
 for(const a of [-1,1])for(const seite of [-1,1]){
  const blatt=teil(k,root,a*(w/2-.04),0,seite*.437)
  b(0,.364,0,.058,.68,.873,ton,6)
  b(0,2.4,0,.072,.291,.873,ton,7)
  b(0,1.395,-seite*.404,.084,2.11,.067,K)
  b(0,1.453,seite*.408,.081,1.68,.062,ton)
  b(0,.775,0,.074,.089,.887,gelb)
  b(-a*.021,2.275,0,.09,.049,.778,L,12)
  if(!luft)for(let j=0;j<3;j++)b(0,1.131+j*.32,0,.042,.029,.854,S)
  k.end()
  bewegung.push(q=>{blatt.position.z=seite*(.437+.843*q.door)})
 }

}
function station(k){
 const {box:b}=k
 b(0,.427,0,1.47,.856,.747,S,7)
 b(0,.934,0,1.54,.185,.97,B)
 for(let i=0;i<9;i++)b(-.58+i*.139,1.04,.283,.089,.06,.084,i===8?rot:E)
 for(const a of [-1,1]){
  b(a*.392,1.37,-.12,.742,.552,.127,K,7,-.19)
  b(a*.392,1.38,-.049,.665,.442,.047,0x315852,12,-.19)
  for(let j=0;j<4;j++)b(a*.392,1.293+j*.058,-.026-(j-1)*.011,.457-j*.062,.019,.03,petrol,12,-.19)
 }
 b(0,.46,.931,.629,.125,.637,K,6)
 b(0,.89,1.192,.685,.877,.105,K,7,-.08)
 k.end()
}
// Die beiden Seile verlaufen an den Laufrollen der neun Meter langen
// Stationsportale vorbei. Die freie Spannweite bleibt ausserhalb des Lichtraums.
function tragseil(k,route){
 const {box:b,wire,cyl:c}=k,a=route[0],z=route.at(-1)
 for(const d of [-.693,.693])wire(a.x,a.y+5.86,a.z+d,z.x,z.y+5.86,z.z+d,.064,K)
 for(const p of [a,z]){
  for(const r of [-1,1]){
   const x=p.x+r*3.16,y=p.y,z=p.z
   for(const seite of [-1,1]){
    b(x,y+3.328,z+seite*3.46,.31,6.656,.293,S,6)
    b(x,y+.42,z+seite*3.46,.43,.84,.433,gelb)
    wire(x,y+4.142,z+seite*3.47,x,y+6.68,z+seite*1.319,.19,E)
    b(x,y+6.695,z+seite*3.48,.211,.171,.23,rot,12)
   }
   b(x,y+6.694,z,.48,.413,7.5,K,6)
  }
  b(p.x,p.y+6.744,p.z,9.93,.438,1.619,S,7)
  for(const d of [-.693,.693])for(const r of [-1,1]){
   const x=p.x+r*.557,y=p.y+6.121+r*.188
   c(x,y,p.z+d,.6,.231,.6,K,6,R)
   c(x,y,p.z+d,.28,.34,.28,gelb,7,R)
  }
 }
}
export function modell(k,v,map){
 if(v.kind==='gondel')tragseil(k,map.routes.gondel)
 const root=k.begin(),m=fahrzeugMasse(v.kind),bewegung=[]
 root.name='Fahrzeug · '+v.id
 root.visible=false
 if(v.kind==='tank'||v.kind==='apc')panzer(k,v,root,m,bewegung)
 else if(v.kind==='boat'||v.kind==='ferry')wasser(k,v,root,m,bewegung)
 else if(v.kind==='heli')heli(k,v,root,m,bewegung)
 else if(v.kind==='gondel'||v.kind==='kabine')kabine(k,v,root,m,bewegung,map.n===12)
 else if(v.kind==='ac')station(k)
 else automodell(k,v,root,m,bewegung,map?.n===3&&v.kind==='car')
 if(v.hub!=null){
  const {x,y,z}=v.ursprung
  const hub=k.begin(x,y,z)
  k.box(x,y-.152,z,4.26,.307,7.66,K,6)
  for(const a of [-1,1]){
   k.box(x+a*1.967,y+.023,z,.226,.06,7.52,gelb,6)
   for(let j=0;j<10;j++)k.box(x+a*1.967,y+.063,z-3.31+j*.717,.234,.032,.336,K,7)
  }
  k.end()
  for(const a of [-1,1])for(const b of [-1,1]){
   k.box(x+a*2.19,(y+v.hub)/2,z+b*3.806,.15,v.hub-y+.88,.19,S,6)
   k.box(x+a*2.19,v.hub+.511,z+b*3.806,.191,.131,.196,gelb,12)
  }
  bewegung.push(q=>{hub.position.y=q.fahrt?v.hub:q.y})
 }
 const schacht=v.kind==='kabine'?schachtbild(k,v,map.n===12):null
 const slip=bootshaus(v),schiebetor=slip?liegehalle(k,slip):null
 const werkWrack=map?.n===11&&(v.kind==='tank'||v.kind==='apc')&&v.id!=='tank'
 if(map?.n===6||map?.n===10||werkWrack){
  // Kleine, zeitlich begrenzte Brandstelle. Der Rauch bleibt in
  // Windrichtung, auch wenn das Wrack anders zur Strasse steht.
  const schwel=teil(k,root)
  k.ell(0,0,0,1.15,1.35,1.35,0xff681e,12)
  k.ell(.14,.19,0,.49,1.52,.63,0xffcd51,12)
  k.end()
  const wolken=[]
  for(let i=0;i<3;i++){
   wolken.push(teil(k,root))
   k.ell(0,0,0,2.35,2.45,2.19,i?0x3a4347:0x544e49,8)
   k.end()
  }
  bewegung.push((q,s,options)=>{
   const brand=s.sw?.werk&&(q.antriebsausfall||q.motorBis>s.t)
   const age=s.t-q.hit,aus=!!q.hp&&!q.antriebAus&&!brand&&!q.antriebsausfall||q.gesunken!=null||!werkWrack&&s.sw?.dienstVersion!==3||!(age>=0&&age<51)||q.geleit
   const hinten=brand?m.d*.33:-m.d*.22
   schwel.visible=!aus&&(!q.hp||brand)&&age<(q.hp?9:27)
   if(schwel.visible){
    schwel.position.set(0,m.h*(brand?.68:.89),hinten)
    schwel.scale.setScalar((1-age/27)*(1+.19*Math.sin(age*13)))
   }
   for(const [j,w] of wolken.entries()){
    w.visible=!aus&&(!options.low||j===0)
    if(!w.visible)continue
    const t=(age*.29+j/3)%1,x=t*t*4
    w.position.set(x*Math.cos(q.yaw),m.h+5.4*t,hinten-x*Math.sin(q.yaw))
    w.scale.setScalar((1-age/51)*Math.sin(t*P)*(q.hp?.6:1.33))
   }
  })
 }
 const schaden=teil(k,root)
 k.box(0,m.h*.47,-m.d*.13,m.w+.09,.18,.69,B,6)
 k.box(0,m.h*.406,-m.d*.436,m.w*.877,.32,m.d*.162,0x282525,6,.103)
 for(const a of [-1,1])k.box(a*m.w*.428,m.h*.382,-m.d*.307,m.w*.211,.693,m.d*.237,0x403b38,6,0,0,a*.147)
 for(const a of [-1,1])k.box(a*m.w*.38,m.h*.39,-m.d*.48,.184,.065,.173,gelb,12)
 k.end()
 return {root,update(q,s,options={},kamera){
  schacht?.update(q);schiebetor?.(q)
  const drin=s.sw?.seat===q.id&&['fahrt','halt'].includes(q.state)
  const aussen=kamera&&Math.hypot(kamera.position.x-q.x,kamera.position.z-q.z)>4.1
  root.visible=vorOrt(q)&&!(drin&&q.kind==='tank'&&!aussen)
  if(drin&&dachWaffe(q)&&!aussen&&q.antrieb?.glas>.19&&q.antrieb.glas<.87)root.visible=false
  if(!root.visible)return
  root.position.set(q.x,q.y,q.z)
  if(q.kind==='heli')root.rotation.set(q.lafette?.nicken||0,-q.yaw,q.bank||0,'YXZ')
  else if(q.id==='swiss13/R1'){
   // Beide Radachsen liegen auf der .15 m hohen Asphaltauflage.
   const vorn=zufahrtWest(achse(q,0,-m.d*.32)),hinten=zufahrtWest(achse(q,0,m.d*.33))
   root.position.y=(vorn*.33+hinten*.32)/.65+.15
   root.rotation.set(Math.atan2(vorn-hinten,m.d*.65),-q.yaw,0,'YXZ')
  }else if(q.anlass==='passstrasse'){
   const map=karte(s.op),hoehe=p=>untergrund(map,p.x,p.z,q.y+.76)
   const vorn=hoehe(achse(q,0,-m.d*.32)),hinten=hoehe(achse(q,0,m.d*.33))
   if(Math.abs(vorn-hinten)<1.6){
    root.position.y=(vorn*.33+hinten*.32)/.65
    root.rotation.set(Math.atan2(vorn-hinten,m.d*.65),-q.yaw,0,'YXZ')
   }
  }else if(q.kind==='car'&&q.antrieb){
   const faktor=drin&&options.motion?0:1
   root.position.y+=q.antrieb.hub*faktor
   root.rotation.set(q.antrieb.nicken*.58*faktor,-q.yaw,q.antrieb.rollen*.51*faktor,'YXZ')
  }else root.rotation.set(0,-q.yaw,(q.bank||0)*(drin?.24:.67),'YXZ')
  for(const f of bewegung)f(q,s,options)
  schaden.visible=q.hp<q.maxHP*.48&&q.gesunken==null
 }}
}
