// Das Medium hat einen kalten Vorlauf. Flammen, Schaum und Niederschlag
// treffen dieselben Bodenpunkte wie die sichtbare Spur.
import {add,angle,clear,len,vec,wall} from './space.js'
import {bodenImGebiet,floorAt} from './layout.js'
import {branddauer142,wetterfilm53} from './wetter142.js'

export function spruehen53(s,a){
 const liste=s.film53??=[]
 const v=vec(a.yaw,a.pitch),h=wall(s,a.origin,v,a.range)
 const p=add(a.origin,v,Math.max(0,h.d-.09))
 if(h.body?.fahrzeug)return
 const y=floorAt(p.x,p.z,p.y+.13,s)
 if(!bodenImGebiet(s,p.x,p.z,y)||p.y-y>2.22||y>p.y+.09)return
 // Kurzer Fallweg nach Wandkontakt. Kein Film durch eine Tischplatte.
 const q={x:p.x,y:y+.026,z:p.z}
 if(!clear(s,p,q,.025))return
 const wind=wetterfilm53(s,q)
 if(wind){
  const t={x:q.x+wind.vx*.085,y:q.y,z:q.z+wind.vz*.085}
  const boden=floorAt(t.x,t.z,q.y,s)
  if(Math.abs(boden-y)<.11&&clear(s,q,t,.02))Object.assign(q,t,{y:boden+.026})
 }
 const bis=s.t+14*branddauer142(s,q)
 const alt=liste.find(b=>len(b,q)<.34&&clear(s,q,b,.02))
 if(alt){alt.bis=bis;alt.von=s.t;return}
 if(liste.length>=28)liste.shift()
 liste.push({...q,serial:a.serial??0,von:s.t,bis,winkel:angle(a.yaw)})
}
export function filmSchritt53(s,emit,entzuenden){
 if(!s.film53?.length)return
 // Höchstens 20 Übertragungen pro Sekunde prüfen. Eine neue Zündung
 // startet frühestens im nächsten Intervall, auch bei niedriger Bildrate.
 const liste=s.film53
 for(const q of liste){
  if(q.bis<=s.t)continue
  if(q.zund==null){
   if((s.fireZones||[]).some(b=>b.kind==='fire'&&b.until>s.t&&len(b,q)<1.28&&clear(s,b,q,.02))){
    q.zund=s.t+.19/branddauer142(s,q)
   }
   continue
  }
  if(s.t>=q.zund){
   q.bis=0
   entzuenden(s,{id:'flamer',serial:q.serial,boden138:true,film142:true},q,emit)
   emit({type:'flameContact',pos:{x:q.x,y:q.y,z:q.z},dir:{x:0,y:1,z:0}})
  }
 }
 if(liste.some(q=>q.bis<=s.t))s.film53=liste.filter(q=>q.bis>s.t)
}
