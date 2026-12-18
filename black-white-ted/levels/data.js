import {outlines,rectangles,gateExtents} from './footprints.js';
import {extend,upper} from './extensions.js';

// Abmessungen in Metern, +Z zeigt zum südlichen Einstieg. Kollision und
// Darstellung verwenden dieselben Baupläne und dasselbe Höhenprofil.
export const propTypes = [
  ['Gepäckwagen','roll','cart'], ['Billettautomat','shock','ticket'],
  ['Lüfter','push','fan'], ['Reinigungsmaschine','spin','scrubber'],
  ['Werbetafel','break','poster'], ['Tramtür','crush','door'],
  ['Rolltreppe','belt','escalator'], ['Zeitungsbündel','throw','papers'],
  ['Reisekoffer','throw','case'], ['Gepäckschleuder','launch','spring'],
  ['Abfahrtstafel','stun','departures'], ['Drucklufttank','blast','bottle'],
  ['Portalkran','pull','crane'], ['Förderband','belt','belt'],
  ['Verpackungspresse','crush','press'], ['Europalette','throw','pallet'],
  ['Schweissroboter','shock','welder'], ['Stahlfass','roll','drum'],
  ['Verkehrsschild','throw','sign'], ['Absperrung','break','barrier'],
  ['Baustellenwalze','roll','roller'], ['Presslufthammer','stun','jackhammer'],
  ['Pylone','throw','cone'], ['Federrampe','launch','ramp'],
  ['Einkaufswagen','roll','basket'], ['Spielautomat','shock','arcade'],
  ['Schaufenster','break','glass'], ['Kühltheke','freeze','fridge'],
  ['Snackautomat','heal','snack'], ['Kassenband','belt','checkout'],
  ['Trampolin','bounce','trampoline'], ['Autoscooter','roll','bumper'],
  ['Greifautomat','pull','claw'], ['Glücksrad','spin','wheel'],
  ['Hau den Lukas','launch','bell'], ['Teddybär','throw','bear'],
  ['Fallgitter','crush','grate'], ['Kontrollpult','shock','controls'],
  ['Scheinwerfer','stun','spot'], ['Wäschewagen','roll','laundry'],
  ['Sicherheitsglas','break','safety'], ['Drehsperre','spin','turnstile'],
  ['Riesendose','roll','tin'], ['Greifarm','pull','arm'],
  ['Futternapf','heal','bowl'], ['Dosenpyramide','break','tower'],
  ['Flüssigeis','freeze','ice'], ['Ölsardine','throw','sardine'],
  ['Kopierer','stun','copier'], ['Bürostuhl','roll','chair'],
  ['Aktenordner','throw','file'], ['Aktenvernichter','crush','shredder'],
  ['Konferenztisch','push','table'], ['Fernsehwand','blast','screen'],
].map(([name,effect,model])=>({name,effect,model}));

function district(plan) {
  const items = [];
  const index=sequence++;
  const [x,z,w]=plan.areaGate,[left,right]=gateExtents(index,z);
  const divider=(a,b)=>[(a+b)/2,z,b-a,.8,index===0?5.2:4.8];
  if(index===0){
    plan.railGate=[12.5,z,4.2,.5,4.9];
    plan.walls.unshift(divider(left,x-w/2),divider(x+w/2,10.4),divider(14.6,right));
    plan.walls.push([12.5,13.25,4.2,1.5,5,'tunnel']);
  }else plan.walls.unshift(divider(left,x-w/2),divider(x+w/2,right));
  for(const [kind,points] of [['prop',plan.props],['weapon',plan.weapons],['secret',plan.secrets]]) {
    for(const [type,x,z,locked=false] of points) items.push({kind,type,x,z,locked});
  }
  // Die Galerie knüpft an die ursprüngliche Südseite des Hauptsaals an.
  const level=extend({...plan,items},index);
  level.outline=outlines[index];
  level.bounds=rectangles[index].slice();
  if(index===0){
    const stations=level.items.filter(o=>o.trap);
    for(const [i,x,z,yaw] of [[4,6.6,-9.25,-.67],[6,9.5,-2.9,-Math.PI/2],[7,9.5,1.5,-Math.PI/2]]){
      Object.assign(stations[i],{x,z,mountYaw:yaw,yaw});
    }
  }
  return level;
}

