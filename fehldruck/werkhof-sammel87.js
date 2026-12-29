import {bauPause,deckungNeu,preisService} from './werkhof-basis82.js'
import {upgradePreis86,vorrat86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {buche} from './werkhof-kasse.js'
import {sound} from './space.js'

// Ein Auftrag, ein Preis. Kein halbfertiges Upgrade bei knapper Kasse.
export function sammel87(s,liste,upgrade,emit){
 const h=s.hof,kosten=[0,0,0,0,0],auftrag=[]
 const alle=new Set(h.versorgung.bauten)
 for(const b of new Set(liste)){
  if(!alle.has(b)||!aktiv85(h,b))continue
  const n=upgrade?upgradePreis86(b)+(upgrade===3&&(b.stufe86||1)===1?upgradePreis86({...b,stufe86:2}):0):preisService(b)
  if(!n)continue
  kosten[b.revier85??4]+=n;auftrag.push(b)
 }
 const preis=kosten.reduce((a,b)=>a+b),anzahl=auftrag.length
 const moeglich=preis>0&&bauPause(s)&&preis<=h.geld
 if(!emit||!moeglich)return {anzahl,preis,moeglich,ok:false}
 const text=anzahl+' Posten · '+(upgrade?'Aufrüstung':'Versorgung')
 if(!buche(h,-preis,text,'abwehr',null,kosten))return {ok:false}
 for(const b of auftrag){
  const fehlt=upgrade?vorrat86(b)-b.rest:0
  if(upgrade)b.stufe86=upgrade===3?3:(b.stufe86||1)+1
  b.rest=vorrat86(b)-fehlt
 }
 h.bauNr=(h.bauNr||0)+1;h.montage83={ab:h.zeit}
 deckungNeu(h);sound(emit,upgrade?'hofStufe86':'hofDepot85')
 return {ok:true,preis,anzahl}
}
