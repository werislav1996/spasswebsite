import {einlaeufe} from './einlaeufe.js'
import {hoehenweg} from './stuetzmauern.js'
import {hofkanten,durchgang} from './hofkanten.js'
import {aufgangBett,hausaufgaenge,hausgelaender} from './hausaufgaenge.js'
import {dornacker,dornackerBett} from './dornacker.js'
import {bahnbett} from './gleisplan.js'
import {freieDeckel} from './strassenbelag.js'
import {luzernAntritt,bahndamm,luzernDeck,luzernBau} from './luzernbruecke.js'
import {fahrprofil} from './fahrprofil.js'
import {mitteBett,mitteBoden} from './mittelperron.js'
import {westBett,westBoden,westBau} from './puwest.js'
import {puBett,puBoden,puOst} from './puost.js'
import {ribiBett,ribiBoden} from './ribizugang.js'
import {hangtritte} from './pfadbau.js'
import {bergpfade} from './bergpfade.js'
import {stufen,profil} from './ausfallstrassen.js'
import {bernStufen} from './bernstrasse.js'
import {luzernStufen} from './luzernstrasse.js'
import {luzernOstStufen,hanggaragen} from './luzernost.js'
import {bahnhofStufen} from './bahnhofwest.js'
import {ostStufen} from './bahnhofost.js'
import {terraceGround} from './westgaerten.js'
import {worksGrade} from './werkhof.js'
import {daehlenGrade} from './neubaugaerten.js'
import {garageGrade} from './eichenweg.js'
import {friloGrade} from './frilopark.js'
import {ahornGrade,ahornSteps,ahornRails} from './ahorn.js'
import {channelGrade} from './water.js'
import {bays,nearby,onBay,segments,carve,cutEdges} from './bays.js'
// Trottoirs und Inseln der amtlichen Vermessung vereinfacht
// © Amt für Geoinformation des Kantons Bern. Der Belag, die Höhen und
// die Ausrundungen an den Fussgängerstreifen sind für das Spiel modelliert.
import {bridgeLevel,bridgeRails,kerbHeight,sideGrade} from './crossings.js'
import {footpaths,footrails,stairBase} from './footbridges.js'
import {ostDeck,ostRails} from './oststeg.js'
import {westDecks,westRails,westGrade} from './westbruecken.js'
import {lochwehr,lochGrade} from './lochwehr.js'
import {holzplatz,durchlaesse,siloballen} from './waldwege.js'
import {roadMargins,shapeRoads,marginTiles,drawMargins} from './residentialways.js'
import {cutUnderpass,underpassFloor,underpass} from './langenthal.js'
import {stairBed,parkAccess,parkRails} from './oberdorfwege.js'
import {contains} from './ground.js'
import {ladenzeile,details} from './trottoirdetails.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
const edge=(x,z,u,v)=>[x,z,u,v].join('/')
const key=(x,z)=>Math.floor(x/32)*1024+Math.floor(z/32)
const limits=r=>{
  let l=Infinity,t=Infinity,b=-Infinity,h=-Infinity
  for(let i=0;i<r.length;i+=2){
    l=Math.min(l,r[i]);b=Math.max(b,r[i]);t=Math.min(t,r[i+1]);h=Math.max(h,r[i+1])
  }
  return [l,t,b,h]
}

// An der Bahnhofstrasse 42 liegen die Höhenwerte innerhalb des Hauses
// bis 2 m über dem Busplatz. Den Vorplatz bis unter den Sockel ziehen.
// Die Anker in der Fahrbahn bleiben auf der Höhe des Geländemodells.
function busLevel(height){
  const x0=-323,z0=-240,w=47,h=32,patch=new Float32Array(w*h)
  for(let i=0;i<w*h;i++){
    const x=x0+i%w,z=z0+Math.floor(i/w)
    const u=(x+307.1)*.97845+(z+220.87)*.20654
    const v=(x+307.1)*.20654-(z+220.87)*.97845
    const blend=smooth((u+8)/6)*smooth((20-u)/4)*smooth((v+5)/3)*smooth((17.8-v)/3)
    // Die westliche Einfahrt liegt beim Anschluss 28 cm tiefer.
    const approach=.28*smooth((2-u)/5)*smooth((v+2)/4)
    const old=height(x,z),pavement=-.82+.023*u-.06*v-approach
    patch[i]=old+blend*(Math.min(old,pavement)-old)
  }
  return sampler(height,x0,z0,w,h,patch)
}

