// Die Spieluhr läuft nur im geöffneten Rundgang. Die Schweizer Uhr
// bezieht Datum und Sommerzeit unabhängig von der Zeitzone des Gerätes.
const tag=24,grad=Math.PI/180,breite=47.114*grad,laenge=7.85
const format=new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',
 hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})
const positiv=(x,n)=>(x%n+n)%n
const clamp=x=>Math.min(1,Math.max(0,x))
const sanft=x=>clamp(x)**2*(3-2*clamp(x))
const zwei=x=>String(x).padStart(2,'0')
export function ziffern(stunde){
 const m=positiv(Math.floor(stunde*60+1e-7),1440)
 return zwei(Math.floor(m/60))+':'+zwei(m%60)
}
export function ortszeit(ms){
 const d={}
 for(const p of format.formatToParts(ms))if(p.type!=='literal')d[p.type]=Number(p.value)
 const nacht=Date.UTC(d.year,d.month-1,d.day),sek=d.hour*3600+d.minute*60+d.second
 return {stunde:(sek+positiv(ms,1000)/1000)/3600,
   tag:1+(nacht-Date.UTC(d.year,0,1))/86400000,
   zone:Math.round((nacht+sek*1000-ms)/3600000)}
}
// Annäherung an den örtlichen Sonnenbogen. Im LV95-Ausschnitt ist
// x Osten und z Süden. Richtung für die Beleuchtung und die Sonnenscheibe.
export function sonne(stunde,datum=150,zone=2){
 const b=(datum-81)*2*Math.PI/365
 const korrektur=(9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b))/60
 const neigung=23.44*grad*Math.sin(b)
 const winkel=(stunde-zone+laenge/15+korrektur-12)*15*grad
 const ost=-Math.cos(neigung)*Math.sin(winkel)
 const hoch=Math.cos(breite)*Math.cos(neigung)*Math.cos(winkel)+Math.sin(breite)*Math.sin(neigung)
 const sued=Math.sin(breite)*Math.cos(neigung)*Math.cos(winkel)-Math.cos(breite)*Math.sin(neigung)
 return [ost,hoch,sued]
}
// Wolkendichte, Regen, Schnee, Dunst, Wind, nasser Belag, Schneedecke, Gewitter.
const lage={
 klar:[.13,0,0,.02,.22,0,0,0],
 wolken:[.76,0,0,.14,.46,0,0,0],
 nebel:[.87,0,0,1,.12,.22,0,0],
 regen:[.94,.86,0,.41,.62,1,0,0],
 gewitter:[1,1,0,.61,1,1,0,1],
 schnee:[.92,0,.94,.47,.37,.16,1,0]
}
export const himmel={auto:'Wechselnd',klar:'Sonne',wolken:'Bewölkt',regen:'Regen',gewitter:'Gewitter',nebel:'Nebel',schnee:'Schnee'}
const reihe=['klar','wolken','regen','gewitter','regen','wolken','klar','nebel','wolken','schnee','nebel','klar']
const mische=(a,b,k)=>a.map((v,i)=>v+k*(b[i]-v))
function automatisch(t){
 const teil=t/168,i=Math.floor(teil)%reihe.length,naechste=(i+1)%reihe.length
 const k=sanft((teil%1-.68)/.32)
 const a=reihe[i],b=reihe[naechste]
 const werte=mische(lage[a],lage[b],k)
 // Die Strasse trocknet erst nach dem letzten Schauer. Schnee bleibt
 // in der nachfolgenden Nebelphase etwas länger liegen.
 if(lage[a][1]>0)werte[5]=1-(1-lage[b][5])*k**4
 if(lage[a][6]>0)werte[6]=1-k**3
 return {werte,name:k<.5?a:b}
}
export function spieluhr(){
 let zeit=0,stunde=15.6,modus='lauf',wetter='auto',seit=0,vorher,laenge=0,folge=0
 let sekunde,schweiz
 const ziel=()=>wetter==='auto'?automatisch(zeit-folge):{werte:lage[wetter],name:wetter}
 function mischung(){
   const z=ziel()
   const k=laenge?sanft((zeit-seit)/laenge):1
   if(k<1)z.werte=mische(vorher,z.werte,k)
   z.wechsel=k<1
   return z
 }
 function stellen(wahl,wert,art,sofort=false){
   if(!['lauf','fest','ch'].includes(wahl)||!Number.isFinite(wert)||!Object.hasOwn(himmel,art))return
   modus=wahl
   stunde=positiv(wert,tag)
   if(art!==wetter||sofort){
     vorher=mischung().werte
     laenge=sofort?0:3.6
     seit=zeit
     wetter=art
     if(art==='auto')folge=zeit
   }
 }
 function tick(dt=0,ms=Date.now(),ruhig=false){
   zeit+=Math.max(0,dt)
   if(modus==='lauf')stunde=positiv(stunde+Math.max(0,dt)/150,tag)
   if(modus==='ch'){
     const s=Math.floor(ms/1000)
     if(s!==sekunde){schweiz=ortszeit(s*1000);sekunde=s}
     stunde=schweiz.stunde+(ms-s*1000)/3600000
   }
   const {werte,name,wechsel}=mischung()
   const [wolken,regen,schnee,dunst,staerke,nass,decke,sturm]=werte
   const [ost,hoch,sued]=modus==='ch'?sonne(stunde,schweiz.tag,schweiz.zone):sonne(stunde)
   const nacht=1-sanft((hoch+.15)/.21)
   const rot=sanft((hoch+.19)/.19)*(1-sanft((hoch-.012)/.4))*(1-.73*wolken)
   const direkt=sanft((hoch+.005)/.16)*(1-.89*sanft((wolken-.32)/.63))
   const wind=clamp(staerke*(.94+.12*Math.sin(.68*zeit)+.16*Math.sin(zeit*.113)))
   // Ein kurzer Lichtschein mit weichem Abklingen, ohne Flackerfolge.
   const phase=positiv(zeit-seit-5.5,19.7)
   const blitz=ruhig?0:sturm*sanft(phase/.09)*(1-sanft((phase-.09)/.52))
   return {stunde,zeit,bildzeit:ruhig?12:zeit,ruhig,modus,wetter,name,wechsel,
     wolken,regen,schnee,dunst,wind,nass,decke,sturm,blitz,phase,ost,hoch,sued,nacht,rot,direkt}
 }
 return {tick,stellen}
}
