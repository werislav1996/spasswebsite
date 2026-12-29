// Gewehre und Präzisionsmodelle. Die Zusatzteile werden mit dem ersten
// Einbau der jeweiligen Schale gebacken. Ihre Lager gehören zum echten
// Schaft, Verschluss oder Magazin, auch an der Werkbank und beim Abwurf.
import {PI,K,coal,iron,steel,nickel,white,brass,wood,leather,box,barrel,bevel,cyl,rod,ring,screw,legend,wear,bake} from './arms-mesh.js'
import {teil,klarsicht,sichtreihe,zubringer62} from './arms-serie.js'
import {visierTeil} from './arms-optik.js'
import {suppressorLength,suppressorSize} from './arms-punkte.js'
import {capacity} from './ausruestung.js'
import {unterKapazität} from './unterlauf.js'

const seiten=[-1,1],mint=0x69e0d2,gold=0xffaa36,blau=0x314454,gruen=0x36564a
const sand=0xb69362,nuss=0x542e21,grau=0x69757b,rot=0xbc372e
const ramp=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))

export function bau29b(a){
 a.b29={}
}

function mit(f,parent,name,...ort){
 const p=teil(parent,name,...ort)
 f.teile.push(p)
 p.visible=false
 return p
}

function rippen(q,x,y,z,h,l,n,c=iron,winkel=.29){
 for(const s of seiten)for(let j=0;j<n;j++)
  box(q,c,x*s,y,z+l*((j+.5)/n-.5),4,h,l*.46/n,winkel)
}
function schale(q,x,y,z,h,l,c){
 for(const s of seiten){
  bevel(q,c,x*s,y,z,10,h,l,5)
  for(const end of seiten)screw(q,s*(x+5),y,z+end*(l/2-10),3.5)
 }
}
function holz(q,x,y,z,h,l,c=nuss){
 schale(q,x,y,z,h,l,c)
 for(const s of seiten)for(let j=-2;j<=2;j++)
  box(q,j%2?leather:wood,(x+5)*s,y+j*h*.133,z,1.3,1.6,l*.71,j*.023)
}
function schild(q,text,x,y,z,l,h,c=coal){
 for(const s of seiten){
  bevel(q,c,x*s,y,z,5,h+7,l+12,2)
  legend(q,text,(x+3)*s,y,z,l,h,s*PI/2)
 }
}
// Die schmalen Ziffern werden aus denselben Metallstegen wie das
// Instrument gebaut. Dadurch bleiben sie auch aus flachem Winkel lesbar.
function ziffer(p,n,x,y,z,c){
 const segmente=['012345','12','01643','01623','5612','05623','056234','012','0123456','012356'][n]
 const ort=[[0,8],[5,4],[5,-4],[0,-8],[-5,-4],[-5,4],[0,0]]
 for(const i of segmente){
  const [dz,dy]=ort[i]
  box(p,c,x,y+dy,z+dz,2,dz?7:2,dz?2:9)
 }
}
// Normierte Füllung. Am leeren Anschlag bleibt nur die Skala stehen.
function balken(q,name,c,x,y,z,l,h,hoch=false){
 const p=teil(q,name,x,y,z)
 box(p,c,0,hoch?l/2:0,hoch?0:-l/2,3,hoch?l:h,hoch?h:l)
 return wert=>{
  wert=wert||0
  p.visible=wert>0
  p.scale[hoch?'y':'z']=Math.max(.001,Math.min(1,wert))
 }
}
function winkelSkala(q,x,y,z,n,r,c){
 for(let j=0;j<n;j++){
  const a=2*PI*j/n
  box(q,j===0?c:steel,x+Math.sin(a)*r,y+Math.cos(a)*r,z,3,j%3?5:9,6,0,0,-a)
 }
}

// Fest montierte Zielfernrohre haben den Ursprung am Gehäuse. Die
// Wechselgläser bringen dagegen eine eigene lokale Längsachse mit.
const glasSitz={rifle:[-55,179],fern:[-82,292],m82:[-57,257],vss:[-43,189],
 s18:[-59,270],svd:[-59,190],sg550sn:[-59,190],g28:[-59,190],
 m14ebr:[-59,190],stgw57:[-59,190],wa2000:[-62,182],mosin:[19,182],m95:[-62,259]}
