import {clear,eyes,len,sound} from './space.js'
import {oeffnen} from './swiss-wege.js'

// Der Trennschalter sitzt an der Südseite des Schaltschranks im Kabelgang.
export const schalter={x:6.57,y:1.37,z:25.11}
export function stromgriff(s){
 if(!s.sw.umleitung&&!s.sw.evidence&&len(eyes(s.p),schalter)<3.2&&clear(s,eyes(s.p),schalter,.03))
  return {key:'strom',pos:schalter,text:'Notstrom umlegen · Wartungsbrücke öffnen'}
}
export function umlegen(s,m,emit,pumpenruf,fern=false){
 if(s.sw.umleitung||!fern&&!stromgriff(s))return false
 s.sw.umleitung=true
 pumpenruf(s,emit)
 for(const d of m.doors)if(['Pumpenraum','Wasserwerk','Schaltnische'].includes(d.to))oeffnen(s,d.id,emit)
 sound(emit,'shortCircuit',schalter)
 emit({type:'hint',text:(fern?'Techniker schalten die Pumpen ab':'Notstrom aktiv')+' · Wartungsbrücke frei',duration:4})
 return true
}
// Die ersten Sekunden in der Prüfspur liegen ausserhalb der Sicht der
// Hallenwache. Die Dienstuhr läuft auch beim Laden eines Stands weiter.
export function nachtschicht(s,dt,emit){
 const {active,gerettet}=s.sw
 if(active<.68||active-dt>=.68||s.alert)return
 const text=gerettet?'Techniker · Die Regie war die ganze Nacht besetzt. Dabei war Sendepause.':
  'Schichtbuch · Regie die ganze Nacht besetzt. Im Sendeplan steht Sendepause.'
 emit({type:'hint',text,duration:5.5})
}

// Die Kabinenkante gehört nicht zum Fussnetz. Erst die reguläre Fahrt
// wechselt die Station. Auf der Archivseite führt derselbe Kompass zurück.
export function reduitZiel(m,s){
 const {p,sw}=s,N=m.nodes
 if(sw.evidence){
  if(p.y<2&&p.x>=102&&p.x<172&&p.z>16)return N.Lastenlift
  return m.exit
 }
 if(p.y>10&&p.x>=149&&p.x<200&&p.z>18)return N['Lift oben']
 if(p.x>132&&p.z<13||p.x>=177)return N.Filmarchiv
 if(p.x>=60&&p.z<10)return N.Schnittplatz
 return N.Regie
}

// Den Weg zum nächsten Abschnitt ausschildern. Bei einem unbenannten
// Treppenabsatz wäre der vorgeschlagene Ersatzname das ferne Filmziel.
export function reduitHinweis(m,s,ziel,q){
 const {p,sw}=s
 if(!sw.evidence&&ziel===m.nodes.Filmarchiv&&Math.hypot(p.x-ziel.x,p.z-ziel.z)<7&&Math.abs(p.y-ziel.y)<1.3)
  return ['Filmarchiv · am Regal vorbei',[148,1.14,-16],'Zum Ausziehtisch']
 // Die Routenachse liegt im Fahrkorb. Der Hinweis endet auf dem
 // begehbaren Vorplatz, auch wenn der Korb am anderen Halt steht.
 const unten=m.nodes.Lastenlift,oben=m.nodes['Lift oben']
 if(q.next.x===unten.x&&q.next.z===unten.z){
  const halt=p.y>6?oben:unten
  const text=sw.evidence?'Lastenlift zum Bergportal':'Zurück zur Aufnahme · Lastenlift'
  return [text,[halt.x+(halt===oben?2.64:-2.64),halt.y+1.14,halt.z],'Lastenlift']
 }
 const titel=sw.evidence?(ziel===m.exit?'Bergportal':'Lastenlift zum Bergportal'):
  p.x>170?'Zurück zur Aufnahme':p.x<0?'Zur Maschinenhalle':
  p.x<55?'Zur Schaltwarte':'Aufnahme in Regie, Schnitt oder Archiv'
 const zusatz=q.name&&q.name!==ziel.name&&!titel.includes(q.name)?q.name:''
 return [titel+(zusatz?' · '+zusatz:''),[q.next.x,q.next.y+1.14,q.next.z],zusatz||titel]
}

// Die rückwärtigen Kontrollmonitore an der Wand gehören zur alten Technik.
// Nur die mit der Bern-Vorschau gekennzeichneten Geräte zählen als Kopie.
export function filmgeraet(b){
 if(b.room==='Regie')return b.type==='mischpult'||b.type==='fern'&&b.angle===0
 if(b.room==='Schnittplatz')return b.type==='fern'&&b.z<-20
 return b.room==='Filmarchiv'&&b.type==='koffer'
}

export function liftseite(m,v){
 return v.y>6?m.exit:m.nodes.Regie
}

// Auch beim leeren Ruflauf dürfen die Gitter keine Wache einschliessen.
// Den Abstand des rufenden Spielers prüft die reguläre Liftsteuerung.
export function schwelleFrei(s,v){
 return !s.enemies.some(e=>e.hp>0&&!e.board&&Math.abs(e.y-v.y)<1.7&&
  Math.abs(e.z-v.z)<2.2&&Math.abs(Math.abs(e.x-v.x)-1.8)<.45)
}
