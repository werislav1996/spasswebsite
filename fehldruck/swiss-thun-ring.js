// Die rechteckigen Betonierfelder grenzen direkt an die Bestandsplatten.
// Knoten auf den Bögen dienen Navigation und Fahrhilfe, ohne eigenen Belag.
const blau=0x345261,gelb=0xe6af43,eisen=0x33434e,licht=0xffdd98
const ost=[
 [367,-60],[373,-71],[374,-84],[374,-212],
 [375.36,-222.35],[379.36,-232],[385.72,-240.28],[394,-246.64],
 [403.65,-250.64],[414,-252],[530,-252]
]
const wasch=[
 [225,24],[235.35,25.36],[245,29.36],[253.28,35.72],[259.64,44],[263.64,53.65],
 [265,64],[265,152],[266.36,162.35],[270.36,172],[276.72,180.28],
 [285,186.64],[294.65,190.64],[305,192],[332,192]
]
const asphalt=0x52595b
export function werkverkehr(m,P,L){
 const N=m.nodes
 const belegt=[...m.rooms,...m.podeste].filter(q=>q.y===6)
  .map(q=>[q.x-q.w/2,q.x+q.w/2,q.z-q.d/2,q.z+q.d/2])
 function feld(name,l,r,t,b,farbe=asphalt,stil=4){
  // Die Innenkanten der drei Wendeplatten stossen stumpf aneinander.
  let flaechen=[[l,r,t,b]]
  for(const [x,X,z,Z] of belegt)flaechen=flaechen.flatMap(([a,c,d,e])=>{
   if(x>=c||X<=a||z>=e||Z<=d)return [[a,c,d,e]]
   const u=Math.max(a,x),v=Math.min(c,X)
   return [[a,u,d,e],[v,c,d,e],[u,v,d,z],[u,v,Z,e]].filter(([i,j,k,h])=>j-i>.001&&h-k>.001)
  })
  for(const [a,c,d,e] of flaechen){
   m.podeste.push({name,x:(a+c)/2,z:(d+e)/2,y:6,w:c-a,d:e-d,
    mat:'concrete',phase:N[name].phase,farbe,stil,ortsbelag:true})
   belegt.push([a,c,d,e])
  }
 }
 for(const p of [[356,390,-218,-58],[356,414,-255,-218],[372,414,-268,-255],[414,547.5,-268,-236]])
  feld('Ostring',...p)
 feld('Ostring',351,356,-218,-85,0x958775,17)
 feld('Ostring',369,390,-58,-51)
 feld('Ostring',390,398,-182,-124,0x827d71,5)
 feld('Ostring',390,414,-218,-195,0x7b7868,5)
 for(const p of [[211,253,9,41],[247,281,27,68],[251,269,16,27],[249,281,68,153],
  [249,305,153,194],[255,264,194,201],[264,305,194,210],[305,345.5,175,210]])
  feld('Waschplatz',...p)
 feld('Waschplatz',244,249,67,153,0x968877,17)
 feld('Waschplatz',281,290,87,153,0x7f807b,5)
 // Kurvenradius 40 m. Die Prüfgerade liegt zwischen zwei Viertelbögen.
 function spur(name,von,bis,linie){
  const beginn=m.ways.length
  const p=linie.map(([x,z],i)=>P(name+' '+(i+1),x,z,6,name==='Prüfgerade'&&z<152?3:4))
  const weg=L([N[von],...p,N[bis]],16,'road')
  for(const e of m.ways.slice(beginn)){e.nurWeg=true;e.werkspur=true}
  return weg
 }
 const ostweg=spur('Lagerkurve','Werkring','Ostring',ost)
 const pruefung=spur('Prüfgerade','Messstrecke','Waschplatz',wasch)
 m.routes.ostring=[...m.routes.tank.slice(0,4),...ostweg,...m.konvoi.ausweich.slice(1)]
 m.routes.waschplatz=[...m.routes.tank.slice(0,3),...pruefung,...m.routes.tank.slice(-3)]
 m.werkspuren=[ostweg,pruefung]
 // Die Kofferausgabe und alle Vorratsplätze bleiben in ihren Räumen.
 // Die Tür der Requisite öffnet östlich vom vorhandenen Sanitätsregal.
 const f=(name,x,z)=>P(name,x,z,6,6)
 const gang=L([N.Requisite,f('Bühnenpforte',1244,27.5),f('Farbgang',1244,36.5),f('Malertor',1248,36.5),
  N.Malersaal,N.Fundus,f('Fundustor',1296.48,31.5),f('Rollengang',1296.48,16),
  f('Warenausgabe',1308,16),N.Laderampe],4.5,'indoor')
 m.abstecher.push(gang)
 const gangfeld=(name,...p)=>feld(name,...p,0x887f72,5)
 gangfeld('Requisite',1240,1248,27.5,45)
 gangfeld('Malersaal',1270,1280.5,37,45)
 gangfeld('Fundus',1292.48,1300.48,12,31.5)
 gangfeld('Laderampe',1300.48,1312,12,20)
 gangfeld('Laderampe',1304,1312,7,12)
 // Der offene Hallengang bekommt Widerlager, Dach und Schussdeckung.
 const teil=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>m.solids.push({kind:'sbau',
  id,bau:true,x,y,z,w,h,d,farbe,stil,mat})
 m.schutz??=[]
 for(const [x,z,w,d] of dachfelder){
  teil('Kulissendach',x,10.73,z,w,.26,d,0x4a5a5d)
  m.schutz.push({x,y:8.3,z,w,d,h:4.6,klang:'atrium'})
 }
 for(const [x,z,w,d] of [[1240.16,36.25,.32,17.5],[1244.16,44.84,7.68,.32],[1275.25,37.16,10.5,.32],
  [1292.64,21.75,.32,19.5],[1298.4,12.16,11.2,.32],[1311.84,13.5,.32,13]])
  teil('Hallensockel',x,6.53,z,w,1.06,d,0x865547,2,'concrete')
 for(const [x,z] of rahmen)teil('Hallenbinder',x,8.3,z,.19,4.6,.19,eisen)
 // Die Hallenkante ist zugleich die Grenze der Ladebucht. Keine Stützen
 // oder Parkplätze in den Schwenkflächen der Ketten.
 teil('Versandhalle',412,11.5,-153,28,11,80,0x52666b)
 teil('Dach Versandhalle',412,17.2,-153,29,.4,81,0x32434d)
 for(const z of [-172,-135])teil('Verladerampe',395,6.53,z,6,1.06,13.5,0x868175,17,'concrete')
 for(const z of [84,136])teil('Prüfstand',287,7.44,z,3,2.88,6,blau)
}

