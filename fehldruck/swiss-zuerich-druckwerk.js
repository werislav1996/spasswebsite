// Nach der regulären Möblierung auf dem bestehenden Hallendeck. Türen,
// Funde, Routen und die früheren Knoten behalten ihre Speicherindizes.
const halb=Math.PI/2
export function druckwerk(m,{P,W,solid}){
 const N=m.nodes,gang=N.Sanitätsraum
 const einbau=(name,x,z,w,d,h,boden=4,mat='metal')=>
  solid('sbau',x,boden+h/2,z,w,h,d,mat,{bau:true,modell:true,druckwerk:name})
 const wand=(x,z,w,d,unten=4,oben=8.2,glas=false)=>
  solid(glas?'sglass':'swall',x,(unten+oben)/2,z,w,oben-unten,d,glas?'glass':'concrete',{druckwerk:glas?'Innenfenster':'Trennwand'})
 const versetze=(p,x,z)=>{
  const auftrag=m.moebelbericht.find(a=>a.raum===p.room&&a.modell===p.type&&a.ort?.[0]===p.x&&a.ort[1]===p.z)
  auftrag.ort=[x,z]
  return Object.assign(p,{x,z,druckwerk:p.type})
 }
 const dach=(name,x,z,w,d,h)=>{
  einbau(name,x,z,w,d,.18,4+h)
  m.schutz.push({x,y:4+h/2,z,w,h,d,klang:'street'})
 }
 // Das vorhandene zentrale Deck wird nur logisch geteilt. Die vier Zimmer
 // erhalten keine überlappenden zweiten Boden- oder Deckenplatten.
 // 3,34 m im Lichten lassen die schräge Einfahrt von der alten
 // Versandschwelle auch mit Schulterbreite und Gegenverkehr frei.
 gang.w=3.5
 const abzweige=new Map()
 const raum=(name,ost,von,bis,z,f=[0,0])=>{
  const x=ost?185.75:182.25,l=z-.85,r=z+.85,seite=ost?'W':'E'
  const q=P(name,ost?188.875:179.125,(von+bis)/2,4,gang.phase)
  Object.assign(q,{w:6.25,d:bis-von,inside:true,h:gang.h,mat:'tile',
   sides:{N:[],E:[],S:[],W:[],[seite]:[[l,r]]},zugang:{x,z}})
  m.rooms.push(q)
  gang.sides[ost?'E':'W'].push([l,r])
  if(!abzweige.has(z)){
   const abzweig=P('Gang · '+name,184,z,4,gang.phase)
   abzweige.set(z,abzweig)
   W(gang,abzweig,2.84,'indoor')
  }
  W(abzweige.get(z),q,1.7,'indoor')
  const feld=(a,b,u=4,o=8.2,glas=false)=>wand(x,(a+b)/2,.16,b-a,u,o,glas)
  const a=von===214?von+.075:von+.08,b=bis===230?bis-.075:bis-.08
  if(f[1]){
   feld(a,f[0]);feld(f[0],f[1],4,5.13)
   feld(f[0],f[1],5.13,6.38,true);feld(f[0],f[1],6.38)
   feld(f[1],l)
  }else feld(a,l)
  feld(l,r,6.43);feld(r,b)
 }
 raum('Behandlung',false,214,222,219)
 raum('Schichtgarderobe',false,222,230,225.1)
 raum('Verbrauchsmaterial',true,214,223.35,219)
 raum('Schichtbüro',true,223.35,230,227.6,[223.86,226.23])
 for(const [x,z] of [[179.2025,222],[188.7975,223.35]])wand(x,z,6.255,.16)
 // Die Fensterbrüstung neben der Liege bekommt einen undurchsichtigen
 // Einsatz. Der obere Lichtstreifen bleibt als echter Durchblick bestehen.
 const fenster=m.solids.find(b=>b.kind==='sglass'&&b.z===214&&b.x<184&&b.x>176)
 const hoch=fenster.y+fenster.h/2
 Object.assign(fenster,{y:(hoch+5.93)/2,h:hoch-5.93})
 wand(fenster.x,214,fenster.w,fenster.d,4.9,5.93)
 versetze(m.props.find(p=>p.room===gang.name&&p.type==='liege'),177.42,216.59)
 versetze(m.props.find(p=>p.room===gang.name&&p.type==='bad'),179.47,221.59)
 einbau('Sichtschutz',178.615,216.41,.095,4.62,2.13,4,'wood')
 einbau('Medizinschrank',181.77,215.56,.65,2.31,2.16)
 einbau('Umkleide',179.12,229.49,5.16,.72,2.16)
 einbau('Materialregal',191.39,217.35,.84,4.91,2.32)
 einbau('Schichtpult',190.92,226.17,1.08,2.81,.83,4,'wood')
 einbau('Drehstuhl',189.79,226.18,.62,.65,1.13)
 const tafel=(raum,x,z,y,w,h,a,seite)=>{
  const b=N[raum].ausbau
  b.seite=seite;b.wandfeld=[(a===halb?z:x)-w/2,(a===halb?z:x)+w/2]
  b.anker={x,z,y,w,h,a,seite}
 }
 tafel('Sanitätsraum',182.33,216.76,5.71,2.26,1.19,halb,'W')
 tafel('Drucksaal',210.75,263.925,5.94,3.2852,1.72,-Math.PI,'S')
 // Zwei Pfosten standen in der Toröffnung. Die neue Reihe fasst den
 // lichten Durchlass ein und hält auch den Materialschrank rechts frei.
 for(const x of [172.32,175.64,178.96,181.2,186.8,189.4,192.2,195.55])
  einbau('Versandpfosten',x,188.178,.313,.192,2.228)
 versetze(m.props.find(p=>p.room==='Versand'&&p.type==='band'&&p.z<189),178.49,188.91)
 for(const z of [159.01,164.43])einbau('Ladepuffer',196.81,z,.38,.49,1.48)
 einbau('Lieferwagenkorb',195.79,166.13,1.12,1.3,1.87)
 dach('Buchtdach',196.82,162.36,2.62,9.7,4.04)
 // Die Scheiben ersetzen echte Wandstücke. Hinter dem Verkaufstresen
 // bleibt zwischen Ablage und Schiebefenster eine flache Durchreiche.
 function verglasen(x,z,quer,links,rechts,unten,oben,durchreiche=false){
  const [t,n,L]=quer?['x','z','w']:['z','x','d']
  const b=m.solids.find(b=>b.kind==='swall'&&b[n]===(quer?z:x)&&b[t]-b[L]/2<=links&&b[t]+b[L]/2>=rechts)
  const a=b[t]-b[L]/2,e=b[t]+b[L]/2
  const feld=(l,r,u=4,v=7.9,glas=false)=>quer?
   wand((l+r)/2,z,r-l,.15,u,v,glas):wand(x,(l+r)/2,.15,r-l,u,v,glas)
  b[t]=(a+links)/2;b[L]=links-a
  feld(rechts,e);feld(links,rechts,4,unten)
  feld(links,rechts,unten+(durchreiche?.29:0),oben,true)
  feld(links,rechts,oben)
 }
 verglasen(182.6,273.5,true,181.05,184.15,5.055,6.41,true)
 verglasen(197,275.35,false,274,276.86,5,6.48)
 verglasen(204,275.6,false,274.43,276.91,5.02,6.48)
 verglasen(204,282.4,false,281.1,283.55,5.02,6.48)
 verglasen(209,274,true,207.46,211.04,5.15,6.5)
 const rahmen=(r,seite)=>{
  const [l,u]=r.sides[seite][0],quer=seite==='N',h=quer?r.z-r.d/2:r.x+(seite==='W'?-1:1)*r.w/2
  const glas=(a,b,licht)=>quer?wand((l+u)/2,h,u-l,.15,a,b,licht):wand(h,(l+u)/2,.15,u-l,a,b,licht)
  glas(6.52,6.66);glas(6.66,7.42,true);glas(7.42,7.9)
 }
 for(const [r,seite] of [[N.Zeitungsverkauf,'E'],[N.Abonnementsbüro,'W']]){
  rahmen(r,seite);rahmen(r,'N')
 }
 for(const p of m.props){
  if(p.room==='Abonnementsbüro'){
   if(p.type==='akten')versetze(p,217.31,p.z<279?275.23:282.72).angle=-halb
   if(p.type==='kopie')versetze(p,217.27,280.37)
   if(p.type==='archiv')versetze(p,207.36,283.45)
  }
  if(p.room==='Zeitungsverkauf'&&p.type==='kiste')versetze(p,196.32,282.96)
 }
 einbau('Aboschalter',204.62,275.68,.94,2.36,1,4,'wood')
 dach('Kundendach',200.5,278.99,7,7.12,3.61)
 dach('Werkdach',213.28,272.36,6.23,3.28,3.56)
 dach('Ausgabedach',185.12,272.38,9.24,2.24,3.56)
 // Die engste Umgehung der Druckmaschine und der Abzweig zur
 // Rollenbahn behalten ihre Breite. Der Wagen steht am Bandkopf.
 einbau('Falzwagen',229.13,233.34,1.12,1.38,1.33)
}
