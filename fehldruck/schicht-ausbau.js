// Fussabdrücke, Lesepunkte und Bodenbelag in Weltmetern. Die Möbel werden
// wie die historischen Bauteile vom Raumraster und von Schüssen ausgewertet.
export const laeufer={
 hotel:[[24,0,23,8,36],[25,5,12,6,16],[14,5,16,23,4],[24,5,35,39,4],[24,5,46,42,3]],
 villa:[[15,0,17,20,30]],
 tower:[[29,0,36.4,6.5,23],[10,10,17,10,7.1]],
 vault:[[59,0,56,8,6]]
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
 if(id==='zug')return p.y>.12||p.z>81&&p.z<83?'metal':'wood'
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
 case 'hotel':
  neu('reception',10.3,0,36.5,7.5,1.12,1.2)
  neu('koffernische',5.12,0,33.89,2,1.54,1.08)
  neu('schrank',12.5,5,21.42,3.1,2.46,.68)
  neu('service',12.5,5,24.28,1.62,1.24,1.18,'metal')
  neu('lavabo',1.75,5,27.63,2.58,1.06,1.01,'tile')
  neu('garderobe',12.94,5,10.11,2.34,2.46,1.17)
  // Eingefasste Nasszelle 107 mit seitlichem Durchgang zum Bett.
  block('wandfliesen',1.73,5,28.22,3.02,3.34,.14,'tile')
  block('wandfliesen',3.16,5,27.23,.16,3.34,1.96,'tile')
  for(const {x,z} of m.solids.filter(b=>b.kind==='lit'))block('kopfteil',x,6.13,z-1.61,4.93,.855,.16)
  // Die Fenster sitzen über der bereits vorhandenen Brüstung.
  block('seefenster',0,6.18,20,.22,3.52,40,'glass')
  block('seefenster',24,6.18,0,48,3.52,.22,'glass')
  break
 case 'server':
  neu('generator',16.18,0,48,3.5,2.04,2.36,'metal')
  neu('bandfach',59.67,0,44.91,3.38,2.3,.76,'metal')
  break
 case 'zug':{
  const post={dynamic:'schicht',nachlauf:true,sweepZ:48}
  neu('sortiernetz',.82,0,86.9,1,2.14,3.84,'metal',post)
  neu('postsack',11.1,0,88,1.12,1.31,2,'paper',post)
  neu('sicherung',3.11,0,1.39,3.19,1.36,1.44,'metal')
  block('zugglas',6,1.26,0,11.74,3.42,.23,'glass')
  break
 }
 case 'sturm':
  // Die ehemalige geschlossene westliche Stahlkiste wird zur begehbaren Messe.
  // Die Osttür liegt auf dem Weg vom Steg zum Vernichter.
  for(const z of [31.61,40.39])block('schiffwand',48,5,z,7,3.34,.22,'metal')
  block('schiffwand',44.61,5,36,.22,3.34,9,'metal')
  for(const z of [33.06,38.94])block('schiffwand',51.39,5,z,.22,3.34,3.12,'metal')
  block('schiffwand',51.39,7.46,36,.22,.88,2.76,'metal')
  block('schiffwand',48,8.24,36,7,.1,9,'metal')
  neu('bank',45.35,5,36.85,1.13,1.15,5.28)
  neu('kombuese',47.74,5,32.21,4,.98,.85,'metal')
  neu('karte',48.33,5,60.51,3.32,1.04,2.41)
  neu('peilung',62.68,5,63,2.48,1.16,2.4,'metal')
  for(const x of [49,54,59])block('brueckenfenster',x,6.38,66.98,4.6,1.86,.32,'glass')
  break
 case 'villa':
  neu('loge',25.05,0,53.23,4.29,1.13,1.31)
  neu('herd',2.41,0,39.13,3.4,1.07,2.08,'metal')
  neu('kueche',7.56,0,38.31,4.14,1.04,1.35)
  neu('sessel',16.55,0,5.36,1.57,1.27,1.67)
  neu('notenbank',9,0,12.2,2.48,.61,.83)
  neu('bogen',34.26,0,32.01,2.17,1.38,2.29,'paper')
  neu('satzkasten',59.01,0,15.51,4.19,1.2,1.16)
  break
 }
}
