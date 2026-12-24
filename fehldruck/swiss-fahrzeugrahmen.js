// Lokale Fahrzeugkoordinaten für Modelle, Bewegung, Besatzung und Deckung.
// +x zur Beifahrerseite, -z nach vorn. Keine Abhängigkeit von Renderer oder Mission.
const modelle={
 van:[2.18,2.55,5.7],bus:[2.55,3.24,8.8],car:[2.02,2.05,4.7],heli:[2.65,3.4,6.2],
 boat:[2.8,2.7,7],ferry:[5.8,3.65,12],tank:[3.55,2.95,7.4],apc:[3.1,2.85,6.4],
 lift:[4.6,3,7.4],tow:[2.45,2.75,7.4],tractor:[2.15,2.45,4.8],snow:[3.45,3.1,6.2],
 truck:[2.5,3.22,7.8],tram:[2.6,3.3,12],gondel:[3.4,2.75,3.6],kabine:[3.4,2.75,3.6],
 ac:[1.45,1.35,.9]
}
modelle.pave=[3.20,3.75,7.20]
const masse=Object.fromEntries(Object.entries(modelle).map(([key,[w,h,d]])=>[key,Object.freeze({w,h,d})]))
export function fahrzeugMasse(kind){return masse[kind]??masse.van}
export function achse(v,x,z,y=0){
 const c=Math.cos(v.yaw||0),d=Math.sin(v.yaw||0)
 return {x:v.x+c*x-d*z,y:v.y+y,z:v.z+d*x+c*z,yaw:v.yaw||0}
}
export function lokal(v,p){
 const c=Math.cos(v.yaw||0),d=Math.sin(v.yaw||0),x=p.x-v.x,z=p.z-v.z
 return {x:c*x+d*z,y:p.y-v.y,z:c*z-d*x}
}
export function platz(kind,index){
 const {w,h,d}=fahrzeugMasse(kind),gross=['bus','tram','truck','tow','ferry'].includes(kind)
 const x=Math.min(.78,w*.228)*(index%2?1:-1)
 const z=-d*(kind==='car'?.161:gross?.345:.255)+Math.floor(index/2)*(gross?1.54:1.15)
 const y=kind==='heli'?.63:kind==='ferry'?.53:kind==='boat'?.24:Math.min(.87,h-1.88)
 return {x,y,z}
}
export function sitz(v,index){
 const {x,y,z}=platz(v.kind,index)
 return achse(v,x,z,y)
}

// Bildwagen, Reisebus und Fernsehdienst stehen am Arbeitsort. Die vier
// Mittelland-Wagen warten auf ihren Spuren, der Gegenpanzer hält Sichtwache.
// Die erste Wanne bewacht den Rollweg. Das Helideck wird während der Bergfahrt besetzt.
// Alle übrigen Verstärkungen existieren bis zum Fahrbefehl nur im Dienstplan.
const vorab=new Set([
 'swiss03/verfolger','swiss03/kolonne','swiss03/vorhut','swiss03/R1','swiss03/R2',
 'swiss05/bildwagen','swiss10/panzer1','swiss11/gegenpanzer','swiss12/R3'
])
export function vorOrt(v){
 if(!v||v.wartetAufEinsatz||v.escaped||v.gone||v.departed||v.weg||v.offmap||v.gesunken!=null)return false
 if(v.id==='heli'&&v.state==='bereit'&&v.amDeck===false)return false
 return v.zustand!=='bereit'||vorab.has(v.id)||v.id==='swiss09/leitung'&&v.amDeck===true
}

// Die Zuordnung bleibt beim Aussteigen bis zum letzten Schritt bestehen.
// Erst wenn der ganze Körper die Seite der Wanne passiert hat, sind Rig,
// Visiermarkierung und direkter Personentreffer gemeinsam freigegeben.
export function inDeckung(s,e){
 if(!e.board)return false
 const v=s.sw?.konvoi?.find(q=>q.id===e.board)
 if(!vorOrt(v))return true
 if(v.kind!=='tank'&&v.kind!=='apc'||!v.sitze.includes(e.id))return false
 if(v.door!==1||v.ausstieg?.figur!==e.id)return true
 return Math.abs(lokal(v,e).x)<fahrzeugMasse(v.kind).w*.5+.36
}
