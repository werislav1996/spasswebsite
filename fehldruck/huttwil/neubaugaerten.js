// Die hinteren Fassaden der vier Doppelhaushälften am Dählenweg
// liegen an einer bis zu 45 % geneigten Wiese. Grundlinien aus der AV.
// Terrassen, Stützmauern, Bepflanzung und Hauszugänge sind ergänzt.
const halves=[
 [191984127,774.49,-582.825,35.91,72.93,780.78,-589.86],
 [191984128,780.495,-578.475,35.91,72.76,784.88,-586.90],
 [191984125,796.89,-567.51,32.83,72.55,801.92,-575.44],
 [191984126,803.12,-563.48,32.83,72.25,808.26,-571.34]
].map(([id,x,z,angle,y,entryX,entryZ])=>{
 const a=angle*Math.PI/180,dx=Math.cos(a),dz=Math.sin(a)
 const point=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 return {id,x,z,dx,dz,a,y,point,entryX,entryZ}
})

export function daehlenGrade(edits){
 for(const {x,z,dx,dz,y} of halves){
   for(let a=Math.floor(x-6);a<x+5;a++)for(let b=Math.floor(z-4);b<z+6;b++){
     const s=dx*(a-x)+dz*(b-z),t=dx*(b-z)-dz*(a-x)
     if(Math.abs(s)>2.99||t<-.96||t>3.85)continue
     edits.set(a*8192+b,{a,b,weight:1,target:y-.012*t})
   }
 }
}

export function daehlenWalls({kit:k,ground}){
 for(const {point:p,y,a,id} of halves){
   const box=(u,h,v,w,t,d,c,m=0)=>{
     const [x,z]=p(u,v)
     k.box(x,y+h,z,w,t,d,c,m,0,-a)
   }
   const span=2.544,len=3.42,steel=id%2?0x464741:0x504339
   const wall=(s,v,w,d)=>{
     for(let j=0;j<6;j++)box(s,-.247-j*.397,v,w,.389,d,0xa59985,37)
     box(s,-.032,v,w+.052,.153,d+.049,0xd7cdb8,5)
   }
   ground.block([...p(-span,len-.08),...p(span,len-.08),...p(span,len+.1),...p(-span,len+.1)])
   wall(0,len,2*span+.167,.192)
   for(const side of [-1,1]){
     const u=side*span
     wall(u,len/2,.192,len)
     box(u,.963,len/2,.063,.084,len+.081,steel)
     box(u,.167,len/2,.048,.058,len,steel)
     for(let i=0;i<20;i++)box(u,.48,len*i/20,.032,.94,.037,steel)
     ground.block([...p(u-.085,.05),...p(u+.085,.05),...p(u+.085,len),...p(u-.085,len)])
   }
   box(0,.963,len,2*span+.087,.084,.073,steel)
   box(0,.168,len,2*span,.059,.049,steel)
   for(let j=0;j<=30;j++){
     const b=j%10?.031:.079
     box(span*(j/15-1),.481,len,b,.947,b,steel)
   }
 }
}

export function plantedYards(areas,patios,shrubs,beds,crowns){
 // Der ältere Luftbildstand zeigt beim Ahornweg 4 noch eine Wiese.
 areas.push({type:'garden',rings:[[848.94,-521.32,869.66,-518.18,866.25,-496.89,845.53,-499.98]]},
   {type:'yard',surface:'slabs',rings:[[861.91,-519.54,865.84,-519.07,865.52,-517.53,861.71,-518.07]]})
 const hedge=(x,z,u,v,h)=>{
   const n=Math.ceil(Math.hypot(u-x,v-z)/1.036)
   for(let i=0;i<n;i++){
     const t=(i+.5)/n
     shrubs.push([Math.round(4*(x+(u-x)*t)),Math.round(4*(z+(v-z)*t)),h+i%3])
   }
 }
 for(const {id,x,z,dx,dz,point:p,entryX:X,entryZ:Z} of halves){
   const at=(s,d)=>[X+dx*s+dz*d,Z+dz*s-dx*d]
   patios.push([id,x,z,dx,dz,5.11,3.42])
   areas.push({type:'garden',rings:[[...p(-3.54,-12.03),...p(3.54,-12.03),...p(3.54,9),...p(-3.54,9)]]})
   const span=id%2?.826:1.03
   areas.push({type:'yard',surface:'slabs',rings:[[...at(-span,0),...at(span,0),...at(span,6.95),...at(-span,6.95)]]})
   for(const s of [-1,1])for(let j=0;j<3;j++)beds.push([...at(s*(span+.386),.765+j*.718),.39+j*.133])
   const side=id%2?-1:1
   hedge(...p(side*3.37,-.6),...p(side*3.37,7.65),9)
   hedge(...p(side*3.6,7.66),...p(side*.56,7.66),6)
   for(let n=0;n<5;n++)beds.push([...p(-1.76+.82*n,4.66+.179*(n%2)),.68-.087*n])
 }
 hedge(849.74,-518.35,847.54,-501.33,12)
 hedge(865.96,-515.91,863.47,-500.09,8)
 for(let j=0;j<7;j++)beds.push([851.27+.77*j,-518.57+.114*j,.53+.13*(j%3)])
 // Junger Baumbestand und offene Blickachsen durch den Innenhof.
 for(const [x,z,h] of [[-818,-403,5],[-808,-418,6.5],[-790,-412,5.2],[-779,-398,5.8],
     [-788,-378,4.7],[-765,-404,5.6],[-753,-383,5.5],[-747,-392,6.8],[-768,-359,4.7],
     [769,-578,4.8],[790,-571,5.3],[800,-554,4.6]])crowns.push([4*x,4*z,Math.round(4*h)])
 for(const [x,z,u,v] of [[-819,-402,-817,-388],[-796,-384,-790,-385],[-792,-389,-793,-405],
     [-788,-379,-786,-367],[-778,-362,-772,-363],[-766,-373,-765,-368],[-778,-389,-771,-390],
     [-750,-380,-744,-381],[-756,-362,-755,-355],[-817,-415,-803,-417]]){
   hedge(x,z,u,v,8)
   for(let i=0;i<5;i++)beds.push([x+.86+(u-x)*i/5,z+.91+(v-z)*i/5,.48+.082*i])
 }
}
