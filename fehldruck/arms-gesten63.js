// Die Handkamera rechnet mit der Simulationszeit. Keine Timer, keine
// Änderungen an Zielrichtung, Schussstreuung oder Waffenzustand.
import {pruefung63} from './arsenal63-profile.js'

const ramp=(u,a,b)=>{const t=Math.min(1,Math.max(0,(u-a)/(b-a)));return t*t*(3-2*t)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))

// Zeit bis zum Maximum, Schulterkontakt, Gegenbewegung, Drehmoment
// am Handgelenk und Länge des Rückwegs in mm. Zeit relativ zu settle.
const impuls={
 cop357:[.121,.46,.23,-.122,12],martini:[.142,.56,.18,-.061,19],
 tkb059:[.204,.6,.122,.049,17],lemat:[.137,.52,.195,-.094,10],
 gyrojet:[.341,.62,.044,.016,3],gm94:[.186,.59,.146,-.072,18],
 fg42:[.132,.41,.11,-.062,11],ash12:[.159,.54,.144,.071,16],
 piat:[.228,.63,.218,-.068,24],calico:[.139,.37,.073,.046,7],
 f2000:[.178,.42,.079,.029,6],neostead:[.175,.53,.118,.051,15],
 s18:[.108,.49,.176,-.051,24],xm25:[.183,.52,.088,.039,13],
 fmg9:[.157,.36,.064,-.046,4],mp9:[.116,.32,.059,.052,3],
 svd:[.152,.44,.096,.044,10],m14ebr:[.175,.39,.13,-.037,11],
 g28:[.202,.58,.049,-.017,7],sg550sn:[.144,.47,.077,.021,8],
 sks:[.168,.42,.115,.049,8],k31:[.128,.38,.144,-.026,12],
 stgw57:[.191,.57,.121,.061,14],ksg:[.165,.48,.15,.07,18],
 g11:[.236,.61,.072,-.018,9],sw500:[.138,.53,.187,-.114,16],
 pkm:[.212,.48,.101,.056,13],c96:[.122,.34,.155,-.082,5],
 // Abfangen am Schaft, kurzer Rückschlag am Handgelenk oder träger
 // Gurtkasten. Die Profile betreffen nur das gezeichnete Modell.
 lever:[.146,.46,.12,-.048,12],pump:[.146,.56,.132,.068,17],
 spas:[.161,.49,.106,-.054,15],sechser:[.231,.61,.127,.043,19],
 aug:[.153,.39,.067,-.026,6],famas:[.132,.35,.084,.035,5],

 w1887:[.13,.48,.164,-.079,17],hs10:[.171,.42,.094,-.052,11],
 benelli:[.203,.54,.077,.036,10],w1897:[.144,.53,.152,.068,16],
 striker:[.189,.55,.115,.042,14],shockwave:[.12,.46,.197,-.112,19],
 six12:[.176,.39,.105,-.041,12],
 p08:[.173,.43,.122,-.064,4],saa:[.119,.54,.181,-.101,11],
 m1911:[.134,.41,.137,.072,6],vp9:[.102,.33,.049,-.027,3],
 m92:[.161,.38,.098,-.046,5],rhino:[.18,.45,.071,.033,8],
 p210:[.149,.36,.065,.039,4],

 ppsh:[.125,.42,.093,.054,5],thompson:[.166,.47,.112,-.037,6],
 mp40:[.194,.51,.072,.031,5],mac10:[.097,.32,.159,-.084,5],
 vz61:[.132,.37,.082,-.049,3],garand:[.15,.48,.137,.05,11],
 fal:[.141,.51,.129,.062,10],an94:[.219,.59,.079,-.026,7],
 stg44:[.178,.49,.121,.039,9],wa2000:[.212,.56,.063,-.02,7],
 mosin:[.114,.45,.158,-.058,14],g3:[.133,.43,.144,-.051,11],
 sg553:[.143,.394,.085,.036,6],m95:[.096,.51,.189,-.044,25],

 mg34:[.127,.42,.109,.047,8],m1919:[.21,.56,.092,-.034,12],
 lewis:[.19,.52,.105,.051,9],chauchat:[.224,.63,.153,.063,13],
 bren:[.167,.44,.089,-.043,8],dp27:[.18,.53,.107,-.049,9],
 m1918:[.159,.46,.119,.056,10],mag58:[.154,.47,.098,-.041,9],
 rpd:[.139,.44,.093,.045,7]
}
export const hatImpuls=id=>Object.hasOwn(impuls,id)
export function rueckstoss63(id,u){
 const [spitze,kontakt,gegen]=impuls[id]
 // Schnelle Spitze, kurze Last auf der Schulter, danach fängt die Hand das Gewicht ab.
 return ramp(u,0,spitze)*(.67*(1-ramp(u,spitze,kontakt))+.33*(1-ramp(u,kontakt,1)))
  +gegen*hub(u,kontakt-.07,kontakt+.045,kontakt+.065,.86)
}
export function schulter63(a,v,zeit,last){
 const {body,id,side}=a,{view,age,aim,loading,weight}=v
 const [,kontakt,,rolle,weg]=impuls[id]
 const u=(v.salve?v.salve.alter-.034*(v.salve.anzahl-1):age)/zeit
 if(u<=0||u>=1)return
 const kraft=view.amount*(1-.72*aim)*(1-.58*last)*(1-loading)*(1-weight)
 const druck=hub(u,0,kontakt*.53,kontakt*.74,.82)
 const fang=hub(u,kontakt*.7,kontakt+.16,kontakt+.19,1)
 const antrieb=(druck-fang*.45)*kraft
 body.rotation.z+=side*rolle*antrieb
 body.rotation.y-=side*rolle*.38*fang*kraft
 body.position.z+=weg*antrieb
 body.position.y-=weg*.51*fang*kraft
}

