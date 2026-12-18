// Coordinates use viewport height as the common unit for both axes.
export function input(layer, dispatch, escape, unlock) {
  const live = new Map()
  function start(id, x, y, key) {
    const stroke = {
      id,
      key,
      x,
      y,
      u: x / innerWidth,
      v: y / innerHeight,
      time: performance.now(),
      dx: 0,
      dy: 0,
      back: 0,
      dist: 0,
      path: [[0, 0, 0]],
    }
    live.set(id, stroke)
    dispatch('down', stroke)
  }
  function move(id, x, y, up) {
    const s = live.get(id)
    if (!s) return
    const dx = (x - s.x) / innerHeight,
      dy = (s.y - y) / innerHeight
    s.dist += Math.hypot(dx - s.dx, dy - s.dy)
    s.dx = dx
    s.dy = dy
    s.back = Math.max(s.back, -dy)
    s.age = (performance.now() - s.time) / 1000
    s.path.push([dx, dy, s.age])
    if (up) live.delete(id)
    dispatch(up ? 'up' : 'move', s)
  }
  function cancel(id) {
    const s = live.get(id)
    live.delete(id)
    if (s) dispatch('cancel', s)
  }
  layer.onpointerdown = (e) => {
    if (e.button > 0) return
    e.preventDefault()
    layer.setPointerCapture(e.pointerId)
    start(e.pointerId, e.clientX, e.clientY)
  }
  layer.onpointermove = (e) => move(e.pointerId, e.clientX, e.clientY, false)
  layer.onpointerup = (e) => move(e.pointerId, e.clientX, e.clientY, true)
  layer.onlostpointercapture = layer.onpointercancel = (e) => cancel(e.pointerId)
  layer.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('pointerdown', unlock, { capture: true })
  const keys = ['asdfg', 'jklöh', 'qwert', 'yuiop']
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.target.matches('input')) return
    if (!layer.classList.contains('on') && e.key === 'Enter' && !e.target.closest('button,a')) {
      document.querySelector('#menu .primary')?.click()
      return
    }
    unlock()
    if (e.key === 'Escape') {
      escape()
      return
    }
    if (!layer.classList.contains('on')) return
    const k = e.key === ';' ? 'ö' : e.key.toLowerCase(),
      i = keys.findIndex((row) => row.includes(k) && k.length === 1)
    if (i < 0 && k !== ' ') return
    e.preventDefault()
    const a = i < 0 ? 0 : i,
      b = i < 0 ? 2 : keys[a].indexOf(k)
    start(k, (a % 2 ? 0.75 : 0.25) * innerWidth, (a > 1 ? 0.7 : 0.42) * innerHeight, {
      player: a,
      button: b,
    })
  })
  window.addEventListener('keyup', (e) => {
    const k = e.key === ';' ? 'ö' : e.key.toLowerCase(),
      s = live.get(k)
    if (!s) return
    const b = s.key.button
    const seconds = (performance.now() - s.time) / 1000
    const power = Math.min(1, 0.24 + seconds * 1.55)
    s.back = 0.18 * power
    move(
      k,
      s.x + [0, -0.09, 0, 0.09, 0][b] * innerHeight,
      s.y - (b === 0 ? 0 : 0.4 * power) * innerHeight,
      true,
    )
  })
  return () => {
    for (const id of live.keys()) cancel(id)
  }
}
