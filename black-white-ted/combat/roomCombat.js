import {rooms, mounts, size} from '../levels/rooms.js';
import {ground} from '../levels/data.js';
import {moveToContact} from './propContacts.js';
import {state,angle,dist,cone,clamp,impulse} from './rules.js';
import {scatter} from './scenery.js';
import {launchAt,openArc} from './throws.js';

// Kontaktart, Impuls und Material sind unabhängig vom Modell. So unterscheiden
// sich z.B. die raue Trommel, eine drehende Anzeige und ein glatter Handlauf.
// Schaden, Horizontalimpuls, Hub, Richtungsänderung, Stillstand, Erholzeit, Geräusch.
const effects={
 cut:   [72, 6, 3.5, 1.5,.1,3.2,'jaws'],    lift: [28,5,10,0,0,2.8,'spring'],
 crush: [66, 2, 0, 0,.49,5,'press'],         bounce:[34,18,5,3.14,0,1.7,'spring'],
 pull:  [44, 3, 1, 3.14,.41,3.3,'jaws'],    spill:[39,10,3,0,0,6.4,'press'],
 snare: [38, 4, 2, 3.14,.52,4.2,'jaws'],    spin:[38,13,3,1.57,0,2.9,'fan'],
 wrap:  [53, 3, 0, 0,.63,4.9,'jaws'],       slam:[47,9,1,3.14,.09,2.1,'press'],
 pierce:[65, 2, 1, 0,.42,3.5,'jaws'],       burst:[44,14,5,.25,0,4.6,'fan'],
 smash: [58, 8, 2, 0,0,5.4,'press'],        clamp:[54,3,1,0,.41,3.9,'jaws'],
 spark: [52, 3, 3, 3.14,.34,6,'arc'],       trip:[31,8,4,0,0,1.4,'spring'],
 whip:  [40,15, 4,-1.27,0,2.3,'fan'],       drag:[42,13,1,0,.14,3,'fan'],
 roll:  [37,12, 2, 0,0,2.5,'fan'],           slide:[32,16,0,0,0,1.8,'spring'],
 freeze:[46, 2, 0, 0,.72,5.7,'arc']
};
const mobile=new Set(['cart','seat','barrel','tire','crate','postcard']);
const profile={jaws:51,press:14,fan:2,spring:9,arc:1};
function furnishing(name,model,x,z,yaw,baseY){
 const [width,h,depth,liftY=0]=size[model];
 const height=name==='Saugroboter'?.58:h;
 const aimY=model==='clock'?1.54:clamp(liftY+height*.5-.92,0,1.78);
 return {name,model,x,z,yaw,baseY,width,height,depth,liftY,aimY,y:baseY+aimY,
  radius:Math.min(1.18,Math.hypot(width,depth)*.5),flash:0,motion:0,spent:false,cooldown:0,uses:0};
}
export function initRooms(g){
 g.solids=[];g.roomInventory=null;
 g.roomProps=[];g.roomMounts=[];g.roomLink=null;g.roomHits=new Set();
 g.roomPrint=null;g.roomPin=null;g.roomPairs=new Set();
 g.roomPlan=rooms.slice(6*g.level,6*g.level+6);
 if(g.mode==='challenge'||g.mode==='sandbox'&&g.config.lesson)return;
 // Eigenes Objektfeld erhält die Reihenfolge der alten Missionen und Fundstücke.
 g.roomInventory=g.props;
 for(const [room,spec] of g.roomPlan.entries()){
  const row=[];
  for(const [slot,[name,model,kind,area,x,z,turn]] of spec.sites.entries()){
   const deck=room===4,baseY=g.floor.height({x,z,deck}),yaw=turn*Math.PI/4;
   const o=furnishing(name,model,x,z,yaw,baseY);
   Object.assign(o,{room,area,slot,furnishing:true,deck,id:10000+g.level*1000+room*100+slot,
    kind,active:true,trap:true,type:profile[effects[kind][6]],mobile:mobile.has(model)||name==='Bodenpolierer'});
   if(model==='railcar')Object.assign(o,{railSlot:slot,type:slot===2?8:5,active:false});
   row.push(o);g.roomProps.push(o);
  }
  for(const o of row)if(!o.mobile&&o.height>.69&&o.liftY<.52&&o.railSlot==null&&
    ['shelf','desk','bin','locker','press','kiosk','glass','pole','sculpture','bench','door','vehicle','belt','fountain'].includes(o.model))g.solids.push(o);
  const [name,start,end]=spec.combo;
  row[start].follow=row[end];row[start].combo=name;
 }
 mountDevices(g);
}
// Die zwei Wurfübungen verwenden dieselben benannten Stationen und Modelle
// wie der vollständige Raum. Die Zuordnung erfolgt vor der Auswahl des Paars.
export function mountDevices(g){
 for(const [index,o] of g.props.filter(o=>o.trap).entries()){
  const [name,model]=mounts[g.level][index];
  const p=furnishing(name,model,o.x,o.z,o.mountYaw,o.y);
  // Die Aufträge referenzieren weiterhin ihr ursprüngliches Physikobjekt.
  o.mountName=name;
  g.roomMounts.push({...p,id:o.id,room:o.deck?4:o.z>g.plan.annex.start?5:o.z<g.plan.areaGate[1]?3:0,
   legacy:true,slot:-1,source:o,kind:o.trapStyle});
 }
}
const enabled=g=>!g.challenge&&g.roomInventory===g.props&&g.roomProps?.length;
const ready=o=>o?.active&&!o.spent&&!o.cooldown&&!o.moving;
const side=(o,a)=>(a.x-o.x)*Math.cos(o.yaw)-(a.z-o.z)*Math.sin(o.yaw);
const forward=(o,a)=>(a.x-o.x)*Math.sin(o.yaw)+(a.z-o.z)*Math.cos(o.yaw);
const visible=(g,p,o)=>Math.abs(p.y-o.baseY)<1.65&&g.floor.clear(p,o,.09);
export function roomTargets(g,p,reach,radius,from){
 if(!enabled(g))return [];
 return g.roomProps.filter(o=>{
  if(!ready(o))return false;
  const d=dist(p,o);
  if(d<.85||d>reach)return false;
  if(o.railSlot==null&&(!visible(g,p,o)||g.floor.elevated(p)!==o.deck&&g.floor.underpass(o)))return false;
  return openArc(g,p,o,radius,from);
 });
}
export function roomAction(g){
 if(!enabled(g))return;
 const p=g.player;
 let picked,cost=Infinity;
 for(const o of g.roomProps){
  if(o.railSlot!=null||!ready(o)||o.liftY>1.6)continue;
  const d=dist(p,o);
  if(d>2.03||d>.7&&cone(p,o)<.04||!visible(g,p,o))continue;
  const rank=d-.47*cone(p,o);
  if(rank<cost){cost=rank;picked=o;}
 }
 if(picked)return {label:picked.name+(picked.mobile?' anschieben':' benutzen'),action:'room',item:picked};
}

