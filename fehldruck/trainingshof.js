// Ein Plan für Zeichnung, Geschosse und Wegfindung. Die drei Durchgänge
// hinter der Stirnwand sind echte Laufwege und keine Blickwinkel-Auslöser.
export const einstiege=[8,18,28].map(x=>({x,y:0,z:36}))
export const posten=[
 [14,0,40,'guard'],[8,0,49,'guard'],[28,0,46,'guard']
]
export const streifen=[
 ['Querbahn',20,40,null,[[22,40,1.15,25,40],[18,40],[14,40,1.4,10,40]]],
 ['Westlager',8,55,null,[[8,56,1.2,6,58],[10,56],[10,49,1.1,10,44]]],
 ['Ostgang',28,52,null,[[28,52],[30,55,1.4,30,61],[30,48],[28,46,1.2,28,41]]]
]
const solids=[]
function block(kind,x,z,w,h,d,mat='metal'){
 solids.push({kind,x,y:h/2,z,w,h,d,mat})
}
for(const x of [4,32])block('wall',x,56,.36,6.4,44.36,'concrete')
for(const z of [34,78])block('wall',18,z,28,6.4,.36,'concrete')
for(const {x} of einstiege)block('gateScreen',x,38,5.4,3.4,.42)
// Behälter schirmen beide Patrouillen ab. Die lange Mittellinie bleibt frei.
block('container',12.6,53,2.9,2.62,8)
block('container',24,56,2.9,2.62,9)
block('container',8.8,63,6,2.62,2.9)
block('baffle',24.1,66,7.1,2.56,.38)
block('baffle',13.2,69,6.35,2.56,.38)
for(const [x,z,w,h,d] of [[15,43,2.7,1.31,1.3],[21.7,43,2.2,1.27,1.5],
 [19.9,49,2.2,1.3,1.2],[16.1,55,1.8,1.27,1.3],[20.8,60,2.2,1.13,1.36],
 [25,46,2,1.21,2.4],[8.4,59,2.5,1.3,1.28],[29.7,61,2.1,1.3,1.06],
 [18,71.2,3.3,.99,.72]])block('crate',x,z,w,h,d,'wood')
for(const [x,z] of [[15.65,64],[21.2,54],[17.96,38.32]])block('target',x,z,1.12,2.07,.19,'wood')
export const hof={solids,decks:[],ramps:[],rails:[]}
