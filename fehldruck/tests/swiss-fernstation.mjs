import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtZiel} from '../swiss-fahrt.js'
import {spielen} from './swiss-weg.mjs'

// Der echte Fussweg räumt die Konsole. Einstieg vor Ausführung der Benutzen-Aktion.
const staende=new Map()
export function vorEinstieg(n=10,difficulty='normal'){
 const id=n+'/'+difficulty
 if(!staende.has(id)){
  const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op),stop=Symbol()
  s.difficulty=difficulty
  try{
   spielen(s,0,()=>{},{zuFuss(q,i){
    if(!i.use)return
    const ziel=fahrtZiel(q,m)
    if(ziel?.aktion==='ein'&&!ziel.bedroht)throw stop
   }})
   throw Error('Kein Einstieg in '+s.op)
  }catch(e){if(e!==stop)throw e}
  staende.set(id,s)
 }
 return structuredClone(staende.get(id))
}
