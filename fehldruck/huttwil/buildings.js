import {projectHouses} from './frilopark.js'
// swissBUILDINGS3D 3.0 Beta, ©swisstopo. HWB1 wird von tools/huttwil/buildings.py
// erzeugt. Koordinaten in Metern, Ost → X, Höhe → Y und Süd → Z.
export async function loadBuildings() {
 const url = new URL('./data/buildings.bin', import.meta.url)
 const [response,extra] = await Promise.all([fetch(url),fetch(new URL('./data/infill.bin',import.meta.url))])
 if (!response.ok) throw Error('Huttwil · Gebäudedaten fehlen (' + response.status + ')')
 const raw = response.body.pipeThrough(new DecompressionStream('gzip'))
 // Die beiden Altbauten (GWR 1007) wurden durch Tannenweg 4 und
 // Silostrasse 9 ersetzt. Die neuen Wände folgen den AV-Umrissen.
 const buildings=decodeBuildings(await new Response(raw).arrayBuffer())
   .filter(b=>b.id!==1441322&&b.id!==1441479)
 // Hohlenstrasse 12, 14 und 16 waren im CityGML noch im Bau. Die
 // Grundrisse in MOPUBE haben jetzt je eine eindeutige EGID.
 const completed=new Map([[-104944613,191674026],[-47559601,191674027],[-23833526,191674028],
   // Drei Silos Weierhaus 52f–h. Umrisse in der AV deckungsgleich.
   [-163786772,192088716],[-259901894,192088715],[-113662153,192088714]])
 const ids=new Set(buildings.map(b=>b.id))
 for(const b of buildings){
   const id=completed.get(b.id)
   if(id&&!ids.has(id)){b.surveyId=b.id;b.id=id}
 }
 if(!extra.ok)throw Error('Huttwil · Ergänzende Grundrisse fehlen')
 const {items,version}=await new Response(extra.body.pipeThrough(new DecompressionStream('gzip'))).json()
 if(version!==1||!Array.isArray(items))throw Error('Huttwil · Ungültige Gebäudeliste')
 const metres=pts=>Float32Array.from(pts,v=>v/100)
 for(const [id,residential,r,wall,roof] of items){
   if(ids.has(id)||!Number.isInteger(id)||!wall.length||!roof.length||wall.length%9||roof.length%9||
       r.length<6||r.length%2||![...r,...wall,...roof].every(Number.isInteger))
     throw Error('Huttwil · Ungültiger Gebäudezusatz '+id)
   buildings.push({id,rings:[r.map(v=>v/100)],walls:metres(wall),roofs:metres(roof),
     infill:residential?'home':'shed'})
   ids.add(id)
 }
 // Beim Coop Pronto umfasst der Dachumriss auch die offenen
 // Zapfinseln. Nur die vier bis zum Boden reichenden Shopwände sind
 // ein Hindernis. Das Vordach selbst bleibt in den Dach- und Wanddaten.
 const pronto=buildings.find(b=>b.id===160012328)
 if(pronto)pronto.rings=[[462.2,-117.84,460.85,-108.46,481.49,-105.54,482.81,-114.87]]
 // Am Hof Nr. 46 ist im Gebäudenetz der Raum unter dem Quergiebel
 // mit einem zweiten, schrägen Dach über die gesamte Front geschlossen.
 // Nur diese Füllfläche herausnehmen. Die beiden Wangen, die echte
 // Dachfläche und die Traufkanten bleiben für die Untersicht erhalten.
 const hof=buildings.find(b=>b.id===1441477)
 if(hof){
   const roof=hof.roofs,kept=[]
   for(let j=0;j<roof.length;j+=9){
     const pts=[j,j+3,j+6]
     const fuellung=pts.every(i=>{
       const dx=roof[i]+982.21,dz=roof[i+2]-149.56
       const u=.8878*dx-.4605*dz,v=.4605*dx+.8878*dz
       return u>4.55&&u<22.8&&v>-.05&&v<3.12&&roof[i+1]<7.62
     })
     if(!fuellung)kept.push(...roof.subarray(j,j+9))
   }
   if(kept.length===roof.length-27)hof.roofs=new Float32Array(kept)
 }
 // Beim kleinen Büro des Occasionsplatzes liegen zwischen dem
 // geglätteten Terrain und dem aufgenommenen Dach nur rund 1,7 m.
 // Traufe und obere Wandknoten gemeinsam anheben, Sockel unverändert.
 const buero=buildings.find(b=>b.id===191947468)
 if(buero){
   const min=buero.roofs.reduce((y,v,i)=>i%3===1?Math.min(y,v):y,Infinity)
   const lift=Math.max(0,3.978-min)
   for(const mesh of [buero.roofs,buero.walls])
     for(let i=1;i<mesh.length;i+=3)if(mesh[i]>=min-.03)mesh[i]+=lift
 }
 completeArcade(buildings)
 // Über dem Zugang zu Eriswilstrasse 9b sinkt die Untersicht des
 // Nachbarvordachs im 1-m-Höhenmodell bis auf Augenhöhe. Für das
 // Spiel nur das isolierte Dachstück bis zum Sturz anheben. Grundriss,
 // Hauptdach, Fassaden und Höhen des Hofs bleiben unverändert.
 const vorbau=buildings.find(b=>b.id===1441712)?.roofs
 if(vorbau&&vorbau.length===477&&Math.abs(vorbau[1]-11.63)<.01){
   for(let i=0;i<vorbau.length;i+=9){
     if(Math.max(vorbau[i+1],vorbau[i+4],vorbau[i+7])>11.64)continue
     for(const k of [1,4,7])vorbau[i+k]+=1.158
   }
 }
 projectHouses(buildings)
 return buildings
}

