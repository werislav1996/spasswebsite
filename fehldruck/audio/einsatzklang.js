// Ortsfeste Bediengeräusche und die beweglichen Schallquellen der Folgemissionen.
import {editions,tramPose,boatPose,tubePose} from '../extras.js'
import {fracht} from '../kran.js'
import {deliveryPose} from '../world-maps.js'
import {postBahnX,POST_ENDE} from '../einsatz-ereignis.js'
import {gepaeckZ,kaiWind,archivRollen} from '../schicht-orte.js'
import {darkAt,cartAt} from '../revier.js'
import {cycles,pulse,railSpeed,liftLevel,counterPosition,steamAge,bahnfahrt,imTunnel} from '../soundscape.js'

const cut=x=>Math.max(0,Math.min(1,x))
const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
export const rooms={
 atrium:[.052,.26,5810],archive:[.019,.13,3160],cabin:[.011,.32,4490],roof:[.113,.098,2830],
 depot:[.067,.29,5730],signal:[.023,.21,4740],customs:[.026,.19,3640],dock:[.107,.147,3810],
 mail:[.046,.236,3990],tube:[.081,.325,4650],bank:[.048,.23,5460],safe:[.032,.294,5810]
}
export function soundRoom(s){
 const {x,y,z}=s.p
 switch(s.op){
 case 'bahnhof':return y>3?'signal':'depot'
 case 'hotel':return s.transit?'cabin':y>8||y>=4.5&&z>40?'roof':y>4?'archive':'atrium'
 case 'server':return x<23?'mail':x>40?'tube':'safe'
 case 'zug':return y>3?'roof':'cabin'
 case 'sturm':return y>4&&z>51?'customs':'dock'
 case 'villa':return z>48||x<30&&z>35?'roof':x>30&&z<24?'safe':'bank'
 case 'tower':return s.transit?.kind==='lift'?'cabin':y>=14?'roof':y<4.5?'atrium':'archive'
 case 'depot':return y>4.5&&x>=38&&x<=56&&z>=32&&z<=47?'signal':'depot'
 case 'port':return x<29&&z>56?'customs':'dock'
 case 'tunnel':return x<47&&z>42?'mail':'tube'
 case 'vault':return z<24?'safe':'bank'
 }
}
export const contacts={
 lift:['shutter'],air:['lever','tapeStart'],signal:['lever','alarm'],tram:['lever','airValve'],
 crane:['chainLoad','coupler'],boat:['airValve'],carriage:['latch','capsuleCatch'],sendTube:['capsuleSend'],
 duplicate:['latch','paper1'],publish:['camera','register'],
 ausweis:['latch'],negativ:['paper1'],regie:['lever'],dienstplan:['paper1'],speisung:['breakerOff'],
 zollschein:['paper2'],plombenNr:['latch'],kranCode:['lever'],laufzettel:['paper1'],weichenplan:['lever'],
 verdichter:['airValve'],freigabe:['latch'],eingang:['paper1'],konto:['paper2'],schliessfach:['latch'],ausgang:['lever'],
 billet:['paper1'],fach:['latch'],perron:['paper3'],buch:['paper2'],linse:['latch'],strom:['breakerOff'],
 kaltA:['lever'],kaltB:['lever'],post:['paper1'],luke:['latch'],bremse:['airValve'],
 kaiRelais:['breakerOff','latch'],bordweste:['latch'],espresso:['latch'],korrektur:['paper1'],
 stromkai:['breakerOff'],ketteA:['lever'],original:['paper2'],loge:['latch'],satzkasten:['paper1'],
 gepaeck:['latch','paper3'],hotelLift:['shutter'],antenne:['squelch','verified'],
 bankrot:['tapeStart','latch'],brief:['paper3','radio'],praege:['lever','latch'],seefunk:['breakerOff','roller'],
 buchwand:['paper2','gateOpen'],ausgabe:['verified','roller'],probe:['latch','paper3']
}
export function operate(s,key,pos,at){
 const sounds=contacts[key]
 if(!sounds)return false
 const first=at(sounds[0],pos,.66,14,1,8)
 if(sounds[1])at(sounds[1],pos,.47,13,1,6,.126)
 return !!first
}

