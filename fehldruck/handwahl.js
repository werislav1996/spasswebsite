// Nur die Wahl der Bedienart gehört zum Exemplar. Ein gehaltener Abzug
// oder eine ausstehende Salve gehört zur aktuellen Eingabe, nie zum Save.
import {handVorrat} from './arsenal112-mechanik.js'
const zustaende=new WeakMap()
const neu=()=>({gehalten:false,leer:false,folge:0,bis:-1})
export function resetHaende(w){zustaende.delete(w)}
function haende(w){
 if(!zustaende.has(w))zustaende.set(w,{L:neu(),R:neu()})
 return zustaende.get(w)
}
export function getrennt(s){
 const g=s?.w?.slots?.[s.w.slot]
 return !!(g?.akimbo&&g.handwahl&&!s.huttwil?.fahrt&&!s.huttwil?.sprung&&!s.held&&!s.sw?.seat&&!s.transit&&!s.hof?.luft&&!s.hof?.mg83&&!s.sw?.adlerauge?.drohnen?.aktiv)
}
// Bei gedrücktem Abzug bleibt die Anzeige auf dieser Hand, auch während
// des Rücklaufs. Die freie Sicht beider Mündungen wird separat geprüft.
export function aktiveHand(w,t){
 const a=zustaende.get(w)
 if(!a)return null
 const aktiv=q=>q.gehalten||q.folge>0||q.bis>=t
 return aktiv(a.L)===aktiv(a.R)?null:aktiv(a.L)?'L':'R'
}
export function vorgemerkt(w,i,bis){
 const a=haende(w)
 if(i.links||i.linksDruck)a.L.bis=bis
 if(i.rechts||i.rechtsDruck)a.R.bis=bis
}
// Je ein eigener Abzugsimpuls, Takt und Salvenzähler. Eine leere oder an
// der Wand blockierte Hand darf nie einen Schuss auf der anderen auslösen.
export function abzug(w,g,i,t,dt,laeuft,anzahl,blockiert,schuss,leer){
 const beide=haende(w)
 for(const h of ['L','R']){
  const a=beide[h],links=h==='L',gehalten=!!(i.fire&&(links?i.links:i.rechts))
  const impuls=i.pressed&&(links?i.linksDruck:i.rechtsDruck)||gehalten&&!a.gehalten
  const auto=g.fireMode==='auto'&&gehalten,weiter=a.folge>0||auto&&a.gehalten
  const frei=Math.max(links?g.leftFireAt:g.fireAt,w.ready,w.lowerUntil??0)
  a.gehalten=gehalten
  if(!gehalten)a.leer=false
  if(impuls&&(frei-t<=.0800001||w.lowerUntil>=t&&frei-w.lowerUntil<=.0800001))
   a.bis=Math.max(t+.082,frei+.012)
  if(laeuft||t+1e-7<frei||!(a.bis+1e-7>=t||auto||a.folge))continue
  a.bis=-1
  const n=handVorrat(g,h)
  if(!n||blockiert(h)){
   if(!a.leer)leer(h,!!n)
   a.leer=true;a.folge=0
   continue
  }
  if(!a.folge&&g.fireMode==='burst')a.folge=Math.min(anzahl,n)
  w.burst=a.folge
  schuss(h,weiter&&t-frei<=dt+1e-7?Math.min(t,frei):t)
  a.folge=w.burst
 }
 w.burst=Math.max(beide.L.folge,beide.R.folge)
 w.buffer=Math.max(beide.L.bis,beide.R.bis)
}
