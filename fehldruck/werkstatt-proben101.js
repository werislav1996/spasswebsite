import {lauf101,schaefte101,vorne101,magazine101} from './werkstatt-101.js'

// Relativ zur eingebauten Baugruppe. So bleibt z.B. die Schulterkappe
// beim Falten und beim Wechsel auf einen Heckschacht im Bild.
const namen={striker:'Striker',fern:'AWM',xm25:'XM25',sg550:'SG 550',g28:'G28',m14ebr:'M14 EBR',svd:'SVD',akm:'AKM',carbine:'M4'}
const filme={}
function add(id,key,teil101,name,art,ort,ziel,hoehe,yaw,pitch,schwenk){
 const liste=filme[id]??=[]
 liste.push({name:namen[id]+' · '+name,key101:key,teil101,art,ort,hoehe,yaw,pitch,kamera:'detail',
  fahrt86:{ziel,schwenk,anker:key==='magazine'?'schacht':key},
  wechsel:art==='shot'?'zeitlupe':art==='reload'?'taktisch':art==='schaft'?'schaft':undefined,
  tempo:art==='shot'?.25:.7})
}
for(const [id,profil] of Object.entries(lauf101)){
 const [k,[d,b]]=Object.entries(profil)[0]
 const steg=k==='steg101'
 add(id,'barrel',k,steg?'Blick durch den Stegmantel':'Stufenringe im Rücklauf',steg?'inspect':'shot',
  [0,0,b*.64],[0,0,-d*.74],Math.max(117,(b+d)*.64),steg?1.93:-1.83,.35,steg?.59:-.54)
}
for(const [k,ids] of Object.entries(schaefte101))for(const id of ids){
 const draht=k==='draht101',kurz=k==='stummel101'
 add(id,'schaft',k,draht?'Drahtbügel um das Lager schwenken':kurz?'Kurze Keilkappe im Anschlag':'Von der Gabel zur Wangenauflage',
  draht?'schaft':kurz?'shot':'inspect',[0,-6,9],[0,-18,kurz?76:138],draht?236:169,draht?-1.22:1.32,draht?.79:.32,draht?-.63:.48)
}
for(const [id,teile] of Object.entries(vorne101))for(const k of teile){
 const bogen=k==='bruecke101'
 add(id,'vorderschaft',k,bogen?'Unter der Bogenwiege entlang':'Lamellen unter der Stützhand','inspect',
  [0,-11,37],[0,-14,-38],144,bogen?-1.91:1.86,-.49,bogen?.69:-.68)
}
for(const [id,[k]] of Object.entries(magazine101)){
 const rad=k==='rad101'
 add(id,'magazine',k,rad?'Offene Nabe im Magazinwechsel':'Vorschub hinter den Sichtwangen',rad?'reload':'shot',
  [0,-51,0],[0,rad?-117:-79,0],rad?203:164,rad?-.57:1.36,-.29,rad?-.82:.59)
}
export const titel101=id=>(filme[id]??[]).map(o=>o.name)
export const proben101=g=>g.akimbo?[]:(filme[g.id]??[]).filter(o=>g[o.key101]===o.teil101)
