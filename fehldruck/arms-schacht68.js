// Die Lippe gehört zur festen Schale. Der Kasten hat auch ohne die
// oberste Patrone seitlich Kontakt und kann beim Laden nach unten ausfahren.
import {K,coal,iron,steel,nickel,box,bevel,group,rod} from './arms-mesh.js'

const aufnahmen={
 carbine:['ultrakurz'],
 g36c:['kurzrahmen','langrahmen','modern29b','frei29b','spant','kitmodern'],
 rotation:['ultrakurz','kitmodern','kittaktik']
}
export function schacht68(g,a,key){
 const {id}=a
 if(!aufnahmen[id]?.includes(key))return
 // Auch wenn die alte Waffe beim Umbau noch den Schacht im Heck hat,
 // gilt hier bereits die Aufnahme der neuen Schale vor dem Griff.
 const [,y,z]=a.magVorn
 const gross=id==='rotation',flach=id==='carbine'
 const w=gross?21:flach?18:17,d=gross?40:28
 const bund=gross?iron:flach?steel:coal
 for(const s of [-1,1]){
  // Flanken und Stirnstege lassen die Mitte des Schachts offen.
  bevel(g,bund,s*(w+3),y+3,z,8,17,2*d+12,2)
  bevel(g,coal,0,y+4,z+s*(d+3),2*w+4,15,7,2)
  box(g,iron,s*(w+5),y-4,z,7,4,2*d+9)
  // Die Rippen enden vor dem gekoppelten Reservekasten.
  if(flach)box(g,nickel,s*(w+7),y+1,z,2,3,33)
  else for(const k of [-1,1]){
   box(g,K,s*(w+7),y+1,z+k*(d-8),3,9,9)
   box(g,steel,s*(w+8),y+2,z+k*(d-8),2,7,4)
  }
 }
}

// Die Bolzen laufen zwischen zwei Führungen. Der Boden und die
// Feder fahren an der Kassette mit, auch wenn die Hand sie herauszieht.
export function bolzenheber68(kassette){
 for(const z of [-288,-491])for(const s of [-1,1]){
  bevel(kassette,iron,13*s,-82,z,18,45,11,3)
  box(kassette,steel,4.5*s,-82,z,1.5,39,9)
 }
 const teller=group(kassette,0,-100,-390)
 teller.name='Bolzenheber'
 bevel(teller,steel,0,-2,0,27,4,162,1.5)
 for(const s of [-1,1])box(teller,iron,12*s,-1,0,3,4,154)
 const feder=group(kassette,0,-107,-390)
 feder.name='Kassettenfeder'
 // Zwei Blattfedern stützen den Heber am vorderen und hinteren Ende.
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const punkt=j=>[0,12*j,s*(j%2?21:68)]
  rod(feder,nickel,punkt(i),punkt(i+1),1.8)
 }
 return (oben,anzahl)=>{
  // Nach dem Schuss ist der nächste Bolzen noch einen Platz tiefer.
  // Den Zwischenstand direkt aus der laufenden Vorschubposition lesen.
  teller.position.y=Math.max(-100,oben+11-15*anzahl)
  feder.scale.y=(teller.position.y-4-feder.position.y)/48
 }
}
