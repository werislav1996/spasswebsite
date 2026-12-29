import {oberalpBild} from './swiss-oberalp.js'
import {schattenriedBild,wartung} from './swiss-schattenried-bild.js'
import {betriebsbild} from './swiss-schattenried-betrieb.js'
import {haslital} from './swiss-schattenried-tal.js'
import {uferbild} from './swiss-thun-ufer.js'
import {werkStrassen} from './swiss-thun-werk.js'
import {glasdach} from './swiss-thun-glas.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {felsen,baum,huette} from './swiss-kulisse-orte.js'
import {hofbild} from './swiss-bern-hof.js'
import {bodencrew} from './swiss-flugplatz.js'
import {altstadt} from './swiss-bern-altstadt.js'
import {medienhaus} from './swiss-bern-medienhaus.js'
import {bernFundbild} from './swiss-bern-funde.js'
const P=Math.PI,R=P/2,schnee=0xdee8ef,honig=0xffbd44,blau=0x244b69,holz=0x785138

function dach(k,x,y,z,w,d){
 const a=.32
 for(const i of [-1,1]){
  k.box(x+i*w*.25,y+w*.083,z,w*.537,.46,d+.6,holz,19,0,0,-i*a)
  k.box(x+i*w*.25,y+w*.083+.277,z,w*.536,.135,d+.63,schnee,21,0,0,-i*a)
 }
 for(let i=0;i<7;i++)k.box(x,y+w*.022*(i+.5),z,w*(1-(i+.5)/7),w*.024,d-.13,holz,19)
}
function markierung(k,x,y,z,d){
 for(const i of [-1,1])for(let j=0;j<16;j++)k.box(x-88+j*11.6,y+.044,z+i*d*.46,.24,.087,.32,j%4?0x91cfea:honig,12)
 k.box(x,y-.155,z,196,.27,d,0x605f5e,4)
 for(let j=0;j<10;j++)k.box(x-79+j*17.1,y+.02,z,8,.015,.236,paper)
}
function oberland(k,m,c,bewegt,stadt){
 oberalpBild(k,m,c,bewegt,stadt)
}

