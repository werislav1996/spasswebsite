// Die erste Reihe schiesst und bewegt sich hinter denselben Platten,
// die der Strahltest, die Sichtprobe und die Filmkamera verwenden.
import {stand} from './space.js'
const tiefe={glass:.026,wood:.22,concrete:.26,metal:.102}
export function aufbau55(s){
 const p=s.probe53
 if(p.haltung!=='deckung')return
 const mat=Object.hasOwn(tiefe,p.material)?p.material:'concrete'
 s.platten55=s.enemies.slice(0,3).map(({x,z,id})=>{
  const d=tiefe[mat],h=1.27,w=1.36,y=h/2
  z+=.82
  return {kind:mat==='glass'?'sglass':'laborwand',mat,x,y,z,h,w,d,
   left:x-w/2,right:x+w/2,low:0,high:h,back:z-d/2,front:z+d/2,
   ...(mat==='glass'?{damageId:'labor55-'+id}:{}),penetrable:mat==='wood'||mat==='metal'}
 })
}
// Die hinteren Plätze des grossen Durchgangs meiden Kisten und die
// Schwenkbereiche der vorderen 20 Wachen. Kein zufälliger Tausch bei B.
export function plaetze55(s,mitte,z){
 const plaetze=[]
 for(let i=0;i<Math.min(s.probe53.anzahl,20);i++){
  const r=Math.floor(i/3)
  plaetze.push([mitte+[0,-1.42,1.42][i%3]+(r%2?.59:0),z-r*1.4])
 }
 if(s.probe53.anzahl<=20)return plaetze
 for(let r=0;r<14;r++)for(let i=2;i<=13;i++)for(const seite of [1,-1]){
  const x=mitte+seite*i*1.66,k=z-r*1.54
  if(x<5.3||x>30.7||k<35||![-.59,0,.59].every(dx=>stand(s,x+dx,0,k,.37,1.76)))continue
  if(plaetze.some(([a,b])=>Math.abs(b-k)<1.32&&Math.abs(a-x)<1.55))continue
  plaetze.push([x,k])
  if(plaetze.length===s.probe53.anzahl)return plaetze
 }
 throw Error('Aufstellung ausserhalb des Übungshofs')
}
