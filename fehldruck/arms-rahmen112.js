// Die zwölf neuen Modelle behalten die Gelenke der Serie. Aufsätze der
// kippbaren Blöcke bekommen einen eigenen Elternknoten am bewegten Teil.
import {coal,iron,steel,wood,leather,brass,box,barrel,rod,bevel,screw,group,bake} from './arms-mesh.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],blau=0x46586b,oliv=0x546146,nuss=0x74422a
// Wange mit versenkten Befestigungen. v und h sind die beiden Z-Kanten.
function wange(p,c,x,y,v,h,breite,hoehe){
 bevel(p,c,x,y,(v+h)/2,breite,hoehe,h-v,Math.min(6,breite*.42))
 for(const z of [v+8,h-8])screw(p,x+Math.sign(x)*breite/2,y,z,3)
}
function gitter(p,c,x,y,v,h,b,n){
 const d=(h-v)/n
 for(const i of seiten)rod(p,c,[x,y+i*b,v],[x,y+i*b,h],5)
 for(let j=0;j<n;j++){
  const z=v+j*d,a=j%2?-b:b
  rod(p,c,[x,y+a,z],[x,y-a,z+d],4.4)
  if(j%2===0)screw(p,x+Math.sign(x)*4,y+a,z,3)
 }
}
function lamellen(p,c,x,y,v,h,hoehe,n,neigung=.32){
 const d=(h-v)/n
 for(let i=0;i<n;i++)box(p,c,x,y,v+d*(i+.5),5,hoehe,Math.min(11,d*.5),neigung)
}
// Nur die Seitenflächen der Griffzone weichen den später gewählten
// Vorderschäften. Die Muffen am Ende der Schale bleiben sichtbar.
function front(q){
 const p=q.kitWangen=group(q)
 p.name='Gehäuse · Vorderteil'
 return p
}
function mitnahme(q,parent,name){
 const p=q.gelenkTeil=group(parent)
 p.name=name
 return p
}

