// Die Griffprofile verwenden dieselbe Handachse wie die übrigen Schalen.
// Der Laufmantel, der Hahn und die Visierung bleiben an ihren Gelenken.
import {PI,K,coal,iron,steel,nickel,brass,red,wood,leather,group,box,barrel,cyl,rod,ring,bevel,screw,legend,facette} from './arms-mesh.js'
import {form} from './arms-form31.js'
const seiten=[-1,1],blau=0x354554

const griffe={
 c96:[0x884323,[[10,-2,16,16,24],[23,0,17,19,23],[35,3,16,17,18],[49,6,18,19,20],
   [67,9,21,21,23],[81,13,22,22,24],[97,17,21,22,23],[110,21,19,19,21],
   [117,23,17,16,18],[121,24,12,11,12]]],
 saa:[0x754027,[[12,-2,17,23,26],[26,0,19,20,27],[37,2,18,16,21],[53,5,17,17,19],
   [64,9,17,18,20],[78,13,18,21,22],[92,19,19,25,27],[105,25,20,31,33],
   [112,26,19,32,36],[115,26,16,28,33]]],
 lemat:[0x6a3821,[[9,-4,20,20,30],[24,0,20,20,29],[43,4,18,18,21],[61,10,18,20,22],
   [77,17,19,22,23],[94,28,20,25,28],[107,37,21,27,31],[114,40,19,27,29],
   [119,41,14,20,23]]],
 revolver:[wood,[[9,0,17,20,27],[25,4,18,23,28],[42,4,20,22,23],[61,5,20,22,24],
   [81,9,22,24,27],[96,14,23,28,33],[111,20,24,32,39],[120,22,24,34,42],[123,23,20,30,37]]],
 sw500:[0x272a2e,[[9,-1,22,21,34],[26,2,23,27,31],[39,4,21,23,26],[49,7,21,24,25],
   [57,8,22,28,26],[69,10,23,25,28],[77,11,23,29,30],[88,14,24,27,32],
   [99,15,25,32,34],[110,19,25,32,38],[119,22,23,33,36],[124,22,18,25,29]]],
 p08:[0x764128,[[7,-8,19,23,30],[21,-5,20,25,33],[35,-3,19,23,27],[56,4,19,22,24],
   [81,15,19,23,25],[101,24,19,23,27],[109,28,20,24,28],[112,29,17,22,25]]]
}

// Die Holzfasern, Rillen und Kanten wandern mit dem Ballen. Koordinaten
// der Linien liegen auf der ebenen Wange des jeweiligen Querschnitts.
export function kurzgriff(p,id,griffForm){
 const [c,profil]=griffe[id]
 griffForm(p,c,profil)
 const mauser=id==='c96',gummi=id==='sw500'
 for(const s of seiten){
  if(mauser||gummi||id==='p08'){
   const schritt=gummi?7:mauser?5:4
   for(let y=37;y<=106;y+=schritt){
    const i=profil.findIndex(q=>q[0]>=y)
    const [v,z,x,t,h]=profil[i-1],[w,z1,x1,t1,h1]=profil[i],k=(y-v)/(w-v)
    const b=x+(x1-x)*k,m=z+(z1-z)*k,d=Math.min(t+(t1-t)*k,h+(h1-h)*k)
    if(id==='p08'){
     for(const r of seiten)box(p,0x4c281e,s*19,-y,m,1,1,27,r*.48)
    }else box(p,gummi?K:0x4c281e,s*b,-y,m,1.7,gummi?3:1.6,d*1.23,gummi?.14:0)
   }
  }else{
   for(let j=-2;j<=2;j++){
    let vor
    for(const [i,[y,z,b,t,h]] of profil.entries()){
     if(y<25||i===profil.length-1)continue
     const p1=[s*b,-y,z+.21*j*(j<0?t:h)+1.2*Math.sin(i+j)]
     if(vor)rod(p,j===1?0xc6814e:0x4c281e,vor,p1,.61)
     vor=p1
    }
   }
  }
  if(id==='revolver'||gummi){
   cyl(p,gummi?iron:brass,s*21,-46,6,7,2,0,0,PI/2)
   cyl(p,gummi?coal:leather,s*22,-46,6,4.8,1,0,0,PI/2)
  }
  if(mauser)screw(p,22*s,-78,12,4)
  else if(id==='p08')screw(p,19*s,-76,16,3)
  else screw(p,(gummi?23:id==='revolver'?22:18)*s,-75,14,3)
 }
 if(mauser){
  cyl(p,iron,0,-120,23,9,7)
  ring(p,steel,0,-128,23,6,1.6,0,PI/2)
 }else if(id==='p08')griffForm(p,coal,[[109,28,19,24,28],[114,30,18,23,26]])
 else if(id==='saa'||id==='lemat'){
  // Rückenriemen und Bodenplatte umschliessen die Holzschalen.
  const r=profil.map(([y,z,,t,h])=>[y,z+h-2,7,3,5])
  griffForm(p,iron,r)
  const [y,z,,t,h]=profil.at(-1)
  griffForm(p,iron,[[y-2,z,16,t,h+2],[y+1,z,16,t,h+2],[y+3,z,14,t-1,h]])
  if(id==='lemat')ring(p,brass,0,-126,38,6,2,0,PI/2)
 }
}
export const eigenerGriff=id=>Object.hasOwn(griffe,id)