const dachfelder=[[1244,36.25,8,17.5],[1275.25,41,10.5,8],[1296.48,21.75,8,19.5],
 [1306.24,16,11.52,8],[1308,9.5,8,5]]
const rahmen=[[1240.16,28],[1240.16,36.2],[1240.16,44.84],[1247.84,44.84],
 [1270.2,37.16],[1280.3,37.16],[1270.2,44.84],[1280.3,44.84],
 [1292.64,31.32],[1292.64,21.72],[1292.64,12.16],[1300.32,24.2],
 [1309.8,19.84],[1311.84,12.16],[1304.16,7.2],[1311.84,7.2]]

function fahrbahn(k,weg){
 const {flat:F}=k
 // Die Kanten teilen Längs- und Querfugen. Keine Markierung über der
 // Kreuzung oder auf dem höhengleichen Bahnübergang.
 let rest=0
 for(let j=1;j<weg.length;j++){
  const a=weg[j-1],b=weg[j],x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z),yaw=Math.atan2(x,z)
  const linie=(u,t,w,d,c)=>F(a.x+(z*u+x*t)/L,6.027,a.z+(z*t-x*u)/L,w,d,c,4,yaw)
  for(const s of [-1,1]){
   const a=weg[j-2],c=weg[j+1],r=8.6*s
   const halber=(x,z)=>Math.tan(Math.atan2(x*Math.cos(yaw)-z*Math.sin(yaw),x*Math.sin(yaw)+z*Math.cos(yaw))/2)*r
   const an=a?halber(weg[j-1].x-a.x,weg[j-1].z-a.z):0
   const ab=c?halber(c.x-b.x,c.z-b.z):0
   linie(r,(L+an-ab)/2,.153,L-an-ab-.08,0xdad7bf)
  }
  for(;rest+3<L;rest+=9)linie(0,rest+1.5,.17,3,gelb)
  rest=Math.max(0,rest-L)
 }
}

