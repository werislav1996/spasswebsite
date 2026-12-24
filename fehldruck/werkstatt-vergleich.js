import {werkstattWerte} from './weapons.js'
import {schlittenFaktoren} from './werkstatt-teile.js'

const werte={
 spread:['Grundstreuung',1000,'mrad'],hip:['Hüftstreuung',1000,'mrad'],
 rate:['Schussintervall',1000,'ms'],kick:['Rückstoss',1,'°'],
 reload:['Nachladen',1000,'ms'],range:['Reichweite',1,'m']
}
// Der Bezug ist ausschliesslich der Standardschlitten. Auch Laser, Munition,
// Feuerart, Akimbo und der lange Lauf bei Extended bleiben dabei montiert.
export function schlittenVergleich(w,g){
 if(g.slide==='standard')return ''
 const serie=werkstattWerte(w,{...g,slide:'standard'}),neu=werkstattWerte(w,g)
 return Object.keys(schlittenFaktoren[g.slide]).map(k=>{
  const [name,mass,einheit]=werte[k]
  const anzeige=n=>String(Math.round(n*mass*100)/100).replace('.',',')+' '+einheit
  const besser=k==='range'?neu[k]>serie[k]:neu[k]<serie[k]
  const klasse=neu[k]===serie[k]?'gleich':besser?'vorteil':'nachteil'
  return '<span class="'+klasse+'">'+(klasse==='gleich'?'=':besser?'+':'−')+' '+name+' '+anzeige(serie[k])+' → '+anzeige(neu[k])+'</span>'
 }).join(' ')
}
