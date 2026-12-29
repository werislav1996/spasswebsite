import {iron,coal,steel,bevel,box,rod,screw,barrel,ring,group,bake} from './arms-mesh.js'
const seiten=[-1,1],gruen=0x59634b,blau=0x395568,grau=0x49545a
function steg(p,y,z,n){
 bevel(p,iron,0,y-6,z,31,11,n*13,3)
 for(let j=0;j<n;j++)box(p,steel,0,y,z+(j-(n-1)*.5)*13,34,5,7)
}

function beweglich(p,achse,name){
 const q=p.gelenkTeil=group(achse)
 q.name=name
 q.visible=false
 return q
}
// Die kompakte Klappe lässt Platz für das Klappvisier und den Rotpunkt.
// Das hintere Drittel des Deckels wird zum festen Sockel der Aufnahme.
function moerser(p,a){
 p.klappenLaenge=.58
 bevel(p,coal,0,46,-68,55,12,57,4)
 steg(p,85,-26,9)
 const q=beweglich(p,a.neu.klappe,'Handmörser · Klappenrand')
 for(const s of seiten){
  bevel(q,gruen,s*23,6,47,9,9,96,3)
  screw(q,s*27,3,0,4)
 }
 for(const z of [8,83])bevel(q,steel,0,7,z,42,6,9,2)
 bake(q)
}
function offen110(p,a){
 moerser(p,a)
 bevel(p,iron,0,-5,-19,60,52,109,8)
 bevel(p,coal,0,-1,33,44,46,39,6)
 bevel(p,gruen,0,-21,-97,67,22,129,6)
 for(const z of [-135,-356]){
  ring(p,iron,0,12,z,37,6)
  ring(p,steel,0,12,z-6,36,2)
 }
 for(const s of seiten){
  const x=s*36
  rod(p,gruen,[s*24,-9,11],[x,-19,-135],8)
  rod(p,iron,[x,-19,-135],[x,-19,-356],6)
  rod(p,gruen,[x,-19,-356],[s*28,20,-397],7)
  for(const z of [-135,-356]){
   bevel(p,gruen,x,-9,z,13,37,24,5)
   screw(p,s*43,-15,z,4)
  }
  rod(p,iron,[s*23,18,16],[s*10,79,-11],7)
  rod(p,iron,[s*25,16,-63],[s*10,79,-62],7)
 }
}
function schulter110(p,a){
 moerser(p,a)
 bevel(p,gruen,0,2,-48,75,76,188,13)
 bevel(p,coal,0,5,42,72,89,19,7)
 bevel(p,iron,0,41,7,68,24,80,9)
 bevel(p,gruen,0,59,-15,44,39,78,8)
 bevel(p,iron,0,1,-140,79,68,58,8)
 bevel(p,gruen,0,-20,-197,67,28,95,7)
 ring(p,iron,0,12,-242,36,5)
 for(const s of seiten){
  bevel(p,coal,s*37,-3,-34,7,49,105,3)
  for(let j=0;j<5;j++)box(p,gruen,s*41,-3,1-j*18,4,33,9,.39)
  rod(p,iron,[s*21,20,-103],[s*13,76,-68],9)
  for(const z of [-149,-104,32])screw(p,s*38,-8,z,5)
 }
}
function duplex110(p){
 bevel(p,iron,0,3,-58,84,52,214,8)
 bevel(p,grau,0,39,-78,42,36,164,8)
 steg(p,64,-71,15)
 bevel(p,coal,0,-18,-303,49,17,119,5)
 for(const s of seiten){
  const x=s*24
  bevel(p,grau,x,-33,-119,46,29,87,6)
  bevel(p,blau,x,-47,-119,48,9,90,4)
  // Beide Laufachsen und bewegliche Verschlüsse bleiben sichtbar.
  for(const z of [-170,-281,-392]){
   bevel(p,grau,x,12,z,40,55,23,8)
   screw(p,s*44,12,z,4)
  }
  for(const t of seiten){
   const y=12+t*22
   bevel(p,blau,x,y,-281,33,11,225,5)
   for(let j=0;j<4;j++){
    const z=-194-j*52
    rod(p,iron,[s*39,y,z],[s*39,12,z+t*14],4)
   }
  }
  bevel(p,iron,s*38,-4,-78,10,11,153,4)
  for(const z of [-139,-12])screw(p,s*43,-4,z)
 }
}
function zwilling110(p,a){
 bevel(p,iron,0,-10,-75,51,24,221,6)
 bevel(p,coal,0,-14,4,50,44,55,6)
 bevel(p,blau,0,-6,-151,62,32,68,7)
 bevel(p,coal,0,-19,-156,41,16,79,5)
 // Der Schlitten läuft zwischen den äusseren Pfeilern. Die Mitte
 // bleibt auf Höhe der Laufaustritte und der offenen Visierung frei.
 bevel(p,iron,0,35,-71,59,6,210,3)
 const q=beweglich(p,a.slide,'AF2011 · Schlittenwangen')
 for(const s of seiten){
  const x=s*29
  bevel(q,blau,s*24,16,-94,7,19,31,3)
  for(let j=0;j<3;j++)box(q,steel,s*28,15,-85-j*9,3,14,3,.23)
  bevel(p,blau,x,-3,-69,9,15,204,4)
  rod(p,blau,[x,-3,23],[x,33,5],6)
  rod(p,blau,[x,33,-125],[x,2,-154],6)
  bevel(p,blau,x,16,-170,11,41,18,5)
  for(let j=0;j<5;j++)box(p,steel,s*31,33,-16-j*19,4,6,7)
  for(const z of [-163,-122,15])screw(p,s*34,-4,z,3)
 }
 bake(q)
}
function matrix110(p){
 bevel(p,blau,0,7,-75,92,78,237,10)
 bevel(p,coal,0,-30,-143,91,32,124,7)
 bevel(p,grau,0,49,-57,56,31,147,6)
 steg(p,68,-76,15)
 // Die eigentlichen Impulsrohre beginnen am vorderen Querrahmen.
 // Vier Hülsen verbinden sie sichtbar mit der hinteren Kassette.
 for(const s of seiten)for(const t of seiten){
  const x=s*23,y=16+t*23
  barrel(p,iron,y,-261,18,156,x)
  for(const z of [-218,-315])ring(p,steel,x,y,z,18,2)
 }
 for(const z of [-201,-333]){
  for(const s of seiten){
   bevel(p,blau,s*44,16,z,13,99,21,5)
   bevel(p,blau,0,16+s*44,z,92,13,21,5)
   for(const t of seiten)screw(p,s*51,16+t*32,z,4)
  }
 }
 for(const s of seiten)for(const t of seiten){
  const x=s*43,y=16+t*43
  bevel(p,grau,x,y,-267,15,15,146,5)
  rod(p,steel,[x,y,-267],[x,16+t*12,-330],4)
 }
 bevel(p,coal,0,-30,-287,38,17,105,5)
}
function kurzbogen110(p){
 bevel(p,grau,0,5,-64,76,72,217,12)
 bevel(p,iron,0,-28,-147,68,48,107,7)
 bevel(p,coal,0,-50,-147,74,13,112,4)
 bevel(p,blau,0,39,-31,67,32,128,9)
 bevel(p,iron,0,47,-104,42,23,99,7)
 steg(p,60,-70,15)
 barrel(p,iron,17,-222,29,104)
 for(const z of [-184,-238,-254])ring(p,steel,0,17,z,29,3)
 bevel(p,coal,0,-27,-310,52,23,129,6)
 for(const s of seiten){
  const x=37*s
  rod(p,blau,[x,31,17],[x,-17,-95],8)
  for(let i=0;i<4;i++)box(p,iron,x,-3,-89-i*17,8,42,9,.31)
  for(const z of [-158,-21,19])screw(p,s*38,-8,z,5)
  rod(p,iron,[s*26,-44,-195],[s*26,-8,-278],6)
 }
}
function kompakt110(p){
 bevel(p,gruen,0,-3,-85,78,78,257,12)
 bevel(p,coal,0,-29,-146,84,35,125,6)
 bevel(p,iron,0,33,-72,58,35,153,7)
 steg(p,60,-81,15)
 bevel(p,gruen,0,-27,-304,66,26,143,6)
 barrel(p,iron,18,-239,30,67)
 for(const z of [-266,-373])ring(p,gruen,0,18,z,33,8)
 for(const s of seiten){
  const x=s*37
  rod(p,gruen,[x,31,-155],[x,-23,-266],11)
  rod(p,iron,[x,-24,-262],[s*29,-23,-375],6)
  for(const z of [-266,-373]){
   bevel(p,iron,s*32,-8,z,16,48,22,5)
   screw(p,s*40,-5,z,6)
  }
  bevel(p,gruen,x,-7,-10,12,59,56,8)
  for(let j=0;j<4;j++)box(p,iron,s*44,-7,j*11-26,5,36,6,.26)
 }
}

