// swissALTI3D ©swisstopo. x = E − 2631000, z = 1218000 − N, y = H − 640.
// Die Raster für Aussenraum und Zentrum werden in tools/huttwil/terrain.py erzeugt.
const region = [-3200, -2400, 2800, 2800, 4]
const centre = [-1200, -1000, 1200, 800, 1]
const east = [1200, -1000, 1800, 800, 1]
const north = [200, -2400, 1800, -1000, 1]
const west = [-2400, -1000, -1200, 1800, 1]
const northwest = [-2400, -1400, 200, -1000, 1]
const size = 200

// Distanz zum äusseren Rand der fünf zusammenhängenden Ausschnitte.
// Innere Nähte teilen zentimetergenau denselben Höhenwert.
function boundary(x,z) {
  return Math.min(x+2400,1800-x,z+2400,1800-z,Math.max(x-200,z+1400),Math.max(-1200-x,800-z))
}

async function grid([west, north, east, south, step], outside, label=step) {
  const url = new URL('./data/terrain-' + label + '.bin', import.meta.url)
  const resp = await fetch(url)
  if (!resp.ok) throw Error('Gelände fehlt (' + resp.status + '): ' + url.pathname)
  const data = await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const cols = (east - west) / step + 1, rows = (south - north) / step + 1
  if (data.byteLength !== cols * rows * 2) throw Error('Ungültige Geländedaten: ' + url.pathname)
  const cm = new DataView(data), metres = new Float32Array(cols * rows)
  for (let row = 0, i = 0; row < rows; ++row) {
    let delta = 0
    for (let col = 0; col < cols; ++col, ++i) {
      delta += cm.getInt16(i * 2, true)
      const h = delta + (row ? cm.getInt16((i - cols) * 2, true) : 0)
      cm.setInt16(i * 2, h, true)
      metres[i] = h * .01
    }
  }
  if (outside) {
    const join = await outside
    // Den Rand des 1-m-Rasters an die gröberen Dreiecke anschliessen.
    for (let row = 0; row < rows; ++row) {
      for (let col = 0; col < cols; ++col) {
        const edge = boundary(west+col,north+row)
        if (edge >= 8) continue
        const i = row * cols + col, h = join(west + col * step, north + row * step)
        metres[i] = h + (metres[i] - h) * edge / 8
      }
    }
  }
  return function sample(x, z) {
    const fx = Math.max(0, Math.min(cols - 1, (x - west) / step))
    const fz = Math.max(0, Math.min(rows - 1, (z - north) / step))
    const col = Math.min(cols - 2, fx | 0), row = Math.min(rows - 2, fz | 0)
    const i = row * cols + col, u = fx - col, v = fz - row
    // Gleiche Diagonale NW–SO wie die sichtbare Oberfläche.
    const a = metres[i], c = metres[i + cols + 1]
    return u > v
      ? a * (1 - u) + metres[i + 1] * (u - v) + c * v
      : a * (1 - v) + metres[i + cols] * (v - u) + c * u
  }
}

function central(x, z) {
  return boundary(x,z) >= 0
}

export async function loadTerrain() {
  const base = grid(region)
  const [outside, inside, hillside, fields, fringe, ridge] = await Promise.all([
    base,grid(centre,base),grid(east,base,'east'),grid(north,base,'north'),
    grid(west,base,'west'),grid(northwest,base,'northwest')
  ])
  function height(x,z) {
    if(!central(x,z))return outside(x,z)
    if(z < -1000)return x<200?ridge(x,z):fields(x,z)
    if(x <= -1200)return fringe(x,z)
    if(x > 1200)return hillside(x,z)
    return inside(x,z)
  }
  return {height}
}

