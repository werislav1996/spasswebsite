// Fluhstrasse zur Alpenstrasse nach SWISSIMAGE 2024 ©swisstopo.
// Der helle Pfad im Hang ist deutlich schmaler als der asphaltierte
// Zugang der Nachbarhäuser. Im Norden verläuft er auf offenem Kies.
const fluh=[
  [-66.61,-532.54],[-65.41,-536.54],[-63.5,-537.44],
  [-56.14,-546.55],[-54.64,-551.03]
]
// Schmaler Weg 187958 aus MOPUBE © Kanton Bern, Mitte des bereits
// erfassten Wegs von der Bubenbergstrasse zur Haldenstrasse.
const farm=[
  [-424.56,-587.77],[-438.26,-576.48],[-439.38,-575.21],[-439.98,-573.62],
  [-440,-571.93],[-439.38,-570.77],[-437.98,-570.14],[-432.2,-569.85],
  [-430.69,-569.4],[-429.53,-568.35],[-428.92,-566.91],[-428.89,-565.86],
  [-429.6,-563.92],[-431.58,-549.68],[-432.45,-544.04],[-434.43,-536.99],
  [-438.45,-527.91],[-438.73,-526.05],[-438.38,-524.2],[-437.4,-522.56],
  [-435.91,-521.33],[-423.06,-516.60],[-421.79,-515.96],[-421.12,-514.32],
  [-423.09,-503.16]
]

export function paintTrails(ctx,x,z,span){
  const stroke=(line,w,colour)=>{
    ctx.beginPath()
    ctx.moveTo(...line[0])
    for(let i=1;i<line.length;i++)ctx.lineTo(...line[i])
    ctx.strokeStyle=colour
    ctx.lineWidth=w
    ctx.stroke()
  }
  if(x<=-54&&x+span>=-67&&z<=-532&&z+span>=-552){
    stroke(fluh,.88,'#998c6b')
    stroke(fluh,.59,'#b8aa8c')
    stroke(fluh.slice(2,4),.34,'#c7b998')
  }
  if(x<=-421&&x+span>=-441&&z<=-502&&z+span>=-589)stroke(farm,.51,'#b8aa8c')
}

// Am unteren Ende der Fluhstrasse steigt ein einzelnes ALTI-Dreieck
// um 1,4 m pro Meter an. Den Anstieg über die Länge des Pfads verteilen,
// die beiden Strassen und den seitlich ansteigenden Hang erhalten.
export function trailGrade(edits,height,cover){
  let distance=0
  const local=new Map()
  for(let j=1;j<fluh.length;j++){
    const [x,z]=fluh[j-1],[u,v]=fluh[j]
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    for(let a=Math.floor(x-3);a<u+3;a++)for(let b=Math.floor(v-3);b<z+3;b++){
      const t=Math.min(len,Math.max(0,(a-x)*dx+(b-z)*dz))
      const lateral=Math.hypot(a-x-t*dx,b-z-t*dz),id=a*8192+b
      if(lateral>2.54||lateral>=(local.get(id)?.d??Infinity)||cover(a,b)==='road')continue
      const s=distance+t
      const target=s<=8?25.99+.415*s:s<=17?29.31+.141*(s-8):30.579+.164*(s-17)
      local.set(id,{a,b,d:lateral,s,target})
    }
    distance+=len
  }
  // Fixpunkt ist die Fahrbahn der Alpenstrasse. Die Tangente am
  // Abzweig folgt der gemessenen Höhe am oberen Ende des Trampelpfads.
  const terminal=height(...fluh.at(-1))
  for(const [id,{a,b,d,s,target}] of local){
    const weight=Math.min(1,(2.54-d)/1.58,s/1.35,(distance-s)/1.3)
    if(weight>0)edits.set(id,{a,b,target:target+(terminal-(30.579+.164*(distance-17)))*s/distance,weight})
  }
}
