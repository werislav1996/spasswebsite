// node tests/werkstatt25.mjs
import assert from 'node:assert/strict'
import {pruefeSerie} from './werkstatt-serie.mjs'
import {treffer} from '../werkstatt-suche.js'
const neu={
 twin:'mp5 uzi mp7 sg550 aug famas m14ebr stgw57',
 curve:'mp mp5 carbine sg550 akm scar g36c vss vector aa12',
 stick:'pistol compact eagle b93 mp mp5 uzi vector mp9 fmg9',
 clear:'mp mp5 vector carbine akm scar g36c famas vss aa12 rifle fern m82 m14ebr g28 svd'
}
const ohne=['bow','harpoon','sechser','s18']
// Der Prüfsatz dieser Ausgabe enthält genau die 47 damaligen Modelle.
const bestand25='pistol compact eagle g18 b93 mp mp5 uzi vector mp7 carbine sg550 akm lever lmg scar aug famas g36c m60 mg42 rifle fern m82 bow vss pump sechser rotation spas aa12 nail rivet flamer harpoon s18 xm25 fmg9 svd m14ebr g28 sg550sn sks k31 stgw57 mp9 pkm'
const ergebnis=pruefeSerie(bestand25.split(' '),neu,ohne)
const {magazine,modelle,schub,stummel,rahmengriffe}=ergebnis
assert.deepEqual([magazine,modelle,schub,stummel,rahmengriffe],[44,47,25,34,5])
// Die Suche berücksichtigt auch spätere Erweiterungen des Katalogs.
for(const [q,n] of Object.entries({Doppeltrommel:44,Bogenmagazin:26,Transparent:46,Bullpup:25,Skelettchassis:14}))
 assert.equal(treffer(q).length,n,q)
for(const id of ['chronos','intervention','tomahawk'])assert(treffer('Transparent').includes(id))
assert(treffer('Bullpup').includes('snake'))
for(const id of ['af2011','snake'])assert(treffer('Doppeltrommel').includes(id))
console.log(ergebnis)