// Die Ränder bleiben bei jeder Detailstufe vollständig aufgelöst. Die Dreiecke
// des Randstreifens treffen so ohne Risse auf die Nachbarkachel.
function template(step, edge) {
  const n = size / step, width = n + 1
  const points = [], faces = []
  function point(x, z) {
    points.push(x, z)
    return points.length / 2 - 1
  }
  for (let j = 0; j <= n; ++j)
    for (let i = 0; i <= n; ++i) point(i * step, j * step)

  function side(mid, start, end, dx, dz) {
    let prev = start
    if (dx || dz) {
      for (let d = edge; d < step; d += edge) {
        const p = point(points[2 * start] + d * dx, points[2 * start + 1] + d * dz)
        faces.push(mid, prev, p)
        prev = p
      }
    }
    faces.push(mid, prev, end)
  }
  for (let j = 0; j < n; ++j) {
    for (let i = 0; i < n; ++i) {
      const a = j * width + i, b = a + width, c = b + 1, d = a + 1
      if (step > edge && (i === 0 || j === 0 || i === n - 1 || j === n - 1)) {
        const mid = point((i + .5) * step, (j + .5) * step)
        side(mid, a, b, 0, i === 0 ? 1 : 0)
        side(mid, b, c, j === n - 1 ? 1 : 0, 0)
        side(mid, c, d, 0, i === n - 1 ? -1 : 0)
        side(mid, d, a, j === 0 ? -1 : 0, 0)
      } else faces.push(a, b, c, a, c, d)
    }
  }
  return {points: new Uint16Array(points), index: new Uint16Array(faces)}
}

// Gemeinsame Stufen für Boden und Auflagen. ox, oz = nordwestliche Kachelecke.
export function terrainStep(x, z, ox, oz, distance = 1300, edge = central(ox+size/2,oz+size/2)?1:4) {
  const dx = Math.max(ox - x, x - ox - size, 0)
  const dz = Math.max(oz - z, z - oz - size, 0)
  const d = Math.sqrt(dx * dx + dz * dz)
  return d > distance ? 0 : Math.max(edge, d < 100 ? 1 : d < 260 ? 2 : d < 500 ? 4 : d < 900 ? 8 : 20)
}