// Der tiefere Bogen der Single Action Army läuft vom Rahmen unter dem
// Zeigefinger hindurch bis in den vorderen Griffrücken.
export function kurzbuegel(g,id){
 const tief=id==='saa'||id==='lemat',z=id==='c96'?-51:-72
 const c=id==='saa'?0xb79b68:id==='revolver'||id==='sw500'?steel:iron
 const u=tief?-67:-60
 if(id==='c96'||id==='p08'||id==='lemat')bevel(g,iron,0,-20,-38,17,17,17,3)
 const weg=[[-17,z],[-31,z-1],[-42,z+1],[-51,z+5],[u+3,z+12],[u,z+21],
  [u,-26],[u+3,-18],[u+10,-12],[-41,-9],[-29,-4]]
 let alt
 for(const [i,[y,h]] of weg.entries()){
  const [ay,az]=weg[i-1]||weg[0],[by,bz]=weg[i+1]||weg.at(-1)
  const d=2.65/Math.hypot(by-ay,bz-az)
  const ecken=[[-6,1],[-6,-1],[6,-1],[6,1]].map(([x,s])=>[x,y+s*d*(bz-az),h-s*d*(by-ay)])
  if(alt)for(let j=0;j<4;j++){
   const k=(j+1)%4
   facette(g,c,alt[j],alt[k],ecken[k],ecken[j])
  }
  alt=ecken
 }
}

// Schmale Rampen und eine echte Kerbe statt eines breiten hohen Sockels.
// Die Visierlinie verläuft für alle Umbauten durch die alten Anker.
export function kurzvisier(a,hinten,vorn,vis){
 const {body,lauf,id,height}=a
 const q=group(body),p=group(lauf)
 q.name='Offene Visierung'
 group(q,0,vis,hinten).name='Kimme'
 group(p,0,vis,vorn).name='Korn'
 const y=height+5,kurz=id==='p08'||id==='c96'
 form(p,iron,[[vorn-6,y+2,4,4],[vorn-3,(y+vis-3)/2,4,(vis-y-3)/2],
  [vorn+2,(y+vis-3)/2,4,(vis-y-3)/2],[vorn+(kurz?10:15),y+4,5,6],[vorn+(kurz?15:20),y,5,4]])
 box(p,id==='revolver'||id==='sw500'?red:brass,0,vis-5,vorn+1,4,5,4)
 const grund=id==='lemat'?14:id==='sw500'?25:13
 form(q,iron,[[hinten-20,grund+1,8,4],[hinten-10,(vis+grund-15)/2,11,(vis-grund-15)/2],
  [hinten+5,(vis+grund-12)/2,12,(vis-grund-12)/2]])
 for(const s of seiten){
  bevel(q,coal,s*8,vis-8,hinten,7,15,9,2)
  barrel(q,nickel,vis-4,hinten+4.6,1.8,1,s*8)
 }
 return p
}

// Profil des beweglichen Hahns. Die Daumenplatte bleibt am Gelenk.
export function sporn(p,c,hoch=0){
 rod(p,c,[0,0,0],[0,13,4],7)
 rod(p,c,[0,12,4],[0,24+hoch,17],6)
 rod(p,c,[0,23+hoch,16],[0,27+hoch,31],4.6)
 for(let j=0;j<5;j++)box(p,steel,0,27+hoch+j,17+3.5*j,13,2,1.8,.26)
}

