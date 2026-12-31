// Schnitt, Farbe und Austrieb gehören zum ganzen Gehölz entlang
// derselben vermessenen Gartenkante. Die Arten sind gestalterische
// Vorbilder. Die Geodaten enthalten Lage und Höhe, keine Pflanzliste.
const schnitte=[
 // Schatten, Mittelton, Austrieb, Rundung der Flanke, Unruhe am First.
 [0x304f37,0x527646,0x759349,.13,.07], // Liguster
 [0x35512b,0x628134,0x91a14d,.62,.12], // Hainbuche
 [0x1f4538,0x396246,0x527c58,.38,.09], // Eibe
 [0x384f33,0x6b8448,0x9da54a,.73,.17], // Feldahorn
 [0x314c2b,0x516f38,0x769442,.08,.05], // Buchs
 [0x363f2f,0x655337,0x946047,.48,.1]   // Blutbuche
]

export function schnitthecke(face,segment,nah,at,zufall,height){
 const {len,h,x,z,dx,dz,reihe}=segment
 const [dunkel,laub,hell,bogen,welle]=schnitte[reihe%13===0?5:reihe%5]
 const hoch=Math.max(.65,Math.min(h,2.34))
 const y0=at(0,0,0)[1],gefaelle=(at(len,0,0)[1]-y0)/len
 const boden=p=>y0+((p[0]-x)*dx+(p[2]-z)*dz)*gefaelle
 const blatt=(a,b,c,ton)=>face(a,b,c,ton,32,boden,64)
 // Die Stirnringe sind auch beim Wechsel der 32-m-Kacheln deckungsgleich.
 // Die beiden Wellen verlaufen in Weltmetern quer über die Teilstücke.
 function profil(u){
   const s=(x+u*dx)*dx+(z+u*dz)*dz+(reihe%29)
   const f=Math.sin(4.68*s),g=Math.cos(1.77*s)
   const H=hoch*(.978+welle*(.41*f+.36*g-.29)),k=.037*Math.cos(3.23*s)
   const p=(v,t)=>at(u,v,t*H)
   // Die gemessene Kante liegt am Strassenrand. Im quer geneigten
   // Garten kann der rückwärtige Wurzelansatz wesentlich tiefer liegen.
   const fuss=v=>{
     const q=at(u,v,-.139)
     q[1]=Math.min(q[1],height(q[0],q[2])-.104)
     return q
   }
   return [
     fuss(.255+.076*bogen),
     p(.232+k,.49+.15*f),
     p(.227+.105*bogen+k*.37,.947-.069*bogen+.026*g),
     p(.482+.062*g,1),
     p(.717-.119*bogen+k*.41,.922-.085*bogen-.036*g),
     p(.742+k,.513+.127*g),
     fuss(.675-.044*bogen)
   ]
 }
 const hue=[dunkel,laub,hell,hell,laub,dunkel,dunkel]
 const n=nah?Math.ceil(len/.43):1
 let vor=profil(0)
 for(let i=1;i<=n;i++){
   const u=len*(i-1)/n,v=len*i/n,ring=profil(v)
   for(let j=0;j<7;j++){
     const k=(j+1)%7,ton=hue[j]
     blatt(vor[j],ring[j],vor[k],ton)
     blatt(vor[k],ring[j],ring[k],j===2&&zufall()<.33?laub:ton)
     if(i===1&&segment.anfang)blatt(vor[k],vor[j],at(0,.476,hoch*.42),ton)
     if(i===n&&segment.ende)blatt(ring[j],ring[k],at(len,.476,hoch*.42),ton)
   }
   if(nah){
     // Ein seitlicher Trieb und gelegentlich ein Büschel auf der Krone.
     // Die Basis steckt im Heckeninneren. Auch am Einfahrtsende keine
     // Ausleger über die freigehaltene Länge des Abschnitts hinaus.
     const a=v-u,zahl=zufall()<.53?2:1
     for(let j=0;j<zahl;j++){
       const m=u+a*(.4+.2*zufall()),r=a*(.19+.16*zufall())
       const top=(vor[3][1]+ring[3][1]-boden(vor[3])-boden(ring[3]))*.5
       const y=top*(j?.91:.28+.45*zufall()),H=.07+.061*zufall()
       const V=j?.364+.147*zufall():.211+.032*zufall()
       const mitte=at(m,.46,y-.082),spitze=at(m+.33*r,j?V:.191,y+H)
       const ost=at(m+r,V,y),west=at(m-r,V,y+.028)
       const rand=at(m,j?V-.106:V+.056,y-.113)
       const rueck=at(m,j?V+.111:V+.104,y+.054)
       blatt(mitte,rand,ost,dunkel);blatt(mitte,west,rand,dunkel)
       blatt(mitte,ost,rueck,laub);blatt(mitte,rueck,west,laub)
       blatt(spitze,ost,rand,laub);blatt(spitze,rand,west,laub)
       blatt(spitze,rueck,ost,hell);blatt(spitze,west,rueck,j?hell:laub)
     }
   }
   vor=ring
 }
}
