// node tests/planvergleich.mjs [--schreiben] [port hotel ...]
// Vergleicht die gespeicherten Messungen, führt die Spielfahrten nicht erneut aus.
import {readFileSync,writeFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {nutzung,stationsweg} from '../previews/grundrisse/nutzung.js'
const datei=new URL('../GRUNDRISSE.md',import.meta.url)
const pfad=name=>new URL('../previews/grundrisse/'+name,import.meta.url)
const lade=name=>JSON.parse(readFileSync(pfad(name+'.json'),'utf8'))
const ort={port:'Güterhafen',hotel:'Seehotel',tower:'Hochhaus',druck:'Druckhaus',depot:'Tramdepot',tunnel:'Posttunnel',vault:'Banktresor',bahnhof:'Zürich HB',server:'Rechenzentrum',zug:'Güterzug 40',sturm:'Industriehafen',villa:'Villa am Zürichberg'}
const argumente=process.argv.slice(2)
const ids=argumente.filter(x=>x!=='--schreiben')
if(!ids.length)ids.push(...Object.keys(ort))
const ausgabe=argumente.includes('--schreiben')
const dez=(v,n=1)=>v.toLocaleString('de-CH',{maximumFractionDigits:n})
const daten=['vorher','nachher'].map(seite=>['desktop','quer'].map(p=>lade(seite+'-'+p)))
const link=(id,etage)=>'['+ort[id]+'](previews/grundrisse/index.html#'+id+(etage==null?'':'/'+etage)+')'
const tabelle=['| Plan | Höhe | Vorher | Umbau | Zuwachs |','|---|---:|---:|---:|---:|']
const lasten=['| Begegnung | Desktop | Touch quer |','|---|---|---|']
const standorte=JSON.parse(readFileSync(new URL('standorte.json',import.meta.url),'utf8'))
const total=[0,0],proben=[0,0]
let anzahl=0,bilder=0
for(const id of ids){
 assert(Object.hasOwn(ort,id),id)
 const stand=['vorher','nachher'].map((seite,j)=>{
  const p=lade(id+'-'+seite)
  assert(p.id===id&&p.seite===seite&&p.masche===.25)
  assert(p.proben.length>=3&&p.pfade.length===2&&p.pfade.every(q=>q.length>3))
  proben[j]+=p.proben.length
  for(const {zeilen,quadratmeter} of p.ebenen){
   assert.equal(zeilen.length%3,0)
   let area=0,ende=-1
   const w=Math.ceil(p.width/p.masche)
   for(let i=0;i<zeilen.length;i+=3){
    const [x,z,b]=zeilen.slice(i,i+3)
    const start=x+w*z
    assert(x>=0&&x+b<=w&&b>0&&z>=0&&z*p.masche<p.depth&&start>=ende)
    area+=b*p.masche**2;ende=start+b
   }
   assert.equal(area,quadratmeter)
  }
  for(const [jProfil,profil] of ['desktop','quer'].entries()){
   const aufnahme=daten[j][jProfil],proben=aufnahme[id]
   assert.equal(aufnahme.bilder,32)
   assert.deepEqual(aufnahme.fenster,jProfil?[844,390]:[1366,768])
   assert(proben?.length>=2,id+' '+seite+' '+profil)
   for(let k=0;k<2;k++){
    const m=proben[k]
    assert(m.offen&&m.mode==='play'&&m.versatz.every(x=>!x)&&Math.abs(m.boden-m.kamera[1])<.035)
    assert.equal(m.augenhoehe,1.65)
    assert(m.suche?.pfade===6&&m.suche.median>0&&m.suche.knoten>=6,'Wegprobe '+id)
    assert.deepEqual(m.kamera,(standorte[id][seite]||standorte[id])[k])
    assert(m.times[0]>0&&m.times[1]>=m.times[0]&&m.calls[0]>0&&m.ms[0]>=0&&m.pfade>=0&&m.knoten>=0)
    assert(statSync(pfad([id,k,profil,seite].join('-')+'.jpg')).size>10000)
    bilder++
   }
  }
  return p
 })
 const etage=h=>id==='zug'&&h===5?3.2:h
 const geschosse=[...new Set(stand.flatMap(p=>p.ebenen.map(g=>etage(g.y))))].sort((a,b)=>a-b)
 const summe=[0,0]
 for(const y of geschosse){
  const [a,b]=stand.map((p,j)=>{
   const q=p.ebenen.find(e=>etage(e.y)===y)
   if(!q)return 0
   if(j){
    const wege=nutzung[id]?.[y]
    assert(wege?.length===4,'Nutzung '+id+' '+y)
    for(const [rolle,,ziele] of wege)if(rolle!=='Licht')
     assert(stationsweg(p,q,ziele).length>=2,'Kein Entwurfsweg '+id+' '+y+' '+rolle)
   }
   summe[j]+=q.quadratmeter
   return q.quadratmeter
  })
  const hoehe=id==='zug'&&y===3.2?'5 → 3.2':dez(y)
  tabelle.push('| '+link(id,y)+' | '+hoehe+' m | '+dez(a)+' | '+dez(b)+' | '+(b>a?'+':'')+dez(b-a)+' |')
  anzahl++
 }
 const [a,b]=summe
 total[0]+=a;total[1]+=b
 console.log(ort[id],dez(a),'→',dez(b),'m² /',geschosse.length,'Höhen')
 assert(b>a,'Kein Flächengewinn bei '+id)
 tabelle.push('| **'+ort[id]+'** | gesamt | **'+dez(a)+'** | **'+dez(b)+'** | **'+(b>a?'+':'')+dez(b-a)+'** |')
 const paar=[0,1].map(k=>daten.map(d=>{
  const m=d[k][id][1]
  return [m.times[0],m.times[1],m.calls[0],m.suche.median,m.suche.knoten].map((n,i)=>dez(n,i===2||i===4?0:1)).join(' / ')
 }).join(' → '))
 lasten.push('| '+link(id)+' | '+paar.join(' | ')+' |')
}
const [vor,nach]=total
tabelle.push('| **Alle Orte** | **'+anzahl+' Geschosse** | **'+dez(vor)+'** | **'+dez(nach)+'** | **+'+dez(nach-vor)+'** |',
 '','Die Messung umfasst '+proben[0]+' Spielzustände im Ausgangsstand und '+proben[1]+' nach dem Umbau. Über alle erfassten Standflächen ergibt sich eine Zunahme um '+dez(100*(nach/vor-1))+' %.')
const quelle=readFileSync(datei,'utf8')
let neu=quelle
for(const [id,zeilen] of [['Flaechen',tabelle],['Kosten',lasten]]){
 const start='<!-- '+id+' -->',ende='<!-- /'+id+' -->'
 assert(neu.includes(start)&&neu.includes(ende))
 neu=neu.slice(0,neu.indexOf(start)+start.length)+'\n'+zeilen.join('\n')+'\n'+neu.slice(neu.indexOf(ende))
}
if(ausgabe)writeFileSync(datei,neu)
else if(ids.length===Object.keys(ort).length)assert(quelle===neu,'Tabellen aktualisieren mit --schreiben')
console.log(anzahl,'Geschosse,',bilder,'Spielbilder geprüft')
