// Der rote Einsatz liegt auf der Wand innerhalb des Fussradius.
const R=Math.PI/2
export const leitungen={
 tower:{x:14.8675,z:50.35,a:-R,ort:'POSTSTELLE',text:'Die Reserve wartet auf den Anruf aus dem Studio.'},
 depot:{x:94.1325,z:66.2,a:R,ort:'WERK II',text:'Die Nachtschicht hat den Taser auf dem oberen Prüfstand gelassen.'},
 port:{x:70.35,z:7,a:Math.PI,ort:'NORDSTEG',text:'Die Zöllner am Pier warten vergeblich auf den Funkspruch.'},
 tunnel:{x:47.1325,z:82.3,a:R,ort:'PUMPEN',text:'Der Wartungsdurchgang zur Postbahn ist offen.'},
 vault:{x:112.1325,z:70,a:R,ort:'PERSONAL',text:'Die Personaltür zum Zählraum steht offen.'}
}
// Der Container am Nordsteg bewegt sich mit der Decksladung.
export function anschluss(s){
 const q=leitungen[s.op]
 return s.op==='port'&&s.frachter?{...q,z:q.z-s.frachter}:q
}
export function kontakt(q,d=.12){
 return {x:q.x+Math.sin(q.a)*d,y:1.36,z:q.z+Math.cos(q.a)*d}
}
export function trennen(s,emit,bruch=false){
 const q=anschluss(s),f=s.flags
 if(!q||f.funkGetrennt||s.duel||s.practice)return
 f.funkGetrennt=true
 f.circuit1=true
 if(bruch)f.funkBruch=true
 const pos=kontakt(q)
 emit({type:'sound',name:'breakerOff',pos})
 emit({type:'hint',text:'Funkleitung getrennt · '+q.text,duration:4})
}
export function relaisTreffer(s,pos,normal,emit){
 const q=anschluss(s)
 if(!q||s.flags.funkGetrennt||Math.abs(pos.y-1.36)>.24)return
 const X=Math.sin(q.a),Z=Math.cos(q.a),dx=pos.x-q.x,dz=pos.z-q.z
 if(Math.abs(X*dx+Z*dz)>.04||Math.abs(Z*dx-X*dz)>.25||normal.x*X+normal.z*Z<.9)return
 trennen(s,emit,true)
 return s.flags.funkBruch
}
