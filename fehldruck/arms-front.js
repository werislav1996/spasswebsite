// Nur die vordere Zone der vorhandenen Modellschale verändert ihre Länge.
// Ab Beginn wächst die Kontur, ab Ende wandert die Spitze formtreu mit.
// Der Griff, der Magazinsitz und die hintere Hälfte bleiben am selben Ort.
const vorderschaft={
 s18:[315,559],svd:[267,497],m14ebr:[242,461],g28:[213,473],sg550sn:[244,515],
 sks:[260,466],k31:[261,511],stgw57:[270,513],mp9:[123,201],pkm:[273,473],c96:[138,194],
 mp:[181,234],mp5:[172,280],uzi:[102,154],vector:[168,232],mp7:[138,211],
 p90:[216,245],bizon:[262,377],
 carbine:[195,382],sg550:[222,412],akm:[223,335],lever:[183,351],
 rifle:[211,370],fern:[266,465],scar:[205,395],aug:[152,243],
 famas:[116,218],g36c:[207,361],lmg:[255,439],m82:[328,509],
 pump:[233,389],rotation:[242,388],spas:[255,435],aa12:[235,420]
};
const schieber={pistol:[80,121],compact:[54,103],g18:[77,112],
 b93:[85,156],shield:[65,109],eagle:[42,91]};

