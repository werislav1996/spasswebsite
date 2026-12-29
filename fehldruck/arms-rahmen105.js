import {iron,coal,steel,bevel,box,rod,screw,barrel,ring,group,bake} from './arms-mesh.js'
const seiten=[-1,1],grau=0x475761,gruen=0x56644a
function steg(p,y,z,l){
 bevel(p,iron,0,y-4,z,32,9,l,3)
 for(let j=0;j<Math.floor(l/14);j++)box(p,steel,0,y+1,z-l/2+8+14*j,35,5,8)
}
function rippe(p,x,y,z,h){
 bevel(p,grau,x,y,z,9,h,16,4)
 for(const t of seiten)screw(p,x+Math.sign(x)*5,y+t*(h/2-8),z,3)
}
function gelenk(p,achse,name){
 const q=p.gelenkTeil=group(achse)
 q.visible=false
 q.name=name
 return q
}
function delta(p){
 bevel(p,iron,0,-16,-46,36,31,84,6)
 bevel(p,iron,-29,16,57,14,20,110,5)
 bevel(p,gruen,0,5,-65,61,53,606,11)
 bevel(p,coal,0,1,-286,71,72,193,16)
 bevel(p,gruen,0,-15,180,76,110,121,19)
 bevel(p,iron,0,-16,235,78,134,14,6)
 bevel(p,iron,0,-23,90,74,36,101,7)
 for(const s of seiten){
  const x=s*30
  rod(p,gruen,[x,-12,-205],[x,-84,-91],10)
  rod(p,iron,[x,-84,-91],[x,-79,-13],9)
  rod(p,gruen,[x,-79,-13],[x,-22,50],10)
  for(const t of seiten)rod(p,iron,[s*16,22,-89+t*137],[s*14,74,-89+t*88],9)
  for(const z of [-237,-307,150,199])rippe(p,s*37,1,z,58)
  for(let j=0;j<4;j++)box(p,gruen,36*s,-3,-249-j*13,6,41,6,.32)
 }
 steg(p,76,-85,249)
}
function spant(p){
 bevel(p,grau,0,4,49,68,73,368,9)
 bevel(p,coal,0,-31,112,75,26,118,6)
 bevel(p,iron,0,1,229,73,107,15,6)
 barrel(p,iron,13,-249,20,302)
 for(const s of seiten){
  for(const y of [-20,29])rod(p,steel,[s*27,y,-91],[s*27,y,-355],6)
  for(let i=0;i<5;i++)rippe(p,30*s,4,-136-54*i,66)
  for(const z of [55,166])rippe(p,34*s,0,z,77)
  bevel(p,iron,35*s,14,113,7,11,121,3)
 }
 for(const z of [-351,-169,14])bevel(p,grau,0,41,z,33,47,23,6)
 steg(p,64,-172,393)
}
function fachwerk(p){
 bevel(p,grau,0,3,-78,63,61,300,9)
 barrel(p,iron,-7,-366,11,388)
 for(const z of [-218,-423,-521])bevel(p,iron,0,5,z,51,56,22,9)
 for(const s of seiten){
  const x=s*27
  for(const y of [-27,22])rod(p,steel,[x,y,-204],[s*20,y,-430],6)
  for(let j=0;j<6;j++){
   const z=-214-j*35,y=j%2?22:-27
   rod(p,grau,[x,y,z],[x,-5-y,z-35],6)
   screw(p,x+s*6,y,z,3)
  }
  for(const z of [-177,-38,17])rippe(p,x,0,z,58)
 }
 for(let j=0;j<5;j++)ring(p,iron,0,18,-466-j*11,17,3)
}
function trias(p){
 bevel(p,iron,0,4,39,84,77,369,10)
 bevel(p,coal,0,-30,119,93,33,113,7)
 bevel(p,grau,0,4,222,84,107,21,11)
 for(const x of [-25,0,25]){
  barrel(p,grau,11,-251,14,286,x)
  bevel(p,steel,x,37,138,14,12,172,4)
  for(let j=0;j<3;j++)ring(p,iron,x,11,-344-j*18,14,2)
 }
 for(const z of [-366,-233,-154])bevel(p,iron,0,-2,z,89,64,18,10)
 for(const s of seiten){
  rod(p,steel,[s*34,-23,-110],[s*36,-23,-377],6)
  for(const z of [24,193])rippe(p,s*43,0,z,82)
  for(const z of [26,-139])rod(p,grau,[s*27,12,z],[s*14,52,z-13],9)
 }
 steg(p,54,-48,203)
}
function schlitten(p,a){
 bevel(p,gruen,0,5,-42,68,71,176,10)
 barrel(p,iron,53,-12,25,69)
 for(const s of seiten){
  for(const h of [12,38])rod(p,steel,[s*30,h,-36],[s*30,h,-333],5)
  for(const z of [-323,-151,-39])rippe(p,s*32,25,z,58)
 }
 const q=gelenk(p,a.neu.pumpe,'GM-94 · Schlittenbügel')
 for(const s of seiten){
  rod(q,gruen,[s*33,6,-64],[s*33,-27,-19],7)
  rod(q,gruen,[s*33,-27,-19],[s*33,-27,62],7)
  screw(q,s*39,-26,47,4)
 }
 bake(q)
}
function zwilling(p,a){
 bevel(p,grau,0,-5,37,68,59,312,10)
 bevel(p,iron,0,-8,161,74,71,81,10)
 bevel(p,coal,0,0,202,78,122,16,7)
 bevel(p,grau,0,39,171,74,37,52,6)
 const q=gelenk(p,a.neu.rohrlager,'Neostead · Geteilte Röhrenwiege')
 for(const s of seiten){
  rod(p,iron,[s*17,-66,7],[s*29,-25,77],9)
  rod(p,iron,[s*19,1,-327],[s*19,39,-327],10)
  for(const z of [-311,-203,-35,88])ring(q,grau,s*18,39,z,17,4)
  rod(q,steel,[s*32,34,-316],[s*32,34,94],4)
  for(const z of [-80,38,144])rippe(p,s*34,-2,z,49)
 }
 bake(q)
}
function spule(p){
 bevel(p,grau,0,0,-46,49,57,179,10)
 barrel(p,iron,11,-153,20,112)
 for(const s of seiten){
  rod(p,steel,[s*21,25,-94],[s*21,25,104],6)
  rod(p,grau,[s*18,4,-110],[s*16,54,-171],8)
  rod(p,iron,[s*16,54,-171],[s*14,17,-187],5)
  for(const z of [-106,-49,16])rippe(p,s*24,0,z,48)
 }
 for(const z of [-81,96])bevel(p,iron,0,31,z,53,20,16,4)
 steg(p,54,-168,44)
}
function bogen(p){
 bevel(p,grau,0,4,-71,75,78,238,10)
 bevel(p,coal,0,-31,-148,70,45,106,7)
 bevel(p,iron,0,18,-258,81,77,42,11)
 bevel(p,grau,0,-23,-311,66,32,120,7)
 for(const s of seiten){
  const x=s*37
  rod(p,steel,[x,25,15],[x,-32,-219],8)
  rod(p,iron,[x,-32,-219],[x,43,-261],9)
  rod(p,grau,[x,43,-261],[s*22,12,-488],7)
  rod(p,steel,[x,-32,-219],[s*22,12,-488],5)
  for(const z of [-165,-42,9])rippe(p,x,4,z,67)
  for(const z of [-252,-310,-365])screw(p,s*37,-26,z,5)
 }
 bevel(p,iron,0,45,-72,39,21,188,5)
 steg(p,59,-72,212)
}
export const bau105={f2000:delta,ash12:spant,fg42:fachwerk,tkb059:trias,gm94:schlitten,neostead:zwilling,calico:spule,gotthard:bogen}
