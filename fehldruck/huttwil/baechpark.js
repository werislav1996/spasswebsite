// Bäch. Der schmale Fahrweg liegt zwischen fünf Gruppen mit
// begrünter Pflästerung. Ausdehnung, Unterbrüche und helle Querfugen
// aus SWISSIMAGE 2024 ©swisstopo. Steinformat und Farbwechsel modelliert.
// Position entlang der Strasse, gegenüberliegende Enden, Zahl der Buchten.
const groups=[
  [-7.52,12.36,-6.62,-1.911,8],
  [-5.94,1.11,3.23,8.06,3],
  [8.04,20.48,2.44,7.29,5],
  [31.21,36.19,2.16,7.05,2],
  [45.48,50.56,1.974,6.92,2]
]
const x0=-1379.63,z0=90,angle=Math.PI/2-.359
const dx=Math.cos(angle),dz=Math.sin(angle)

export function atBaechPark(x,z,pad=0){
  if(x< -1393-pad||x> -1353+pad||z<75-pad||z>144+pad)return false
  const u=(x-x0)*dx+(z-z0)*dz,v=(z-z0)*dx-(x-x0)*dz
  for(const [l,r,b,t] of groups){
    if(u>=l-pad&&u<=r+pad&&v>=Math.min(b,0)-pad&&v<=Math.max(t,0)+pad)return true
  }
  return false
}

export function paintBaechPark(ctx,x,z,span){
  if(x> -1353||x+span< -1393||z>144||z+span<75)return
  ctx.save()
  ctx.translate(x0,z0)
  ctx.rotate(angle)
  const grass=['#869550','#949957','#81944b','#8a904c','#a09c67']
  for(const [l,r,b,t,n] of groups){
    const step=(r-l)/(3*n)
    // Abgefahrener Übergang. Die hellen Fugen enden vor dem Asphalt.
    ctx.fillStyle='#9d997a'
    ctx.fillRect(l,b<0?t:1.69,r-l,b<0?-1.69-t:b-1.69)
    ctx.fillStyle='#a39e83'
    ctx.fillRect(l,b,r-l,t-b)
    for(let i=0;i<3*n;i++){
      const u=l+i*step
      ctx.fillStyle=i%3?'#beb99d':'#d0c8ac'
      ctx.fillRect(u,b,.118,t-b)
      for(let j=0;j<17;j++){
        const h=(t-b)/17
        for(let c=0;c<2;c++){
          const tint=Math.abs(Math.sin((u*17.46+j*.323+c)*3.32))
          ctx.fillStyle=grass[Math.floor(4.99*tint*tint)]
          ctx.fillRect(u+.156+c*(step-.135)*.5,b+j*h+.045,(step-.135)*.5-.065,h-.08)
        }
      }
    }
    ctx.fillStyle='#c6c1a3'
    ctx.fillRect(r-.11,b,.11,t-b)
  }
  ctx.restore()
}
