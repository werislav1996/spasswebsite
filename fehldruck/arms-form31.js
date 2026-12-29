// Profilierte Schulterstücke und Übergänge. Die Beschläge werden zusammen
// mit dem beweglichen Elternteil gebacken, nie in der Render-Schleife.
import {PI,K,coal,iron,wood,leather,barrel,box,rod,bevel,cyl,screw,facette} from './arms-mesh.js'
const seiten=[-1,1]
const graphit=0x353539,gruen=0x425441,blau=0x384655

// Abfolge achteckiger Querschnitte, von der Mündung zum Schützen.
export function form(p,c,querschnitte){
 const rand=[[-.68,1],[-1,.64],[-1,-.64],[-.68,-1],[.68,-1],[1,-.64],[1,.64],[.68,1]]
 let alt
 for(const [z,y,b,h] of querschnitte){
  const neu=rand.map(([x,v])=>[x*b,y+v*h,z])
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   if(alt)facette(p,c,alt[i],alt[j],neu[j],neu[i])
   else facette(p,c,[0,y,z],neu[j],neu[i])
  }
  alt=neu
 }
 const [z,y]=querschnitte.at(-1)
 for(let i=0;i<8;i++)facette(p,c,[0,y,z],alt[i],alt[(i+1)%8])
}

export function formSchaft(q,id,k,l){
 if(k==='fold'&&['striker','sg553','an94','spas'].includes(id)){
  const steg=id==='sg553',blech=id==='spas',strebe=id==='striker'
  const c=steg?gruen:strebe||blech?iron:blau
  bevel(q,coal,0,-7,5,54,43,31,8)
  for(const s of seiten){
   const x=19*s
   if(blech){
    // Der gelochte Faltschaft folgt mit seinem Haken dem Scharnier.
    box(q,iron,x,-8,l/2,8,34,l)
    for(let j=0;j<7;j++)cyl(q,K,s*23,-8,33+j*(l-57)/7,9,3,0,0,PI/2)
   }else{
    rod(q,c,[x,1,4],[x,2,l-6],steg?11:7)
    rod(q,c,[x,-13,9],[x,-64,l-6],steg?10:6)
    if(strebe)rod(q,iron,[x,-26,l*.25],[x,-1,l*.44],5)
    if(steg)rod(q,gruen,[x,-55,l-38],[x,1,l-40],8)
   }
   screw(q,27*s,-6,5,5)
   screw(q,26*s,-12,l-5,5)
  }
  if(blech){
   rod(q,coal,[0,-67,l],[0,-99,l-24],7)
   rod(q,coal,[0,-99,l-24],[0,-94,l-67],7)
  }else if(!strebe)form(q,c,[[21,1,22,10],[l*.43,4,25,14],[l-6,1,25,12]])
  if(id==='an94')form(q,blau,[[l*.49,-16,18,17],[l-34,-26,24,32],[l,-29,23,38]])
  bevel(q,coal,0,-31,l,54,100,21,8)
  for(let i=0;i<8;i++)box(q,K,0,7-i*11,l+11,49,6,5)
  return true
 }
 if(k==='factory'&&['benelli','mag58','aa12'].includes(id)){
  const m4=id==='benelli',mg=id==='mag58'
  const c=mg?gruen:coal
  if(m4){
   barrel(q,iron,0,l*.4,15,l*.83)
   barrel(q,coal,0,11,22,29)
   form(q,coal,[[l*.32,9,16,8],[l*.45,10,25,16],[l-22,9,27,14],[l,1,21,12]])
   form(q,graphit,[[l*.57,-3,21,14],[l-57,-12,24,23],[l,-35,26,48]])
   for(const s of seiten){
    rod(q,iron,[s*16,-16,l*.62],[s*16,-70,l],6)
    screw(q,s*25,-9,l*.73,5)
   }
  }else{
   form(q,c,mg?[[-11,-3,28,32],[51,1,24,28],[141,-6,27,38],[l,-32,31,61]]:
    [[-9,0,31,36],[49,2,30,34],[l-55,-14,32,49],[l,-21,31,57]])
   for(const s of seiten){
    for(let i=0;i<5;i++)box(q,mg?iron:blau,s*(mg?27:31),-6,85+i*14,4,32,6,-.31)
    screw(q,31*s,-21,l-22,5)
   }
   if(mg)bevel(q,coal,0,-66,l-8,33,47,42,8)
  }
  bevel(q,K,0,-31,l+4,58,111,18,7)
  for(let i=0;i<9;i++)box(q,iron,0,13-i*11,l+14,48,4,4)
  return true
 }
 return false
}

// Feststehendes Heck und die beiden offenen Rahmen der Präzisionsmodelle.
export function bullpup(a){
 const {body:b,id,neu:f}=a
 const sechs=id==='six12',holz=id==='wa2000',heck=f.heck
 const c=sechs?0xab936b:holz?wood:graphit
 form(b,c,[[6,39,25,13],[54,46,32,17],[heck-53,46,36,21],[heck-17,30,38,22]])
 if(sechs){
  for(const z of [58,167]){
   bevel(b,iron,0,-7,z,88,99,15,7)
   for(const s of seiten){
    bevel(b,c,s*41,-7,z,9,87,17,4)
    screw(b,s*46,12,z,4)
   }
  }
  // Unterseite offen lassen. Die Kassette wird als Ganzes entnommen.
  for(const s of seiten)rod(b,graphit,[s*41,36,57],[s*41,37,172],7)
 }else{
  for(const s of seiten){
   const x=s*(holz?36:42)
   bevel(b,iron,x,20,121,9,36,heck-34,4)
   for(const z of [39,181,heck-28])screw(b,x+s*5,19,z,4)
   rod(b,holz?wood:iron,[s*23,-87,13],[s*23,-41,66],holz?11:7)
   if(holz)for(let j=0;j<5;j++)box(b,leather,35*s,41+j*4,121,2,1.5,123,.018*j)
  }
 }
 bevel(b,K,0,-2,heck+6,sechs?67:79,107,12,4)
 for(let j=0;j<8;j++)box(b,iron,0,34-j*11,heck+13,sechs?61:72,4,4)
}
