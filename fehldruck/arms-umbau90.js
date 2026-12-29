// Die Karabinergriffe sind eigene Anker für die Stützhand. Am Schlitten,
// Kniegelenk und Trommelkran bleibt jeweils die Bewegungsbahn frei.
import {K,coal,iron,steel,wood,leather,brass,bevel,box,rod,screw,barrel} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'
import {heck90} from './werkstatt-90.js'
import {bullpupEnde} from './arms-rahmen.js'

const seiten=[-1,1],blau=0x384655,oliv=0x596143,nuss=0x734125
function schuh(p,a,y,z){
 // Die seitliche Leuchte wandert zusammen mit dem Lichtschuh auf die
 // jeweils freie Seite, auch am gespiegelten Modell.
 const x=34*a.side
 bevel(p,iron,x,y,z,24,17,41,5)
 bevel(p,steel,x+6*a.side,y-8,z,17,6,35,2)
}

function spanten(p,a){
 bevel(p,coal,0,-17,-67,51,17,146,5)
 bevel(p,blau,0,-29,21,55,21,46,6)
 for(const s of seiten){
  bevel(p,blau,s*34,11,-49,10,14,173,4)
  bevel(p,steel,s*34,-10,-50,11,8,175,3)
  for(const z of [-126,-92,-56,-20,26]){
   rod(p,iron,[s*34,14,z],[s*33,-18,z+7],6)
   screw(p,s*40,10,z,3.5)
  }
  bevel(p,iron,s*27,-16,-112,18,13,53,4)
  bevel(p,iron,s*27,-20,20,18,18,47,5)
 }
 schuh(p,a,-20,-102)
 const q=p.griff80=teil(p,'Rahmengriff',0,-37,-100)
 bevel(q,iron,0,10,0,42,24,44,6)
 bevel(q,blau,0,-24,0,34,63,33,8)
 for(let i=0;i<5;i++)bevel(q,coal,0,-7-i*10,0,38,5,37,2)
 bevel(q,iron,0,-56,0,41,11,39,4)
}

function gabel(p){
 // Der Steg über der Trommel reicht vom Laufansatz bis zum Hahn.
 // Der untere Gabelarm endet vor der Trommel statt an der Abzugshand.
 form(p,iron,[[-16,-2,25,36],[-10,-1,27,45],[18,-3,27,45],[24,-8,26,34],[26,-17,25,22],[38,-20,23,22],[44,-23,21,18]])
 bevel(p,coal,0,44,-80,34,10,145,4)
 barrel(p,iron,19,-110,13,18)
 bevel(p,iron,0,25,-158,35,34,26,7)
 bevel(p,coal,0,-19,-199,43,19,96,6)
 for(const s of seiten){
  const x=21*s
  rod(p,steel,[x,17,-244],[x,-35,-214],6)
  rod(p,iron,[x,-34,-214],[x,19,-158],7)
  for(const z of [-241,-164])screw(p,26*s,14,z,4)
  bevel(p,iron,s*16,44,-69,7,10,118,3)
  bevel(p,iron,s*16,9,24,16,47,29,5)
  screw(p,27*s,14,13,6)
 }
 const q=p.griff80=teil(p,'Rahmengriff',0,-38,-211)
 bevel(q,coal,0,8,0,49,18,45,5)
 for(const s of seiten)rod(q,iron,[0,3,s*14],[0,-54,s*10],11)
 bevel(q,iron,0,-55,0,37,9,40,4)
 for(let j=0;j<4;j++)bevel(q,leather,0,-13-j*9,0,32,7,40,3)
}

function langholz(p,a){
 form(p,nuss,[[-151,-8,17,11],[-141,-11,26,16],[-92,-14,28,18],[-61,-11,24,16],[-15,-12,21,13],[37,-13,21,16]])
 for(const s of seiten){
  const x=s*21
  rod(p,iron,[x,3,-142],[x,3,-54],5)
  rod(p,wood,[x,-7,-129],[x,-12,-20],4)
  bevel(p,iron,x,-13,15,8,24,49,3)
  screw(p,s*25,-13,8,4)
  screw(p,s*25,-13,30,4)
 }
 for(const z of [-137,-80])bevel(p,brass,0,-12,z,56,37,7,3)
 schuh(p,a,-10,-82)
 const q=p.griff80=teil(p,'Rahmengriff',0,-34,-109)
 bevel(q,iron,0,5,0,40,13,44,4)
 bevel(q,wood,0,-27,0,35,61,39,8)
 for(const s of seiten){
  for(let j=0;j<4;j++)box(q,nuss,s*17,-18-6*j,0,4,3,28,.22)
  for(const y of [-8,-46])screw(q,s*18,y,0,3)
 }
 bevel(q,brass,0,-57,0,38,6,41,2)
}

