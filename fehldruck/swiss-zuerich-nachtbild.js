// Zürich nach Ladenschluss. Das Werk hinter dem Tor hat zwei Schichten
// Licht. Warme Rohrleuchten markieren die Arbeitsplätze, kaltes Licht
// liegt auf der Zufahrt und unter der breiten Ausgabetraufe.
import {modell} from './swiss-cockpit-modelle.js'
import {werkhof} from './swiss-zuerich-werkhof.js'
import {ausgabe} from './swiss-zuerich-ausgabe.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox} from './world-ink.js'
const P=Math.PI,R=P/2,werk=0x20655f,warm=0xffdb85,gelb=0xe8b759,kalt=0xc7e6df

function bund(k,x,y,z,w,d){
 ausgabe(k,x,y,z,w,d,0,.268)
}
function lader(k,b){
 const {x,z,id}=b
 const v={kind:'van',id,x,y:4,z,yaw:P,hp:1,maxHP:1}
 modell(k,v).update(v,{sw:{}})
 k.shade(x,4,z,2.8,6.46)
 const beladen=id==='Rampe B'
 for(const i of [-1,1]){
  const a=i*R
  k.sign('MORGENROT',x+i*1.116,5.63,z-.71,2.79,.529,a,paper,beladen?ox:werk)
  k.box(x+i*1.09,5.237,z-.71,.065,.114,3.182,gelb)
 }
 if(beladen){
  // Das geöffnete Heck schliesst direkt an den Ladeboden an.
  k.box(x,5.52,z-2.924,1.776,1.647,.048,charcoal)
  k.box(x,6.254,z-2.959,1.509,.044,.067,warm,12)
  for(const i of [-1,1])for(let j=0;j<(i===1?4:2);j++)
   bund(k,x+i*.416,4.81+j*.278,z-3.134,.788,.475)
  for(const i of [-1,1])k.box(x+i*.971,5.59,z-3.321,.071,1.494,.826,steel,6)
 }else k.sign('VERSAND',x,5.772,z-2.94,1.656,.362,P,paper,werk)
}
function rollwagen(k,b){
 const {box:B,cyl:C}=k,{x,z,w,d,h}=b,voll=b.id!=='Leergutwagen',reihen=h<1.4?3:4
 const farbe=voll?werk:steel
 B(x,4.203,z,w,.089,d,farbe,6)
 for(const i of [-1,1]){
  const X=x+i*(w/2-.034)
  for(const j of [-1,1]){
   B(X,4.1+h*.5,z+j*.38,.047,h-.2,.046,farbe)
   C(X,4.088,z+j*.324,.18,.066,.18,charcoal,0,0,0,R)
  }
  for(let j=0;j<reihen;j++)B(X,4.496+j*(h-.535)/(reihen-1),z,.045,.042,d,light)
 }
 for(let j=0;j<reihen;j++)B(x,4.496+j*(h-.535)/(reihen-1),z+.387,w,.042,.047,steel)
 if(voll)for(let j=0;j<reihen;j++)bund(k,x,4.247+j*.278,z,1.116,.689)
 k.shade(x,4,z,1.61,1.16)
}
function walzen(k,b){
 const {box:B,cyl:C}=k,{x,z,id,w,d}=b
 B(x,4.228,z,w,.455,d,werk,6)
 if(id==='Walzenlager'){
  for(const i of [-1,1])for(const j of [-1,1])
   C(x,4.783,z+i*.629,j<0?.9:.205,j<0?3.4:4,j<0?.9:.205,j<0?paper:steel,0,0,0,R)
  for(const i of [-1,1])B(x+i*1.81,5,z,.14,1.34,2.63,werk,6)
 }else{
  for(const i of [-1,1])B(x+i*.907,5.17,z,.219,1.527,2.635,werk,6)
  C(x,5.516,z,.85,2.16,.85,light,7,0,0,R)
  C(x,5.353,z+.707,.461,1.716,.461,black,0,0,0,R)
  // Abgenommene Schutzhaube und ausgebauter Antriebsriemen.
  B(x,4.751,z+1.133,1.47,.67,.082,gelb,6,.37)
  k.halo(x+.511,5.411,z+1.048,.64,.64,.093,charcoal)
  // Scheibe am vorderen Schutzrahmen, vollständig über dem vorhandenen
  // Maschinensockel. Die abgehobene Walze hängt am kurzen Kettenzug.
  for(const s of [-1,1])B(x+s*.988,5.247,z+1.375,.093,1.672,.088,werk)
  B(x,5.364,z+1.375,1.901,1.379,.024,0x94b7bb,8)
  B(x,6.046,z+1.375,2.052,.079,.08,werk)
  B(x,8.32,z,4.21,.237,.294,slate,6)
  B(x,7.955,z,.716,.527,.465,gelb,6)
  for(const i of [-1,1])k.wire(x+i*.24,7.764,z,x+i*.749,5.832,z,.041,charcoal,'box')
  k.cyl(x,6.102,z,.116,1.69,.116,steel,0,0,0,R)
  for(const s of [-1,1])k.halo(x+s*.745,5.636,z,.956,.956,.061,black,0,0,R)
 }
}
function wechsel(k,bewegt){
 const {box:B,cyl:C}=k
 for(const [i,x] of [80.54,85.42,96.91].entries()){
  const z=227.74
  B(x,5.08,z,4.169,.49,2.855,werk,6)
  for(const a of [-1,1]){
   B(x+a*1.83,6.47,z,.36,2.991,2.578,werk,6)
   B(x+a*1.83,6.79,z+1.314,.243,.676,.131,a>0?gelb:0x79edb9,12)
   C(x,6.33+a*.704,z,.132,4.262,.132,steel,0,0,0,R)
  }
  const g=k.begin(x,6.33,z)
  for(const a of [-1,1]){
   C(x,6.33+a*.712,z,a>0?1.269:1.17,3.15,a>0?1.269:1.17,paper,14,0,0,R)
   B(x,6.33+a*.712,z+.573,3.018,.091,.14,0xb5a589)
  }
  k.end()
  bewegt.push((s,o)=>{
   if(Math.abs(s.p.x-x)>57||Math.abs(s.p.z-z)>49)return
   const u=Math.min(1,Math.max(0,((s.t+i*4)%12-8)*.41))
   g.rotation.x=o.motion?0:P*u*u*(3-2*u)
  })
  B(x,8.182,228.27,3.61,.1,.39,warm,12)
  B(x,5.163,229.113,3.613,.091,.18,gelb)
 }
}
function foerderer(k,b,bewegt){
 const {box:B,cyl:C}=k,{x,z,w,d}=b,quer=w>d,l=Math.max(w,d)
 const punkt=(v,h,u=0)=>[x+(quer?v:u),h,z+(quer?u:v)]
 const profil=(v,h,u,l,H,t,c)=>B(...punkt(v,h,u),quer?l:t,H,quer?t:l,c)
 for(const i of [-1,1]){
  profil(0,4.738,i*.478,l,.223,.081,werk)
  for(let n=-3;n<=3;n++)profil(n*(l-1)/6,4.344,i*.443,.093,.688,.098,slate)
 }
 const n=Math.round(l/.406)
 for(let j=0;j<n;j++)C(...punkt(l*((j+.5)/n-.5),4.829),.107,.906,.107,light,0,quer?R:0,0,quer?0:R)
 for(let i=0;i<3;i++){
  const g=k.begin(x,4.882,z)
  bund(k,x,4.882,z,.698,.726)
  k.end()
  bewegt.push((s,o)=>{
   if(Math.abs(s.p.x-x)>55||Math.abs(s.p.z-z)>55)return
   const u=(i/3+.134+(o.motion?0:s.t/16))%1
   g.position[quer?'x':'z']=(quer?x:z)+(.5-u)*(l-.766)
  })
 }
}
function werkbank(k){
 const {box:B,cyl:C,wire:W,sign:S}=k
 B(55.44,5.938,233.441,4.169,1.691,.115,werk,6)
 for(let j=0;j<7;j++){
  const x=53.76+j*.467,h=.56-.038*j
  B(x,6.172-h/2,233.564,.061,h,.095,light)
  k.halo(x,6.18,233.553,.181,.181,.067,steel)
 }
 B(56.779,5.236,233.959,.881,.543,.628,ox)
 B(56.779,5.538,233.959,.789,.101,.577,red)
 C(54.492,5.183,234,.391,1.462,.391,steel,0,0,0,R)
 C(54.492,5.183,234,.147,2.074,.147,charcoal,0,0,0,R)
 for(const x of [55.91,56.13]){
  k.halo(x,5.135,234,.36,.36,.18,steel,0,0,R)
  k.halo(x,5.135,234,.25,.25,.115,charcoal,0,0,R)
 }
 for(const x of [55.52,59.9,65,70.14,75.46]){
  W(x,6.981,233.46,x,8.27,235.212,.056,slate)
  B(x,8.136,235.212,3.135,.144,.414,slate)
  B(x,8.052,235.212,2.932,.048,.258,warm,12)
  k.flat(x,4.034,235.59,5.233,5.188,warm,13)
 }
 B(65.52,8.343,241.2,25.184,.589,.164,werk)
 S('INSTANDHALTUNG',59.24,8.357,241.302,7.649,.453,0,paper,werk)
 S('A',72,8.332,241.312,.73,.576,0,charcoal,gelb)
 for(const i of [-1,1])B(72+i*2.96,4.44,242.124,.183,.736,.084,black)
}
function tor(k){
 const {box:B,sign:S,flat:F}=k
 // Getrennte Pforte und offene Fahrzeugspur. Bewegungsrichtung aus dem
 // Hof bleibt auch bei der Rückkehr bis zur Tramlinie ablesbar.
 B(50.84,7.819,205.05,3.537,.573,.172,werk)
 S('PERSONAL',50.84,7.814,204.951,2.778,.408,P,paper,werk)
 for(const x of [49.634,52.04])F(x,4.034,214.06,.093,18.92,gelb)
 for(const z of [212.612,215.003,217.37,219.749,222.051])
  B(49.17,5.857,z,.134,1.686,.106,werk)
 S('PFÖRTNER',49.024,7.13,216.65,4.096,.539,-R,paper,werk)
 B(51.31,7.579,217.284,.416,.118,5.21,warm,12)
 B(49.76,5.212,216.19,.088,.465,.756,charcoal)
 B(49.819,5.224,216.19,.034,.381,.677,kalt,12)
 B(49.92,4.932,216.965,.331,.016,.534,paper)
 B(49.95,4.963,215.263,.405,.083,.877,black)
 B(48.143,6.353,220.989,2.234,.148,.867,steel)
 B(47.37,5.379,221.084,.347,.58,.184,black)
 B(47.37,5.512,221.191,.289,.169,.048,0x89d69e,12)
 for(let i=0;i<4;i++)B(47.221,4.287+i*.453,220.795,.223,.216,.039,gelb)
 // Am bestehenden Ampelmast vor der Querung. Geradeaus geht es zum
 // Markt, rechts unter dem roten Schriftzug in die Druckerei.
 B(34.83,6.511,179.683,.115,.918,3.28,slate)
 S('MARKT   /   ARKADEN   ↑',34.752,6.741,179.683,3.213,.411,-R,paper,werk)
 S('DRUCKEREI    →',34.752,6.284,179.683,3.213,.411,-R,white,ox)
}
function expedition(k){
 const {box:B,flat:F,sign:S}=k
 for(const x of [277.33,280.08,282.83,285.42])for(const z of [233.24,239.98])
  B(x,5.861,z,.114,1.696,.157,werk)
 B(281,5.508,239.484,.843,.588,.14,black)
 B(281,5.508,239.398,.733,.477,.061,kalt,12)
 B(279.161,4.95,239.32,.547,.028,.747,paper)
 B(281.392,7.483,236.87,5.887,.131,.54,warm,12)
 S('LOGE',276.968,7.849,236.75,2.201,.478,-R,paper,werk)
 B(296.01,8.565,261.23,.14,.67,16.761,werk)
 S('LEERGUT',295.93,8.582,260.948,6.57,.539,-R,paper,werk)
 for(const z of [254.51,261.11,267.63]){
  B(300.94,8.598,z,7.28,.154,.433,kalt,12)
  F(300.94,4.037,z,8.58,6.25,kalt,13)
 }
 for(const x of [303.24,312.77]){
  F(x,4.041,298.41,.132,13.447,gelb)
  B(x+.32,8.331,298.802,.403,.156,9.45,warm,12)
 }
 for(const i of [-1,1])B(309.05+i*.637,4.526,299.231,.046,.183,.936,gelb)
 bund(k,309.05,4.641,299.277,.914,.638)
 B(311.17,8.147,292.859,17.073,.91,.249,werk)
 S('MORGENROT    /    AUSGABE',311.17,8.139,292.717,12.313,.721,P,paper,werk)
 F(309.05,4.034,297.07,9.917,9.285,warm,13)
}
export function nachtbild(kit,m,bewegt){
 // Die zusätzlichen Betriebsanschriften teilen sich den bisherigen Druckbogen.
 // Bereits belegte Kacheln, Wegweiser und kurze Kennungen bleiben erhalten.
 const k={...kit,sign:(text,x,y,z,w,h,a,fg,bg,roll,tilt)=>kit.sign(text,x,y,z,w,h,a,fg,bg,roll,tilt,38)}
 const {box:B,sign:S,flat:F}=k
 for(const b of m.solids){
  if(!b.nacht||!b.modell)continue
  if(['Rampe A','Rampe B','Paketauto'].includes(b.id))lader(k,b)
  else if(b.id==='Paketband')foerderer(k,b,bewegt)
  else if(b.id==='Rollennachschub'){
   const {x,z,w,d}=b
   B(x,4.141,z,w,.28,d,werk,6)
   for(const a of [-1,1]){
    k.cyl(x+a*.817,5.066,z,1.571,1.629,1.571,paper,14,0,0,R)
    k.cyl(x+a*1.64,5.066,z,.319,.062,.319,charcoal,0,0,0,R)
    B(x+a*1.64,4.548,z,.102,.681,1.58,gelb)
   }
  }
  else if(['Walzenlager','Reparatur'].includes(b.id))walzen(k,b)
  else if(['Zustellwagen','Sammelwagen','Leergutwagen'].includes(b.id))rollwagen(k,b)
 }
 tor(k)
 werkbank(k)
 wechsel(k,bewegt)
 expedition(k)
 werkhof(k,m)
 B(94.74,5.064,236.343,.584,.041,.735,light)
 B(94.728,5.096,236.326,.477,.029,.644,paper)
 bund(k,93.2,5.051,236.227,.877,.729)
 B(99.06,8.271,243.047,41.627,.612,.133,werk)
 S('B    /    WARENPRÜFUNG',96.014,8.288,243.127,9.923,.476,0,paper,werk)
 for(const x of [79,84.51,89.92,95.33,100.74,106.15,111.56,116.97])
  B(x,8.233,237.3,3.58,.112,.382,kalt,12)
 for(let j=0;j<6;j++)B(105.143+j*2.143,6.969,241.778,.125,1.721,.094,werk)
 B(153.296,7.497,199,.14,.482,5.716,werk)
 S('WARENANNAHME   /   VERSAND',153.21,7.497,199,5.622,.437,-R,paper,werk)
 for(const z of [197.15,200.85])for(let j=0;j<4;j++)
  B(153.357,4.305+j*.47,z,.093,.214,.146,j%2?charcoal:gelb)
 for(const z of [242.491,248.85])B(200.47,7.786,z,6.38,.084,.215,kalt,12)
 for(const z of [243.36,247.87])F(200.5,4.028,z,7.98,.081,gelb)
 for(const x of [154.118,160.956,167.837])B(x,7.786,199.127,3.76,.083,.318,warm,12)
 for(const z of [205.18,211.85,218.52,225.19,231.86])B(225,8.472,z,7.98,.143,.29,kalt,12)
 S('DRUCKSAAL',225,8.517,231.797,5.04,.404,P,paper,werk)
 // Der Blumenstand bleibt besetzt, die übrigen Tücher sind zugezogen.
 B(86.8,6.061,138.711,4.42,.075,.127,warm,12)
 S('BLUMEN',86.8,6.278,138.816,2.67,.342,0,paper,werk)
 F(86.8,4.031,139.784,6.139,4.07,warm,13)
}
