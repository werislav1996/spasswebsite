// Aus dem ausgeführten Generator, einschliesslich der tatsächlich ausgegebenen Waffen.
import {fresh} from '../progress.js'
import {allEditions as editions} from '../extras.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung,rangVon} from '../swiss-reihenfolge.js'
import {fundorte} from '../swiss-versorgung.js'
const unique=a=>[...new Set(a.filter(Boolean))].join(', ')||'–'
const kurz=w=>w.slots.map(g=>g?.id??'–').join(' / ')
const häufig=m=>Object.entries(m.props.reduce((d,q)=>(d[q.type]=(d[q.type]||0)+1,d),{})).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>k+' × '+n).join(', ')
const row=(...a)=>console.log('| '+a.join(' | ')+' |')
row('Rang · ID · Ort','Start (Seite / A / B)','Waffen am Ort','Versorgung','Dienst','Häufige Objekte','Fahrten','T / S / G / M')
row(...Array(8).fill('---'))
const sum=[0,0,0,0]
for(const n of folge){
 const id=kennung(n),s=fresh(id),m=karte(id)
 const anzahl=[m.doors.length,m.ways.filter(w=>w.kind==='stairs'&&w.a.y!==w.b.y).length,m.solids.filter(q=>q.kind==='sglass').length,m.props.filter(q=>q.type==='kiosk').length]
 anzahl.forEach((a,i)=>sum[i]+=a)
 row(rangVon(n)+' · '+id+' · '+m.name,kurz(s.w),unique(Object.values(s.items).map(g=>g?.id)),fundorte(s).length,unique(s.enemies.map(e=>e.sw?.rolle)),häufig(m),unique(s.sw.ride.flotte.map(q=>q.id)),anzahl.join('/'))
}
console.log('\nTüren / Treppen mit Höhenwechsel / Glaskörper / Kioske gesamt '+sum.join(' / ')+'.\n')
row('Weitere Mission','Start','Funde','Wachen')
row('---','---','---','---')
for(const op of [null,...Object.keys(editions)]){
 const s=fresh(op)
 row(op||'Hauptgeschichte',kurz(s.w),unique(Object.values(s.items).map(g=>g?.id)),s.enemies.length)
}
