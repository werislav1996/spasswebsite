import {notOrt} from './swiss-adlerauge-funde.js'
import {fundplan} from './swiss-fundplan.js'
import {vorhanden} from './swiss-versorgung.js'
import {fundmoebelBild} from './swiss-zuerich-fundbild.js'
import {charcoal,steel,paper,white,red} from './world-ink.js'
const gelb=0xfcbc43
// Die Position bezeichnet die Unterseite des Modells. Die kleine Gruppe
// bleibt für einen angebrochenen Vorrat erhalten und verschwindet erst leer.
export function versorgungsbild(k,m,bewegt){
 if(m.n===1)fundmoebelBild(k,m)
 if(m.n===13){
  const {x,y,z}=notOrt
  k.box(x,y,z,.56,.62,.44,0x9b2a1d,6)
  for(const h of [-.12,.12])k.box(x,y+h,z,.57,.048,.45,gelb,12)
  for(let i=-2;i<=2;i++)k.box(x+i*.075,y+.32,z,.044,.035,.21,0xe6ba64,6)
 }
 const modelle=fundplan(m,'easy').funde.map(f=>{
  const {x,y,z,typ}=f,art=f.modell??f.art,gruppe=k.begin(x,y,z)
  if(f.winkel)gruppe.rotation.y=f.winkel
  gruppe.name='Vorrat · '+f.id
  const teil=(u,v,h,w,d,hoch,c,stil=0)=>k.box(x+u,y+h+hoch/2,z+v,w,hoch,d,c,stil)
  if(typ==='hp'){
   const [w,d,h]=({verband:[.32,.21,.12],set:[.44,.29,.21],koffer:[.59,.36,.32],station:[.68,.42,.88]})[art]
   const klein=art==='verband',farbe=klein?paper:art==='station'?0x087768:0xb6232f
   teil(0,0,0,w,d,h,farbe)
   teil(0,0,h*.69,w+.015,d+.015,.028,klein?red:charcoal)
   const kreuz=klein?red:white
   teil(0,0,h,.055,d*.79,.009,kreuz,12)
   teil(0,0,h,d*.79,.055,.01,kreuz,12)
   if(!klein)for(const j of [-1,1]){
    const arm=Math.min(w*.34,h*.51)
    teil(0,j*d*.5,h*.37-.019,arm,.018,.038,white,12)
    teil(0,j*d*.5,h*.37-arm*.5,.038,.019,arm,white,12)
    teil(j*w*.36,0,h,.046,d*.77,.029,steel,6)
   }
   if(art==='station')for(const v of [.53,.65]){
    teil(0,0,v,w+.015,d+.015,.108,paper)
    for(const j of [-1,1])teil(0,j*.229,v+.04,.23,.032,.034,steel,6)
   }
  }else if(typ==='armor'){
   const weste=art==='weste',anzahl=art==='ersatz'?2:1
   for(let i=0;i<anzahl;i++){
    teil(0,0,i*.076,.39,.44,.071,0x264359,6)
    teil(0,0,i*.076+.059,.33,.41,.016,0x4284a6)
   }
   if(weste){
    teil(0,.06,.072,.51,.36,.092,charcoal)
    for(const j of [-1,1]){
     teil(.15*j,-.21,.061,.106,.24,.073,0x296684)
     teil(.15*j,-.16,.134,.11,.059,.017,steel,6)
    }
    for(let i=-1;i<=1;i++)teil(.147*i,.127,.162,.126,.167,.064,0x315c74)
   }
   teil(0,weste?-.051:0,weste?.164:anzahl*.076,.259,.065,.009,0x9ce8f5,12)
  }else{
   const [w,d,h]=({klein:[.32,.22,.145],mittel:[.47,.29,.25],gross:[.68,.43,.36]})[art]
   teil(0,0,0,w,d,h,f.m82?0x245065:0x495434,6)
   if(f.m82)for(const j of [-1,1])teil(j*.10,0,h+.012,.024,d,.025,0xfce3ae,12)
   teil(0,0,h-.047,w+.019,d+.016,.051,0x81844a,6)
   for(const j of [-1,1]){
    teil(j*w*.38,0,0,.042,d+.026,h+.015,charcoal)
    teil(0,j*d*.5,h*.33,w*.49,.018,.038,gelb,12)
   }
   for(let i=-1;i<=1;i++){
    teil(.054*i,0,h+.004,.036,d*.52,.027,0xe6ba64,6)
    teil(.054*i,-d*.26,h+.004,.024,.052,.023,0xb77232,6)
   }
  }
  k.end()
  return {gruppe,f}
 })
 bewegt.push(s=>{
  for(const {gruppe,f} of modelle)gruppe.visible=(s.p.x-f.x)**2+(s.p.y-f.y)**2+(s.p.z-f.z)**2<45**2&&vorhanden(s,f)
 })
}
