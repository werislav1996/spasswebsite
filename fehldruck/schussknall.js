import {lautlos120} from './arsenal120.js'
import {schallFaktor} from './werkstatt-sd.js'
import {modul} from './munition.js'
// Schall am Lauf, Verschluss am Schützen und Licht sind getrennte Signale.
// Betäubungsmunition dämpft den Knall, lässt den sichtbaren Lauf aber unverändert.
const suppressedRadius={chronos:3.6,intervention:12,tomahawk:4.1,nitro:16,rsh12:10,alien:3.6,axe:9.2,af2011:7.4,snake:8.3,eagle:8.6,revolver:7.1,mp5:3.35,mp:4.2,akm:6.7,sg550:5,carbine:4.9,uzi:4.1,
 rifle:7.8,fern:8.7,m82:15.5,pump:10.1,rotation:12.4}
export const knallFaktor=a=>(a.load==='subsonic'?.74:1)*(modul(a.id)?1:schallFaktor(a))
export function shotNoise(a){
 if(a.id==='alpenblick')return {mechanism:1,report:0,flash:0}
 if(a.id==='gletscher')return {mechanism:2,report:6,flash:0}
 if(a.id==='alpenblick')return {mechanism:2,report:0,flash:0}
 if(a.id==='gletscher')return {mechanism:3,report:6,flash:0}
 if(a.id==='murmeltier')return {mechanism:4,report:6,flash:0}
 if(a.id==='gotthard')return {mechanism:2.2,report:33,flash:11}
 if(a.id==='hornisse'||a.id==='gaemse')return {mechanism:5,report:a.id==='hornisse'?9:4,flash:0}
 if(a.id==='luchs')return {mechanism:a.beschlag==='dampfer'?1.2:2.3,report:0,flash:0}
 const quiet=!modul(a.id)&&(a.silencer||a.variant==='kurier'||a.id==='vss'),bright=a.load==='dragon'
 const tool=lautlos120(a.id)||a.id==='bow'||a.id==='harpoon'||a.id==='bar'||a.id==='taser'||a.id==='nail'&&!a.alt
 const mechanism=a.id==='eagle'?4.7:a.id==='revolver'?4.3:a.id==='m82'?5.1:a.id==='bow'?2.15:tool?2.7:2.95
 const report=tool?0:a.id==='flamme'?11:modul(a.id)?a.id==='werfer'?27:35:a.id==='flamer'?15:quiet?(suppressedRadius[a.id]||3.7):a.silent?3.5:38
 return {mechanism,report:report*knallFaktor(a),flash:bright?22:tool?0:quiet?1.5:a.id==='saw'?0:a.id==='flamer'?11:14}
}