let sequence=0;
export const levels = [
  district({
    name:'Zürich Underground',boss:'Der Kontrolleur',
    areas:['Stationsvorplatz','Verkaufspassage','Tramgleise','Wartungshalle'],
    thresholds:[5000,12000,20000,35000,50000],
    bounds:[-17,17,-24,15], spawn:[0,8], gate:[0,-20],
    areaGate:[0,-12,10,.5,3.7], walls:[
      [-7.5,4,1.1,1.1,6.5],[7.5,4,1.1,1.1,6.5],
      [-7.5,-6,1.1,1.1,6.5],[7.5,-6,1.1,1.1,6.5],
      [-13.9,1.5,3.9,5.1,3.1],[-18.5,9,5,3.5,1.05,'luggage'],
      [-11,-19,1,1,6.5],[18.2,-19,1,1,6.5],
    ],
    route:[[-4,6],[1,3],[-3,0],[2,-3],[-2,-6],[3,-9],[6,0],[4,8]],
    props:[[0,-3,8.7],[1,4.6,6.5],[2,-10,-2],[3,8,0],[4,-6,11.7],[5,-9.4,-8.7],
      [6,-10.5,7.5],[7,-5,-3],[8,5.5,-6],[9,6.6,6.5],[10,0,-9.8],[11,6,-17],[1,-7,-20]],
    weapons:[[0,1.6,7.7],[1,-8.5,10],[2,4.8,-2.4],[3,-5,-8],[4,2,0],[5,6,10,true]],
    secrets:[[0,-15,-8],[1,18,-21.7]],
    // Westlicher Hochbahnsteig und zwei Zufahrten zur Gleissenke.
    terrain:[[ 'x', -14,-11,-9,-5,1.15 ],['x',8,11,14,17,-.55]],
  }),
  district({
    name:'Industriebetrieb 13',boss:'Herr Schrott',
    areas:['Anlieferung','Produktionshalle','Lager','Maschinenplattform'],
    thresholds:[5600,13500,22400,36800,53500],roster:[5,0,4,2,3,9,1],
    bounds:[-21,18,-24,17],spawn:[-1,10],gate:[5,-19],areaGate:[5,-11,9,.6,3.7],
    walls:[[-16,10,10,14,3.4,'cargo'],[9,6,3,11,2.1,'belt'],[-8,-2,4,10,1.8,'belt'],
      [-15,-6,3,5,3,'cargo'],[13,-6,10,2,2.7,'cargo'],[-16,-19,7,5,3,'cargo'],[-6,-17,1,1,8]],
    route:[[-5,8],[3,6],[-4,3],[2,0],[-3,-4],[2,-8],[5,-2],[5,10]],
    props:[[12,-5,5],[13,4,7],[14,-3,-3],[15,-16,-1],[16,11.5,8],[17,2,0],[2,-8,13],[11,6,-6],[9,14,1],[14,10,-18],[17,1,-21],[15,4,-4.2]],
    weapons:[[1,-2.5,10],[6,5,14],[7,13,4],[2,-12,-5],[8,1,-6],[15,-7,7,true]],
    secrets:[[0,-19,-9],[1,-19,-14]],
    terrain:[['z',-28,-25,-9,-4,1.9],['z',4,7,10,14,.85]],
  }),
  district({
    name:'Autobahn A1',boss:'Dr. Stau',
    areas:['Raststätte','Baustelle','Autobahnbrücke','Fahrzeugdepot'],
    thresholds:[6100,14800,23900,38100,56000],roster:[7,4,8,0,2,7,6],
    bounds:[-13,13,-33,21],spawn:[0,14],gate:[-3,-27],areaGate:[-3,-20,9,.6,3.45],
    walls:[[-9.2,11,7.6,2,.95,'barrier'],[9.4,4,7.2,2,.95,'barrier'],[-9,-6,8,2,.92,'barrier'],
      [8,-13,4.1,7.2,1.85,'car'],[-8.1,-15,3.4,4.9,1.6,'car'],[9.1,-27,5.5,12,2.4,'cargo']],
    route:[[-3,11],[3,7],[-2,3],[4,-2],[-3,-5],[1,-12],[4,-8],[4,12]],
    props:[[18,-3,13],[19,5,10],[20,-9,5],[21,3,0],[22,-5,-3],[23,-1,-11],
      [4,8,16],[11,-9,-10],[17,5,-17],[20,-8,-29],[19,2,-24],[22,3.5,12.3]],
    weapons:[[3,1.6,14],[6,-9,15],[9,7,-6],[7,9,11],[11,-3,-16],[10,-3,6,true]],
    secrets:[[0,11,-18],[1,-11,-31]],
    terrain:[['z',-26,-18,-5,1,2.65]],
  }),
  district({
    name:'Shopping Hell',boss:'Die Filialleitung',
    areas:['Eingangshalle','Supermarkt','Elektronikgeschäft','Dachparkplatz'],
    thresholds:[6700,15400,24750,39600,58000],roster:[4,7,8,3,10,5,11],
    bounds:[-22,22,-22,15],spawn:[1,10],gate:[-10,-17],areaGate:[-10,-10,10,.5,3.3],
    walls:[[-17,8,10,4,2.15,'shelf'],[-13,1,4,6,2.1,'shelf'],[-5,2,5.2,4.7,1.1,'fountain'],
      [10,2,4,10,2.4,'shelf'],[16,-5,2,9,2.4,'shelf'],[19,9,6,12,2.4,'shelf'],[6,-16,5,5,1.6,'car'],[23.5,-15.5,3,6,1.7,'car']],
    route:[[5,9],[0,6],[5,3],[0,-1],[3,-6],[-4,-6],[-9,-2],[-8,9]],
    props:[[24,-2,9],[25,5,4],[26,13,7],[27,-18,2],[28,1,-5],[29,-10,5],[5,-7,-6],[6,13,-5],[4,-18,-6],[24,-15,-18],[26,-6,-14],[7,14,4.6]],
    weapons:[[9,2.5,10],[4,7,12],[10,18,-4],[11,-10,-7],[12,-19,-2],[13,-5,7,true]],
    secrets:[[0,20,0],[1,20,-20]],
    terrain:[['z',-26,-23,-9,-3,2.15],['z',8,12,15,19,.8]],
  }),
  district({
    name:'Lunapark',boss:'King Klown',
    areas:['Jahrmarktplatz','Autoscooter','Geisterbahn','Zirkusmanege'],
    thresholds:[7200,16100,25800,41200,60500],roster:[10,7,9,1,8,12,10],
    bounds:[-20,20,-26,19],spawn:[0,12],gate:[2,-20],areaGate:[2,-13,11,.6,3.7],
    walls:[[-5,0,6.6,6.6,4.5,'carousel'],[12,5,3,8,1.1,'barrier'],[-17,15,6,8,3,'tent'],
      [17,14,6,10,3,'tent'],[-17,-10,6,6,3,'tent'],[16,-10,5,6,3,'tent'],
      [-12.5,-22,5,7,3,'tent'],[16,-22,8,8,3,'tent']],
    route:[[-4,9],[-10,6],[-11,-1],[-7,-7],[0,-6],[6,-2],[3,4],[7,10]],
    props:[[30,-3,11],[31,5,8],[32,-11,4],[33,9,-1],[34,1,-7],[35,-8,-9],
      [25,-14,-3],[9,14,0],[2,8,-9],[30,6,-23],[31,-3,-18],[4,6,5.4]],
    weapons:[[11,1.5,12],[8,-12,13],[15,9,14],[14,2,0],[16,10,-7],[17,-9,8,true]],
    secrets:[[0,-18,8],[1,10,-24]],
    terrain:[['x',-17,-14,-11,-8,1.25],['x',7,10,14,18,1.34]],
  }),
  district({
    name:'Block 9',boss:'Der Direktor',
    areas:['Zellenblock','Innenhof','Kontrollzentrum','Hochsicherheitstrakt'],
    thresholds:[7600,17300,27100,43500,63000],roster:[3,5,6,8,11,12,13,14],
    bounds:[-16,18,-30,18],spawn:[-2,12],gate:[7,-23],areaGate:[7,-16,8,.7,3.9],
    walls:[[-11,6,10,1,3.6,'bars'],[-6,-5,1,12,3.6,'bars'],[8,12,1.1,12,3.6,'bars'],
      [12,-2,12,1,3.6,'bars'],[-13,-12,6,5.2,4,'bars'],[1,-10,1.25,1.25,7],[13,-11,1.25,1.25,7],
      [-7,-26,1,8,3.6,'bars'],[-2,-20,6,1,3.6,'bars']],
    route:[[2,9],[-4,6],[2,3],[-2,0],[3,-4],[-2,-7],[4,-8],[4,11]],
    props:[[36,4,10],[37,-3,5],[38,3,-7],[39,-11,12],[40,-10,1],[41,11,4],[2,-3,-13],[11,14,-7],
      [1,13,15],[36,10,-27],[38,2,-24],[39,-12.5,-1.5]],
    weapons:[[5,-3.7,12],[6,-8,-5],[12,12,11],[18,8,-8],[19,-4,-9],[20,4,14,true]],
    secrets:[[0,16,-14],[1,-13,-28]],
    terrain:[['x',-16,-13,-10,-7,1.22],['x',9,13,16,20,1.63]],
  }),
  district({
    name:'Nassfutter Industries',boss:'Dosenöffner 3000',
    areas:['Rohstofflager','Dosenproduktion','Verpackungsstrasse','Hochregallager'],
    thresholds:[8100,18400,29200,45700,65500],roster:[9,6,4,12,5,14,15,13],
    bounds:[-23,21,-23,14],spawn:[-4,9],gate:[-6,-17],areaGate:[-6,-10,10,.6,3.55],
    walls:[[-17,10,12,8,3.5,'cargo'],[-18,0,3,7,4.3,'shelf'],[-11,-1,3,7,4.3,'shelf'],
      [6,6,3,10,1.7,'belt'],[13,-3,3,10,1.7,'belt'],[19,11,4,6,3,'cargo'],
      [16,-17,10,5,3.4,'shelf'],[-20,-17,4,5,4,'shelf']],
    route:[[-7,6],[-1,4],[-6,0],[0,-3],[-4,-7],[4,-6],[2,1],[2,10]],
    props:[[42,-7,10],[43,-1,4],[44,-14,3],[45,2,0],[46,-6,-5],[47,9,4],[13,17,3],[15,6,-7],[16,-15,-5],[42,-11,-19],[43,-1,-15],[47,3,2.7]],
    weapons:[[17,-2.4,9],[16,9,10],[19,-20,4],[20,18,-6],[21,-9,-7],[22,1,11,true]],
    secrets:[[0,-21,-7],[1,19,-21]],
    terrain:[['z',-27,-24,-10,-4,1.7],['z',2,5,7,12,.9]],
  }),
  district({
    name:'The Boardroom',boss:'Der Aufsichtsrat',
    areas:['Empfangshalle','Grossraumbüro','Vorstandsetage','Dachplattform'],
    thresholds:[8800,19600,31800,49300,70000],roster:[12,11,13,15,14,6,10,8,15],
    bounds:[-18,18,-27,16],spawn:[0,10],gate:[0,-20],areaGate:[0,-13,12,.5,3.5],
    walls:[[-12,9,12,3,1.1,'desk'],[12,9,12,3,1.1,'desk'],[-10,1,4,4,1.5,'desk'],
      [10,1,4,4,1.5,'desk'],[-12,-7,4,4,1.5,'desk'],[12,-7,4,4,1.5,'desk'],
      [-14,-23,1.4,1.4,7],[14,-23,1.4,1.4,7]],
    route:[[-4,7],[2,5],[-3,1],[3,-1],[-4,-5],[0,-10],[5,-7],[5,5]],
    props:[[48,-4,10],[49,4,8],[50,-5,1],[51,7,-5],[52,0,-8],[53,-16,1],[38,14,5],[40,-7,-7],[4,15,-10],
      [49,-5,-21],[53,5,-22],[51,-9,-17],[48,10,-18],[50,-13,3.9]],
    weapons:[[12,1.5,10],[18,-9,6],[20,10,13],[21,14,-4],[22,-14,-2],[23,5,2,true]],
    secrets:[[0,-16,-11],[1,16,-25]],
    terrain:[['z',-31,-28,-13,-8,2.2],['z',-8,-3,1,5,.9]],
  }),
];

export function ground(index,x,z,feet=-Infinity) {
  let height=0;
  for(const [axis,a,b,c,d,dy] of levels[index].terrain) {
    const k=axis==='x'?x:z;
    height+=dy*Math.max(0,Math.min(1,(k-a)/(b-a),(d-k)/(d-c)));
  }
  const annex=levels[index].annex;
  if(z>annex.start-3&&levels[index].terrain[0][0]==='x'){
    height*=Math.max(0,(annex.start-z)/3);
  }
  if(feet>height-.3&&z>=annex.start){
    const deck=upper(annex,x,z);
    if(feet>=deck-.23)height=Math.max(height,deck);
  }
  return height;
}
for(let i=0;i<levels.length;i++){
  for(const ramp of levels[i].annex.ramps)ramp.push(ground(i,ramp[0],ramp[1]));
}
