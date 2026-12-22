// Dasselbe Eingabeskript für Browser und Node. Nur der Versuchsaufbau
// positioniert eine Streife. Ab der ersten Sichtprobe bewegt step beide.
import {karte,untergrund} from '../swiss-karte.js'
import {angle,face,len,dist,stand} from '../space.js'
const pos=({x,y,z})=>({x,y,z})
const rund=x=>+x.toFixed(2)
export function zuerich(s,{hof=false,auf=false,gegen=false,still=false}={}){
 if(s.sw.auftakt)s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 const m=karte(s.op),N=m.nodes,id=2,e=s.enemies[id],T=i=>m.points.find(q=>q.door===i)
 const flur=hof?N['Hofflur 4']:N['Hausflur 4']
 const oben=hof?N.Hoftreppe:N['Treppe 3. OG']
 const treppe=hof?[61,63,64,68,67,69,65,66,72,70,71,73,74,78,77,79,75,76,82,80]:
  [29,27,28,30,31,35,34,36,32,33,39,37,38,40,41,45,44,46,42,43,49,47]
 const tueren=hof?[4,6]:[7,8]
 const wege=hof?[N.Diele,T(4),N.Garderobe,T(6),N.Hofstiege,oben]:
  [N.Diele,T(7),N.Stockflur,T(8),N.Treppenhaus,oben]
 let ziele=[...wege,...treppe.map(i=>m.points[i])]
 if(auf)ziele.reverse()
 const ort=auf?flur:hof?N.Diele:N.Küche
 // Die erste echte Sichtprobe findet im selben Raum bzw. durch die
 // offene Küchentür statt. Alle anderen Wachen bleiben im Save erhalten.
 for(const q of s.enemies)if(q!==e)q.drillAbsent=true
 for(const i of [1,...tueren])Object.assign(s.sw.doors[i],{open:1,ziel:1})
 Object.assign(s.p,pos(auf?ziele[1]:ziele[0]))
 Object.assign(e,pos(ort),{yaw:face(ort,s.p),pause:.48})
 if(hof&&!auf){e.x=6.25;e.yaw=face(e,s.p)}
 if(auf){e.x+=hof?-.88:-.87;e.yaw=face(e,s.p);ziele.shift()}
 if(!stand(s,e.x,e.y,e.z,.3)||!stand(s,s.p.x,s.p.y,s.p.z,.32))throw Error('Ungültiger Start')
 let j=0,zu,ab,verloren=false,wieder=false,seit,schuss=-1,ende
 const türen=[],räume=[],hinweise=[],hoehen=[],proben=[]
 const gesehen=new Set()
 function eingabe(s){
  const w=s.enemies[id],p=s.p,t=s.t,a=w.spur,h=a?.hinweis
  if(w.spotted&&!w.visible)verloren=true
  if(verloren&&gesehen.size===2&&w.visible&&Math.abs(w.y-(auf?12:4))<.03)wieder=true
  if(h&&h.t!==seit){seit=h.t;hinweise.push([rund(t),h.art,...[h.x,h.y,h.z].map(rund)])}
  for(const i of tueren){
   const d=s.sw.doors[i]
   if(d.art==='dienst'&&d.ziel&&!gesehen.has(i)){gesehen.add(i);türen.push([i,rund(t),rund(len(w,T(i)))])}
  }
  const raum=untergrund(m,w.x,w.z,w.y,true)?.name
  if(raum&&räume.at(-1)!==raum)räume.push(raum)
  if(Math.abs(w.y-Math.round(w.y))<.03&&hoehen.at(-1)!==Math.round(w.y))hoehen.push(Math.round(w.y))
  if(!proben.length||t-proben.at(-1)[0]>.48)proben.push([rund(t),rund(w.y),w.route.length,w.state])
  if(!w.spotted&&t<1)return {}
  if(zu!=null&&dist(p,T(zu))>.68){
   const tor=T(zu);zu=null
   return {dx:angle(face(p,tor)-p.yaw),dy:-p.pitch,use:true}
  }
  while(j<ziele.length&&len(ziele[j],p)<.16){
   const q=ziele[j++]
   if(q.door!=null&&tueren.includes(q.door))zu=q.door
  }
  if(j>=ziele.length){
   ende??=t
   return {dx:angle(face(p,w)-p.yaw),dy:-p.pitch}
  }
  const q=ziele[j],richtung=face(p,q)
  if(!auf&&!hof&&j>=5&&still){
   ab??=t
   if(gegen&&p.x<1.96)return {crouch:!p.crouch,dx:angle(Math.PI-p.yaw),z:p.z<12.26?1:0}
   if(!gegen&&p.x<.69)return {crouch:!p.crouch}
  }
  const schritt={dx:angle(richtung-p.yaw),dy:-p.pitch,z:.57,sprint:true}
  if(!still&&schuss!==j&&(q===oben||q===(auf?N.Diele:flur))){
   schuss=j
   return {dx:angle(richtung-p.yaw),dy:.15-p.pitch,pressed:true,fire:true}
  }
  return schritt
 }
 return {id,eingabe,fertig:s=>s.t>38||s.mode!=='play'||ende!=null&&wieder&&s.t-ende>.25,
  bericht:s=>({türen,räume,hoehen,hinweise,proben,wieder,verloren,index:j,ende,ab,zeit:s.t,spieler:pos(s.p),wache:pos(s.enemies[id])})}
}