// Einmal pro Modell und Länge. Tusche und Farbpass teilen dieselbe Geometrie.
// Bereits abgelegte Waffen behalten ihre vorherige Geometrie beim Wechsel.
const formen=new WeakMap();
function verschiebe(z,von,bis,d){
 return -z<=von?z:z-d*Math.min(1,(-z-von)/(bis-von));
}
// Gleiche Abbildung für die Schale und alle auf ihr montierten Beschläge.
// Ein immer vom Serienmass abgeleiteter Sitz vermeidet kumulierte Zuschläge.
export function kontakt(a,z){
 const zone=vorderschaft[a.id];
 if(!zone)return z;
 const d=a.frontDelta;
 return verschiebe(z,...zone,d*(d<0?.48:.84));
}
function kontur(teil,von,bis,d){
 if(!teil)return;
 let eintrag=formen.get(teil);
 if(!eintrag){
  if(!d)return;
  const paar=teil.children.filter(m=>m.isMesh&&m.geometry.attributes.paint);
  if(!paar.length)return;
  const original=paar[0].geometry;
  eintrag={paar,original,varianten:new Map([[0,original]])};
  formen.set(teil,eintrag);
 }
 const {paar,original,varianten}=eintrag;
 if(!varianten.has(d)){
  const geo=new globalThis.THREE.BufferGeometry();
  for(const [key,attr] of Object.entries(original.attributes))
   geo.setAttribute(key,key==='position'?attr.clone():attr);
  geo.setIndex(original.index);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
   const z=pos.getZ(i);
   pos.setZ(i,verschiebe(z,von,bis,d));
  }
  varianten.set(d,geo);
 }
 for(const mesh of paar)mesh.geometry=varianten.get(d);
}
function visier(teil,d,zone=[65,95]){
 if(!teil)return;
 teil.traverse(o=>{
  if(o.name==='Korn'||o.name==='Visiersockel · Korn'){
   o.userData.serienZ??=o.position.z;
   o.position.z=verschiebe(o.userData.serienZ,...zone,d);
  }else if(o.isGroup)kontur(o,...zone,d);
 });
}
export function frontBild(a,d){
 if(a.frontDelta===d)return;
 a.frontDelta=d;
 const id=a.id==='dual'?'pistol':a.id;
 const schlitten=schieber[id];
 if(schlitten){
  // Bei der Eagle teilen sich Verschluss und festes Oberteil die Mehrlänge.
  const weg=id==='eagle'?d*.5:d;
  kontur(a.schlittenSerie,...schlitten,weg);
  for(const [art,p] of Object.entries(a.schlittenTeile))
   if(art!=='extended')kontur(p,...schlitten,weg);
  kontur(a.matchSight,...schlitten,weg);
  // Die vordere Rahmenkante darf beim Kürzen nicht über den Schlitten stehen.
  kontur(a.body,Math.max(81,schlitten[0]),Math.max(119,schlitten[1]),weg*.78);
  kontur(a.rahmenAktiv,Math.max(81,schlitten[0]),Math.max(119,schlitten[1]),weg*.78);
  if(a.schlittenInnenlauf)kontur(a.schlittenInnenlauf,...schlitten,weg);
  if(id!=='eagle')visier(a.mechanik,d);
  return;
 }
 if(id==='double'){
  kontur(a.lauf.parent,83,243,d*.48);
  return;
 }
 if(id==='nail'){
  // Die feste Druckhülse endet auch unter der eingedrückten Nase.
  kontur(a.rahmenAktiv,214,284,Math.min(0,d+46)*.84);
  return;
 }
 if(id==='striker'||id==='xm25'){
  const weg=Math.min(0,d)*.86;
  kontur(a.rahmenAktiv,240,id==='striker'?408:383,weg);
  if(id==='xm25')kontur(a.body,267,390,weg);
  return;
 }
 if(id==='billard'){
  // Alle Varianten des Laufbetts enden vor der Mündung. Die hintere
  // Anschlussebene und die Kippachse bleiben beim Kürzen unverändert.
  const faktor=1+Math.min(0,d+41)/125;
  a.neu.wanne.scale.z=faktor;
  a.neu.wanne.position.z=169*(faktor-1);
  return;
 }
 const zone=vorderschaft[id];
 if(!zone)return;
 // Ein Rest des freien Rohrs bleibt wie am Serienmodell sichtbar.
 const weg=d*(d<0 ? .48 : .84);
 a.offSerie??=a.off[2];
 // Bei der Bizon liegt die Hand auf der festen Schnecke.
 if(id!=='bizon')a.off[2]=kontakt(a,a.offSerie);
 if(id==='mp5')a.hebelZ=kontakt(a,-218);
 if(id==='p90')a.schieneZ=kontakt(a,-230)+230;
 for(const k in a.supports){
  const p=a.supports[k];
  if(!p.userData.vordergriff)continue;
  const sitz=p.userData.sitz;
  p.userData.serieZ??=sitz[2];
  p.position.z=sitz[2]=kontakt(a,p.userData.serieZ);
 }
 if(a.bipod)for(const f of a.bipod){
  f.userData.serieZ??=f.position.z;
  f.position.z=kontakt(a,f.userData.serieZ);
 }
 const schale=id==='spas'?a.lochmantel:id==='pump'?a.pump:a.body;
 kontur(schale,...zone,weg);
 kontur(a.rahmenAktiv,...zone,weg);
 if(id==='spas')kontur(a.pump,...zone,weg);
 if(a.gummipumpe)kontur(a.gummipumpe,...zone,weg);
 if(id==='mp5')kontur(a.charger,...zone,weg);
 if(id==='famas'){
  kontur(a.sights.carry.g,65,95,weg);
 }
 if(id!=='pump'&&id!=='lever'&&id!=='aug'&&id!=='spas')visier(a.mechanik,weg,zone);
}

// Die vorhandene Laufkontur mitsamt Mündungsring weiterführen.
export function langesRohr(a,teil,d){
 const serie=a.lauf?.userData.build,id=a.id;
 if(a.neu||!serie||(!vorderschaft[id]&&!schieber[id]&&id!=='revolver'))return false;
 const [von,bis]=id==='eagle'?[70,190]:id==='revolver'?[142,248]:
  schieber[id]?[a.front-47,a.front-31]:
  id==='fern'?[555,685]:id==='mp5'?[293,318]:id==='uzi'?[178,202]:
  [a.front-115,a.front-57];
 const p=serie.p.slice();
 for(let i=2;i<p.length;i+=3)
  p[i]=verschiebe(p[i],von,bis,d);
 teil.userData.build={...serie,p};
 return true;
}
