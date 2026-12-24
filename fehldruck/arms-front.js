// Nur die vordere Zone der vorhandenen Modellschale verändert ihre Länge.
// Ab Beginn wächst die Kontur, ab Ende wandert die Spitze formtreu mit.
// Der Griff, der Magazinsitz und die hintere Hälfte bleiben am selben Ort.
const vorderschaft={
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
  if(o.name==='Korn'){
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
  if(a.schlittenInnenlauf)kontur(a.schlittenInnenlauf,...schlitten,weg);
  if(id!=='eagle')visier(a.mechanik,d);
  return;
 }
 if(id==='double'){
  kontur(a.lauf.parent,83,243,d*.48);
  return;
 }
 const zone=vorderschaft[id];
 if(!zone)return;
 // Ein Rest des freien Rohrs bleibt wie am Serienmodell sichtbar.
 const weg=d*(d<0 ? .48 : .84);
 const schale=id==='spas'?a.lochmantel:id==='pump'?a.pump:a.body;
 kontur(schale,...zone,weg);
 if(id==='spas')kontur(a.pump,...zone,weg);
 if(id==='mp5')kontur(a.charger,...zone,weg);
 if(id==='famas'){
  for(const f of a.bipod)f.position.z=-236-weg;
  kontur(a.sights.carry.g,65,95,weg);
 }
 if(id!=='pump'&&id!=='lever'&&id!=='aug'&&id!=='spas')visier(a.mechanik,weg,zone);
}

// Die vorhandene Laufkontur mitsamt Mündungsring weiterführen.
export function langesRohr(a,teil,d){
 const serie=a.lauf?.userData.build,id=a.id;
 if(!serie||(!vorderschaft[id]&&!schieber[id]&&id!=='revolver'))return false;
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
