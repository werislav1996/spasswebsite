'use strict';
// Zeigt die realen Laufspuren, Wände und Abzweigungen aus demselben Stand wie
// die Kapitelaufnahmen. Aufruf durch left-4-ted-shots.py mit dem Capture-Ordner.
const fs=require('node:fs'),path=require('node:path');
require('../left-4-ted/world.js');
require('../left-4-ted/nav.js');
const [source,target]=process.argv.slice(2);
const ink='#eeeadd',gold='#fcbb6a',mint='#7ee2d0',red='#fb664c',asphalt='#131c21';
const campaigns=['Letzte Verbindung','Nachtschicht','Letzte Talfahrt'];
const markup=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 1920" width="1280" height="1920" font-family="Segoe UI,Arial,sans-serif" fill="${ink}">
<title>LEFT 4 TED · Laufwege aller zwölf Kapitel</title>
<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#4a636a" stroke-opacity=".14"/></pattern></defs>
<rect width="1280" height="1920" fill="#0b1115"/>
<text x="40" y="66" font-size="46" font-weight="900">LEFT <tspan fill="${red}">4</tspan> TED</text>
<text x="1240" y="61" font-size="23" text-anchor="end" letter-spacing="3">RIED  /  EINSATZWEGE</text>
<path d="M42 112h35" stroke="${gold}" stroke-width="4"/><text x="87" y="119" font-size="18">Gelaufene Strecke</text>
<path d="M286 112h35" stroke="${mint}" stroke-width="4" stroke-dasharray="6 3"/><text x="333" y="119" font-size="18">Alternative Wege</text>
<circle cx="544" cy="112" r="6" fill="${mint}"/><text x="561" y="119" font-size="18">Start</text>
<rect x="661" y="106" width="12" height="12" fill="${red}"/><rect x="676" y="106" width="12" height="12" fill="#87cfff"/><text x="700" y="119" font-size="18">Schalter</text>
<circle cx="820" cy="112" r="6" stroke="${gold}" stroke-width="3" fill="none"/><text x="840" y="119" font-size="18">Ziel</text>
<path d="M964 104l8 8-8 8-8-8z" fill="#dca6ff"/><text x="982" y="119" font-size="18">Finalaktion</text>
<path d="M1130 108v8m0-4h40m0-4v8" fill="none" stroke="${ink}" stroke-width="2"/><text x="1180" y="119" font-size="18">20 m</text>`];
for(let i=0;i<12;i++){
  const {track,variant}=JSON.parse(fs.readFileSync(path.join(source,i+'.json'),'utf8'));
  const m=L4.map(i,variant);
  const col=i%4,row=i>>2,X=40+col*302,Y=220+row*555;
  if(!col)markup.push(`<text x="40" y="${Y-22}" font-size="32" font-weight="700"><tspan fill="${red}">0${row+1}  /  </tspan>${campaigns[row]}</text>`);
  let distance=0;
  for(let n=1;n<track.length;n++)distance+=Math.hypot(track[n][0]-track[n-1][0],track[n][1]-track[n-1][1]);
  markup.push(`<g transform="translate(${X} ${Y})"><rect width="294" height="470" fill="${asphalt}"/>
<text x="17" y="33" font-size="21" font-weight="700">${col+1} · ${m.name}</text>
<text x="17" y="56" font-size="15" fill="${gold}">${Math.round(distance)} m</text>
<rect x="8" y="63" width="278" height="400" fill="url(#grid)"/>
<g transform="translate(${147-m.bounds.x1-m.bounds.x2} ${261-m.bounds.z1-m.bounds.z2}) scale(2)">`);
  const box=(p,c)=>markup.push(`<rect x="${p.x-p.w/2}" y="${p.z-p.d/2}" width="${p.w}" height="${p.d}" fill="${c}"/>`);
  for(const q of [...m.zones,m.wing])box(q,q.inside?'#475b64':'#36494f');
  for(const b of m.blocks)if(!b.door&&b.gate==null)box(b,b.h<1.3?'#25333a':'#0b1216');
  const pathline=(coords,color,dash='')=>markup.push(`<polyline fill="none" points="${coords.map(p=>p.join(',')).join(' ')}" stroke="${color}" stroke-width="${dash?1.26:1.47}" stroke-linejoin="round" stroke-linecap="round" ${dash}/>`);
  const alternate=positions=>pathline(positions.map(p=>[+p.x.toFixed(2),+p.z.toFixed(2)]),mint,'stroke-dasharray="2.2 2.1"');
  for(const zone of m.zones.filter(q=>q.bend?.loop)){
    const b=zone.bend;
    for(const lane of b.lanes)alternate(lane);
    if(b.crossing!=null)alternate([{x:b.crossing,z:zone.front-2.55},{x:b.crossing,z:zone.back+2.6}]);
  }
  // Für den separaten Seitenflügel die tatsächlich begehbare Verbindung zeichnen.
  const w=m.wing;
  const nav=L4.nav(m,{stage:m.tasks.length,open:{}});
  const via=[{x:w.sideX-w.dir,z:w.front-2},...m.flankRoute,{x:w.sideX-w.dir,z:w.back+2}];
  const wingPath=[via[0]];
  for(let k=1;k<via.length;k++)wingPath.push(...nav.path(via[k-1],via[k]));
  alternate(wingPath);
  const points=track.filter((p,j)=>j===0||p[0]!==track[j-1][0]||p[1]!==track[j-1][1]);
  pathline(points,gold);
  for(const t of m.tasks)box({...t,w:4.2,d:4.2},red);
  for(const {relay} of m.tasks)if(relay){
    markup.push(`<rect x="${relay.x-2.4}" y="${relay.z-2.4}" width="4.8" height="4.8" fill="#87cfff" stroke="#131c21" stroke-width=".6"><title>${relay.label}</title></rect>`);
  }
  if(m.barrier)box({...m.barrier,w:Math.max(2.8,m.barrier.w)},'#e6a272');
  if(m.cache)markup.push(`<circle cx="${m.cache.x}" cy="${m.cache.z}" r="2.1" fill="#c4f499"><title>Ausrüstungslager</title></circle>`);
  if(m.rescue){
    const {x,z,label}=m.rescue.point;
    markup.push(`<path d="M${x} ${z-4}l4 4-4 4-4-4z" fill="#dca6ff" stroke="#131c21" stroke-width=".8"><title>${label}</title></path>`);
  }
  markup.push(`<circle cx="0" cy="0" r="2.95" fill="${mint}"/><circle cx="${m.exit.x}" cy="${m.exit.z}" r="3.13" stroke="${gold}" stroke-width="1.33" fill="${asphalt}"/></g></g>`);
}
markup.push(`<text x="40" y="1868" font-size="18" fill="#a4b9bc">Je ein automatisierter Lauf auf Einfach. Die tatsächliche Strecke hängt von der gewählten Route und den Gefechten ab.</text></svg>`);
fs.writeFileSync(path.join(target,'wege.svg'),markup.join('\n'));
