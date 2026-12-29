import {ladeDauer138,kuehlDauer138} from './arsenal138.js'
import {roundsOf} from './munition.js'

const clamp=u=>Math.max(0,Math.min(1,u))
const ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))

function spule(a,g,v){
 const {neu:f}=a,{t,age,rp:p,waffe:w}=v
 const energie=w.ladung138==null?0:clamp((t-w.ladung138)/ladeDauer138(g))
 const rest=(v.mostRecent?.energie138??g.heat??0)*(1-ramp(age,0,.094))
 const kuehlt=clamp(((g.pause138??0)-t)/kuehlDauer138(g))
 const u=v.ladung138=Math.max(energie,rest,v.test*.75)
 f.pegel.scale.y=Math.max(.02,u)
 f.pegel.visible=u>0
 f.heiss.visible=!!kuehlt||energie>=1&&Math.sin(t*19)>-.36
 f.pegel.scale.x=1+(energie>=1?.37+.24*Math.sin(t*32):0)
 const umspannen=hub(p,.69,.783,.817,.91)
 const stoss=hub(age,0,.032,.049,.172)
 f.spulen.position.z=-295+10*stoss
 for(const [i,led] of f.stufen.entries())led.visible=i<u*f.stufen.length
 for(const [j,klappe] of f.kuehlrippen.entries()){
  const winkel=Math.max(umspannen*.36,v.test*.23,stoss*.65,ramp(kuehlt,0,.21))
  klappe.rotation.z=(j?1:-1)*winkel
 }
 a.slide.position.z=36*Math.max(umspannen,stoss,.57*v.test)
 a.body.rotation.x+=v.view.amount*(.025*u-.054*stoss)
 a.body.position.z-=12*energie
}
function drohne(a,g,v){
 const {neu:f}=a,{t,age,rp:p,fahrzeug138:d}=v
 const laden=!!v.reload
 const start=!laden&&age<.39&&!g.mag
 const aus=start?ramp(age,.012,.31):0
 const weg=laden?1-ramp(p,.29,.78):0
 const wegnehmen=1-ramp(p,.01,.19)
 const u=v.akku138=d?clamp(1-d.zeit/d.limit):g.mag?1:laden?ramp(p,.67,.84):0
 const sorte=roundsOf(g)[0]??g.selected
 f.fahrzeug.visible=!!g.mag||start||laden&&p>=.17
 f.fahrzeug.position.set(-155*weg,59+98*weg-141*aus*aus,-241-490*aus-109*weg)
 f.fahrzeug.rotation.set(-.55*aus,.25*weg,-.34*weg)
 f.screen.rotation.x=.18+.49*v.test-.12*v.aim-.32*(1-wegnehmen)*weg
 f.turm.rotation.y=.57*v.test-.45*weg
 f.kopf.rotation.x=.22*v.test-.13*aus
 for(const rad of f.raeder)rad.rotation.x=-14*aus+2*weg-2*v.test
 for(const [i,k] of f.akks.entries())k.visible=i<6*u
 f.emp.visible=sorte==='emp'
 f.gl.visible=sorte==='explosive'
 f.mg.visible=!f.emp.visible&&!f.gl.visible
 a.body.position.z-=96*v.loading+83*aus
 a.body.position.y-=103*aus
 a.body.rotation.x-=.43*aus*v.view.amount
}
export function pose138(a,g,v){
 if(a.id==='murmeltier')drohne(a,g,v)
 else spule(a,g,v)
}
export function hand138(a,g,v,folgen,off,track){
 if(a.id==='murmeltier'){
  track(off.g,a.body,-118,-46,-8,-.12,.21,.11)
  if(v.reload)folgen(a.neu.fahrzeug,-74,9,7,hub(v.rp,.07,.18,.74,.97),.84)
  if(v.fassen)folgen(a.neu.screen,-68,39,1,v.fassen)
  return true
 }
 return false
}
