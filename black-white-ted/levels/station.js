// Zürich HB. Oberleitungen, Gleis und Tür folgen der Simulation in railway.js.
const P=Math.PI;
export function station(stage,level) {
  const b=stage.batch(),{box,cyl,label}=b;
  // Die Aussenwände folgen dem begehbaren Grundriss des Bezirks.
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
  // Die interaktive Sägeuhr an der Stirnwand ist die einzige Hallenuhr.
  box('red',4.1,4.9,-11.45,1.5,1.5,.14);
  box(255,4.1,4.9,-11.32,.29,1.07,.09);box(255,4.1,4.9,-11.32,1.07,.29,.09);
  const wallPanel=(part,behind)=>{
    for(const mesh of part.done().children){
      mesh.onBeforeRender=(_renderer,_scene,camera,geometry)=>{
        geometry.setDrawRange(0,behind(camera.position)?0:Infinity);
      };
    }
  };
  // Die alten Plakatwandsegmente haften an den geraden Westwänden
  // der Werkstatt, der Passage und der erweiterten Gepäckbucht.
  for(const [x,z,t] of [[-17,-22,'ENDSTATION'],[-21,-6.37,'TAGBLATT'],[-21,-.72,'LÜCKE!'],[-25,8,'WURST 9.–']]){
    const panel=stage.batch(),{box,label}=panel;
    box(0,x+.08,2.9,z,.12,2.65,4.87);box(252,x+.2,2.9,z,.08,2.46,4.69);
    label(t,x+.27,3.44,z,4.29,1.02,P/2,'red');
    for(let k=0;k<5;k++)box(1,x+.28,2.67-k*.15,z,.03,.073,4.18-k*.24);
    wallPanel(panel,c=>c.x<x+.35);
  }
  const back=level.bounds[2]+.15,north=stage.batch(),south=stage.batch();
  north.label('WERKSTATT    13',0,3.95,back,9,1.56);
  south.label('KASSE GESCHLOSSEN',0,6.7,level.bounds[3]-.06,8.2,1.37,P,'red');
  wallPanel(south,c=>c.z>level.bounds[3]-.18);
  // Betriebsbereich mit stillgelegten Wagenhebern und Nummerntafel.
  for(const x of [-7.8,7.8]){
    const {box,label}=north;
    box(0,x,2.57,back,3.8,5.1,.27);
    for(let j=0;j<12;j++)box(125,x,.3+j*.32,back+.2,3.5,.24,.16);
    label(x<0?'WAGEN 1':'WAGEN 2',x,4.46,back+.2,3.25,.8,0,true);
  }
  wallPanel(north,c=>c.z<back+.32);
  const [gx,gz]=level.gate;
  for(const off of [-2.85,0,2.85]){
    box(35,gx+off,.021,gz,.88,.042,11.5);
    for(const k of [-1,1])box(240,gx+off+.34*k,.043,gz,.07,.028,11.46);
    for(let i=-6;i<=6;i++)box(98,gx+off,.05,gz+i*.86,.68,.029,.19);
  }
  b.done();
}
