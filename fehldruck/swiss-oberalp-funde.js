// Die Schlüssel der alten Bestände bleiben an ihren Räumen. x/z ist der
// Mittelpunkt der Auflage, N/E/S/W die Rückwand. Die Griffrichtung zeigt
// vom Möbel in den Raum. Alle Höhen sind relativ zum jeweiligen Fussboden.
const ablagen=[
 ['Skiverleih/hp',-93.2,7.1,'E','hilfe',.94],
 ['Skiverleih/armor',-118.8,15.9,'W','spind',.67],
 ['Gasthaus/hp',-95.4,76.2,'N','bord',.98],
 ['Gasthaus/ammo',-81.7,76.2,'N','tasche',.72],
 ['Skikeller/ammo',-71.3,7.2,'N','werkbank',.92],
 ['Talstation/hp',-52.4,2.7,'N','hilfe',.94],
 ['Talstation/armor',-56.3,18.7,'W','bank',.56],
 ['Talstation/ammo',-31.7,14.6,'E','tisch',.81],
 ['Bergstation/armor',428,-8.3,'N','spind',.67],
 ['Bergstation/hp',442,-8.3,'N','hilfe',.94],
 ['Bergstation/ammo',449.8,-5.1,'E','werkbank',.92],
 ['Bergrettung/hp',443.3,-25.6,'E','rettung',.63],
 ['Empfang/hp',479.15,-4.05,'N','bank',.56],
 ['Empfang/armor',489.55,-4.05,'N','bank',.56],
 ['Empfang/ammo',488,-4.05,'N','wagen',.49],
 ['Garderobe/armor',469.7,11.6,'W','spind',.67],
 ['Hotelbar/hp',477.25,4.45,'N','bord',.98],
 ['Hotelbar/armor',491.78,11.15,'E','spind',.67],
 ['Dachtreppe/armor',492.2,-3.05,'N','spind',.67],
 ['Dachtreppe/ammo',502.35,-3.05,'N','werkbank',.92],
 ['Dachgarten/ammo',535.2,44.8,'S','kiste',.76]
]
const metall=0x445463,holz=0x945933,alu=0x9ba9ae,dunkel=0x27343a
const gruen=0x1e766b,gelb=0xe0a644,hell=0xe6e6dc

export function oberalpAblagen(m){
 const orte=m.oberalpFunde=Object.create(null)
 m.podeste??=[]
 for(const [key,x,z,wand,traeger,h] of ablagen){
  const raum=key.split('/')[0],id=m.id+'/'+key
  // Die Bergrettung wird direkt nach dem Ortsplan in nebenwege ergänzt.
  const {y:boden,phase}=raum==='Bergrettung'?m.nodes.Bergstation:m.nodes[raum]
  const i='NWSE'.indexOf(wand),winkel=i*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  const bank=traeger==='bank',hilfe=traeger==='hilfe'||traeger==='bord'
  const wagen=traeger==='rettung'||traeger==='wagen',schrank=traeger==='spind'||hilfe
  const breite=bank||traeger==='werkbank'?1.48:traeger==='bord'?1.08:1.24
  const farbe=hilfe?gruen:traeger==='spind'?0x335d77:bank?holz:metall
  function teil(u,v,t,w,H,d,farbe,stil=6){
   const b={kind:'sbau',id,bau:true,room:raum,mat:stil===19?'wood':'metal',farbe,stil,
    x:x+c*u+s*t,y:boden+v,z:z+c*t-s*u,w:s?d:w,h:H,d:s?w:d}
   m.solids.push(b)
   return b
  }
  const platte=teil(0,h-.04,0,breite,.08,.9,bank||traeger==='werkbank'?holz:alu,bank||traeger==='werkbank'?19:6)
  const y=platte.y+platte.h/2
  // Der Bodenindex erhält die wirkliche Oberkante. Damit können auch
  // Sprünge auf die Bank auf derselben Platte wie der Vorrat enden.
  m.podeste.push({name:raum,x,y,z,w:platte.w,d:platte.d,phase,mat:platte.mat})
  orte[id]={x,y,z,boden,traeger,winkel,phase}
  const halb=breite/2
  if(wagen){
   for(const j of [-1,1])for(const t of [-.31,.31]){
    teil(j*(halb-.09),.074,t,.076,.148,.14,dunkel)
    teil(j*(halb-.09),h/2+.03,t,.061,h-.22,.06,alu)
   }
   for(const j of [-1,1])teil(j*(halb-.055),h+.24,-.402,.05,.48,.066,metall)
   teil(0,h+.47,-.402,breite-.06,.05,.066,alu)
  }else if(schrank||traeger==='kiste'){
   teil(0,(h-.08)/2,0,breite-.06,h-.08,.86,farbe)
   teil(0,h-.19,.44,.31,.046,.039,dunkel)
  }else{
   for(const j of [-1,1])teil(j*(halb-.095),(h-.08)/2,0,.11,h-.08,.82,metall)
  }
  // Der Rücken bleibt auch an einer offenen Raumkante ein Sichtkörper.
  const oben=schrank?1.98:h+(bank?.52:wagen?.94:.59)
  teil(0,(oben+h)/2,-.444,breite,oben-h,.068,farbe,bank?19:6)
  if(schrank){
   for(const j of [-1,1])teil(j*(halb-.025),(oben+h)/2,0,.05,oben-h,.9,farbe)
   if(hilfe){
    teil(0,1.69,-.395,.33,.094,.03,hell)
    teil(0,1.69,-.394,.094,.33,.032,hell)
   }else{
    for(const v of [1.52,1.61,1.70])teil(0,v,-.397,.68,.043,.024,dunkel)
   }
  }else if(traeger==='kiste'||traeger==='werkbank'||traeger==='tasche'){
   for(const j of [-1,1]){
    teil(j*(halb-.08),h+.047,0,.07,.095,.75,dunkel)
    teil(j*(halb-.16),h+.3,-.368,.074,.54,.03,gelb)
   }
   if(traeger==='kiste'){
    teil(0,2.76,.31,1.96,.12,2.05,metall)
    for(const j of [-1,1])teil(j*.86,1.35,-.49,.096,2.70,.096,metall)
   }
  }
 }
}