export function modell29(q,lauf){
 // Gerundeter Stossboden und die schmale Brücke über der Sechsertrommel.
 form(q,nickel,[[-54,-3,17,21],[-47,-3,21,29],[-35,-4,23,34],[-14,-3,22,34],
  [6,-2,21,32],[24,0,19,27],[36,3,16,19],[42,4,12,11]])
 form(q,steel,[[-145,24,13,5],[-132,28,15,8],[-118,32,16,5],[-54,32,16,5],
  [-33,28,18,9],[8,26,16,9],[29,24,11,6]])
 form(q,steel,[[-149,-9,12,15],[-138,-9,16,28],[-130,-14,16,26],[-119,-33,14,9],
  [-54,-35,15,7],[-38,-31,17,10],[-12,-25,19,10]])
 for(const s of seiten){
  screw(q,22*s,-16,-19,3)
  screw(q,21*s,11,5,3)
  bevel(q,iron,s*22,5,-24,5,14,23,2)
  for(let j=0;j<5;j++)box(q,nickel,s*25,5,-31+j*3,2,10,1,.21)
 }
 barrel(lauf,nickel,12,-208,14,150)
 barrel(lauf,steel,12,-279,14.5,9)
 barrel(lauf,K,12,-283,10,3)
 ring(lauf,nickel,0,12,-284,11,1.5)
 bevel(lauf,steel,0,25,-207,14,7,142,2)
 barrel(lauf,steel,-9,-166,9,72)
 barrel(lauf,iron,-9,-220,5,41)
 barrel(lauf,nickel,-9,-235,7,14)
 legend(lauf,'MODEL 29',-14.25,12,-204,59,9,-PI/2,0,'#312d2a')
}

export function modell500(b,p){
 form(b,steel,[[-22,1,19,27],[-15,1,25,38],[-3,1,26,41],[19,-1,24,37],
  [31,1,21,31],[41,2,15,20]])
 form(b,nickel,[[-130,27,17,9],[-110,36,19,10],[-96,41,18,6],[-21,41,18,6],
  [-7,36,20,11],[22,31,19,12],[34,31,16,9]])
 form(b,iron,[[-128,1,17,21],[-115,-1,21,35],[-100,-6,20,37],[-87,-36,17,8],
  [-23,-37,16,7],[-11,-31,20,11],[13,-25,18,9]])
 form(p,steel,[[-294,12,17,20],[-286,8,21,28],[-244,7,21,30],[-209,8,19,29],
  [-156,9,20,28],[-129,8,22,31],[-115,8,20,27]])
 bevel(p,nickel,0,37,-205,21,5,174,2)
 for(const s of seiten){
  for(let j=0;j<4;j++)box(p,coal,s*21,15,-279+11*j,2,16,6,.25)
  bevel(p,iron,s*19,-8,-183,5,13,86,2)
  screw(b,s*24,-12,2,4)
  screw(b,s*23,10,23,3)
 }
}

export function singleAction(q){
 form(q,blau,[[-34,0,17,20],[-27,-1,20,28],[-17,-1,21,31],[0,-1,20,30],[23,2,17,22],[35,7,13,13]])
 form(q,iron,[[-113,22,13,6],[-98,28,14,7],[-88,31,13,5],[-39,31,13,5],
  [-20,27,14,8],[8,26,13,7],[23,24,10,6]])
 form(q,blau,[[-111,2,11,12],[-103,0,15,23],[-96,-5,14,26],[-88,-26,12,6],
  [-34,-27,13,6],[-16,-24,16,10],[3,-22,17,8]])
 for(const s of seiten){
  cyl(q,steel,s*19,1,-21,13,5,0,0,PI/2)
  screw(q,s*21,2,-15,3)
  screw(q,s*18,-7,11,3)
 }
 barrel(q,iron,-1,-155,6,97,10)
 barrel(q,steel,-1,-201,7,7,10)
 bevel(q,iron,6,6,-154,10,11,98,2)
}

export function mauser(q,z){
 form(q,coal,[[-139,14,12,12],[-126,12,15,15],[-114,6,18,20],[-89,5,18,21],
  [-43,5,18,21],[9,3,18,24],[31,5,17,21],[44,10,13,13]])
 barrel(q,iron,15,-136,13,17)
 bevel(q,iron,0,-28,z,36,84,63,5)
 // Beide seitlichen Befestigungsschrauben sitzen am umlaufenden Rand.
 bevel(q,iron,0,-19,z-1,39,11,67,2)
 for(const s of seiten){
  bevel(q,coal,18*s,-29,z,4,58,49,2)
  bevel(q,iron,20*s,-29,z,2,50,41,1)
  bevel(q,coal,18*s,7,-7,3,17,59,1)
  rod(q,steel,[s*19,14,-37],[s*19,14,21],1)
  screw(q,19*s,0,23,3)
 }
}