function glas(f,k,name){
 const {a}=f,o=visierTeil(a,k)
 if(!o?.g)return
 if(k==='scope'){
  const [z,len]=glasSitz[a.id]
  return {q:mit(f,o.g,name,0,a.scopeY,z),r:36,l:len/2}
 }
 const [r,l]=({variable:[26,106],prism:[34,56],side:[34,56],carry:[32,62],carryDot:[32,62],reflex:[25,12]})[k]||[29,21]
 return {q:mit(f,o.g,name),r,l}
}
function fassung(f,k,c,sonne=0){
 const sitz=glas(f,k,'Objektivfassung · '+k)
 if(!sitz)return
 const {q,r,l}=sitz
 for(const z of [-l,-l+15,l-5])ring(q,c,0,0,z,r,3)
 if(sonne){
  for(let j=0;j<=sonne;j+=5)ring(q,j===sonne?brass:coal,0,0,-l-j,r,3.5)
 }
 for(const s of seiten){
  bevel(q,c,r*s,0,-l+9,7,17,35,3)
  screw(q,(r+4)*s,0,-l+8,3)
 }
}
function haube(f,k,c,breit=false){
 const o=visierTeil(f.a,k)
 if(!o?.g)return
 const q=mit(f,o.seite||o.g,'Visierblende · '+k)
 const w=33,h=24,d=breit?65:48
 for(const s of seiten){
  bevel(q,c,w*s,0,-4,6,2*h,d,3)
  screw(q,(w+3)*s,-15,9,3)
 }
 rippen(q,w+4,4,-6,17,d*.66,4,breit?steel:K)
 bevel(q,c,0,h+1,-4,2*w+6,6,d,2)
 box(q,brass,0,h+4,-4,7,2,d-8)
}
function seitenvisier(f,c){
 const o=visierTeil(f.a,'side')
 if(!o?.seite)return
 haube(f,'side',c,true)
 const p=mit(f,o.g,'Doppelbrücke')
 for(const z of [-26,25]){
  rod(p,c,[9,-31,z],[56,-51,z],5)
  screw(p,48,-42,z)
 }
 ring(p,c,0,0,50,35,4)
 const zeiger=teil(p,'Anschlagmarke',-40,-13,23)
 box(zeiger,mint,0,0,0,5,6,13)
 f.bewegt.push((g,v,w)=>{zeiger.position.y=-13+25*(w.optic??g.zoom??0)})
}
function licht(f,c,l){
 const {a}=f
 if(!a.leuchte)return
 const p=mit(f,a.leuchte,'Leuchtenfassung · '+a.id)
 bevel(p,c,0,0,l/2-3,34,32,l,6)
 rippen(p,17,0,l*.43,21,l*.64,5,coal)
 ring(p,nickel,0,0,-8,15,2)
 for(const s of seiten)screw(p,17*s,2,l-13)
}
function mantel(f,c,n){
 const {a}=f
 if(!a.can)return
 const p=mit(f,a.can,'Dämpfermantel · '+a.id)
 const l=suppressorLength(a.id),{width:w,height:h,offsetY:y}=suppressorSize(a.id)
 bevel(p,c,0,y,-l/2,w+5,h+3,l-33,7)
 for(const z of [-21,20-l])bevel(p,iron,0,y,z,w+8,h+5,10,5)
 for(const s of seiten){
  const x=s*(w*.5+3)
  for(const z of [-22,21-l])screw(p,x,y,z,3)
  for(let j=0;j<n;j++)box(p,j===0?brass:coal,x,y+(j-(n-1)/2)*6,-l*.51,3,3,l-71-j*6)
 }
}
function auflage(f,k,c,z,y,textil=false){
 const {a}=f
 const traeger=a.schulter[k]||a.serieSchaft
 if(!traeger)return
 const p=mit(f,traeger.getObjectByName('Scharnier')||traeger,'Wangenauflage · '+k,0,y,z)
 bevel(p,c,0,0,0,58,27,107,8)
 for(const s of seiten){
  for(let j=0;j<10;j++)box(p,textil?brass:iron,s*29,1,-42+9*j,2,textil?2:14,textil?5:4,.22)
  if(textil)wear(p,s*29,-8,1,76,32)
 }
}
function stuetzen(f,c){
 for(const fuss of f.a.bipod||[]){
  const z=f.a.id==='famas'?240:-195
  const p=mit(f,fuss,'Stützring',0,0,z)
  for(const k of [-9,0,9])barrel(p,k?coal:c,0,k,11,6)
 }
}

