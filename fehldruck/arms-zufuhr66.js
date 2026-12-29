// Alle Wege leiten sich vom Inhalt des jeweiligen Magazins ab. So können
// eingesetzte, eingewechselte und bereits abgeworfene Teile denselben
// Bauplan benutzen, ohne sich eine veränderliche Pose zu teilen.
import {PI,K,iron,coal,nickel,steel,brass,barrel,box,bevel,rod,facette} from './arms-mesh.js'
import {teil} from './arms-serie.js'

// Der Vorschub läuft unter dem letzten sichtbaren Stift. Die Feder bleibt
// auch beim vollständig leeren Magazin am unteren Querträger verankert.
export function stiftschiene(p,oben,h,n,niet){
 const antrieb=teil(p,'Vorschubantrieb',0,oben,0)
 antrieb.userData={art:'stifte',h,n}
 const schuh=teil(antrieb,'Vorschubschuh')
 bevel(schuh,iron,0,-2,0,31,4,72,1.6)
 for(const s of [-1,1]){
  box(schuh,nickel,15*s,-2,0,4,4,63)
  box(schuh,niet?0xde792a:0xefbc47,18*s,-2,-8,4,5,19)
  box(p,steel,14*s,oben-h/2,35,3,h+1,3)
 }
 const band=teil(antrieb,'Vorschubfeder',0,-h-3,0)
 for(const s of [-1,1])for(let i=0;i<7;i++)
  rod(band,steel,[10*s,i*h/7,i%2?23:-23],[10*s,(i+1)*h/7,i%2?-23:23],1.4)
 return antrieb
}

// Beim geschlossenen Blechkasten ist die Klaue durch den Längsschlitz
// sichtbar. Ihre Lage folgt den Stiftreihen im Kontrollfenster.
export function nietklaue(p,n){
 const fenster=p.getObjectByName('Sichtpatronen').parent
 const h=fenster.userData.span
 const antrieb=teil(fenster,'Vorschubantrieb')
 antrieb.userData={art:'schlitz',h,n}
 box(fenster,coal,-1,-h/2,-10,5,h+7,6)
 const lasche=teil(antrieb,'Zugklaue')
 bevel(lasche,steel,-4,0,-10,7,8,13,2)
 box(lasche,0xe27624,-8,0,-10,3,6,11)
}

// Die Nase auf dem Wickelrad wandert mit der äusseren Stiftreihe.
// Die Führung selbst verbleibt auf dem stationären Rollendeckel.
export function wickelrad(p,r,b,n){
 const rad=teil(p,'Vorschubantrieb')
 rad.userData={art:'rolle',n}
 for(const s of [-1,1]){
  const z=s*(b+8)
  barrel(rad,iron,r*.47,z,6,5)
  rod(rad,steel,[0,r*.34,z],[0,r*.63,z],2.5)
  box(rad,brass,0,r*.59,z,7,6,4)
 }
 return rad
}

// Die Calico zeigt bei der Klarsichtschnecke dieselbe Sechserteilung wie
// die Patronen. Das Leitband besteht aus einem einzigen facettierten Zug.
export function schneckentrieb(f,n,l,klar){
 const rad=teil(f,'Vorschubantrieb',0,0,l/2+13)
 rad.userData={art:'schnecke',n,l,klar}
 barrel(rad,iron,0,0,13,5)
 barrel(rad,steel,0,3,6,3)
 for(let j=0;j<3;j++){
  const t=j*2*PI/3
  box(rad,j?steel:brass,11*Math.sin(t),11*Math.cos(t),3,6,13,4,0,0,-t)
 }
 if(!klar)return
 // Versetzt zu den Patronen im Inneren. Das Leitelement durchdringt
 // weder die Wand noch die Patronen. Die Steigung bleibt konstant.
 const punkt=(u,r)=>{
  const t=(u+.5)*PI/3
  return [r*Math.sin(t),r*Math.cos(t),(l-42)*(.5-u/(n-1))]
 }
 for(let j=0;j<3*(n-1);j++){
  const a=j/3,b=(j+1)/3
  facette(f,steel,punkt(a,12),punkt(b,12),punkt(b,14.5),punkt(a,14.5))
  facette(f,nickel,punkt(a,14.5),punkt(b,14.5),punkt(b,12),punkt(a,12))
 }
 const schieber=teil(rad,'Schneckenläufer')
 barrel(schieber,coal,19,0,6,15)
 barrel(schieber,brass,20,7,6,3)
 box(schieber,steel,0,13,0,7,9,17)
 box(schieber,nickel,0,25,0,7,4,18)
}