// Die Höhendaten verschleifen die Stützmauer des Stadthauses mit der
// Fahrbahn. Den Fuss der Mauer aus der Längsneigung der Marktgasse bilden.
// Die Auftrittsflächen oben erhalten weiter unten eigene Höhen.
function streetLevel(height){
  const x0=56,z0=-196,w=180,h=105,patch=new Float32Array(w*h)
  for(let i=0;i<w*h;i++){
    const x=x0+i%w,z=z0+Math.floor(i/w)
    const v=z+176.8-(x-130.5)*.366
    const u=(x-133.49)*.94+(z+170.92)*.342
    const mix=smooth(v+.45)*smooth(6-v)*smooth(u+3)*smooth((60-u)/3)
    const grade=height(x,-177.34+(x-130.5)*.366)+.025*(v+.54)
    let y=height(x,z)
    y+=mix*(Math.min(y,grade)-y)
    if(u> -4&&u<24&&v>1&&v<24){
      const top=6.32
      y+=smooth(u+4)*smooth(24-u)*smooth(v-1)*smooth(24-v)*(Math.min(y,top)-y)
    }
    // Vor dem Hotel erfasst das Höhenraster die Vorstufe als Böschung.
    // Den Gehweg am Längsprofil der Fahrbahn ausrichten, mit leichtem
    // Quergefälle zur Granitrinne. Das Podest folgt separat weiter unten.
    if(x>124&&x<190){
      const a=(x-154.46)*.9413+(z+178.79)*.3376
      const b=-(x-154.46)*.3376+(z+178.79)*.9413
      const weight=smooth((a+26)/6)*smooth((36-a)/4)*smooth((b+1.6)/1.65)*smooth((5.5-b)/1.7)
      const pavement=6.008+.0325*a+.024*(4.35-b)
      y+=(pavement-y)*weight
    }
    // An der Kirche modelliert swissALTI den Absatz vor der Mauer als
    // Böschung bis auf die Fahrbahn. Strasse und Kirchhof getrennt aufbauen.
    if(x>=191&&x<229){
      const a=(x-196.75)*.9397+(z+161.26)*.342
      const b=(x-196.75)*.342-(z+161.26)*.9397
      const blend=smooth((a+4)/3)*smooth((31-a)/3)*smooth((b+5)/2)*smooth((10-b)/3)
      const road=7.303+.0128*a+.018*b
      y+=blend*(Math.min(y,road+1.25*smooth((b-3.11)/3.8))-y)
    }
    // Im ALTI-Raster ist bei Bahnhofstrasse 3a ein tiefer Einschnitt
    // unter dem Haus. Bis zum Glasvorbau die Vorplatzhöhe weiterführen.
    if(x>62&&x<85&&z> -191&&z< -179){
      const weight=smooth((x-62)/8)*smooth((85-x)/3)*smooth((z+191)/3)*smooth((-179-z)/5)
      y+=(4.935+.007*(x-73)-y)*weight
    }
    // Sockel am Abzweig zur Hofmattstrasse. Die seitliche Rampe bleibt frei.
    if(x>87&&x<104&&z> -190&&z< -180){
      const a=(x-100.51)*(-.9413)+(z+186.35)*.3376
      const b=-(x-100.51)*.3376-(z+186.35)*.9413
      const weight=smooth((a+2)/2)*smooth((13.1-a)/2)*smooth(b+1.2)*smooth((3.4-b)/1.8)
      y+=(5.343+.013*a-.036*b-y)*weight
    }
    // Am Brunnenplatz die Erhebung entlang der Sockel vom Belag trennen.
    if(x>164&&z> -134){
      const u=-(x-203.82)*.941-(z+113.59)*.339
      const v=(x-203.82)*.339-(z+113.59)*.941
      const weight=smooth((u+27)/3)*smooth((37-u)/3)*smooth(v+1.2)*smooth((3.2-v)/1.85)
      y+=(7.54-.0065*u-.019*v-y)*weight
    }
    patch[i]=y
  }
  return sampler(height,x0,z0,w,h,patch)
}

// Floraweg 5. Das 1-m-Raster zieht den seitlichen Hang quer durch die
// Haustür. Den schmalen Zugang vom Türmittelpunkt zum Fahrbahnrand mit
// dem Längsgefälle des Geländes führen. Seitlich in die Böschung übergehen.
function floraweg(height,sample){
  const patch=new Float32Array(14*13)
  const start=height(72.976,-429.498),end=height(78.88,-427.48)
  for(let i=0;i<patch.length;i++){
    const x=69+i%14,z=-435+Math.floor(i/14)
    const u=(x-72.976)*.32388-(z+429.498)*.94610
    const v=(x-72.976)*.94610+(z+429.498)*.32388
    const weight=smooth((3.28-Math.abs(u))/1.75)*smooth((v+2.32)/1.4)*smooth((6.1-v)/1.98)
    const y=height(x,z),grade=start+(end-start)*v/6.24+.014*u
    patch[i]=y+(grade-y)*weight
  }
  return sample(height,69,-435,14,13,patch)
}

