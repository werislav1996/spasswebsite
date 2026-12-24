// Die Inspektion ist ein Stichweg auf Höhe des Uferpfads. Der obere
// Brückenbelag, die Treppen und sämtliche bisherigen Knoten bleiben bestehen.
const y=20,west=-68.6,ost=78.8,sued=24.6,ende=-34.5,rand=1.42
const fels=0x706f68,beton=0x928f80,zink=0x849398,gelb=0xdba245
export function pegelweg(m,{P,W}){
 const punkte=[m.nodes.Uferpfad,P('Pegelzugang',west,8.9,y,2),P('Inspektion',west,sued,y,2),
  P('Schutzgang',-26,sued,y,2),P('Stützmauer',29,sued,y,2),P('Westlager',65,sued,y,2),
  P('Bogensteg',ost,sued,y,2),P('Unter der Steinbrücke',ost,16.875,y,2),
  P('Reusssteg',ost,-7,y,2),P('Pegel am Fallbecken',ost,ende,y,2)]
 for(let j=1;j<punkte.length;j++){
  const e=W(punkte[j-1],punkte[j],rand*2,'walk')
  e.nurWeg=e.pegel=true
 }
 m.pegelweg=punkte
 const bau=(id,x,h,z,w,H,d,farbe,stil=17,mat='concrete')=>
  m.solids.push({kind:'sbau',bau:true,id,x,y:y+h,z,w,h:H,d,farbe,stil,mat})
 // Die Platten tragen zugleich die Geschossdecke gegen den Blick von unten.
 const streifen=(x,X,z,Z)=>{
  bau('Pegelsteg',(x+X)/2,-.23,(z+Z)/2,X-x,.46,Z-z,beton)
  m.decks.push([x,X,z,Z,y])
 }
 streifen(west-rand,west+rand,8.6,sued-rand)
 streifen(west-rand,ost+rand,sued-rand,sued+rand)
 streifen(ost-rand,ost+rand,ende-rand,sued-rand)
 const wand=(x,X,z,Z,h=1.1)=>{
  const w=Math.abs(X-x),d=Math.abs(Z-z)
  bau('Stützwand am Pegel',(x+X)/2,h/2,(z+Z)/2,w||.24,h,d||.24,fels,2)
 }
 // Talwärts liegen die Ausgucke zwischen den Stützen der Schutzdecke.
 wand(west-rand,west-rand,9.55,sued+rand)
 wand(west+rand,west+rand,9.55,sued-rand,3.35)
 wand(west+rand,51,sued-rand,sued-rand,3.35)
 wand(west-rand,52,sued+rand,sued+rand)
 bau('Galeriedach',(west+52)/2,3.49,sued,52-west+3.1,.42,3.71,beton)
 for(let x=west-rand;x<53;x+=6.1)bau('Pegelstütze',x,1.7,sued+rand,.42,3.4,.37,beton)
 for(let x=west+1;x<53;x+=7.7)bau('Felsfuss',x,-12.61,sued-.21,7.81,24.38,2.13,fels,2)
 // Freie Schusslinien zwischen den einzelnen Streben, gleicher Verlauf
 // in der Lauf- und der Strahlprobe. Die beiden Ecken sind geschlossen.
 function holm(x,X,z,Z){
  const l=Math.hypot(X-x,Z-z),n=Math.ceil(l/2.7)
  for(const h of [.19,.64,1.06])bau('Steggeländer',(x+X)/2,h,(z+Z)/2,Math.abs(X-x)||.085,.085,Math.abs(Z-z)||.085,zink,6,'metal')
  for(let i=0;i<=n;i++)bau('Geländerstab',x+i*(X-x)/n,.53,z+i*(Z-z)/n,.087,1.09,.087,zink,6,'metal')
 }
 holm(51,ost-rand,sued-rand,sued-rand)
 holm(52,ost+rand,sued+rand,sued+rand)
 holm(ost-rand,ost-rand,ende-rand,sued-rand)
 holm(ost+rand,ost+rand,ende-rand,sued+rand)
 holm(ost-rand,ost+rand,ende-rand,ende-rand)
}

export function pegelbild(k){
 const {box:B,wire:W,sign:S}=k,R=Math.PI/2
 for(let x=west+1.95;x<52;x+=6.1){
  B(x,y+3.18,sued,.36,.2,3.46,0x566362,6)
  B(x,y+.019,sued-.99,5.92,.032,.087,gelb)
  B(x,y+3.039,sued,.19,.099,1.15,0xffe3a9,12)
  W(x,y+3.17,sued+1.45,x,y+2.42,sued+1.06,.102,zink,'beam')
 }
 // Leitungsstrang zum Messschacht mit gekennzeichneten Trennstellen.
 for(const h of [2.48,2.64])B(-8.03,y+h,sued-1.2,117.94,.077,.088,0x495456,6)
 for(let i=0;i<4;i++){
  const x=west+7.7+i*30.5
  B(x,y+1.46,sued-1.23,1.19,1.59,.16,0x566365,6)
  B(x,y+1.46,sued-1.136,1.09,1.47,.05,0x808f8c,6)
  B(x+.4,y+1.34,sued-1.08,.045,.27,.055,0x263536,6)
  B(x,y+2.39,sued-1.195,.12,.44,.074,zink,6)
  B(x,y+.11,sued-1.15,1.37,.21,.32,beton,17)
  S('P 0'+(i+1),x,y+1.84,sued-1.099,.74,.29,0,0xffefce,0x7d3528)
  for(const j of [-1,1])B(x+j*.7,y+2.55,sued-1.144,.061,.34,.036,zink,6)
 }
 B(west+.63,22.41,10.26,2.26,.57,.23,0x344445,6)
 B(west+rand,21.155,10.26,.11,2.31,.13,zink,6)
 S('PEGEL   /   REUSS',west+.63,22.4,10.129,2.16,.48,Math.PI,0xfff4dc,0x264b48)
 S('←   FALLBECKEN',49.1,21.89,sued-1.27,2.83,.49,0,0xfff4dc,0x264b48)
 S('ZURÜCK ZUM UFERPFAD',west+2.2,21.74,sued-1.27,3.5,.45,0,0xfff4dc,0x264b48)
 for(const x of [53,59.7,66.4,73.1,ost]){
  B(x,18.97,sued,.53,1.17,3.06,0x5d645f,17)
  B(x,5.94,sued,.78,25.13,1.81,0x6f6959,2)
  W(x,16,sued,x,19.44,sued+1.24,.23,zink,'beam')
 }
 for(let z=ende;z<22;z+=5.6){
  B(ost,19.22,z,3.02,.63,.52,0x45585f,6)
  W(ost-1.17,19.28,z,ost-4.93,10.2,z,.36,0x55676a,'beam')
  W(ost+1.14,19.32,z,ost-4.93,10.2,z,.36,zink,'beam')
  B(ost-4.85,5.37,z,1.25,10.64,1.84,0x777675,2)
  B(ost,20.021,z,2.67,.035,.086,0x505558,6)
 }
 for(let i=0;i<16;i++)B(ost+1.411,20.64,ende+i*.41,.113,.089,.251,i%2?gelb:0x263536,6)
 S('PEGEL  /  4',ost-1.32,20.874,ende+1.2,1.69,.38,R,0xf5efdb,0x8b382c)
}