function derringer(q,m,f,a){
 const p=mitnahme(q,a.neu.block,'Vierlauf · Kippwangen')
 for(const s of seiten){
  if(f){
   // Der Bügel geht seitlich am offenen Block und am Abzug vorbei.
   rod(q,blau,[s*24,-2,-37],[s*24,-41,22],5)
   rod(q,iron,[s*24,-41,22],[s*18,12,27],5)
   wange(p,blau,s*24,8,-106,-49,8,24)
   lamellen(p,iron,s*28,16,-103,-53,20,4)
  }else if(m){
   gitter(p,iron,s*25,11,-104,-48,10,3)
   wange(q,blau,s*20,8,-35,26,9,28)
  }else{
   wange(q,nuss,s*21,-3,-38,21,8,24)
   wange(p,steel,s*22,11,-99,-47,6,14)
  }
 }
 if(f)bevel(q,coal,0,-15,31,57,45,22,7)
 if(m)bevel(p,iron,0,27,-102,52,16,9,4)
}
function martini(q,m,f){
 const p=front(q)
 if(f){
  for(const s of seiten){
   gitter(p,blau,s*27,-13,-569,-177,23,8)
   wange(q,iron,s*26,-11,-172,-22,9,23)
   rod(q,steel,[s*27,-13,-46],[s*21,-35,91],4)
  }
  bevel(p,iron,0,-36,-365,57,10,404,4)
  bevel(q,coal,0,3,-574,59,76,19,10)
 }else if(m){
  form(p,coal,[[-547,-12,24,15],[-511,-9,34,26],[-269,-9,35,30],[-176,-4,27,22]])
  for(const s of seiten){
   wange(p,blau,s*33,-9,-504,-247,9,39)
   lamellen(p,coal,s*38,-10,-484,-263,23,12,-.21)
   wange(q,iron,s*26,8,-145,21,7,30)
  }
  bevel(p,steel,0,-38,-366,35,9,220,4)
 }else{
  form(p,wood,[[-666,-6,20,18],[-523,-7,27,26],[-192,-6,28,30],[-147,-3,26,20]])
  for(const s of seiten)wange(p,leather,s*27,-8,-466,-206,6,14)
  for(const z of [-605,-170])bevel(q,iron,0,1,z,58,63,18,11)
  for(const s of seiten)screw(q,30*s,1,-170,5)
 }
}
function dreifach(q,m,f){
 const p=front(q)
 if(f){
  for(const s of seiten){
   // Aussenflügel, der seitliche Spannknopf hat seinen eigenen Schlitz.
   rod(q,iron,[s*47,25,-363],[s*46,32,-75],7)
   rod(q,blau,[s*49,-23,-162],[s*47,32,-73],6)
   rod(q,blau,[s*47,32,-73],[s*48,39,180],6)
   gitter(q,iron,s*47,-19,12,193,11,5)
   for(let j=0;j<4;j++)wange(p,blau,s*(46+j),-19+j*10,-347+j*24,-131+j*23,8,10)
  }
 }else if(m){
  for(const s of seiten){
   wange(p,oliv,46*s,0,-365,-159,12,61)
   lamellen(p,coal,52*s,1,-348,-175,44,10)
   for(const z of [-159,-17])rod(q,oliv,[s*42,18,z],[s*18,58,z+14],8)
   wange(q,oliv,s*45,-16,25,214,13,24)
  }
  bevel(q,coal,0,58,-72,48,15,161,4)
 }else{
  for(const z of [-393,-166])bevel(q,iron,0,6,z,96,75,14,11)
  for(const s of seiten)for(let j=0;j<3;j++)
   wange(p,nuss,s*46,j*19-19,-365,-171,9,17)
 }
}
function lemat(q,m,f){
 for(const s of seiten){
  if(f){
   gitter(q,blau,s*22,-5,-225,-123,21,4)
   rod(q,iron,[s*21,-26,-126],[s*19,-17,-114],6)
   wange(q,blau,s*22,11,-25,22,11,24)
  }else if(m){
   for(const y of [-8,29])wange(q,blau,s*16,y,-211,-117,12,23)
   for(const z of [-201,-169,-137])rod(q,iron,[s*20,-12,z],[s*20,36,z],4)
   wange(q,coal,s*26,4,-26,13,9,28)
  }else{
   rod(q,brass,[s*19,21,-124],[s*16,44,-101],4)
   rod(q,brass,[s*16,44,-101],[s*16,45,-32],4)
   rod(q,brass,[s*16,45,-32],[s*21,16,-11],4)
   wange(q,nuss,s*23,-4,-25,22,8,33)
  }
 }
 if(f)bevel(q,iron,0,8,-221,48,61,12,8)
}
function gyrojet(q,m,f){
 for(const s of seiten){
  if(f){
   rod(q,iron,[s*22,12,-188],[s*24,-35,-116],6)
   rod(q,blau,[s*24,-35,-116],[s*24,-22,29],7)
   gitter(q,iron,s*22,6,-160,28,22,6)
  }else if(m){
   wange(q,blau,s*19,14,-200,-46,9,37)
   lamellen(q,iron,s*24,16,-186,-83,39,9,-.21)
   wange(q,coal,s*21,0,-42,31,7,17)
  }else{
   for(const y of [2,31])wange(q,steel,s*19,y,-190,-99,6,9)
   rod(q,iron,[s*21,-16,-86],[s*21,17,-53],4)
  }
 }
 if(f)bevel(q,blau,0,12,-180,54,51,19,6)
}
function werfer(q,m,f){
 for(const s of seiten){
  if(f){
   gitter(q,blau,s*37,0,-165,38,25,4)
   for(const z of [-146,-17]){
    rod(q,iron,[s*37,22,z],[s*27,59,z+20],7)
    wange(q,oliv,s*35,43,z-12,z+26,8,23)
   }
  }else if(m){
   wange(q,oliv,s*34,10,-161,43,12,53)
   lamellen(q,coal,s*41,10,-146,-35,40,6,-.24)
   wange(q,iron,s*26,47,-147,-21,11,26)
  }else{
   wange(q,blau,s*30,36,-285,-45,12,18)
   for(const z of [-268,-169,-64])rod(q,steel,[s*31,32,z],[s*21,64,z],6)
  }
 }
 if(m)bevel(q,iron,0,4,-161,79,69,16,9)
}
function fg42(q,m,f){
 const p=front(q)
 if(f){
  for(const s of seiten){
   gitter(p,blau,s*34,-5,-486,-202,29,7)
   rod(q,steel,[s*21,23,-196],[s*18,44,-147],5)
  }
  bevel(q,iron,0,2,-486,73,76,19,10)
  bevel(q,iron,0,43,-98,39,12,158,4)
 }else if(m){
  for(const s of seiten){
   wange(p,iron,34*s,-6,-439,-202,13,58)
   lamellen(p,coal,41*s,-7,-418,-227,33,12,.31)
   wange(q,blau,32*s,-10,-65,31,9,26)
  }
  bevel(q,iron,0,3,-442,73,82,13,8)
 }else{
  for(const s of seiten){
   for(const y of [-18,6])wange(p,nuss,s*31,y,-421,-236,11,22)
   wange(q,steel,s*28,-15,-65,32,12,14)
  }
  for(const z of [-425,-212])bevel(q,iron,0,-5,z,73,69,16,10)
 }
}
function schwer(q,m,f){
 const p=front(q)
 for(const s of seiten){
  if(f){
   gitter(p,iron,s*37,-5,-353,-152,24,5)
   rod(q,oliv,[s*36,6,-154],[s*28,61,-61],8)
   rod(q,oliv,[s*28,61,-61],[s*30,38,152],7)
   wange(q,oliv,s*36,-21,31,212,12,22)
  }else if(m){
   wange(p,coal,s*35,1,-342,-182,13,62)
   lamellen(p,blau,s*43,2,-329,-201,45,8,-.34)
   wange(q,blau,s*35,30,72,215,14,23)
  }else{
   wange(q,iron,s*35,-17,34,211,14,15)
   wange(q,iron,s*34,30,34,211,12,14)
  }
 }
 if(!m&&!f)form(p,oliv,[[-394,7,28,29],[-349,2,38,38],[-172,2,39,38],[-114,4,34,33]])
 bevel(q,coal,0,6,m?-354:-395,m?85:73,m?85:73,m?37:21,11)
}
function piat(q,m,f){
 const p=front(q)
 if(f){
  for(const s of seiten){
   gitter(q,oliv,s*48,2,-147,151,33,6)
   gitter(p,iron,s*49,0,-377,-145,34,6)
   rod(q,iron,[s*46,-29,-407],[s*30,-60,-324],9)
  }
 }else if(m){
  form(p,coal,[[-414,-34,32,12],[-374,-35,45,22],[-266,-34,44,21],[-219,-28,37,8]])
  for(const s of seiten){
   wange(q,blau,s*44,-11,-182,121,13,35)
   lamellen(q,iron,s*52,-11,-152,98,25,11)
  }
 }else{
  for(const z of [-384,-295,-94,117]){
   barrel(q,iron,12,z,52,19)
   barrel(q,oliv,12,z,54,7)
  }
  for(const s of seiten)wange(q,iron,s*47,-4,-111,134,10,23)
 }
}
function spindel(q,m,f){
 for(const s of seiten){
  if(f){
   gitter(q,blau,s*27,-7,-145,25,19,5)
   rod(q,iron,[s*26,-26,21],[s*18,17,127],6)
   rod(q,iron,[s*18,17,127],[s*26,9,-13],6)
   wange(q,coal,s*22,13,-190,-139,12,26)
  }else if(m){
   wange(q,blau,s*26,-5,-153,31,10,46)
   lamellen(q,coal,s*31,-2,-136,-82,30,4,.22)
   rod(q,iron,[s*27,17,-156],[s*16,3,-220],5)
  }else wange(q,iron,s*24,8,-175,108,8,17)
 }
 if(f)bevel(q,iron,0,13,124,45,16,25,5)
}
function kanal(q,m,f){
 // Die rechte Flanke endet hinter der Klappe des vorderen Auswurfs.
 const p=front(q)
 for(const s of seiten){
  const v=s>0?-260:-348
  if(f){
   gitter(p,oliv,s*41,-13,v,-161,22,s>0?3:5)
   rod(q,iron,[s*38,-19,-179],[s*31,-75,-101],8)
   rod(q,iron,[s*31,-75,-101],[s*26,-33,-60],8)
   gitter(q,oliv,s*40,-16,47,219,17,5)
  }else if(m){
   wange(p,blau,s*39,-15,v,-179,14,41)
   lamellen(p,coal,s*47,-15,v+8,-189,27,s>0?4:7,-.35)
   wange(q,blau,s*39,34,73,218,12,23)
   wange(q,iron,s*40,-25,65,203,14,14)
  }else{
   wange(q,oliv,s*37,37,47,202,12,19)
   wange(p,oliv,s*38,-9,v,-174,13,49)
  }
 }
 if(!m&&!f)form(q,oliv,[[-156,50,19,13],[-106,61,31,18],[7,61,32,18],[111,45,21,13]])
}
function gabel(q,m,f,a){
 for(const s of seiten){
  if(f){
   gitter(q,blau,s*41,-8,71,187,23,4)
   rod(q,iron,[s*40,-29,74],[s*26,-13,-127],6)
   rod(q,iron,[s*40,15,74],[s*25,10,-127],6)
  }else if(m){
   wange(q,coal,s*38,-3,-108,165,13,40)
   lamellen(q,blau,s*46,-6,71,162,32,6,.19)
  }else{
   wange(q,iron,s*32,1,-115,39,13,31)
   lamellen(q,steel,s*38,1,-98,23,17,7)
  }
 }
 if(m)bevel(q,coal,0,-33,106,85,19,138,7)
 // Die Verstärkungen der Aufnahme kippen mit den beiden Röhren hoch.
 const p=mitnahme(q,a.neu.rohrlager,'Doppelröhre · Verbindungsstege')
 for(const z of f?[-315,-206,-62,94]:m?[-254,0]:[-278,79]){
  for(const s of seiten)barrel(p,f?iron:m?blau:oliv,39,z,20,m?24:12,s*18)
  bevel(p,iron,0,44,z,22,18,14,4)
 }
}
const bau={
 cop357:derringer,martini,tkb059:dreifach,lemat,gyrojet,gm94:werfer,
 fg42,ash12:schwer,piat,calico:spindel,f2000:kanal,neostead:gabel
}
export function umbau112(q,a,key){
 const modern=key==='modern112',frei=key==='frei112'
 const fn=bau[a.id]
 fn(q,modern,frei,a)
 if(q.gelenkTeil)bake(q.gelenkTeil)
}
