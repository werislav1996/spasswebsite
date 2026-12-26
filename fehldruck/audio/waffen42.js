// Kurze Kontakte am Modell. Nur der erreichte Zeitpunkt löst das Geräusch
// aus, auch beim vorzeitigen Abbruch einer Inspektion oder eines Ladevorgangs.
import {arsenal42} from './arsenal42.js'

const kontakte={latch:'lock',click:'tick',slide:'boltForward',open:'unlatch',
 spring:'boltBack',anlegen:'grip',senken:'grip',switch:'grip',index:'tick'}

export function griff42(e){
 const {id,action,inspection,empty}=e
 let art=kontakte[action]??action
 if(id==='g11'&&action==='slide')art='wheel'
 if(id==='xm25'&&action==='mode'&&e.luft!==undefined)art=e.luft?'air':'impact'
 if(id==='ksg'&&action==='mode'&&e.rohr!==undefined)art=e.rohr?'right':'left'
 if(id==='pkm'&&action==='belt'&&!inspection&&empty===undefined)art='link'
 if(id==='sw500'&&e.schnell)art='loader'
 if(id==='fmg9'&&action==='switch')art='fold'
 const clip=id+'_'+art
 if(!Object.hasOwn(arsenal42,clip))return null
 const pegel=art==='link'?.32:action==='senken'?.18:action==='anlegen'?.25:
  art==='grip'?.39:art==='shell'?.5:art==='lock'||art==='boltForward'?.73:.62
 return {clip,pegel:pegel*(inspection?.79:1)}
}
