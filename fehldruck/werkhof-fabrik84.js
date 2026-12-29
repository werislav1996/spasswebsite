// Der Versorgungsgang hat dieselben lichten Grenzen für Laufhöhe, Strahlen
// und den Grundriss der Einsatzkarte. Der Ostast mündet in den Kabelkanal.
export const gang84=[[8,24,5,9],[24,28,-11,9],[28,65,-11,-7],[46,50,-17,-11]]
export const untergrund84=(x,z)=>x>=8&&x<=65&&z>=-17&&z<=9&&gang84.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)
export const hallen84=[
 {x:84,z:-80,name:'12    PRESSWERK',farbe:0xbd4b34},
 {x:107.4,z:-80,name:'13    TURBINEN',farbe:0x177773},
 {x:-107,z:74,name:'14    ZOLLLAGER',farbe:0x3f6279}
]
export function fabrikbau84({teil,dach,ramps}){
 for(const [l,r,a,b] of gang84)for(const f of [-3.44,-.25])
  teil('keller',(l+r)/2,(a+b)/2,r-l,b-a,f===-.25?.25:.24,f).floor=true
 function wand(x1,z1,x2,z2){
  teil('keller',(x1+x2)/2,(z1+z2)/2,Math.abs(x1-x2)||.18,Math.abs(z1-z2)||.18,3.2,-3.2)
 }
 wand(8,4.91,24,4.91);wand(8,9.09,28,9.09);wand(23.91,-11,23.91,5)
 wand(28.09,-7,28.09,9);wand(28,-6.91,65,-6.91)
 wand(24,-11.09,46,-11.09);wand(50,-11.09,65,-11.09)
 wand(45.91,-17,45.91,-11);wand(50.09,-17,50.09,-11)
 const bruch=(b,id,feste)=>Object.assign(b,{hofBruch:true,neu84:true,fabrik84:true,feste,damageId:'hof-fabrik-'+id})
 for(const {x,z,farbe} of hallen84){
  const block=(u,v,w,d,h,y,c=farbe)=>Object.assign(teil('fabrik',x+u,z+v,w,d,h,y,'metal'),{ton84:c})
  // Offene Treppenaugen links und rechts, je zwei Durchgänge pro Etage.
  for(const j of [0,1]){
   const y=j*4,a=j?1:-1
   for(const s of [-1,1]){
    for(const k of [-1,1]){
     block(s*6.51,k*3.29,.29,3.22,4,y,0x646e72)
     block(k*4.11,s*4.91,4.96,.22,.88,y,0x777779)
     block(k*4.11,s*4.91,4.96,.22,.96,y+3.04)
     block(k*6.35,s*4.91,.47,.31,2.16,y+.88,0x45515b)
     const wand=bruch(block(k*3.88,s*4.91,4.46,.14,2.16,y+.88),[x,j,s,k].join('-'),175)
     wand.leitung84=j===0
    }
    block(s*6.51,0,.29,3.36,1.1,y+2.9)
    block(0,s*4.91,3.28,.24,1.1,y+2.9)
    const podest=block(s*5.3,0,2.6,9.6,.23,y+3.77,0x5b666c);podest.floor=true
   }
   block(0,-a*1.26,8,7.08,.23,y+3.77,0x515d64).floor=true
   const t=[x-4,x+4,z+a*3.5-1.25,z+a*3.5+1.25,'x',j?8:0,4,22]
   // Treppenstufen teilen sich einen Träger. Bei einem Bruch fallen
   // Kollision, sichtbare Stufen und Steigungsprofil im selben Takt weg.
   for(let i=0;i<22;i++){
    const u=(i+.5)/22
    const b=bruch(block(-4+u*8,a*3.5,8/22,2.5,.16,t[5]+(t[6]-t[5])*u-.16,0xa6ada8),'treppe-'+x+'-'+j,290)
    b.stufe84=true;b.floor=true;b.folge84=i>0
    t.treppe84=b.damageId
   }
   ramps.push(t)
  }
  for(const s of [-1,1]){
   block(3.3*s,1.84,2.06,1,1.76,0,farbe)
   block(-s*2.95,-1.44,2.6,.82,.97,4,0x314553)
   for(const k of [-1,1])block(s*4.16,k*4.81,4.74,.2,.81,8,0x59676b)
  }
 }
 // Beide Hallen haben einen eigenen Treppenzugang.
 for(const y of [4,8]){
  const b=bruch(dach('rohrsteg84',95.7,-80,10.2,3.12,y-.26),'bruecke-'+y,360)
  b.floor=true
 }
}
