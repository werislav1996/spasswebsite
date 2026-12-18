import {btn} from './menus.js';
import {dist} from '../combat/rules.js';
const effects={
 cut:'Schneide',lift:'Hochschleudern',crush:'Quetschen',bounce:'Rückprall',pull:'Einziehen',
 spill:'Ladung kippen',snare:'Verfangen',spin:'Herumwirbeln',wrap:'Einwickeln',slam:'Zurückstossen',
 pierce:'Aufspiessen',burst:'Druckwelle',smash:'Durchbrechen',clamp:'Einklemmen',spark:'Stromschlag',
 trip:'Aushebeln',whip:'Peitschenhieb',drag:'Mitreissen',roll:'Überrollen',slide:'Weitergleiten',freeze:'Einfrieren'
};
const n=x=>String(x+1).padStart(2,'0');
export function roomIndex(g){
 const p=g.player;
 if(g.floor.elevated(p))return 4;
 if(p.z>=g.plan.annex.start)return 5;
 if(p.z<g.plan.areaGate[1])return 3;
 const nearest=g.roomProps.filter(o=>o.room<3&&o.railSlot==null).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 return g.level===0&&p.x>8?2:nearest?.room??0;
}
function drawing(g,sites){
 const [x,X,z,Z]=g.plan.bounds;
 // Nummern mit kurzen Führungslinien, damit auch benachbarte Geräte getrennt lesbar sind.
 const occupied=[[g.player.x,g.player.z]],lines=[];
 const dots=sites.map(o=>{
  if(o.railSlot!=null&&!o.active)return '';
  const black=o.spent||o.cooldown>0;
  const mark=g.roomPin===o;
  let dx=o.x,dz=o.z;
  outer:for(let d=0;d<14;d+=.8)for(let j=0;j<24;j++){
   const a=j*Math.PI/12,u=o.x+d*Math.sin(a),v=o.z+d*Math.cos(a);
   if(u<x||u>X||v<z||v>Z||occupied.some(([a,b])=>Math.hypot(u-a,v-b)<4.56))continue;
   dx=u;dz=v;break outer;
  }
  occupied.push([dx,dz]);
  if(dx!==o.x||dz!==o.z)lines.push('<path stroke="#555" stroke-width=".19" d="M'+o.x+' '+o.z+'L'+dx+' '+dz+'"/><circle r=".44" cx="'+o.x+'" cy="'+o.z+'"/>');
  return '<g transform="translate('+dx+' '+dz+')" fill="'+(mark?'#d50000':black?'#777':'#101010')+'"><circle r="2.08" stroke="white" stroke-width=".18"/><text fill="white" y=".76" font-family="Arial,sans-serif" text-anchor="middle" font-size="2.14" font-weight="900">'+n(o.slot)+'</text></g>';
 }).join('');
 const [a,b,c,d]=g.floor.bridge,p=g.player;
 const rect=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
 const line=g.plan.outline.map(a=>a.join(',')).join(' ');
 return `<svg class="room-map" viewBox="${x-2} ${z-2} ${X-x+4} ${Z-z+4}" aria-label="Standort und Nummern der Einrichtungen" role="img">
  <defs><clipPath id="umriss"><polygon points="${line}"/></clipPath></defs>
  <polygon points="${line}" fill="#fffdf6" stroke="#131313" stroke-width=".7"/>
  <g clip-path="url(#umriss)" fill="#c2c1bc">
  ${g.floor.walls.map(([x,z,w,h])=>rect(x-w/2,z-h/2,w,h)).join('')}
  <g fill="none" stroke="#878780" stroke-width=".29" stroke-dasharray=".85 .6">${rect(a,c,b-a,d-c)}</g>
  ${g.railway?'<path d="M11.8 12.5V'+z+'M13.2 12.5V'+z+'" stroke="#444" stroke-width=".29"/>':''}
  ${g.floor.open?'':'<g fill="#353535">'+rect(g.plan.areaGate[0]-g.plan.areaGate[2]/2,g.plan.areaGate[1]-.45,g.plan.areaGate[2],.9)+'</g>'}
  </g>${lines.join('')}${dots}
  <g transform="translate(${p.x} ${p.z}) rotate(${-p.yaw*180/Math.PI})"><path d="M0 2.35 L-1.44 -1.4 L0 -.9 L1.44 -1.4Z" fill="#df0000" stroke="#fff" stroke-width=".3"/></g>
 </svg>`;
}
export function roomGuide(g,room){
 const desc=g.roomPlan[room],sites=g.roomProps.filter(o=>o.room===room);
 const [name,first,next]=desc.combo,finished=g.roomPairs.has(room);
 const nav=g.roomPlan.map((r,i)=>btn('rooms',n(i)+' '+r.title,i,i===room?'primary':'')).join('');
 const card=o=>{
  const found=g.roomHits.has(o.id),selected=g.roomPin===o;
  const action=o.spent?'Verbraucht':o.railSlot!=null&&!o.active?'Fahrphase abwarten':o.cooldown>0?'Erholt sich':
   o.railSlot===1?'Beim Halt':o.railSlot===2?'Hoher Wurf':o.railSlot===11?'Seitlicher Treffer':o.model==='clock'?'Sägekranz':effects[o.kind];
  return btn('roomPin','<small>'+n(o.slot)+'</small><span>'+o.name+'<em>'+action+'</em></span><b>'+(selected?'◆':found?'✓':'')+'</b>',o.id,selected?'primary':'',o.spent);
 };
 const sections=desc.places.map((where,i)=>'<section><h3>'+where+'</h3>'+sites.filter(o=>o.area===i).map(card).join('')+'</section>').join('');
 const count=sites.filter(o=>g.roomHits.has(o.id)).length+Number(finished);
 return `<article class="room-guide">
 <header><div><small>${g.plan.name} · ${count} / ${sites.length+1} entdeckt</small><h2>${desc.title}</h2></div>
 <div>${btn('pause','Zurück')}${btn('play','Fortsetzen','','primary')}</div></header>
 <nav>${nav}</nav>
 <div class="room-body"><div class="room-plan">${drawing(g,sites)}<p>▲ Du &nbsp; ◆ Markiert &nbsp; ✓ Getroffen</p></div>
 <div><div class="room-pair"><b>${finished?'✓ ':''}${name}</b><br>${sites[first].name} → ${sites[next].name}<p>Triff zuerst das linke Ziel. Wenn der Gegner überlebt und der Pfeil erscheint, drücke nochmals Greifen.</p></div>
 <div class="room-spots">${sections}</div>
 <p>Ein Ziel auswählen, um es im Kampf zu markieren. Erneut wählen hebt die Markierung auf. Beim Tragen hat ein erreichbares markiertes Ziel Vorrang. Mit der Zieltaste wechselst du frei.</p></div></div>
 </article>`;
}
