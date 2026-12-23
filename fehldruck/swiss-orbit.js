// Die bisherige Runde bleibt für bereits begonnene Flüge im Ortsplan.
// Die Abfahrt zählt bis zum fernen Ende der Tunnel, nicht nur bis zum Portal.
const bisher=Object.freeze({dauer:112,wechsel:56,abbruch:42,fahrt:15,schutz:63,funk:55,escort:56,R3:56,marker:65})
export const orbit=Object.freeze({dauer:248,wechsel:115,abbruch:42,fahrt:15,schutz:63,funk:195,escort:196,R3:204,marker:245})
const rettung=Object.freeze({dauer:240,wechsel:110,abbruch:42,fahrt:110,schutz:126,funk:182,escort:185,R3:193,marker:240})
export const zeitleiste=f=>f?.trupp?rettung:f?.version===3?orbit:bisher
// Kein Sprung der Optik. Bei früher Freigabe erhöht sich die Geschwindigkeit
// entlang desselben Bogens. Die übrigen 130 s bleiben für Trupp und Geleit.
export function flugfaktor(f){
 const t=f?.trupp?.abfahrt
 return t==null?1:(rettung.dauer-t)/130
}
export function flugsekunden(f,wegzeit){
 const t=f?.trupp?.abfahrt
 return t==null||wegzeit<t?wegzeit:t+(wegzeit-t)/flugfaktor(f)
}
export function luftkurs(m){
 m.altorbit=m.routes.ac
 // Der erste Bogen folgt der Westseite. Vom Abflug über H2 aus weitet
 // sich die Bahn über die Südpiste und kommt von Osten auf die Tunnel zu.
 // Die Naht ist ein einziges Kurvenstück, ohne zweiten Startpunkt.
 const folge=m.altorbit.slice(0,23).map(({x,y,z})=>({x,y,z,phase:4}))
 for(const [x,z,y] of [
  [84,-155,225],[28,-164,222],[-26,-151,218],[-74,-120,210],[-111,-69,204],[-129,-5,195],
  [-122,65,190],[-90,129,188],[-33,186,184],[37,229,185],[119,259,193],[205,266,204],
  [279,249,211],[337,210,214],[375,163,219],[392,108,226],[389,57,235],[365,4,241],
  [326,-48,248],[270,-91,244],[211,-119,239],[142,-138,233],[74,-140,225],[12,-126,218]
 ])folge.push({x,y,z,phase:5})
 m.routes.ac=folge
 // Der zweite Bogen führt weiter um die Westseite herum. Die Werkbucht
 // bleibt mit Rollweg und den drei Korridoren in derselben Weitwinkelansicht.
 m.schutzkurs=folge.slice(0,23)
 for(const [x,z,y] of [[77,-166,229],[8,-179,231],[-68,-170,239],[-135,-146,240],[-193,-103,241],
  [-232,-41,240],[-251,31,242],[-244,111,246],[-206,182,249],[-137,240,251],
  [-50,271,252],[45,289,248],[139,281,244],[225,247,237],[293,197,231],[349,132,227],
  [375,58,225],[365,-7,227],[313,-81,234],[253,-123,235],[179,-143,238],[90,-149,237]])
  m.schutzkurs.push({x,y,z,phase:5})
}