function sampler(height,x0,z0,w,h,patch,step=1){
  const right=x0+(w-1)*step,bottom=z0+(h-1)*step
  return (x,z)=>{
    // In Weltkoordinaten entscheiden. Unmittelbar westlich von x=0
    // kann x-(-32) bereits auf 32 runden. Dann liegt der Punkt noch
    // im letzten Dreieck und gehört nicht ins unbearbeitete Gelände.
    if(x<x0||z<z0||x>=right||z>=bottom)return height(x,z)
    const dx=(x-x0)/step,dz=(z-z0)/step
    const j=Math.min(w-2,Math.floor(dx)),k=Math.min(h-2,Math.floor(dz)),i=j+k*w,a=dx-j,b=dz-k
    return a>b?patch[i]*(1-a)+patch[i+1]*(a-b)+patch[i+w+1]*b
      :patch[i]*(1-b)+patch[i+w]*(b-a)+patch[i+w+1]*a
  }
}

// Die Hausvorplätze gehören in der Vermessung zum Umschwung. Der Asphalt
// verläuft im Städtli bis an die Vorstufen, auf der Nordseite bis zur Mauer.
// Nur die hintere Kante ergänzen. Die Strassenkante bleibt unverändert.
function apron(ring){
  const r=ring.slice()
  const extend=(from,to,points)=>{
    const locate=([x,z])=>r.findIndex((a,i)=>!(i%2)&&a===x&&r[i+1]===z)
    const first=locate(from),last=locate(to)
    if(first>=0&&last>first)r.splice(first+2,last-first-2,...points)
  }
  extend([257.03,-139.34],[109.24,-193.18],[251,-144,224,-154,222,-162,201,-165,194,-165,181,-169,154,-180,127,-190,110,-195])
  extend([155.37,-165.15],[191.65,-151.96],[154.8,-162.9,177.5,-154.7,190.8,-149.7])
  extend([220.84,-141.27],[264.01,-125.62],[220,-139,261.4,-124.5])
  // Gepflästerte Vorzonen und Eingänge an der Bahnhofstrasse nach
  // SWISSIMAGE. Die privaten Grüninseln bei den Einfahrten bleiben offen.
  extend([-66.53,-191.01],[-192.36,-195.17],[-79.8,-191.1,-79.7,-193.3,-100.2,-192.8,
    -100.1,-191.14,-109,-190.89,-109.6,-192.3,-120,-192,-121,-194.5,
    -129,-194.5,-129.4,-189.2,-143.7,-191.5,-162.3,-193.54,-185.4,-196.86])
  extend([-91.04,-176.68],[-20.46,-181.99],[-88.4,-175.8,-72.1,-175.7,-58.9,-175.74,
    -38.1,-175.81,-21.43,-175.9])
  extend([-129.11,-177.26],[-108.01,-177.88],[-126.5,-177.4,-126.34,-171.81,-111.96,-172.44])
  extend([8.93,-184.21],[84,-188.41],[20,-184.9,20.5,-182.7,41.3,-182.1,59,-181,68,-185.33,
    79,-185.24,82,-185.5])
  return r
}

// Vorplatz am Reisezentrum. Die Lücke zwischen den beiden Abschnitten
// lässt die Kurzzeitparkfelder auf Fahrbahnhöhe.
const station=[
  [[-382.26,-230.57,-381.44,-230.09,-380.58,-229.69,-379.7,-229.36,-378.79,-229.1,
    -377.23,-228.79,-375.67,-228.53,-374.1,-228.31,-371.52,-228.05,-368.95,-227.76,
    -366.39,-227.43,-366,-231,-365,-233.5,-371.8,-235,-382.5,-234],10],
  [[-353.45,-225.16,-346,-223.67,-345.45,-229.66,-349,-232,-352.8,-232.4],1]
]

