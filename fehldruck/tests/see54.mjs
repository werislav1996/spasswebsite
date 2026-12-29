// node tests/see54.mjs [5 6 7 13] · mit Nummern jeweils den ganzen Einsatz spielen.
import assert from 'node:assert/strict'
import {karte} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {newGame} from '../mission.js'
import {len,move,stand} from '../space.js'
import {bildSee54} from '../swiss-see54.js'
import {zulauf} from '../swiss-werktross.js'
import {spielen} from './swiss-weg.mjs'

const id=n=>'swiss'+String(n).padStart(2,'0')
const routen={
 5:['Schiffskai',['Seeterrasse','Werftquai'],[]],
 6:['Aussentor',[],['Fahrweg','Hoftor','Werkzeugraum','Segelmacherei','Packerei','Transporthof']],
 7:['Obere Galerie',[],['Wendeplatz','Festungstor']],
 13:['Prüfgalerie',[],[]]
}
function rundgang(n){
 const s=newGame(false,id(n)),m=karte(s.op)
 s.difficulty='normal'
 const [ab,davor,danach]=routen[n],modell=m.guides[n===13?0:1].map(p=>p.name)
 assert(modell.includes(ab))
 const leitweg=[...modell.slice(0,modell.indexOf(ab)+1),...davor,...m.see54.wege[0].map(p=>p.name),...danach]
 const q=spielen(s,0,()=>{},{leitweg})
 assert(s.sw.done&&s.mode==='report')
 console.log(q.id,'· Umweg bis Einsatzbericht',q.sekunden,'s',q.meter,'m')
}
function einrichtung(s,m){
 const anzeigen=[],bewegungen=[]
 const aktiv=()=>anzeigen.filter(k=>k.visible).map(k=>k.text)
 let gruppe
 const k=new Proxy({
  begin(){gruppe={};anzeigen.push(gruppe);return gruppe},
  end(){gruppe=null},
  sign(text){if(gruppe)gruppe.text=text}
 },{get(o,key){return o[key]||((...werte)=>assert(werte.every(x=>typeof x==='string'||Number.isFinite(x)),key))}})
 bildSee54(k,m,bewegungen)
 if(m.n!==6)return
 s.p.x=2842
 const zeige=()=>{for(const f of bewegungen)f(s);return aktiv()}
 assert.deepEqual(zeige(),['IM ZULAUF','IM ZULAUF'])
 const [laster,wagen]=['rampe','streife'].map(t=>s.sw.konvoi.find(k=>k.id==='swiss06/'+t))
 laster.hp=0
 const [x,z]=zulauf.streife.at(-1)
 Object.assign(wagen,{x,z,y:0,zustand:'Posten',fahrt:wagen.kurs.length})
 const fahrer=s.enemies[wagen.sitze[0]]
 Object.assign(fahrer,{board:wagen.id,seat:0})
 assert.deepEqual(zeige(),['AUSFALL','BEREIT'])
 fahrer.board=null
 assert.deepEqual(zeige(),['AUSFALL','AUSFALL'])
}
function strecke(n){
 const s=newGame(false,id(n)),m=karte(s.op),weg=m.see54.wege[0].slice()
 if(n===7){
  weg.unshift(m.nodes['Obere Galerie'])
  weg.push(m.nodes.Wendeplatz)
  assert(gang(s,weg[0],weg.at(-1)))
 }
 for(const pfad of [weg,weg.slice().reverse()]){
  const p={...pfad[0]}
  for(let j=1;j<pfad.length;j++){
   const a=pfad[j-1],b=pfad[j],text=m.name+' · '+a.name+' → '+b.name
   assert(m.links[a.i].some(([i])=>i===b.i),text+' Netz')
   assert(gang(s,a,b),text+' KI')
   const schritte=Math.ceil(len(a,b)/.06)
   for(let k=0;k<schritte;k++){
    move(s,p,(b.x-a.x)/schritte,(b.z-a.z)/schritte)
    assert(stand(s,p.x,p.y,p.z),text+' Treppenfreiheit')
   }
   assert(len(p,b)<.005,text+' Spieler')
  }
 }
 // Das Galerietor öffnet missionsabhängig. Danach bleibt die Treppe
 // auch für die Gegenrichtung nutzbar.
 if(n===13)s.sw.adlerauge.zug.galerie=1
 for(const d of s.sw.doors)d.open=d.ziel=1
 s.t+=1/60
 assert.equal(m.see54.knicke.length,n===5?1:n===6?4:0)
 const querungen=m.see54.knicke.slice()
 if(n===7||n===13)for(const {a,b,kind} of m.ways){
  if(n===7?(a.code||b===m.nodes.Kanzel):(kind==='stairs'&&a.x===-68&&a.z===-96))querungen.push([a,b])
 }
 for(const pfad of querungen)for(let j=1;j<pfad.length;j++){
  for(const [a,b] of [[pfad[j-1],pfad[j]],[pfad[j],pfad[j-1]]]){
   const text=m.name+' · '+a.i+' → '+b.i
   assert(m.links[a.i].some(([i])=>i===b.i),text+' Verbindung')
   assert(gang(s,a,b),text+' Treppe')
  }
 }
 einrichtung(s,m)
}
if(process.argv.length>2)for(const n of process.argv.slice(2))rundgang(Number(n))
else{
 for(const n of [5,6,7,13])strecke(n)
 console.log('Vier Nebenwege in zwei Richtungen für Spieler und KI, Fahrdienst mit beiden Transporten.')
}
