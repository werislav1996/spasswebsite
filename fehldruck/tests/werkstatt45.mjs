// Der Vergleich verwendet jeweils dieselben Anbauteile und dieselbe Lage.
// Farbänderungen und gruppierte Beschläge zählen nicht als neue Kontur.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {neu120} from '../arsenal120.js'
import {geometrie,kontur} from './werkstatt-kontur.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const paare=[
 ['svd','skelettbau','frei29b','SVD · Griffrolle'],
 ['m95','kurzrahmen','modern29b','M95 · Druckwippe'],
 ...Object.entries({revolver:'Model 29 · Trommelfasen',eagle:'Eagle · Schlittenflanken',mp7:'MP7 · Zugplatte',mac10:'MAC · Spannkranz'})
  .map(([id,teil])=>[id,'modern29','frei29',teil]),
 ...Object.entries({xm25:'XM25 · Gelenksattel',nail:'Nagler · Führungsbuchse',harpoon:'Harpune · Spannrolle',w1897:'1897 · Pumpenrippen',
  aa12:'AA-12 · Spannmulde',benelli:'M4 · Rücklaufrolle',striker:'Striker · Kurbelarm'}).map(([id,teil])=>[id,'modern29c','frei29c',teil]),
 ...neu120.map(id=>[id,'none','klassik112',({
  corner:'CornerShot · Schwenkwange',compound:'Steinbock · Exzenterspeichen',tvrocket:'Falke · Sattelfassung',sticky:'Gecko · Rasthebel',
  throwing:'Trio · Klingenschuh',blade:'Federklinge · Spannbund',saw:'Forst · Anreissknebel',mortar:'Steinadler · Klappenbügel'
 })[id]])
]
const lager={
 svd:'slide',m95:'Magazinraste',revolver:'rotor',eagle:'slide',mp7:'Spannhebel',mac10:'slide',
 xm25:'Entfernungsmesser',nail:'Sicherungsnase',harpoon:'Spannbügel',w1897:'Pumpenschlitten',
 aa12:'Spannhebel',benelli:'slide',striker:'Striker · Spannschlüssel',corner:'Kameragelenk',
 compound:'Exzenter',tvrocket:'Ladesattel',sticky:'Rastbacke',throwing:'Einsatzstück',
 blade:'Spannhülse',saw:'Anreissgriff',mortar:'Ladeklappe'
}
function unterschied(a,b){
 let gleich=0
 for(const p of a)if(b.has(p))gleich++
 return 1-gleich/(a.size+b.size-gleich)
}
let bilder=0
function bild(id,c){
 assert(validConfig({id},null,c),id)
 const b=benchModel(id,{config:c})
 const inseln=getrennt(b)
 assert.equal(inseln.length,1,id+' '+c.gehaeuse+' '+inseln.map(q=>q.name))
 bilder++
 return b
}
const prozent=[]
for(const [id,alt,neu,teil] of paare){
 const basis={id,...config({id})}
 const umrisse=[alt,neu,alt].map(key=>{
  const c=waehleTeil(basis,'gehaeuse',key)
  assert.equal(c.gehaeuse,key)
  const b=bild(id,c)
  const angebaut=b.getObjectByName(teil)
  assert.equal(!!angebaut,key===neu,id+' '+key+' '+teil)
  if(angebaut){
   assert.equal(angebaut.parent.name,lager[id],id+' Befestigung')
   assert(geometrie(angebaut).index.count>0)
  }
  const schale=b.children[0].children.filter(q=>q.name==='Seriengehäuse'||q.name.startsWith('Gehäuse · '))
  assert.equal(schale.length,1,id)
  return kontur(geometrie(schale[0]))
 })
 assert.equal(unterschied(umrisse[0],umrisse[2]),0,id)
 prozent.push([id,unterschied(umrisse[0],umrisse[1])])
}
const griffe=['w1887','w1897','ppsh','garand','mosin','dp27','m1918']
for(const id of griffe){
 const grund=waehleTeil({id,...config({id})},'gehaeuse','kittaktik')
 const [alt,neu]=['factory','contour'].map(grip=>{
  const b=bild(id,{...grund,grip})
  const form=b.children[0].children.find(q=>q.userData.griff===grip)
  // Am Kit liegt der sichtbare Seriengriff bei Holzschäften in einer
  // eigenen Gruppe. Der Schafthals der Grundform ist dort ausgeblendet.
  return kontur(geometrie(form.getObjectByName('Griff für Wechselschaft')??form))
 })
 prozent.push([id+' Griff',unterschied(alt,neu)])
}
// Auch mit Leichtschaft muss die Hubbacke den Aufnahmeblock erreichen.
const svd=waehleTeil({id:'svd',...config({id:'svd'})},'gehaeuse','kittaktik')
for(const {value:schaft} of groups({id:'svd',...svd}).find(g=>g.key==='schaft').options){
 const b=bild('svd',{...svd,schaft,detail:'plus'})
 assert.equal(!!b.getObjectByName('Detail · SVD · Polster'),schaft!=='none')
}
for(const [id,delta] of prozent)assert(delta>.05,id+' zu ähnliche Kontur')
console.log({gehaeuse:paare.length,griffe:griffe.length,bilder,minDifferenz:Math.min(...prozent.map(([,v])=>v))})
