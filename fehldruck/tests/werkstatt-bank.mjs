import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bankTreffer} from '../werkstatt-bank.js'
import {werkbankKlassen,werkbankKlasse} from '../werkstatt-klassen.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {katalog,angebot} from '../werkhof-handel.js'
import {schiessstand} from '../progress.js'
import {createWeapons} from '../weapons.js'

const alle=werkbankKlassen.flatMap(k=>k.ids)
assert.equal(werkbankKlassen.length,14)
assert.deepEqual(alle.toSorted(),modelle.toSorted())
assert.deepEqual(alle.toSorted(),katalog.flatMap(([,ids])=>ids).toSorted())
assert.equal(alle.length,new Set(alle).size)
assert(!alle.includes('dual'))
const bilder=new Set(),s={hof:{geld:1000},w:createWeapons()}
for(const k of werkbankKlassen){
 assert.deepEqual(bankTreffer('',k.key),k.ids)
 assert.deepEqual(bankTreffer(k.label,'alle').sort(),k.ids.toSorted())
 for(const id of k.ids){
  assert.equal(werkbankKlasse.get(id),k)
  assert.equal(angebot(s,id).id,id)
  const {w}=schiessstand(id)
  assert.equal(w.slots[w.slot].id,id)
  const png=readFileSync(new URL('../werkstatt-bilder/'+id+'.png',import.meta.url))
  assert.equal(png.toString('ascii',1,4),'PNG')
  assert.equal(png.readUInt32BE(16),336)
  assert.equal(png.readUInt32BE(20),146)
  bilder.add(png.toString('base64'))
 }
}
assert.equal(bilder.size,alle.length)
assert.equal(bankTreffer('','pistolen').length,17)
assert.equal(bankTreffer('Werfer','mp').length,12)
assert.deepEqual(bankTreffer('Sonderwerfer','mp'),['piat','sticky','mortar'])
assert.deepEqual(bankTreffer('FAMAS','pistolen'),['famas'])
assert.deepEqual(bankTreffer('MP 44','pistolen'),['stg44'])
assert.deepEqual(bankTreffer('XM25 Trommelmagazin','mp'),['xm25'])
assert.deepEqual(bankTreffer('Nr. 142','mp'),[modelle[141]])
for(const text of ['Kapitel 5','550','Laser Unterschall','Sonderprobe','Kampfdrohne','Akimbo','Feldausrüstung','Feinschrot','7.8','7.9','8.0','8.1','8.2','8.3','8.4','8.5','8.6','8.7','8.8','8.9','9.0','9.1','9.2','9.3','9.4','9.5','9.6','9.7','9.8','9.9','10.0','10.1','10.2','Korbtrommel','Sonderprobe Laufaufnahme beim Wechsel']){
 assert.deepEqual(bankTreffer(text,'mp').sort(),treffer(text).sort())
}
for(const [wort,id] of [['Korbtrommel · 12','striker'],['Wabenkassette · 6','six12'],
 ['Speichentrommel · 50','thompson'],['Fächermagazin · 30','m1918'],['Rippenkasten · 9','k31'],['Spiraltrommel · 80','rpd']]){
 assert.deepEqual(bankTreffer(wort,'alle'),[id],wort)
}
const funde=new Set(['pistol','famas'])
assert.deepEqual(bankTreffer('','pistolen','alle','gefunden',funde),['pistol'])
assert.equal(bankTreffer('','pistolen','alle','offen',funde).length,16)
assert.equal(bankTreffer('','alle','akimbo').length,43)
assert.equal(s.w.slots.length,3)
for(const id of ['hornisse','murmeltier','alpenblick'])assert.equal(angebot(s,id).slot,3)
console.log('OK ·',alle.length,'eindeutige Modelle mit Profilbild und Angebot in 14 Klassen')