// Sichtfenster, Marken und Kastenböden begleiten immer das konkrete
// Magazin. Der Austausch tauscht auch die zugehörige Füllmenge.
function kaesten(f,formen,bauen){
 for(const fach of [f.a.feeder,f.a.spareFeeder])for(const k of formen){
  const mag=fach?.[k]?.mag
  if(mag)bauen(mag,k,capacity({id:f.a.id,magazine:k}))
 }
}
function fenster(f,formen,b,h,d){
 kaesten(f,formen,(mag,k,n)=>{
  const p=mit(f,mag,'Standfenster · '+f.a.id)
  const reihe=[]
  for(const s of seiten){
   const x=s*b
   if(f.a.id==='m82'){
    bevel(p,iron,x-s*6,-h*.57,0,11,h*.75,d+3,3)
    bevel(p,iron,x-s*7,-h*.22,0,10,17,d+3,3)
   }
   bevel(p,K,x,-h*.57,0,6,h*.72,d,3)
   klarsicht(p,x+s*4,-h*.57,0,5,h*.66,d*.93)
   for(let j=0;j<=6;j++)box(p,j%3?steel:gold,x+5*s,-h*(.27+.1*j),-d*.32,2,2,6)
   reihe.push(balken(p,'Füllstreifen',mint,x+s*4,-h*.87,3,h*.6,d*.39,true))
  }
  f.bewegt.push(()=>{if(mag.visible)for(const stand of reihe)stand(mag.userData.rest/n)})
 })
}
function doppel(f){
 const {a,frei}=f
 kaesten(f,['coupled'],(mag,k,n)=>{
  const reserve=mag.getObjectByName('Koppelmagazin')
  if(!reserve)return
  for(const [i,kasten] of [mag,reserve].entries()){
   // Die deckende Wand wird für das Sichtmodell durch eine klare Wand
   // ersetzt. Die originale Patronenreihe bleibt in ihrem Zeichenbereich.
   if(frei)for(const q of kasten.children)if(q.isMesh)f.weg.push(q)
   const p=mit(f,kasten,'Kasten '+(i?'Reserve':'Aktiv'))
   if(frei){
    klarsicht(p,0,-76,0,35,152,56)
    const innen=sichtreihe(p,n,137,53,34)
    const schacht=p.getObjectByName('Federführung')
    innen.name='Doppelreihe '+i
    f.bewegt.push(g=>{
     const rest=(i?g.zweitMag:mag.userData.rest)||0
     zubringer62(schacht,rest)
     innen.visible=rest>0
     innen.children[0].geometry.setDrawRange(0,rest*innen.userData.indices)
    })
    for(const s of seiten){
     // Auch am freiliegenden Kasten halten die Lippen die oberste
     // Patrone. Beide Magazine wechseln mitsamt ihren Führungen.
     box(p,coal,10*s,-1,0,14,4,55)
     bevel(p,iron,8*s,2,6,5,8,40,1.5)
     box(p,steel,6*s,6,6,2.5,3,34)
     bevel(p,coal,0,-75,27*s,36,151,4,2)
     bevel(p,iron,16*s,-74,21,4,135,6,2)
    }
    if(!i)for(const y of [-54,-104])bevel(p,iron,-24,y,0,87,10,61,4)
   }
   const h=teil(p,'Doppelanzeige',0,-153,0)
   const marken=[0,1].map(j=>{
    const q=teil(h,'Kennung '+(j?'B':'A'))
    bevel(q,j?gold:mint,0,1,0,41,14,61,4)
    legend(q,j?'B':'A',0,0,32,12,10)
    return q
   })
   const balk=[]
   for(const s of seiten){
    box(p,K,0,-78,s*29,24,119,4)
    balk.push(balken(p,'Rest '+i,i?gold:mint,0,-133,s*32,110,3,true))
    for(let j=0;j<6;j++)box(p,nickel,-8,-133+j*22,s*32,5,2,3)
   }
   f.bewegt.push(g=>{
    if(!mag.visible)return
    const platz=i^Number(!!g.zweitAktiv)
    h.scale.x=g.zweitAktiv?-1:1
    marken.forEach((m,j)=>{m.visible=j===platz})
    for(const setzen of balk)setzen((i?g.zweitMag:mag.userData.rest)/n)
   })
  }
 })
}

const bauen={carbine,sg550,akm,lever,scar,aug,famas,g36c,stgw57,g11,
 rifle,fern,m82,bow,vss,s18,svd,m14ebr,g28,sg550sn,sks,k31,fal,an94,wa2000,mosin,g3,sg553,m95}
export function rahmen29b(q,a,key){
 const frei=key==='frei29b'
 const f=a.b29[key]={a,frei,teile:[],weg:[],bewegt:[]}
 const p=teil(q,(frei?'Freier Aufbau · ':'Modernisierung · ')+a.id)
 bauen[a.id](p,f)
 for(const g of f.teile)bake(g)
}

export function pose29b(a,g,v,w){
 const alt=a.b29.aktiv,f=a.b29[g.gehaeuse]
 if(alt!==f){
  if(alt){
   for(const p of alt.teile)p.visible=false
   for(const p of alt.weg)p.visible=true
  }
  if(f){
   for(const p of f.teile)p.visible=true
   for(const p of f.weg)p.visible=false
  }
  a.b29.aktiv=f
 }
 if(f)for(const bewegen of f.bewegt)bewegen(g,v,w)
}

