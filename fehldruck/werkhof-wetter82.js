// Die Sonne folgt der gesicherten Werkhof-Uhr. Der Wetterwechsel folgt
// den Wellen, damit sich die Bedingungen beim Laden nicht neu auswürfeln.
import {netz83} from './werkhof-aussen83.js'
const folge=['Klar','Wolken','Regen','Dunst','Klar','Schnee','Wolken','Regen','Gewitter','Klar']
const zwei=n=>String(n).padStart(2,'0')
export function wetterlage(h){
 const t=h.zeit,minuten=(900+Math.floor(t*1.5))%1440
 const stunde=minuten/60
 const hat=name=>h.plan?.spezial===name||h.plan?.zweite===name
 const dunkel=!!h.plan?.totalausfall85||hat('Stromausfall')||hat('Blackout'),ausfall=(dunkel||!!h.netzDefekt84)&&!netz83(h)
 const himmel=h.welle===80||h.welle===190?'Gewitter':hat('Nebelwand')?'Nebelwand':hat('Gewitterfront')?'Gewitter':h.welle<3?'Klar':folge[(h.welle+(h.seed%folge.length))%folge.length]
 const nacht=h.welle===80||dunkel||h.plan?.nacht85?1:Math.max(0,Math.min(1,Math.abs(stunde-12)-5.8))
 const regen=himmel==='Gewitter'?1:himmel==='Regen'?.66:0
 const dunst=himmel==='Nebelwand'?1.9:himmel==='Dunst'?1:himmel==='Schnee'?.56:regen*.44
 const donner=himmel==='Gewitter'?(t+h.seed%9)%13.4:-1
 const zeit=zwei(Math.floor(stunde))+':'+zwei(minuten%60)
 return {zeit,himmel,nacht,regen,ausfall,donner,dunst,schnee:himmel==='Schnee'}
}