// Das Magazin wird zum Prüfen nur leicht gelöst. Die Kassetten von
// S18 und G11 haben andere Achsen als die Steck- und Kippmagazine.
function pruefen(a,g,v){
 const {id,neu:f,body,mag,slide}=a,{weight,u,view}=v
 if(!weight||g.akimbo)return
 const [, [anfang],[ab],[bis],[ende]]=pruefung63[id]
 const halten=weight*hub(u,ab-.13,ab,bis-.108,bis)
 const druck=weight*hub(u,bis-.092,bis,bis+.014,ende)
 v.fassen=weight*hub(u,anfang,ab-.073,bis+.026,ende)
 v.druck=druck
 const last=(halten-.37*druck)*view.amount
 body.position.y+=9*last
 body.rotation.x+=.062*last
 switch(id){
  case 's18': mag.position.x-=57*halten;body.rotation.z-=.32*last;break
  case 'xm25': f.display.rotation.x+=.21*halten;f.modus.scale.x=1+.46*druck;break
  case 'fmg9': f.buegel.rotation.x-=.43*halten;break
  case 'mp9': slide.position.z+=g.mag?19*halten:0;break
  case 'svd':
   if(g.optic==='scope')body.rotation.z+=.43*last
   else slide.position.z+=19*halten
   break
  case 'm14ebr':mag.rotation.x-=.29*halten;mag.position.z+=22*halten;break
  case 'g28':f.fang.rotation.z-=.41*halten;body.rotation.z-=.22*last;break
  case 'sg550sn':mag.position.y-=39*halten;body.rotation.z+=.36*last;break
  case 'stgw57':slide.position.z+=46*halten;break
  case 'sks':slide.position.z+=34*halten;body.rotation.z-=.41*last;break
  case 'k31':slide.position.z+=58*halten;break
  case 'c96':slide.position.z+=26*halten;f.hahn.rotation.x+=.34*halten;break
  case 'sw500':
   f.trommel.position.x-=68*halten
   f.trommel.rotation.z+=Math.PI*.4*hub(u,ab,ab+.08,bis-.085,bis)*weight
   break
  case 'ksg':
   f.luken[g.ksg.aktiv].klappe.rotation.x-=.32*halten
   body.rotation.z+=.55*last
   break
  case 'g11': f.knopf.rotation.x+=1.07*halten;mag.position.y+=12*halten;break
  case 'pkm': f.deckel.rotation.x-=.84*halten;f.gurt.position.y+=9*halten;break
 }
}