function bodendienst(k,bewegt){
 const {box:B,ell:E}=k
 wartung(k,bewegt)
 for(let i=0;i<3;i++){
  const koerper=k.begin(),haube=[white,honig,0xf37631][i]
  koerper.name='Bodencrew B'+(i+1)
  B(0,1.13,0,.48,.62,.31,honig,24)
  B(0,.87,0,.49,.11,.327,charcoal,24)
  B(0,1.19,0,.496,.083,.323,white,12)
  B(0,1.05,0,.496,.056,.323,white,12)
  E(0,1.574,-.03,.29,.339,.295,0xe8b199,24)
  E(0,1.691,-.021,.352,.203,.363,haube,24)
  B(0,1.65,-.098,.369,.049,.342,haube,24)
  B(0,1.568,-.173,.294,.076,.035,blau,24)
  // Die drei Wartungsleute behalten ihre individuelle Ausrüstung
  // beim Aussteigen und auf dem Weg zur Werkbucht.
  for(const d of [-1,1]){
   B(d*.166,1.566,-.044,.074,.173,.137,charcoal,24)
   B(d*.193,1.566,-.044,.032,.113,.106,haube,24)
   B(d*.162,1.301,.162,.064,.277,.027,white,12)
  }
  k.sign('B'+(i+1),0,1.327,.166,.213,.138,0,blau,white)
  if(i===0){
   B(-.123,1.29,-.183,.127,.2,.072,charcoal,24)
   B(-.163,1.436,-.183,.016,.11,.017,black)
   B(-.117,1.34,-.227,.078,.021,.01,petrol,12)
  }else if(i===1){
   B(0,.892,.204,.413,.27,.109,blau,24)
   for(let j=0;j<3;j++)B((j-1)*.126,.964,.259,.055,.206,.034,steel,24)
   B(0,.894,.286,.407,.059,.027,charcoal,24)
  }else{
   B(0,1.052,.219,.392,.371,.147,petrol,24)
   B(0,1.047,.302,.232,.073,.022,white,12)
   B(0,1.047,.302,.073,.232,.022,white,12)
  }
  k.end()
  const beine=[],arme=[]
  for(const r of [-1,1]){
   const bein=k.begin()
   koerper.add(bein);bein.position.set(r*.126,.86,0)
   B(0,-.363,0,.199,.764,.214,blau,24)
   B(0,-.589,0,.208,.073,.223,white,12)
   B(0,-.778,-.051,.211,.16,.314,charcoal,24)
   k.end();beine.push(bein)
   const arm=k.begin()
   koerper.add(arm);arm.position.set(r*.307,1.367,0)
   B(0,-.14,0,.157,.377,.193,honig,24)
   B(0,-.44,-.106,.156,.332,.154,honig,24,.62)
   B(0,-.469,-.123,.17,.076,.166,white,12,.62)
   E(0,-.586,-.198,.154,.171,.154,charcoal,24)
   k.end();arme.push(arm)
  }
  bewegt.push(s=>{
   const f=s.sw.flugplatz
   koerper.visible=!!f&&!f.alt&&(f.trupp?f.trupp.schaden[i]<100:f.wagen.hp>0||f.fuss[i]>0)
   if(!koerper.visible)return
   const q=bodencrew(f,i),schritt=Math.sin(q.schritt)
   koerper.position.set(q.x,q.y-q.duck+Math.abs(schritt)*.032,q.z)
   koerper.rotation.set(q.schritt?-.093:0,-q.yaw,0,'YXZ')
   for(let j=0;j<2;j++){
    const a=(j?1:-1)*schritt
    beine[j].rotation.x=q.duck*2.12+a*.57
    arme[j].rotation.x=.22+q.duck-a*.41
   }
  })
 }
}
function flugplatz(k,m,c,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 bodendienst(k,bewegt)
 schattenriedBild(k,m,bewegt)
 betriebsbild(k,bewegt)
 for(const x of [-70.62,-63.38]){
  B(x,2.31,-16.28,.26,4.64,.22,petrol,12)
  for(let i=0;i<10;i++){
   B(x,.043,-11+i*6,.139,.049,4.43,honig,11)
   if(!(i%2))C(x,.136,-11+i*6,.291,.219,.291,white,12)
  }
 }
 B(-67,4.69,-16.28,7.54,.19,.22,white,12)
 S('H1    /    WEST',-67,5.52,-16.255,7.1,1.07,0,white,blau)
 for(let i=0;i<10;i++){
  B(-31,.059,68+i*4.37,.205,.035,2.1,honig,11)
  if(i<7)B(-35-i*4.47,.059,59,.205,.035,2.1,honig,11,0,R)
 }
 for(let j=0;j<4;j++)B(-47,.05,91+j*8,11,.034,.18,white,11)
 for(const x of [21,31])B(x,.052,149,.18,.036,33,honig,11)
 for(let j=0;j<5;j++)B(26,.052,164-j*6.7,.22,.034,3.56,white,11)
 for(const x of [-39,-23])B(x,.058,103,.16,.023,27,white,11)
 B(-31,.058,116,16,.023,.16,white,11)
 for(const z of [69.4,70.2])B(-31,.067,z,8.91,.026,.36,white,12)
 for(const x of [-35.86,-26.14])for(const z of [70.8,79.1,35.4,48.5])B(x,2.16,z,.39,.22,.23,honig,12)
 haslital(k,m,c)
 C(-239,4.3,-106,.113,9.3,.113,steel)
 const socke=k.begin(-239,8.96,-106)
 for(let i=0;i<6;i++)C(-238.83+i*.344,8.96-.038*i,-106,.681-i*.062,.368,.681-i*.062,i%2?paper:ox,0,0,0,R-.11)
 k.end();bewegt.push((s,o)=>socke.rotation.y=o?.motion ? .31 : .31+.21*Math.sin(s.t*1.63)+.062*Math.sin(s.t*4.21))
 for(const q of [m.nodes.Westhangar,m.nodes.Nordhalle]){
  if(q===m.nodes.Nordhalle)for(let i=0;i<6;i++){
   const x=q.x+q.w*((i+.5)/6-.5)
   B(x,q.h+.562,q.z,q.w/6*.955,1.016,q.d-.83,0x386175,6)
   B(x,q.h+1.076,q.z,q.w/6*.81,.083,q.d-.99,0x638390,8)
  }
  B(q.x,3.86,q.z+q.d/2+.29,q.w*.94,.438,.26,honig,11)
  for(let i=-2;i<=2;i++)B(q.x+i*q.w*.18,4.32,q.z+q.d/2+.36,1.69,.149,.23,0xffefbe,12)
  S(q.name==='Westhangar'?'H1   /   WARTUNG':'H2   /   ABFERTIGUNG',q.x,6.72,q.z+q.d/2+.228,14,1.61,0,paper,blau)
 }
 for(let i=0;i<4;i++){
  C(-167,3.2,86+i*11,8.67,7.83,8.67,0xb6b6a9,6)
  C(-167,5.69,86+i*11,8.81,.462,8.81,ox)
  for(let j=0;j<3;j++)W(-163,4+j*.3,86+i*11,-151,4+j*.3,86+i*11,.21,steel)
 }
 for(let j=0;j<5;j++)for(const z of [49,71]){
  C(-36+j*20,.216,z,.18,.44,.18,blau);C(-36+j*20,.455,z,.174,.092,.174,0x7fd5ff,12)
 }
 // Die gelbe Diagonale ist am Flugplatzfenster, im Wärmebild und beim
 // Verlassen der Halle dieselbe. Der Deckel und die Stützen sind solide.
 for(const name of ['Südhof','Begleitgarage']){
  const p=m.nodes[name]
  for(const a of [-1,1]){
   B(p.x+a*8,4.79,p.z,.26,.33,14.9,steel,6)
   for(const j of [-1,1]){
    B(p.x+a*8,1.02,p.z+j*6,.51,.73,.51,honig,11)
    W(p.x+a*8,3.19,p.z+j*6,p.x+a*6.1,4.75,p.z+j*6,.136,steel)
   }
   B(p.x,4.76,p.z+a*6,18.5,.28,.31,steel,6)
   B(p.x,4.57,p.z+a*5.91,6.14,.085,.157,0xf8d594,12)
   if(name==='Begleitgarage')B(p.x,5.246,p.z+a*4.3,15,.046,.58,white,11)
  }
  S(name==='Südhof'?'S 17':'S 18',p.x,4.42,p.z-7.92,4.24,.93,P,white,blau)
 }
 // Das Mastfundament sitzt am Dach. Die Lampe bleibt auch in IR ein Punkt.
 B(-7.9,18.14,-4.1,.34,11.4,.34,slate)
 for(let j=0;j<3;j++)B(-7.9,19+j*1.6,-4.1,5-j,.18,.23,steel)
 C(-7.9,24,-4.1,1.24,1.11,1.24,0xff3026,12)
 k.quad(-7.9,24,-4.1,5.4,5.4,1,0xff3b29,13,0,-2.06)
 S('SCHATTENRIED    /    NORD',-.5,6.19,1.19,11.07,1.26,0,paper,blau)
 for(let i=0;i<22;i++){
  const x=181+i*3.5
  if(x>198&&x<214||x>229&&x<246)continue
  C(x,1.146,142,.078,3.19,.078,steel)
  if(i&&x!==216&&x!==247.5)for(const h of [1.03,2.33])W(x-3.5,h,142,x,h,142,.025,steel)
 }
}

