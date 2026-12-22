// Die Meterkoordinaten gelten für die Werkhalle und die anschliessende Strasse.
// Die Plattenausgabe liegt auf der Laborseite der gesicherten Tür. Es gibt
// keine Treppe von der Werkstatt durch die Decke zur Redaktion.
export function anbau({east,south,door,prop,desk,bobbin,windowRun}){
 const fluegel=(fn,a,b,at,y,h,oeffnungen,material='plaster')=>{
  let start=a
  for(const [von,bis,hoehe=2.42] of oeffnungen){
   if(von>start)fn(start,von,at,y,h,material,.24)
   door(fn,von,bis,at,y,hoehe,h)
   start=bis
  }
  if(start<b)fn(start,b,at,y,h,material,.24)
 }
 // Der Verkehr läuft unter dem Bahnviadukt durch. Die drei Stützen liegen
 // auf der Achse der sichtbaren Pfeiler, die Durchfahrt ist 4 m hoch.
 for(const [a,b] of [[0,4],[16,22],[32,36.5],[39.7,104]])east(a,b,84,0,2.2,'wire')
 south(84,98,2,0,4.1,'brick')
 south(84,98,43,0,3.6,'wire')
 east(2,43,98,0,4.1,'brick')
 for(const x of [15,30])prop('viadukt','tile',x,87,1.34,4.6,2)
 fluegel(south,84,98,18,0,4.1,[[88,91.5,3.45],[94,95.34]],'brick')
 for(const [a,b] of [[2,4],[8,12],[16,18]])east(a,b,84,0,4.1,'plaster')
 for(const x of [6,14])east(x-2,x+2,84,3.47,.63,'lintel')
 for(const [x,z,h] of [[3.56,89.8,2.46],[3.56,92,1.38],[6.24,96.55,2.67],[8.6,96.55,1.38],
   [11.85,92.87,2.03],[14.11,92.87,1.42],[14.11,95.13,2.04]])bobbin(x,z,h)
 desk(7.88,87,2.11,.76)
 prop('ladegut','paper',20.41,96.68,2.78,1.16,1.68)
 // Nur die abgestellte Pritsche und ihre lose Ladung. Dianas
 // fahrender Lieferwagen ist ein eigener, missionsrelevanter Körper.
 Object.assign(prop('pritsche','metal',35.2,93.58,2.62,2.86,7.62),{damageId:'annahmePritsche',brand:'tank'})
 Object.assign(prop('ladegut','paper',39.2,96.3,1.64,.89,1.48),{damageId:'annahmeBallen',brand:'papier'})
 // Ein Zweitweg hinter dem Fotolabor. Die zwei Anschlüsse münden beide
 // nördlich der gesicherten Plattentür. Die Archivschleuse bleibt erhalten.
 south(4,32,100,0,5)
 fluegel(south,4,32,100,5,5,[[15.44,16.72],[26.32,27.61]],'brick')
 south(32,47.04,100);door(south,47.04,48.45,100,0,2.55,10);south(48.45,51.7,100)
 east(100,115,12,5,4,'plaster')
 east(100,115,32,5,4,'plaster')
 south(12,14,115,5,4,'brick');windowRun('plattenlicht',14,23,115,false,5,4,5)
 south(23,32,115,5,4,'brick')
 fluegel(east,100,115,21.8,5,4,[[102.34,103.61],[110.32,111.6]])
 fluegel(south,21.8,32,105,5,4,[[23.3,24.5],[29.18,30.4]],'partition')
 south(15,19.26,106.72,5,3.97,'glass',.1)
 desk(109.42,13.09,4.65,1,5)
 desk(112.83,26.6,2.32,1,5)
 prop('archivregal','metal',106,26.74,.64,2.1,4.91,5)
 prop('archivregal','metal',110,31.48,7.64,2.1,.63,5)
 prop('archivregal','metal',101.1,30.39,.64,2.1,1.67,5)
 prop('archivregal','metal',103.39,12.71,4.12,2.1,.63,5)
 // Arbeitsplätze im Erdgeschoss. Der Gang schliesst zweimal an den
 // vorhandenen Personalanbau an, die Wände stehen über denselben Achsen.
 east(100,115,32,0,4.92,'brick')
 south(32,35,115,0,4.92,'brick');windowRun('schlosserei',35,43,115,false,0,4.92,4)
 south(43,46,115,0,4.92,'brick')
 fluegel(east,100,115,46,0,3.5,[[101.3,102.54],[104.3,105.62]])
 fluegel(south,32,46,105,0,4.92,[[34.56,35.86],[42.45,43.71]],'partition')
 fluegel(east,105,115,40.32,0,4.92,[[109.1,110.38]])
 desk(110.84,33.08,5.73,1.16)
 desk(110.54,37.9,2.18,1.15,0,'desk',.84)
 prop('locker','metal',100.71,36.32,.84,2.13,5.15)
 prop('locker','metal',103.07,32.81,2.48,2.12,.86)
 prop('ladegut','paper',113.26,45,1.66,1.45,1.42)
 // Doppelverglasung auf dem vorhandenen Steg. Die Mitte bleibt frei für
 // die angekündigte Salve und den Rückweg über die Leiter.
 for(const z of [16.21,19.79])east(52,63.9,z,5.04,3.06,'glass',.072)
}

export const redaktionBetreten=p=>p.y>4.36&&p.x>64.4&&p.z<32
export const amFalzwerk=p=>p.z>32&&p.z<66&&p.x<64&&p.x>34
