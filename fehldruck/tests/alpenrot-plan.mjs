// Entwurfshilfe aus den aktuellen Karten. Keine Wegpunkte in der Spielsimulation.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {karte} from '../swiss-karte.js'
import {folge,kennung,rangVon} from '../swiss-reihenfolge.js'
const ziel=process.argv[2]
if(!ziel)throw Error('Ausgabeordner angeben')
mkdirSync(ziel,{recursive:true})
const achsen=[null,['Garagenrampe','Tramhalt'],['Galerie Nord','Sortierband'],['Parkfelder','Servicehalle'],
 ['Wohnzimmer','Terrasse'],['Brückenbogen','Bildwagen'],['Landefeld','Aussentor'],['Brückenansatz','Steinbrücke'],
 ['Fahrzeughalle','Prüfstand'],['Bergperron','Bergstation'],['Rollweg','Westhangar'],['Requisite','Kulissenbau'],
 ['Rang','Bühne'],['Verteilervorplatz','Werkzeugausgabe']]
const rund=v=>Math.round(v*100)/100
for(const n of folge){
 const m=karte(kennung(n)),N=m.nodes,rand=16
 const [x1,x2,z1,z2]=['x','z'].flatMap(k=>[Math.min(...m.points.map(p=>p[k]))-rand,Math.max(...m.points.map(p=>p[k]))+rand])
 const a=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x1,z1,x2-x1,z2-z1].join(' ')+'" style="background:#f7f4ea;font-family:sans-serif">']
 const strich=(linie,farbe,w)=>a.push('<polyline fill="none" stroke="'+farbe+'" stroke-width="'+w+'" points="'+linie.map(p=>rund(p.x)+','+rund(p.z)).join(' ')+'"/>')
 const rechteck=(r,c)=>a.push('<rect x="'+rund(r.x-r.w/2)+'" y="'+rund(r.z-r.d/2)+'" width="'+rund(r.w)+'" height="'+rund(r.d)+'" fill="'+c+'"/>')
 for(const r of m.rooms)rechteck(r,r.inside?'#c3d6cf':'#e1ddc7')
 for(const w of m.ways)strich([w.a,w.b],w.kind==='stairs'?'#b78144':w.kind==='road'?'#b7b5ae':'#91afa8',w.w)
 for(const q of m.solids)if(q.w&&q.d&&!q.floor&&q.h>1.5)rechteck(q,'#475450')
 for(const route of Object.values(m.routes))strich(route,'#c54b2b',1.2)
 for(const [i,reihe] of m.guides.entries())strich(reihe,i?'#8955a1':'#006ca0',.37)
 strich(achsen[n].map(k=>N[k]),'#ff7a01',.7)
 for(const p of [m.start,m.exit])a.push('<circle fill="none" stroke="#a21d39" stroke-width=".75" cx="'+p.x+'" cy="'+p.z+'" r="3"/>')
 for(const r of m.rooms)a.push('<text fill="#0c2028" stroke="#fff" stroke-width=".23" paint-order="stroke" font-size="1.25" text-anchor="middle" x="'+rund(r.x)+'" y="'+rund(r.z)+'">'+r.name.replaceAll('&','&amp;')+' · '+rund(r.y)+'</text>')
 a.push('<text x="'+(x1+4)+'" y="'+(z1+5)+'" font-size="2.3">'+rangVon(n)+' '+m.name+' · Blau / Violett Leitwege · Rot Fahrzeuge · Orange Blickachse · Höhen in m</text></svg>')
 writeFileSync(join(ziel,m.id+'.svg'),a.join('\n'))
 console.log(m.id,m.rooms.length,m.ways.length,achsen[n].join(' → '))
}
