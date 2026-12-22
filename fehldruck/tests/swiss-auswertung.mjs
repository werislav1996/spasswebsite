// node tests/swiss-auswertung.mjs <Ordner der 72 JSON-Protokolle> [Ausgabedatei]
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [ordner,ziel]=process.argv.slice(2)
assert(ordner,'Ordner der Läufe fehlt')
const stufen={easy:'Leicht',normal:'Normal',hard:'Schwer'}
const messungen=[]
for(let n=1;n<=12;n++)for(const stufe in stufen)for(const modus of [0,1]){
 const f=join(ordner,[n,modus,stufe].join('-')+'.json')
 const q=JSON.parse(readFileSync(f,'utf8'))
 assert.equal(q.id,'swiss'+String(n).padStart(2,'0'))
 assert.equal(q.modus,modus)
 assert.equal(q.stufe,stufe)
 assert(q.hp>0&&q.phasen.length===6&&q.punkte.length>0)
 for(const [angebot,erreicht,genommen] of [...Object.values(q.ress),q.gegner]){
  assert(angebot>=erreicht&&erreicht>=genommen&&genommen>=0,f)
 }
 q.weg=q.id.slice(-2)+' '+stufen[stufe]+' '+(modus?'A':'H')
 messungen.push(q)
}
const gesamt=(reihe,k)=>reihe.reduce((sum,q)=>sum+k(q),0)
const dez=n=>String(+n.toFixed(2)).replace('.',',')
const folge=a=>a.map(dez).join('/')
const tabelle=(kopf,zeilen)=>[
 '| '+kopf.join(' | ')+' |',
 '|---|'+kopf.slice(1).map(()=> '---:|').join(''),
 ...zeilen.map(z=>'| '+z.join(' | ')+' |'),''
].join('\n')
const text=[
 '# Swissman · Bilanz der 72 Eingabeläufe',
 '',
 'H steht für den Hauptweg, A für die Alternative. Jeder Lauf beginnt am Kapitelstart und endet erst mit dem Missionsabschluss. Die Zeit ist aktive Simulationszeit in Sekunden. Treffer sind die Trefferereignisse der Spielstatistik. Ein Schuss kann mehr als einen Kontakt haben.',
 '',
 '## Gesamtwerte je Stufe',
 '',
 tabelle(['Stufe','Läufe','Sekunden','Schüsse','Treffer','Wechsel','Läufe mit Schaden','Tiefste Gesundheit','Geprüfte Speicherereignisse'],Object.entries(stufen).map(([d,name])=>{
  const liste=messungen.filter(q=>q.stufe===d)
  return [name,liste.length,dez(gesamt(liste,q=>q.sekunden)),...['schuesse','treffer','wechsel'].map(k=>gesamt(liste,q=>q[k])),
   liste.filter(q=>q.schaden).length,Math.min(...liste.map(q=>q.tief)),gesamt(liste,q=>q.punkte.length)]
 })),
 '## Erreichbarkeit und tatsächlicher Verbrauch',
 '',
 'Die Dreiergruppen geben **Angebot / in Griffweite / genommen** an. Die Munitionsspalte zählt die Vorräte an festen Fundorten, die Beutespalte die Patronen aus gegnerischen Waffen. Gesundheit und Rüstung stehen in Punkten. Teilentnahmen zählen nur mit dem tatsächlichen Zuwachs. Die letzte Spalte zählt erreichte Fundstücke ohne Entnahme, jeweils Munition / Gesundheit / Rüstung.',
 '',
 'Ein Vorrat in Griffweite hat eine freie Verbindung und passende Höhe. Bei geöffneten Packungen zählt der Inhalt für die tatsächlich gewählte Waffe. Sonst gilt die erste erreichbare Vorschau, bei abseits liegenden Paketen das Startmodell. Gegnerwaffen werden alle acht Eingabetakte und beim Einsammeln erfasst. Sehr kurz erreichbare, unberührte Ablagen können zwischen zwei Proben liegen.',
 '',
 tabelle(['Weg','Sek.','Munition','Gesundheit','Rüstung','Beute','Unbenutzt'],messungen.map(q=>[
  q.weg,dez(q.sekunden),...['ammo','hp','armor'].map(typ=>folge(q.ress[typ])),folge(q.gegner),
  folge(['ammo','hp','armor'].map(k=>q.funde.filter(f=>f.typ===k&&f.erreicht!=null&&!f.genommen).length))
 ])),
 '## Gefechte und Restbestände',
 '',
 'Die letzte Spalte nennt den Bestand beim ersten Feuerbefehl zu Fuss im jeweiligen Abschnitt. Nach der Abschnittsnummer folgen Gesundheit / Rüstung / Pistole / MP5 / SG 550. Die Waffenwerte umfassen Ladung und Reserve. Reine Fahrzeugphasen und unbemerkte Abschnitte ohne Feuerbefehl bleiben frei. Bei der Kontrollpunkthilfe steht Gesundheit / Rüstung / Patronen. Die Pistolenhilfe wird separat gezählt. Engpass bezeichnet Sekunden mit Feuerbefehl ohne Munition in beiden Hauptwaffen. Schaden umfasst Verluste an Gesundheit und Rüstung pro Takt.',
 '',
 tabelle(['Weg','Schüsse / Treffer','Wechsel','Schaden','Min. HP','Hilfe','Pistolenhilfe','Engpass','Vor dem Gefecht'],messungen.map(q=>[
  q.weg,folge([q.schuesse,q.treffer]),q.wechsel,dez(q.schaden),dez(q.tief),
  folge(['hp','armor','ammo'].map(k=>gesamt(Object.values(q.hilfe),h=>h[k]))),
  q.notreserve,dez(q.eng),q.vor.map(([n,...r])=>'**'+n+'** '+folge(r)).join(' · ')||'–'
 ]))
].join('\n')
if(ziel)writeFileSync(ziel,text)
else process.stdout.write(text)
