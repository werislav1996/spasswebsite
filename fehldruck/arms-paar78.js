// Die Handkamera blickt entlang -Z. Vor dem Anlegen die inneren Ränder
// des Lichtmoduls und der Laufgruppe in Kamerakoordinaten bestimmen.
// Der Griff folgt dem versetzten Modell erst danach, auch links.
const ort=new globalThis.THREE.Vector3()
export function paarabstand78(a,g,view,front,loading,hold){
 if(view.menu||view.install||view.strike||loading>=1||hold>=1)return
 const {body,side,id}=a
 const x=side*body.position.x
 const spitze=ort.set(0,a.height,-front).applyQuaternion(body.quaternion)
 // Die MP-43 trägt beide Laufenden nebeneinander. In der Handkamera
 // wird die ganze Gruppe verschoben, nie ein einzelner Aufsatz.
 const breite=id==='double'?44:22
 let platz=breite-x-side*spitze.x
 if(a.laser?.visible){
  const modul=ort.copy(a.points.laser.position).applyQuaternion(body.quaternion)
  // Die aufgeklappte Staubkappe ragt über den Reflektorring hinaus.
  const radius=id==='hs10'?(g.zubehoer==='licht'?51:32):a.leuchte.visible?24:18
  platz=Math.max(platz,radius-x-side*modul.x)
 }
 if(platz<=0)return
 // Beim Öffnen oder Inspizieren bleiben die freien Bewegungsbahnen
 // erhalten. Die Hände gleiten zum Rand hin etwas weiter nach vorn.
 const weg=platz*(1-hold)*(1-loading)
 body.position.x+=side*weg
 body.position.z-=weg*(1-view.fit)*3
}

// Die Bank zeigt zwei ruhende, gegeneinander versetzte Exemplare. Auch
// beim Drehen der Ansicht darf das obere Magazin nicht im zweiten Gehäuse
// stecken. Nur beim Erstellen des Modells die montierten Teile ausmessen.
export function paarablage78(ablage){
 const [rechts,links]=ablage.children
 const grenze=new globalThis.THREE.Box3()
 const innenR=grenze.setFromObject(rechts).min.x
 const innenL=grenze.setFromObject(links).max.x
 const weg=Math.max(0,(innenL-innenR+8)*.5)
 rechts.position.x+=weg
 links.position.x-=weg
}
