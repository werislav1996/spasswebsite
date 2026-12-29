// Dieselbe Ziehdauer für Bereitschaft, Handkamera und die Markierung
// im Spiel. Ein nachträglicher Schuss kann w.ready noch verschieben.
const dauer={
 compact:.084,fern:.335,flamer:.296,eagle:.165,sechser:.289,rotation:.267,
 uzi:.106,mp5:.135,sg550:.208,akm:.214,m82:.378,gl:.235,rocket:.389,quad:.42,gatling:.48
}
export const ziehzeit=g=>(dauer[g.id]??.14)*(g.grip==='rush'?.87:1)

// Der Griff geht zuerst nach innen, dann senkt sich die Laufmündung.
// Ein langer Lauf muss im Hochformat einen grösseren Winkel zurücklegen.
// Das beim Abbruch mitgenommene Magazin folgt weiterhin seiner Hand.
export function ablegen77(a,view,loading){
 const {wechsel,amount,fov}=view
 if(!wechsel)return
 const weg=wechsel*wechsel
 const b=a.body,lang=Math.min(1,a.front/720)
 const bogen=4*wechsel*(1-wechsel)*amount
 b.position.x-=a.side*(14+12*lang)*bogen
 b.position.y-=(104+166*loading+lang*46)*weg
 b.rotation.x-=(.38+(fov-57)*Math.PI/360+.13*loading)*weg
 b.rotation.z-=a.side*(.069+.043*lang)*bogen
}

// Bei einem eingefrorenen Ladegriff kann eine hochgestellte Kassette
// länger im Bild bleiben als der Lauf. Bestimme den Abstand der höchsten
// Ecke zur unteren Ebene des Sichtkegels nur während des Wegsteckens.
// Die Vorzeichen der drei Koeffizienten wählen die Ecke jeder Teilbox.
export function bildrand77(body,view){
 const t=view.wechsel
 if(!t)return
 const f=Math.tan(view.fov*Math.PI/360)
 let abstand=0
 body.traverseVisible(o=>{
  const g=o.geometry
  if(!g?.attributes.paint||o.material.defines?.INK)return
  if(!g.boundingBox)g.computeBoundingBox()
  const {min,max}=g.boundingBox,m=o.matrixWorld.elements
  const x=m[1]-f*m[2],y=m[5]-f*m[6],z=m[9]-f*m[10]
  const hoehe=m[13]-f*m[14]+x*(x<0?min.x:max.x)+y*(y<0?min.y:max.y)+z*(z<0?min.z:max.z)
  abstand=Math.max(abstand,hoehe+14)
 })
 if(abstand>0){
  body.position.y-=abstand*t*t
  body.updateMatrixWorld(true)
 }
}
