// Freie Schalen. Griff, Magazin, Lauf, Auswurf und Verschluss bleiben
// an den beweglichen Ankern der jeweiligen Serienwaffe.
import {K,coal,iron,steel,wood,group,box,bevel,barrel,rod,screw} from './arms-mesh.js'
import {dritterBau,heckschacht,bullpupEnde,huelse,rippen,bruecke,schiene,rumpf,keil} from './arms-rahmen.js'
const seiten=[-1,1]
function kompakt(p,a){
 const {id,height:y}=a
 dritterBau(p,a,'ultrakurz')
 // Die Unterkante schliesst am jeweiligen Magazinhals und an der
 // verkürzten Griffaufnahme. Der Leerraum davor bleibt offen.
 const [,,z]=a.magVorn??a.magHome
 const mp=id==='mp'||id==='mp5'
 huelse(p,iron,z-(mp?31:42),z+(mp?31:42),-31,mp?41:52,26)
 if(id==='mp'){
  bevel(p,coal,0,-30,-222,41,29,18,4)
  for(const i of seiten)box(p,iron,i*25,11,-72,7,12,117)
 }else if(id==='mp5'){
  barrel(p,iron,y+17,-182,10,144)
  barrel(p,coal,y+17,-248,13,14)
  // Der Spannhebel läuft links in einer eigenen Führung am Spannrohr.
  bevel(p,iron,-13,25,-211,17,13,83,4)
  box(p,K,-21,26,-211,3,7,75)
  for(const i of seiten)rod(p,iron,[i*13,-21,-188],[i*13,-33,-233],6)
 }else if(id==='scar'){
  huelse(p,iron,-294,-134,18,45,19)
  schiene(p,-284,-164,31,31)
  for(const i of seiten)rod(p,0xb49b71,[i*23,16,-182],[i*23,-18,-289],6)
 }else if(id==='g36c'){
  bruecke(p,iron,-189,23,24,54,46,2)
  schiene(p,-191,25,62,33)
 }else if(id==='aa12'){
  barrel(p,iron,y,-239,27,57)
  for(const z of [-265,-251,-237])barrel(p,coal,y,z,30,6)
 }else{
  huelse(p,iron,-133,16,41,42,23)
  // Der kurze EBR-Vorderschaft endet vor der Aufnahme des Zweibeins.
  // Die geteilte Schelle trägt die Schiene auf dem freiliegenden Rohr.
  barrel(p,iron,y,-416,23,38)
  for(const z of [-433,-399])barrel(p,coal,y,z,25,6)
  for(const i of seiten){
   bevel(p,iron,i*21,y-7,-416,13,23,35,4)
   screw(p,i*27,y-7,-416,3)
   rod(p,steel,[i*27,-11,-111],[i*24,-12,-258],6)
   rod(p,iron,[i*24,-12,-258],[i*14,12,-232],7)
  }
 }
}
function hinten(p,a){
 const {id,height:y}=a,vss=id==='vss'
 const z=heckschacht[id],ende=bullpupEnde(id),w=vss?58:68,c=vss?wood:iron
 // Alte Zuführung entfällt. Eine gemeinsame Schiene verbindet Vorderteil
 // und Rumpf bis an die neue Verriegelung hinter dem Griff.
 rumpf(p,coal,-129,ende,w,32,-21,false)
 huelse(p,iron,z-(vss?33:45),z+(vss?33:45),-30,w+2,35)
 huelse(p,c,z-56,ende,30,w+1,14)
 for(const i of seiten){
  screw(p,i*(w/2+1),-30,z-17,4)
  rod(p,c,[i*21,-11,-28],[i*21,-54,-70],8)
  rod(p,c,[i*21,-54,-70],[i*21,-18,-157],8)
 }
 if(vss){
  huelse(p,iron,-126,35,39,40,23)
  keil(p,wood,-264,-109,53,1,-5,53,48)
  for(const i of seiten){
   rod(p,wood,[i*19,-18,16],[i*19,-60,41],9)
   rod(p,wood,[i*19,-60,41],[i*19,-15,113],9)
   for(let j=0;j<4;j++)box(p,0x613621,i*27,4-j*6,-198,2,2,80,.12)
  }
 }else{
  barrel(p,iron,y,-315,23,397)
  for(let j=0;j<14;j++)barrel(p,coal,y,-490+j*24,28,9)
  huelse(p,coal,-401,-137,-18,47,28)
  schiene(p,-168,51,36,36)
  bruecke(p,steel,49,199,-14,31,66,3)
  rippen(p,-338,-155,47,-18,17,8,steel,-.31)
 }
}
function karabiner(p,a){
 const {id}=a,kasten=id==='c96',gross=id==='sw500'
 const w=gross?58:kasten?41:49,c=kasten?wood:gross?iron:steel
 const v=gross?-232:kasten?-213:-191
 if(kasten){
  rumpf(p,iron,-145,29,w,12,-34,false)
  huelse(p,coal,-128,-68,-48,43,42)
  rippen(p,-127,-71,43,-48,25,4,steel,0)
 }else{
  // Freier Raum für den ausschwenkenden Kran und den Hülsenstern.
  rumpf(p,c,-49,35,w,28,-30,true)
  huelse(p,iron,-145,-32,32,w-15,12)
  huelse(p,iron,-144,-30,-34,w-17,12)
 }
 huelse(p,coal,v,-125,-12,w,23)
 huelse(p,c,v,v+20,2,w+7,gross?61:48)
 for(const i of seiten){
  rod(p,c,[i*(w/2-5),-15,-134],[i*(w/2-5),17,v+11],6)
  screw(p,i*(w/2+3),-9,v+12,4)
 }
 const griff=a.karabinergriff=group(p,0,-26,v+21)
 griff.name='Rahmengriff'
 bevel(griff,iron,0,0,0,w,17,48,5)
 bevel(griff,kasten?wood:coal,0,-29,0,33,gross?71:56,31,6)
 for(let j=0;j<(gross?6:4);j++)box(griff,j?iron:K,0,-14-j*9,0,36,4,33)
}
export function bau56(p,a,key){
 if(key==='ultrakurz')kompakt(p,a)
 else if(key==='heck56')hinten(p,a)
 else karabiner(p,a)
}
