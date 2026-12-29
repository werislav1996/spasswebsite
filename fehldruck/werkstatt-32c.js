// Beschläge für bestehende Modelle. Die IDs und die ursprüngliche
// Kit-Zuordnung bleiben erhalten, auch in alten Werkstattprofilen.
import {detailsKurz,ankerKurz,probenKurz} from './werkstatt-32c-kurz.js'
import {detailsMP,ankerMP,probenMP} from './werkstatt-32c-mp.js'

export const details32c={...detailsKurz,...detailsMP}
export const ids32c=Object.keys(details32c)
export const anker32c={...ankerKurz,...ankerMP}
export const proben32c={...probenKurz,...probenMP}
