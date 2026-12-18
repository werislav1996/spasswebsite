// Die Publikumstribünen sind Teil der Karte. Die Brücken verbinden zwei
// Rampen, die Unterführung bleibt auf der bisherigen Geländehöhe passierbar.
// Brücke = linke Kante, rechte Kante, Vorderkante, Hinterkante, Höhe.
// Zufahrt = X, Anfang Z, Breite, Z am oberen Absatz.
const annexes=[
  {
    name:'Nachtperron',end:37,bridge:[-10,10,24,31,4.45],ramps:[[-7,15.5,4,24],[6,15.5,4,24]],
    walls:[[-14.5,25,3,5,2.4,'cargo'],[14,30,3,5,2.4,'cargo']],
    finds:[[6,-14,34],[21,8,29,1],[8,13,19]],tools:[0,7,1],
    traps:[[5,-4,4],[2,4,2.5],[9,-1,13],[1,-12,12],[36,10,-8],[2,-14,-4],[5,-2,-6],[9,13,1],
      [5,-4,-17],[1,7,-21],[2,-13,-20],[9,0,19],[5,12,24],[36,-7,33],[2,-3.2,28,1],[1,-4,28]],
  },{
    name:'Giesserei',end:45,bridge:[-15,8,25.5,34,4.25],ramps:[[-11,17.5,4.1,25.5],[5,41.4,4.4,34]],
    walls:[[-18,32,4,8,3.8,'cargo'],[13.5,30,3,12,1.8,'belt'],[-7,39,6,3,1.6,'cargo']],
    finds:[[10,15,37],[19,-13,27.5,1],[2,1,22]],tools:[17,15,13],
    traps:[[16,-4.5,12],[14,1.7,5.5],[12,-3,1],[14,6,-2.5],[16,13,-1],[9,-12,1],[43,-19,-3],[2,11,14],
      [12,0,-17],[14,11,-21],[16,-10,-21],[14,-4,21],[16,10,34],[12,-10,31],[43,3.4,30,1],[9,-16,38]],
  },{
    name:'Pannenstreifen',end:49,bridge:[-9,10,30,37,3.85],ramps:[[-6,21.5,4,30],[7,45,4.3,37]],
    walls:[[10.5,27,3.2,4.5,1.65,'car'],[-9.5,41,4,4,1.5,'car']],
    finds:[[10,-8,33,1],[20,4,24],[3,-4,43]],tools:[22,18,17],
    traps:[[23,-3,9],[16,2.1,10.8],[21,1,5],[2,-8,0],[23,8,-2],[9,0,-6],[21,-3,-12],[16,3,-17],
      [2,-8,-25],[23,1,-30],[14,-1,-23],[23,2,24],[21,-10.5,29],[2,-3,34,1],[16,-3,39],[9,11,35]],
  },{
    name:'Food Court',end:38,bridge:[-13,16,24,32,4.35],ramps:[[-9,15,4.4,24],[12,15.3,4.6,24]],
    walls:[[-18,22,3,9,2.15,'shelf'],[19,31,3,6,2.3,'shelf'],[0,35,4,3,1.2,'fountain']],
    finds:[[20,-10,30,1],[15,-17,33],[9,19,20]],tools:[24,7,28],
    traps:[[32,-3,6],[25,4,12],[27,1,1],[5,-9,-2],[25,14,0],[27,7,-6],[2,-19,5],[9,11,12],
      [32,-15,-13],[5,-7,-20],[25,0,-17],[5,-1,19],[25,9,22],[27,-7,29],[32,6,28,1],[9,14,35]],
  },{
    name:'Hochseilakt',end:43,bridge:[-13,11,28,36,4.9],ramps:[[-10,19,4.5,28],[8,19,4,28]],
    walls:[[-17,30,5,5,3.5,'tent'],[15,37,6,6,3.6,'tent'],[3,23,3.2,3.2,2.5,'carousel']],
    finds:[[14,9,33,1],[16,-13,39],[17,14,24]],tools:[31,35,4],
    traps:[[34,-3,8],[33,4,11],[32,4,4],[30,-11,-3],[9,12,-5],[33,-4,-8],[34,-14,8],[32,8,-5],
      [33,-4,-22],[30,7,-17],[34,8,-23],[9,-5,21],[32,13,30],[30,-4,31,1],[34,5,31],[33,1,39]],
  },{
    name:'Freigang',end:47,bridge:[-9,14,27,35,5.1],ramps:[[-6,18,4.2,27],[10,43.5,4.2,35]],
    walls:[[-13,28,5,1,3.7,'bars'],[12,23,11,1,3.7,'bars'],[-5,40,9,1,3.5,'bars']],
    finds:[[18,11,30,1],[20,-12,36],[5,1,22]],tools:[39,1,40],
    traps:[[36,-5.6,9],[37,1,7],[41,-3,1],[38,6,3],[36,-12.5,2],[37,10,-8],[41,-2,-10],[36,14,11],
      [37,2.8,-20],[36,11,-21],[41,8,-28],[36,3,21],[37,-12,31],[41,-3,32,1],[36,7,31],[38,1,41]],
  },{
    name:'Katzensteg',end:42,bridge:[-14,15,23,31,4.15],ramps:[[-10,14.5,4.2,23],[11,38.5,4.1,31]],
    walls:[[-20,24,4.5,9,3,'cargo'],[17.5,21,3,9,2.2,'belt'],[-14,35,5,3,2,'shelf']],
    finds:[[23,-11,27,1],[10,16,35],[13,-18,17]],tools:[42,47,44],
    traps:[[43,-7,6],[14,0,8],[46,-5,1],[16,6,-4],[2,-15,0],[43,-8,-5],[9,15,6],[43,11,12],
      [14,-11,-14],[46,-1,-20],[43,2,-14],[43,-4,18],[46,12,20],[14,7,28,1],[16,-7,27],[9,0,35]],
  },{
    name:'Pressebalkon',end:42,bridge:[-12,12,25,34,4.25],ramps:[[-8,16.5,4.2,25],[8,16.5,4.2,25]],
    walls:[[-15,25,4,6,1.4,'desk'],[15,31,4,6,1.4,'desk'],[0,38,8,3,1.1,'desk']],
    finds:[[21,10,29,1],[23,-14,37],[12,5,21]],tools:[49,50,52],
    traps:[[51,-3,6],[48,4,4],[2,0,0],[37,-6,-3],[51,4,-8],[38,14,1],[51,-15.5,5.5],[48,13,13],
      [51,-5,-17],[48,5,-18],[2,0,-24],[51,-1,20],[48,13,24],[2,-6,32,1],[51,6,30],[38,9,38]],
  }
];