// Sturmgewehre und Unterhebel
function modulDisplay(q,f,x,z){
 const p=teil(q,'Modulanzeige',-x,-5,z)
 bevel(p,coal,0,0,0,12,44,117,6)
 for(const i of seiten){
  box(p,K,-6,9*i,6,3,12,79)
  for(let j=0;j<6;j++)box(p,nickel,-8,16*i,41-14*j,2,3,2)
 }
 legend(p,'I',-8,9,49,6,11,-PI/2)
 legend(p,'II',-8,-9,49,7,11,-PI/2)
 const haupt=balken(p,'Hauptvorrat',mint,-8,9,40,70,7)
 const unter=balken(p,'Unterlaufvorrat',gold,-8,-9,40,70,7)
 const aktiv=teil(p,'Modulwahl',-9,9,-43)
 box(aktiv,white,0,0,0,3,10,6)
 f.bewegt.push((g,v)=>{
  haupt(g.mag/v.cap)
  const n=unterKapazität[g.support]
  unter(n&&g.under?g.under.rounds.length/n:0)
  aktiv.position.y=9-18*(v.unten?.aktiv??0)
 })
}
function carbine(q,f){
 if(f.frei){
  schale(q,32,-8,-91,47,128,blau)
  modulDisplay(q,f,39,-91)
  for(const s of seiten)rod(q,iron,[31*s,-24,-204],[31*s,-28,-350],7)
 }else{
  schale(q,32,-7,-246,41,145,iron)
  for(let j=1;j<5;j++){
   const z=-323+31*j
   bevel(q,coal,-38,-7,z,5,26,24,2)
   ziffer(q,j,-41,-7,z,white)
  }
  licht(f,blau,76)
  seitenvisier(f,iron)
 }
}
function sg550(q,f){
 const {a,frei}=f
 schale(q,31,-5,-262,44,158,frei?blau:gruen)
 rippen(q,37,-3,-262,25,124,frei?6:11,coal)
 const gelenk=mit(f,a.schulter.fold,'SIG · Schaftknopf')
 cyl(gelenk,steel,0,-8,0,10,41)
 for(const i of seiten)box(gelenk,rot,i*9,-9,0,4,14,13)
 if(frei){
  doppel(f)
  schild(q,'A / B',32,-13,-58,39,11)
 }else{
  fassung(f,'variable',gruen)
  kaesten(f,['clear','standard','long'],mag=>{
   const p=mit(f,mag,'SIG · Markierungen')
   for(let i=0;i<3;i++)schild(p,String(10*(i+1)),21,-34-i*42,-14,14,9)
  })
 }
}
function akm(q,f){
 if(!f.frei){
  holz(q,29,-6,-276,47,183,wood)
  auflage(f,'factory',coal,183,-9)
  haube(f,'dot',coal)
 }else{
  schale(q,30,-8,-219,44,121,blau)
  licht(f,iron,69)
  for(let i=0;i<8;i++)box(q,i===7?gold:mint,-36,-2,-265+i*13,3,6,9)
  kaesten(f,['drum'],mag=>{
   const p=mit(f,mag,'AKM · Trommelkranz',0,-112,0)
   for(const s of seiten)ring(p,blau,0,0,s*30,56,6)
   for(let j=0;j<14;j++){
    const t=j*PI/7
    bevel(p,j%7?iron:gold,56*Math.sin(t),56*Math.cos(t),0,9,8,61,3,0,0,-t)
   }
  })
 }
}
function lever(q,f){
 const p=mit(f,f.a.loop,'Winchester · Hebelring')
 const c=f.frei?iron:nickel
 for(const s of seiten){
  const x=s*6
  rod(p,c,[x,0,0],[x,-36,14],4)
  rod(p,c,[x,-36,14],[x,-38,46],4)
  rod(p,c,[x,-38,46],[x,-96,53],4)
  rod(p,c,[x,-96,53],[x,-104,75],4)
  screw(p,x,-38,46,3)
 }
 if(f.frei){
  schale(q,28,-5,-270,47,203,blau)
  rippen(q,34,-9,-270,23,169,10,coal,-.39)
  mantel(f,blau,3)
 }else{
  holz(q,25,-7,-260,39,169)
  haube(f,'dot',iron)
 }
}
function scar(q,f){
 if(f.frei){
  seitenvisier(f,sand)
  schale(q,36,21,-99,22,163,blau)
  for(const s of seiten)rod(q,iron,[25*s,24,-169],[20*s,48,-62],5)
 }else{
  auflage(f,'precision',blau,138,39)
  fassung(f,'variable',sand,20)
  rippen(q,36,10,-108,16,131,7,iron)
 }
}
function aug(q,f){
 const c=f.frei?gruen:grau
 for(const s of seiten){
  rod(q,c,[23*s,26,-65],[19*s,74,-115],7)
  rod(q,c,[23*s,26,-20],[19*s,74,12],7)
  bevel(q,c,23*s,70,-54,8,18,145,4)
  if(f.frei){
   bevel(q,K,35*s,-1,138,5,53,144,3)
   for(let j=0;j<7;j++)box(q,j===0?mint:steel,38*s,-2,84+j*18,2,35,7,.34)
   klarsicht(q,39*s,0,138,5,55,145)
   for(const y of [-27,29])bevel(q,c,38*s,y,139,6,7,157,2)
  }
 }
 if(!f.frei){
  schale(q,32,-6,-177,54,114,c)
  auflage(f,'body',c,185,31)
 }
 fassung(f,'carry',c)
 fassung(f,'carryDot',c)
}
function famas(q,f){
 const c=f.frei?blau:coal
 for(const s of seiten){
  bevel(q,c,23*s,77,-87,8,18,315,4)
  for(const z of [-231,56])rod(q,c,[18*s,32,z],[18*s,74,z],7)
  if(f.frei)for(let j=0;j<6;j++)box(q,steel,27*s,79,-205+j*43,3,5,19)
 }
 if(f.frei){
  const r=mit(f,f.a.sights.carry.g,'FAMAS · Brückenring')
  ring(r,steel,0,92,60,12,2)
  for(const s of seiten)rod(r,iron,[s*18,72,55],[s*10,89,55],4)
 }else{
  haube(f,'dot',blau)
  auflage(f,'brace',leather,-81,33,true)
 }
 stuetzen(f,nickel)
}
function g36c(q,f){
 doppel(f)
 const c=f.frei?blau:iron
 for(const s of seiten){
  bevel(q,c,s*23,39,-114,8,15,225,5)
  for(const z of [-211,-46])rod(q,c,[28*s,17,z+14],[23*s,43,z],5)
 }
 haube(f,f.frei?'hybrid':'dot',c)
}
function stgw57(q,f){
 const {a}=f
 if(f.frei){
  for(const s of seiten)for(const z of [-211,-293,-375]){
   rod(q,iron,[29*s,21,z],[30*s,-25,z-80],7)
   screw(q,35*s,21,z)
  }
  haube(f,'dot',blau)
  mantel(f,gruen,2)
 }else{
  schale(q,34,-3,-319,56,228,coal)
  rippen(q,40,0,-319,43,196,14,iron,.13)
  const p=mit(f,a.mechanik,'Stgw · Diopterring')
  ring(p,white,0,a.ironY,22,13,2)
 }
 stuetzen(f,brass)
}
function g11(q,f){
 const {a}=f
 const knopf=mit(f,a.neu.knopf,'G11 · Spannindex')
 box(knopf,gold,-10,0,16,4,7,15)
 if(!f.frei){
  kaesten(f,['standard','clear'],(mag,k,n)=>{
   const p=mit(f,mag,'G11 · Restmarke')
   for(const s of seiten){
    bevel(p,iron,20*s,9,-174,4,8,328,2)
    for(let j=0;j<=9;j++)box(p,white,23*s,8,-21-34*j,3,4,3)
   }
   const zeiger=teil(p,'Kanalzeiger')
   for(const s of seiten)box(zeiger,mint,s*24,7,0,4,13,8)
   f.bewegt.push(()=>{zeiger.position.z=-21-306*((mag.userData.rest??0)/n)})
  })
 }else{
  const p=teil(q,'G11 · Salvenfeld',-44,0,-107)
  bevel(p,blau,0,0,0,12,58,134,6)
  bevel(p,K,-6,0,0,6,41,109,3)
  const segmente=[1,2,3].map(i=>{
   bevel(p,blau,-9,0,-54+i*27,3,27,19,1)
   const b=teil(p,'Impuls '+i,-10,-12,-54+i*27)
   box(b,i===3?gold:mint,-1,12,0,3,24,16)
   return b
  })
  f.bewegt.push((g,v,w)=>{
   // Der Schussimpuls enthält die Restlänge vor dem Schuss. Nur bereits
   // ausgelöste Impulse derselben Folge werden gezeigt.
   const alt=v.mostRecent
   let n=0
   if(alt&&v.age<.43&&!v.reload){
    n=1
    if(alt.folge)for(let j=w.pulses.indexOf(alt)-1;j>=0&&n<3;j--){
     const vor=w.pulses[j]
     if(vor.folge!==alt.folge+n||alt.time-vor.time>.042*n)break
     n++
    }
   }
   segmente.forEach((b,j)=>{b.visible=j<n})
  })
 }
}