// Das Volumen folgt der Ausrichtung und dem Höhenversatz, auch bei schrägen
// Einrichtungsstücken. Tiefe Treffer können über niedrige Hindernisse fliegen.
export function touches(o,e){
 const y=e.y-o.baseY-o.liftY, r=e.radius||.43;
 if(y>o.height+.49||y+(e.state==='thrown'?1.22:1.68)<-.04)return false;
 const dx=Math.max(0,Math.abs(side(o,e))-o.width*.5);
 const dz=Math.max(0,Math.abs(forward(o,e))-o.depth*.5);
 return dx*dx+dz*dz<=(r+.08)**2;
}
function signOfHit(o,e){
 return Math.sign(e.vx*Math.cos(o.yaw)-e.vz*Math.sin(o.yaw))||Math.sign(side(o,e))||1;
}
function trigger(o,seconds){
 o.uses++;o.cooldown=seconds;o.flash=.48;o.motion=1;
 if(o.model==='glass'||o.model==='postcard'&&o.uses>=2||o.name==='Abfahrtstafel'||o.name==='Stromkasten')o.spent=true;
}
function impact(g,o,e,fromThrow,speed,dir,direct=false){
 const combo=e.roomSetup?.target===o&&e.roomSetup.until>=g.time;
 const aimed=fromThrow&&e.aimedId===o.id;
 let kind=o.kind, name=o.name;
 const inside=forward(o,e),clock=o.model==='clock';
 if(clock){
  // Nur der laufende Aussenkranz schneidet. Die Glasmitte federt zurück.
  const radial=Math.hypot(side(o,e),e.y+.76-o.baseY-o.liftY-o.height/2);
  if(radial<.54){kind='bounce';name='Uhrglas';}
  else if(speed<7.4||radial>1.46){kind='spin';name='Sekundenzeiger';}
  else name='Punkt 13';
 }else if(o.model==='postcard'&&(inside<0||o.uses)){kind='spin';name='Kartenregen';}
 else if(kind==='spill'&&o.uses){kind='trip';name=o.name+' · leer';}
 else if((kind==='spin'||kind==='slide')&&!direct&&Math.abs(side(o,e))<.16&&speed<8)kind='slam';
 const [power,kick,up,turn,hold,reset,style]=effects[kind];
 const wasSetup=e.roomSetup;
 e.roomSetup=null;e.caught=null;e.rag=null;e.trapTarget=null;e.relay=null;
 const canLink=!combo&&ready(o.follow)&&dist(o,o.follow)<10&&openArc(g,o,o.follow,e.radius);
 const force=clamp((speed-5)*1.04,0,15);
 const damage=combo?power+55:canLink&&e.hp>24?Math.min(power+force,22):power+force;
 const yaw=dir+turn*signOfHit(o,e);
 trigger(o,reset);
 if(combo){name=wasSetup.name;g.stats.roomCombos++;g.roomPairs.add(o.room);}
 if(!fromThrow)e.trapHistory=new Set();
 (e.trapHistory??=new Set()).add(o.id);
 e.trapChain=combo?2:1;e.trapRest=g.time+.34;
 g.stats.props++;g.stats.trapHits++;g.stats.roomHits++;
 if(fromThrow&&!e.pushed&&!combo)g.stats.throwHits++;
 const key=aimed?'aimedTrapHits':'incidentalTrapHits';
 g.stats[key]=(g.stats[key]||0)+1;
 const fresh=!g.roomHits.has(o.id);
 g.roomHits.add(o.id);
 if(g.roomPin===o)g.roomPin=null;
 // Eigener Wertungsschlüssel pro Kontakt für das Abwechslungsbonus-System.
 g.strike(e,'prop:room-'+o.id,damage,yaw,kick,hold+.64,combo?.11:.068,combo?2300:fresh?960:470);
 const kill=e.hp<=0;
 if(kill)g.stats.roomKills++;
 const d={name,kind,style,kill,combo,room:o.room,slot:o.slot,type:o.type,enemy:e.type,
  x:e.x,y:e.y+.78,z:e.z,yaw,id:o.id,aimed,fromThrow,chain:e.trapChain};
 if(kind==='freeze')e.slow=3.6;
 if(kind==='smash'||kind==='cut'||kind==='spill'||kind==='burst'||kind==='pierce'||combo){
  scatter(g,e,combo?11:7,kind==='cut'||kind==='pierce'?'steel':'panel',e);
 }
 if(!kill&&!e.boss&&canLink){
  const setup={room:o.room,source:o,target:o.follow,until:g.time+.91,name:o.combo};
  e.roomSetup=setup;g.roomLink={e,setup};
  e.caught={o,left:.94,kick,yaw,lift:up};e.vx=e.vy=e.vz=0;
  state(e,'stun',1.09);
 }else if(!e.boss){
  e.vy=up;
  if(!kill&&hold){e.caught={o,left:hold,kick,yaw,lift:up};e.vx=e.vy=e.vz=0;}
  if(kill&&(combo||clock||power>48))g.floor.show={...d,o,left:.72,duration:.72};
 }
 g.roomPrint={...d,start:g.time,cx:o.x,cz:o.z,base:o.baseY,model:o.model,robot:[5,6,9,11,15].includes(e.type)};
 g.emit('roomHit',d);
}
export function roomAt(g,e,target,history){
 if(!enabled(g))return;
 for(const o of target?[target]:g.roomProps){
  if(!o.furnishing||o.railSlot!=null||!ready(o)||history?.has(o.id))continue;
  if(Math.abs(e.x-o.x)>2.2||Math.abs(e.z-o.z)>2.2||!touches(o,e)||!g.floor.clear(e,o,.04))continue;
  if(o.deck&&e.y<o.baseY-.35||!o.deck&&g.floor.underpass(o)&&e.y>=g.floor.bridge[4]-.25)continue;
  return o;
 }
}
export function contactRoom(g,e,fromThrow){
 if(e.boss||e===g.held||e.hp<=0||e.trapRest>g.time)return false;
 const speed=Math.hypot(e.vx,e.vz),target=e.trapTarget;
 if(speed<3&&Math.abs(e.vy)<3&&!target)return false;
 const o=roomAt(g,e,target,fromThrow?e.trapHistory:null);
 if(!o)return false;
 impact(g,o,e,fromThrow,Math.hypot(speed,e.vy*.48),Math.atan2(e.vx,e.vz));
 return true;
}
export function roomFollow(g,press){
 const link=g.roomLink;
 if(!link)return false;
 const {e,setup}=link,o=setup.target;
 if(!enabled(g)||!e.hp||e===g.held||!g.enemies.includes(e)||e.roomSetup!==setup||
   e.caught?.o!==setup.source||g.time>setup.until||!ready(o)||!openArc(g,e,o,e.radius)){
  g.roomLink=null;e.roomSetup=null;return false;
 }
 if(!press||g.held)return false;
 g.roomLink=null;
 e.trapRest=0;e.chainClosed=0;e.aimedId=o.id;e.roomSetup.until=g.time+1.21;
 e.collided=new Set();launchAt(e,o);
 g.emit('throw',{yaw:angle(e,o),lock:o.type,chain:2});
 return true;
}

