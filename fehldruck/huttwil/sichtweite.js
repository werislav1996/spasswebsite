import {flugkulisse} from './flugkulisse.js'

// Jede statische Charge aus dem Druckbogen hat eine Kugel in
// Weltkoordinaten. Nur benachbarte Kacheln gehören zum Szenengraphen.
// Die beweglichen Gruppen (z. B. der Lift) bleiben eigenständig.
export function sichtweite(detail,THREE,einsatz=false){
 const raster=new Map(),gruppen=[]
 const alt=detail.children.slice()
 detail.clear()
 for(const mesh of alt){
   const s=mesh.boundingSphere
   if(!s){
     detail.add(mesh)
     if(mesh.isGroup)gruppen.push(mesh)
     continue
   }
   const {x,z}=s.center,u=120*Math.floor(x/120)+60,v=120*Math.floor(z/120)+60
   const key=u*8192+v
   let tile=raster.get(key)
   if(!tile){
     const node=new THREE.Group()
     node.matrixAutoUpdate=false
     tile={node,u,v,r:0}
     raster.set(key,tile)
   }
   tile.r=Math.max(tile.r,Math.hypot(x-u,z-v)+s.radius)
   tile.node.add(mesh)
 }
 // Vier Meter Puffer sichern den alten Sichtradius von 255 m
 // zwischen zwei Aktualisierungen, auch bei diagonaler Bewegung.
 const tiles=[...raster.values()]
 // Beim Laden bündeln, damit ein schneller Schwenk nur die fertigen
 // Gruppen einblendet. Der Rundgang braucht keine zweite Detailstufe.
 if(einsatz)for(const tile of tiles)tile.luft=flugkulisse(tile.node,THREE)
 let a=Infinity,b=Infinity,weit=false,fokus=0
 function update(x,z,uebersicht=false,radius=0){
   for(const g of gruppen)g.visible=(x-g.position.x)**2+(z-g.position.z)**2<305**2
   if(weit===uebersicht&&fokus===radius&&(x-a)**2+(z-b)**2<16)return
   a=x;b=z;weit=uebersicht;fokus=radius
   for(const tile of tiles){
     // Im Zoom nur die Kacheln am Ziel gegen die feineren Originale
     // tauschen. An der Peripherie bleiben die Sammelgruppen erhalten.
     const {u,v,r}=tile,d=(u-x)**2+(v-z)**2
     const nah=fokus&&d<(r+fokus+(tile.aktiv===tile.node?24:0))**2
     const node=weit&&!nah&&tile.luft||tile.node
     if(tile.aktiv&&tile.aktiv!==node)detail.remove(tile.aktiv)
     tile.aktiv=node
     if(d>(r+259)**2){
       if(node.parent)detail.remove(node)
       continue
     }
     if(!node.parent)detail.add(node)
     for(const mesh of node.children){
       const {center:p,radius}=mesh.boundingSphere
       mesh.visible=(p.x-x)**2+(p.z-z)**2<(radius+259)**2
     }
   }
 }
 // Nach Kontextverlust bleiben die alternativen Gruppen abgehängt.
 // Nur beim endgültigen Verlassen die ganze Welt zusammenführen.
 update.einsammeln=besuchen=>{
   function sammeln(node){
     if(!node||node.parent)return
     if(besuchen)node.traverse(besuchen)
     else detail.add(node)
   }
   for(const {node,luft} of tiles){
     sammeln(node)
     if(luft!==node)sammeln(luft)
   }
 }
 return update
}
