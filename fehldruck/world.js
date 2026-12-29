import {waermeVisier} from './swiss-waerme.js'
import {einrichtungBild} from './world-einrichtung.js';
import {nachtschicht} from './world-nachtschicht.js'
import {annahme} from './world-annahme.js'
import {staffWing} from './world-personal.js'
import {serviceWing} from './world-nebenwege.js';
import {emergency} from './nebenwege.js';
import {lightFittings,windowPiece} from './world-damage.js';
import {lamps,solids,ramps,decks,gateLift,rails,machineClock} from './layout.js';
import {waffenlicht,pressKit,black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js';
import {printing} from './world-print.js';
import {furnish} from './world-props.js';
import {street} from './world-street.js';
const T=globalThis.THREE,P=Math.PI,R=P/2;

export function buildWorld(scene){
  const k=pressKit(scene), prints=printing(k), moving=[];
  const {box,cyl,halo,wire,flat,quad,shade,sign,poster,begin,end,finish,random,uniforms}=k;
  scene.background=new T.Color(0xb2b3ae);
  const lightSky=new T.HemisphereLight(0xfffcf0,0x9b9aa4,1.69);
  const key=new T.DirectionalLight(0xfffbed,2.12);key.position.set(-7,13,5);
  scene.add(lightSky,key);
  function fadeGroup(group,name,seconds,apply){
    let q=null,prev=0;
    moving.push((s,dt)=>{
      const v=+!!s.flags[name];
      if(q===null || prev>s.t || dt===0 && !s.t) q=v;
      else q+=Math.sign(v-q)*Math.min(Math.abs(v-q),Math.max(0,dt)/seconds);
      prev=s.t;apply(group,q*q*(3-2*q),s);
    });
  }
  function stripe(x,y,z,w,h,d,c=red){box(x,y,z,w,h,d,c,11);}
  function wall(o) {
    const {x,y,z,w,h,d,kind:a,gate}=o,lo=y-h/2,hi=y+h/2,wide=w>d,L=wide?w:d;
    const segment=(tx,ty,len,height,depth,c,mode=0,offset=0)=>{
      if(wide)box(x+tx,ty,z+offset,len,height,depth,c,mode);
      else box(x+offset,ty,z+tx,depth,height,len,c,mode);
    };
    if (a==='gate') {
      const group=begin(x,lo,z);group.name='gate-'+gate;
      if (gate==='ted'){
        segment(0,lo+.2,L,.4,.18,slate);
        for(let i=-L/2;i<=L/2;i+=.21)segment(i,y,.07,h,.085,black);
        for(const i of [-.46,.04,.46]) segment(0,y+i*h,L,.097,.12,steel);
        segment(0,y,.86,.45,.19,charcoal);
      } else if(gate==='dispatch'){
        segment(0,y,L,h,.183,slate,6);
        for(let i=0;i<13;i++){
          const yy=lo+.188+i*.38;
          segment(0,yy,L-.123,.315,.204,i===6||i===7?ox:charcoal);
          segment(0,yy-.165,L-.117,.035,.235,steel);
        }
        segment(0,lo+.236,L,.36,.255,paper,11);
        segment(0,hi-.233,L,.31,.251,paper,11);
        for(const j of [-1,1])sign('VERSAND  /  GESPERRT',x+j*.122,y+.155,z,4.45,.554,R*j,white,ox);
      } else {
        segment(0,y,L,h,.205,gate==='plate'||gate==='lock'?light:steel,6);
        segment(0,y+.24,L,.27,.218,gate==='plate'?petrol:red);
        segment(0,lo+.13,L,.26,.23,paper,11);
      }
      end();
      moving.push(s=>{const v=gateLift(s,gate);group.position.y=lo+v*h;group.visible=v<.994;});
      for(const i of [-1,1])segment(i*(L/2-.018),y,.17,h,.57,black);
      if(gate==='dispatch')dispatchControl(k,moving);
      return true;
    }
    if (['glass','frost','wire'].includes(a)){
      const wire=a==='wire',frost=a==='frost';
      const N=Math.max(1,Math.round(L/(wire?3:2.45)));
      segment(0,y,L,h,.048,wire?black:frost?paper:light,wire?10:frost?9:8);
      for(let i=0;i<=N;i++)segment(i*L/N-L/2,y,.087,h,.145,black);
      for(const dy of [.04,h-.04,h*.53])segment(0,lo+dy,L,.078,.15,black);
      if(!wire){
        segment(0,lo+.96,L,.079,.166,x===64?red:paper);
        if(frost)segment(0,lo+.41,L,.82,.16,slate,6);
      }
      return true;
    }
    if(a==='skew')return true;
    if(!['brick','partition','plaster','lintel'].includes(a))return false;
    let color=a==='brick'?0x8b8078:a==='plaster'?light:a==='partition'?0xa29c90:charcoal;
    if(a==='brick'&&z===32)color=0x756963;
    box(x,y,z,w,h,d,color,a==='brick'?2:a==='partition'?17:a==='plaster'?3:0);
    const deep=(wide?d:w)+.04;
    segment(0,lo+.15,L,.3,deep,black);
    segment(0,hi-.135,L,.27,deep,charcoal);
    if(h>2.3) {
      segment(0,lo+1.08,L,.087,deep,slate);
      if(a==='brick'){
        segment(0,lo+1.18,L,.053,deep+.01,light);
        for(let i=-L*.5+1;i<L*.5;i+=7)segment(i,y,.29,h,deep+.29,slate);
      } else {
        segment(0,lo+1.19,L,.104,deep+.02,a==='partition'?charcoal:ox);
      }
      if(h>7)segment(0,lo+4.98,L,.24,deep+.13,charcoal);
    }
    return true;
  }
  // Querschnitte und tragende Teile
  box(52,-.175,75,104,.35,18,0x3e4044,4);
  box(19,-.175,49,30,.35,34,0x56585c,4);
  box(34,-.175,18,60,.35,28,steel,5);
  box(49,-.175,49,30,.35,34,0x76777a,5);
  box(82,-.175,56,36,.35,20,light,5);
  // Leseplatz des Korrektors und Austritt auf die technische Galerie.
  sign('02  /  MASCHINENWARTE',54.25,8.27,36.173,4.66,.61,0,paper,ox);
  box(54.24,7.82,36.22,2.78,.073,.16,light);
  box(54.24,5.013,36.47,2.8,.023,.3,ox,11);
  sign('KORREKTURABZUG',54.38,7.15,32.235,2.96,.48,0,white,petrol);
  for(const [a,b,c,d,h] of decks){
    box((a+b)/2,h-.12,(c+d)/2,b-a,.24,d-c,a===64?0xbcb9ae:steel,a===64?3:7);
    if(a!==64)for(const z of [c+.07,d-.07])box((a+b)/2,h-.21,z,b-a,.37,.135,black);
  }
  for(const [a,b,c,d] of [[4,64,4,32],[64,100,4,46],[34,64,32,66],[64,100,46,66]]) {
    box((a+b)/2,10.24,(c+d)/2,b-a,.48,d-c,a===64&&c===4?steel:charcoal,6);
    for(let x=a+2;x<b;x+=6){
      box(x,9.68,(c+d)/2,.26,.65,d-c,slate);
      box(x,9.35,(c+d)/2,.46,.07,d-c,black);
      if(a!==64||c!==4)for(let z=c;z<d-4;z+=4)wire(x,9.3,z,x,8.49,z+2,.09,light,'beam');
    }
    for(let z=c+3;z<d;z+=7.3){
      box((a+b)/2,8.44,z,b-a,.12,.19,steel);
      for(let x=a+4;x<b;x+=10){
        box(x,8.26,z,3.62,.21,.58,black);
        if(!lamps.some(b=>b.x===x&&Math.abs(b.z-z)<.001))box(x,8.12,z,3.47,.11,.53,white,12);
        for(const f of [-1,1])box(x+f*1.34,8.84,z,.033,1.25,.033,slate);
      }
    }
    for(const i of [0,1,2])cyl((a+b)/2,8.99,c+1+i*.47,.35,b-a,.35,i===0?ox:i===1?steel:black,0,0,0,R);
  }
  annahme(k,solids,scene,moving);
  lightFittings(k,moving);
  for(const o of solids) {
    if(o.kind==='botenstand'||einrichtungBild(k,o,moving)||windowPiece(k,o,moving))continue;
    if(o.h>1.0&&o.y-o.h/2<5.05&&o.kind!=='gate'&&!o.gate&&!o.requires&&o.kind!=='skew')
      shade(o.x,o.y-o.h/2,o.z,o.w+.96,o.d+.91);
    wall(o);
  }
  box(82,7.475,21,2.86,4.95,.1,light,8,0,P/4);
  for(const h of [5.15,6.04,9.72])box(82,h,21,2.87,.11,.14,black,0,0,P/4);
  stairwork(k,ramps,rails);
  for(const [x,z,w] of [[41,16.12,2],[52.2,39.88,2.4],[31.1,19.88,2.41]]){
    flat(x,5.012,z,w,.235,paper,11);
    for(const side of [-1,1])box(x+side*w*.5,5.85,z,.116,.33,.119,paper,11);
  }
  for(const i of [-1,1])box(31+i*.46,2.61,20.13,.086,5.2,.086,petrol);
  for(let i=0;i<15;i++)box(31,i*.34+.2,20.13,.89,.06,.087,light);
  halo(29,2.51,26,.86,.86,.86,petrol,12);
  wire(29,2.88,26,29,8.37,26,.045,black);
  halo(31,8.1,20,.82,.82,.82,petrol,12);
  wire(31,8.4,20,31,9.78,20,.082,black);
  for(const side of [-1,1]){
    sign('09  /  WARTUNG',76,8.54,32+side*.212,2.98,.47,side<0?P:0,white,ox);
    box(74.17,6.33,32+side*.25,.34,.46,.12,black);
    for(let i=0;i<9;i++)box(74.09+i%3*.08,6.23+Math.floor(i/3)*.085,32+side*.32,.047,.052,.03,light);
    const led=begin(74.17,6.47,32+side*.32);box(74.17,6.47,32+side*.32,.216,.045,.03,petrol);end();
    moving.push(s=>{led.visible=!!s.flags.service;});
  }
  sign('HAKEN',29,3.25,26.02,1.6,.36,0,black,petrol);
  street(k,prints,moving,fadeGroup,scene);
  furnish(k,prints,moving,fadeGroup);
  serviceWing(k,moving);
  nachtschicht(k,moving);
  const surveillance=staffWing(k,moving,scene)
  finish();
  return {surveillance,update(s,dt=0,options={}) {
    const f=s.flags||{};
    const phase=machineClock(s);
    uniforms.lampe.value=waffenlicht(s);uniforms.infrarot.value=+waermeVisier(s);uniforms.tick.value=phase;
    uniforms.blackout.value=+!!f.power;
    uniforms.staff.value.set(+!!f.staffDark,+!!f.staffLamp);
    // Gleiches Nachlassen an den Figuren im direkten Umfeld der Leuchte.
    uniforms.circuits.value.set(s.damage?.stromNord?1:0,s.damage?.stromSued?1:0);
    let shadow=emergency(s,s.p)||f.power&&s.p.x>64&&s.p.z<32?.48:0;
    for(const b of lamps)if(s.damage?.[b.damageId]?.level){
      const r=Math.hypot(s.p.x-b.x,s.p.z-b.z)/b.radius;
      if(r<1)shadow=Math.max(shadow,.48*(1-r*r));
    }
    lightSky.intensity=1.69*(1-shadow);key.intensity=2.12*(1-shadow);
    for(const advance of moving)advance(s,dt,phase,options);
  }};
}

// Kabelrinne vom Hängeschalter der Galerie bis zum Rolltor. Die Ampel
// benutzt den wirklichen Torhub und bleibt bei belegter Schwelle auf Rot.
function dispatchControl(k,moving){
  const {box,wire,cyl,begin,end,quad,flat}=k;
  const route=[[53.42,7.88,34.72],[53.42,8.94,34.72],[53.42,8.94,39.32],[62.91,8.94,39.32],[62.91,8.94,50.82],[62.91,6.21,50.82],[63.65,6.21,50.82],[63.65,6.21,54.5]];
  for(let i=1;i<route.length;i++){
    const [x,y,z]=route[i-1],[a,b,c]=route[i];
    wire(x,y,z,a,b,c,.154,black,'beam');
    wire(x,y-.077,z+.066,a,b-.077,c+.066,.062,red);
    box(x,y,z,.234,.211,.239,steel);
  }
  box(53.42,7.876,34.72,.511,.411,.407,ox);
  cyl(53.42,7.745,34.72,.306,.631,.306,black,0,0,0,R);
  for(const f of [-1,1]){
    box(64+f*.262,5.105,54.5,.406,.286,5.484,black);
    for(const z of [51.837,57.163]){
      box(64+f*.252,2.513,z,.286,4.93,.351,slate,6);
      box(64+f*.409,.855,z,.042,1.601,.279,paper,11);
      box(64+f*.415,3.502,z,.06,.878,.299,black);
    }
    box(64+f*.39,5.894,54.5,.226,.659,.737,black);
  }
  const lamp=(pass,warning)=>{
    const g=begin(64,0,54.5);g.name=pass?'Freigabe Versand':'Sperre Versand';
    for(const f of [-1,1]){
      const col=pass?petrol:red;
      for(const z of [51.837,57.163]){
        const y=pass?3.714:3.308;
        cyl(64+f*.481,y,z,.243,.121,.243,col,12,0,0,R);
        quad(64+f*.556,y,z,.866,.797,1,col,13,0,f*R);
      }
      if(warning){
        cyl(64+f*.515,5.891,54.5,.53,.166,.53,red,12,0,0,R);
        quad(64+f*.628,5.891,54.5,1.793,1.79,1,red,13,0,f*R);
        flat(64+f*.812,.022,54.5,3.12,5.04,red,13);
      }
    }
    end();return g;
  };
  const stop=lamp(false,true),go=lamp(true,false);
  moving.push(s=>{
    const lift=gateLift(s,'dispatch');
    stop.visible=lift<.993||!!s.flags.swap&&!s.flags.bossDead;
    go.visible=!stop.visible;
  });
}

export function stairwork({box,wire},ramps,rails,unterseite=false){
  for(const [x0,x1,z0,z1,axis,start,finish,stufen] of ramps){
    const horizontal=axis==='x',n=stufen??Math.round(Math.abs(finish-start)*5.6),dx=x1-x0,dz=z1-z0;
    if(unterseite){
      const l=horizontal?dx:dz,dy=finish-start;
      box((x0+x1)/2,(start+finish)/2-.214,(z0+z1)/2,(horizontal?dz:dx)-.035,.18,Math.hypot(l,dy),slate,17,-Math.atan2(dy,l),horizontal?Math.PI/2:0);
    }
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,h=start+(finish-start)*t;
      const x=x0+dx*(horizontal?t:.5),z=z0+dz*(horizontal?.5:t);
      box(x,h-.09,z,horizontal?dx/n:dx,.19,horizontal?dz:dz/n,light,7);
      box(x,h-.035,z,horizontal?dx/n+.014:dx+.02,.046,horizontal?dz+.02:dz/n+.014,charcoal);
      if(i%5===0) box(x,h-.003,z,horizontal?.07:dx,.012,horizontal?dz:.07,paper);
    }
    for(const side of [0,1]){
      const x=x0+dx*(horizontal?0:side),z=z0+dz*(horizontal?side:0);
      const xx=x+(horizontal?dx:0),zz=z+(horizontal?0:dz);
      wire(x,start-.18,z,xx,finish-.18,zz,.23,black,'beam');
      wire(x,start+1.02,z,xx,finish+1.02,zz,.081,red);
      for(let i=0;i<=n;i+=4)box(x+(xx-x)*i/n,start+.42+(finish-start)*i/n,z+(zz-z)*i/n,.059,1.17,.059,black);
    }
  }
  function rail(x,z,xx,zz,h=5) {
    const count=Math.ceil(Math.hypot(xx-x,zz-z)/2.1);
    for(let i=0;i<=count;i++) box(x+(xx-x)*i/count,h+.48,z+(zz-z)*i/count,.073,1.04,.073,black);
    wire(x,h+.98,z,xx,h+.98,zz,.083,red);
    wire(x,h+.43,z,xx,h+.43,zz,.045,steel);
    wire(x,h+.057,z,xx,h+.057,zz,.11,charcoal,'beam');
  }
  for(const line of rails)rail(...line);
}
