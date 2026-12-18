// Masse in Metern. +Z zeigt zur Vorderseite der Möbel.
export const roomNames = ['Wohnzimmer', 'Küche', 'Schlafzimmer', 'Badezimmer', 'Spielzimmer', 'Garten']
export const centers = [[0,0],[7,0],[-7,0],[-7,6],[0,6],[7,6]].map(([x,z],room)=>({x,y:0,z,room}))
export function point(room,x,z,y=0) {
  return {x:x+centers[room].x, y, z:z+centers[room].z, room}
}
export function roomAt(p) {
  return (p.z>3 ? [3,4,5] : [2,0,1])[p.x < -3.5 ? 0 : p.x > 3.5 ? 2 : 1]
}
// Möbelzentrum, Breite, Tiefe, Höhe und abweichende Hindernisse (z.B. Tischbeine).
export const plan = [
  [
    ['blanket',0,-2.13,2.75,1.32,.52],
    ['sofa',-2.57,-1.83,1.23,2.1,.47],
    ['tree',2.58,-1.99,1.16,1.35,1.31],
    ['table',-1.63,.76,1.38,.86,.77,[[-.54,-.32,.09,.09],[.54,-.32,.09,.09],[-.54,.32,.09,.09],[.54,.32,.09,.09]]],
    ['box',1.62,1.77,.98,1.31,.39],
    ['cave',-1.72,2.46,1.06,.87,.77],
    ['tv',-3.1,1.85,.54,1.86,1.45],
    ['shelf',3.12,1.98,.54,1.65,2.18],
    ['lamp',1.65,-2.57,.43,.43,1.7]
  ],
  [
    ['kitchen',-.8,-2.56,5.12,.81,.92],
    ['fridge',2.48,-2.48,1.07,.93,2.12],
    ['food',-1.67,1.43,.46,.46,.1],
    ['water',-.95,1.43,.46,.46,.1],
    ['dining',2.12,.74,1.64,1.38,.8,[[-.66,-.55,.1,.1],[.66,-.55,.1,.1],[-.66,.55,.1,.1],[.66,.55,.1,.1]]],
    ['chair',2.05,1.89,.68,.69,.54], ['stool',2.02,-.47,.6,.62,.53],
    ['hutch',-2.36,2.59,1.82,.51,1.35]
  ],
  [
    ['bed',-.96,-1.59,2.63,2.45,.94,[[-1.15,-1.1,.17,.17],[1.15,-1.1,.17,.17],[-1.15,1.05,.17,.17],[1.15,1.05,.17,.17]]],
    ['wardrobe',-3,.58,.78,2.44,2.39],
    ['nightstand',.92,-2.33,.81,.85,.68],
    ['laundry',2.41,-1.74,.93,.89,.72],
    ['basket',-1.78,1.74,1.53,1.19,.19],
    ['dresser',2.21,2.52,1.85,.67,.96]
  ],
  [
    ['sink',1.57,-2.51,2.03,.77,.94],
    ['tub',-2.51,-1.65,1.39,2.25,.72],
    ['litter',-2.51,1.83,1.42,1.02,.32],
    ['towel',1.62,2.39,1.21,.85,.44],
    ['bathbasket',2.76,1.78,.73,.74,.8],
    ['rail',-3.25,.42,.29,1.14,1.6]
  ],
  [
    ['tunnel',-2.32,0,1.11,1.8,1.03,[[-.49,0,.09,1.83],[.49,0,.09,1.83]]],
    ['step',1.65,-2.26,.85,.92,.46], ['perch',2.5,-2.26,.84,.92,.98],
    ['summit',2.52,-1.37,.92,.84,1.53],
    ['hammock',-2.02,2.28,1.85,1.03,.62],
    ['carton',1.87,2.16,1.12,1.37,.4],
    ['board',3.06,1.87,.55,1.76,.24],
    ['toyShelf',-2.14,-2.59,2.24,.59,1.53]
  ],
  [
    ['bench',.29,2.34,2.23,.91,.47],
    ['shed',2.19,-1.95,2.05,1.7,2.23],
    ['apple',-2.5,-1.89,1.02,1.09,2.74],
    ['flowers',2.97,.85,.7,3.28,.49],
    ['terrace',-1.98,1.77,1.22,1.07,.84,[[-.44,-.41,.1,.1],[.44,-.41,.1,.1],[-.44,.41,.1,.1],[.44,.41,.1,.1]]],
    ['bush',-3,2.6,.62,.58,.78]
  ]
]
// Der letzte Abschnitt auf erhöhte Flächen ist ein Sprung. Über den Kratzbaum
// und die Kletterlandschaft führt die Folge der Zwischenpodeste.
export function makeSpots(){
  const spots={}, approaches={}
  function put(room,key,x,z,y=0,via){
    spots[key]=point(room,x,z,y)
    if (via) approaches[key]=typeof via==='string' ? via : point(room,...via)
  }
  put(0,'blanket',0,-1.96,.52,[0,-1.06])
  put(0,'window',.8,-2.2,.52,'blanket')
  put(0,'sofa',-2.48,-1.45,.47,[-2.48,-.38])
  put(0,'pillow',-2.44,-2.12,.56,'sofa')
  put(0,'scratch',2.55,-.94)
  put(0,'landing',2.33,-1.74,.65,'scratch')
  put(0,'tree',2.8,-2.31,1.31,'landing')
  put(0,'box',1.62,1.776,.035,[1.6,.78])
  put(0,'cave',-1.72,2.41,.06,[-1.72,1.62])
  put(0,'rug',.43,.5)
  put(0,'sun',.86,-.72)
  put(0,'curtain',1.2,-1.9,.52,'window')
  put(0,'table',-1.63,.76)
  put(0,'tv',-2.43,1.57)
  put(1,'food',-1.67,1.01)
  put(1,'water',-.95,1.01)
  put(1,'kitchen',-.4,-1.63)
  put(1,'chair',2.05,1.92,.54,[1.23,1.92])
  put(1,'counter',.94,-2.47,.92,[.94,-1.6])
  put(2,'bed',-.87,-1.06,.94,[-.87,.01])
  put(2,'duvet',-.83,-1.86,.98,'bed')
  put(2,'underBed',-.83,-1.69)
  put(2,'laundry',2.41,-1.74,.69,[2.41,-.82])
  put(2,'basket',-1.78,1.74,.19,[-.57,1.74])
  put(3,'litter',-2.51,1.83,.14,[-1.42,1.83])
  put(3,'sink',1.48,-2.43,1.03,[1.48,-1.65])
  put(3,'towel',1.62,2.39,.44,[1.62,1.52])
  put(3,'mat',-.58,.63)
  put(4,'tunnelIn',-2.32,-1.3)
  put(4,'tunnel',-2.32,0)
  put(4,'tunnelOut',-2.32,1.3)
  put(4,'step',1.65,-2.26,.46,[.74,-2.26])
  put(4,'perch',2.5,-2.26,.98,'step')
  put(4,'summit',2.52,-1.37,1.53,'perch')
  put(4,'hammock',-2.02,2.28,.62,[-.72,2.28])
  put(4,'carton',1.87,2.17,.04,[.9,2.16])
  put(4,'board',2.52,1.12)
  put(5,'garden',0,.4)
  put(5,'bench',.29,2.29,.47,[.29,1.45])
  put(5,'grass',-1.51,-.79)
  put(5,'butterfly',1.91,.77)
  put(5,'terrace',-1.98,1.77)
  put(5,'leaf',-1.13,.26)
  put(5,'bird',.68,-1.61)
  return {spots,approaches}
}
export function surface(p) {
  const i=roomAt(p), {x,z}=centers[i], a=p.x-x,b=p.z-z
  if(i===5)return b>1&&a<-.99?'wood':'grass'
  if((i===0&&Math.hypot(a/2.28,(b-.3)/1.52)<1)||
     (i===2&&Math.abs(a)<2.16&&Math.abs(b-.58)<1.38)||
     (i===3&&Math.hypot(a+.35,b-.52)<1.13)||
     (i===4&&Math.abs(a)<2.9&&Math.abs(b)<2.2)) return 'carpet'
  return i===1||i===3?'tile':'wood'
}

// Offene Verbindung jeweils in der Wandmitte. Die beiden Zimmer links
// sind über die Spielstube und das Wohnzimmer erreichbar.
export const doors = [[2,0],[0,1],[0,4],[1,5],[3,4],[4,5]]
export function doorway(i,j) {
  return doors.some(([a,b])=>(a===i&&b===j)||(b===i&&a===j))
}
