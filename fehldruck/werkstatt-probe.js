// Eigenes Exemplar, dieselben Simulationsschritte wie im Spiel. Die Zeitachse
// kann rückwärts laufen, ohne Munition zu buchen oder Töne erneut auszugeben.
import {config} from './ausruestung.js'
import {createWeapons,current,updateWeapons,supplies,capacity,planConfig} from './weapons.js'
import {setRounds} from './munition.js'

export const hz=120
const start=4
function entladen(w){
 const g=current(w),n=capacity(g)
 setRounds(g,[])
 if(g.akimbo)setRounds(g,[],true)
 if(g.tubes)g.tubes.fill(false)
 if(g.chambers){
  g.chambers.fill('spent')
  g.chamberLoads.fill(null)
 }
 if(['double','revolver','gl','flare','sechser','sw500'].includes(g.id))g.spent=n
 if(g.akimbo&&g.id==='revolver')g.leftSpent=n
 supplies(w,true)
}

export function vorfuehrung(exemplar,profil,art){
 const {id}=exemplar
 const w=createWeapons()
 w.slots[0]=structuredClone(exemplar)
 w.mods={[id]:structuredClone(profil)}
 w.optic=exemplar.zoom
 // Im Spiel lädt die zweite Hand erst beim Ziehen. Die Vorschau beginnt
 // nach dieser Montage, sonst würde sie den ersten Tastendruck abfangen.
 if(exemplar.akimbo&&!exemplar.leftLoaded){
  supplies(w,true)
  const paar=planConfig(w,config(exemplar,profil.variant))
  if(paar.ok)w.slots[0]=paar.gun
 }
 if(art==='reload')entladen(w)
 const s={t:start,practice:true,w,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100}}
 const anfang=structuredClone(w)
 const dt=1/hz
 let schritt=0
 // Vor dem Schuss kurz in Ruhe zeigen. Der Motor der Gatling und die
 // Zündflamme laufen über ihre regulären Tasten und Vorlaufzeiten an.
 function tick(emit){
  schritt++
  s.t=start+schritt/hz
  const input=art==='shot'?{pressed:schritt===18,fire:schritt>=18&&
   (id==='gatling'?schritt<86:id==='flamer'?schritt<67:schritt===18)}:
   schritt===1?{[art]:true}:{}
  updateWeapons(s,input,dt,emit)
 }
 // Dauer aus dem echten Ladeplan, einschliesslich Paar und Schnelllader.
 tick()
 const dauer=art==='shot'?(id==='gatling'?1.65:1.5):dt+(w[art]?.duration??0)+.16
 function zeige(zeit,emit){
  const ziel=Math.floor(Math.min(dauer,Math.max(0,zeit))*hz+1e-6)
  if(ziel<schritt){
   s.w=structuredClone(anfang)
   s.t=start
   schritt=0
  }
  while(schritt<ziel)tick(emit)
  return s
 }
 zeige(0)
 // Die Zeitmarken liegen auf dem ersten Takt mit dem Ereignis. Die
 // leise Vorberechnung berührt weder Audio noch eine laufende Partie.
 function ablauf(){
  zeige(0)
  const anfang=structuredClone(s),marken=[],auswurf=[]
  while(schritt<Math.floor(dauer*hz+1e-6)){
   const events=[]
   tick(e=>events.push(e))
   if(!events.length)continue
   const zeit=schritt/hz
   const huelsen=events.filter(e=>e.type==='case')
   if(huelsen.length)auswurf.push({zeit,huelsen,pose:structuredClone(s)})
   const e=huelsen[0]||events.find(e=>e.type==='shot')||events.find(e=>e.type==='mechanic')
   if(e)marken.push({zeit,art:e.type==='shot'?'shot':e.action,hand:e.hand,anzahl:huelsen.length})
  }
  zeige(0)
  return {anfang,marken,auswurf}
 }
 return {dauer,zeige,ablauf}
}