export function drawTerrain({THREE, root, material, height, ways, surface, distance = 1300}) {
  const grass = material(0x87945b, 23)
  const templates = new Map(), tiles = []
  // In den äusseren 4-m-Daten wird nur um die Pfade feiner abgetastet.
  // Ein Randüberstand nimmt jeweils auch die Nachbarkachel mit, wenn
  // der bearbeitete Streifen bis auf die gemeinsame Kante reicht.
  const trailTiles=new Set()
  const key=(x,z)=>Math.floor(x/size)*128+Math.floor(z/size)
  for(const {pieces} of ways?.trails?.values()??[])for(const {x,z} of pieces){
    for(const i of [-6,6])for(const j of [-6,6])trailTiles.add(key(x+i,z+j))
  }
  for (let z = region[1]; z < region[3]; z += size) {
    for (let x = region[0]; x < region[2]; x += size) {
      const edge = central(x + size / 2, z + size / 2) || trailTiles.has(key(x,z)) ? 1 : 4
      tiles.push({x, z, edge, step: 0, mesh: null})
    }
  }
  function* build(tile, step, flug) {
    const key = step * 10 + tile.edge
    if (!templates.has(key)) templates.set(key, template(step, tile.edge))
    const {points, index} = templates.get(key)
    const vertices = new Float32Array(3 * points.length / 2)
    const normals = new Float32Array(vertices.length)
    let unten = Infinity, oben = -Infinity
    for (let k = 0, m = 0; k < points.length; k += 2, m += 3) {
      const x = tile.x + points[k], z = tile.z + points[k + 1]
      vertices[m] = x
      const y = height(x, z)
      vertices[m + 1] = y
      if (flug) {
        unten = Math.min(unten, y)
        oben = Math.max(oben, y)
      }
      vertices[m + 2] = z
      // Die Ableitung ist unabhängig von der Detailstufe auf beiden Seiten
      // einer Kachelgrenze identisch.
      const a = height(x - 1, z) - height(x + 1, z)
      const b = height(x, z - 1) - height(x, z + 1)
      const s = 1 / Math.sqrt(a * a + 4 + b * b)
      normals[m] = a * s
      normals[m + 1] = 2 * s
      normals[m + 2] = b * s
      // Auf dem Boden muss die Kachel sofort bereitstehen. In der Luft
      // bleibt die bisherige Kachel bis zur vollständigen Verfeinerung liegen.
      if (flug && (k & 511) === 510) yield
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
    g.setIndex(new THREE.BufferAttribute(index, 1))
    // Beim ersten sichtbaren Bild die 40'401 Punkte einer Nahkachel
    // nicht nochmals vollständig für die Begrenzung durchlaufen.
    if (flug) g.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(tile.x + size / 2, (unten + oben) / 2, tile.z + size / 2),
      Math.hypot(size, size, oben - unten) / 2 + 0.001,
    )
    const mesh = new THREE.Mesh(g, surface?.(tile.x, tile.z, step, grass) || grass)
    mesh.name = 'Gelände ' + tile.x + '/' + tile.z
    tauschen(tile, step, mesh)
  }
  function tauschen(tile, step, mesh) {
    if (tile.mesh) {
      root.remove(tile.mesh)
      tile.mesh.geometry.dispose()
      if (tile.mesh.material !== grass) tile.mesh.material.dispose()
    }
    tile.mesh = mesh
    tile.step = step
    if (mesh) root.add(mesh)
  }
  // Die Grundabdeckung folgt dem Orbit (bis 246 m Versatz plus 1250 m
  // Sensorreichweite). Beim Schwenk bleiben bereits scharfe Kacheln erhalten.
  let begonnen
  function flugkarte(x, z, luft) {
    const weg = []
    for (const tile of tiles) {
      const dx = Math.max(tile.x - x, x - tile.x - size, 0)
      const dz = Math.max(tile.z - z, z - tile.z - size, 0)
      const d = Math.sqrt(dx * dx + dz * dz)
      const basis = luft.boden ? terrainStep(x, z, tile.x, tile.z, distance, tile.edge)
        : terrainStep(luft.ox, luft.oz, tile.x, tile.z, 1650, tile.edge)
      if (!basis) {
        // Bei der Landung können Dutzende Kacheln gleichzeitig aus dem
        // Sichtradius fallen. Auch die Freigaben auf Bilder verteilen.
        if (tile.mesh) {
          tile.mesh.visible = false
          weg.push(tile)
        }
        continue
      }
      if (tile.mesh) tile.mesh.visible = true
      // Auch nach einem Sprung auf der Tabletkarte zuerst den Untergrund
      // zeigen. Erst danach folgen Strassenauflösung und feinere Höhen.
      if (!tile.step && d < 360) build(tile, 20, false).next()
      const innen = d < luft.vorlauf ? 1 :
        d < 60 && luft.stufe ? (luft.stufe === 2 ? 1 : 2) : d < 290 ? 4 : 20
      const step = luft.boden ? basis : Math.max(tile.edge, Math.min(Math.max(4, basis), innen))
      if (tile.step === step) continue
      // Rückschwenk mit Puffer. Auf Dauer nur die nähere Umgebung in
      // hoher Auflösung halten, auch nach einer Rundumsicht mit 5°.
      const zurueck = tile.step && tile.step < step
      if (!luft.boden && zurueck && d < (tile.step === 1 ? 250 : tile.step === 2 ? 440 : 880)) continue
      const rang = !tile.step ? d - 350 : zurueck ? 210 :
        begonnen?.tile === tile && begonnen.step === step ? -1 : d + 45
      luft.merken(rang, ende => {
        // Bei einem kleinen Schwenk in derselben Kachel weiterbauen.
        if (begonnen?.tile !== tile || begonnen.step !== step) {
          begonnen = { tile, step, arbeit: build(tile, step, true) }
        }
        do {
          if (begonnen.arbeit.next().done) {
            begonnen = null
            return
          }
        } while (performance.now() < ende)
        return false
      })
    }
    // Vor weiteren Verfeinerungen Speicher für neue Kacheln freigeben.
    // Bei einem Rückschwenk verwirft planen() offene Freigaben.
    for (let i = 0; i < weg.length; i += 8) luft.merken(5, () => {
      for (let j = i; j < Math.min(i + 8, weg.length); j++) tauschen(weg[j], 0, null)
    })
  }
  let lastX = Infinity, lastZ = Infinity
  return function updateTerrain(x, z, luft) {
    if (luft) {
      lastX = Infinity
      flugkarte(x, z, luft)
      return
    }
    begonnen = null
    if (Math.abs(x - lastX) + Math.abs(z - lastZ) < 8) return
    lastX = x
    lastZ = z
    for (const tile of tiles) {
      const step = terrainStep(x, z, tile.x, tile.z, distance, tile.edge)
      if (tile.mesh) tile.mesh.visible = true
      if (step === tile.step) continue
      if (step) build(tile, step, false).next()
      else tauschen(tile, 0, null)
    }
  }
}
