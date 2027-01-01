import {flugkulisse} from './flugkulisse.js'

// Jede statische Charge aus dem Druckbogen hat eine Kugel in
// Weltkoordinaten. Nur benachbarte Kacheln gehören zum Szenengraphen.
// Die beweglichen Gruppen (z. B. der Lift) bleiben eigenständig.
export function sichtweite(detail,THREE,einsatz=false){
 const raster=new Map(),gruppen=[]
 // Der parkierte Zug wird für eine Mission aus seiner Gruppe gelöst
 // und danach vom Auftrag zurückgegeben. Er braucht auch ausserhalb des
 // Sichtfelds einen Elternknoten. Niemals selbst gelöste Objekte einblenden.
 const depot=einsatz?new THREE.Group():null
 const alt=detail.children.slice()
 detail.clear()
 for(const mesh of alt){
   const s=mesh.boundingSphere
   if(!s){
     // Unsichtbare Gärten und Häusergruppen würden mit allen
     // Unterobjekten bei jedem Matrixdurchlauf erneut angefasst.
     if(depot&&mesh.isGroup)depot.add(mesh)
     else detail.add(mesh)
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
   for(const g of gruppen){
     g.visible=(x-g.position.x)**2+(z-g.position.z)**2<305**2
     if(!depot)continue
     if(g.visible&&g.parent===depot)detail.add(g)
     else if(!g.visible&&g.parent===detail)depot.add(g)
   }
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
   if(depot){
     sammeln(depot)
     // Während der Zugfahrt liegt das Parkmodell in keinem Container.
     if(besuchen)for(const g of gruppen)if(!g.parent)sammeln(g)
   }
   for(const {node,luft} of tiles){
     sammeln(node)
     if(luft!==node)sammeln(luft)
   }
 }
 return update
}

// Der Kartenursprung bewegt sich nie. Three.js erzwingt sonst mit
// jedem Update der Szene neue Weltmatrizen bis zum letzten Blatt.
// Unter root liegen ausschliesslich die fertigen Kartennetze. Bei
// nachgeladenen Kacheln die lokalen Transformationen einmal übernehmen.
// Figuren, Türen, Lift und Zug sitzen in anderen, beweglichen Gruppen.
export function ortsfesteKarte(scene,root,detail){
 function fest(o){
   if(o.matrixAutoUpdate)o.updateMatrix()
   o.matrixAutoUpdate=false
 }
 fest(scene)
 fest(detail)
 root.traverse(fest)
 root.addEventListener('childadded',({child})=>child.traverse(fest))
}
