// Node, ab fehldruck. Vorher/Nachher bleiben getrennt. Draufsicht in X/Z,
// Höhen über X (die Wege werden nicht künstlich gleich lang gestreckt).
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const {karte}=await import(process.argv[3]?pathToFileURL(resolve(process.argv[3],'swiss-karte.js')):'../swiss-karte.js')
const m=karte('swiss07'),N=m.nodes
const out='previews/schoellenen-07/'+(process.argv[2]||'nachher')
mkdirSync(out,{recursive:true})
const a='#a43119',b='#00736f',r='#734f9b',modern='#aa7305',wasser='#2479bd',ink='#213545'
const xy=p=>[80+(p.x+270)*1.81,105+(p.z+160)*1.12],ys=p=>[xy(p)[0],766-p.y*4.34]
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1430" height="875" viewBox="0 0 1430 875">
<style>text{font-family:Arial,sans-serif;font-size:14px;fill:${ink}}.t{font-weight:bold;font-size:20px}.l{paint-order:stroke;stroke:#fffdf7;stroke-width:4px;font-weight:bold}</style>
<rect width="1430" height="875" fill="#fffdf7"/>
<text class="t" x="42" y="38">07   /   SCHÖLLENEN     ·     ${out.split('/').at(-1).toUpperCase()}     /     X →     Z ↓</text>
<text x="42" y="70">Draufsicht    ·    schematisch in Spielmetern, Höhen am fertigen Modell</text>`
const line=(points,col,w=3,dash='')=>svg+='<polyline fill="none" stroke-linejoin="round" stroke="'+col+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'
const label=([x,y],s,dx=0,dy=0,cl='l')=>svg+=`<text x="${x+dx}" y="${y+dy}" class="${cl}">${s}</text>`
for(const [i,[c,s]] of [[a,'Galerie / Kanzel'],[b,'Stollen / Kehre'],[r,'Reserve R2'],[modern,'Entwurf / Kulisse'],[wasser,'Reuss ↓']].entries()){
 const x=565+i*174
 line([[x,64],[x+24,64]],c,5);label([x+31,69],s)
}
for(let j=0;j<=70;j+=10){const y=ys({x:0,y:j})[1];line([[66,y],[1379,y]],'#d6dde0',1);label([20,y+5],j+' m')}
label([42,435],'Längsschnitt   /   Höhen über X    ·    gleich hohe Abschnitte überlagern sich',0,0,'t')
for(const {x,z,w,d} of m.rooms){
 const [u,v]=xy({x:x-w/2,z:z-d/2})
 svg+=`<rect x="${u}" y="${v}" width="${w*1.81}" height="${d*1.24}" fill="#d3dad5" stroke="#96a2a2"/>`
}
const farbe=e=>{
 const key=e.a.name+'|'+e.b.name
 if(e.talpodest||e.kind==='stairs'&&e.a.x<0)return a
 if(e.kind==='water')return wasser
 if(/Parktasche|Talfahrt|Bremsstreifen/.test(key))return r
 if(/Stollen|Bauhof|Kehre|Kurvenauslauf|Materiallager|Felsgang|Obere Galerie\|Wendeplatz/.test(key))return b
 if(/Streckenposten|Bergung|Felsweg|Messkanzel|^\|/.test(key))return '#839595'
 return a
}
for(const f of [xy,ys]){
 for(const e of m.ways)line([f(e.a),f(e.b)],farbe(e),e.kind==='water'?13:farbe(e)==='#839595'?2:3)
 for(const spur of [[[-202,16,-44],[-202,16,29]],[[42,58,-28],[146,58,-50]]]){
  const pts=spur.map(([x,y,z])=>f({x,y,z}))
  line(pts,modern,5,'7 3')
  if(f===ys&&pts[0][0]===pts[1][0])line([[pts[0][0]-8,pts[0][1]],[pts[0][0]+8,pts[0][1]]],modern,5)
 }
 for(const p of [N['Unteres Portal'],N.Bauhof,N.Strassengalerie,N.Kanzel,N.Kehre,N['Obere Galerie'],N.Festungstor,N.Felsbank,N['Steinbrücke'],N.Treppenturm,N.Parktasche]){
  const [x,y]=f(p);svg+=`<circle cx="${x}" cy="${y}" r="4" fill="${ink}"/>`
 }
}
for(const [name,x,z] of [['Unteres Portal',-37,-25],['Bauhof',-22,32],['Strassengalerie',-64,-24],['Stollen',-36,29],['Gischt',-18,-14],['Uferpfad',-56,-17],['Treppenturm',-45,36],['Kanzel',-20,-14],['Kehre',-15,29],['Messkanzel',-87,-18],['Parktasche',-20,27],['Obere Galerie',6,-13],['Festungstor',-42,-28],['Wendeplatz',-42,-26],['Steig',-36,-24],['Grat',-18,-22],['Steinbrücke',-93,33]]){
 const p=N[name];label(xy(p),name+' · '+String(p.y).replace('.',','),x,z)
}
label(xy(N.Reuss),'↓ Reuss',-29,15)
label(xy({x:-202,z:5}),'R 17 ↑',-54,0)
label(xy({x:42,z:-28}),'Höhenstrasse',-17,-14)
label(ys(N.Felsbank),'Steinbogen · 36',-19,-15)
label(ys({x:42,y:58}),'Strassenbogen · 58',-16,-14)
label(ys({x:-202,y:16}),'Kolonne · 16',-38,-11)
label(ys(N.Parktasche),'R2 · 48 → 42',-20,25)
const [rx,ry]=ys(N.Reuss)
line([[rx-12,ry],[rx+12,ry]],wasser,5)
label([rx,ry],'Reuss · 0',-35,23)
label(ys(N.Treppenturm),'Turm · 27 / 28,45 / 29,90',-109,-22)
label([42,831],'Basis 7365f32   ·   Ocker gestrichelt zeigt die geplante Höhenstrasse und Kolonne. Keine begehbaren Wege. Grau zeigt Nebenwege.')
label([42,854],'X und Z sind verschieden skaliert. Der Fluss verläuft quer zum Längsschnitt. Höhe 0 bezeichnet die Wasserwegmarken.')
writeFileSync(out+'/plan.svg',svg+'</svg>\n')