// Präzisionsmodelle. Skala und Klappdeckel sitzen direkt am jeweiligen
// Glas. Eine andere Optik entfernt ihre Beschläge gemeinsam mit der Linse.
function zoomfeld(f,k,mechanisch=false){
 const sitz=glas(f,k,'Zoomfeld · '+k)
 if(!sitz)return
 const {q,r}=sitz
 const p=teil(q,'Stufenfenster',-r-9,0,0)
 bevel(p,blau,0,0,0,23,34,67,5)
 bevel(p,K,-12,0,0,5,24,56,2)
 const stufen=k==='scope'?[3,6]:k==='side'?[4,1]:k==='thermal'?[2,5]:[1,6]
 if(mechanisch){
  for(const s of seiten)legend(p,String(stufen[+(s>0)]),-15,4,s*18,11,10,-PI/2)
  const zeiger=teil(p,'Zoomschieber',-16,-7,0)
  box(zeiger,gold,0,0,0,3,7,8)
  f.bewegt.push((g,v,w)=>{zeiger.position.z=36*(v.view.amount&&!v.view.menu?w.optic??g.zoom??0:g.zoom??0)-18})
 }else{
  const zahlen=stufen.map(n=>{
   const z=teil(p,n+'×')
   ziffer(z,n,-16,0,-7,mint)
   for(const s of seiten)box(z,mint,-16,0,9,2,12,2,s*.76)
   return z
  })
  f.bewegt.push(g=>zahlen.forEach((p,i)=>{p.visible=i===g.zoom}))
 }
}
function rifle(q,f){
 const {a}=f
 const p=mit(f,a.bolt,'Remington · Kammerkugel')
 for(let j=0;j<4;j++)ring(p,nickel,53,-16,8+j*4,14,1.3)
 if(f.frei){
  seitenvisier(f,grau)
  zoomfeld(f,'side',true)
  for(const s of seiten)rod(q,blau,[28*s,-23,-224],[24*s,8,-378],7)
 }else{
  holz(q,31,-9,-231,38,149)
  auflage(f,'factory',blau,180,6,true)
  fassung(f,'scope',leather)
  const r=mit(f,a.scope,'Sportabsehen',0,75,-79)
  for(let j=1;j<=5;j++)box(r,nickel,0,-4*j,0,j*.9,.6,.6)
 }
}
function fern(q,f){
 const {a}=f
 if(!f.frei){
  schale(q,35,-5,-239,40,187,0x226461)
  rippen(q,41,-4,-239,24,151,9,coal,-.35)
  const p=mit(f,a.knob,'AWM · Höhenindex')
  cyl(p,blau,0,0,0,20,14)
  for(let j=0;j<8;j++){
   const t=j*PI/4
   legend(p,String(j),21*Math.sin(t),0,21*Math.cos(t),10,9,t)
  }
  stuetzen(f,K)
 }else{
  schale(q,36,-3,-148,53,99,blau)
  for(const k of ['scope','variable']){
   const {q,r,l}=glas(f,k,'AWM · Deckellager '+k)
   const abstand=k==='scope'?l+41:l+7
   ring(q,coal,0,0,-abstand+4,r,4)
   const p=teil(q,'AWM · Schutzkappe',0,r,-abstand)
   cyl(p,steel,0,0,0,5,28,0,0,PI/2)
   barrel(p,coal,-r,-3,r+2,7)
   ring(p,steel,0,-r,-7,r-3,2)
   box(p,gold,0,-2*r,-5,16,9,10)
   f.bewegt.push((g,v)=>{p.rotation.x=2.15*ramp(v.aim,.13,.6)})
  }
 }
}
function m82(q,f){
 const p=mit(f,f.a.returning,'M82 · Rücklaufstreifen')
 for(const s of seiten)for(let j=0;j<5;j++)box(p,j===0?gold:nickel,s*44,15,-88-j*13,5,13,6,.3)
 if(f.frei){
  mantel(f,blau,4)
  fenster(f,['clear','standard','long'],27,96,43)
 }else{
  fassung(f,'scope',grau,45)
  auflage(f,'pad',0x655544,-80,65,true)
  stuetzen(f,sand)
 }
}
function bow(q,f){
 const {a}=f
 const steg=mit(f,a.sights.dot.g,'Bogensattel')
 for(const s of seiten)rod(steg,iron,[21*s,-54,0],[14*s,-33,0],5)
 bevel(steg,blau,0,-33,0,34,6,49,3)
 if(f.frei){
  const p=mit(f,a.kassette,'Kassettenzähler',-30,-86,-185)
  bevel(p,iron,0,0,0,12,37,105,6)
  const felder=[0,1,2,3].map(j=>{
   bevel(p,K,-6,0,34-23*j,5,25,18,2)
   const r=teil(p,'Zählerfeld '+(j+1),-8,-11,34-23*j)
   bevel(r,j===0?gold:mint,-1,11,0,4,21,12,2)
   return r
  })
  f.bewegt.push(g=>felder.forEach((b,j)=>{b.rotation.z=j<g.mag?0:-1.46}))
 }else{
  const farben=[mint,gold,rot].map(c=>{
   const p=teil(q,'Farbwangen')
   schale(p,30,-7,-194,31,161,c)
   rippen(p,36,-7,-194,18,136,8,K)
   return p
  })
  f.bewegt.push(g=>farben.forEach((p,j)=>{p.visible=j===(g.grip==='struktur'?0:g.grip==='factory'?1:2)}))
 }
 const stift=mit(f,a.arrow,'Bolzenindex')
 for(const s of seiten)box(stift,gold,s*12,0,-115,10,9,14,.13)
 f.bewegt.push((g,v)=>{
  const spannen=g.magazine==='cassette'&&v.age<v.rate&&g.fireAt>v.t
  if(spannen&&v.drawTime<.69)a.arrow.visible=false
  stift.visible=a.arrow.visible&&a.arrow.position.y>=26
 })
}
function vss(q,f){
 if(!f.frei){
  holz(q,29,-6,-221,48,128,wood)
  fassung(f,'scope',iron,15)
 }else{
  const p=mit(f,f.a.body.getObjectByName('Integrierter Dämpfer'),'VSS · Kantenmantel')
  bevel(p,blau,0,8,-419,56,53,256,8)
  for(const z of [-299,-361,-476,-539])bevel(p,iron,0,8,z,60,55,13,6)
  rippen(p,29,8,-418,21,82,5,steel)
  fassung(f,'variable',gruen)
 }
}
function s18(q,f){
 const {a}=f
 stuetzen(f,brass)
 if(f.frei){
  const p=mit(f,a.returning,'S18 · Instrumentenbügel')
  for(const s of seiten){
   rod(p,iron,[s*47,-15,-179],[s*39,46,-159],8)
   rod(p,iron,[s*47,-15,-241],[s*39,46,-211],8)
  }
  bevel(p,blau,0,43,-185,94,15,86,6)
  const fahne=teil(p,'Ladefahne',-46,42,-200)
  cyl(fahne,nickel,0,0,0,6,12,0,0,PI/2)
  rod(fahne,steel,[0,0,0],[0,26,0],3)
  box(fahne,gold,0,29,-7,7,13,24)
  f.bewegt.push(g=>{fahne.rotation.x=g.mag&&a.mag.visible?0:-1.4})
 }else{
  fassung(f,'scope',sand,15)
  schale(q,43,-14,-285,42,149,leather)
  rippen(q,49,-11,-285,27,123,9,coal)
 }
 f.bewegt.push((g,v,w)=>{a.body.position.y-=24*(w.brace||0)*v.free*v.view.amount})
}
function svd(q,f){
 if(f.frei){
  seitenvisier(f,gruen)
  licht(f,gruen,64)
  const p=mit(f,f.a.schulter.skeleton,'SVD · Schaftstreben')
  for(const s of seiten){
   rod(p,steel,[s*19,-16,17],[s*19,-15,203],5)
   rod(p,gruen,[s*19,-16,71],[s*19,-54,195],6)
  }
 }else{
  holz(q,32,-6,-282,49,174)
  auflage(f,'thumb',nuss,141,12)
  fassung(f,'scope',blau)
 }
}
function m14ebr(q,f){
 const {a}=f
 if(f.frei){
  seitenvisier(f,blau)
  for(const s of seiten)bevel(q,blau,31*s,25,-96,12,19,179,4)
 }else{
  schale(q,35,1,-227,52,214,grau)
  rippen(q,41,3,-227,34,182,15,coal,.12)
  const p=mit(f,a.schubkappe,'EBR · Rastmarke')
  for(const s of seiten){
   bevel(p,blau,s*26,-27,218,8,82,22,3)
   for(let j=0;j<5;j++)box(p,j===2?gold:white,s*31,-3-j*12,218,3,4,10)
  }
  fassung(f,'prism',grau)
 }
}
function g28(q,f){
 stuetzen(f,brass)
 if(f.frei){
  schale(q,36,-2,-85,37,117,blau)
  for(const k of ['scope','variable','thermal','side'])zoomfeld(f,k)
 }else{
  fassung(f,'scope',sand,25)
  auflage(f,'brace',sand,141,39)
 }
}
function sg550sn(q,f){
 if(f.frei){
  schale(q,33,-4,-127,50,141,gruen)
  rippen(q,39,-4,-127,32,114,8,steel)
  fenster(f,['clear','long','standard'],22,85,20)
 }else{
  auflage(f,'pad',0x584a3e,136,36,true)
  const {q:p}=glas(f,'scope','Sportmarken')
  winkelSkala(p,0,0,68,24,35,white)
  for(const z of [-78,-72,59])ring(p,white,0,0,z,34,2)
  schild(q,'CH',33,-8,-247,27,14,gruen)
 }
}
function sks(q,f){
 const {a}=f
 if(f.frei){
  mantel(f,blau,3)
  for(const s of seiten){
   rod(q,steel,[27*s,-14,-211],[30*s,9,-299],6)
   rod(q,steel,[30*s,9,-299],[27*s,-14,-386],6)
  }
  f.bewegt.push((g,v)=>{
   const schau=v.weight*hub(v.u,.21,.37,.59,.79)
   a.body.rotation.z+=.67*schau
   a.body.position.y-=16*schau
  })
 }else{
  holz(q,29,-7,-297,44,179,wood)
  fassung(f,'reflex',leather)
  const p=mit(f,a.korn,'SKS · Leuchtkorn')
  barrel(p,mint,a.ironY-5,-a.front+24,4,12)
 }
}
function k31(q,f){
 const {a}=f
 const p=mit(f,a.slide,'K31 · Riegelringe')
 for(const z of [-38,6])barrel(p,f.frei?nickel:leather,16,z,12,5,47)
 if(f.frei){
  haube(f,'dot',grau)
  mantel(f,iron,2)
 }else{
  holz(q,28,-8,-246,42,133)
  auflage(f,'pad',nuss,140,34)
 }
}

