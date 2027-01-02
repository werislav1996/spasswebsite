// Höhen, Sperren, Einrichtung und Einsatzziele für Browser und Koop-Server.
// Grundrisse in Metern: Abschnitt, Achse X, Breite, Länge, Wegweiser, Höhengewinn.
'use strict';
((L) => {
  const chapters = [
    ['Sonnenhof',
      ['avenue',0,20,30,'Sonnenhof 18'],['flat',-6,14,19,'Treppenhaus'],
      ['stairs',-9,6,8,'Hof',-3],['garden',-3,25,25,'Spielplatz'],
      ['ramp',5,10,10,'Tiefgarage',-2.6],['garage',10,24,30,'Ausgang Ost']],
    ['Die Altstadt',
      ['lane',0,10,23,'Zum Bären'],['diner',4,15,15,'Markt'],
      ['market',-4,30,33,'Marktgasse'],['pharmacy',-13,12,16,'Apotheke'],
      ['arcade',-7,14,24,'Bahnhofstrasse'],['street',1,22,21,'Bahnhof']],
    ['Gleis sieben',
      ['square',0,23,22,'Hauptbahnhof'],['station',6,26,27,'Gleis 7'],
      ['stairs',13,8,8,'Unterführung',-3],['subway',3,28,11,'Perron C'],
      ['stairs',-7,8,9,'Perron C',3],['platform',-4,18,17,'Zug 712'],
      ['carriage',-7,4.6,20,'Wagen 2'],['service',-2,16,19,'Werkdienst']],
    ['Rangierfeld',
      ['works',0,17,19,'Stellwerk West'],['yard',-7,21,25,'Sektor 5'],
      ['generator',-12,14,17,'Notstrom'],['crossing',-3,25,19,'Frachtterminal'],
      ['depot',5,35,42,'Rettungszug']],
    ['Letzter Halt',
      ['petrol',0,28,32,'Werkstatt'],['workshop',-9,17,21,'Werkhof'],
      ['suburb',-2,24,28,'Kreisel'],['roundabout',7,28,27,'Rastplatz'],
      ['grill',13,17,19,'Pausenraum']],
    ['Das Atrium',
      ['mall',0,26,34,'Passage'],['escalator',-7,7,10,'1. Obergeschoss',4],
      ['fashion',-13,18,20,'Discount'],['grocery',-3,27,29,'Anlieferung'],
      ['storage',6,16,23,'Parkdeck'],['deck',-1,24,24,'Notausgang']],
    ['Station Süd',
      ['hospital',0,23,23,'Notfall'],['reception',-4,20,21,'Aufnahme'],
      ['ward',3,18,29,'Trakt B'],['theatre',11,16,16,'OP 03'],
      ['stairs',8,8,9,'Technik',3.3],['pipes',1,21,30,'Dachzugang']],
    ['Über den Dächern',
      ['plant',0,14,16,'Dachausstieg'],['roof',-5,23,28,'Labortrakt'],
      ['walkway',-10,5,17,'Übergang'],['aircon',-2,26,28,'Funkanlage'],
      ['ramp',6,8,9,'Landezone',2.6],['heliport',9,35,39,'Flugrettung']],
    ['Eichenalp',
      ['village',0,17,34,'Dorfkern'],['church',6,24,22,'Kirchplatz'],
      ['inn',-2,20,21,'Hotel Edelweiss'],['lounge',-11,16,15,'Ski-Raum'],
      ['slope',-13,11,16,'Talweg',-3],['chalets',-5,23,27,'Forstamt']],
    ['Das Sägewerk',
      ['forest',0,25,29,'Forstweg'],['slope',9,10,18,'Riedbach',-4.5],
      ['mill',4,24,28,'Sägerei'],['timber',-6,22,19,'Verlad'],
      ['bridge',-12,5,24,'Flussquerung'],['woods',-5,23,25,'Tunnelportal']],
    ['Die Galerie',
      ['portal',0,20,25,'Nordportal'],['tunnel',-2,14,35,'Nische 4'],
      ['niche',5,8,13,'Querschlag'],['utility',10,7,21,'Lüftung'],
      ['bunker',5,15,17,'Zentrale'],['wrecks',-5,15,31,'Südportal']],
    ['Bergstation',
      ['blizzard',0,20,26,'Bergbahn'],['ticket',6,21,21,'Billettschalter'],
      ['stairs',13,7,9,'Antrieb',3.5],['winch',6,23,26,'Umformer'],
      ['cable',-3,31,43,'Letzte Talfahrt']],
  ];
  // Index des Abschnitts, Aktion, Beschriftung, Dauer nach Bedienung.
  const events = [
    [[3,'shutter','Garagentor öffnen',12]],
    [[2,'power','Marktsperre entriegeln',13]],
    [[1,'lift','Perronlift rufen',10],[6,'shutter','Notausstieg öffnen',8]],
    [[2,'power','Notstrom einschalten',14],[4,'radio','Rettungslok anfordern',54]],
    [[1,'shutter','Werkstatttor heben',11]],
    [[3,'lift','Warenlift aktivieren',19]],
    [[3,'power','Notstrom umschalten',14]],
    [[3,'power','Landefeuer starten',12],[5,'signal','Notsignal senden',62]],
    [[3,'shutter','Schneeschutz öffnen',10]],
    [[3,'bridge','Brücke absenken',16]],
    [[3,'vent','Rauchabzug einschalten',14]],
    [[3,'power','Antrieb starten',16],[4,'gondola','Gondel abrufen',42]],
  ];
  // Zeiten ab Funkspruch in Sekunden. Die Seite bezieht sich auf die
  // Einfahrt in den Finalraum, unabhängig von der Blickrichtung der Gruppe.
  const finales={
    train:{delay:16,first:'faenger',side:-1,waves:[
      [14,8,'springer',1],[29,6,'blaeh',-1],[38,6,'koloss',1]]},
    heli:{delay:30,first:'springer',side:-1,waves:[
      [12,6,'faenger',1],[26,6,'blaeh',-1],[43,7,'koloss',1]]},
    gondola:{delay:7,first:'blaeh',side:1,waves:[
      [10,5,'koloss',-1],[25,8,'springer',1]]}
  };
  // Zweite Bedienorte in lokalen Raumkoordinaten. Die Vorderkante des
  // Pults bleibt auf der abgewandten Seite des begehbaren Standpunkts.
  const relays={
    1:['fuse',-3,25,'SICHERUNG','Alarm stilllegen'],
    5:['express',-2,24,'EXPRESS','Expressfahrt starten'],
    9:['winch',2,15,'WINDE B','Winde B entriegeln'],
    10:['manual',1,9,'NOTZUG','Notzug · Feuer bleibt']
  };
  // Seitliche Wege mit zwei unabhängigen Zugängen. Die Trennwand liegt an
  // der alten Strassenkante. Die Seitengänge überbrücken keine Aufgabentore.
  const flanks=[
    ['avenue',1,7,'Sanitätsposten','triage'],
    ['market',-1,8,'Laubengang','cafe'],
    ['station',-1,7,'Wartesaal','waiting'],
    ['depot',-1,7,'Gleisunterhalt','repair'],
    ['workshop',1,8,'Werkzeuglager','tools'],
    ['grocery',-1,7,'Kühlraum','cold'],
    ['ward',1,8,'Pflegestation','nurse'],
    ['heliport',-1,7,'Wartungssteg','service'],
    ['village',-1,7,'Skiverleih','ski'],
    ['mill',1,8,'Holzlager','wood'],
    ['tunnel',1,6,'Fluchtstollen','escape'],
    ['winch',-1,7,'Schleusenhaus','service']
  ];
  // Vorhandene Abschnitte werden an den angegebenen Nähten versetzt. Der
  // Grundriss des Zwischenraums verbindet zwei um 24–44 m versetzte Eingänge.
  // Vor Abschnitt, Querstrecke, Tiefe, Bauform, Nutzung, Schild, Boden, innen.
  const bends=[
    [[1,-30,21,'court','bakery','Backsteinhof','pavers'],[4,36,24,'hook','garages','Garagenhof','asphalt']],
    [[1,32,25,'fold','arcades','Gerbergasse','pavers'],[4,-38,22,'fork','market','Fischmarkt','pavers']],
    [[1,-39,23,'fork','tram','Tramdepot','asphalt'],[5,30,20,'hook','luggage','Gepäckzentrum','tile',1]],
    [[2,-28,25,'hook','silos','Kohlebunker','gravel'],[4,44,22,'court','freight','Zollfreilager','concrete']],
    [[1,34,24,'court','wash','Waschstrasse','asphalt'],[3,27,23,'fold','bus','Buswendeschleife','asphalt']],
    [[2,-34,22,'fork','boutique','Westgalerie','tile',1],[5,30,25,'hook','parking','Parkhaus B','concrete',1]],
    [[1,27,23,'hook','firstaid','Ambulanzhof','asphalt'],[3,-35,26,'court','isolation','Isolation','tile',1]],
    [[2,40,21,'court','solar','Solardach','steel'],[5,-32,26,'fold','cooling','Kühltürme','steel']],
    [[1,-29,26,'fold','barn','Stallgasse','snow'],[4,-36,20,'court','lodge','Kurpark','snow']],
    [[2,40,25,'court','rocks','Bachbett','grass'],[3,-31,23,'hook','sawmill','Trockenlager','gravel']],
    [[2,28,21,'hook','fans','Zuluft Nord','concrete',1],[5,-36,25,'fork','control','Werkzentrale','steel',1]],
    [[1,39,26,'fork','lift','Talblick','snow'],[4,-34,23,'fold','dynamos','Motorenhalle','steel',1]]
  ];
  const inside = new Set(('flat stairs garage diner pharmacy station subway carriage service works generator workshop grill mall escalator fashion grocery storage reception ward theatre pipes plant inn lounge mill tunnel niche utility bunker wrecks ticket winch cable safe').split(' '));
  const surfaces = {
    asphalt:'avenue street square suburb roundabout petrol hospital portal tunnel wrecks ramp',
    wood:'carriage diner grill flat fashion inn lounge mill bridge',
    snow:'village church slope chalets blizzard',
    grass:'garden forest woods', gravel:'timber yard crossing depot',
    tile:'pharmacy arcade station subway mall grocery reception ward theatre ticket safe',
    steel:'escalator walkway service pipes winch cable'
  };
  function surface(kind) {
    for (const key in surfaces) if (surfaces[key].split(' ').includes(kind)) return key;
    return 'concrete';
  }
  // Kennung pro Verzweigung. Die gleiche Grundfläche steuert Wegsuche,
  // Schusslinie, Deckung und das beidseitig lesbare Modell.
  const closures={
    bakery:'works',market:'shutter',tram:'tram',freight:'container',wash:'shutter',
    boutique:'shutter',isolation:'isolation',solar:'works',lodge:'timber',
    rocks:'timber',control:'isolation',lift:'works'
  };
  const dimensions={works:[1.06,2.74],shutter:[.68,3.58],tram:[2.32,3.18],
    container:[2.38,2.92],isolation:[.54,3.83],timber:[1.97,2.78]};
  // Ort, seitlicher Versatz zur Eingangstür und begehbarer Bedienabstand.
  const sensors={
    2:['carriage',-1.64,1.21],3:['generator',2.14,2.16],4:['workshop',2.14,2.16],
    5:['grocery',2.14,2.16],8:['inn',-2.14,2.16],11:['ticket',2.14,2.16]
  };
  function map(level,variant=null) {
    const [name, ...plan] = chapters[level];
    const finale = level%4 === 3;
    const zones=[], props=[], blocks=[], spawns=[], route=[], items=[], tasks=[], photos=[];
    const start = {x:0,z:0,yaw:0};
    let z0=4, y0=0, shift=0;
    function section(kind,x,w,d,label,rise,num,style={}){
      const z=z0-d/2;
      zones.push({kind,x,z,w,d,label,num,y:y0,rise,front:z0,back:z0-d,left:x-w/2,right:x+w/2,inside:inside.has(kind),surface:surface(kind),...style});
      z0-=d; y0+=rise;
    }
    if (!finale) plan.push(['safe',plan[plan.length-1][1],10,9,'Schutzraum']);
    for (const [num,[kind,axis,w,d,label,rise=0]] of plan.entries()) {
      const curve=bends[level].find(spec=>spec[0]===num);
      if(curve){
        const [,dx,depth,form,theme,title,mat,indoor]=curve;
        const entry=zones.at(-1).x,leave=entry+dx;
        section('junction',entry+dx/2,Math.abs(dx)+12,depth,title,0,-1,{
          inside:!!indoor,surface:mat,bend:{entry,leave,sign:Math.sign(dx),form,theme,span:Math.abs(dx),masses:[]}
        });
        shift=leave-axis;
      }
      section(kind,axis+shift,w,d,label,rise,num);
    }
    const [place,dir,size,sign,theme]=flanks[level];
    const host=zones.find(q=>q.kind===place);
    const sideX=host.x+dir*host.w/2;
    const wing=host.wing={x:sideX+dir*size/2,z:host.z,y:host.y,w:size,d:host.d,
      rise:0,surface:host.surface,dir,sideX,sign,theme,front:host.front,back:host.back};
    const zoneAt=(x,z)=>zones.find(q=>z>=q.back)||zones[zones.length-1];
    function floor(x,z){
      const q=zoneAt(x,z);
      return q.y+q.rise*Math.max(0,Math.min(1,(q.front-z)/q.d));
    }
    const bounds={x1:Math.min(...zones.map(q=>q.left))-.7,x2:Math.max(...zones.map(q=>q.right))+.7,z1:z0-.5,z2:4.5};
    bounds.x1=Math.min(bounds.x1,wing.x-size/2-.7);
    bounds.x2=Math.max(bounds.x2,wing.x+size/2+.7);
    function block(x,z,w,d,h,mat='concrete',extra={}){
      const index=blocks.length;
      blocks.push({x,z,w,d,y:floor(x,z),h,mat,...extra});
      return index;
    }
    function clear(x,z,r=.62){
      if(z>=4-r||z<z0+r)return false;
      const q=zoneAt(x,z);
      const valid=x>q.left+r&&x<q.right-r||q.wing&&Math.abs(x-wing.x)<size/2-r;
      return valid&&!blocks.some(b=>Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r);
    }
    function nearest(x,z,r=.6) {
      if(clear(x,z,r))return {x,z};
      for(let a=.5;a<18;a+=.5)for(let i=0;i<16;i++){
        const u=x+a*Math.sin(i*Math.PI/8),v=z+a*Math.cos(i*Math.PI/8);
        if(clear(u,v,r))return {x:u,z:v};
      }
      throw Error('Kein freier Standort '+[level,x,z]);
    }
    function item(kind,x,z,yaw=0){
      const p=nearest(x,z,.52);
      items.push({kind,...p,yaw});
    }
    function prop(kind,x,z,w,d,h,angle=0,variant=0,extra={}){
      const index=w&&d&&h?block(x,z,w,d,h,extra.mat||'metal',extra):-1;
      props.push({kind,x,z,w,d,h,angle,variant,index,y:floor(x,z)});
      return index;
    }
    let exit;
    // Die gemeinsame Öffnung liegt in der echten Überlappung beider Grundrisse.
    for (const [i,q] of zones.entries()) {
      const next=zones[i+1];
      const {x,z,w,d,front,back,left,right,kind}=q;
      const def=events[level].find(([n])=>n===q.num);
      const outside=!q.inside;
      const barrierH=outside?2.25:5;
      for(const side of [-1,1]){
        const sx=x+side*(w/2+.13+(q.wing&&side===dir?size:0));
        block(sx,z,.32,d+.06,barrierH+Math.abs(q.rise),'concrete',{side:true,y:Math.min(q.y,q.y+q.rise)});
      }
      if(q.wing){
        const wallH=q.inside?3.68:theme==='service'?1.2:2.84;
        for(const e of [front,back])prop('wall',wing.x,e,size,.32,q.inside?5:2.85,0,'fence');
        prop('screen',sideX,z,.32,d-13,wallH,0,theme,{mat:'concrete'});
        const edge=wing.x+dir*(size/2-1.44);
        const far=back+4.8,near=front-4.8;
        if(theme==='triage'||theme==='nurse'){
          for(const s of [-1,1]){
            prop('bed',edge,z+s*4.5,1.55,2.6,1.28,0,'ward',{low:true});
            prop('iv',edge-dir,z+s*4.5,.24,.24,2.04);
          }
          prop('counter',wing.x-dir*.8,z,3.2,.92,1.1,0,6,{low:true});
        }else if(theme==='waiting'||theme==='cafe'){
          for(const s of [-1,1])prop(theme==='waiting'?'bench':'table',edge,z+s*4,2.22,1.44,1,0,0,{low:true});
          prop('case',wing.x,z,.56,.45,.88);
          prop('ticket',edge,far,1.21,1.4,2.1,-dir*Math.PI/2);
        }else if(theme==='tools'||theme==='cold'||theme==='ski'){
          prop(theme==='cold'?'cooler':'locker',edge,z,1.3,8,2.35);
          prop('rack',wing.x-dir*.9,z+2,1.57,3.42,2.25,0,theme==='cold'?1:0);
          prop('crate',wing.x,z-5,1.3,1.3,1.13,0,0,{weak:true,low:true,mat:'wood'});
        }else{
          prop(theme==='wood'?'logs':theme==='service'?'ac':'machine',edge,z,2.45,5.4,2.1);
          prop('crate',wing.x-dir*.9,z-4.2,1.3,1.3,1.13,0,0,{weak:true,low:true,mat:'wood'});
          if(d>30)prop('drums',edge,near-2,1.66,2.5,2);
        }
      }
      if(!i)prop('wall',x,front,w,.34,barrierH,0,'back');
      if(!next){
        prop('wall',x,back,w,.4,barrierH,0,finale?'end':'safe');
        const label=finale?['In die Rettungslok','In den Helikopter','In die Gondel'][level>>2]:'Schutztür schliessen';
        exit={x,z:finale?back+5:z,w:finale?8:w-.6,d:finale?7:d-.7,label};
        if(!finale) exit.doorIndex=zones[i-1].opening.index;
      }else{
        const a=Math.max(left,next.left), b=Math.min(right,next.right);
        const isSafe=next.kind==='safe';
        const gate=def?tasks.length:undefined;
        const narrow=q.inside||next.inside;
        const fixed=q.bend?.leave??next.bend?.entry;
        const px=fixed??(a+b)/2;
        const pw=Math.min(2*Math.min(px-a,b-px)-.35,isSafe?3.6:def?5.6:narrow?3.9:fixed!=null?6.4:11);
        const portal=(a,b)=>{
          if(b-a>.04)prop('wall',(a+b)/2,back,b-a,.32,narrow?4.4:2.2,0,narrow?'inside':'fence');
        };
        portal(Math.min(left,next.left),px-pw/2);portal(px+pw/2,Math.max(right,next.right));
        let index=-1;
        if(isSafe||def){
          index=block(px,back,pw,.28,3.05,'metal',isSafe?{door:true,safe:true}:{gate});
        }else if(q.kind==='flat'||q.kind==='ward'||q.kind==='niche'||q.kind==='inn'){
          index=block(px,back,pw,.18,2.92,'wood',{door:true});
        }
        q.opening={x:px,z:back,w:pw,index,label:next.label,frame:narrow||!!def,safe:isSafe};
      }
      // Positive Distanzen laufen vom Eingang zum Ausgang. Bereiche vor Portalen
      // bleiben frei, damit Team, Infizierte und Deckungswechsel Platz haben.
      function add(k,u,s,b,t,h,rotation=0,v=0,extra={}) {
        return prop(k,x+u,front-s,b,t,h,rotation,v,extra);
      }
      const car=(u,s,type='compact',rotation=0,alarm=false)=>{
        const big=['bus','lorry','firetruck'].includes(type), mid=['medic','van'].includes(type);
        const wid=big?2.6:mid?2.3:1.9, len=big?8.6:mid?5.8:type==='compact'?3.9:4.65;
        const b=Math.abs(Math.cos(rotation))*wid+Math.abs(Math.sin(rotation))*len*.81;
        const t=Math.abs(Math.sin(rotation))*wid+Math.abs(Math.cos(rotation))*len*.86;
        add('car',u,s,b,t,big?3.1:mid?2.53:1.45,rotation,type,{alarm});
        if(alarm)items.push({kind:'alarm',x:x+u,z:front-s,yaw:rotation});
      };
      const crate=(u,s,v=0)=>add('crate',u,s,1.3,1.25,1.12,0,v,{mat:'wood',low:true,weak:true});
      const counter=(u,s,b=3.1,v=0)=>add('counter',u,s,b,.92,1.08,0,v,{low:true});
      const bench=(u,s,a=0)=>add('bench',u,s,a?.72:2.15,a?2.15:.72,.92,a,0,{low:true});
      const tree=(u,s,v=0)=>add('tree',u,s,.8,.8,4,0,v,{mat:'wood'});
      const slab=(u,s,b,t,v=0)=>add('partition',u,s,b,t,3.38,0,v,{mat:'concrete'});
      const pallet=(u,s,v=0)=>add('rack',u,s,1.48,3.95,2.18,0,v);
      const table=(u,s,v=0)=>add('table',u,s,2,1.6,.97,0,v,{mat:'wood',low:true});
      const lamp=(u,s)=>add('lamp',u,s,.22,.22,4.7);
      const burn=(u,s)=>items.push({kind:'burn',x:x+u,z:front-s});
      const barrier=(u,s,v=0)=>add('barrier',u,s,3,.6,1,0,v,{low:true,weak:true});
      const machine=(u,s,v=0)=>{
        if(kind==='generator'&&v===2)return add('machine',u,s,3.24,2.6,2.24,0,v);
        if(kind==='pipes'&&v===3)return add('machine',u,s,3.3,3.9,2.48,0,v);
        return add('machine',u,s,2.6,3.1,2.48,0,v);
      };
      if(q.bend){
        const b=q.bend,L=b.span;
        const worldX=u=>b.entry+u*b.sign,off=u=>worldX(u)-x;
        const pos=(u,s)=>({x:worldX(u),z:front-s});
        const nature=['rocks','silos','cooling','dynamos','fans'].includes(b.theme);
        // Alle Bauteile teilen die Kollisionsmasse mit der Darstellung.
        function solid(a,c,s,t,h){
          const body={...pos((a+c)/2,(s+t)/2),w:c-a,d:t-s,h};
          block(body.x,body.z,body.w,body.d,h,nature?'concrete':'metal',h<=1.2?{low:true}:{});
          b.masses.push(body);
        }
        b.loop=b.form==='court'||b.form==='fork';
        if(b.loop){
          const offset=b.form==='fork'?2:0;
          const u=L*(level%2?.58:.44);
          const gap=b.form==='fork'?2.47:0;
          if(b.theme==='market'){
            // Das Kühlhaus trennt die beiden Eingänge. Dahinter verbinden
            // zwei Quergänge und eine Mittelgasse die vier niedrigen Theken.
            solid(5.4,11.65,5.4,d-5.2,3.54);
            for(const s of [5.8,d-8.6]){
              solid(14.8,u-gap,s,s+2.8,1.16);
              solid(u+gap,L-5.4,s,s+2.8,1.16);
            }
          }else{
            solid(5.4,u-gap,5.4+offset,d-5.2,3.65+level%3);
            solid(u+gap,L-5.4,5.4,d-5.2-offset,3.65+(level+1)%3);
          }
          if(gap){
            b.crossing=worldX(u);
            spawns.push(pos(u,d*.5));
          }
          // Versetzte Deckung an den beiden Aussenseiten. Links und rechts
          // bleiben voneinander unabhängige Wege bis zum Zusammenfluss.
          if(b.theme==='market'){
            crate(off(2.3),d*.45);crate(off(2.3),d*.515,1);
            pallet(off(L-1.8),d*.37);
          }else if(q.inside){bench(off(1.6),d*.5,Math.PI/2);pallet(off(L-1.65),d*.41);}
          else if(b.theme==='rocks'||b.theme==='lodge'||b.theme==='lift'){
            tree(off(-2),d*.34,1);tree(off(L+2.8),d*.67,1);
            add('stone',off(1.9),d*.61,2.4,2.5,1.65);bench(off(L-2),d*.41,Math.PI/2);
          }else if(b.theme==='solar'){
            add('ac',off(1),d*.55,2.4,4.3,2.2);add('ac',off(L-2),d*.36,2.4,4.3,2.2);
          }else{
            car(off(1.4),d*.54,b.theme==='tram'?'bus':b.theme==='freight'?'lorry':'van',.17*b.sign);
            car(off(L-1.1),d*.37,b.theme==='wash'?'estate':'compact',-.36*b.sign);
          }
          b.lanes=[2.55,d-2.6].map(s=>[pos(0,2.3),pos(-3,s),pos(L*.5,s),pos(L+3,s),pos(L,d-2.25)]);
          b.guide=b.lanes[0];
          item('ammo',worldX(L*.43),front-1.4);item('kit',worldX(L*.57),back+1.4);
          if(b.theme==='boutique'){
            item('mini',worldX(L*.37),front-1.5);
            bench(off(L*.36),d-4.35);
          }
        }else{
          // Zwingende Gegenkehre. Die beiden Gebäuderiegel reichen bis
          // zur jeweiligen Aussenwand. Man muss zur Eingangsseite zurück.
          const first=b.form==='hook'?.22:.31,second=b.form==='hook'?.59:.69;
          const a=L*first,c=L*second;
          const clear1=b.form==='hook'?5.6:7.2,clear2=b.form==='hook'?6.7:5.1;
          solid(a-2.2,a+2.25,.04,d-clear1,4.3);
          solid(c-2.1,c+2.2,clear2,d-.04,4.95);
          b.guide=[pos(0,d-3),pos((a+c)/2,d-3),pos((a+c)/2,2.6),pos(L,2.6),pos(L,d-2.5)];
          if(b.theme==='barn'||b.theme==='sawmill'){
            tree(off(-3),d*.35,1);add('logs',off(L+2.6),d*.52,2.5,6,1.75);
          }else if(b.theme==='bus'||b.theme==='garages'||b.theme==='firstaid'||b.theme==='parking'){
            car(off(-2),d*.44,b.theme==='bus'?'bus':b.theme==='firstaid'?'medic':'estate',.08);
            car(off(L+2.5),d*.53,'saloon',-.25);
          }else if(b.theme==='arcades'){
            table(off(-2.6),d*.36,1);bench(off(L+2.5),d*.58,Math.PI/2);
          }else{machine(off(-2.1),d*.32);machine(off(L+2.35),d*.62,1);}
          item('pills',worldX((a+c)/2),front-d*.58);
          item('pipe',worldX(L+2.7),back+3.25);
        }
        for(const m of b.guide)spawns.push(nearest(m.x,m.z));
        for(const u of [-3.8,L+3.8])for(const s of [3,d-3])spawns.push(nearest(worldX(u),front-s));
      }
      switch(kind){
        case 'avenue':
          lamp(-5.4,4); tree(-7.8,7); car(4.3,9,'police',-.31);
          barrier(2.7,5); car(-4.7,14,'estate',.12,true); tree(7.7,15);
          car(4.6,22,'bus',.24); burn(3.1,23); lamp(-6.6,22); add('bicycle',-8.7,18,.57,1.85,1.1);
          barrier(-.4,19); bench(-8.9,24,Math.PI/2); break;
        case 'flat':
          slab(2.2,4.75,.2,9.5); slab(-6.35,8.4,1.3,.16);
          add('sill',-4.35,8.4,2.7,.22,.85,0,0,{mat:'glass',low:true,weak:true});
          add('bed',4.65,4.7,2.15,2.7,1,0,'home',{low:true});
          add('kitchen',-6.24,4.5,1.3,6.3,2.3); table(-2.5,5,1);
          add('sofa',-1.65,11,3.2,1.12,1.06,0,0,{low:true});
          add('media',-6.4,13,1,3,1.5); add('case',2.65,14,.6,.6,.8);
          slab(4.6,12,4.8,.2); add('sink',5.8,15.4,1.4,2.5,1); break;
        case 'garden':
          tree(7,4); tree(-9,9); tree(-6,19); lamp(7,19);
          add('swing',.4,11,4.3,1,2.6); add('slide',-5,13,2.1,4,2);
          bench(8.6,15,Math.PI/2); add('bicycle',-10.5,16,.55,1.85,1.1);break;
        case 'garage':case 'deck':
          for(const u of [-5.9,5.9])for(const s of [6,d-7])add('pillar',u,s,.77,.77,4);
          car(-8.8,9,'van',.12);car(4,12,'estate',-.43);car(-2.1,d-9,'compact',1.17,kind==='deck');
          car(9,6,'saloon',.06);barrier(8,d-5);break;
        case 'lane':lamp(-3.8,6);bench(3.6,9,Math.PI/2);car(-1.9,14,'compact',.14,true);add('bicycle',3.6,17,.6,1.85,1.1);break;
        case 'diner':case 'grill':
          for(const u of [-5.2,4.8])for(const s of [4.6,9.9])table(u,s,kind==='grill'?2:0);
          counter(1,7,3.5,2);if(kind==='grill'){add('kitchen',-7.5,10,1.2,7,2.3);bench(5,14);}break;
        case 'market':case 'church':
          add('fountain',0,d*.5,5.8,5.8,1.4);lamp(-8,5);lamp(7,d-4);bench(0,d*.5+5);
          if(kind==='market'){
            for(let i=0;i<4;i++)add('stall',i%2?-8:8,9+Math.floor(i/2)*11,4,2.3,2.23,0,i);
            car(12,21,'van');tree(-11,14);tree(1,6);
          }else{tree(8,8,1);tree(-7,14,1);add('monument',-8,6,2.4,2.4,4);}
          break;
        case 'pharmacy':counter(-2.4,6,6,3);pallet(3.7,9,2);pallet(-4.6,11,2);break;
        case 'arcade':for(let s=3;s<d;s+=5.6)add('pillar',-3.5,s,.55,.55,4.1);table(4.4,8);table(4.4,12);bench(2.6,17);break;
        case 'street':case 'square':case 'hospital':case 'portal':
          car(-4.3,7,kind==='hospital'?'medic':'estate',.22,true);
          car(4,13,kind==='portal'?'firetruck':kind==='square'?'bus':kind==='hospital'?'medic':'police',-.45);
          lamp(7.8,5);lamp(-8,16);barrier(-3.5,14);if(kind==='street'||kind==='portal')burn(6,12);break;
        case 'station':case 'ticket':
          for(const dir of [-1,1]){
            for(let j=0;j<3;j++)add('ticket',dir*(w/2-1),5.4+j*1.55,1.1,1.35,2.25,dir*Math.PI/2,j);
            bench(dir*4.5,9,Math.PI/2);bench(dir*4.5,13,Math.PI/2);
            add('case',dir*3.2,11,.8,.6,.86);
          }
          counter(0,14,3.8,4);if(kind==='station')add('kiosk',-7.3,19,5.4,4.2,3.2);break;
        case 'subway':for(let j=-2;j<=2;j++)add('pillar',j*4.5,5,.83,.83,4);bench(6,8);add('case',-8,4,.83,.64,.81);break;
        case 'platform':bench(-4.6,6,Math.PI/2);bench(3.5,10,Math.PI/2);add('case',2,9,.8,.6,.8);break;
        case 'carriage':for(const u of [-1.61,1.61])for(let j=3;j<18;j+=1.9)add('seat',u,j,1.35,.66,1.33,0,0,{low:true});break;
        case 'service':case 'works':case 'generator':case 'plant':case 'pipes':case 'utility':case 'bunker':case 'winch':
          if(w>11){machine(-w/2+2.2,5,1);machine(w/2-2.2,d-6,2);crate(1.5,7);}
          if(d>22){machine(-3.4,13,3);add('drums',6,8,1.8,2.5,2);}
          if(kind==='winch')add('winch',-4.5,17,6.2,6.2,3.38);
          if(kind==='utility'){add('locker',2.8,7,1.15,4,2.2);crate(-2.4,13);}
          break;
        case 'yard':case 'crossing':case 'depot':case 'timber':
          add(kind==='timber'?'logs':'container',-5.6,8,3,8.6,2.85,0,1);
          if(kind!=='crossing')add(kind==='timber'?'logs':'container',6,13,3,8.6,2.85,0,2);
          if(kind==='depot'){
            add('container',-11,24,3,11.7,2.85,0,0);add('forklift',8.8,24,3,4,2.85);
            add('wagon',13.7,16,3.25,22,3.9);barrier(-3.7,28);crate(3,22);
          }else if(kind==='crossing'){car(6,9,'lorry',-.27);barrier(-1.1,7);}
          else{crate(1,7);crate(-1,d-5);}
          lamp(-w*.41,d-4);break;
        case 'petrol':
          for(const u of [-5,5])for(const s of [9,17])add('pump',u,s,1.3,1.85,2.2);
          car(-2.8,10,'estate',.07,true);car(7.6,15,'van',-.12);
          add('motorbike',-5,21,.8,2,1.35);add('price',10,5,2.5,1,6.6);burn(7.3,18.5);break;
        case 'workshop':add('hoist',-4.2,8,3.6,5.6,3.7);add('locker',7,7,1.8,6,2.2);machine(4,14,1);crate(-1,11);break;
        case 'suburb':car(5.6,8,'compact',.24);car(-5,17,'firetruck',-.25);lamp(8,16);tree(-8,7);tree(9,22);break;
        case 'roundabout':add('island',0,14,8,8,1.5);car(-8,13,'saloon',.2);tree(10,8);lamp(7,18);barrier(0,6);add('motorbike',0,21,.8,2,1.3);break;
        case 'mall':
          for(const u of [-8,8])for(const s of [6,15,24]){add('pillar',u,s,1.1,1.1,6.8);bench(u*.71,s);}
          add('kiosk',1,13,4.65,4.7,3.2);add('fountain',-2,25,5.2,5.2,1.7);break;
        case 'fashion':for(const u of [-5.2,0,5.2])add('clothes',u,8,3,1.2,1.8);counter(-3.1,14,4,5);break;
        case 'grocery':
          for(const u of [-9,-4,1,6,11])for(const s of [8.4,13.7])pallet(u,s,1);
          for(const u of [-9,-4,1,6])counter(u,21,3.5,1);
          add('cart',3,17,1.34,.85,1);add('cooler',-12.4,9,1.7,12,2.4);
          slab(-9.75,25,7.3,.2);
          add('sill',-4.75,25,2.7,.22,.88,0,0,{mat:'glass',low:true,weak:true});break;
        case 'storage':for(const u of [-6,-1,5.5])pallet(u,7);crate(3,12);crate(2,14);add('forklift',-4,15,2.8,4.1,2.6);break;
        case 'reception':
          counter(-4.2,9,6.2,6);counter(-.8,10,1.2,6);for(const u of [3.4,6.6])for(const s of [5,8,11])bench(u,s);
          add('wheelchair',-5,15,.87,1.2,1.1);add('locker',-9,5,1,4,2.3);break;
        case 'ward':
          for(const dir of [-1,1])for(let j=0;j<3;j++){
            slab(dir*6.2,3.8+j*7,5.6,.2,2);
            add('bed',dir*5.7,7+j*7,2.65,1.45,1.35,dir*Math.PI/2,'ward',{low:true});
            add('iv',dir*4.6,6+j*7,.25,.25,2.1);
          }
          add('wheelchair',-1,14,.8,1.1,1.1);break;
        case 'theatre':add('bed',0,7.5,1.6,2.65,1.4,0,'surgery',{low:true});machine(-5,9,4);pallet(6,6,2);add('iv',1.25,7,.25,.25,2.1);break;
        case 'roof':case 'aircon':case 'heliport':
          for(const u of [-1,1])for(let j=0;j<2;j++)add('ac',u*(w/2-4.8),7+j*10,4.4,6,2.45,0,j);
          if(kind==='roof')add('dish',2,11,2.8,2.8,4);
          if(kind==='aircon'){add('aerial',0,9,2.4,2.4,8);barrier(-2,19);}
          if(kind==='heliport'){crate(-5,20);crate(4,11);barrier(4,23);}
          break;
        case 'village':case 'chalets':case 'blizzard':
          for(const dir of [-1,1]){tree(dir*(w/2-1.6),dir===1?7:12,1);lamp(dir*(w/2-2.5),dir===1?17:5);}
          car(-3.2,17,'estate',-.18,kind==='village');
          if(kind==='village'){add('monument',2.5,25,2,2,3);bench(5.5,22);}
          else bench(4,14);break;
        case 'inn':counter(-4,8,6,7);add('sofa',4.9,9,3.5,1.2,1.18,0,1,{low:true});add('case',-5,6,.77,.59,1);add('hearth',8.4,13,2.6,3,3.4);break;
        case 'lounge':table(-4,5,0);table(4,10,2);add('locker',6.7,5,1.3,6,2);break;
        case 'forest':case 'woods':
          for(let j=0;j<13;j++)tree((j%2?-1:1)*(3.1+(j*7%8)),3+j*(d-6)/13,1);
          add('logs',kind==='forest'?2.5:-3,12,2.5,6,1.75);add('stone',-3,6,2.4,2.5,1.65);break;
        case 'mill':add('logs',-8,13,4,16,2.4);machine(0,8,2);add('belt',3,15,2.5,12,1.3);add('forklift',-2,19,2.7,4,2.55);break;
        case 'tunnel':case 'wrecks':
          car(-3.2,7,'lorry',-.16);car(2.5,13,'saloon',-.64,kind==='tunnel');car(-2,22,'van',.43);
          burn(-3.3,19);barrier(2.7,d-7);if(kind==='tunnel')car(-4,29,'compact',-.09);break;
        case 'niche':add('locker',-3,7,1.3,4,2);bench(2.2,8,Math.PI/2);break;
        case 'cable':add('winch',-8,10,6,6,3.4);add('winch',8,11,6,6,3.4);add('machine',10,26,3,5,2.7);barrier(-4.4,23);crate(5,20);break;
        case 'safe':add('locker',-4.25,5,.98,4.5,2.2);counter(2.8,7.7,3.3,8);break;
      }
      if(def){
        const [,kind,label,seconds]=def;
        const px=q.opening?q.opening.x:x;
        const p=nearest(px+(q.opening?-1.16:1.35),back+(q.opening?2.9:17),.8);
        tasks.push({...p,kind,label,seconds});
        // Das Bedienfeld steht knapp hinter der erreichbaren Standposition.
        block(p.x,p.z-.7,.96,.44,1.61,'metal',{console:true});
        if(relays[level]){
          const [mode,u,s,sign,title]=relays[level];
          const point=nearest(x+u,front-s,.9);
          tasks.at(-1).relay={...point,mode,sign,label:title};
          block(point.x,point.z-.7,.9,.44,1.61,'metal',{console:true});
        }
      }
    }
    let loopRoute;
    route.push({...start});
    for(const [i,q] of zones.entries()){
      const {x,z,w,d,front,back,opening}=q;
      const task=tasks[events[level].findIndex(([n])=>n===q.num)];
      if(q.bend){
        if(q.bend.loop)loopRoute=route.length;
        route.push(...q.bend.guide.map(p=>nearest(p.x,p.z,.4)),nearest(opening.x,back-1.4,.4));
        continue;
      }
      const p=nearest(x,z+1.4);
      if(q.kind!=='safe'){
        route.push(p);
        if(task)route.push({x:task.x,z:task.z});
        if(opening)route.push(nearest(opening.x,back+1,.4),nearest(opening.x,back-1.4,.4));
        if(!q.rise){
          for(let s=4;s<d-1;s+=4.5)for(const dir of [-1,1]){
            const a=nearest(x+dir*(w/2-1.6),front-s,.6);
            if(a.z<-9)spawns.push(a);
          }
          // Die Verladekante und das Nachbargleis bleiben für Bewegungen frei.
          if(i) item(['pills','pipe','ammo','molotov','kit'][i%5],q.kind==='timber'?x-9.58:x-w*.28,z+3);
          item(['gas','fuel','extinguisher'][(level+i)%3],q.kind==='platform'?x+3.75:x+w*.29,z-3.1);
        }
      }
    }
    route.push({x:exit.x,z:exit.z});
    const flankRoute=[nearest(wing.x,wing.front-3.4),nearest(wing.x,wing.z),nearest(wing.x,wing.back+3.4)];
    spawns.push(...flankRoute.filter(p=>p.z< -10));
    item(level%2?'kit':'ammo',wing.x-dir*.54,wing.back+3.2);
    item(level%3?'molotov':'pills',wing.x+dir*.39,wing.front-3.4);
    item('pump',-1.65,-1.8); item('dual',1.65,-1.8);item('ammo',-2.9,.5);
    item('kit',2.65,.5);item(level%2?'pipe':'molotov',2.8,-2.5);
    const roomy=zones.slice(1).filter(q=>!q.rise&&!q.bend&&q.w>=10&&q.kind!=='safe');
    const mid=roomy[Math.floor((roomy.length-1)/2)];
    const before=roomy[roomy.length-1];
    item('rescue',mid.right-1.05,mid.back+3.6);
    item(['m16','auto','mini'][level%3],mid.x-1,mid.front-3.1);
    item(['auto','mini','m16'][level%3],before.x+1.2,before.front-2.4);
    item('ammo',before.x-2.6,before.front-3.1);
    // Die Aktion nach dem Funkspruch ist ein eigener Auftrag. Tore, die beiden
    // Verteidigungen und der Startpunkt im Überlebensmodus behalten ihre Indizes.
    let rescue=null;
    if(finale){
      const [kind,dx,dz,label]=({
        3:['train',10,6.9,'Weiche freigeben'],
        7:['heli',-6.1,6,'Landezone sichern'],
        11:['gondola',-7,4.5,'Bremse lösen']
      })[level];
      const point={x:exit.x+dx,z:exit.z+dz,label};
      // Das Pult steht seitlich am Bedienplatz, ausserhalb des Laufwegs zum
      // Einstieg. Auf dem Dach bleiben drei Meter rund ums Leuchtfeld frei.
      const panel=block(point.x+Math.sign(dx)*(kind==='heli'?3.85:.94),
        point.z-.69,.88,.62,1.52,'metal',{console:true});
      rescue={kind,point,panel,plan:finales[kind]};
      item('turret',exit.x-2.8,exit.z+10.8,Math.PI);
      item('kit',exit.x+2.95,exit.z+8.8);item('ammo',exit.x-1.25,exit.z+9.5);item('pipe',exit.x+3,exit.z+10.2);
    }else{
      item('kit',exit.x-2.9,exit.z);item('ammo',exit.x+2.9,exit.z-.9);item('uzi',exit.x+1.8,exit.z-.9);
    }
    // Feste Indizes zuerst vergeben. Varianten ergänzen ausschliesslich das
    // Ende der Listen, damit Tür-, Pult-, Auto- und Objekt-IDs stabil bleiben.
    let barrier=null,cache=null,sensor=null;
    const overlaps=(p,w,d,r=0)=>blocks.some(b=>
      Math.abs(p.x-b.x)<(w+b.w)*.5+r&&Math.abs(p.z-b.z)<(d+b.d)*.5+r);
    const occupied=(p,w,d)=>items.concat(spawns,route).some(a=>
      Math.abs(p.x-a.x)<w*.5+.46&&Math.abs(p.z-a.z)<d*.5+.46);
    if(variant?.lane===0||variant?.lane===1){
      const q=zones.find(q=>q.bend?.loop),b=q.bend,m=b.masses[0],lane=variant.lane;
      // Quer zur Laufrichtung, vom Mauerfuss bis zur Fassade. Auch beim
      // versetzten Vorderhaus der fünf Passagen bleibt kein Spalt.
      const from=lane?q.back+.16:m.z+m.d/2,to=lane?m.z-m.d/2:q.front-.16;
      const form=closures[b.theme], [w,h]=dimensions[form],d=to-from;
      const p={x:b.entry+b.sign*8.2,z:(from+to)/2};
      if(d>4&&Math.abs(p.x-m.x)+w/2<m.w/2&&!overlaps(p,w,d,-.001)&&!occupied(p,w,d)){
        const index=block(p.x,p.z,w,d,h,form==='timber'?'wood':'metal',{obstruction:true});
        barrier={...p,w,d,h,lane,form,index};
        b.guide=b.lanes[1-lane];
        route.splice(loopRoute,b.guide.length,...b.guide.map(p=>nearest(p.x,p.z,.4)));
      }
    }
    if(['auto','m16','mini'].includes(variant?.cache)&&['kit','pills'].includes(variant.medical)&&
        ['molotov','pipe'].includes(variant.throwable)){
      const x=wing.x+dir*(size/2-.86),z=wing.front-3.13,w=1.04,d=3.04,h=2.29;
      const p={x,z},point={x:x-dir*1.09,z};
      const pickups=[variant.cache,variant.medical,variant.throwable].map((kind,i)=>({
        kind,bonus:true,x:point.x,z:z+[0,1.06,-1.06][i],yaw:dir*(i?.2:1.09)
      }));
      if(!overlaps(p,w,d,.08)&&!occupied(p,w,d)&&pickups.every(a=>clear(a.x,a.z,.4)&&
           items.every(b=>Math.hypot(a.x-b.x,a.z-b.z)>.63))){
        const index=block(x,z,w,d,h,'metal',{locker:true});
        cache={...point,index};
        items.push(...pickups);
      }
    }
    const sensorSite=sensors[level];
    if(variant?.incident==='alarm'&&sensorSite){
      const [location,dx,s]=sensorSite;
      const zone=zones.findIndex(q=>(q.bend?.theme||q.kind)===location);
      const entry=zones[zone-1].opening,x=entry.x+dx,z=entry.z-s;
      const p={x,z:z-.73},w=.84,d=.42;
      if(clear(x,z,.49)&&!overlaps(p,w,d,.18)&&!occupied(p,w,d)){
        const index=block(x,p.z,w,d,2.18,'metal',{sensor:true});
        sensor={x,z,zone,index};
      }
    }
    // Acht begehbare Blickpunkte mit freier Schulter, in Laufrichtung sortiert.
    const shots=zones.filter(q=>q.kind!=='safe'&&!q.rise);
    // Bei Seitengängen und Einrichtung die Sicht auf einen Bildausschnitt
    // abwägen, nicht nur den Boden am Kamerapunkt. Eine Blickrichtung wird
    // verworfen, sobald ein Schrank oder ein Pfeiler im Vordergrund steht.
    function viewSpace(a,yaw){
      let score=0;
      for(const delta of [-.84,-.4,0,.4,.84]){
        const dx=Math.sin(yaw+delta),dz=-Math.cos(yaw+delta);
        let d=0;
        for(;d<12;d+=.46){
          const x=a.x+d*dx,z=a.z+d*dz;
          if(blocks.some(b=>b.h>1.18&&Math.abs(b.x-x)<b.w/2+.15&&Math.abs(b.z-z)<b.d/2+.15))break;
        }
        score+=Math.sqrt(d)*(delta===0?1.65:1);
      }
      return score;
    }
    for(let j=0;j<8;j++){
      const n=Math.floor(j*shots.length/8), q=shots[n], second=j>0&&Math.floor((j-1)*shots.length/8)===n;
      if(q.bend){
        const {entry,sign,span,loop,guide}=q.bend;
        const target=loop?{x:entry+sign*span*.4,z:q.front-3.5}:guide[1];
        const p=nearest(entry-sign*2.1,q.front-1.8,.66);
        photos.push({...p,yaw:Math.atan2(target.x-p.x,p.z-target.z)-sign*(loop?.24:.07),pitch:.04});
        continue;
      }
      let best=-Infinity,shot;
      for(const rel of [-.34,-.16,0,.16,.34]){
        const a=nearest(q.x+rel*q.w,q.front-(second?q.d*.73:2.3),.75);
        const reverse=second&&j!==7;
        let targetX=second&&!reverse&&q.opening?q.opening.x:q.x;
        let targetZ=q.front-(reverse?.3:second?.97:.6)*q.d;
        if(q.kind==='subway'){targetX=q.x-8;targetZ=q.z-2.1;}
        const yaw=Math.atan2(targetX-a.x,a.z-targetZ);
        const score=viewSpace(a,yaw)+Math.abs(rel)*1.65;
        if(score>best){
          shot={x:a.x,z:a.z,yaw,pitch:second?-.058:q.inside?-.034:.043};best=score;
        }
      }
      photos.push(j===0?{...start,pitch:.033}:shot);
    }
    // Die Anker gehören zum Grundriss. Die Regie verändert nur den Spielstand.
    // Bewegliche Requisiten behalten dieselbe Blocknummer wie beim Kartenbau.
    let scene=null;
    if(variant&&variant.scene!==false){
      const [kind,x,z,warning,duration,options]=[
        ['glass',-29,-109.56,3,5,{control:[-27.95,-107.42,'Hupe ausschalten']}],
        ['bell',24,-75.5,2.5,5],
        ['train',-15.15,-113,2.5,3.6,{w:2.7,d:9,h:3,dz:-23}],
        ['wagon',31.7,-139,2.7,2.8,{dz:-2.4}],
        ['bus',39,-111.12,2.6,3.2,{dz:-3}],
        ['grille',-32.5,-91.4,3,1.7,{w:3.6,d:.25,h:3.05,control:[-35,-88.33,'Gitter stoppen']}],
        ['bed',39.7,-77,2.3,2.6,{dx:-3.8}],
        ['vent',31.7,-158,2.4,4],
        ['snow',-39.8,-72.5,2.5,3.4],
        ['logs',12.4,-127,3,3.2,{control:[13.8,-122.64,'Winde abschalten']}],
        ['smoke',-13.2,-160,2.4,5],
        ['cabin',18.8,-142,2.5,4,{w:2.4,d:3.2,h:3}]
      ][level];
      const p=props.find(a=>Math.abs(a.x-x)+Math.abs(a.z-z)<.01);
      scene={id:level,kind,x,z,y:floor(x,z),yaw:p?.angle||0,zone:zones.indexOf(zoneAt(x,z)),
        w:p?.w,d:p?.d,h:p?.h,index:p?.index,dx:0,dz:0,warning,duration,...options};
      if(scene.control){
        const [x,z,label]=scene.control;
        scene.control={x,z,y:floor(x,z),label};
      }
      // Zusätzliche Körper gehören nur zur Szene. So bleiben die Block- und
      // Tür-IDs der Grundkarte auch für unbekannte Varianten stabil.
      if(kind==='grille'||kind==='train'||kind==='cabin'){
        scene.index=blocks.length;
        scene.block={x,z,y:scene.y,w:scene.w,d:scene.d,h:scene.h,mat:'metal',scene:true};
      }
      if(kind==='logs')scene.block={x:10,z,y:scene.y,w:1.8,d:6,h:1.1,mat:'wood',scene:true};
      if(kind==='train'){
        for(const a of spawns)if(a.x>-17.1 && a.z<-116 && a.z>-133)
          Object.assign(a,nearest(-20.9,a.z,.6));
      }
    }
    return {level,name,start,bounds,zones,wing,flankRoute,props,blocks,spawns,items,tasks,route,exit,rescue,photos,floor,zoneAt,
      scene,
      barrier,cache,sensor,
      indoor:(x,z)=>zoneAt(x,z).inside,surface:(x,z)=>zoneAt(x,z).surface};
  }
  L.chapterNames=chapters.map(([name])=>name);
  L.map=map;
})(globalThis.L4=globalThis.L4||{});
