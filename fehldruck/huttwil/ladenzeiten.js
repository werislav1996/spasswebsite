// Regulärer Wochenplan der jeweiligen Filiale laut Betreiber. Die
// Schilder sind eigene Entwürfe. Sie zeigen keinen Live-Status und
// berücksichtigen keine Ferien, Feiertage oder Sonderöffnungen.
export const aushang=[
 [1441532,'toys','https://www.xn--bb-xkab.ch/c/filialehuttwil.aspx',
   ['Mo–Fr','09.00 – 12.00','13.30 – 18.30'],['Sa','09.00 – 16.00']],
 [1441570,'shoes','https://www.dosenbach.ch/de-ch/storefinder/DOS110',
   ['Mo–Fr','09.00 – 18.30'],['Sa','09.00 – 17.00']],
 [1441542,'bakery','https://www.schaer-beck.ch/kontakt',
   ['Mo–Fr','07.30 – 12.00','14.00 – 18.00'],['Sa','07.30 – 16.00']],
 [1441600,'optics','https://www.wegmueller-optik.ch/kontakt',
   ['Mo–Mi, Fr','08.30 – 12.00','13.30 – 18.30'],['Sa','08.30 – 16.00'],['Do, So','geschlossen']],
 [1441547,'bakery','https://www.baeckerei-lienhart.ch/',
   ['Di–Fr','06.30 – 18.30'],['Sa, So','07.00 – 16.00'],['Mo','geschlossen']]
]

export function wochenplan(s,shop,u,y){
 const plan=aushang.find(([id,kind])=>shop.id===id&&shop.kind===kind)
 if(!plan)return false
 // Auf dem hellen Papier wären die hellen Schriften der beiden
 // dunklen Fassadenschilder von Lienhart und Wegmüller kaum sichtbar.
 const farbe=shop.id===1441600?0x544756:shop.id===1441547?0x81353e:shop.ink
 // Die regulären Zeiten stehen wie auf einem gedruckten Wochenplan.
 const stamp=s.k.stamp('Wochenplan '+shop.id,1.107,(g,w,h,css)=>{
   const b=w/100
   g.scale(b,b)
   g.fillStyle='#f6f0df';g.fillRect(0,0,100,91)
   g.fillStyle=css(farbe);g.fillRect(0,0,100,20)
   g.textAlign='center'
   g.font='bold 11px Arial';g.fillStyle='#fff9ee'
   g.fillText('ÖFFNUNGSZEITEN',50,14.5,91)
   g.textAlign='left'
   const zeilen=plan.slice(3)
   let oben=26
   const hoehe=58/zeilen.reduce((n,row)=>n+row.length-1,0)
   for(const [tage,...stunden] of zeilen){
     g.fillStyle=css(farbe)
     g.font='bold 8px Arial';g.fillText(tage,5,oben+8,34)
     g.fillStyle='#1f2224'
     g.font='bold 8.4px Arial'
     for(const std of stunden){
       g.fillText(std,42,oben+8,55)
       oben+=hoehe
     }
     g.fillStyle='#b4ac99';g.fillRect(5,oben-2,90,.55)
   }
 },216)
 s.box(u,y,.311,.502,.457,.023,shop.frame)
 s.poster(stamp,u,y,.326,.469,.423)
 return true
}
