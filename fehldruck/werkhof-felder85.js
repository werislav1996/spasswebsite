import {schaechte85} from './werkhof-trassen85.js'
export const bezirke84=[
 {id:0,k:'N',name:'Rangierbahnhof',x:-10,z:-70,y:1.27,nutzen:'Ein Reservemagazin je Wellenpause'},
 {id:1,k:'W',name:'Busdepot',x:-86,z:-19,y:1.27,nutzen:'15 % Rabatt auf neue Posten'},
 {id:2,k:'O',name:'Umspannwerk',x:82,z:-19,y:1.27,nutzen:'30 s Notstrom und stärkeres Radar'},
 {id:3,k:'S',name:'Hafen',x:-40,z:68,y:1.27,nutzen:'350 Cr je Wellenabschluss'}
]
export const imBesitz=(h,r)=>!!((h.reviere84||0)&1<<r.id)

// Die vier lokalen Raster haben eigene Budgets. Bei Verlust ruhen die
// bezahlten Posten bis zur Rückeroberung, auch über eine Spielpause hinweg.
export const zentrum85={x:0,z:7,k:'HQ',name:'Hauptquartier'}
export const revier85=p=>p.y===0?bezirke84.find(r=>Math.abs(p.x-r.x)<=18&&Math.abs(p.z-r.z)<=15)?.id:undefined
export const ausbau86=(v,id)=>v.fest86?.[id]??(v.erweitert85&1<<id?2:1)
export const plaetze86=[0,4,8,12,16,20,24,32,40,48,64]
export const kapazitaet85=(v,id)=>plaetze86[ausbau86(v,id)]
export const kosten86=[0,1950,4500,8000,12000,19000,28000,42000,64000,96000]
export const namen86=['','Relais','Befestigter Posten','Militärstützpunkt','Aussenfestung','Militärbasis','Regionale Festung','Vollständiger Stützpunkt','Fahrzeugstützpunkt','Luftstützpunkt','Selbständige Militärbasis']
export const haeuser86=[
 {x:-15,z:-63,name:'Zugwache',ton:0xb76034},
 {x:-80,z:-26,name:'Bergetrupp',ton:0xc58e36},
 {x:90,z:-24,name:'Netzwarte',ton:0x247b92},
 {x:-36,z:75,name:'Hafenkontor',ton:0x136658}
]
export const imHaus86=p=>p.y===0&&haeuser86.some(q=>Math.abs(p.x-q.x)<4.2&&Math.abs(p.z-q.z)<3.25)
export function feldbau86(teil){
 for(const {x,z,ton} of haeuser86){
  const block=(u,v,w,d,h,y=0,ton84=ton)=>Object.assign(teil('fabrik',x+u,z+v,w,d,h,y,'metal'),{ton84})
  // Durchgang in der Mitte für beide Anmarschrichtungen offen lassen.
  for(const j of [-1,1]){
   block(j*2.89,0,.22,4,3.74,0,0x465056)
   for(const k of [-1,1]){
    block(j*2.09,k*1.9,1.4,.2,.94)
    block(j*2.09,k*1.9,1.4,.2,.67,3.07)
    block(j*1.46,k*1.9,.13,.2,2.13,.94,0x535760)
   }
   block(0,j*1.9,2.8,.19,.67,3.07,0x343e47)
  }
  block(0,0,6,4,.26,3.74).floor=true
  block(-2.38,0,.8,1.74,1.13,0,0x343e47)
 }
}
export function feldstation86(s){
 const h=s.hof,p=s.p,q=haeuser86[0]
 if(!h||h.luft||!p.ground||p.motion||Math.abs(p.y)>.3||!imBesitz(h,bezirke84[0])||ausbau86(h.versorgung,0)<2)return
 if(p.x>q.x-2&&p.x<q.x-.12&&Math.abs(p.z-q.z)<1.45)
  return {key:'schrank',text:'Waffenwerkbank · Zugwache',pos:{x:q.x-2,y:1.36,z:q.z},count:1,index:1}
}
export const anzahl85=(v,id)=>(v.bauten||[]).filter(b=>b.revier85===id).length
export function raster85(p,r){
 if(!Number.isInteger(p.x)||!Number.isInteger(p.z)||p.y!==0)return false
 const a=schaechte85[r.id]
 if(imHaus86(p))return false
 if(Math.hypot(p.x-a.x,p.z-a.z)<2.3)return false
 if(Math.hypot(p.x-r.x,p.z-r.z)<2.7)return false
 // Rangierzug, Laufkran, Aufzugspunkte und freie Zufahrten.
 if(r.id===0&&p.z<=-77||r.id===3&&p.x> -30&&p.z>73)return false
 if(r.id===0&&Math.abs(p.x+4)<2||r.id===3&&Math.abs(p.x+45)<2)return false
 if((r.id===1||r.id===2)&&Math.abs(p.z+16)<2)return false
 return true
}

export const hafen87=[0,350,500,700,1000,1400,1800,2400,3200,4200,5600]
export function nutzen86(h,r){
 const n=ausbau86(h.versorgung,r.id)
 if(n===1)return r.nutzen
 return [
  (n>=5?'Panzerzug · 3 Magazine':n>=3?'Zuggeschütz · 2 Magazine':'Werkbank · 1 Magazin')+' · Munitionsfracht',
  (n>=5?'Werkstatt · ':n>=3?'Bergung · ':'')+rabatt86({...h,rabatt84:true})+' % Rabatt · Reparatur',
  (30+15*(n-1))+' s Notstrom'+(n>=7?' · Gesamtnetz':n>=4?' · Stromziel wählen':' · Radar'),
  (n>=3?'Patrouillenboot · ':'')+hafen87[n]+' Cr je Welle'
 ][r.id]+(n>=5?' · Garnison '+(n-4):'')+(n>=8?' · '+['Schwertransport','Panzerwerkstatt','Speicher','Küstenschutz'][r.id]:'')
}
export const ertrag86=h=>h.reviere84&8?hafen87[ausbau86(h.versorgung,3)]:0
export const rabatt86=h=>h.rabatt84?(h.versorgung?.fest86?.[1]>=4?25:h.versorgung?.fest86?.[1]===3?20:15):0
export const relaisLimit=45
export const restzeit86=(h,i)=>h.tempo86?.[i]>0?Math.ceil((relaisLimit-(h.druck84?.[i]||0))/h.tempo86[i]):0
export function relaisLage(h,r){
 if(!imBesitz(h,r))return h.besetzt86&1<<r.id?'feind':'frei'
 if(h.phase==='welle'){
  if(restzeit86(h,r.id))return 'alarm'
  if(h.druck84?.[r.id]>0)return 'abwehr'
  if(h.vorwarn85?.[r.id]>h.zeit+16)return 'anmarsch'
 }
 if(h.dunkel83&&!(h.umspann84&&(h.versorgung.verteilung86===r.id||h.versorgung.fest86?.[2]>=7)))return 'ausfall'
 return 'aktiv'
}
const meldungen={abwehr:'Gesichert · Abwehr läuft',feind:'Feindbesetzt',frei:'Relais besetzen',
 anmarsch:'Trupp im Anmarsch',ausfall:'Stromausfall',aktiv:'Gesichert'}
export function status86(h,r,lage=relaisLage(h,r)){
 return lage==='alarm'?'Angriff · '+restzeit86(h,r.id)+' s':meldungen[lage]
}