// Die beiden Fassaden teilen die Eckplatte. Die Stufen führen von Westen
// hinauf zur Galerie. Positive v weisen vom Stadthaus zur Marktgasse.
function gallery(add){
  const p=(u,v)=>[133.49+.9397*u+.342*v,-170.92+.342*u-.9397*v]
  function slab(l,r,b,t,y){
    add([...p(l,b),...p(l,t),...p(r,t),...p(r,b)],'stone',()=>y)
  }
  slab(-1.86,22.11,-.32,2.14,6.47)
  slab(-1.86,.16,-15.6,-.32,6.47)
  // Die zwei Natursteinabsätze vor Nr. 4 bis 10 folgen dem Gefälle.
  // Gegen die Apotheke läuft der untere am Fussgängerstreifen aus.
  function parade(l,r,b,t,offset){
    add([...p(l,b),...p(l,t),...p(r,t),...p(r,b)],'stone',
      (x,z)=>6.74+offset+.021*((x-133.49)*.9397+(z+170.92)*.342-22.11))
  }
  parade(22.11,58.96,-.18,2.07,0)
  parade(22.11,54.1,2.07,2.44,-.137)
  slab(21.71,22.11,.12,2.11,6.605)
  for(let i=0;i<4;i++)slab(-3.38+i*.38,-3+i*.38,-.57,2.14,5.83+i*.16)
  for(let i=0;i<3;i++)slab(-3+i*.38,-2.62+i*.38,-10.5,-7.7,5.99+i*.16)
}

// Gemeinsame Höhe des Hotelvorplatzes und der Türschwelle.
export const hotelFloor=7.015
export const hotelPoint=(u,v)=>[154.46+.9413*u-.3376*v,-178.79+.3376*u+.9413*v]
function entrance(add){
  const p=hotelPoint
  const place=(l,r,b,t,h)=>add([...p(l,b),...p(l,t),...p(r,t),...p(r,b)],'terrace',()=>h)
  place(.05,23.03,-.08,1.31,hotelFloor)
  // Durchgehende Schaufenstergalerie von 7a und 7b. Der östliche
  // Abschluss trifft das steigende Trottoir in Richtung Kirchhof.
  place(23.16,40.86,-.055,1.78,7.419)
  place(23.16,36.28,1.78,2.11,7.271)
  place(23.16,31.95,2.11,2.44,7.124)
  for(let j=0;j<4;j++)place(.95,4.07,1.31+j*.29,1.60+j*.29,hotelFloor-(j+1)*.158)
}

// Marktgasse 12 am Brunnen. Die Stufen laufen auf der Westseite
// durch. Auf der Marktgassenseite liegen sie nur vor dem Eingang.
export function cornerPoint(u,v){
  return [221.8+.9394*u-.3428*v,-138.84+.3428*u+.9394*v]
}
function corner(add){
  const p=cornerPoint
  function slab(l,r,b,t,y){
    add([...p(l,b),...p(l,t),...p(r,t),...p(r,b)],'stone',()=>y)
  }
  slab(-1.42,9.04,-1.42,.06,8.365)
  slab(-1.42,.09,.06,15.21,8.365)
  for(let i=0;i<4;i++){
    const a=1.42+.35*i,y=8.365-.153*(i+1)
    slab(-a-.35,-a,-1.42,15.21,y)
    slab(3.19,5.94,-a-.35,-a,y)
  }
}

// Die Kante zum Kirchhof läuft parallel zur amtlich vermessenen
// Trottoirhinterkante. Die beiden seitlichen Zugänge folgen SWISSIMAGE.
export const churchPoint=(u,v)=>[196.75+.9397*u+.342*v,-161.26+.342*u-.9397*v]
function churchyard(add){
  const p=churchPoint
  function slab(l,r,b,t,y){
    add([...p(l,b),...p(r,b),...p(r,t),...p(l,t)],'stone',()=>y)
  }
  slab(2.53,25,0,2.76,8.84)
  slab(0,27.94,2.76,9.5,8.84)
  for(let i=0;i<8;i++){
    slab(0,2.53,i*.345,(i+1)*.345,8.84-(8-i)*.161)
    slab(25,27.94,i*.345,(i+1)*.345,8.84-(8-i)*.122)
  }
}

// An den X-, Z- und Diagonallinien der ALTI-Dreiecke schneiden. So bleiben
// die Beläge in Steigungen auf dem Boden und folgen auch kurzen Absenkungen.
function tile(poly,out,level,a=0){
  for(;a<3;a++){
    const axis=a===0?p=>p[0]:a===1?p=>p[1]:p=>p[0]-p[1]
    const values=poly.map(axis),lo=Math.floor(Math.min(...values)+1e-7)+1,hi=Math.ceil(Math.max(...values)-1e-7)-1
    if(lo>hi)continue
    const cut=Math.floor((lo+hi)/2),left=[],right=[]
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length,u=values[i]-cut,v=values[j]-cut,p=poly[i],q=poly[j]
      if(u<=0)left.push(p)
      if(u>=0)right.push(p)
      if(u*v<0){
        const t=u/(u-v),r=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
        left.push(r);right.push(r)
      }
    }
    tile(left,out,level,a);tile(right,out,level,a)
    return
  }
  if(poly.length<3)return
  if(typeof out==='function')out=out(poly)
  const p=poly[0]
  for(let i=2;i<poly.length;i++){
    const b=poly[i-1],c=poly[i]
    if(Math.abs((b[0]-p[0])*(c[1]-p[1])-(c[0]-p[0])*(b[1]-p[1]))<1e-8)continue
    for(const [x,z] of [p,b,c])out.push(x,level(x,z),z)
  }
}