function keilheck(p){
 // Freie Bahn oberhalb des Systems für das waagerechte Magazin.
 form(p,blau,[[-266,-5,28,24],[-242,-8,34,29],[-155,-7,34,28],[68,-6,33,27],[154,-7,34,28],[201,-24,35,45]])
 for(const s of seiten)bevel(p,iron,s*21,22,-12,13,14,275,3)
 bevel(p,coal,0,66,-226,48,17,107,6)
 form(p,iron,[[-259,33,20,27],[-241,38,23,32],[-206,38,19,30],[-186,34,16,30]])
 bevel(p,coal,0,-47,-213,49,71,51,13)
 for(const s of seiten){
  const x=s*20
  rod(p,blau,[x,-66,-214],[x,-94,-169],10)
  rod(p,blau,[x,-94,-169],[x,-91,-3],10)
  rod(p,iron,[x,-91,-118],[x,-29,-102],9)
  bevel(p,iron,s*32,-16,19,8,11,223,4)
  for(const z of [-226,-112,106,182])screw(p,33*s,-14,z,5)
  for(let j=0;j<5;j++)box(p,coal,s*34,-3,131+12*j,5,30,5,-.32)
 }
 bevel(p,coal,0,-24,197,72,91,15,7)
}

function rippenwiege(p){
 form(p,oliv,[[-257,-5,28,28],[-220,-7,33,31],[-130,-1,34,32],[-44,-2,33,30],[68,1,34,31],[174,1,34,31],[207,5,30,25]])
 bevel(p,coal,0,72,-62,43,21,191,7)
 form(p,iron,[[-133,39,20,22],[-117,46,21,24],[-86,42,16,26],[-69,33,14,19]])
 bevel(p,iron,0,45,12,33,48,19,5)
 bevel(p,coal,0,-31,137,61,17,81,6)
 bevel(p,oliv,0,34,170,66,23,225,8)
 bevel(p,iron,0,-24,224,56,15,120,5)
 bevel(p,oliv,0,0,278,63,89,22,8)
 for(const s of seiten){
  const x=26*s
  for(let j=0;j<3;j++)rod(p,iron,[x,-24,181+33*j],[x,30,206+33*j],6)
  for(let j=0;j<4;j++)box(p,iron,s*33,0,-212+16*j,6,30,6,.32)
  rod(p,oliv,[x*.64,-27,-118],[x*.64,-108,-68],10)
  rod(p,oliv,[x*.64,-108,-68],[x*.64,-100,5],10)
  for(const z of [-143,36,183,278])screw(p,s*32,1,z,5)
 }
}

function bogenheck(p){
 form(p,coal,[[-286,0,31,27],[-254,-5,36,33],[-139,-4,33,35],[-57,-1,32,32],[96,1,34,30],[181,4,35,31],[213,7,32,23]])
 bevel(p,iron,0,-31,128,58,20,75,5)
 bevel(p,iron,0,76,-91,37,16,315,6)
 bevel(p,coal,0,-16,254,57,15,180,6)
 bevel(p,coal,0,8,334,69,96,29,9)
 for(const s of seiten){
  const x=s*22
  rod(p,iron,[x,24,-256],[x,77,-224],9)
  rod(p,iron,[x,77,49],[x,23,92],10)
  const bogen=[[28,130],[50,186],[57,241],[53,293],[25,338]]
  for(let j=1;j<bogen.length;j++)rod(p,iron,[x,...bogen[j-1]],[x,...bogen[j]],11)
  rod(p,coal,[x,-17,217],[x,48,244],8)
  bevel(p,iron,s*34,-13,-186,9,21,148,4)
  for(let j=0;j<7;j++)box(p,K,s*38,-12,-239+17*j,4,19,7,.14)
  for(const z of [-251,-120,45,181,330])screw(p,34*s,-11,z,5)
 }
}