// Mobile Requisiten rollen gemeinsam mit ihrer Trefferfläche. Auf der Schräge
// werden sie schneller, eine massive Wand lenkt sie an der echten Kante um.
function shove(g,o,yaw){
 o.moving=1.36;o.hits=new Set();o.vx=Math.sin(yaw)*9.8;o.vz=Math.cos(yaw)*9.8;
 o.flash=.26;o.motion=1;
 g.emit('prop',{x:o.x,y:o.baseY,z:o.z,name:o.name,kind:'roll',type:o.type});
}
function stopRolling(o){
 o.moving=o.vx=o.vz=0;
 o.cooldown=Math.max(o.cooldown,1.1);
}
function runOver(g,o,dt){
 const v={x:o.x,z:o.z,y:o.baseY,radius:Math.min(.57,o.radius),vx:o.vx,vz:o.vz};
 const h=(x,z)=>ground(g.level,x,z,o.baseY);
 const dx=(h(o.x-.15,o.z)-h(o.x+.15,o.z))/.3,dz=(h(o.x,o.z-.15)-h(o.x,o.z+.15))/.3;
 v.vx+=dx*dt*10;v.vz+=dz*dt*10;
 v.x+=v.vx*dt;v.z+=v.vz*dt;
 const wall=g.floor.resolve(v,.36);
 v.y=g.floor.height(v);
 if(o.deck!==g.floor.elevated(v)&&Math.abs(v.y-o.baseY)>.3){stopRolling(o);return;}
 const contact=moveToContact(g,o,v,wall?o.yaw:Math.atan2(v.vx,v.vz));
 o.moving-=dt;
 o.x=v.x;o.z=v.z;o.baseY=g.floor.height(v);o.y=o.baseY+o.aimY;
 o.vx=v.vx*Math.exp(-dt*.94);o.vz=v.vz*Math.exp(-dt*.94);
 o.yaw=v.yaw;
 const speed=Math.hypot(o.vx,o.vz);
 for(const e of g.enemies)if(e.hp>0&&e!==g.held&&!o.hits.has(e)&&!e.caught&&touches(o,e)&&g.floor.clear(o,e,.08)){
  o.hits.add(e);impact(g,o,e,false,speed,Math.atan2(v.vx,v.vz),true);
  if(e.roomSetup||o.spent||e.boss){o.moving=0;break;}
 }
 if(wall||contact||speed<2.6||o.moving<=0)stopRolling(o);
}
export function kickFurnishing(g,o,input={}){
 if(!ready(o))return;
 const p=g.player,dir=Math.hypot(input.x||0,input.z||0)>.25?Math.atan2(input.x||0,input.z||0):
  g.target&&g.floor.clear(o,g.target,.16)?angle(o,g.target):angle(p,o);
 if(o.mobile){shove(g,o,dir);return;}
 const area=o.kind==='burst'||o.kind==='spill'||o.kind==='spark'||o.kind==='whip';
 let count=0;
 for(const e of g.enemies){
  if(!e.hp||e===g.held||e.caught||e.trapRest>g.time||!visible(g,e,o))continue;
  if(area?dist(e,o)>2.65:!touches(o,e))continue;
  impact(g,o,e,false,8,angle(o,e),true);count++;
  if(!area||o.spent)break;
 }
 if(!count){
  trigger(o,1.65);g.emit('prop',{x:o.x,y:o.y,z:o.z,name:o.name,type:o.type,kind:o.kind});
  if(o.spent)scatter(g,o,6);
  if(o.kind==='lift'||o.kind==='bounce'){impulse(p,dir,3,8);state(p,'jump');}
 }
}
export function hitFurnishing(g,p,m){
 if(!enabled(g)||m.furnitureHit||!['charged','heavy','plunge','special','finish','dash'].includes(m.name))return;
 let best,near=Infinity;
 for(const o of g.roomProps){
  if(o.railSlot!=null||!ready(o)||!o.mobile&&!['glass','crate','sign'].includes(o.model))continue;
  const d=dist(o,p);
  if(d>Math.min(2.4,m.reach+.12)||cone(p,o)<.4||d>=near||!visible(g,p,o))continue;
  best=o;near=d;
 }
 if(best){m.furnitureHit=true;kickFurnishing(g,best,g.previous);}
}
export function stepRooms(g,dt){
 if(g.challenge||g.roomInventory!==g.props)return;
 for(const m of g.roomMounts){
  const p=m.source;
  m.cooldown=p.cooldown;m.flash=p.flash;m.motion=p.trip||0;m.spent=!!p.wreck;
 }
 if(!enabled(g))return;
 if(g.roomPin?.spent)g.roomPin=null;
 deflect(g,g.player,dt);
 for(const e of g.enemies)deflect(g,e,dt);
 for(const o of g.roomProps){
  if(o.railSlot!=null)continue;
  if(o.moving)runOver(g,o,dt);
  if(o.cooldown>0)o.cooldown=Math.max(0,o.cooldown-dt);
  if(o.motion>0)o.motion=Math.max(0,o.motion-dt/.9);
  if(o.flash>0)o.flash=Math.max(0,o.flash-dt);
 }
 for(const e of g.enemies){
  if(e.hp<=0||e.boss||e.caught||e===g.held||e.trapRest>g.time)continue;
  if(e.state==='attack'&&e.rush&&Math.hypot(e.vx,e.vz)>5.5)contactRoom(g,e,false);
 }
}