function quad(out,a,b,c,d){out.push(...a,...b,...d,...b,...c,...d)}

// Das Profil besteht aus der geschlossenen Stirnfläche, dem behauenen
// Randstein mit Fase und einer hellen, flacheren Rinne auf der Strassenseite.
function profile(out,base,level,a,b,front,start,end,step){
  const dx=b.x-a.x,dz=b.y-a.y,l=Math.hypot(dx,dz)
  if(l<.002)return
  const n=front ? Math.ceil(l)*2 : Math.ceil(l)
  function section(t){
    const x=a.x+t*dx,z=a.y+t*dz,y=level(x,z)
    // Gemeinsamer Gehrungsschnitt an Kurven und Ecken.
    const [u,v]=(t===0&&start)||(t===1&&end)||[dz/l,-dx/l]
    const p=(d,h)=>[x+d*u,h,z+d*v]
    if(step)return [p(0,y),p(.018,y-.012),p(.018,y-.064),p(0,y-.064),p(0,base(x,z)-.04)]
    if(!front)return [p(0,y),p(0,Math.min(y-.02,base(x,z)-.04))]
    const h=(d)=>base(x+d*u,z+d*v)
    return [p(-.205,h(-.205)+.008),p(-.035,h(-.035)+.012),
      p(-.033,base(x,z)-.022),p(-.033,y-.012),p(-.015,y+.008),
      p(.105,level(x+.105*u,z+.105*v)+.008),
      p(.105,level(x+.105*u,z+.105*v)-.018),
      p(-.225,h(-.225)+.004),p(-.225,h(-.225)-.031)]
  }
  let p=section(0)
  for(let j=1;j<=n;j++){
    const q=section(j/n)
    if(front){
      // Asphaltfuge zum flachen Stein und eine geschlossene Rückkante
      // an der Gehwegplatte. Das Profil bleibt auch bei Absenkungen dicht.
      quad(out.side,p[7],q[7],q[0],p[0])
      quad(out.side,p[8],q[8],q[7],p[7])
      quad(out.side,p[5],q[5],q[6],p[6])
      quad(out.gutter,p[0],q[0],q[1],p[1])
      quad(out.side,p[1],q[1],q[2],p[2])
      quad(out.side,p[2],q[2],q[3],p[3])
      quad(out.lip,p[3],q[3],q[4],p[4])
      quad(out.lip,p[4],q[4],q[5],p[5])
      // Schmale Fugen quer zur Rinne, ungefähr alle Meter.
      if(j%2===0&&l/n>.14){
        const seam=(i,d)=>[q[i][0]+d*dx/l,q[i][1]+.003,q[i][2]+d*dz/l]
        for(const [a,b] of [[0,1],[3,4],[4,5]])
          quad(out.side,seam(a,-.012),seam(a,0),seam(b,0),seam(b,-.012))
      }
    }else if(step){
      quad(out.gutter,p[0],q[0],q[1],p[1])
      quad(out.gutter,p[1],q[1],q[2],p[2])
      quad(out.side,p[2],q[2],q[3],p[3])
      quad(out.side,p[3],q[3],q[4],p[4])
    }else quad(out.side,p[0],q[0],q[1],p[1])
    p=q
  }
}

