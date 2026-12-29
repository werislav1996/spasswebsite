// Fussabdrücke, Lesepunkte und Bodenbelag in Weltmetern. Die Möbel werden
// wie die historischen Bauteile vom Raumraster und von Schüssen ausgewertet.
import {matten} from './einsatzorte.js'
export const laeufer={
 hotel:[[24,0,12.5,3.46,18],[29,0,25,2.48,10],[19,0,25,2.48,10],[24,0,31,12,2],[24,5,30.5,31.84,2.4]],
 villa:[[15,0,17,20,30]],
 tower:[[29,0,36.4,6.5,23],[10,10,17,10,7.1]],
 vault:[[59,0,56,8,6],...matten]
}
export function teppich(s,p){
 const a=laeufer[s?.op]
 return a?.some(([x,y,z,w,d])=>Math.abs(y-p.y)<.18&&Math.abs(x-p.x)<=w/2&&Math.abs(z-p.z)<=d/2)??false
}
export function schichtBoden(p,s){
 const id=s?.op
 if(teppich(s,p))return 'filz'
 if(id==='bahnhof')return p.y>.07?'metal':'tile'
 if(id==='hotel')return p.y>9.72?'wet':p.y>4.93&&p.y<5.12?'wood':p.y<.12?'tile':'metal'
 if(id==='server')return p.y<.16&&(Math.abs(p.z-55)<3&&Math.abs(p.x-31)<4&&s.flags.notnetz||
  s.flags.rueckleitung&&Math.hypot(51.6-p.x,35-p.z)<2)?'wet':'metal'
 if(id==='zug')return p.y>.12||Math.abs(p.z-24*Math.round(p.z/24))<.82?'metal':'wood'
 if(id==='sturm')return p.y>4.9&&p.z>51&&p.x>46&&p.x<65?'wood':'wet'
 if(id==='villa')return p.z<35&&p.x<30?'wood':p.x>30&&p.z<48?'concrete':'tile'
}

export function ausbau(m){
 const block=(art,x,y,z,w,h,d,mat='wood',extra={})=>m.block(art,x,y,z,w,h,d,mat,{mobiliar:true,...extra})
 const neu=(name,...a)=>block('ausbau',...a.slice(0,6),a[6]||'wood',{ausbau:name,...a[7]})
 switch(m.id){
 case 'bahnhof':
  neu('abholschein',26.9,5,24.8,3.38,1.04,1,'metal')
  neu('abholung',14.6,0,7.2,3.5,1.54,1.14,'metal')
  // Der Nordzug endet am eigenen Prellbock vor der Querung.
  neu('prellbock',23.4,0,55.19,3.3,.85,.53,'metal')
  break
 case 'server':
  neu('generator',16.18,0,48,3.5,2.04,2.36,'metal')
  neu('bandfach',59.67,0,44.91,3.38,2.3,.76,'metal')
  break
 case 'sturm':
  // Die ehemalige geschlossene westliche Stahlkiste wird zur begehbaren Messe.
  // Die Osttür liegt auf dem Weg vom Steg zum Vernichter.
  block('schiffwand',48,5,40.39,7,3.34,.22,'metal')
  block('schiffwand',46.82,5,31.61,4.64,3.34,.22,'metal')
  block('schiffwand',51.19,5,31.61,.62,3.34,.22,'metal')
  block('schiffwand',50.01,7.37,31.61,1.74,.97,.22,'metal')
  block('schiffwand',44.61,5,36,.22,3.34,9,'metal')
  for(const z of [33.06,38.94])block('schiffwand',51.39,5,z,.22,3.34,3.12,'metal')
  block('schiffwand',51.39,7.46,36,.22,.88,2.76,'metal')
  block('schiffwand',48,8.24,36,7,.1,9,'metal')
  neu('bank',45.35,5,36.85,1.13,1.15,5.28)
  neu('kombuese',46.94,5,32.21,4,.98,.85,'metal')
  neu('karte',48.33,5,60.51,3.32,1.04,2.41)
  neu('peilung',62.68,5,63,2.48,1.16,2.4,'metal')
  for(const x of [49,54,59])block('brueckenfenster',x,6.38,66.98,4.6,1.86,.32,'glass')
  break
 case 'villa':
  neu('loge',25.05,0,53.23,4.29,1.13,1.31)
  neu('herd',2.41,0,39.13,3.4,1.07,2.08,'metal')
  neu('kueche',7.56,0,38.31,4.14,1.04,1.35)
  neu('sessel',16.55,0,5.36,1.57,1.27,1.67)
  neu('notenbank',9,0,10.84,1.021,.502,.411)
  neu('bogen',34.26,0,32.01,2.17,1.38,2.29,'paper')
  neu('satzkasten',59.01,0,15.51,4.19,1.2,1.16)
  break
 }
}
