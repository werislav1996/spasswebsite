import {boundaries} from './footprints.js';
import {ground} from './data.js';

const shops=['KATZ & TEUER','FISCH TECH','MIEZ 2000','GLASHAUS','PFOTENFREI','KASSE 13'];
const pi=Math.PI;
// Die z-Achse eines Fassadenteils zeigt immer nach innen. Seine Aussenfläche
// liegt an der Kollisionslinie. Die Kamera kann bei kleinen Abständen eine
// einzelne hohe Front ausblenden, ohne gleichzeitig den Raum zu öffnen.
export function frontage(stage,index){
  const [height,tone]=[[7.85,168],[8.7,53],[1.1,222],[10,15],[2.2,0],[8.4,106],[8.4,28],[1.19,11]][index];
  let serial=0;
  for(const e of boundaries[index]){
    if(!index&&e.z===-32&&e.x===10.4&&e.x2===14.6)continue; // Nordportal
    const b=stage.batch(),yaw=-Math.atan2(e.dz,e.dx);
    const count=Math.ceil(e.len/[3.6,4.3,2.45,5.8,2.2,3.9,4.8,4.7][index]),span=e.len/count;
    for(let j=0;j<count;j++,serial++){
      const t=(j+.5)/count,x=e.x+t*e.dx,z=e.z+t*e.dz;
      const X=(u,d)=>x+e.nz*u+e.nx*d,Z=(u,d)=>z-e.nx*u+e.nz*d;
      const box=(v,u,y,d,w,h,depth,angle=0)=>b.box(v,X(u,d),y,Z(u,d),w,h,depth,0,yaw,angle);
      const label=(title,y,w,h,reverse)=>b.label(title,X(0,.071),y,Z(0,.071),w,h,yaw,reverse);
      const base=ground(index,x,z),top=base+height;
      const ledge=index===2||index===4||index===7;
      const ridge=ledge?top:height;
      const post=span*.5-.072;
      box(0,0,(ridge-1.8)/2,-.24,span+.07,ridge+1.8,.47);
      box(tone,0,(ridge-.92)/2,-.063,span-.023,ridge+.76,.135);
      box(0,0,ridge-.057,0,span+.08,.134,.19);
      box(0,-post,(base+ridge)/2,.012,.115,ridge-base+.14,.114);
      if(span<.6)continue;
      if(index===0){
        // Geteilte Fliesenwand mit Fensterband und Schläuchen unter der Decke.
        box(246,0,base+1.21,.006,span-.04,2.18,.024);
        for(let n=0;n<3;n++)box(104,0,base+.66+n*.57,.022,span-.04,.026,.016);
        for(let u=-post+.8;u<post;u+=.8)box(119,u,base+1.24,.024,.021,2.24,.027);
        box('red',0,base+1.47,.042,span,.14,.043);
        box(0,0,4.49,.006,span-.21,2.49,.048);
        for(const s of [-1,1])box(serial%4===1?137:239,s*span*.22,4.68,.04,span*.39,1.79,.039);
        if(serial%3===2&&span>2.75)label('ZÜRICH   HB',3.33,span*.91,.68,false);
        box(0,0,6.78,0,span+.03,.21,.21);
      }else if(index===1){
        box(221,0,5.55,.011,span-.21,3.99,.06);
        for(const u of [-.25,0,.25])box(0,u*span,5.55,.053,.08,4.27,.07);
        box(0,0,5.41,.056,span,.095,.08);
        box(16,0,base+1.23,.011,span,.52,.044);
        for(let u=-post+.36;u<post-.08;u+=.65)box(235,u,base+1.23,.04,.22,.58,.056,.52);
        box(0,0,7.92,.012,span,.21,.15);
      }else if(index===2){
        box(0,0,base+.57,.017,span,.27,.137);
        box(239,0,base+.61,.073,span-.14,.083,.053);
        box(serial%2?'red':0,-post,base+1.02,.074,.17,.23,.08);
        if(serial%5===1){
          box(0,0,base+3.3,-.19,.153,6.61,.176);
          b.box(0,X(0,.78),base+6.57,Z(0,.78),.14,.12,2.13,0,yaw);
          b.box(0,X(0,1.37),base+6.43,Z(0,1.37),.43,.24,1.12,0,yaw);
          b.box(255,X(0,1.37),base+6.31,Z(0,1.37),.29,.038,.96,0,yaw);
        }
      }else if(index===3){
        box(241,0,4.79,.012,span-.28,8.21,.07);
        for(const y of [2.3,6.93]){
          for(const s of [-1,1])box(0,span*.26*s,y,.059,.083,3.98,.063);
          box(0,0,y+.15,.065,span,.064,.051);
        }
        box(0,0,5.53,.058,span,1.03,.08);
        if(span>2.65)label(shops[serial%6],4.36,span-.31,.96,serial%3?'red':false);
        box(0,0,5.88,.22,span,.18,.47);
        box(0,0,6.78,.38,span,.078,.11);
        for(const u of [-.39,0,.39])box(0,span*u,6.37,.38,.057,.85,.055);
      }else if(index===4){
        for(const u of [-.36,0,.36]){
          box(serial%3&&u!==0?245:'red',u*span,base+1.1,.016,span*.16,2.12,.064);
        }
        box(255,0,base+1.68,.041,span,.069,.055);
        if(serial%4===1){
          b.cone(serial%3?'red':239,X(0,-2.14),top+1.52,Z(0,-2.14),4.54,3.48,4.54);
          b.ball(0,X(0,-2.14),top+3.34,Z(0,-2.14),.42,.42,.42);
        }
      }else if(index===5){
        for(const y of [2.23,6.26]){
          box(0,0,y,.01,span-.24,3.41,.054);
          for(let u=-post+.32;u<post-.18;u+=.45)box(207,u,y,.051,.086,3.41,.072);
          box(230,0,y+.02,.067,span-.16,.12,.091);
        }
        box(0,0,4.26,.27,span,.17,.64);
        box(0,0,5.18,.51,span,.105,.087);
        for(const u of [-.43,0,.43])box(0,span*u,4.75,.51,.061,.86,.062);
      }else if(index===6){
        const drum=X(0,-1.79),depth=Z(0,-1.79);
        // Silowand mit aufgesetzten Behältern, Füllstand und Steigrohren.
        if(span>2.7){
          b.cyl(199,drum,5.65,depth,3.33,11.92,3.33);
          b.cyl('red',drum,9.4,depth,3.38,1.49,3.38);
          b.cyl(0,drum,11.57,depth,3.42,.28,3.42);
        }
        box(231,0,4.53,.017,span-.37,6.6,.05);
        box('red',0,5.67,.064,span-.26,1.54,.06);
        if(span>2.43&&serial%3===2)label('TED',5.67,2.34,1.17,'red');
        for(const s of [-1,1])box(0,s*span*.42,4.62,.054,.13,7.29,.087);
        for(const h of [2.3,7.51])box(0,0,h,.056,span,.118,.067);
      }else{
        box(251,0,base+.88,.023,span,.095,.084);
        box(0,0,base+3.54,-.121,.108,7.11,.137);
        box(0,0,base+7.03,-.105,span+.05,.17,.21);
        box(197,0,base+1.56,-.068,span,.11,.113);
        if(serial%3===0)box('red',0,base+6.86,-.08,span*.87,.094,.12);
      }
    }
    // Schräge Fronten haben grosse rechteckige Hüllkörper. Der reale
    // Kamerapunkt und die Wandnormale geben auch direkt in der Ecke eine
    // eindeutige Seite, sowohl für das Blech als auch für die Druckschilder.
    for(const mesh of b.done().children){
      mesh.onBeforeRender=(_,scene,camera,geometry)=>{
        const x=camera.position.x-e.x,z=camera.position.z-e.z;
        const depth=x*e.nx+z*e.nz,along=x*e.nz-z*e.nx;
        const outside=depth<.21&&depth>-8&&along>-4&&along<e.len+4;
        geometry.setDrawRange(0,outside?0:Infinity);
      };
    }
  }
}