// Sobald die oberste Ladung weg ist, steht die verbleibende Reihe noch
// einen Platz tiefer. Sie gleitet mit dem Schuh an den Auslass. Die
// radiale Trommel hat feste Sichtlöcher, hier bewegt sich nur das Rad.
export function nachsetzen66(antrieb,reihe,rest,versatz=0){
 const {art,h,n,l,klar}=antrieb.userData
 if(art==='schnecke'&&klar){
  reihe.position.z=-versatz*(l-42)/(n-1)
  reihe.rotation.z=-versatz*PI/3
 }else if(art==='stifte'||art==='schlitz')reihe.position.y=-versatz*h/n
 const stand=Math.max(0,Math.min(rest+versatz,n))
 if(art==='rolle'){
  antrieb.rotation.z=-stand*2*PI/n
 }else if(art==='paar'){
  antrieb.children[0].rotation.z=-stand*2*PI/n
  antrieb.children[1].rotation.z= stand*2*PI/n
 }else if(art==='schnecke'){
  antrieb.rotation.z=-stand*PI/3
  if(klar)antrieb.children[0].position.z=(l-42)*(.5-stand/(n-1))-l/2-13
 }else{
  const [schuh,feder]=antrieb.children
  const y=schuh.position.y=-h*stand/n
  if(art==='stifte'){
   feder.scale.y=Math.max(.001,(y+h-1)/h)
   feder.visible=feder.scale.y>.02
  }
 }
}

// Die Sperrklinke läuft am hinteren Kranz ab. Sie folgt dem realen Winkel
// der Walze beim Schuss, beim Prüfen und beim einzelnen Nachladen.
export function rastkranz(f,b){
 const ring=teil(f.walze,'Striker · Rastkranz')
 for(let j=0;j<12;j++){
  const t=(j+.5)*PI/6
  box(ring,iron,60*Math.cos(t),60*Math.sin(t),50,11,13,6,0,0,t+.18)
  box(ring,nickel,64*Math.cos(t),64*Math.sin(t),52,4,11,4,0,0,t+.18)
 }
 const lager=teil(b,'Striker · Klinkenlager',66,-21,-65)
 rod(lager,iron,[-42,2,4],[0,0,0],5)
 rod(lager,iron,[-42,22,4],[0,0,0],4)
 barrel(lager,coal,0,0,10,17)
 barrel(lager,nickel,0,9,6,4)
 const finger=f.klinke66=teil(lager,'Striker · Sperrklinke')
 rod(finger,steel,[0,0,0],[1,21,0],5)
 bevel(finger,iron,0,21,-5,10,10,19,3)
 barrel(finger,brass,21,-11,4,6,-2)
 for(const s of [-1,1])rod(finger,K,[s*2,5,4],[s*2,16,4],1)
}

// Der breite Heckschacht verlangt zuerst einen geraden Auszug. Erst
// danach schwenkt die Hand den Boden seitlich an der Schulter vorbei.
const weg66={
 standard:[18,12,.09,.06],long:[32,24,.18,.12],clear:[27,15,.12,.37],
 curve:[45,23,-.28,.19],drum:[63,34,.13,.3],twin:[93,44,.16,.43]
}
export function xmBogen(a,g,teil,weg,ab){
 const [breite,tiefe,kippen,drehen]=weg66[g.magazine]??weg66.standard
 const aus=Math.max(0,(weg-.31)/.69)
 const hub=aus*aus*(3-2*aus)
 const bogen=Math.sin(PI*ab)
 const seite=a.side*(teil===a.mag?1:-1)
 teil.position.x-=a.side*breite*bogen*hub
 teil.position.y-=tiefe*hub
 teil.position.z+=breite*.32*hub
 teil.rotation.x+=kippen*hub
 teil.rotation.y+=seite*drehen*hub
 teil.rotation.z-=seite*.18*bogen*hub
}