function werk(k,m,c,bewegt,stadt){
 const {box:B,wire:W,sign:S}=k
 // Die beiden Lampenkästen hängen über der eigentlichen Parkposition.
 for(const i of [-1,1]){
  const x=36+i*1.97
  for(const z of [22.32,25.68])W(x,13.85,z,x,15.45,z,.055,charcoal)
  B(x,13.97,24,.944,.267,4.55,charcoal,6)
  B(x,13.831,24,.827,.055,4.36,0xffebbc,12)
  for(let j=0;j<81;j++){
   const x=33.1+j*.521
   B(x,6.047,24+i*1.425,.288,.019,.676,j%4?0x494d47:0x55554d,4)
   B(x,6.061,24+i*1.425,.137,.014,.478,0x62645a,4)
  }
  B(36,6.051,24+i*2.64,9.37,.022,.12,honig)
 }
 S('PZ · 17    /    PRÜFSPUR',49,12.29,24,10.681,1.27,-R,paper,0x34433b)
 B(49.08,12.29,24,.138,1.398,10.88,0x34433b,6)
 for(const i of [-1,1])W(49,12.94,24+i*4.57,49,15.41,24+i*4.57,.034,steel)
 for(const s of [-1,1]){
  B(54.1,6.039,24+6*s,38,.023,.161,honig)
  for(let i=0;i<7;i++)B(55+i*2.45,6.048,39+s*2.55,1.51,.032,.12,honig)
  for(let i=0;i<18;i++)B(18+i*1.619,6.056,36.61+s*.596,.804,.031,.136,honig)
 }
 uferbild(k,m,c,bewegt)
 werkStrassen(k,m,c,bewegt,stadt)
 glasdach(k,m,bewegt)
}
// Die Maschine bleibt hinter der Werkverglasung. Nach dem letzten Sendebild
// wandert der Bogen zwischen den Walzen bis zum Auslagetisch.
function bern(k,m,c,bewegt,stadt){
 hofbild(k,m,stadt)
 altstadt(k,m,c,bewegt,stadt)
 medienhaus(k,m,c,bewegt,stadt)
 bernFundbild(k,m)
}
export function ende(k,m,c,bewegt,stadt){
 if(m.n===9)oberland(k,m,c,bewegt,stadt)
 if(m.n===10)flugplatz(k,m,c,bewegt,stadt)
 if(m.n===11)werk(k,m,c,bewegt,stadt)
 if(m.n===12)bern(k,m,c,bewegt,stadt)
}
