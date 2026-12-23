// Die bisherige Runde bleibt für bereits begonnene Flüge im Ortsplan.
// Die Abfahrt zählt bis zum fernen Ende der Tunnel, nicht nur bis zum Portal.
const bisher=Object.freeze({dauer:112,wechsel:56,abbruch:42,fahrt:15,schutz:63,funk:55,escort:56,R3:56,marker:65})
export const orbit=Object.freeze({dauer:248,wechsel:115,abbruch:42,fahrt:15,schutz:63,funk:195,escort:196,R3:204,marker:245})
export const zeitleiste=f=>f?.version===3?orbit:bisher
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
}