const styles={1:'arc',2:'fan',5:'press',9:'spring',12:'fan',14:'press',16:'arc',21:'press',23:'spring',
  25:'arc',27:'arc',30:'spring',32:'jaws',33:'fan',34:'spring',36:'press',37:'arc',38:'arc',
  41:'fan',43:'jaws',46:'arc',48:'press',51:'jaws'};

export function extend(plan,index) {
  const annex=annexes[index], [left,right,front,back,top]=annex.bridge;
  annex.start=plan.bounds[3];
  plan.bounds[3]=annex.end;
  plan.walls.push(...annex.walls);
  for(const x of [left,right])for(const z of [front+.44,back-.44])plan.walls.push([x,z,.55,.57,top-.39]);
  plan.annex=annex;
  const high=plan.items.find(i=>i.kind==='secret'&&i.type===0);
  Object.assign(high,{x:(index%2?right-1.5:left+1.5),z:back-1.2,deck:true});
  for(const [type,x,z,deck] of annex.finds)plan.items.push({kind:'weapon',type,x,z,deck:!!deck});
  for(const [type,x,z,deck] of annex.traps){
    const mountYaw=Math.atan2(-x,z>annex.start?front-z:plan.spawn[1]-z);
    plan.items.push({kind:'prop',type,x,z,deck:!!deck,trap:true,trapStyle:styles[type],mountYaw,yaw:mountYaw});
  }
  const spots=[[(left+right)/2+3,front+1.7],[left+2.25,back-1.3],[index===1?-4:(left+right)/2+3,front+1.8,1]];
  annex.tools.forEach((type,i)=>{
    const [x,z,deck]=spots[i];
    plan.items.push({kind:'prop',type,x,z,deck:!!deck});
  });
  return plan;
}

// Oberkante der Brücke oder einer schrägen Zufahrt. Gleiche Formeln werden
// für die Kollision, Sammelobjekte, Schlagschatten und das Brückenmodell benutzt.
export function upper(annex,x,z) {
  const [left,right,front,back,top]=annex.bridge;
  if(z<annex.start||x<left||x>right)return -Infinity;
  if(z>=front&&z<=back)return top;
  for(const [cx,start,width,end,base] of annex.ramps){
    if(Math.abs(cx-x)>width/2)continue;
    const f=(z-start)/(end-start);
    if(f>=0&&f<=1)return base+f*(top-base);
  }
  return -Infinity;
}