// Solide Einrichtungen führen den Lauf an der tatsächlichen Vorderkante entlang.
// Der breite Gang bleibt frei, flache, überhängende und bewegliche Teile lassen
// sich überqueren. Die äussere Raumkontur hat Vorrang vor der kleinen Korrektur.
function deflect(g,a,dt){
 if(!a.hp||a.boss||a===g.held||a.caught||a.state==='thrown'||a.state==='dodge'||a.drill)return;
 for(const o of g.solids){
  if(o.spent||Math.abs(a.x-o.x)>2||Math.abs(a.z-o.z)>2||a.y>o.baseY+o.height-.19||a.y<o.baseY-.55)continue;
  const x=side(o,a),z=forward(o,a),w=o.width*.42,h=o.depth*.38,r=a.radius*.77;
  const dx=x-clamp(x,-w,w),dz=z-clamp(z,-h,h),l=Math.hypot(dx,dz);
  if(l>=r)continue;
  const across=w-Math.abs(x)<h-Math.abs(z);
  const nx=l>.001?dx/l:across?Math.sign(x)||1:0,nz=l>.001?dz/l:across?0:Math.sign(z)||1;
  const s=Math.sin(o.yaw),c=Math.cos(o.yaw);
  const u=c*nx+s*nz,v=c*nz-s*nx;
  let tangential=0;
  if(a!==g.player&&a.state==='run'){
   const turn=(g.player.x-a.x)*v-(g.player.z-a.z)*u;
   tangential=(Math.sign(turn)||a.slot||1)*dt*2.6;
  }
  const correction=Math.min(.23,r-l+.014);
  a.x+=u*correction+v*tangential;a.z+=v*correction-u*tangential;
  g.floor.resolve(a);
 }
}

