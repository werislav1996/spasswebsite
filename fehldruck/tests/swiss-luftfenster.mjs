// Auswertung und Nachrechnung aus dem lückenlosen 100-ms-Protokoll.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const r=x=>+x.toFixed(3)
export function fensterAuswerten(protokoll,soldaten){
 // Erst nach dem Schwenk muss das Ziel noch offen sein. Der Blick endet
 // an einer Übergabe. Kurze, bereits im Bild liegende Treffer bleiben gültig.
 const rest=new Map()
 for(let i=protokoll.length-1;i>=0;i--){
  const q=protokoll[i]
  for(const z of q.ziele){
   const n=z.achsen.length?1+(rest.get(z.id)||0):0
   z.nutzbar=n>0&&(z.kamera||n>=Math.ceil(z.schwenken*10))
   z.fenster=n/10
  }
  rest.clear()
  if(!q.um)for(const z of q.ziele)rest.set(z.id,Math.round(z.fenster*10))
 }
 const offen=protokoll.filter(q=>!q.um)
 const kontakt=q=>q.ziele.some(z=>z.nutzbar)
 const anfang=offen.findIndex(kontakt),ende=offen.findLastIndex(kontakt)
 assert(anfang>=0,'Kein Kontakt')
 const kampf=offen.slice(anfang,ende+1)
 function statistik(werte){
  let l=0,max=0,k=0,b=0,fenster=[],chs={},sehen={},waffen=new Set(),zielbilder={},mittel,groesse=0,gruppen=new Set(),seiten=new Set(),exakt=0
  for(const q of werte){
   if(kontakt(q)){k++;l=0}
   else{if(!l)fenster.push([q.t,0]);fenster.at(-1)[1]=++l/10;max=Math.max(max,l)}
   waffen.add(q.waffe)
   if(q.ziele.some(z=>z.nutzbar&&z.kamera))exakt++
   for(const z of q.ziele)if(z.nutzbar){
    for(const k of z.achsen)seiten.add(k)
    gruppen.add(/^P[0-9]+$/.test(z.id)?soldaten[Number(z.id.slice(1))][2]:z.id)
   }
   if(q.ziele.some(z=>z.kamera))b++
   for(const z of q.ziele){
    if(z.nutzbar)chs[z.id]=r((chs[z.id]||0)+.1)
    if(z.kamera)sehen[z.id]=r((sehen[z.id]||0)+.1)
    if(z.nutzbar&&z.kamera){
     const g=z.px[0]*z.px[1]
     if(g>groesse){groesse=g;mittel=q.t}
    }
    if(z.nutzbar&&(!zielbilder[z.id]||z.px[0]>zielbilder[z.id].px[0]))zielbilder[z.id]={t:q.t,px:z.px,mobil:z.mobil,weit:z.weit,d:z.d}
   }
  }
  const q=werte[0],z=werte.at(-1)
  return {ab:q.t,bis:r(z.t+.1),dauer:werte.length/10,aktiv:k/10,anteil:r(k/werte.length*100),kamera:b/10,luecke:max/10,
   pausen:fenster.filter(v=>v[1]>=2),sicht:sehen,ids:chs,waffen:[...waffen],achsen:[...seiten],gruppen:[...gruppen],kameraUndAchse:exakt/10,perspektive:[...new Set(werte.map(v=>v.platz))],
   yaw:[q.yaw,z.yaw],bild:mittel??werte[Math.floor(werte.length/2)].t,zielbilder}
 }
 const fenster=[]
 for(let i=0;i<kampf.length;i+=300)fenster.push(statistik(kampf.slice(i,i+300)))
 return {gesamt:statistik(kampf),fenster}
}
if(process.argv[1]?.endsWith('swiss-luftfenster.mjs')){
 for(const pfad of process.argv.slice(2)){
  const b=JSON.parse(readFileSync(pfad+'-messung.json','utf8'))
  const takte=JSON.parse(gunzipSync(readFileSync(pfad+'-takte.json.gz')))
  assert(Math.abs(takte.length*.1-b.flug)<.12,'Lücke im Protokoll')
  Object.assign(b,fensterAuswerten(takte,b.soldaten))
  const q=b.gesamt
  writeFileSync(pfad+'-messung.json',JSON.stringify(b))
  console.log(pfad.split(/[\\/]/).at(-1),b.bericht?.mode,q.ab,q.dauer,q.anteil,q.kamera,q.kameraUndAchse,q.luecke)
 }
}
