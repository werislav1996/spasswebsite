import {folge} from './swiss-reihenfolge.js'
import {bestueckung} from './swiss-auslagen.js'

// Die Nummer folgt der Reihenfolge in der Karte, auch wenn ein Fach leer ist.
export const art={kiste:'Kiste',spind:'Spind',werkbank:'Werkbank',reserve:'Blauer Spind',arsenal:'Arsenalkiste'}
const orte=folge.flatMap(n=>bestueckung(n).map(([raum,id,,,,traeger],index)=>
 ({n,raum,id,index,traeger,nr:String(index+1).padStart(2,'0')})))
export const fundplaetze=id=>orte.filter(o=>o.id===id)
export const bestand=(f,s)=>s?s.items[f.id]?.id??null:f.waffe

// Eine freiwillige Markierung pro Kapitel, ohne Eintrag im Spielstand.
const marken=new Map()
export function markieren(f,s){
 const id=bestand(f,s)
 if(id)marken.set(f.id.split('/')[0],{...f,inhalt:id})
}
export function loesen(op){marken.delete(op)}
export function marke(op,s){
 const f=marken.get(op)
 return f&&(!s||bestand(f,s)===f.inhalt)?f:null
}
export function fundHinweis(c,s,project,w,h,text){
 const f=marke(s.op,s)
 if(!f)return
 const p=s.p,dx=f.x-p.x,dz=f.z-p.z,dy=f.boden-p.y
 const d=Math.hypot(dx,dy,dz)
 if(d<2.6)return
 const q=project({x:f.x,y:f.y+.39,z:f.z})
 const rechts=Math.sin(Math.atan2(dx,-dz)-p.yaw)>=0
 const rand=!q.visible||q.x<52||q.x>w-52
 const x=rand?(rechts?w-55:55):q.x
 let y=rand?h*.43:Math.max(82,Math.min(h-106,q.y))
 if(Math.abs(x-w/2)<58&&Math.abs(y-h/2)<52)y=h/2-64
 c.save()
 c.fillStyle='#71edff';c.strokeStyle='#101922';c.lineWidth=2
 c.fillRect(x-13,y-12,26,23);c.strokeRect(x-13,y-12,26,23)
 c.fillStyle='#111923';c.font='18px Block';c.textAlign='center';c.fillText(f.nr,x,y+6)
 if(rand)text(rechts?'▶':'◀',x+(rechts?23:-23),y+5,15,'#71edff')
 text((dy>2?'↑ ':dy< -2?'↓ ':'')+Math.round(d)+' m',x,y+28,16,'#71edff')
 c.restore()
}