// Eine ungezielte Kollision nutzt die tatsächliche Wandnormale, die in der
// Korrektur der Geschwindigkeit steckt. Ein schräger Treffer behält seinen Drall.
const surfaces=['Kachelwand','Stahlwand','Leitplanke','Schaufensterrahmen','Manegenbande','Zellenwand','Kühlwand','Studiofassade'];
export function hitStructure(g,e,vx,vz,thrown){
 if(!enabled(g)||e.boss||e===g.held||e.trapRest>g.time||e.hp<=0||e.trapTarget||
   !thrown&&!['stun','hurt','fall'].includes(e.state))return false;
 const speed=Math.hypot(vx,vz),force=Math.hypot(e.vx-vx,e.vz-vz)/(thrown?1.54:1);
 if(speed<7||force<4.6)return false;
 const pole=g.floor.near(e).find(w=>w[2]<1.72&&w[3]<1.72&&Math.hypot(w[0]-e.x,w[1]-e.z)<1.5);
 const yaw=Math.atan2(e.vx,e.vz),glancing=force<speed*.78;
 const name=pole?(glancing?'Um den Pfosten':'Stahlträger'):surfaces[g.level];
 const damage=clamp(13+2.1*force+(pole?9:0),19,55);
 e.trapRest=g.time+.46;
 if(thrown&&!e.pushed)g.stats.throwHits++;
 g.strike(e,'prop:wall',damage,yaw,glancing?10:3,.82,.06,glancing?460:270);
 e.vy=glancing?3.6:1;
 g.stats.roomHits++;
 if(!e.hp)g.stats.roomKills++;
 if(pole||!e.hp)scatter(g,e,5,'kit',e);
 g.emit('roomHit',{name,style:'press',kind:'slam',slot:0,enemy:e.type,kill:!e.hp,
  x:e.x,y:e.y+.91,z:e.z,yaw,structure:true});
 return true;
}

// Bodenplatten lösen weiterhin beim Überrollen aus. Für alle anderen Teile
// meldet die gemeinsame Kollisionsprüfung das zuerst getroffene Objekt.
export function hitWithProp(g,p,contact){
 if(!enabled(g)||p.hostile||Math.hypot(p.vx,p.vz)<3.8)return;
 const o=contact||g.roomProps.find(n=>n.height<=.16&&ready(n)&&touches(n,p));
 if(!o?.furnishing||!ready(o)||o.railSlot!=null||!g.floor.clear(p,o,.08))return;
 kickFurnishing(g,o,{x:p.vx,z:p.vz});
 p.vx*=.38;p.vz*=.38;
}
