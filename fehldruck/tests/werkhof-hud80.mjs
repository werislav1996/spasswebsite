// 8.0b/f · Dieselben Buchungen und Lagebilder für Boden, Predator und AC-130.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {plan} from '../werkhof-wellen.js'
import {buche} from '../werkhof-kasse.js'
import {lage,peilung,vorblick,aufgabe80,angriffsseiten} from '../werkhof-karte80.js'
import {meldungen80} from '../werkhof-hud80.js'

const s=werkhofStart(newGame(),31),h=s.hof
assert.equal(vorblick(h),'1 · 6 Gegner · Nord')
// Die Karte nennt jede geplante Front. Beim Wellenstart wechselt nur die
// Vorschau auf den nächsten Plan, die Anmarschwege bleiben bei der laufenden Welle.
for(let n=1;n<=30;n++){
 const p=plan(31,n)
 const text=vorblick({phase:'pause',plan:p})
 assert.equal(text,vorblick({phase:'welle',seed:31,welle:n-1}))
 for(const f of p.fronten)assert(text.includes(f))
 assert.equal(angriffsseiten(p),p.fronten.join(' + '))
 if(n<=4)assert.equal(angriffsseiten(p,true),['Nord','West','Ost','Süd'][n-1])
 else if(p.fronten.length<4)assert.equal(angriffsseiten(p,true),p.fronten.map(f=>f[0]).join(' + '))
 else assert.equal(angriffsseiten(p,true),'Alle Seiten')
}
assert.match(aufgabe80(h.aufgabe),/0\/3 · \+100 Cr/)
assert.equal(lage(s).letzte,'')
const acht=[[0,-5],[5,-5],[5,0],[5,5],[0,5],[-5,5],[-5,0],[-5,-5]]
assert.deepEqual(acht.map(([x,z])=>peilung({x:0,z:0},{x,z})),['N','NO','O','SO','S','SW','W','NW'])
Object.assign(s.p,{x:0,z:0})
Object.assign(h,{phase:'welle',lauf:h.plan.menge})
s.enemies=[{hp:10,x:-10,y:0,z:7,auftrag:true},{hp:0,x:2,y:0,z:5},{hp:10,resigned:true,x:9,y:0,z:1}]
h.wagen=[{typ:'tank',x:0,z:-40,hp:50},{typ:'apc',x:0,z:9,hp:0}]
const situation=lage(s)
assert.equal(situation.aktiv.length,2)
assert.equal(situation.letzte,'SW 12 m · N 40 m')
assert.equal(situation.warnung,'HQ bedroht · W 10 m / Panzer · N 40 m')
h.gefahr=2
assert.equal(lage(s).warnung,'Panzer · N 40 m')
h.wagen[0].typ='heli'
assert.equal(lage(s).warnung,'Angriffsheli · N 40 m')
h.nach=[{},{}]
assert.equal(lage(s).letzte,'')
h.welle=9
assert.equal(vorblick(h).match(/Boss/g)?.length,1)
h.welle=11
assert.match(vorblick(h),/^12 · .*Panzer/)
h.phase='pause';h.plan=plan(h.seed,12)
assert.match(vorblick(h),/^12 · .*Panzer/)

assert.deepEqual(meldungen80(h),[])
buche(h,50,'A','abschuss','a')
h.zeit+=.8
buche(h,75,'A','abschuss','a')
h.zeit+=.2
buche(h,100,'B','abschuss','b')
const original=JSON.stringify(h.konto)
assert.deepEqual(meldungen80(h).map(g=>[g.text,g.n,g.betrag]),[['B',1,100],['A',2,125]])
assert.equal(JSON.stringify(h.konto),original)
h.zeit+=.9
buche(h,50,'B','abschuss','b')
assert.deepEqual(meldungen80(h).map(g=>g.betrag),[50,100])
buche(h,-400,'Weste','schutz')
assert.deepEqual(meldungen80(h).map(g=>g.betrag),[-400,50])
h.zeit+=2.51
assert.deepEqual(meldungen80(h),[])
console.log('OK · Peilung, HQ-Alarm, Restziele, schwere Gegner, Wellenvorschau und Einzel-/Serienbuchungen')
