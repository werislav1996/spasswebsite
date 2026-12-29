// Plan, Boden, Schachtpositionen und Beschilderung teilen sich die lichten Masse.
// Der Ostzweig schliesst an den vorhandenen Kabelkanal an.
export const trassen85=[
 [-42,-38,-67,66],[-38,-8,.5,3.5],[-38,-8,-67,-63],
 [-84,-42,-21,-17],[69,80,-21,-17]
]
export const imGang85=(x,z)=>trassen85.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)
export const schaechte85=[
 {x:-10,z:-65,name:'Bahnhof'},{x:-82,z:-19,name:'Busdepot'},
 {x:78,z:-19,name:'Umspannwerk'},{x:-40,z:64,name:'Hafen'}
]
export const bauwerke85=[
 {x:-66,z:-62,a:-1,name:'15   STELLWERK',c:0xba5036},
 {x:-110,z:26,a:1,name:'16   TANKSTELLE',c:0xdd9432},
 {x:100,z:-39,a:1,name:'17   KÜHLWERK',c:0x307d91},
 {x:-65,z:75,a:-1,name:'18   HAFENWACHE',c:0x127766}
]
export function trassenbau85({teil,ramps}){
 for(const [l,r,a,b] of trassen85)for(const y of [-3.44,-.26])
  teil('keller',(l+r)/2,(a+b)/2,r-l,b-a,.24,y).floor=true
 function wand(l,r,a,b){
  teil('keller',(l+r)/2,(a+b)/2,r-l||.18,b-a||.18,3.2,-3.2)
 }
 for(const [l,r,a,b] of trassen85.slice(1)){
  if(l===-38&&a===.5){
   wand(l,-16,a-.09,a-.09);wand(-12,r,a-.09,a-.09)
  }else wand(l,r,a-.09,a-.09)
  wand(l,r,b+.09,b+.09)
 }
 for(const [a,b] of [[-63,-21],[-17,66]])wand(-42.09,-42.09,a,b)
 for(const [a,b] of [[-63,-21],[-17,.5],[3.5,66]])wand(-37.91,-37.91,a,b)
 wand(-42,-38,-67.09,-67.09);wand(-42,-38,66.09,66.09)
 for(const [x,a,b] of [[-7.91,-67,-63],[-84.09,-21,-17],[80.09,-21,-17]])wand(x,x,a,b)
 for(const [i,{x,z,a,c}] of bauwerke85.entries()){
  const block=(u,v,w,d,h,y=0,ton84=c)=>Object.assign(teil('fabrik',x+u,z+v,w,d,h,y,'metal'),{ton84})
  // Das Erdgeschoss bleibt durchquerbar. Seitenaufgang und beidseitige
  // Deckung auf dem Laufsteg sind auch bei zerstörtem Tor erreichbar.
  block(0,0,8,5.6,.26,3.74).floor=true
  for(const j of [-1,1]){
   block(j*3.84,0,.32,5.6,3.74,0,0x535f6a)
   block(0,j*2.7,8,.2,.78,4)
   for(const l of [-1,1])block(l*3.08,j*2.66,1.48,.28,3.74)
   block(0,j*2.66,4.68,.26,.8,2.94,0x464f59)
  }
  block(-a*3.88,0,.24,5.24,.78,4)
  const tor=teil('roll85',x,z+(z<0?2.66:-2.66),4.68,.22,2.94,0,'metal')
  Object.assign(tor,{fabrik84:true,neu84:true,hofBruch:true,ton84:c,feste:124,damageId:'hof-rolltor85-'+i})
  const u=x+a*4,v=x+a*13
  ramps.push([Math.min(u,v),Math.max(u,v),z-1.32,z+1.32,'x',a>0?4:0,a>0?0:4,23])
 }
}
