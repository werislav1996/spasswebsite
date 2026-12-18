import {ground} from './data.js';
const P=Math.PI;

// Jede Maschine erhält eine zweite Bühnenfassung. Die Kulissen folgen der
// Simulation und erzeugen selbst keine unsichtbaren Treffer oder Hindernisse.
function backstage(stage,index,l){
  const [x,z]=l.gate, back=l.bounds[2]+.85;
  const y=ground(index,x,back);
  const panel=stage.batch(stage.root,[x,y,back]),parts=[];
  const child=(a,b,c=0)=>{
    const part=stage.batch(panel.group,[a,b,c]);
    parts.push(part);return part;
  };
  const {box,cyl,ball,ring,label}=panel;
  let animate=()=>{};
  switch(index){
    case 0:{
      // Ein letztes ausserplanmässiges Tram fährt quer in die Halle.
      box(0,0,2.28,0,15.4,4.53,.54);box(236,0,2.36,.31,15.1,4.18,.17);
      box('red',0,.93,.42,15.08,.82,.12);
      for(const s of [-1,1])for(const a of [2.6,4.6,6.6]){
        box(0,s*a,2.76,.48,1.85,2.14,.18);box(145,s*a,2.78,.59,1.64,1.9,.069);
        box(249,s*a,3.17,.65,1.29,.085,.06,0,0,.28);
        cyl(0,s*a,.32,0,.78,.66,.78,P/2);
      }
      box(0,0,2.17,.51,3.02,3.72,.07);
      label('13    SCHLUSSKONTROLLE',0,4.51,.49,7.33,1.02,0,true);
      const doors=[-1,1].map(s=>{
        const door=child(.71*s,2.1,.67);
        door.box(233,0,0,0,1.42,3.72,.16);door.box(0,0,.55,.1,1.18,2.13,.12);
        door.box('red',0,-1.16,.11,1.41,.82,.13);return door.group;
      });
      animate=(t,k,beat)=>{
        panel.group.position.x=x+(1-k)*-24+.32*Math.sin(t);
        for(const [j,door] of doors.entries())door.position.x=(j?1:-1)*(.74+1.35*beat);
      };break;
    }
    case 1:{
      // Werkkran mit zwei gegenläufigen Zahnrädern.
      box(0,0,4.88,0,17,.82,.53);
      for(let i=-12;i<=12;i++)box(238,i*.66,4.88,.28,.26,.82,.09,0,0,.49);
      const wheels=[-1,1].map(s=>{
        const gear=child(s*4.54,2.49,.35);
        gear.cyl(12,0,0,0,4.1,.32,4.1,P/2);gear.ring(249,0,0,.21,3.23,3.23,1.1);
        gear.cyl('red',0,0,.25,1.41,.33,1.41,P/2);
        for(let k=0;k<12;k++)gear.box(0,2.15*Math.sin(k*P/6),2.15*Math.cos(k*P/6),0,.61,.61,.29,0,0,-k*P/6);
        return gear.group;
      });
      const grab=child(0,2.7,.46);
      grab.box(0,0,2.1,0,.21,4.2,.28);grab.box('red',0,0,0,3.77,.89,.71);
      for(const s of [-1,1])grab.box(0,1.45*s,-.85,0,.56,1.79,.66,0,0,-s*.45);
      animate=(t,k,beat)=>{wheels[0].rotation.z=t;wheels[1].rotation.z=-t;
        grab.group.position.y=3.78-1.64*beat;grab.group.position.x=Math.sin(t*1.54);
        panel.group.position.y=y+(1-k)*6;};break;
    }
    case 2:{
      // Umleitung mit Wechselpfeilen und wechselnden Sperrarmen.
      box(0,0,2.86,0,16.94,3.14,.36);box(237,0,2.86,.23,16.76,2.95,.094);
      box(0,0,2.86,.29,16.57,2.79,.064);
      label('A1    GESPERRT',0,2.83,.35,5.7,1.87,0,'red');
      const bars=[-1,1].map(s=>{
        const bar=child(7.4*s,.9,.45);
        bar.box(238,-2.6*s,0,0,5.34,.49,.17);
        for(let k=0;k<7;k++)bar.box('red',-(k+.5)*.75*s,0,0,.35,.52,.18,0,0,.48);
        for(let j=0;j<3;j++)for(const n of [-1,1])box('red',(4+j*1.48)*s,2.91+.48*n,.39,.57,1.39,.16,0,0,s*n*.65);
        return bar.group;
      });
      animate=(t,k,beat)=>{
        panel.group.position.y=y-4.52*(1-k);bars[0].rotation.z=beat*.67;bars[1].rotation.z=-beat*.67;
      };break;
    }
    case 3:{
      // Zwei übergrosse Kassenbons rollen an der Rückwand herunter.
      box(0,0,4.77,0,15,.6,.74);
      const receipts=[-1,1].map(s=>{
        const sheet=child(s*3.61,4.48,.12);
        sheet.box(0,0,-2.06,0,5.95,4.22,.12);sheet.box(255,0,-2.06,.08,5.83,4.13,.12);
        sheet.label(s<0?'ALLES MUSS RAUS':'−99 %',0,-.94,.16,5.18,1.17,0,'red');
        for(let i=0;i<7;i++)sheet.box(0,0,-1.85-i*.18,.16,4.93-i%3*.25,.072,.039);
        for(let i=-12;i<13;i++)sheet.box(0,.18*i,-3.62,.16,i%3?.067:.135,.57,.031);
        return sheet.group;
      });
      animate=(t,k)=>{receipts.forEach((sheet,i)=>{sheet.scale.y=.12+k*(.8+.08*Math.sin(t*2+i));sheet.rotation.z=.06*Math.sin(2*t+i);});};break;
    }
    case 4:{
      // Der Zirkusvorhang verwandelt sich in ein grinsendes Maul.
      ball(0,0,3.14,0,13.3,6.6,.46);ball(239,0,3.12,.21,12.81,6.11,.36);
      for(const s of [-1,1]){
        ball(0,2.47*s,4.48,.51,2.64,2.12,.19);ball(252,2.25*s,4.46,.65,.89,.96,.18);
        box(0,s*2.63,5.42,.63,3.26,.39,.18,0,0,s*.27);
      }
      ball('red',0,3.47,.82,1.93,1.87,.86);box(0,0,1.76,.45,7.76,2.38,.26);
      const teeth=[-1,1].map(s=>{
        const row=child(0,1.66,.66);
        for(let k=-5;k<=5;k++)row.cone(255,k*.68,0,0,.74,.81,.3,s>0?P:0);
        return row.group;
      });
      animate=(t,k,beat)=>{
        panel.group.position.y=y-6.1*(1-k)+.18*Math.sin(3*t);
        teeth[0].position.y=1.75-.85+.51*beat;teeth[1].position.y=1.75+.85-.51*beat;
      };break;
    }
    case 5:{
      // Die Zellengitter fallen, der Suchscheinwerfer schwenkt über die Wand.
      for(let j=-9;j<10;j++)box(0,j*.74,2.69,0,.21,5.24,.26);
      for(const v of [.35,2.5,5.11])box(8,0,v,0,14.35,.34,.28);
      label('SPERRSTUNDE',0,4.29,.18,7.53,1.27,0,'red');
      const lamp=child(0,2.18,.38);
      lamp.cyl(252,0,0,0,3.35,.12,3.35,P/2);lamp.ring(0,0,0,.09,3.02,3.02,1.09);
      lamp.box('red',0,0,.14,.1,2.9,.045);lamp.box('red',0,0,.14,2.9,.1,.045);
      animate=(t,k)=>{panel.group.position.y=y+(1-k)*6.2;lamp.group.position.x=Math.sin(t*1.37)*5.2;};break;
    }
    case 6:{
      // Dose um Dose an der zweiten Abfülllinie.
      box(0,0,.68,0,15,.62,.67);box(235,0,1.04,0,14.81,.11,.69);
      const tins=[];
      for(let j=0;j<5;j++){
        const tin=child(0,2.77,.19);
        tin.cyl(246,0,0,0,2.31,3.24,2.31);tin.cyl('red',0,0,0,2.38,1.73,2.38);
        for(const s of [-1,1])tin.cyl(0,0,s*1.55,0,2.46,.23,2.46);
        tin.label('TED',0,0,1.2,1.89,1.04,0,'red');
        tins.push(tin.group);
      }
      animate=(t,k)=>{panel.group.position.y=y-4.17*(1-k);
        tins.forEach((tin,j)=>{tin.position.x=(j*3+t*2.4)%15-7.5;tin.rotation.z=.11*Math.sin(t*3+j);});};break;
    }
    case 7:{
      // Die äusseren Senderwände wechseln in sets.js in jeder Phase die
      // Position. Im Finale schliesst sich der Aufnahmering um die Abstimmung.
      ring(0,0,2.75,.38,6.7,6.7,2.19);ring('red',0,2.75,.43,5.98,5.98,2.26);
      cyl(0,0,2.75,.35,5.55,.25,5.55,P/2);
      label('ABSTIMMUNG',0,2.83,.57,4.84,1.32,0,'red');
      for(let j=0;j<16;j++)box(j%2?'red':0,3.93*Math.sin(j*P/8),2.75+3.93*Math.cos(j*P/8),.45,.46,1.08,.22,0,0,-j*P/8);
      animate=(t,k,beat,phase)=>{
        panel.group.position.y=y+(1-k)*7.6;panel.group.scale.x=phase===3?1.5:1;
        panel.group.rotation.z=.084*Math.sin(t*(phase===3?5:1.6));panel.group.scale.y=1+.11*beat;
      };break;
    }
  }
  for(const part of parts)part.done();
  const element=panel.done();
  let start=null;
  return (g,t)=>{
    const boss=g.boss;
    element.visible=!!boss&&boss.phase>1&&g.player.z>back+1.65;
    if(!element.visible){if(!boss||boss.phase<2)start=null;return;}
    start??=t;
    const k=Math.min(1,(t-start)*1.65),pulse=boss.state==='windup'?Math.min(1,boss.t/boss.duration):.5+.42*Math.sin(t*2.73);
    animate(t,k*k*(3-2*k),pulse,boss.phase);
  };
}

export function showdown(stage,index,level){
  let change;
  stage.jobs.push((g,t)=>{
    if(!change&&g?.boss)change=backstage(stage,index,level);
    change?.(g,t);
  });
}