function meshes(model,base,part,cover){
  const {THREE}=model,{r,kind,level,front,lots}=part
  const step=kind==='betontritt'||kind==='stone'||kind==='terrace'
  const slab=kind==='betonsteg'||kind==='tunnel'||kind==='perron'||kind==='deck'||kind==='asphalt'||kind==='concrete'||kind==='bank'||kind==='forestpath'
  // Eine auf der Böschung liegende Betonplatte muss mit ihrer
  // Stirnseite auch auf der tieferen Seite in den Boden reichen.
  const thickness=kind==='concrete'?.24:.145
  const underside=slab?(x,z)=>level(x,z)-thickness:base
  const out={side:[],gutter:[],lip:[],top:[],drain:[],paving:[]},pts=[]
  const [l,t,b,h]=part.bounds
  const top=kind==='walk'&&b> -390&&l<274&&t< -121&&h> -226
    ? poly=>ladenzeile(poly)?out.paving:out.top
    : out.top
  for(let i=0;i<r.length;i+=2)pts.push(new THREE.Vector2(r[i],r[i+1]))
  for(const face of THREE.ShapeUtils.triangulateShape(pts,[])){
    const tri=face.map(i=>[pts[i].x,pts[i].y])
    if(step||slab)for(const [x,z] of tri)out.top.push(x,level(x,z),z)
    else for(const piece of carve([tri],lots))tile(piece,top,level)
  }
  const cuts=pts.map((b,i)=>{
    const prev=(i+pts.length-1)%pts.length
    if(!step&&(!front[prev]||!front[i]))return null
    const a=pts[prev],c=pts[(i+1)%pts.length]
    const u=b.clone().sub(a).normalize(),v=c.clone().sub(b).normalize()
    const scale=1+u.dot(v)
    return scale<.45?null:[(u.y+v.y)/scale,-(u.x+v.x)/scale]
  })
  for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length
    const run=(a,b)=>{
      profile(out,underside,level,a,b,front[i],a===pts[i]&&cuts[i],b===pts[j]&&cuts[j],step)
      if(kind==='walk'){
        details(out,part,base,cover,tile,a,b,front[i])
      }
    }
    if(!lots.length)run(pts[i],pts[j])
    else segments(pts[i],pts[j],lots.map(l=>l.ring),(x,z)=>!onBay(lots,x,z),run)
  }
  cutEdges(THREE,r,lots,(a,b)=>profile(out,base,level,a,b,true,null,null,false))
  const finishes={betonsteg:[0x999c96,4],tunnel:[0x938f87,51],betontritt:[0xb6b2a7,4],perron:[0x595d5e,47],bank:[0x75864b,4],forestpath:[0xab9d77,4],edge:[0xc6bb9c,37],asphalt:[0x414851,4],concrete:[0x8f8b82,4],deck:[0xadafa5,3],terrace:[0x9e7962,5],stone:[0xb8aa98,5],island:[0xbab3a2,3],
    walk:[0x90908b,4],station:[0xb7ad96,3]}
  return groupMeshes(model,kind,out,level.holz??finishes[kind])
}

function groupMeshes({THREE,material},kind,out,top){
  const group=new THREE.Group()
  const ink=kind==='Rinne'?
    [['side',0x77776b,0],['lip',0xb5b1a3,0],['gutter',0x969187,79],['drain',0x3e4140,78],['grit',0x958b76,41]]:
    [['top',...top],['paving',0xa8a397,5],['side',0x8a8173,0],['lip',0xe6e1d1,0],['gutter',0xbfbdb4,79],['drain',0x3e4140,78]]
  for(const [k,...colour] of ink){
    if(!out[k].length)continue
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(out[k],3))
    g.computeVertexNormals()
    const m=new THREE.Mesh(g,material(...colour))
    m.name='Trottoir '+kind+' '+k
    group.add(m)
  }
  return group
}

// Das Höhenraster glättet die Treppen zu Böschungen. Zwischen den
// Auftritten bleibt ein geneigtes Bett, am Fuss der Anschluss zum Hof.
function stufenbett(edits,height){
  function bed(x,z,dx,dz,left,right,start,end,level){
    const r=Math.ceil(Math.max(Math.abs(left),Math.abs(right))+end+1)
    for(let a=Math.floor(x-r);a<x+r;a++)for(let b=Math.floor(z-r);b<z+r;b++){
      const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
      if(u<left-1||u>right+1||v<start-1||v>end+1)continue
      const key=a*8192+b,old=edits.get(key)
      const y=height(a,b),base=old?y+(old.target-y)*old.weight:y
      const target=level(Math.max(start,Math.min(end,v)))
      if(target<base)edits.set(key,{a,b,weight:1,target})
    }
  }
  // Migros, Gartenaufgang gegenüber und der seitliche Lauf beim Nähcenter.
  bed(-525.34,-128.01,.989,.15,-5.97,-3.13,2.82,4.864,v=>Math.max(-2.014,-1.015-(v-2.82)*.534))
  bed(-531.97,-104.13,-.996,.086,-.65,.65,0,4.62,v=>Math.max(-1.756,-.012-v*.403))
  bed(289.99,-113.77,-.9393,-.343,-.99,.02,0,1.12,()=>8.19)
  bed(289.99,-113.77,-.9393,-.343,.02,12.75,0,.4,()=>8.349)
  bed(330.95,-129.77,.988,-.159,.05,12.24,0,.43,()=>6.694)
  bed(366.02,-122.59,-.978,.211,.01,4.49,0,2.35,v=>6.438-.136*v)
  bed(692.53,-133.76,-.983,.185,2.06,6.1,0,.73,()=>9.159)
  bed(755.71,-145.67,-.9825,.1865,0,10.32,0,.73,()=>10.514)
  bed(755.71,-145.67,-.9825,.1865,5.5,8.5,.73,.99,()=>10.406)
}

