import {kits142,details142} from './werkstatt-142.js'
import {kits138,details138} from './werkstatt-138.js'
import {kits136,details136} from './werkstatt-136.js'
import {kits128,details128} from './werkstatt-128.js'
import {details35} from './werkstatt-35.js'
import {modul33} from './werkstatt-33.js'
import {kits120,details120} from './werkstatt-120.js'
// Eine gemeinsame Auswahl für Werkstatt, Spiel, Validierung und 3D-Modell.
import {ids29d,kits29d,traeger29d,kitTeile as teile29d,kitSchaefte as schaefte29d} from './werkstatt-29d.js'
import {ids29e,kits29e,traeger29e,schaefte29e,teile29e} from './werkstatt-29e.js'
import {ids29f,ids29g,ids29h,kits29fgh,schaefte29fgh,teile29fgh} from './werkstatt-29fgh.js'
import {details32} from './werkstatt-32a.js'
import {ids32b,kits32b,details32b} from './werkstatt-32b.js'
import {details32c} from './werkstatt-32c.js'
import {details32d} from './werkstatt-32d.js'
export {ids29d,ids29e,ids29f,ids29g,ids29h}
export {kitStufe} from './werkstatt-29d.js'
const nachruestteile={...details32c,...details35,...details32d}
export const kitDetails={...details32,...details32b,...nachruestteile,...details120,...details128,...details136,...details138,...details142}
export const hatDetail=id=>Object.hasOwn(kitDetails,id)
export const kits={...kits29d,...kits29e,...kits29fgh,...kits32b,...kits120,...kits128,...kits136,...kits138,...kits142}
// Nur die Vorlage legt die neuen Beschläge automatisch an. Beim
// manuellen Umbau und beim Laden alter Entwürfe bleibt die Serienform.
for(const [id,detail] of Object.entries(nachruestteile)){
 const k=kits[id].kittaktik
 kits[id]={...kits[id],kittaktik:{...k,text:k.text+' '+detail.options.at(-1).hint,teile:{...k.teile,detail:'plus'}}}
}
export const kitIds=Object.keys(kits)
export const kitRunden={'142':Object.keys(kits142),'138':Object.keys(kits138),'136':Object.keys(kits136),'128':Object.keys(kits128),'120':Object.keys(kits120),'32b':ids32b,'29h':ids29h,'29g':ids29g,'29f':ids29f,'29e':ids29e,'29d':ids29d}
const versionen=new Map(Object.entries(kitRunden).flatMap(([k,ids])=>ids.map(id=>[id,k==='142'?'Arsenal 142':k==='138'?'Arsenal 138':k==='136'?'Arsenal 136':k==='128'?'Arsenal 128':k==='120'?'Arsenal 120':k[0]+'.'+k.slice(1)])))
export const kitVersion=id=>versionen.get(id)
export const kitTraeger=id=>traeger29d(id)||traeger29e(id)||Object.hasOwn(modul33,id)
const bisher=(id,...args)=>(Object.hasOwn(kits29fgh,id)?teile29fgh:Object.hasOwn(kits29e,id)?teile29e:teile29d)(id,...args)
export function kitTeile(id,fach,teile,stufe){
 const basis=bisher(id,fach,teile,stufe)
 return fach==='support'&&stufe===2&&modul33[id]?[...basis,modul33[id]]:basis
}
export const kitSchaefte=(id,arten)=>(Object.hasOwn(kits29fgh,id)?schaefte29fgh:Object.hasOwn(kits29e,id)?schaefte29e:schaefte29d)(id,arten)