function stegheck(p,id){
 const holz=id==='chauchat',z=heck90[id],ende=bullpupEnde(id)
 const c=holz?nuss:blau,w=holz?68:58
 bevel(p,iron,0,5,-71,w,55,245,9)
 bevel(p,c,0,3,z,w,57,112,9)
 bevel(p,coal,0,30,(ende-22)/2,w-8,12,ende+32,4)
 bevel(p,iron,0,-13,(ende+16)/2,w-6,16,ende,5)
 bevel(p,iron,0,6,ende-7,w+4,66,18,6)
 for(const s of seiten){
  const x=s*(w/2-7)
  const n=holz?4:2
  for(let j=0;j<n;j++){
   const mitte=46+(z-97)/n*j
   rod(p,c,[x,-14,mitte],[x,28,mitte+28],6)
  }
  for(const v of [-167,-38,z-39,z+40])screw(p,w/2*s,0,v,4)
 }
 if(holz){
  // Holzschalen liegen unter dem langen, vom Zweibein gefassten Lauf.
  barrel(p,iron,17,-411,23,500)
  form(p,wood,[[-457,-9,21,15],[-401,-12,28,24],[-263,-11,31,27],[-182,-7,28,21],[-133,-6,31,23]])
  for(const v of [-429,-216]){
   bevel(p,iron,0,-6,v,65,58,13,5)
   for(const s of seiten)screw(p,s*33,-13,v,4)
  }
  for(let j=0;j<5;j++)barrel(p,coal,17,-458-45*j,25,11)
 }else{
  barrel(p,iron,13,-293,22,282)
  for(const s of seiten){
   for(const y of [-9,34])bevel(p,blau,s*19,y,-288,18,12,270,4)
   for(let j=0;j<9;j++)box(p,blau,s*23,11,-410+30*j,11,47,11,.18)
  }
  for(const v of [-419,-162])barrel(p,coal,13,v,31,14)
  bevel(p,wood,0,-20,-258,54,26,141,7)
 }
}

export function bau90(p,a){
 switch(a.id){
 case 'compact':return spanten(p,a)
 case 'sw500':return gabel(p)
 case 'p08':return langholz(p,a)
 case 'p90':return keilheck(p)
 case 'aug':return rippenwiege(p)
 case 'famas':return bogenheck(p)
 default:return stegheck(p,a.id)
 }
}

export function anschlag90(p,k,l){
 const kalt=k==='kappe90'||k==='spange90'||k==='flach90'
 const y=k==='kappe90'?-24:k==='brett90'?-22:k==='draht90'?-7:0
 const breite=kalt?62:39,hoehe=kalt?88:74
 bevel(p,iron,0,y,2,breite,kalt?72:37,23,6)
 if(k==='joch90'){
  // Der Zapfen reicht zwischen den Griffschalen bis an den Griffrahmen.
  bevel(p,blau,0,y+5,-14,32,26,28,5)
  for(const s of seiten)screw(p,s*17,y+4,-16,3)
 }
 if(k==='brett90'){
  form(p,wood,[[0,-1,18,18],[39,-2,16,17],[97,-9,14,24],[l-13,-21,19,42]])
  bevel(p,brass,0,-1,13,41,42,15,4)
  bevel(p,nuss,0,10,120,38,17,117,6)
  for(const s of seiten){
   for(let j=0;j<3;j++)rod(p,nuss,[15*s,-6*j,93],[19*s,-8*j-9,l-15],1.8)
   screw(p,20*s,-15,l-21,4)
  }
 }else if(k==='kappe90'){
  form(p,blau,[[0,y,33,42],[l-17,y-4,31,40],[l-7,y,31,43]])
  for(const s of seiten)for(let i=0;i<3;i++)box(p,iron,s*32,y,14+10*i,6,50,5,.18)
 }else if(k==='flach90'){
  bevel(p,coal,0,2,l/2,65,84,l,11)
  for(const s of seiten)for(let j=-2;j<=2;j++)box(p,steel,32*s,j*10,26,4,3,39)
 }else{
  const draht=k==='draht90',aug=k==='spange90'
  for(const s of seiten){
   const x=(aug?22:14)*s,r=draht?4:7
   rod(p,iron,[x,y+11,0],[x,y+30,aug?22:61],r)
   rod(p,iron,[x,y+30,aug?22:61],[x,y+28,l-8],r)
   rod(p,steel,[x,y-10,0],[x,y-31,l-8],r)
   if(draht)rod(p,iron,[x,y+29,l-7],[x,y-20,.54*l],r)
   if(k==='joch90')rod(p,iron,[x,y+26,82],[x,y-28,l-9],r)
  }
  if(!draht)bevel(p,aug?oliv:leather,0,34,l*.57,breite+5,19,l*.71,6)
 }
 bevel(p,coal,0,y,l-9,breite,hoehe,18,6)
 for(let j=-3;j<=3;j++)bevel(p,iron,0,y+j*10,l,breite-8,5,5,2)
}