export function sidewalks(ways,height){
  height=channelGrade(ways,height)
  const cells=new Map(),parts=[],wiese={top:[],paving:[],side:[],lip:[],gutter:[],drain:[]}
  const {rise,driveways,lower}=kerbHeight(ways.cover)
  const level=(x,z)=>base(x,z)+rise(x,z)
  const parked=bays(ways.layers??[])
  // Gemeinsame Polygonkanten sind gegensinnig orientiert. Im separaten
  // Linienexport weichen einzelne Eckpunkte nach Rundung um 1 cm ab.
  const edges=new Set()
  for(const {type,rings} of ways.areas)if(type==='road')
    for(const r of rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)
      edges.add(edge(r[i],r[i+1],r[j],r[j+1]))
  function add(r,kind,surface=level,count=0){
    const bounds=limits(r),[l,t,b,h]=bounds,front=[]
    for(let i=0;i<r.length;i+=2){
      const j=(i+2)%r.length
      front.push(i<count*2||edges.has(edge(r[i],r[i+1],r[j],r[j+1])))
    }
    if(kind==='walk')driveways(r,front)
    const lots=kind==='walk'||kind==='station'?nearby(parked,bounds):[]
    const item={r,kind,bounds,front,level:surface,lots}
    // Die Kiestritte werden gemeinsam mit ihrem Holzrahmen gezeichnet.
    if(kind==='hangbank'){
      for(let i=0;i<r.length;i+=2)wiese.top.push(r[i],surface(r[i],r[i+1]),r[i+1])
    }else if(kind!=='kiestritt')parts.push(item)
    for(let x=Math.floor(l/32);x<=Math.floor(b/32);x++)
      for(let z=Math.floor(t/32);z<=Math.floor(h/32);z++){
        const id=x*1024+z
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push(item)
      }
  }
  for(const {type,rings} of ways.areas){
    if(type!=='walk'&&type!=='island')continue
    if(type==='island'&&contains(rings[0],-396.1,-225.7))continue // Kreisel in markings.js
    add(apron(luzernAntritt(rings[0])),type)
  }
  const terrain=streetLevel(busLevel(bridgeLevel(height,sampler)))
  const margins=roadMargins(ways)
  const changes=shapeRoads(ways,terrain,margins)
  fahrprofil(changes,terrain,ways.cover)
  worksGrade(changes,ways.cover)
  terraceGround(changes,ways.cover)
  westGrade(changes,terrain,ways.cover)
  lochGrade(changes,ways.cover)
  cutUnderpass(changes)
  stairBed(changes,terrain)
  ahornGrade(changes,terrain)
  friloGrade(changes,terrain)
  garageGrade(changes,terrain)
  daehlenGrade(changes)
  stufenbett(changes,terrain)
  hanggaragen(changes,terrain)
  profil(changes,terrain)
  ribiBett(changes,terrain)
  mitteBett(changes,terrain)
  bahnbett(ways,changes,terrain)
  westBett(changes,terrain)
  puBett(changes,terrain)
  bahndamm(changes,terrain)
  dornackerBett(changes,terrain)
  aufgangBett(changes,terrain,ways.cover)
  // Im 32-m-Raster von sideGrade liegt jedes Dreieck höchstens so hoch
  // wie sein höchster Eckpunkt. kerbHeight.rise addiert höchstens 11 cm.
  // Eigene Stufen und Stege werden stets gesondert geprüft.
  const obergrenze=new Map(),maxRise=.12
  function raster(f,x,z,w,h,patch,step=1){
    if(w===33&&h===33&&step===1&&x%32===0&&z%32===0){
      let hoch=-Infinity
      for(let i=0;i<patch.length;i++)hoch=Math.max(hoch,patch[i])
      obergrenze.set(key(x,z),hoch+maxRise)
    }else{
      for(let i=Math.floor(x/32);i<=Math.floor((x+(w-1)*step)/32);i++)
        for(let j=Math.floor(z/32);j<=Math.floor((z+(h-1)*step)/32);j++)obergrenze.delete(i*1024+j)
    }
    return sampler(f,x,z,w,h,patch,step)
  }
  const base=floraweg(stairBase(sideGrade(terrain,parts,ways.cover,raster,changes),raster),raster)
  // Alle Dreiecke der neuen Hangkante teilen sich ein Mesh.
  hoehenweg(add,base)
  parts.push({bounds:[277,-403,314,-384],stufen:wiese,farbe:[0x668046,4]})
  for(const [r,count] of station)add(r,'station',level,count)
  gallery(add)
  bahnhofStufen(add)
  entrance(add)
  corner(add)
  churchyard(add)
  footpaths(add)
  ribiBoden(add)
  mitteBoden(add)
  westBoden(add,base)
  puBoden(add,base)
  ostDeck(add)
  luzernDeck(add)
  westDecks(add)
  underpassFloor(add)
  parkAccess(add,base)
  ahornSteps(add)
  ostStufen(add)
  bernStufen(add)
  luzernStufen(add)
  luzernOstStufen(add)
  stufen(add)
  const eingang16a=dornacker(add,base)
  hausaufgaenge(add)
  const trittbau=hangtritte(add,base)
  // Ein gemeinsames Mesh je Lauf für die gewundenen Treppen.
  const waldstufen=bergpfade(ways,add,base,(r,out,farbe)=>{
    parts.push({bounds:limits(r),stufen:out,farbe})
  })
  function belag(x,z,y,area){
    if(area)for(const {r,level,lots} of area)if(contains(r,x,z)&&!onBay(lots,x,z))y=Math.max(y,level(x,z))
    return y
  }
  function standing(x,z){
    return belag(x,z,base(x,z),cells.get(key(x,z)))
  }
  const sonderflaechen=new Map()
  for(const [id,area] of cells){
    const sonder=area.filter(p=>p.level!==level)
    if(sonder.length)sonderflaechen.set(id,sonder)
  }
  let letzte,grenze,alle,sonder
  standing.hoeher=(x,z,y)=>{
    const id=key(x,z)
    if(id!==letzte){
      letzte=id
      grenze=obergrenze.get(id)??Infinity
      alle=cells.get(id)
      sonder=sonderflaechen.get(id)
    }
    if(y>grenze)return sonder!==undefined&&belag(x,z,-Infinity,sonder)>y
    const grund=base(x,z)
    return belag(x,z,grund,y>grund+maxRise?sonder:alle)>y
  }
  const zufahrten=hofkanten(ways,parts,margins,rise,lower,base,standing)
  function draw(model){
    model.basis=base
    if(model.kit&&model.ground){
      eingang16a(model)
      hausgelaender(model)
      trittbau(model)
      model.bergpfade=waldstufen(model)
      bridgeRails(model,base)
      footrails(model)
      westBau(model)
      puOst(model)
      ostRails(model)
      luzernBau(model)
      westRails(model)
      lochwehr(model,base)
      holzplatz(model,base)
      durchlaesse(model,base)
      siloballen(model,base)
      underpass(model)
      parkRails(model)
      ahornRails(model,base)
    }
    // Die Markierungsdreiecke entstehen nach den Gehwegflächen, aber
    // noch vor dem ersten Bild. Erst dann freie Schachtstandorte wählen.
    let lastX=Infinity,lastZ=Infinity,visibleParts
    return (x,z,luft)=>{
      if(!luft&&Math.abs(lastX-x)+Math.abs(lastZ-z)<6)return
      if(!visibleParts){
        const deckel=freieDeckel(ways.belag?.deckel??[],model.root,base,standing)
        const roste=einlaeufe(ways,parts,margins,model.root,base,standing)
        model.strasseneinlaeufe=roste
        const offen=model.ground?.valid?zufahrten.filter(e=>durchgang(e,model.ground)!==undefined):zufahrten
        visibleParts=parts.concat(marginTiles(margins,deckel.concat(offen,roste)))
      }
      lastX=luft?Infinity:x;lastZ=z
      for(const part of visibleParts){
        const [l,t,b,h]=part.bounds
        const dx=Math.max(0,l-x,x-b),dz=Math.max(0,t-z,z-h),d=dx*dx+dz*dz
        if(d<90*90&&!part.group){
          const bauen=()=>{
            part.group=part.stufen?groupMeshes(model,'Hangstufen',part.stufen,part.farbe):part.margins?
              groupMeshes(model,'Rinne',drawMargins(part.margins,base,tile,quad)):
              meshes(model,base,part,ways.cover)
            model.root.add(part.group)
          }
          if(!luft)bauen()
          else if(luft.stufe===2||d<luft.vorlauf**2)luft.merken(Math.sqrt(d)+90,bauen)
        }else if(d>114*114&&part.group){
          model.root.remove(part.group)
          for(const m of part.group.children)m.geometry.dispose()
          part.group=null
        }
      }
    }
  }
  // Keine Teleportation in den Bach oder Spaziergänge auf dem Wasser.
  // Bei den Fussgängerstegen ist das Bachbett unter dem Steg vermessen.
  function passable(x,z){
    if(ways.cover(x,z)!=='water')return true
    return cells.get(key(x,z))?.some(p=>(p.kind==='deck'||p.kind==='asphalt'||p.kind==='bank'||p.kind==='forestpath')&&contains(p.r,x,z))??false
  }
  return {base,height:standing,draw,passable,zufahrten}
}
