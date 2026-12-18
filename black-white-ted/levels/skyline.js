import {press} from './press.js';
const P=Math.PI;

export function buildSkyline(scene,ink){
  const stage=press(scene,ink), b=stage.batch();
  const {box,cyl,cone}=b;
  box(255,0,0,-45,100,60,.1);
  // Die Sonne sitzt hinter den Kirchtürmen, leicht versetzt zum Kopf der Figur.
  cyl('red',7,5,-33,13,.22,13,P/2);
  for(let i=0;i<6;i++)box(255,7,2+i*.38,-32.6,15,.12-i*.013,.1);
  for(const [x,y,w] of [[-14,.8,14],[-3,1.4,13],[1,0,19],[12,1,14],[20,2,10]]){
    box(181,x,y-6,-30,w,9,4,0,0,.25);
    box(255,x+1,y-2.3,-27,w*.5,1,3,0,0,.24);
  }
  for(let i=0;i<25;i++){
    const x=-20+1.65*i,h=3+((i*11)%7)*.66;
    box(207,x,-5+h/2,-23,1.62,h,2);
    box(4,x+.6,-5+h/2,-21.9,.42,h,.1);
    box(0,x,-5+h,-22,1.72,.12,2.3);
    for(let k=0;k<3;k++)box(70,x-.23,-5+h-.55-k*.65,-21.9,.88,.21,.1);
    if(!(i%3))cyl(0,x,-4+h,-23,.06,2,.06);
  }
  for(const [x,y,w,z] of [[-6,1,4,-15],[-2,1.8,4,-17],[1,1.1,3,-16],[4,.65,4,-14],[7,1.5,3,-12],[10,2,4,-11]]){
    box(0,x,y-4,z,w,8,3);box(255,x,y-4,z+1.52,w*.87,7.7,.03);
    for(let j=-1;j<2;j++)for(let k=0;k<6;k++){
      box(3,x+j*w*.26,y-.55-.81*k,z+1.55,w*.17,.52,.04);
      box(255,x+j*w*.26,y-.5-.81*k,z+1.6,w*.02,.42,.05);
    }
    box(1,x,y,z,w+.22,.2,3.3);
    for(let j=-1;j<=1;j++)box(0,x+j*w*.33,y+.28,z+.7,.05,.65,.05);
    box(0,x,y+.56,z+.7,w*.67,.04,.04);
  }
  for(const x of [1.35,2.96]){
    box(0,x,1,-13,1.16,5.4,1.8);
    box(255,x-.13,1.8,-12,.84,3.7,.1);
    for(const dx of [-.28,0,.28])box(0,x+dx-.13,3.08,-11.92,.16,.6,.05);
    box(0,x,3.68,-13,1.33,.15,2.1);cone(0,x,4.02,-13,1.55,.72,2);
    cyl(0,x,4.69,-13,.06,1.2,.06);ballCross(x,5,-13);
  }
  function ballCross(x,y,z){box(0,x,y,z,.53,.07,.06);}
  // Fahrdrähte, Dachgeländer und eine Sendestation im Vordergrund.
  for(const x of [-3,6.3])box(0,x,.2,-7,.11,5.4,.12);
  for(const y of [2.9,3.3])box(0,0,y,-7,24,.034,.03,0,0,-.072);
  box(0,0,-.91,-5,25,1.5,2);box(200,0,-.18,-4.8,25,.09,2);
  box(0,0,-.14,-1,25,.16,9);
  b.done();
  for (const [x,y,z,w,turn,a,c] of [[-1.7,2.8,-11,4,.17,'NASSFUTTER','LIVE • ZH'],[5.35,1.9,-10,3,-.32,'KATZ TV','SENDUNG LÄUFT']]){
    const support=stage.batch(stage.root,[x,y,z],turn);
    support.box(0,0,0,0,w+.18,w*.37,.24);
    for(const dx of [-1,1])support.box(0,dx*w*.35,-1,0,.09,2,.09);
    support.done();
    const screens=[a,c].map((msg,i)=>{
      const s=stage.batch(support.group);s.label(msg,0,0,.135,w,w*.32,0,i?'red':true);return s.done();
    });
    stage.jobs.push((game,t)=>{const phase=Math.sin(t*1.3+x)>0;screens[0].visible=phase;screens[1].visible=!phase;});
  }
  return stage;
}
