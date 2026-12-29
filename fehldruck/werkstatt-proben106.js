import {GUNS} from './weapons.js'
import {lauf70,laufText70} from './werkstatt-70.js'
import {lauf74,laufText74,vorne74,vorderteile74} from './werkstatt-74.js'
import {lauf79,laufText79,vorne79,vorderteile79,schaefte79,schulter79} from './werkstatt-79.js'
import {schaefte84,schulter84} from './werkstatt-84.js'
import {vorne85,vorderteile85} from './werkstatt-85.js'
import {lauf106,laufText106,schaefte106,schaftText106,vorne106,vorderteile106} from './werkstatt-106.js'
import {seitlichKlappbar} from './werkstatt-teile.js'

const filme={}
function film(id,key106,teil106,name,art,ort,ziel,hoehe,yaw,pitch,schwenk){
 const liste=filme[id]??=[]
 liste.push({key106,teil106,name:GUNS[id].name+' · '+name,art,ort,hoehe,yaw,pitch,kamera:'detail',
  fahrt86:{ziel,schwenk,anker:key106},wechsel:art==='shot'?'zeitlupe':art==='reload'?'leer':art==='schaft'?'schaft':undefined,
  tempo:art==='shot'?.25:.7})
}
// Die Fahrt bleibt an der jeweiligen Baugruppe, auch wenn das
// Rohr kippt oder der Schaft im selben Film gefaltet wird.
for(const [katalog,texte] of [[lauf70,laufText70],[lauf74,laufText74],[lauf79,laufText79],[lauf106,laufText106]]){
 for(const [id,varianten] of Object.entries(katalog))for(const [k,[d,b]] of Object.entries(varianten)){
  const offen=/fenster|kanal|joch|band/.test(k)
  const name=texte[k][0]+(offen?' · Von der Schelle zur Mündung':' · Rücklauf in Zeitlupe')
  film(id,'barrel',k,name,offen?'inspect':'shot',[0,0,b*.7],[0,0,-d*.72],
   Math.min(272,Math.max(115,(b+d)*.73)),offen?1.23:-1.37,id==='tkb059'?.72:.35,offen?1.15:-.89)
 }
}
for(const [katalog,texte] of [[schaefte79,schulter79],[schaefte84,schulter84],[schaefte106,schaftText106]]){
 for(const [k,ids] of Object.entries(katalog))for(const id of ids){
  const falt=seitlichKlappbar(k),kurz=/puffer|sporn|kurz/.test(k)
  const name=texte[k][0]+(falt?' · Schwenk am Gelenk':kurz?' · Kurzer Anschlag':' · Von der Wange zur Kappe')
  film(id,'schaft',k,name,falt?'schaft':kurz?'shot':'inspect',[0,-9,12],[0,-27,kurz?68:143],
   falt?248:172,falt?-1.35:1.19,falt?.74:.24,falt?-.72:.61)
 }
}
for(const [katalog,texte] of [[vorne74,vorderteile74],[vorne79,vorderteile79],[vorne85,vorderteile85],[vorne106,vorderteile106]]){
 for(const [id,profil] of Object.entries(katalog))for(const k of katalog===vorne74?profil[5]:profil){
  const kippt=['gl','billard','double','nitro','cop357'].includes(id)
  const hub=['w1897','sechser','hs10'].includes(id)
  const name=texte[k][0]+(kippt?' · Beim Öffnen mitführen':hub?' · Unter der Stützhand':' · Seitliche Griffkontur')
  film(id,'vorderschaft',k,name,kippt?'reload':hub?'shot':'inspect',[0,-9,37],[0,-12,-42],
   kippt?218:158,kippt?-1.19:1.06,kippt?-.16:-.54,kippt?-.79:1.11)
 }
}
export const filmIds106=Object.keys(filme)
export const titel106=id=>(filme[id]??[]).map(p=>p.name)
export const proben106=g=>g.akimbo?[]:(filme[g.id]??[]).filter(p=>g[p.key106]===p.teil106)
