// Nur Klone der Werkbank werden hier getrennt. Hände, Schutzfläche und
// Sichtbarkeit des im Spiel getragenen Schilds gehören weiter dem Spiel.
const T=globalThis.THREE
export const ansichten=[
 {value:'all',label:'Gesamtansicht',hint:'T stellt den Schild auf freier Fläche ab und nimmt ihn in der Nähe wieder auf. Pistole oder Schild zum Bearbeiten wählen.'},
 {value:'pistol',label:'Pistole',hint:'Lauf, Schlitten, Schaft und Schienenwiege gehören zur Pistole. Das Gehäuse gilt für den gesamten Aufbau.'},
 {value:'shield',label:'Schild',hint:'Träger und Ausbau bleiben an der Schutzplatte. T stellt den Schild ab und nimmt ihn wieder auf.'}
]
export function sichtbareTeile(rows,ansicht){
 if(!ansicht)return rows
 if(ansicht==='all')return []
 // Die Schienenwiege sitzt an der Pistole, die anderen Gehäuse am Schild.
 // Beide Ansichten bearbeiten dieselbe Auswahl, auch bei der Feldmontage.
 return rows.filter(r=>r.key==='gehaeuse'||
  ['carrier','detail','extra','laser','zubehoer','beschlag'].includes(r.key)===(ansicht==='shield'))
}
export function trenneSchild(model,ansicht,gun,links=false){
 const platte=model.getObjectByName('Schutzplatte')
 platte.removeFromParent()
 if(ansicht==='pistol')return
 if(ansicht==='shield')model.clear()
 platte.rotation.y=(ansicht==='shield')!==links?-Math.PI/2:Math.PI/2
 platte.position.set(0,0,0)
 // Im Seitenriss genügend Platz vor der tatsächlichen Laufspitze lassen.
 if(ansicht==='all'){
  const spitze=new T.Box3().setFromObject(model).min.z
  platte.position.z=spitze-new T.Box3().setFromObject(platte).max.z-58
 }
 const fenster=new T.Object3D()
 fenster.userData.teil='extra'
 fenster.position.set(0,gun.extra==='guard'?-25:122,22)
 const aufbau=new T.Object3D()
 aufbau.userData.teil='gehaeuse'
 aufbau.position.set(-135,-54,32)
 const leuchte=new T.Object3D()
 leuchte.userData.teil='laser'
 leuchte.position.set(0,21,-60)
 platte.add(fenster,aufbau,leuchte)
 model.add(platte)
}
// Der Ausschnitt bleibt auch beim Drehen gross genug. Fäden und Ausschnitt
// benutzen dieselbe Kamera. Die Grösse des freien Bereichs liefert das Menü.
export function schildVorschau(renderer,menu,benchModel){
 const {gun,ansicht,left}=menu
 let v=menu.vorschau
 if(!v||v.gun!==gun||v.ansicht!==ansicht||v.left!==left){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,7000)
  const model=benchModel(gun.id,{},false,false,gun),points={}
  trenneSchild(model,ansicht,gun,left)
  model.rotation.set(.14,left?-1.38:1.38,-.04)
  model.traverse(n=>{if(n.userData.teil)points[n.userData.teil]=n})
  scene.add(model)
  const box=new T.Box3().setFromObject(model)
  const size=box.getSize(new T.Vector3())
  model.position.sub(box.getCenter(new T.Vector3()))
  camera.position.z=3100
  v=menu.vorschau={gun,ansicht,left,scene,camera,size,points}
 }
 const {scene,camera,size}=v
 const {x,y,width,height}=menu.frei||{x:.5,y:.45,width:.55,height:.35}
 const canvas=renderer.domElement,aspect=canvas.width/canvas.height
 const h=Math.max(size.x/(width*aspect),size.y/height)*1.08,w=h*aspect
 Object.assign(camera,{left:-x*w,right:(1-x)*w,top:y*h,bottom:(y-1)*h})
 camera.updateProjectionMatrix()
 renderer.clearDepth()
 renderer.render(scene,camera)
 return v
}