export const bau110={offen110,schulter110,duplex110,zwilling110,matrix110,kurzbogen110,kompakt110}

// Lokaler Ursprung in der Mitte des Pumpgriffs. Die Endstücke und das
// mitfahrende Gelenk kommen bei beiden Formen aus arms-vorderschaft.
export function vorn110(p,k,w,h,l,id){
 const gm=id==='gm94',c=gm?gruen:blau,d=l/2-11
 if(k==='kufe110'){
  bevel(p,coal,0,-h+2,0,2*w-13,14,l-14,6)
  for(const s of seiten){
   const x=s*w
   rod(p,iron,[x,-h,d],[x,-h,-d*.55],6)
   rod(p,iron,[x,-h,-d*.55],[x,h-5,-d],6)
   bevel(p,c,x,h-5,0,11,12,l-15,5)
   rod(p,c,[x,h-5,gm?d*.6:-d*.5],[x,-h,gm?0:d*.35],5)
   for(const z of [-d*.55,d])screw(p,s*(w+5),-h,z,3)
  }
 }else{
  bevel(p,coal,0,-3,0,2*w-2,2*h,l-17,9)
  bevel(p,iron,0,-h-7,d-3,2*w+4,27,19,6)
  const n=gm?5:7
  for(let j=0;j<n;j++){
   const z=(l-46)*(j/(n-1)-.5)
   for(const s of seiten)box(p,c,s*w,-5,z,11,h*1.67,gm?12:8,gm?.36:-.32)
   bevel(p,c,0,-h-5,z+(gm?-7:6),2*w+6,11,gm?12:8,4)
  }
 }
}
