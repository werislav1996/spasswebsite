import {point,clear,dist,eyes,sound,smokeFree} from './space.js'
export const cuttings={
 lehre:['Werkstatt','18. MAI 1974','Eine halbe Stunde für den Lehrling','Sieben Setzer stempeln um vier aus und arbeiten bis halb fünf weiter. Mit der gesparten Zeit finanzieren sie Elifs Lehrstelle. Auf dem Rand steht in blauer Tinte «Heute habe ich die letzte Rate für die Maschine bezahlt. E.»',[107.25,1.02,47.31]],
 farbe:['Waschraum','9. MÄRZ 1989','Blaues Wasser an der Sihl','Am Morgen nach der Überschwemmung schrubbte die Spätschicht gemeinsam den Boden. Unter dem Waschbecken fand Lara den ersten blauen Abdruck eines Namens, der laut Werkleitung nie auf der Lohnliste stand.',[107.32,1.56,51.26]],
 tisch:['Pausenraum','2. NOVEMBER 1997','Noch ein Platz am Tisch','Seit die Nachttour gestrichen wurde, steht die Tasse des Fahrers unberührt auf Platz siebzehn. Diana hat den Henkel mit Draht geflickt. «Falls er doch noch vorbeikommt.»',[109.56,.88,57.66]],
 lohn:['Lohnbüro','31. DEZEMBER 2002','Die dreizehnte Unterschrift','Zwölf Personen quittierten den letzten Lohn in bar. Darunter ein Pfotenabdruck. Die Buchhalterin schrieb «General Ted, Mäusewache, zwei Dosen». Auf der Rückseite ist die Nummer eines Schliessfachs am Hauptbahnhof notiert.',[108.75,1.01,64.07]]
}
export const fixtures={staffFuse:[100.39,1.38,50],staffFoam:[105.12,1.27,50.72],staffWatch:[109.98,1.46,64.22],staffLamp:[104.21,1.33,59.37]}
export const cameras=[[102,3,46.48],[108.28,2.98,65.6]]
export function patrol(s,n){
 const [x,y,z]=cameras[n],a=(n?0:Math.PI)+Math.sin(s.t*.71+n)*.27
 return {x,y,z,a,dx:Math.sin(a),dz:-Math.cos(a),reach:n?5.5:12}
}
export const off=s=>!!(s.flags.staffDark||s.flags.staffWatch||s.crew?.blindUntil>s.t)
export function staffWays(s){
 if(s.op||s.practice||s.duel||s.p.x<97)return []
 const f=s.flags,rows=[]
 for(const [id,[room,,, ,pos]] of Object.entries(cuttings))if(!f[id])
  rows.push([id,point(pos),room+' · Zeitungsausschnitt nehmen',2.72])
 for(const [id,label] of Object.entries({
  staffFuse:f.staffDark?'Sicherung einschalten':'Sicherung ziehen · Licht und Kameras',
  staffWatch:f.staffWatch?'Überwachung einschalten':'Kameras abschalten',
  staffFoam:f.staffFire?'Werkbank löschen':'Löschwolke auslösen',
  staffLamp:f.staffLamp?'Pausenlicht einschalten':'Pausenlicht löschen'
 })){
  if(id==='staffWatch'&&f.staffDark||id==='staffFoam'&&s.t<s.foamAt+7)continue
  rows.push([id,point(fixtures[id]),label,2.34])
 }
 return rows
}
export function useStaff(s,{key,pos},emit){
 const f=s.flags
 if(Object.hasOwn(cuttings,key)){
  f[key]=true;sound(emit,'paper',pos);emit({type:'cutting',id:key})
  emit({type:'hint',text:'Gesammelt · '+cuttings[key][2]+' · Laufbahn / Sammlung',duration:4})
 }else if(key==='staffFoam'){
  s.foamAt=s.t;const burning=f.staffFire;f.staffFire=false;f.staffSafe=true
  for(const q of [[106.3,1.1,49.65],[109.2,1.18,48.4],[112,1.2,47.45]]){
   if(s.clouds.length>=8)s.clouds.shift()
   s.clouds.push({...point(q),until:s.t+6.4})
  }
  sound(emit,'hiss',pos);emit({type:'hint',text:burning?'Brand gelöscht · Sicherung im Gang prüfen':'Löschpulver · Sichtschutz für sechs Sekunden'})
 }else if(Object.hasOwn(fixtures,key)){
  if(key==='staffFuse'&&f.staffFire&&f.staffDark){emit({type:'hint',text:'Kurzschluss · Zuerst Werkbank löschen'});return true}
  const switchKey=key==='staffFuse'?'staffDark':key
  f[switchKey]=!f[switchKey];sound(emit,'switch',pos)
 }else return false
 return true
}
export function ignite(s,pos,emit){
 if(s.op||s.practice||s.duel||s.flags.staffFire||s.t<s.foamAt+6)return
 s.flags.staffFire=true;s.flags.staffDark=true
 sound(emit,'shortCircuit',pos)
 emit({type:'hint',text:'Brand in der Werkstatt · Löscher bei der Tür'})
}
export function staffTick(s,emit,notice,hurt){
 const {p,flags:f,t}=s
 if(p.x<98||p.z<44||p.z>67){delete s.exposedAt;return}
 if(!f.staffSafe&&!f.staffFire&&p.x>103.91&&p.z<50.95)ignite(s,point([112,1,47.25]),emit)
 if(f.staffFire&&dist(p,{x:112,z:47.32})<1.95&&t>(s.burnAt??-1)+.61){s.burnAt=t;hurt(s,7,{x:112,y:1,z:47.32},emit)}
 if(off(s)||p.x<=100||f.started||t<(s.cameraAt??-7)+6){delete s.exposedAt;return}
 for(let n=0;n<cameras.length;n++){
  const q=patrol(s,n),r=dist(q,p),eye=eyes(p)
  if(r>.87&&r<q.reach&&((p.x-q.x)*q.dx+(p.z-q.z)*q.dz)>r*.951&&clear(s,q,eye,.18)&&smokeFree(s,q,eye)){
   if(s.exposedAt==null){s.exposedAt=t;emit({type:'hint',text:'Kamera erfasst dich · Deckung oder Laras Bildschleife'})}
   if(t-s.exposedAt>.97){
    s.cameraAt=t;delete s.exposedAt;s.stats.detections=(s.stats.detections||0)+1
    sound(emit,'alarm',q);notice(s,p,26);emit({type:'hint',text:'Werksschutz verständigt'})
   }
   return
  }
 }
 delete s.exposedAt
}
