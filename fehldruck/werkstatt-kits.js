// Eine gemeinsame Auswahl für Werkstatt, Spiel, Validierung und 3D-Modell.
// Die beiden Katalogfilter behalten ihre ursprünglichen Modelllisten.
import {ids29d,kits29d,traeger29d,kitTeile as teile29d,kitSchaefte as schaefte29d} from './werkstatt-29d.js'
import {ids29e,kits29e,traeger29e,schaefte29e,teile29e} from './werkstatt-29e.js'
export {ids29d,ids29e}
export {kitStufe} from './werkstatt-29d.js'
export const kits={...kits29d,...kits29e}
export const kitIds=Object.keys(kits)
export const kitTraeger=id=>traeger29d(id)||traeger29e(id)
export const kitTeile=(id,...args)=>Object.hasOwn(kits29e,id)?teile29e(id,...args):teile29d(id,...args)
export const kitSchaefte=(id,arten)=>Object.hasOwn(kits29e,id)?schaefte29e(id,arten):schaefte29d(id,arten)
