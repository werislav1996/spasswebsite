// E 2 631 000 / N 1 218 000. Die Anschlüsse und Abstände folgen den
// AV-Kanten und SWISSIMAGE 2024. Lokale Achsen auch für die Ausstattung.
export const ribYaw=-Math.atan2(.34975,.93685)
export const hofYaw=-Math.atan2(-.1422,-.98982)
export function axis(x,z,yaw){
 const dx=Math.cos(yaw),dz=-Math.sin(yaw)
 return (u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
}
export const rib=axis(-268.7,-357.55,ribYaw),hof=axis(-304.27,-132.5,hofYaw)
export const faded=0xb6b4a4
// Die freie Westhälfte dient auch als Manövrierfläche. Ein Zugang
// zum Spielplatz unterbricht die äussere Reihe am nördlichen Rand.
export const ribRows=[
 [1,2.98,16],[46,2.98,10],[74,2.98,17],
 [82,13.06,13],[61,17.93,23],[.6,26.80,6],[32.3,26.80,36]
]
// Die beiden Mittelinseln vor den neuen Unterständen freilassen.
export const hofRows=[[42.62,16.36,7],[37.67,16.36,7],[25.79,19.39,6],[20.84,19.39,6],[8.79,22.67,6]]

export function plazaPaint(stroke,parking){
 const landing=axis(-636.84,-402.95,.048)
 for(const side of [-1,1]){
   stroke(landing(-5.74,5.74*side),landing(5.74,5.74*side),.137,faded)
   stroke(landing(5.74*side,-5.74),landing(5.74*side,5.74),.137,faded)
   stroke(landing(.66*side,-1.328),landing(.66*side,1.328),.328,faded)
 }
 stroke(landing(-.78,0),landing(.78,0),.326,faded)
 parking(hof(1.16,3.965),hof(26.56,3.965),hof(1.16,5.649),4,faded)
 for(const [u,v,n] of hofRows){
   parking(hof(u-2.31,v),hof(u-2.31,v+n*2.51),hof(u+2.31,v),n,faded,'front')
 }
 for(const [u,v,n] of ribRows){
   const end=u+n*2.53
   const front=v>15?v-2.355:v+2.355,back=2*v-front
   // Die alte weisse Teilung ist im jüngeren Luftbild kaum noch sichtbar.
   stroke(rib(u,front),rib(end,front),.077,faded)
   for(let i=0;i<=n;i++){
     const m=u+i*2.53
     const wear=(i*7+n)%11
     stroke(rib(m,front),rib(m,front+(back-front)*(wear<3?.29:.65+.03*wear)),.071,faded)
     if(wear<3)stroke(rib(m,back),rib(m,back+.32*(front-back)),.059,faded)
   }
 }
}

function rect(at,l,t,r,b){return [...at(l,t),...at(r,t),...at(r,b),...at(l,b)]}
function circle(x,z,r){
 return Array.from({length:20},(_,i)=>[x+r*Math.cos(i*Math.PI/10),z+r*Math.sin(i*Math.PI/10)]).flat()
}
export function townGround(){
 const areas=[]
 function patch(surface,ring){
   areas.push({type:surface==='garden'?'garden':'yard',surface,rings:[ring]})
 }
 function ribbon(surface,width,points){
   for(let i=0;i<points.length-1;i++){
     const [x,z]=points[i],dx=points[i+1][0]-x,dz=points[i+1][1]-z
     const len=Math.hypot(dx,dz),p=axis(x,z,-Math.atan2(dz,dx))
     patch(surface,rect(p,-.045,-width/2,len+.045,width/2))
     if(i)patch(surface,circle(x,z,width/2))
   }
 }
 // Pflasterband bis zum Trottoir und abgesetzte Lieferzufahrt.
 patch('drive',[-307.5,-136.2,-299.6,-134.8,-300.2,-121.1,-302.1,-111.4,
   -303.3,-98.9,-314.1,-100.7,-313.8,-109.5,-308.2,-108.4,-304.7,-132.3])
 patch('slabs',rect(hof,-.13,-.16,27.97,4.14))
 patch('gravel',rect(hof,16.68,.24,19.54,1.453))
 patch('drive',rect(hof,5.77,12.87,46.3,35.38))
 patch('slabs',rect(hof,5.91,12.865,46.12,14.026))
 for(const [l,t,r,b] of [[18.81,14.31,27.65,18.98],[7,14.12,11.12,21.93],[35.05,14.17,45.16,16.04]]){
   patch('gravel',rect(hof,l,t,r,b))
   patch('slabs',rect(hof,l+.27,t+.23,r-.28,b-.29))
 }
 // Zwei Verbindungen vom Parkplatz zum Ufer. Die befestigten Inseln
 // folgen den Fallschutzflächen des erneuerten Spielplatzes.
 patch('garden',[-294,-351,-287,-365,-271,-369,-243,-368,-225,-362,-205,-359,
   -187,-359,-160,-354,-154,-349,-158,-316,-269,-357.38,-277,-357,-285,-354])
 ribbon('gravel',1.55,[[-204,-331.48],[-202.48,-338.79],[-199.97,-341.61],[-192.73,-347.82],[-189.06,-350.84],[-185.98,-357.93],[-184.16,-359.58]])
 ribbon('gravel',1.47,[[-159,-316.4],[-157.76,-322.8],[-155.45,-334.4],[-153.15,-341.64],[-153.21,-348.16],[-156.7,-354.69]])
 ribbon('gravel',1.21,[[-292.35,-351.58],[-287.34,-357.4],[-282.3,-364.1],[-273.25,-366.85],[-257.33,-366.55],[-239.6,-365.5],[-224.6,-362.36],[-215.29,-358.53]])
 ribbon('grit',1.56,[[-202,-345.44],[-198.3,-348.29],[-194.37,-346.34]])
 patch('gravel',[-262.4,-365.64,-254.15,-364.91,-251.76,-361.91,-253.23,-358.89,-262.35,-359.88])
 patch('gravel',rect(axis(-243,-356.8,-.331),-6.36,-3.21,6.06,2.92))
 patch('grit',[-217,-359.7,-207,-359.21,-201.07,-359.9,-206.82,-351.71,-216.56,-354.38])
 patch('gravel',rect(axis(-179.58,-352.5,-.21),-3.97,-3.35,3.97,3.41))
 patch('gravel',[-171.95,-355.21,-165.67,-354.04,-165.2,-350.77,-161.26,-349.88,-161.16,-345.46,-170,-346.38])
 patch('gravel',rect(axis(-165.11,-332.66,.45),-4.38,-2.07,4.33,2.24))
 patch('grit',circle(-160.86,-340.19,3.06))
 for(const [x,z,r] of [[-186.5,-342.54,4.09],[-201.28,-350.37,3.88],[-193,-336.21,1.96],[-175.34,-332.44,1.35]])
   patch('gravel',circle(x,z,r))
 ribbon('grit',1.02,[[-193,-336.21],[-175.34,-332.44]])
 // Umgang im Schwimmbad. Die vermessenen Wasserflächen haben Vorrang.
 patch('slabs',[617.89,-54.02,622.31,-65.34,634.41,-60.74,648.23,-78.72,
    653.13,-75.32,657.33,-81.62,693.96,-54.79,683.88,-38.19,677.94,-29.19,
    654.07,-45.64,650.75,-39.65,638.14,-47.74,634.91,-45.81])
 patch('gravel',[-636.73,-450.07,-632.69,-450.57,-631.44,-445.74,-636.94,-444.87])
 // Spitalstrasse 51, geschwungener Gartenweg und der frühere Landeplatz.
 ribbon('gravel',1.67,[[-642.3,-452.24],[-644.5,-448],[-651,-447],[-660,-442],[-667,-440],
   [-678.52,-441],[-683,-439],[-687,-435],[-687.35,-429.52],[-684.37,-425.24],
   [-678.92,-424.5],[-670,-427.3],[-662,-426.8],[-650,-424],[-638,-427.39],[-632,-429.64],
   [-624.5,-426.36],[-618,-424],[-608,-426],[-602.4,-432.54],[-602.2,-439],[-606,-443.22],
   [-611.5,-444.77],[-620.7,-442],[-630.21,-441.51],[-635.4,-446.92],[-642.41,-448.4]])
 ribbon('gravel',1.46,[[-659.22,-442.6],[-653.51,-436.74],[-650.47,-430.12],[-646.42,-425.87]])
 patch('splitt',[-691,-423.4,-626,-421,-617,-426,-613.41,-421.71,-616.68,-415.29,-630.97,-415.42,-630.96,-408.1,-642.6,-407.8,-643,-411.57,-689.8,-412.28])
 patch('parkfeld',rect(axis(-636.84,-402.95,.048),-6,-5.95,6,5.95))
 return areas
}
