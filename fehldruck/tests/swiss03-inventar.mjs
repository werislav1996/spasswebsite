// Karte und aufgezeichnete Takte unabhängig voneinander auswerten.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {karte} from '../swiss-karte.js'
const m=karte('swiss03'),ordner=new URL('../previews/mittelland-verfolgung/',import.meta.url)
const daten=name=>JSON.parse(readFileSync(new URL(name+'.json',ordner),'utf8'))
const fahrten=daten('fahrten'),hof=daten('rundgang'),neben=daten('nebenwege'),rest=daten('anschluesse')
const erreicht=new Set(),tueren=new Set(),bericht=[]
const r=n=>Number(n.toFixed(2)).toString().replace('.',',')
const alle=new Set(Object.values(m.nodes).map(p=>p.name).filter(Boolean))
function kopf(titel){
 bericht.push('','## '+titel,'','| Geprüfte Verbindung | Blick oder Fahrzeugachse | X / Y / Z in m | Zeit in s |',
  '| --- | ---: | ---: | ---: |')
}
function zeile(name,weg,blick,ort,t){
 assert(ort.length===3&&[blick,...ort,t].every(Number.isFinite))
 erreicht.add(name)
 bericht.push('| '+weg+' | '+r(blick)+'° | '+ort.map(r).join(' / ')+' | '+r(t)+' |')
}
for(const [id,wahl,ast] of [['car1',0,'Tunnel'],['ufer',1,'Ufer'],['car2',0,'Landstrasse'],['obst',2,'Obstgarten']]){
 kopf(ast)
 let von
 for(const punkt of m.routes[id].filter(p=>p.name)){
  const name=punkt.name,q=fahrten[wahl].orte[name]
  assert(q&&q.d<6,name)
  zeile(name,(von?von+' → ':'Start · ')+name,q.blick,q.ort,q.t)
  von=name
 }
}
kopf('Dorfumfahrung und offene Mostereispur')
for(const a of neben){
 let von
 for(const p of a.proben){
  zeile(p.name,(von?von+' → ':'Abzweig · ')+p.name,p.blickGrad,p.position,p.sekunden)
  von=p.name
 }
}
kopf('Anschlüsse und Zufahrten')
for(const p of rest.punkte)for(const q of p.proben){
 const kanten=p.verbindung.map(k=>k.join(' → ')).join(' / ')
 zeile(p.name,p.name+' · '+q.akteur+' · '+kanten,q.blickGrad??q.wagenGrad,q.position,q.sekunden)
}
kopf('Rundgang ab Halteplatz, einschliesslich Rückwegen')
for(const p of hof.protokoll){
 if(p.tuer!=null)tueren.add(p.tuer)
 zeile(p.nach,p.von+' → '+p.nach+(p.tuer!=null?' · Tür '+p.tuer:''),p.blick,p.ort,p.zeit)
}
const fehlt=[...[...alle].filter(n=>!erreicht.has(n)),...m.doors.filter(d=>!tueren.has(d.id)).map(d=>'Tür '+d.id),
 ...hof.offen,...rest.offen]
const text=['# SWISSMAN 03 · Ortsprotokoll','',
 alle.size+' unterschiedliche Ortsnamen in der Karte, '+m.doors.length+' Türen und '+hof.protokoll.length+' Messpunkte beim Rundgang. Offene Befunde im Protokoll'+(fehlt.length?' sind '+fehlt.join(', '):' gibt es keine')+'.','',
 'Jede Zeile gibt eine tatsächlich erreichte Position an. Die Zeit läuft je Versuch ab Missionsstart. Die Hauptäste verwenden den nächsten Takt am benannten Ort, die Position bezieht sich auf die Fahrzeugmitte. Die anonymen Kurvenstützen zwischen zwei Namen gehören zum selben Abschnitt. Die [Messdaten](fahrten.json) enthalten zusätzlich Abstände, Kameraneigung und Lenkwerte.','',
 'Winkel in Grad, 0° zeigt in Richtung −Z und 90° in Richtung +X. Für Martin steht der Blickwinkel, für die KI die Wagenachse. Bei den Anschlüssen sind die benachbarten Kartenkanten aufgeführt. Die Zeile bezeichnet den beobachteten Akteur am Knoten. Dessen Route und Martins getrennte Fahrproben stehen in den [Anschlussdaten](anschluesse.json).','',
 'Am Bus wurde der freie Steig benutzt, am Werkhof der Einstieg neben dem abgestellten Fahrzeug. Die Werkstattgalerie ist ein begehbares Podest mit zwei Treppen. Die Nummern der übrigen Durchgänge sind die Punkt-IDs der Karte.',
 ...bericht].join('\n')+'\n'
writeFileSync(new URL('orte.md',ordner),text)
console.log(alle.size,'Orte,',tueren.size,'Türen,',hof.protokoll.length,'Fussproben, fehlend',fehlt)
assert.deepEqual(fehlt,[])
