// Nachrüstungen in der Handkamera. Alle Hebel beziehen ihre Position
// direkt aus dem aktuellen Spielschritt oder der Werkstatt-Zeitleiste.
import {mitGurt53} from './umbau53.js'
import {PI,K,coal,iron,steel,nickel,brass,leather,box,bevel,barrel,cyl,rod,ring,screw,legend} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {roundsOf} from './munition.js'
const T=globalThis.THREE
const signal=0xf8a234,warm=0xff6942,blau=0x384956,gruen=0x6ffadb,oliv=0x51634b
const ramp=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const hub=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))

function gurt(a){
 const b=a.gurtGruppe=teil(a.body,'Gurtzuführung'),p=a.rucksack138=teil(b,'Munitionsrucksack')
 bevel(p,oliv,0,0,0,193,298,112,15)
 for(const x of [-77,77]){
  bevel(p,coal,x,0,-18,36,305,106,12)
  bevel(p,leather,x,0,17,42,304,95,12)
  rod(p,iron,[x,-124,-54],[x,140,-54],9)
  for(const y of [-65,79])bevel(p,steel,x,y,63,47,38,14,4)
 }
 bevel(p,oliv,0,72,62,118,122,28,9)
 bevel(p,blau,0,-62,60,116,118,39,9)
 for(const y of [-32,-65,-98])box(p,coal,0,y,80,93,14,5)
 for(const x of [-57,57])rod(p,coal,[x,141,0],[x,175,0],9)
 rod(p,iron,[-57,175,0],[57,175,0],10)
 legend(p,a.id==='gatling'?'M134':'GURT',0,72,78,73,26)
 // Die Führung bleibt am Gehäuse, auch wenn die Stützhand gerade
 // den vorderen Gurtkasten löst und den neuen einsetzt.
 bevel(p,blau,87,81,-37,67,84,63,11)
 bevel(b,coal,-87,31,-9,43,63,48,7)
 if(a.id!=='gatling')rod(b,iron,[-87,31,-9],[-18,0,-30],15)
 a.gurt138=Array.from({length:16},(_,j)=>{
  const q=teil(b,'Zuführschlauch '+(j+1))
  box(q,coal,0,0,.5,42,28,1.15)
  box(q,j%4?blau:steel,0,0,.47,47,33,.68)
  box(q,brass,0,17,.47,27,4,.25)
  return q
 })
}
const von=new T.Vector3(),nach=new T.Vector3(),delta=new T.Vector3(),achse=new T.Vector3(0,0,1)
function gurtpose(a,g,v){
 const p=a.rucksack138
 const ablage=v.view.ablage||v.view.menu||v.view.install
 const frei=ablage?0:1-Math.max(v.weight,v.loading)
 const stoss=hub(v.age,0,.018,.026,.067)
 const schub=(g.spin||0)*Math.sin(6.28*(g.phase||0))
 const atem=frei*v.view.amount*Math.sin(v.t*3.8)
 p.position.set(-337-88*frei,-131-168*frei+9*atem,120+107*frei+10*atem)
 p.rotation.z=.19*frei
 const k=p.position
 von.set(-85,33,-16)
 for(const [j,glied] of a.gurt138.entries()){
  const t=(j+1)/a.gurt138.length,u=1-t
  // Eine kubische Verbindung zwischen den festen Kupplungen. Die
  // Richtung und Länge eines Gliedes ergeben sich aus beiden Enden.
  nach.set(-85*u**3-3*171*t*u*u+3*(k.x+85)*u*t*t+(k.x+75)*t**3,
    33*u**3+3*(45+6*stoss)*t*u*u+3*(k.y+115)*u*t*t+(k.y+86)*t**3,
    -16*u**3+3*(21+9*atem)*t*u*u+3*(k.z-112)*u*t*t+(k.z-43)*t**3)
  nach.x+=Math.sin(PI*t)*(stoss*8+schub*2.7)
  delta.subVectors(nach,von)
  glied.position.copy(von)
  glied.scale.z=Math.max(.001,delta.length())
  glied.quaternion.setFromUnitVectors(achse,delta.normalize())
  von.copy(nach)
 }
}
function brennstoff(a){
 const q=teil(a.body,'Brennstofftank',-76,-13,-111)
 // Zweite, hochgesetzte Sichtkammer der vorhandenen Wechselflasche.
 // Von hinten bleibt der Füllstand auch beim Tragen lesbar.
 cyl(q,coal,0,-6,0,32,124)
 for(const y of [55,-67]){
  cyl(q,steel,0,y,0,34,9)
  cyl(q,brass,0,y,0,35,3)
 }
 cyl(q,iron,0,65,0,18,14)
 rod(q,brass,[0,67,0],[0,67,-30],6)
 rod(q,brass,[0,67,-30],[48,21,-39],6)
 rod(q,iron,[0,-67,0],[51,-32,-34],7)
 for(const y of [36,-46])bevel(q,blau,11,y,0,89,9,54,3)
 bevel(q,K,0,-5,32,24,97,10,4)
 for(let i=0;i<=8;i++)box(q,nickel,10,36-i*10,39,7,2,3)
 const r=a.fuel138=teil(q,'Brennstoffsäule',-3,-45,39)
 box(r,signal,0,40,0,10,80,4)
}
function wechsel(a){
 const m2=a.id==='m2',y=a.height,z=m2?-525:-427
 const block=a.wechsel138=teil(a.body,'Wechselaufnahme')
 // Korn, Mündungsbremse und Lauf bleiben beim Herausnehmen ausgerichtet.
 for(const o of [a.lauf,a.can,a.bremse,...Object.values(a.laeufe||{})])if(o?.parent===a.body)block.add(o)
 const griff=a.hebel138=teil(block,'Wechselgriff',0,y,z)
 barrel(griff,0x252d32,0,0,m2?41:27,53)
 rod(griff,iron,[-17,0,0],[-59,6,0],10)
 barrel(griff,coal,6,3,13,88,-59)
 for(let j=-2;j<=2;j++)ring(griff,steel,-59,6,j*16,13,2)
 const anzeige=a.warnung138=teil(block,'Glühendes Rohr')
 for(let j=0;j<4;j++)ring(anzeige,warm,0,y,z-35-j*15,m2?27:22,3)
 const sperre=a.sperre138=teil(a.body,'Laufverschluss',m2?-46:-34,y,m2?-393:-289)
 bevel(sperre,iron,0,0,-21,14,34,67,6)
 box(sperre,signal,-7,0,-28,5,19,31)
 screw(sperre,-8,0,0,6)
}
function laufwechsel(a,g,v){
 const r=v.waffe.lauf138,w=a.wechsel138
 const p=r?.id===a.id?(v.t-r.start)/r.dauer:0
 const heben=hub(p,.12,.32,.74,.88),weg=hub(p,.32,.472,.552,.74)
 const alt=p<.5
 a.warnung138.visible=alt&&p>.06&&p<.5
 a.sperre138.rotation.x=-.71*hub(p,.046,.16,.87,.957)
 a.hebel138.rotation.z=-.34*heben
 if(a.aufsatz?.parent===a.body)w.add(a.aufsatz)
 w.position.set(-149*heben-116*weg,69*heben-527*weg,-62*heben+103*weg)
 w.rotation.set(.11*heben,.27*heben-.15*weg,-.17*heben)
 w.visible=p<.477||p>.549
 const handgriff=hub(p,0,.131,.866,1)
 a.body.position.z-=65*handgriff
 a.body.rotation.z+=.43*handgriff*v.view.amount
 a.body.rotation.y-=.23*handgriff*v.view.amount
 v.laufgriff138=handgriff
}
function bolzen(a){
 const b=a.neu.pfeil
 const kamera=a.kamera138=teil(b,'Kamerabolzen',0,0,-77)
 barrel(kamera,coal,0,0,10,27)
 barrel(kamera,gruen,0,-14,7,4)
 ring(kamera,brass,0,0,-15,8,2)
 const sensor=a.sensor53=teil(b,'Geräuschsensor',0,0,-77)
 barrel(sensor,coal,0,0,9,24)
 for(let j=0;j<3;j++)ring(sensor,signal,0,0,-10+j*6,10,2)
 for(const d of [-1,1])rod(sensor,steel,[0,0,-9],[d*13,3,9],1.8)
 const seil=a.seil138=teil(b,'Seilbolzen',0,0,-74)
 barrel(seil,blau,0,0,9,21)
 for(const s of [-1,1]){
  rod(seil,steel,[0,0,-8],[s*14,0,0],3)
  rod(seil,steel,[s*14,0,0],[s*12,0,10],3)
 }
 for(let j=0;j<7;j++)ring(seil,signal,0,0,13+4*j,6,1.5)
}
export function feldbau138(a){
 if(mitGurt53(a.id))gurt(a)
 switch(a.id){
 case 'm2':case 'mg42':case 'pkm':wechsel(a);break
 case 'gatling':gurt(a);break
 case 'flamer':brennstoff(a);break
 case 'luchs':bolzen(a);break
 }
}
export function feldpose138(a,g,v){
 if(a.wechsel138)laufwechsel(a,g,v)
 if(a.gurt138){
  a.gurtGruppe.visible=a.id==='gatling'||!!g.bau53?.gurt
  if(a.gurtGruppe.visible)gurtpose(a,g,v)
 }
 if(a.fuel138){
  const menge=g.mag/v.cap
  a.fuel138.visible=menge>0
  a.fuel138.scale.y=Math.max(.002,menge)
 }
 if(a.kamera138){
  const aktiv=roundsOf(g)[0]==='normal'?v.waffe.bolzen138:0
  a.sensor53.visible=aktiv===3
  a.kamera138.visible=aktiv===1
  a.seil138.visible=aktiv===2
 }
 if(a.guard){
  const zeit=v.waffe.stellen138
  const u=zeit==null||v.view.ablage?1:ramp(v.t-zeit,0,.45)
  const weg=g.abgestellt138?u:1-u
  a.guard.visible=weg<1
  a.guard.position.z-=281*weg
  a.guard.position.y-=290*weg
  a.guard.rotation.x+=.3*weg
  if(u<1)a.body.position.y-=Math.sin(PI*u)*57
 }
}
export function feldhand138(a,g,v,off,track){
 if(v.laufgriff138)track(off.g,a.hebel138,-67,4,14,.15,.27,.3,v.laufgriff138)
 if(a.guard&&!a.guard.visible&&!v.reload&&!v.weight)
  track(off.g,a.body,-26,-62,-18,-.19,.14,.18,1)
}