// Modelle aus dem späteren Arsenal
function fal(q,f){
 if(f.frei){
  seitenvisier(f,iron)
  for(const z of [53,160]){
   schale(q,31,1,z,50,79,gruen)
   rippen(q,37,5,z,19,49,4,coal)
  }
  for(const s of seiten)rod(q,steel,[s*29,24,54],[s*29,24,175],4)
 }else{
  licht(f,nuss,71)
  auflage(f,'wood',leather,149,6,true)
  holz(q,30,-4,-330,39,152)
 }
}
function an94(q,f){
 if(!f.frei){
  haube(f,'dot',blau,true)
  schild(q,'II',34,-8,-46,22,19)
  return
 }
 const p=mit(f,f.a.neu.rolle,'AN-94 · Sichtschlitten')
 for(const s of seiten){
  bevel(q,K,s*34,5,-193,4,44,149,2)
  bevel(p,grau,s*37,4,-202,5,29,81,2)
  for(const z of [-219,-195])box(p,gold,s*41,5,z,4,21,9,-.43)
  for(const y of [-14,24])bevel(q,blau,s*38,y,-193,9,7,148,2)
  klarsicht(q,s*43,5,-193,3,33,145)
 }
}
function wa2000(q,f){
 if(f.frei){
  mantel(f,coal,2)
  for(const k of ['scope','variable'])zoomfeld(f,k)
  schale(q,36,8,-105,43,119,blau)
 }else{
  holz(q,36,-9,-258,43,180)
  auflage(f,'pad',nuss,-78,51)
  fassung(f,'scope',leather,10)
 }
}
function mosin(q,f){
 if(f.frei){
  mantel(f,blau,4)
  fassung(f,'variable',blau)
  for(const s of seiten)for(const z of [-206,-332])rod(q,steel,[28*s,-26,z],[29*s,11,z-97],6)
 }else{
  holz(q,26,-7,-331,43,207)
  auflage(f,'pad',leather,134,9,true)
  fassung(f,'scope',leather)
 }
 const p=mit(f,f.a.neu.zug,'Mosin · Kammergriff')
 ring(p,f.frei?nickel:brass,0,0,-7,11,2)
}
function g3(q,f){
 const p=mit(f,f.a.neu.zug,'G3 · Spannmarke')
 for(const z of [-7,0,7])barrel(p,z?iron:gold,0,z,12,4)
 if(f.frei){
  for(const s of seiten){
   for(const z of [-206,19])rod(q,blau,[25*s,20,z],[25*s,48,z+12],6)
   bevel(q,blau,26*s,43,-82,10,12,244,3)
  }
  fenster(f,['clear','standard','long'],23,121,51)
 }else{
  licht(f,gruen,76)
  auflage(f,'pad',gruen,132,39)
 }
}
function sg553(q,f){
 const {a}=f
 if(f.frei){
  modulDisplay(q,f,38,-91)
  schale(q,31,-8,-223,51,106,blau)
  for(const [k,m] of Object.entries(a.module)){
   const p=mit(f,m.griff,'SIG · Modulgriff '+k)
   for(const s of seiten)box(p,gold,17*s,-14,1,6,9,21)
  }
 }else{
  licht(f,gruen,75)
  haube(f,'hybrid',gruen)
  const p=mit(f,a.sights.hybrid.lupe,'SIG · Lupenring')
  ring(p,nickel,26,10,15,28,3)
  schale(q,30,-2,-248,39,116,gruen)
  for(const s of seiten){
   box(q,rot,36*s,0,-231,3,22,22)
   box(q,white,38*s,0,-231,2,14,5)
   box(q,white,38*s,0,-231,2,5,14)
  }
 }
}
function m95(q,f){
 if(f.frei){
  zoomfeld(f,'variable',true)
  zoomfeld(f,'scope',true)
  const p=mit(f,f.a.neu.bremse,'M95 · Kammerrahmen')
  for(const s of seiten){
   bevel(p,blau,0,34*s,37,99,9,79,4)
   for(const z of [8,38,69]){
    bevel(p,steel,55*s,0,z,10,72,13,4)
    for(const y of [-23,23])screw(p,s*60,y,z,4)
   }
  }
 }else{
  auflage(f,'pad',blau,-71,49,true)
  fassung(f,'variable',grau,20)
 }
}