export function soundscape(s,history,at,bed){
 const {p,flags:f,t,op}=s,m=editions[op]
 const final=s.mode==='finale',u=final?cut((t-s.finalAt)/6):0
 // Bei einem geladenen Kontrollpunkt werden keine alten Signale nachgeholt.
 function edge(id,value,trigger,initial=false){
  const previous=history.get(id)
  history.set(id,value)
  if(previous!==value&&(initial||previous!=null))trigger(value,previous)
 }
 function once(id,now,trigger){
  if(!now||history.has(id))return
  history.set(id,true);trigger()
 }
 const periodic=(id,interval,offset,trigger)=>{
  const n=Math.floor((t-offset)/interval)
  if(n>=0)edge(id,n,trigger,(t-offset)%interval<.2)
 }
 // Eine Rückkehr aus einer Lesepause beginnt bei der aktuellen Sampleposition.
 function signal(key,clip,pos,level,range){
  const {index,age}=pulse(s,key)
  if(index<0||age<0||age>=cycles[key][2])return
  edge('pulse/'+key,index,()=>at(clip,typeof pos==='function'?pos(index):pos,level,range,1,6,0,age),true)
 }
 const cart=m.cart
 if(cart){
  const offset=cartAt(s,cart)
  const moving=!final&&!s.cartHeld&&s.cartTarget!=null&&s.cartTarget!==(s.cartProgress||0)
  bed('railRun',[cart.x+offset.dx,.19,cart.z+offset.dz],moving?.32:0,9,1.47,.048,'cartWheels')
 }
 for(const q of s.clouds||[])if(q.steam&&!final){
  const age=steamAge(s,q)
  if(age>=0&&age<2.49)edge('pulse/steam',q.until,()=>at('steam',q,.74,14,1,6,0,age),true)
 }
 let fixture=null
 for(const lamp of m.lamps){
  if(s.damage?.[lamp.damageId]?.level||darkAt(s,{x:lamp.x,y:lamp.base,z:lamp.z}))continue
  if(!fixture||gap(lamp,p)<gap(fixture,p))fixture=lamp
 }
 bed('lamp',fixture&&[fixture.x,fixture.y-.17,fixture.z],fixture?.092:0,10,1,.107)
 if(op==='bahnhof'){
  const z=gepaeckZ(s)
  periodic('etikett',2.4,.36,()=>at('roller',[50.75,1.38,39.9],.21,10,1.51))
  bed('railRun',[9.65,.25,z],!s.gepaeckHalt&&z>6&&z<51&&!final?.21:0,12,1.6,.089,'koffer')
  edge('gepaeckAmGleis',z<=6,arrived=>{if(arrived)at('lineBell',[9.65,1,z],.52,36,1.4)})
  for(const side of [-1,1]){
   const q=bahnfahrt(t,side,p)
   bed('railRun',[q.x,.45,q.z],.051+.47*q.speed,43,.69+.43*q.speed,.09,'reise'+side)
  }
  bed('belt',[p.x<27?18:36,2.1,p.z<28?17:40],.16,13,1.12)
  periodic('einzug',24,8.1,()=>at('airValve',[-4,1,58],.47,49,.77))
  periodic('abfahrt',24,16.7,()=>at('lineBell',[-4,3,42],.58,63,1.22))
 }
 if(op==='hotel'){
  const drive=s.transit?Math.sin(Math.PI*cut((t-s.transit.start)/s.transit.duration)):0
  bed('liftDrive',[24,p.y+1.5,2.1],.49*drive,15,.74+drive*.38,.067)
  bed('quayWater',[p.x,2,55],p.y>=4?.31:.12,21,.89)
  periodic('pendel',1,.26,n=>at('tick',[23,3,43],.16,18,n%2?1.08:.9))
 }
 if(op==='server'){
  bed('vaultVent',[p.x<41?31:52,4,p.z],f.strom?.28:.43,23,f.strom?.76:1.26)
  for(const [i,z] of [10,55].entries()){
   const on=i?f.kaltB:f.kaltA
   bed('pipeAir',[31,2.6,z],on?.45:.093,29,on?1.03:.7,.1,'kuehlring'+i)
  }
  periodic('kondensat',3.65,1.1,n=>at('drip',[31,2,13+n%5*10],.27,24,1+n%3*.1))
 }
 if(op==='zug'){
  const innen=imTunnel(s)
  bed('railRun',null,.33+innen*.16,1,1.33-innen*.18,.09)
  bed('roofWind',null,p.y>3?.37:.058,1,1.17-innen*.45,.16)
  periodic('stoss',2.33,.63,n=>at('railPoints',[n%2?0:12,0,p.z-4],.28,17,1.23))
 }
 if(op==='sturm'){
  bed('belt',[61,6.21,35],final?0:.44,21,1.4,.052,'einzug')
  const shelter=p.y>4&&p.z>51&&p.z<67&&p.x>46&&p.x<65
  bed('rain',null,shelter?.079:.285,1,.94,.16,'gewitter')
  bed('quayWater',[41,1,p.z],.49,43,1.33)
  const wind=kaiWind(t)
  bed('roofWind',null,(shelter?.07:.16)+wind.stoss*(shelter?.06:.31),1,.91+wind.spannung*.28,.13)
  edge('leine',wind.warnung,spannen=>{
   if(!spannen||shelter)return
   at('pulleyPair',[40.15,.9,52.4],.46,32,.71)
   at('paper0',[34.6,1.5,52.4],.36,27,.56,3,.22)
   at('pulleyPair',[33,7.5,9.28],.32,22,1.14)
  })
  bed('boatEngine',[59,3,44],.31,49,.67)
  periodic('pegel',13,3.24,()=>{at('contactArc',[16,11,14],.49,91,.63);at('crash',[11,12,11],.67,111,.38,7,.12);at('blowdown',[7,8,7],.71,95,.43,7,.23)})
  periodic('boje',17,10.83,()=>at('shipHorn',[75,4,50],.43,79,.84))
 }
 if(op==='villa'){
  bed('belt',[47,2,35],f.satz?.42:.095,27,f.satz?1:.59)
  // Die kleinen Bodenrollen schlagen nur bei tatsächlichem Zulauf aus
  // dem Archiv an. Eine stehende oder ausgeschaltete Reserve bleibt still.
  if(f.druckLaeuft&&!final)for(const e of s.enemies){
   const id='anlauf/'+e.id,vorher=history.get(id),{z,tore}=archivRollen
   if(e.hp<=0||e.ko||e.resigned||e.escaped||e.stun>t||e.assisting!=null||e.rescuedBy!=null||
      e.y>.3||e.z<z-2||e.z>=24){
    history.delete(id);continue
   }
   history.set(id,e.z)
   if(vorher<z&&e.z>=z)for(const x of tore)
    if(Math.abs(e.x-x)<1.82)at('roller',[x,.12,z],.37,25,.73,5)
  }
  periodic('uhr',1,.34,n=>at('tick',[19,3,23],.22,23,n%2?1.01:.84))
  if(f.fluegel)periodic('walze',1.26,.01,n=>at('piano',[9,1,9],.21,28,[1,1.5,1.335,1.25][n%4]))
  if(final)periodic('auslauf',.59,0,()=>at('roller',[39,1,32],.36,29,1.16))
 }
 if(op==='tower'){
  const roof=cut((p.y-12.2)/2.7)
  let pane=null
  for(const b of m.breakables)if(b.kind==='pane'&&s.damage?.[b.damageId]?.level&&(!pane||gap(p,b)<gap(p,pane)))pane=b
  const gust=final?0:pulse(s,'gust').amount
  bed('rain',null,.015+roof*(.119+.098*gust),1,.91+gust*.14,.18,'dachregen')
  bed('roofWind',null,.022+roof*(.247+.52*gust),1,.89+.32*gust,.092)
  bed('roofWind',pane,pane&&!roof?.349:0,8,1.127,.132,'window')
  const speed=final?0:liftLevel(s),y=Math.min(10,Math.max(5,p.y))
  bed('liftDrive',[29,y+1.62,2.44],.51*speed,13,.57+.58*speed,.061)
  bed('liftCable',[31.42,y+.92,2.52],.39*speed,11,.52+.77*speed,.048)
  once('liftArrival',f.lift&&t>=s.openAt&&t-s.openAt<.26,()=>at('shutter',[29,11.52,5],.47,10,1.04,6))
  if(final)once('tapeEnd',u>.61,()=>at('squelch',null,.43,1,.91,6))
 }
 if(op==='depot'){
  for(const x of [10,84,54]){
   const q=tramPose(s,x,u),id='car'+x,main=x===54
   const past=history.get(id),elapsed=t-past?.time
   const speed=!main?railSpeed(s):elapsed>0&&elapsed<.4?cut(Math.abs(q.z-past.z)/elapsed/.95):0
   history.set(id,{...q,time:t})
   const bogie=[q.x,.51,q.z+(p.z<q.z?-7:7)],near=[q.x,2.13,q.z]
   bed('railRun',bogie,(main?.62:.59)*speed,main?63:25,.56+speed*.64,.08,id)
   edge(id+'Door',q.door>.93||q.door<.07?0:1,opening=>{
    if(opening)at('airValve',near,.42,main?49:19,q.door>past?.door?.91:1.18,4)
   })
   edge(id+'Spark',q.spark>.12,spark=>{
    if(spark)at('contactArc',[q.x,main?4.6:6.7,q.z],.45,main?49:24,.96+.09*q.spark,3)
   })
   edge(id+'Run',speed>.2,moving=>{
    if(moving)at('lineBell',near,main?.49:.29,main?44:25,x===10?1.12:.91,4)
    else if(main&&!final)at('airValve',near,.46,27,.85,5)
   })
  }
  bed('vaultVent',[47,8.43,40],.112,19,1.31)
  if(final){
   const car=tramPose(s,54,u),bogie=[54,.47,car.z-6]
   once('points',u>.06,()=>at('railPoints',bogie,.61,54,.87,6))
   once('halt',u>.13,()=>at('airValve',[54,1.3,car.z-8],.87,73,.9,6))
   once('dock',u>.27,()=>at('coupler',bogie,.76,74,.83,6))
  }
 }
 if(op==='port'){
  const boat=boatPose(s,u),quay=[62,1.85,p.z]
  const dach=p.x<29.1&&p.z>55.8&&p.y<7.1||p.x<7.4&&p.z>50.5&&p.y<4.8
  const schauer=.5+.34*Math.sin(t*.37)+.16*Math.sin(t*1.17)
  bed('rain',null,(dach?.042:.172)*(1+schauer*.53),1,dach?.72:.91+schauer*.17,.21,'kairegen')
  bed('roofWind',null,(dach?.019:.081)*schauer,1,.79+.22*schauer,.19,'kaiwind')
  bed('quayWater',quay,.399,33,1,.32)
  bed('diesel',[75,2,47],.213,47,.76,.265)
  const app=cut((boat.z-68)/18)
  const speed=final?cut((u-.18)*3.4):Math.sin(app*Math.PI)
  bed('boatEngine',boat,(f.radio?.315:.14)+speed*.223,final?49:26,.78+.68*speed,.153)
  if(!final){
   periodic('gull',9.83,.93,n=>at('gullCry',[55+14*Math.sin(n),12,19+(n*23+36)%60],.45,42,[1,.86,1.13][n%3]))
   signal('horn','shipHorn',[88,6,32],.56,59)
   if(!f.crane&&s.mode!=='crane')signal('chain','chainRun',[fracht(s,0).x,12,73.7],.61,28)
   once('alongside',app>=.955&&app<1,()=>at('airValve',boat,.43,43,1.16))
  }else once('castOff',u>.31,()=>at('shipHorn',boat,.49,46,1.115,6))
 }
 if(m.delivery){
  const v=deliveryPose(m,s),last=history.get('deliveryTime'),now=s.lineTime||0
  const moving=!final&&!v.stopped&&last!=null&&now>last
  history.set('deliveryTime',now)
  bed('railRun',[v.x,.32,v.z],moving?(op==='vault'?.17:.34):0,21,op==='vault'?1.44:1.19,.056,'delivery')
  edge('endStop',v.stopped,done=>{if(done)at(op==='vault'?'bell':'airValve',[v.x,1,v.z],.54,31,1.12)})
 }
 if(op==='tunnel'){
  const train=s.postFahrt>=2.3&&s.postFahrt<POST_ENDE&&!f.zugHalt&&!final
  bed('railRun',[postBahnX(s),.51,35.54],train?.67:0,37,1.16,.073,'postbahn')
  bed('pipeAir',[73,5.4,22],final?.372:.213,37,final?1.14:.84)
  bed('belt',[p.x<47?18:81,2.7,p.x<47?52:57],.161,21,.74)
  if(!final){
   periodic('drop',3.54,1.76,n=>at('drip',[19+17*(n%5),2.3,38],.29,32,.82+.085*(n%4)))
   signal('pressure','blowdown',n=>[n%2?94:63,2.1,15],.72,28)
   signal('sorting','sorter',p.x<47?[18,1.7,52]:[81,1.7,57],.59,23)
  }else{
   const capsule=tubePose(u)
   bed('inTube',capsule,u>.035&&u<.938?.54:0,51,.75+.64*Math.sin(Math.PI*u),.062)
   edge('pipeBend',capsule.index,()=>at('latch',capsule,.63,52,.86,5))
   once('landed',u>.916,()=>at('capsuleCatch',capsule,.84,66,.84,6))
  }
 }
 if(op==='vault'){
  bed('vaultVent',p.z<24?[54,8,13]:p.x<51?[25,7,60]:[77,7,47],.144,37,1)
  if(!final){
   periodic('clock',1,.392,n=>at('tick',p.x>51?[77,5,84]:[23,5,63],.19,24,n%2?1.19:.97))
   signal('count','counter',counterPosition(p),.57,18)
  }else{
   edge('totals',Math.floor(u*8),v=>{if(v<7)at('register',[77,4,85],.43,34,.82+.063*v)})
   once('public',u>.769,()=>at('verified',[77,4,85],.69,38,.91,7))
  }
 }
}
