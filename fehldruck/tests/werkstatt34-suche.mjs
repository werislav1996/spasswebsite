// Suchliste und Sprung zum Fundort müssen denselben Umbau meinen.
import assert from 'node:assert/strict'
import {modelle,treffer,fundTreffer} from '../werkstatt-suche.js'
import {config,groups} from '../ausruestung.js'
import {sdProfile} from '../werkstatt-sd.js'

const zeilen=new Map(modelle.map(id=>[id,groups({id,...config({id})})]))
function pruefen(suche,soll){
 assert.deepEqual(new Set(treffer(suche)),new Set(soll),suche)
 for(const id of modelle)assert.equal(!!fundTreffer(id,suche),soll.includes(id),suche+' '+id)
}
for(const [lauf,anzahl] of Object.entries({sdShort:40,sd:66,sdLong:31,sdHeavy:29})){
 const name=sdProfile[lauf].name
 const passend=modelle.filter(id=>zeilen.get(id).find(r=>r.key==='barrel')?.options.some(o=>o.value===lauf&&!o.disabled))
 assert.equal(passend.length,anzahl)
 const art=name.slice(3)
 for(const eingabe of [name,name.replace(' ','-'),name.replace(' ','-Lauf  ').toLowerCase(),
  'Schalldämpferlauf '+art.toLowerCase(),'Schalldaempfer-Lauf '+art,'Integrallauf '+art,
  'SD-'+art+'lauf','SD '+art+'-Lauf','Kit II SD-'+art+'lauf'])pruefen(eingabe,passend)
}
const kit1=['saa','bren','dp27','m1919','lewis','chauchat'],kit2=['cop357','tkb059']
pruefen('Benötigt Kit',[...kit1,...kit2])
pruefen('Benötigt Kit I',kit1)
pruefen('Benötigt Kit II',kit2)
assert.equal(modelle.length,136)
pruefen('Kit II Doppelspiel',treffer('Doppelspiel'))
for(const stufe of ['I','II','1','2']){
 for(const text of ['Kit '+stufe,'kit-'+stufe,'KIT'+stufe])pruefen(text,modelle)
 pruefen('MP5 Kit '+stufe+' SD Kurz',['mp5'])
 assert.deepEqual(treffer('Kit '+stufe,'dmr'),treffer('','dmr'))
}
pruefen('Kit II Kapitel 7',treffer('Kapitel 7'))
pruefen('Benötigt Kit-1',kit1)
pruefen('Benötigt Kit2',kit2)
pruefen('Schalldämpfer benoetigt KIT 2',kit2)
pruefen('benötigt kit ii TKB-059',['tkb059'])
pruefen('MP5 SD Kurz',['mp5'])
pruefen('KSG SD Lang',[])
pruefen('SD Kurz Kapitel 7',['akm','rifle','g28','mp40'])
assert.deepEqual(treffer('SD Kurz','dmr'),['g28'])
assert.deepEqual(treffer('SD Lang','alle',new Set(['mp5','pistol']),'gefunden'),['mp5'])
console.log('Vier Laufprofile auf allen Modellen, beide Kit-Stufen, Fundorte, Klassen und Sammlung geprüft.')
