// Persönliche FEHLDRUCK-Voreinstellungen mit derselben Bedeutung in beiden Modi.
export function gameOptions() {
  const defaults = {
    strip: 'full',
    gore: 'full',
    master: 0.82,
    effects: 0.91,
    impulse: 0.5,
    flash: false,
    blutmenge: 1,
    assist: 0.5,
    sensitivity: 1,
    aimSensitivity: 1,
    invert: false,
    fov: 67,
    motion: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  }
  try {
    const saved = JSON.parse(localStorage.getItem('nassfutter.fehldruck.options.v1'))
    for (const k of Object.keys(defaults))
      if (typeof saved?.[k] === typeof defaults[k]) defaults[k] = saved[k]
    if (saved?.aimSensitivity == null) defaults.aimSensitivity = defaults.sensitivity
    for (const [key, low, high] of [
      ['sensitivity', 0.3, 2.4],
      ['aimSensitivity', 0.3, 2.4],
      ['fov', 54, 88],
      ['effects', 0, 1],
      ['master', 0, 1],
      ['impulse', 0, 1],
      ['assist', 0, 1],
    ])
      defaults[key] = Math.min(high, Math.max(low, defaults[key]))
  } catch {}
  return defaults
}
