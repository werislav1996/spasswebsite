// Die Position allein darf weder das Fotolabor noch die Presse freischalten.
import assert from 'node:assert/strict'
import {available,newGame,objective} from '../mission.js'
import {stand} from '../space.js'
import {wegHinweis} from '../wegweiser.js'

const s=newGame(),f=s.flags
function ort(x,y,z){
 Object.assign(s.p,{x,y,z})
 return objective(s)
}
function gesperrt(...keys){
 for(const key of keys)assert(!available(s,key),key+' vor Kapitel '+s.checkpoint)
}
function kapitel(n){
 s.checkpoint=n;s.stage=Math.min(n,5)
}
function weg(x,y,z,hinweis){
 const [text,[a,b,c]]=ort(x,y,z)
 assert.match(text,hinweis)
 assert(stand(s,a,b-1.2,c,.32,1.7),text+' · Ziel im Durchgang')
}

gesperrt('hook','ladder','table','plate','ted','stop','swap','start','newspaper')
assert.equal(ort(85,5,24.2)[1],'call')
f.call=true;s.vanAt=0;s.t=8
assert.equal(objective(s)[1],'entrance')
f.entry=true;kapitel(2)
gesperrt('table','plate','stop')
assert.equal(ort(25,0,28)[1],'hook')
assert(available(s,'hook'))
for(const kind of ['hook','ladder'])assert.match(wegHinweis({...s,transit:{kind}}),/Steg/)
kapitel(3)
weg(70,5,18,/Redaktion/)
weg(89,5,18,/Fotolabor/)
assert.equal(ort(85,5,24.2)[1],'table')
assert(available(s,'table'));gesperrt('plate')
f.proof=true;s.proofAt=s.t
gesperrt('plate')
s.t+=1.1
assert(available(s,'plate'))
f.plate=true;kapitel(4)
gesperrt('stop','swap','start','newspaper')
weg(94,5,44,/Osttreppe/)
weg(94,0,59,/Versand/)
f.side=true;f.ted=true
weg(53,5,38,/Westtreppe/)
assert.equal(ort(43,0,35)[1],'stop')
assert(available(s,'stop'));f.stopped=true
assert(available(s,'swap'));f.swap=true;kapitel(5)
gesperrt('start','newspaper')
f.bossDead=true;kapitel(6)
assert.equal(objective(s)[1],'start');assert(available(s,'start'))
gesperrt('newspaper');f.started=true
assert.equal(ort(17,0,74)[1],'newspaper');assert(available(s,'newspaper'))
console.log('Druckhaus · Freigaben und Wegpunkte aller sechs Kapitel geprüft.')
