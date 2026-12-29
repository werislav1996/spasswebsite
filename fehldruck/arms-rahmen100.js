import {PI,coal,iron,steel,nickel,brass,group,bake,box,barrel,bevel,rod,ring,screw,cyl} from './arms-mesh.js'
const seiten=[-1,1],blau=0x3f5361,oliv=0x565d40,sand=0xb79c6e
function gelenk(p,traeger,name){
 const t=p.gelenkTeil=group(traeger)
 t.name=name
 t.visible=false
 return t
}
function kranz(p,a){
 const rad=gelenk(p,a.neu.walze,'Striker · Geneigte Speichen')
 for(const s of seiten){
  const z=s*33
  ring(rad,blau,0,0,z,71,4)
  ring(rad,steel,0,0,z+s*4,70,1.7)
  for(let j=0;j<12;j++){
   const u=(j+.5)*PI/6
   const punkt=(t,r,v)=>[r*Math.sin(t),r*Math.cos(t),v]
   rod(rad,blau,punkt(u,71,z),punkt(u+.13,73,0),4.4)
   barrel(rad,nickel,70*Math.cos(u),z+s*4,2.7,4,70*Math.sin(u))
  }
 }
 ring(rad,iron,0,0,0,73,4)
 // Rücken der Klinke bleibt auf der festen Seite der Trommel.
 bevel(p,iron,36,19,-56,61,19,23,4)
 for(const y of [14,24])screw(p,66,y,-56,3)
 bake(rad)
}
function leiter(p){
 for(const z of [-370,-446,-512]){
  barrel(p,blau,10,z,26,19)
  ring(p,nickel,0,10,z-6,25,2)
  bevel(p,iron,0,-12,z,59,16,18,4)
 }
 for(const s of seiten){
  const x=s*27
  for(const y of [-22,21])bevel(p,blau,x,y,-437,11,11,172,3)
  for(let j=0;j<4;j++){
   const z=-372-j*45
   rod(p,iron,[x,-21,z],[x,21,z+12],6)
   for(const y of [-21,21])screw(p,s*33,y,z+(y>0?12:0),3)
  }
  bevel(p,steel,s*32,-23,-316,8,9,98,3)
 }
 bevel(p,coal,0,-27,-437,51,10,160,4)
 for(let j=0;j<8;j++)box(p,iron,0,-33,-381-j*16,47,4,7)
}
function sattel(p){
 for(const s of seiten){
  const x=s*41
  bevel(p,sand,x,-16,54,14,48,77,7)
  // An der offenen Unterkante bleibt Platz für die Schachtbacken.
  bevel(p,iron,x,-36,120,10,12,114,3)
  rod(p,blau,[x,-34,56],[x,23,8],7)
  for(const z of [72,161])screw(p,s*47,-35,z,4)
  for(const z of [-321,-259,-201]){
   rod(p,sand,[s*31,-51,z+12],[s*31,18,z],7)
   screw(p,39*s,-51,z+12,4)
  }
  bevel(p,blau,s*29,-53,-248,13,16,157,4)
 }
 for(const z of [-307,-252,-195])bevel(p,iron,0,-53,z,66,12,19,3)
}
function holm(p,a){
 // Nur vor der seitlichen Öffnung. Der Verriegelungshebel läuft mit.
 for(const s of seiten){
  for(const y of [1,145]){
   const x=s*88
   bevel(p,oliv,x,y,-257,22,24,516,7)
   for(const z of [-482,-342,-198,-63]){
    bevel(p,iron,x,y,z,29,32,26,6)
    screw(p,s*103,y,z,6)
   }
  }
  for(const z of [-482,-342])rod(p,blau,[s*88,1,z],[s*88,145,z],9)
 }
 for(const z of [-482,-342])for(const y of [1,145])bevel(p,iron,0,y,z,173,21,17,5)
 const hebel=gelenk(p,a.boltLever,'M202 · Rastenwelle')
 cyl(hebel,nickel,0,0,0,13,24,0,0,PI/2)
 ring(hebel,iron,0,0,0,11,3)
 for(let i=0;i<6;i++)bevel(hebel,iron,0,0,14+i*11,24,23,5,2)
 bake(hebel)
}
function bund(p,a){
 for(const z of [-402,-512,-622,-732]){
  barrel(p,blau,21,z,46,36)
  for(const s of seiten){
   ring(p,steel,0,21,z+s*14,46,3)
   bevel(p,iron,s*46,21,z,13,21,33,4)
   screw(p,53*s,21,z,5)
  }
 }
 for(let j=0;j<8;j++){
  const t=j*PI/4,x=Math.sin(t)*41,y=21+Math.cos(t)*41
  box(p,iron,x,y,-569,11,8,364,0,0,-t)
 }
 const deckel=gelenk(p,a.neu.deckel,'M2 · Geteiltes Deckeljoch')
 for(const s of seiten){
  bevel(deckel,blau,s*55,13,129,12,24,256,3)
  for(const z of [32,135,238])screw(deckel,62*s,11,z,4)
 }
 // Seitliche Schenkel tragen auf den beiden Scharnieraugen. Die
 // Querstege enden vor der Visierschiene.
 for(const z of [32,94,135])bevel(deckel,iron,0,25,z,115,9,14,3)
 for(const s of seiten)cyl(deckel,steel,s*57,1,0,11,18,0,0,PI/2)
 bake(deckel)
}
export const bau100={striker:kranz,fern:leiter,xm25:sattel,quad:holm,m2:bund}