export function decodeBuildings(buffer) {
 const view = new DataView(buffer)
 let offset = 0
 function nextU16() {
  const v = view.getUint16(offset, true)
  offset += 2
  return v
 }
 function nextI32() {
  const v = view.getInt32(offset, true)
  offset += 4
  return v
 }
 const invalid = () => Error('Huttwil · Gebäudedaten beschädigt')
 if (view.byteLength < 8 || nextI32() !== 0x31425748) throw invalid() // HWB1
 const count = nextI32()
 if (count <= 0 || count * 20 > view.byteLength - 8) throw invalid()
 const houses = []
 for (let i = 0; i < count; ++i) {
  const id = nextI32(), x = nextI32(), z = nextI32()
  const vertices = nextU16(), walls = nextU16(), roofs = nextU16(), contours = nextU16()
  const width = vertices > 256 ? 2 : 1
  const size = vertices * 6 + (walls + roofs) * 3 * width + contours * 14
  if (!vertices || !roofs || offset + size > view.byteLength) throw invalid()
  const points = new Float32Array(vertices * 3)
  for (let j = 0; j < points.length; j += 3) {
   points[j] = (x + nextU16()) / 100
   points[j+1] = view.getInt16(offset, true) / 100
   offset += 2
   points[j+2] = (z + nextU16()) / 100
  }
  function faces(n) {
   const result = new Float32Array(n * 9)
   for (let k = 0; k < result.length; k += 3) {
    const v = (width === 1 ? view.getUint8(offset++) : nextU16()) * 3
    if (v >= points.length) throw invalid()
    result[k] = points[v]
    result[k+1] = points[v+1]
    result[k+2] = points[v+2]
   }
   return result
  }
  const house = {id, walls:faces(walls), roofs:faces(roofs), rings:[]}
  for (let j = 0; j < contours; ++j) {
   const n = nextU16(), ring = []
   if (n < 3 || offset + n * 4 > view.byteLength) throw invalid()
   for (let k = 0; k < n; ++k) ring.push((x + nextU16()) / 100, (z + nextU16()) / 100)
   house.rings.push(ring)
  }
  houses.push(house)
 }
 if (offset !== view.byteLength) throw invalid()
 return houses
}

// Marktgasse 7b. Im CityGML fehlt der strassenseitige Gebäudeteil unter dem
// vorhandenen Dach. Die Bodenbedeckung BBF 0 der Berner Vermessung schliesst
// hier an Nr. 7a an. Die Kontur dient zugleich dem Plan und den Kollisionen.
function completeArcade(buildings){
 const h=buildings.find(b=>b.id===502116807)
 const r=h?.rings[0]
 // Eine spätere, vollständige Lieferung nicht ein zweites Mal ergänzen.
 if(!r||r[0]!==186.66||r[1]!==-174.69||r[4]!==195.26||r[5]!==-171.61)return
 const wall=Array.from(h.walls),foot=.45
 const points=[[186.66,-174.69,17.56],[184.24,-168.06,17.58],
   [192.96,-164.90,17.74],[195.26,-171.61,17.01]]
 for(let i=1;i<points.length;i++){
   const [x,z,h]=points[i-1],[u,v,t]=points[i]
   wall.push(x,foot,z,u,foot,v,x,h,z,x,h,z,u,foot,v,u,t,v)
 }
 r.splice(2,2,184.24,-168.06,192.96,-164.90)
 h.walls=new Float32Array(wall)
}
