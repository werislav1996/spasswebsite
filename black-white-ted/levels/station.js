// Zürich HB, ein stillgelegtes unterirdisches Tramdepot. Die Fahrbahn ist
// ebenerdig mit dem Perron verbunden. Die silbernen Schienen sind begehbar.
const P=Math.PI;
export function station(stage,level) {
  const b=stage.batch(),{box,cyl,label}=b;
  for(const x of [-17.31,17.31]){
    box(0,x,3,-4.5,.53,9.6,40);
    box(228,x,3.2,-4.5,.58,8.4,39);
    box(0,x,1.3,-4.5,.62,.55,39);
    for(let z=-23;z<15;z+=2.2)box(0,x,3.46,z,.61,7.1,.032);
  }
  for(const z of [-24.3,level.bounds[3]+.3]){
    box(0,0,3,z,35,9.6,.54);box(208,0,3.2,z,34,8.4,.59);
    box(0,0,1.24,z,34,.51,.65);
    for(let x=-16;x<17;x+=1.9)box(0,x,3.4,z,.03,7.25,.65);
  }
  for(const x of [-17.31,17.31]){
    box(0,x,4,26,.53,10,23);box(210,x,3,26,.57,7.7,23);
    for(let z=16;z<37;z+=1.4)box(0,x,3,z,.65,7.9,.046);
  }
  box(0,0,10.71,26,36,.54,24);
  box(0,0,7.81,-4.5,37,.4,41);
  for(let x=-17;x<18;x+=1.38)box(92,x,7.57,-4.5,.79,.08,39);
  for(const z of [-19,-12,-6,4,12]){
    box(0,0,6.84,z,34,.75,.84);box(182,0,6.91,z,33.8,.39,.89);
    for(const x of [-7.5,7.5]){
      box(0,x,6.15,z,2.3,.36,1.5);
      for(const s of [-1,1])box(0,x+s*1.2,6.03,z,2.1,.24,.68,0,0,s*.6);
    }
    for(const x of [-13,-3,3,13]){
      box(0,x,6.38,z,3.6,.19,.42);box(255,x,6.26,z,3.45,.11,.39);
    }
  }
  for(const x of [-15,-14.5,9.3,9.7,10.1]){
    cyl(24,x,5.8,-4.5,.31,39,.31,P/2);cyl(178,x+.034,5.74,-4.5,.25,39,.25,P/2);
    for(let z=-23;z<15;z+=3)cyl(0,x,5.8,z,.4,.2,.4,P/2);
  }
  for(const x of [11.75,13.2]){
    box(0,x,-.543,-4.5,.21,.026,39);box(253,x,-.52,-4.5,.085,.021,39);
  }
  for(let z=-23;z<15;z+=.97){
    box(59,12.5,-.547,z,2.68,.011,.21);box(0,7.22,.013,z,.26,.027,.69);
  }
  for(const x of [-5,5]){
    box(0,x,.024,-.69,.083,.026,27);
    box(0,x+.14,.024,-.69,.029,.026,27);
  }
  for(const z of [6,-1,-8])for(const s of [-1,1])box(0,s*.32,.026,z,.14,.031,1,0,-s*.78);
  for(const [x,z,text] of [[0,-11.94,'ZÜRICH  HB'],[-4.36,4,'↓   GLEIS  13'],[-10,-6,'PASSAGE'],[10,4,'TRAM  →']]){
    const y=z<-10?5.14:z===4?5.37:4.63;
    for(const s of [-1,1])box(0,x+s*1.96,5.75,z,.051,2,.051);
    box(0,x,y,z,5.52,1.13,.22);box(251,x,y,z,5.41,1.01,.26);
    label(text,x,y,z+.143,5.28,.91);
    label('AUSGANG  ↑',x,y,z-.143,5.28,.91,P);
  }
  // Gedruckte Bodenmarkierungen und abgerissene Fahrpläne.
  for(const x of [-4.54,4.54]){
    for(let j=0;j<27;j++)box(23,x,.021,-11+j*.92,.47,.015,.1,0,-Math.sign(x)*.57);
    for(const z of [10,3,-4,-9])box(0,x*.76,.015,z,.27,.012,.048,0,0,0);
  }
  for(const [x,z,r] of [[-3.66,4,-.12],[3.25,-2,.24],[-2.7,-7,.1],[2.32,11,-.4]]){
    box(24,x,.014,z,.6,.017,.76,0,r);
    box(255,x,.023,z,.53,.014,.68,0,r);
    for(let i=0;i<5;i++)box(12,x,.033,z-.22+i*.096,i===0?.37:.29,.009,i===0?.085:.03,0,r);
  }
  for(const x of [3.16,-3.16]){
    label('PERRON   13',x,.025,-5,2.15,.65,0,true,-P/2);
    label('ZÜRICH   HB',x,.025,8,2.31,.69,0,false,-P/2);
  }
  // Kondukteursuhr mit Sekundenkelle, Betriebsnummer und Kreuz.
  const clock=stage.batch(stage.root,[-4.3,4.1,-11.39]);
  clock.cyl(0,0,0,0,2.05,.23,2.05,P/2);clock.cyl(255,0,0,.13,1.86,.04,1.86,P/2);
  for(let i=0;i<12;i++){
    const r=i*P/6;
    clock.box(0,.76*Math.sin(r),.76*Math.cos(r),.17,.069,.2,.024,0,0,-r);
  }
  clock.box(0,.14,.16,.2,.115,.55,.05,0,0,-.73);clock.box(0,-.18,.25,.2,.074,.72,.05,0,0,.67);
  clock.done();
  const sec=stage.batch(clock.group);sec.box('red',0,.25,.25,.04,.95,.035);
  sec.cyl('red',0,.57,.28,.18,.032,.18,P/2);sec.done();
  stage.jobs.push((game,t)=>{sec.group.rotation.z=-t*P/30;});
  box('red',4.1,4.9,-11.45,1.5,1.5,.14);
  box(255,4.1,4.9,-11.32,.29,1.07,.09);box(255,4.1,4.9,-11.32,1.07,.29,.09);
  for(const [z,t] of [[-18,'ENDSTATION'],[-8,'TAGBLATT'],[.1,'LÜCKE!'],[8,'WURST 9.–']]){
    box(0,-16.92,2.9,z,.12,2.65,4.87);box(252,-16.8,2.9,z,.08,2.46,4.69);
    label(t,-16.73,3.44,z,4.29,1.02,P/2,'red');
    for(let k=0;k<5;k++)box(1,-16.72,2.67-k*.15,z,.03,.073,4.18-k*.24);
  }
  label('WERKSTATT    13',0,3.95,-23.95,9,1.56);
  label('KASSE GESCHLOSSEN',0,6.7,level.bounds[3]-.06,8.2,1.37,P,'red');
  // Betriebsbereich mit stillgelegten Wagenhebern und Nummerntafel.
  for(const x of [-7.8,7.8]){
    box(0,x,2.57,-23.9,3.8,5.1,.27);
    for(let j=0;j<12;j++)box(125,x,.3+j*.32,-23.7,3.5,.24,.16);
    label(x<0?'WAGEN 1':'WAGEN 2',x,4.46,-23.7,3.25,.8,0,true);
  }
  for(const x of [-2.63,2.63])for(const k of [-1,1]){
    box(0,x+k*.66,.025,-18,.084,.016,10.7);
    for(let i=0;i<8;i++)box(0,x+k*.65,.023,-14-i*1.14,.35,.014,.12);
  }
  // Fahrzeug hinter der Streckenbegrenzung. Seitentüren werden vom
  // Türschalter und vom Abfertigungstakt bewegt.
  box(0,17.34,1.54,-3,1.27,4.28,13.2);
  box(251,17.19,1.55,-3,1.16,4,12.94);
  box('red',17.03,.5,-3,.98,.47,12.97);
  for(const z of [-8,-6.3,-4.6,-1.2,.5,2.2]){
    box(0,16.51,2.08,z,.13,1.62,1.49);
    box(91,16.43,2.08,z,.06,1.41,1.28);
    box(240,16.38,2.37,z,.03,.068,1.09,.2);
  }
  box(0,16.42,1.44,-2.92,.08,3.5,1.94);
  for(const side of [-1,1]){
    const door=stage.batch(stage.root,[16.27,1.44,-2.92]);
    door.box(247,0,0,0,.13,3.37,.91);door.box(0,-.09,.62,0,.08,1.56,.69);
    door.box('red',-.11,-.94,0,.06,.47,.91);door.done();
    stage.jobs.push((game,t)=>{
      const open=game?.props?.some(p=>p.kind==='prop'&&p.type===5&&p.cooldown>0);
      door.group.position.z=-2.92+side*(.48+(open?.85:Math.max(0,Math.sin(.94*t))*.82));
    });
  }
  label('13   IRGENDWO',16.43,3.3,-3,4.6,.54,-P/2);
  b.done();
}