export function ringbild(k,m){
 const {box:B,flat:F,sign:S,wire:W}=k,R=Math.PI/2
 for(const weg of m.werkspuren)fahrbahn(k,weg)
 // Langer Versandflügel, Rolltore, Ladebleche und stirnseitige Lichtbänder.
 for(const z of [-172,-135]){
  B(397.91,10.1,z,.18,6.28,10.4,eisen,6)
  for(let j=0;j<12;j++)B(397.77,7.36+j*.49,z,.13,.41,10.13,0x829193,6)
  B(394.37,13.61,z,7.45,.23,14.77,eisen,6)
  B(391.18,13.42,z,.41,.18,9.95,licht,12)
  S(z===-172?'LAGER 2':'VERSAND',397.68,14.88,z,10.65,1.68,-R,licht,blau)
  for(const d of [-1,1]){
   B(391.91,6.73,z+d*6.14,.18,1.29,.32,gelb,11)
   W(391.16,13.48,z+d*6.44,397.8,10.92,z+d*6.44,.24,eisen,'beam')
  }
 }
 for(const z of [-193.1,-112.9])B(412,13.32,z,23.7,2.2,.2,0x83a2ac,12)
 for(let j=0;j<8;j++)B(425.99,11.79,-187+j*9.6,.26,10.58,.34,eisen,6)
 for(let j=0;j<10;j++)B(412,17.56,-189+j*8,27,.36,1.35,0x8196a1,6)
 for(let j=0;j<9;j++){
  const z=72+j*9.45
  F(265,6.029,z,12.53,.18,0xd8d1b4,4)
  for(const s of [-1,1])F(265+s*1.465,6.021,z-3.08,.78,5.69,0x3e4746,4)
 }
 for(const z of [84,136]){
  B(285.46,7.94,z,.14,.99,5.52,0x8dabb0,12)
  B(287,8.96,z,3.9,.16,6.57,eisen,6)
  for(const a of [-1,1])B(285.34,7.28,z+a*2.4,.18,2.59,.16,gelb,11)
 }
 for(let j=0;j<11;j++)F(281.5+j*1.87,6.019,202.2,1.2,4.35,0xb2aa8b,4,-.47)
 // Gesicherter Fussgang mit offenem Lichtband zur Verladung.
 for(const [x,z,w,d] of dachfelder){
  B(x,10.42,z,w>.9*d?w-.25:.28,.34,w>.9*d?.28:d-.25,eisen,6)
  B(x,10.18,z,w>.9*d?w*.56:.45,.15,w>.9*d?.45:d*.56,licht,12)
  for(const s of [-1,1])B(x+s*w*.27,10.92,z,.61,.13,d-.47,0x91a2a8,6)
 }
 for(const [x,z] of rahmen)B(x,6.87,z,.23,1.17,.23,gelb,11)
 for(const [x,z,a] of [[1244,27.68,0],[1247.81,36.5,-R],[1270.19,41,R],[1280.31,41,-R],[1296.48,31.31,Math.PI],[1308,7.1,Math.PI]]){
  const c=Math.cos(a),s=Math.sin(a)
  B(x,10.02,z,6.66,.57,.26,blau,6,0,a)
  for(const i of [-1,1]){
   B(x+c*2.49*i,7.89,z-s*2.49*i,1.13,3.78,.18,0x55777e,6,0,a)
   B(x+c*1.97*i,7.68,z-s*1.97*i,.1,3.32,.19,gelb,11,0,a)
  }
  F(x,6.029,z,3.84,.22,gelb,11,a)
 }
}