export function gesten63(a,g,v){
 const {id,body,neu:f,slide}=a,{age,reload:r,rp:p,elapsed,view}=v
 // Schalter und Anzeigeschieber bewegen sich nur beim tatsächlichen
 // Zustandswechsel, auch wenn die Röhrenwahl bis zum Pumpende wartet.
 if(view.amount>0&&(id==='ksg'||id==='xm25')){
  const wert=id==='ksg'?g.ksg.aktiv:+g.luft
  if(f.wahl!==wert||f.exemplar!==g){
   f.umgelegt=f.exemplar!==g||view.menu||view.install?null:v.t
   f.exemplar=g
   f.wahl=wert
  }
  const zeit=f.umgelegt==null?1:v.t-f.umgelegt
  if(zeit>=0&&zeit<.18&&!r&&!v.weight&&!view.menu&&!view.install){
   const teil=id==='ksg'?f.schalter:f.modus
   teil.position.x*=2*ramp(zeit,0,.082)-1
   v.schalten=hub(zeit,0,.045,.07,.18)
   body.rotation.z+=v.schalten*view.amount*v.free*(id==='ksg'?-.108:.045)
  }
 }
 if(id==='xm25')f.modus.scale.x=1
 if(id==='pkm'&&!r){
  // Ein Glied rückt erst während des Verschlusshubs vor.
  const zug=hub(age,.013,.048,.054,.093)
  f.gurt.position.x-=13*zug
  f.gurt.rotation.z=-.105*zug
 }else if(id==='pkm')f.gurt.rotation.z=0
 if(!r){pruefen(a,g,v);return}
 if(r.fromCase)return
 // Die Hand drückt jede Patrone einzeln. Beim Schnelllader haben alle
 // Kammern dieselbe Zeitmarke und damit einen gemeinsamen Anschlag.
 let druck=0
 for(const [zeit,art,seite='R'] of r.marks){
  if(art!=='shell'&&art!=='lock'||g.akimbo&&seite!==(a.side<0?'L':'R'))continue
  const abstand=elapsed-(zeit-(r.hands?.indexOf(seite)>0?r.duration/2:0))
  druck=Math.max(druck,hub(abstand,-.059,0,.009,.09))
 }
 v.druck=druck
 const last=druck*view.amount*v.loading
 body.position.y+=(id==='g11'||f.streifen?-7:id==='pkm'?11:6)*last
 body.rotation.z+=(id==='s18'?-.079:id==='sw500'?.092:.033)*last
 if(v.leer){
  if(id==='s18'||id==='svd'||id==='m14ebr'||id==='xm25'){
   const weg={s18:89,svd:74,m14ebr:68,xm25:57}[id]
   slide.position.z=weg*hub(p,.752,.829,.84,.912)
  }
  if(id==='fmg9'||id==='mp9'||id==='sg550sn')body.rotation.y-=.12*view.amount*hub(p,.692,.791,.87,.996)
 }
}

// Erst am tatsächlichen Kontaktpunkt drehen. Die Ziele hängen am
// bewegten Teil und folgen auch bei Zeitlupe und spiegelverkehrter Sicht.
export function pruefgriff63(a,g,v,main,off,track){
 const {id,neu:f,slide,mag}=a
 if(!v.fassen)return
 const hand=(teil,x,y,z,roll=.6)=>track(off.g,teil,x,y,z,.08,.22,roll,v.fassen)
 const rechts=z=>track(main.g,slide,52,14,z,.03,.16,-.06,v.fassen)
 switch(id){
  case 'xm25': hand(f.display,-52,2,-4,.27);break
  case 'ksg': hand(f.luken[g.ksg.aktiv].klappe,-15,-25,31,-.32);break
  case 'g11': hand(f.knopf,-16,0,8,.27+f.knopf.rotation.x*.37);break
  case 'sw500': hand(f.trommel,-32,-12,11);break
  case 'pkm': hand(f.deckel,-39,15,221);break
  case 'mp9': hand(slide,-11,38,-61,1.23);break
  case 'fmg9': hand(f.buegel,-16,24,-38,1.15);break
  case 'svd':
   if(g.optic==='scope')hand(a.scope,-46,59,-35,.1)
   else rechts(-70)
   break
  case 'g28':hand(f.fang,-12,-7,0,.18);break
  case 'stgw57':rechts(-204);break
  case 'k31':case 'sks':rechts(-16);break
  case 'c96':hand(slide,-18,23,8,1.17);break
  case 'sg550sn':case 's18':case 'm14ebr':hand(mag,...a.magHold);break
 }
}
