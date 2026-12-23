// Aufgezeichnete Durchflugpunkte [Flugsekunden, Ost, Höhe, Süd].
// Die Kurve wird unabhängig von Zielanzahl, Trefferquote und Blick durchflogen.
// Beide Plätze benutzen dieselbe räumliche Hauptachse, auch bei Rückflügen.
export const wechselzeiten=[80,83.4,183.4,186.8]
export const seekurs=[
 [0,0,0,0],[3,25,8,-3],[7,100,16,-8],[14,238,20,-19],[26,466,16,-12],
 [34,622,17,6],[42,782,21,13],[49,928,27,-2],
 // Vor der Verladung zuerst am nördlichen Kai entlang, im Uhrzeigersinn
 // über die Ostseite zurück. Die rechte Tür zeigt ins Bogeninnere.
 [56,1074,34,-9],[62,1200,40,8],[68,1299,45,93],[73,1306,47,220],
 [77,1256,43,312],[80,1193,39,359],[84,1103,33,381],[90,974,29,350],
 [95,947,28,279],[100,1017,27,202],[106,1119,27,142],[113,1240,31,63],
 // Seearm nördlich des massiven Kaps. Die zweite Kurve beginnt flacher.
 [120,1335,44,-25],[127,1445,39,-55],[135,1563,30,-38],[144,1697,27,25],
 [155,1857,23,115],[166,1988,24,203],[173,2065,27,239],
 [178,2121,33,205],[183.4,2183,39,166],[188,2257,44,171],
 [194,2353,43,223],[201,2414,37,321],[206,2436,32,383],
 // Aus der Bucht in die Hafeneinfahrt. Die Fähre kreuzt rechts des Bugs.
 [211,2505,26,354],[217,2515,21,234],[225,2489,18,84],[231,2528,18,-2],
 [237,2627,17,-46],[243,2730,15,-37],[248,2783,7,-11],[252,2800,0,0]
]
export const landung=seekurs.at(-1)[0]
export function station(t){
 const [a,b,c,d]=wechselzeiten
 return t<a?'tuer':t<b?'vor':t<c?'bug':t<d?'zurueck':'tuer'
}
export function wechselanteil(t){
 const [a,b,c,d]=wechselzeiten
 return t>=a&&t<b?(t-a)/(b-a):t>=c&&t<d?(t-c)/(d-c):0
}
const grenze=x=>Math.max(0,Math.min(1,x)),weich=x=>grenze(x)**2*(3-2*grenze(x))
export function spielraum(t){
 // Die Gasse ist vor dem Kap und entlang der Slipanlage schmaler.
 // Die letzten acht Sekunden gehören dem kontrollierten Einfädeln.
 return (12-4*weich((t-111)/6)*weich((143-t)/7)-3*weich((t-165)/4)*weich((179-t)/4))*
  weich((t-83.4)/4)*weich((183.4-t)/8)
}
function punkt(j,t){
 const a=seekurs[j],b=seekurs[j+1],vor=seekurs[j-1]||a,nach=seekurs[j+2]||b
 const dt=b[0]-a[0],u=(t-a[0])/dt,v=1-u
 const q={t}
 for(const [k,i] of [['x',1],['y',2],['z',3]]){
  const rein=j?(b[i]-vor[i])/(b[0]-vor[0]):0,raus=nach===b?0:(nach[i]-a[i])/(nach[0]-a[0])
  const n=a[i]*v*v*(1+2*u)+b[i]*u*u*(1+2*v)+dt*u*v*(v*rein-u*raus)
  q[k]=i===2?Math.max(Math.min(a[i],b[i]),Math.min(Math.max(a[i],b[i]),n)):n
 }
 return q
}
// Bogenlänge für die Wegmessung. Die Positionsberechnung selbst bleibt
// stetig und benutzt die genaue Zeit der Simulation, ohne Zeitquantisierung.
const teile=[]
let sum=0
for(let j=0;j<seekurs.length-1;j++){
 const t=seekurs[j][0],d=seekurs[j+1][0]-t,n=Math.ceil(16*d)
 for(let k=0;k<=n;k++){
  const q=punkt(j,t+d*k/n),a=teile.at(-1)
  if(k===0&&j){a.j=j;continue}
  if(a)sum+=Math.hypot(q.x-a.x,q.y-a.y,q.z-a.z)
  teile.push({...q,j,at:sum})
 }
}
export const paveWeg={sum,p:teile}
export function grundlage(t){
 t=Math.min(landung,Math.max(0,t))
 let l=0,r=teile.length-1
 while(r-l>1){
  const i=(r+l)>>1
  if(teile[i].t<=t)l=i
  else r=i
 }
 const a=teile[l],b=teile[r],q=punkt(a.j,t)
 const u=(t-a.t)/(b.t-a.t)
 q.meter=a.at+(b.at-a.at)*u
 return q
}
export function fluglage(t,quer=0){
 const q=grundlage(t),a=grundlage(t-.18),b=grundlage(t+.18)
 // Im seitlichen Bogen dreht der aufgezeichnete Kurs den Bug bereits
 // zum Hafen. Die Querführung bleibt an der Flugspur, während die Nase
 // unabhängig von der Eingabe dem Vorbeiflug folgt.
 const spur=Math.atan2(b.x-a.x,a.z-b.z)
 const drehen=(ab,bis)=>weich((t-ab)/(bis-ab))
 const hafen=1.47*drehen(77,85)-1.08*drehen(88,97)-.39*drehen(102,111)
 const werft=1.14*(drehen(171,178)-drehen(181,188))
 // Beim Abflug aus der Werft zeigt die Tür bis zum letzten Moment zum
 // Tor, während das Fahrwerk schon über den Seearm driftet. Die ruhige
 // Drehung im Anschluss bringt die Fährrampe rechts voraus ins Bild.
 const hinaus=drehen(201,204)-drehen(213,217)
 const kurs=spur+hafen+werft+(2.98-3.29*drehen(205,213)-spur)*hinaus
 const yaw=Math.atan2(Math.sin(kurs),Math.cos(kurs))
 const speed=t===0||t>=landung?0:(b.meter-a.meter)/(b.t-a.t)
 return {x:q.x+quer*Math.cos(spur),y:q.y,z:q.z+quer*Math.sin(spur),meter:q.meter,
  yaw,speed,phase:t<128?2:t<landung?3:4}
}
