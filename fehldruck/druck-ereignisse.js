// Die Makulaturpresse hat einen eigenen Hydraulikkreis. Der Korrektor
// setzt ihn mit dem Stempel in Gang, auch wenn er Martin verfehlt.
import {sound} from './space.js'

const einzug={x:37.04,y:1.1,z:55}
export const imEinzug=q=>q.y<1&&q.x>37&&q.x<40.8&&Math.abs(q.z-55)<2.26
export function pressHub(s){
 if(s.falzAt==null||s.flags.bossDead)return -1
 return s.t-s.falzAt
}

export function druckEreignisse(s,emit,notice,hurt,injure){
 const {flags:f,p,t}=s
 if(!f.hofPause&&!f.call&&t>3.1&&p.z>63&&!s.stats.shots&&!s.stats.detections&&!s.alert){
  f.hofPause=true
  emit({type:'say',key:'hofPause',pos:{x:12,y:1.62,z:53}})
 }
 if(!f.redaktionGlas&&(s.damage.leiterGlas0?.level||s.damage.leiterGlas1?.level)){
  f.redaktionGlas=true
  if(!f.proof)emit({type:'say',key:'redaktionGlas'})
 }
 if(!f.turmPapier&&s.damage.versandSchacht){
  f.turmPapier=true
  if(!f.bossDead)emit({type:'say',key:'turmPapier'})
 }
 if(!f.swap||f.bossDead||!f.broken)return
 const boss=s.enemies.at(-1)
 if(!boss?.hp||boss.kind!=='boss')return
 const age=pressHub(s)
 // Ein neuer Schlag löst den Sensor nur am Einzug aus. Die Störung bleibt
 // für beide Seiten hör- und sichtbar, auch wenn Martin inzwischen weg ist.
 if((age<0||age>5.4)&&boss.missedAt!=null&&t-boss.missedAt<.08&&
    boss.y<1&&Math.hypot(boss.x-37,boss.z-55)<7.2){
  s.falzAt=t;f.falzHub=false
  sound(emit,'lever',einzug);notice(s,einzug,12)
  emit({type:'hint',text:'Einzug läuft an · Raus aus der gelben Fläche!'})
  if(!f.falzWarnung){f.falzWarnung=true;emit({type:'say',key:'falzWarnung'})}
 }else if(age>=1.68&&age<2.2&&!f.falzHub){
  f.falzHub=true
  sound(emit,'press',einzug)
  emit({type:'impact',mat:'paper',pos:einzug,force:9})
  if(imEinzug(p))hurt(s,14,einzug,emit)
  if(imEinzug(boss)){
   // Ein verkeilter Stempel verschafft ein Zeitfenster für den eigenen
   // Abschluss. Der Automat schreibt Martin keinen Abschuss gut.
   if(boss.hp>1)injure(s,boss,Math.min(30,boss.hp-1),{x:boss.x,y:boss.y+.65,z:boss.z},'fold',emit,{environment:true,source:einzug})
   boss.stun=Math.max(boss.stun||0,t+1.48);boss.wind=0;boss.burstLeft=0
   emit({type:'word',word:'VERKLEMMT',pos:{x:boss.x,y:boss.y+2,z:boss.z}})
  }
 }
}
