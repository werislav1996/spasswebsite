import assert from 'node:assert/strict'
import {applyDefault,createWeapons,makeGun,planConfig,updateWeapons,VARIANTS,weaponSpec,werkstattWerte} from '../weapons.js'
import {canPair,config,fireModes,validConfig} from '../ausruestung.js'
import {modelle} from '../werkstatt-suche.js'
import {neu128} from '../arsenal128.js'
import {schlitten} from '../werkstatt-teile.js'
import {printStats,vergleichsdaten} from '../werkstatt-daten.js'

const dt=1/120,ms=t=>Math.round(t*1000)+' ms'
const abweichungen=new Set()
let grund=0,geändert=0,proben=0,folgen=0,neu=0
function pruefen(id,c,variant=null,handwahl=false){
 const {fireMode,akimbo}=c
 const ort=[id,fireMode,akimbo?(handwahl?'getrennt':'abwechselnd'):'einzeln',c.slide,c.extra,variant].join(' ')
 assert(validConfig({id},variant,c),ort)
 const w=createWeapons()
 w.mods={[id]:{config:c,variant}}
 const g=w.slots[0]=applyDefault(w,makeGun(id))
 assert.deepEqual(config(g,variant),c,ort)
 if(handwahl)g.handwahl=true
 const spec=weaponSpec(w),takt=werkstattWerte(w).rate
 const serie=werkstattWerte({},makeGun(id)).rate
 const zeile=printStats(id,spec,{...g,variant}).match(/<dt>Takt<\/dt><dd>(.*?)<\/dd>/)
 assert.equal(zeile?.[1],(ms(serie)===ms(takt)?'':'<del>'+ms(serie)+'</del> ')+ms(takt),ort)
 // Die manuelle Abzugwahl gehört der getragenen Waffe, nicht dem Profil.
 if(!handwahl)assert.equal(vergleichsdaten(id,w).werte.Takt,ms(takt),ort)

 // Die Ausrüstung tatsächlich ziehen, damit die zweite Hand geladen ist.
 const plan=planConfig(w,c)
 assert(plan.ok,ort)
 const gun=w.slots[0]=plan.gun
 if(akimbo)assert(gun.left&&gun.mag,ort)
 const s={t:4,w,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100}}
 const schuesse=[],salve=fireMode==='burst'||id==='metalstorm',automatisch=fireMode==='auto'||fireMode==='dualauto'
 const wechsel=akimbo&&!handwahl&&!(id==='b93'&&salve)
 const paar=salve||automatisch||wechsel
 let nachdruecken=-1
 for(let i=0;i<160&&schuesse.length<(paar?2:1);i++){
  s.t+=dt
  const pressed=!i||i===nachdruecken
  const fire=id==='compound'||id==='gotthard'?i<60:wechsel&&!salve&&!automatisch?pressed:true
  updateWeapons(s,{pressed,fire,rechts:handwahl,rechtsDruck:handwahl&&pressed},dt,a=>{
   if(a.type!=='shot'&&a.action!=='swing')return
   // Doppelspiel erzeugt je Lauf einen Treffer im selben Abzug.
   if(a.zweit128){
    assert.equal(a.serialPair,schuesse.at(-1).serial,ort)
    assert.equal(a.time,schuesse.at(-1).time,ort)
    return
   }
   schuesse.push(a)
   if(schuesse.length!==1)return
   const frei=wechsel?gun.nextAt:gun.fireAt
   assert(Math.abs(frei-a.time-takt)<1e-8,ort+' · Freigabe')
   if(wechsel&&!salve&&!automatisch)nachdruecken=i+Math.ceil((frei-a.time)/dt)-1
  })
 }
 assert.equal(schuesse.length,paar?2:1,ort)
 if(paar){
  const [a,b]=schuesse
  assert.equal(a.hand!==b.hand,wechsel,ort)
  // Ein neuer Einzelabzug wird auf dem nächsten 120-Hz-Schritt bedient.
  const fehler=b.time-a.time-takt
  assert(fehler>=-1e-8&&fehler<(salve||automatisch?1e-8:dt),ort+' · Schussfolge')
  folgen++
 }
 proben++
 return ms(takt)!==ms(spec.rate)
}
for(const id of modelle)for(const fireMode of fireModes(id))for(const akimbo of canPair(id)?[false,true]:[false]){
 const c={...config({id}),fireMode,akimbo}
 if(pruefen(id,c)){geändert++;abweichungen.add(id);if(neu128.includes(id))neu++}
 grund++
 if(akimbo)pruefen(id,c,null,true)
 for(const slide of schlitten(id))if(slide!=='standard'){
  pruefen(id,{...c,slide,barrel:slide==='extended'?'long':c.barrel})
 }
 if(id==='lever')pruefen(id,{...c,extra:'lever'})
 if(id==='bar')for(const grip of ['rush','weight'])pruefen(id,{...c,grip})
 for(const [variant,v] of Object.entries(VARIANTS))if(v.id===id){
  pruefen(id,{...config({id},variant),fireMode,akimbo},variant)
 }
}
assert.deepEqual([geändert-neu,[...abweichungen].filter(id=>!neu128.includes(id)).length],[38,24])
assert.deepEqual([modelle.length,grund,geändert,abweichungen.size],[142,236,43,29])
console.log({modelle:modelle.length,grund,geändert,betroffen:abweichungen.size,proben,folgen})
