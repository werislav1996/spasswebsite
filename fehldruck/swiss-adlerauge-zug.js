// Die Spitze des ersten Wagens ist die einzige Streckenkoordinate.
// Über die hintere Kupplung des zweiten wird das Tunnelprofil freigemeldet.
export const signale=[
 {x:-35,y:8,z:-71,ort:'Abfahrtssignal'},
 {x:-17,y:8,z:-72,ort:'Brückensignal'},
 {x:48,y:8,z:-71,ort:'Torantrieb'}
]
export const laenge=10.6, abstand=11.4, gleis=-76, portal=59, ende=portal+abstand+laenge+.42
export const wagen=(zug,i)=>({x:zug.x-laenge/2-i*abstand,y:9.56,z:gleis,w:laenge,h:3.12,d:2.64,id:'wagen'+(i+1),yaw:0,aktiv:false})
export const uhr=s=>({easy:24,normal:18,hard:15})[s.difficulty]??18
export function ersteBahn(){
 return {x:-42,v:0,zeit:0,fahrt:0,tuer:1,tor:0,phase:0,gesichert:false,verloren:false,
  alarm:null,passagiere:Array.from({length:8},()=>0),galerie:0,pforte:0, pfiff:0}
}
// Der Aufenthaltsraum liegt am westlichen Ende des Perrons. In zwei
// Reihen zu den Wagen, dann durch die Schiebetür bis zu einem freien Sitz.
export function techniker(zug,i){
 const a=i%2,b=i>>1,ziel=wagen(zug,a).x,u=zug.passagiere[i],start=-77-b*.76
 const z=-73.42+a*.69
 if(u<.83)return {x:start+(ziel-start)*u/.83,y:8.43,z,winkel:Math.PI/2}
 if(u<.94)return {x:ziel,y:8.43+(u-.83)*2.3,z:z+(-76-z)*(u-.83)/.11,winkel:0}
 const f=(u-.94)/.06
 return {x:ziel+(b<2?-1:1)*(1.83+b%2*1.32)*f,y:8.68,z:-76+.38*f,winkel:Math.PI,sitz:f}
}
export function bahnSchritt(s,dt,quellen,emit){
 const {sw}=s,q=sw.adlerauge.zug
 if(sw.phase<3||q.gesichert||q.verloren)return
 const hinweis=text=>emit({type:'hint',text,duration:3})
 if(!q.zeit){hinweis('Abfahrt West · Schütze die Techniker');q.pfiff++}
 q.zeit+=dt
 q.galerie=Math.min(1,q.galerie+dt/1.12)
 if(q.x>4)q.pforte=Math.min(1,q.pforte+dt/1.05)
 for(let i=0;i<q.passagiere.length;i++){
  const u=q.passagiere[i]
  if(u===1||q.zeit<i*1.45)continue
  q.passagiere[i]=Math.min(1,u+dt/(u<.83?(i%2?19.3:29.1):u<.94?19:33))
 }
 if(q.passagiere.every(u=>u===1))q.tuer=Math.max(0,q.tuer-dt*.68)
 // Erst nach der im selben Schritt erfolgten Abwehr die Uhr prüfen.
 // Mehrere Bediener teilen eine Uhr. Ein echtes Freigabefenster setzt sie zurück.
 const abschnitt=signale[q.phase]
 if(!abschnitt||!quellen.length)q.alarm=null
 else{
  if(!q.alarm||q.alarm.ort!==abschnitt.ort){
   q.alarm={ort:abschnitt.ort,quellen,rest:uhr(s)}
   hinweis(abschnitt.ort+' gesperrt')
  }
  q.alarm.quellen=quellen
  q.alarm.rest=Math.max(0,q.alarm.rest-dt)
  if(q.alarm.rest<1e-8){
   q.alarm.rest=0;q.verloren=true;q.v=0
   s.mode='dead';s.died=s.t
   hinweis(abschnitt.ort+' übernommen · letzter sicherer Kontrollpunkt')
   emit({type:'dead'});return
  }
 }
 if(q.tuer)return
 if(q.x>25&&q.x<ende){
  // Ein geöffneter Schutzabschluss bleibt verriegelt, solange auch nur
  // ein Radsatz oder der Zwischenraum unter dem Tor ist.
  if(q.x>=portal||!q.alarm)q.tor=Math.min(1,q.tor+dt*.252)
 }
 // Die Zahnstange im Viadukt und der Einfahrbogen verlangen Rangiertempo.
 const halt=q.alarm?[q.x,-20,55][q.phase]:q.tor<1?55:ende
 const weg=Math.max(0,halt-q.x)
 // Die Zugspitze hat die verriegelte Brückenweiche bereits freigefahren.
 // Die Einfahrt erhält erst nach der Abwehr beider Fahrzeuge und der
 // Torbediener die höhere Fahrstufe. Solange der Antrieb gesperrt ist,
 // bleibt der Bremsweg bis zum dreieinhalb Meter vorgelagerten Halt frei.
 const ostFrei=q.tor===1&&!q.alarm&&[32,33].every(i=>{
  const e=s.enemies[i]
  return !e.hp||e.disarmed||e.impact?.posture==='down'
 })&&s.sw.konvoi.filter(v=>v.id==='swiss13/apcOst'||v.id==='swiss13/heliAngriff').every(v=>v.abbruch||v.escaped)
 const fahrstufe=q.x<-23?.68:q.phase<2?.46:q.x<4?.83:ostFrei||q.phase===3?1.84:.63
 const tempo=Math.min(fahrstufe,Math.sqrt(2*.42*weg))
 q.v=Math.min(q.v+.26*dt,Math.max(tempo,q.v-.42*dt))
 const schritt=Math.min(weg,q.v*dt)
 q.x+=schritt;q.fahrt+=schritt
 if(q.x>=-35&&q.phase===0){q.phase=1;q.alarm=null;sw.reached=4;hinweis('Viadukt · Brückensignal sichern')}
 if(q.x>=-17&&q.phase===1){q.phase=2;q.alarm=null}
 if(q.x>=4&&sw.phase===4){sw.reached=5;hinweis('Halte das Ostportal frei')}
 if(q.x>=portal&&q.phase===2){q.phase=3;q.alarm=null}
 if(q.x>=ende){
  q.x=ende;q.fahrt=ende+42;q.v=0;q.tor=Math.max(0,q.tor-dt*.34)
  if(!q.tor){
   q.gesichert=true;q.pfiff++;sw.reached=6
   hinweis('Zug in Sicherheit · zur Fahrzeughalle')
  }
 }
}
