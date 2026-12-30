// swissBUILDINGS3D 3.0 Beta, ©swisstopo. HWB1 wird von tools/huttwil/buildings.py
// erzeugt. Koordinaten in Metern, Ost → X, Höhe → Y und Süd → Z.
export async function loadBuildings() {
 const url = new URL('./data/buildings.bin', import.meta.url)
 const response = await fetch(url)
 if (!response.ok) throw Error('Huttwil · Gebäudedaten fehlen (' + response.status + ')')
 const raw = response.body.pipeThrough(new DecompressionStream('gzip'))
 return decodeBuildings(await new Response(raw).arrayBuffer())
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
