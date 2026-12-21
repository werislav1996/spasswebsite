// Prüft die tatsächlichen Augen- und Mündungsstrahlen an den sichtbaren Kanten.
// Tischplatten stoppen Bewegung, unter einem offenen Gestell bleibt die Sicht frei.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {clear,stand,wall,ground} from '../space.js'
import {floorAt} from '../layout.js'

const haus=newGame(),turm=newGame(false,'tower')
const frei=(s,x,y,z,tx,tz)=>clear(s,{x,y,z},{x:tx,y,z:tz})
const test=[]
function pruefe(was,ok){if(!ok)test.push(was)}
pruefe('Loge · freie Linie unter dem Tisch',frei(haus,5.52,.39,55.2,8.49,55.2))
pruefe('Loge · Beine am Tischrand',!frei(haus,5.52,.39,53.705,8.49,53.705))
pruefe('Loge · Schreibfläche',!frei(haus,5.52,.91,55.2,8.49,55.2))
pruefe('Loge · der Tisch steht im Laufweg',!stand(haus,6.68,0,55.2))
pruefe('Redaktion · Blick zum Kopierer frei',frei(haus,64.15,6.6,17.79,72.95,15.9))
pruefe('Negativtisch · Gestell',frei(turm,29,5.41,38.7,29,41.3))
pruefe('Negativtisch · geschlossene Platte',!frei(turm,29,5.88,38.7,29,41.3))
pruefe('Empfang · geschlossene Theke',!frei(turm,29,.39,24,29,28))
pruefe('Magazin · freies Fach auf 19',frei(turm,10,6.32,21,12,21))
pruefe('Magazin · Fachboden auf 19',!frei(turm,10,6.15,21,12,21))
pruefe('Magazin · Jahrgang daneben',!frei(turm,10,6.32,22.5,12,22.5))
pruefe('Magazin · kein Loch im Laufweg',!stand(turm,11,5,21))
pruefe('18 · Durchblick zum Empfang',frei(turm,29,1.58,45,29,26))
pruefe('18 · Kartenständer links',!frei(turm,25.6,1.68,42,25.6,38))
pruefe('18 · Blick über die Wartebank',frei(turm,32.4,1.61,42,32.4,38))
pruefe('18 · Deckung hinter der Wartebank',!frei(turm,32.4,.9,42,32.4,38))
for(const x of [4,54]){
 pruefe('Gesperrte Treppe auf 19 bei x='+x,!stand(turm,x,5,23))
 pruefe('Dachtreppe über dem Sperrgitter bei x='+x,stand(turm,x,10,23))
}
for(const [id,marken] of Object.entries({
 tower:[[29,0,45],[10,0,29],[15.5,5,26],[35,5,36],[25.8,10,5.91],[32.2,10,5.91],[11,10,13],[45,10,35],[29,15,17]],
 depot:[[4.4,0,78.5],[47.5,5,42.7],[50,0,70]],
 port:[[18,0,78],[55,0,75],[52,0,49],[63,5,39]],
 tunnel:[[16,0,71],[56,5,31.5],[19,0,45],[76,0,71]],
 vault:[[30,0,77.5],[73.3,0,65.8],[25,0,53],[69,0,59]]
})){
 const s=newGame(false,id)
 for(const [x,y,z] of marken){
  pruefe(id+' · freie Nutzfläche '+[x,y,z],stand(s,x,y,z)&&floorAt(x,z,y,s)===y)
 }
}
for(const [id,tafel,belag] of [
 ['depot',[[8,1.5,71.42,'werkzeug','metal'],[42,6.57,38.35,'stelltafel','metal'],[47,.78,59,'teilewagen','metal']],
  [[50,0,70,'metal'],[46,0,70,'concrete']]],
 ['port',[[22,1.56,71.31,'frachtbrief','wood']],[[62,0,72,'metal'],[53,0,70,'wet']]],
 ['tunnel',[[23,1.55,63.22,'postfachleiste','wood']],[[15,0,68,'concrete'],[10,0,39.16,'metal'],[71,5,31,'metal'],[67,0,16,'wet']]],
 ['vault',[[59,1.58,55.27,'diskret','wood'],[21,1.58,71.27,'personal','metal']],[[58,0,54,'filz'],[53,0,54,'tile']]]
]){
 const s=newGame(false,id)
 for(const [x,y,z,art,mat] of tafel){
  const treffer=wall(s,{x,y,z:z+2},{x:0,y:0,z:-1},3)
  pruefe(id+' · Treffer auf '+art,treffer.body?.kind===art&&treffer.body?.mat===mat)
  pruefe(id+' · Blick über '+art,frei(s,x,y+1.14,z+2,x,z-1))
 }
 for(const [x,y,z,belagSoll] of belag)pruefe(id+' · Schritte auf '+belagSoll,ground({x,y,z},s)===belagSoll)
}
// Die echten Ausgabegruppen bewegen sich ohne WebGL. Unbelegte Schalter müssen
// false liefern, weil THREE nur Gruppen mit visible === false auslässt.
globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {bank}=await import('../world-below.js')
const {turmRundgang}=await import('../world-verlag.js')
const {nachtdesk}=await import('../world-nachtdesk.js')
const {betrieb,einbau,auslage}=await import('../world-betrieb.js')
const {tisch,schirm}=await import('../world-arbeitsplatz.js')
const {allEditions}=await import('../extras.js')
const ohneNetz=()=>{},bewegt=[],tresor=newGame(false,'vault')
let g,bericht
// Fehlerhafte Dimensionen verlängern etwa Balken einer Wandgrafik quer durchs Büro.
function form(x,y,z,w,h,d,c){
 pruefe('Form in '+[x,y,z,w,h,d,c],[x,y,z,w,h,d,c].every(Number.isFinite)&&Math.min(w,h,d)>0&&Math.max(w,h,d)<100)
}
const satz={box:form,cyl:form,ell:form,halo:form,shade:ohneNetz,wire:ohneNetz,stamp:ohneNetz,poster:ohneNetz,
 begin:()=>new THREE.Group(),end:ohneNetz,flat:ohneNetz}
turmRundgang(satz,[]);nachtdesk(satz,[])
for(const [id,m] of Object.entries(allEditions)){
 betrieb(satz,id,[])
 for(const b of m.solids){
  einbau(satz,b,[])
  if(b.kind==='desk'){tisch(satz,b);auslage(satz,b)}
  if(b.kind==='schirm')schirm(satz,b)
 }
}
bank({box:ohneNetz,cyl:ohneNetz,wire:ohneNetz,flat:ohneNetz,halo:ohneNetz,ell:ohneNetz,
 begin(){return g=new THREE.Group()},end(){g=null},
 sign(text){if(text.includes('AN    MORGENROT'))bericht=g}
},bewegt)
for(const [wert,modus,fortschritt,sichtbar] of [[undefined,'play',0,false],[true,'finale',.18,false],[true,'finale',.27,true],[true,'report',0,true]]){
 tresor.flags.publish=wert;tresor.mode=modus
 for(const fn of bewegt)fn(tresor,[],fortschritt)
 pruefe('Kundensaal · Beträge vor und nach dem Auflegen bei '+fortschritt,bericht.visible===sichtbar)
}
assert.deepEqual(test,[])
console.log('Loge, Redaktion, Magazin, Treppen, Werkstatt, Zoll, Post und Bank mit Sicht, Schuss, Belag, Veröffentlichung und 24 Standorten geprüft.')
