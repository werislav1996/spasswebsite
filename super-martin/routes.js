/* Super Martin · Regiebuch. Weltkoordinaten, keine zufällige Geometrie.
   Bei Hochhäusern ist die Höhe negativ. Die Flaggen speichern auch das Stockwerk. */
(function (root) {
  'use strict';
  const SM = root.SM ||= {};
  const T = SM.Tour = {};
  T.worlds = [
    ['Die WG','flat','#ffc679'], ['Alpenpost','alps','#94efff'], ['Dosenwerk','mill','#c3afff'],
    ['Burgerbucht','bay','#ffbe76'], ['Katzenminzenwald','wood','#9bfd8c'], ['Martin City','city','#ff9bbc'],
    ['Himmel über Nassfutter','sky','#ffedab'], ['King Teds Festung','keep','#ff8566'],
    ['Die Nachtschicht der Geschäftsleitung','late','#86ffe0']
  ];
  T.powers = {
    burger:['Burger','#ffb345','Macht dich gross. Du kannst Ziegel zerschlagen.',[55,59,62,67]],
    chili:['Feuer','#ff673d','X / B schickt eine hüpfende Chili los.',[63,70,75,82]],
    cat:['Katze','#ffa0c4','An Kratzwänden Richtung halten und springen.',[76,83,81,88]],
    glide:['Gleiter','#ffeb70','Sprung halten und mit der Jacke gleiten.',[65,69,76,81,88]],
    ice:['Eis','#8befff','X / B friert Gegner als Tritt ein.',[91,86,79,74]],
    magnet:['Magnet','#ff6787','Metall folgt dir. Münzen auch.',[52,64,55,67,71]],
    ghost:['Geist','#d2acff','X / B an der gestreiften Geisterwand.',[81,80,75,74,68]],
    off:['Feierabend','#8effae','12 Sekunden freie Fahrt und mehr Tempo!',[60,67,72,76,79,84]]
  };
  T.gates={
    '1-4':['burger','1-S'], '2-4':['ice','2-6'], '3-4':['magnet','3-6'],
    '4-2':['chili','4-S'], '5-1':['cat','5-4'], '6-2':['ghost','6-5'],
    '7-1':['glide','7-S'], '8-1':['off','8-4'], '5-4':['joshi','5-6']
  };
  const oldTins={
    '1-1':[[960,352],[2490,210],[8050,220]], '1-2':[[557,362],[3500,330]], '1-3':[[640,350],[1880,350]],
    '2-1':[[810,346],[3790,340]], '2-2':[[703,338],[3630,260]], '2-3':[[801,342],[2110,335]],
    '3-1':[[777,344],[3910,322]], '3-2':[[680,360],[3460,329]], '3-3':[[815,340],[2240,329]]
  };
  const can=([x,y])=>({x:x-18,y:y-20,w:36,h:40,collected:false});
  T.prepare=(s,c)=>{
    s.world=+c.id[0]; s.cameraY=0; s.reserve=null;
    s.medals=s.tin?[s.tin]:[];
    s.medals.push(...(oldTins[c.id]||c.tins).map(can));
    if(c.top!=null){
      s.exit.y=c.top-120; s.goalFlag.y=c.top; s.princess.y=c.top-120;
      s.checkpoints.forEach((cp,i)=>cp.floor=c.floors[i]);
    }
    if(c.id==='4-4'){
      s.startFloor=s.platforms.find(a=>a.type==='pier').y;
      s.goalFlag.y=s.startFloor;s.princess.y=s.exit.y=s.startFloor-120;
    }
    if(s.escapeStart!=null){
      const flag=s.checkpoints.find(cp=>cp.x>s.escapeStart);
      flag.escape=true;
    }
    if(c.id==='2-3')s.boss.name='Schneekater · Lawinenkater';
    if(T.gates[c.id]){
      const [power,to]=T.gates[c.id];
      s.hatch={x:434,power,to,open:false};
      s.blocks.push({x:310,y:268,w:44,h:44,type:'hidden',content:'coin',used:false,bump:0});
      s.coinsList.push({x:332,y:341,collected:false},{x:332,y:379,collected:false});
    }
    // Hinter der niedrigen Ziegeldecke liegen optionale Münzverstecke.
    const tunnel={'1-4':3580,'3-5':4160,'5-1':3610}[c.id];
    if(tunnel){
      s.cellar=tunnel+77;
      s.platforms.push({x:tunnel,y:353,w:154,h:26,type:'tunnel'});
      for(let i=0;i<4;i++)s.coinsList.push({x:tunnel+22+36*i,y:416,collected:false});
    }
    s.sections.forEach((area,i)=>{if(c.floors&&i)area.floor=c.floors[i-1];});
    return s;
  };
  T.install=(courses,route)=>{
    courses.forEach(c=>c.legacy=true);
    // Jede Strecke legt die Lücken, drei Dosen, Vorräte und Begegnungen fest.
    function level(id,name,intro,exit,flags,gaps,tins,build,finish='Lieferung angekommen!'){
      const theme=T.worlds[+id[0]-1][1];
      const c={id,name,theme,intro,finish,spawn:88,width:Math.max(960,exit+180),exit,flags,tins,hidden:id.endsWith('S')};
      c.build=()=>{
        const kit=route(c,gaps,[[0,name],...flags.map((x,i)=>[x,i?'Zielgerade':'Zweite Etappe'])]);
        const {s,enemy,arena,item,lever}=kit;
        Object.assign(s,{tour:true,worldWidth:c.width,zones:[],crates:[],ropes:[],traps:[],rails:[],lines:[]});
        const zone=(kind,x,end,value=0,y=0)=>{
          const area={kind,x,end,value,y};s.zones.push(area);return area;
        };
        function floor(x,y,w,kind='shelf',props={}){
          const a={x,y,w,h:20,type:kind,oneWay:true,...props};s.platforms.push(a);return a;
        }
        function move(kind,x,y,w,dx=0,dy=0,rate=1.45,phase=0){
          if(!dx&&!dy)return floor(x,y,w,kind);
          const a=floor(x,y,w,kind,{rail:true,baseX:x,baseY:y,dx,dy,rate,phase});
          a.x+=Math.sin(phase)*dx;a.y+=Math.sin(phase)*dy;s.rails.push(a);return a;
        }
        function foe(kind,x,y=406,patrol=94){
          enemy(x,kind,patrol);
          const e=s.enemies.at(-1); Object.assign(e,{y,originY:y,custom:true,vx:-55,tick:0,warning:false});
          if(kind==='stamp')Object.assign(e,{w:68,h:65});
          if(kind==='snap'){e.hidden=true;e.y=444;}
          if(kind==='thorn'||kind==='stamp'||kind==='snap')e.spiny=true;
        }
        function boss(kind,name,left){
          arena(kind,name,left,120,112);s.boss.tour=true;
          s.pickups.at(-1).type='chili';
          if(kind==='sweeper'){s.boss.standing=s.boss.h=89;s.boss.y=355;}
          if(kind==='presser'){kit.belt(left+164,left+710,-94,true);lever(left+110);lever(left+703);}
          if(kind==='captain'){
            zone('tide',left,left+820,399);
            for(let i=0;i<3;i++)move('deck',left+16+i*262,379,254,0,(i-1)*36,1.6,0);
          }
          if(kind==='plant')for(let i=0;i<3;i++)move('bud',left+95+i*231,360,120,0,65,1.6,i*2);
          if(kind==='chief'){
            s.boss.lifts=[0,1].map(i=>move('lift',left+112+i*506,344,134,0,92,1.5,Math.PI*i));
          }
          if(kind==='pilot')for(let i=0;i<3;i++)move('wing',left+64+i*250,361,174,44,32,1.35,i);
          if(kind==='final'){
            for(let i=0;i<2;i++)move('wall',left+142+i*370,378,168,74,52,1.8,Math.PI*i);
            s.escapeStart=left+810;
          }
          s.sections.push({x:left,name,theme});
        }
        function mount(x){s.mount={x,spawnX:x,y:372,w:70,h:72,available:true,anim:0};}
        function trap(kind,x,w=90,offset=0){s.traps.push({kind,x,w,offset});}
        function rope(x,top,bottom){s.ropes.push({x,top,bottom});}
        function crate(x,y=400){s.crates.push({x,y,w:44,h:44,vx:0,vy:0});}
        function chat(x,who,text){s.lines.push({x,who,text});}
        function wall(x,height,kind='scratch',base=444,w=68){
          floor(x,base-height,w,kind,{h:height,oneWay:false});
        }
        function press(x,offset=0){s.presses.push({x,w:112,offset,bottom:187,signal:'green'});}
        function wind(x,end,speed,offset=0){s.winds.push({x,end,speed,offset});}
        function ramp(x,w,h){floor(x,444-h,w,'ramp',{h});}
        function cache(x,type,y=444){item(x,type);Object.assign(s.pickups.at(-1),{y:y-34,supply:true});}
        build({...kit,zone,floor,move,foe,boss,mount,trap,rope,crate,chat,wall,press,wind,ramp,cache});
        return s;
      };
      courses.push(c);return c;
    }
    level('1-4','Das Sofa bebt','Lara: Über den zwei Münzen steckt ein Schalter.',3840,[1730],
      [],[[825,249],[1980,162],[2990,243]],
      ({cache,foe,floor,row,ramp,chat,crate})=>{
        cache(575,'burger');floor(725,333,255,'cushion');foe('burger',1320);foe('wing',1880,295,65);crate(1490);
        floor(1600,328,160);floor(1820,224,247,'cushion');row(1840,185,4);
        chat(2340,'diana','Das war mein Sofa. Die Rechnung kommt per Einschreiben.');
        ramp(2400,365,118);floor(2860,333,244,'cushion');foe('mixer',3520);
        // Auf den Polstern zum hohen Regal oder unten hinter dem Sofa durch.
        floor(1030,384,155,'spring');floor(1210,182,215,'cushion');row(1245,139,4);
        floor(2100,288,230,'cushion');floor(3130,390,138,'spring');row(3230,194,3);
      });
    level('1-5','Badetag mit Gegenstrom','Über den Wannenrand! Sprung zum Schwimmen, ↓ zum Tauchen.',4270,[2090],
      [],[[850,235],[2610,376],[3780,191]],
      ({zone,cache,foe,floor,move,chat,row})=>{
        // Die Innenkante der Keramik und das Wasservolumen teilen sich die Koordinaten.
        function bath(x,end,y,flow){
          for(const edge of [x-44,end])floor(edge,y-8,44,'rim',{oneWay:false,h:452-y});
          return zone('water',x,end,flow,y);
        }
        cache(290,'ice');bath(520,1260,328,0);
        row(623,350,4,49);row(982,386,4,53);
        move('soap',1460,344,115,105,38);foe('scrubbot',1800);
        floor(2148,344,58,'tile');
        const whirlpool=bath(2250,3100,235,-68);
        whirlpool.shelter=floor(2480,308,206,'tile',{oneWay:false});foe('eel',2860,316);
        floor(2960,348,106,'tile');row(2320,304,4,42);
        chat(1790,'lara','Gegen die Düsen hilft Anlauf. Unter der Stufe ist das Wasser ruhig.');
        // Der breite Wannenrand führt über zwei trockene Stufen zur flachen Dusche.
        floor(3144,227,152,'tile',{h:217,oneWay:false});
        floor(3296,316,150,'tile',{h:128,oneWay:false});
        bath(3490,4080,388,0).shower=true;
        zone('jet',3706,3850,701,388);row(3550,410,3,41);
        chat(3120,'diana','Die Brause läuft rückwärts! Halte im Schaum die Sprungtaste.');
      });
    level('1-6','Saugbert auf dem Balkon','Wenn der Motor röhrt, spring über die Blumenkästen!',4230,[1830,2790],
      [[1540,1700]],[[620,342],[1400,276],[2580,320]],
      ({s,cache,foe,floor,chat,boss,lever,row})=>{
        cache(250,'burger');s.chase={kind:'vacuum',start:425,end:2740,speed:152};
        floor(1280,345,185,'pot');foe('handvac',1980,284);row(1890,387,5);
        floor(820,374,153,'pot',{oneWay:false,h:70});
        floor(1025,271,177,'pot');floor(2170,342,211,'pot',{oneWay:false,h:102});
        row(1041,225,4);
        chat(2490,'lara','Öffne den Gartenschrank mit ↓. Lock ihn hinein!');
        boss('sweeper','Saugbert XL',3100);lever(3300,'door');lever(3740,'door');
      },'Saugbert saugt jetzt draussen.');
    level('2-4','Das rutschige Postdorf','Auf Eis früh bremsen. ↓ gibt am Hang Schub.',4410,[2130],
      [[2510,2720]],[[1000,303],[1910,251],[3420,270]],
      ({cache,zone,ramp,foe,floor,chat})=>{
        cache(596,'ice');ramp(745,420,110);zone('ice',1060,1500);foe('goat',1680);foe('lobber',2360,406,45);
        floor(1840,335,205);zone('ice',2240,2510);ramp(2800,531,127);
        floor(3320,349,192);floor(3530,258,204,'iceShelf');foe('snowball',3990);chat(2940,'lara','Drück am Hang ↓ und spring im letzten Moment.');
      });
    level('2-5','Die letzte Seilbahn','Wechsle die Kabine, wenn sich die gelben Kanten treffen.',4520,[1960],
      [[820,1790],[2400,2970],[3260,4140]],[[648,280],[2170,325],[4250,255]],
      ({car,move,floor,cache,wind,foe,row})=>{
        cache(337,'glide');floor(530,359,184);car(765,1165,379,1.35,-1.4);car(1290,1660,343,1.35,1.74);
        row(1130,279,7,55);wind(2060,2810,125);car(2310,2860,386,1.12,.4);
        foe('clip',3080,211);move('lift',3250,351,196,213,46,1.21);car(3690,4020,327,1.2,0);
        floor(4145,337,190);
      });
    level('2-6','Vor der Lawine','Die Schneewand folgt dir. Überspringe die Rollen!',4490,[1740,2980],
      [[1440,1600]],[[688,302],[1940,324],[2810,347]],
      ({s,cache,ramp,zone,foe,boss,chat,row})=>{
        cache(240,'off');s.chase={kind:'snow',start:455,end:2860,speed:188};ramp(535,278,96);
        foe('snowball',1190);zone('ice',1630,2050);ramp(2340,376,101);foe('goat',2250);cache(2720,'burger');
        chat(2920,'lara','Spring über die Rolle. Ihr Rückweg bricht die Rüstung.');
        boss('blizzard','Der Schneekater',3320);zone('frost',3320,4140);
        row(585,292,3);row(1900,400,4,48);
      },'Ein Kater mit Schneebart!');
    level('3-4','Kranführer auf Abwegen','Der Magnet zieht die Stahlfähre unter deine Füsse.',4200,[1850],
      [[920,1570],[2220,2800],[3080,3800]],[[800,320],[1730,258],[3940,271]],
      ({cache,move,foe,floor,row,chat})=>{
        cache(578,'magnet');move('metal',893,381,192,514);floor(1610,335,182);
        foe('tin',1990);cache(2090,'magnet');move('metal',2190,355,148,523);
        row(2270,295,10,48);cache(2890,'magnet');move('metal',3040,370,158,637);
        floor(3840,346,173);chat(2810,'diana','Der Magnet darf das Besteck behalten.');
      });
    level('3-5','In der Dose durch die Halle','Auf den Deckel springen. Die Dose fährt von allein.',4450,[2170],
      [[715,1990],[2620,4010]],[[575,279],[2400,270],[4170,321]],
      ({cache,move,press,foe,row,floor})=>{
        cache(250,'burger');floor(485,358,155);
        move('drum',643,390,203,1185);row(864,342,8,97);foe('clip',1540,208);foe('stamp',2100,108);
        floor(2290,356,178);cache(2484,'chili');move('drum',2550,380,188,1320);
        press(3050,.7);foe('drone',3510,177);row(3400,283,6,88);
      });
    level('3-6','Schichtwechsel am Stampfer','Hebel mit ↓ umlegen. Schick die Presse unter den Stempel.',4030,[1660,2640],
      [],[[750,340],[1510,298],[2550,331]],
      ({cache,lever,belt,press,foe,boss,chat,move,floor,row})=>{
        lever(302);belt(414,1190,-112,true);cache(385,'ice');press(845,1.2);
        foe('tin',1480);lever(1880);belt(1940,2250,141,true);press(2050,2.3);
        chat(2520,'lara','Der Stempel ist rechts. Dreh das Band nach rechts!');boss('presser','Der Dosenpresser',2910);
        // Der Haken bringt Martin aufs Regal. Unten bestimmt der Hebel das Tempo.
        move('hook',1460,333,148,196,34,1.05);floor(1705,242,166,'shelf');row(1734,194,3);
        belt(2280,2510,-126,true);
      },'Flacher geht es wirklich nicht.');


    level('4-1','Flaschenpost am Strand','Wellen heben die gelben Planken. Spring am höchsten Punkt.',3920,[1630],
      [[720,1250],[1840,2210],[2670,3450]],[[570,332],[1530,255],[3570,290]],
      ({move,zone,foe,floor,cache,row})=>{
        cache(305,'chili');zone('water',666,1320,45,402);move('deck',915,366,186,86,43);
        floor(1390,331,211);foe('crab',1710);foe('cannon',2490,406,0);move('deck',1960,360,148,29,48);zone('water',1800,2240,12,403);
        zone('water',2590,3500,-81,376);foe('fish',2850,384);
        move('deck',2850,336,158,50,33);move('deck',3180,315,166,54,29,1.5,3);row(3160,273,4);
      });
    level('4-2','Die versunkene Kombüse','Folge den Luftblasen. ↓ zum Abtauchen, Sprung zum Schwimmen.',4380,[2120],
      [],[[1270,389],[2360,177],[3570,375]],
      ({zone,floor,foe,cache,chat,row})=>{
        cache(556,'chili');zone('water',696,4050,-38,94);
        floor(1000,252,517,'wreck',{oneWay:false});floor(1580,333,216,'wreck',{oneWay:false,h:111});
        foe('eel',1920,264);floor(2220,264,360,'wreck',{oneWay:false});row(2235,145,6);
        floor(2650,44,117,'wreck',{oneWay:false,h:228});foe('fish',3020,293);
        floor(3200,280,512,'wreck',{oneWay:false});floor(3760,296,118,'wreck',{oneWay:false,h:148});
        chat(3090,'lara','Unter dem Wrack glänzt Messing. Dahinter wieder hoch!');
      });
    level('4-3','Krabben am Kai','Von oben auf den Panzer. Weiche den Scheren aus.',3990,[1870],
      [[2770,2940]],[[752,225],[2040,187],[3630,253]],
      ({cache,foe,crate,floor,row,chat,zone})=>{
        cache(270,'ice');floor(635,316,190);foe('crab',675);foe('shield',1330);
        crate(1770);floor(1830,334,134);floor(2010,254,198);row(2024,212,5);foe('crab',2260);
        foe('medic',2460,308);foe('crab',2600);cache(3020,'burger');floor(3530,344,154);
        chat(1790,'lara','↓ neben der Kiste, dann X oder B zum Werfen.');
        floor(945,365,176,'cargo',{oneWay:false,h:79});floor(1121,280,132,'cargo',{oneWay:false,h:164});
        floor(1390,248,165,'hook');row(1425,210,3);
        zone('water',2730,3005,13,394);crate(3200);
      });
    level('4-4','Strudelstrasse','Mit Blasen über das Riff oder mit ↓ unten hindurch.',4570,[2220],
      [],[[941,184],[2660,386],[3780,101]],
      ({s,zone,cache,foe,floor,chat,row})=>{
        // Eine Bucht, ein Wasserspiegel. Nur zwischen den Riffen wechseln die Strömungen.
        const sea=zone('water',0,s.worldWidth,0,192);
        sea.cove=true;
        cache(245,'burger',178);floor(0,178,384,'pier');
        zone('current',452,1180,95);zone('jet',847,1033,485,192);
        floor(1070,149,128,'reef',{oneWay:false,h:136});
        floor(1310,319,287,'reef',{oneWay:false,h:125});foe('puff',1840,327);
        row(1400,266,3,48);chat(1920,'lara','Oben ist es ruhig. Im Tunnel unter dem Korallenbogen liegt die Dose.');
        floor(2420,256,458,'reef',{oneWay:false,h:51});zone('current',2420,2880,-74,307);
        row(2490,390,3,44);foe('eel',3140,308);
        floor(3170,357,320,'reef',{oneWay:false,h:87});
        zone('jet',3670,3888,511,192);zone('current',3890,4200,67);
        floor(4240,178,510,'pier');foe('crab',4350);
      });
    level('4-5','Joshi entert das Deck','Nochmals springen in der Luft. Joshi schlägt mit den Armen!',4460,[2020],
      [[840,1160],[3160,3900]],[[672,250],[1500,236],[4010,272]],
      ({mount,cache,foe,move,floor,zone,chat,rope,row})=>{
        mount(340);floor(551,333,208);zone('water',805,1190,5,409);
        floor(1350,342,200);foe('pirate',1420);cache(2220,'glide');foe('gull',2880,211);
        move('deck',3320,360,178,71,36);move('deck',3590,336,175,64,60,1.6,3);
        floor(3940,339,160);chat(2050,'lara','Ohne Joshi? Halte den Sprung mit der Jacke.');
        floor(1675,329,130,'cargo',{oneWay:false,h:115});rope(1922,168,444);
        floor(1880,209,256,'deck');row(1940,168,4);floor(2500,364,210,'cargo',{h:80,oneWay:false});
      });
    level('4-6','Meuterei bei Flut','Die Flut hebt dich. Unter den Kanonenkugeln abtauchen!',4170,[1580,2710],
      [[780,1190],[1890,2460]],[[620,308],[1720,324],[2600,341]],
      ({cache,move,zone,foe,boss,row})=>{
        cache(299,'burger');move('deck',890,362,172,60,61);foe('pirate',1350);
        zone('water',1820,2490,57,344);foe('puff',2180,338);move('deck',2230,292,181,16,50);
        boss('captain','Käpt’n Backfisch',3020);
        row(1260,400,3);row(1960,387,4,48);
      },'Der Kapitän geht von Bord!');
    level('5-1','Der erste Kratzbaum','An der Rinde: Richtung zur Wand und Sprung halten.',4070,[1830],
      [[2720,2910]],[[879,128],[2210,141],[3700,202]],
      ({cache,wall,foe,floor,rope,row})=>{
        cache(582,'cat');wall(832,239,'scratch',444,145);rope(786,152,445);row(876,156,3);
        foe('box',1210);foe('snap',1780);cache(1940,'cat');wall(2150,254,'scratch',444,144);rope(2105,135,444);
        floor(2420,260,150,'branch');foe('wasp',3140,250);floor(3610,316,180,'branch');
        floor(1130,287,205,'branch');rope(1470,254,444);floor(1450,177,180,'branch');row(1495,134,3);
        floor(3170,354,182,'branch');
      });
    level('5-2','Blätter im Aufwind','An der Liane Sprung halten, seitlich abspringen.',3870,[1900],
      [[745,1400],[2070,2630],[2990,3510]],[[602,158],[1650,236],[2790,163]],
      ({rope,floor,move,cache,foe,wind,row})=>{
        cache(256,'glide');rope(550,141,444);floor(552,215,183,'branch');move('branch',1000,295,204,113,47);
        floor(1510,312,212,'branch');foe('seed',1770);foe('thorn',1580,406,45);rope(2010,186,444);wind(1970,2650,112);
        rope(2750,172,444);floor(2760,240,227,'branch');move('branch',3180,338,155,54,88);
        row(562,173,4);row(2780,190,3);row(2820,151,2);
      });
    // Eine echte vertikale Route. Zwischenböden fangen verpasste Sprünge ab.
    const tree=level('5-3','Bis in die Baumkrone','Klettere im Zickzack. Die Fahne merkt sich die Höhe.',775,[482,222],
      [],[[637,81],[169,-399],[616,-895]],
      ({rope,floor,move,foe,cache,row})=>{
        cache(233,'cat');rope(317,196,444);floor(270,230,170,'branch');floor(546,131,210,'branch');
        floor(413,15,185,'branch');move('branch',207,-87,171,52,11);rope(176,-355,-66);
        floor(107,-324,223,'branch');floor(347,-451,175,'branch');foe('wasp',721,-525);
        floor(575,-560,196,'branch');floor(402,-655,219,'branch');rope(491,-900,-640);
        floor(477,-834,194,'branch');floor(689,-947,232,'branch');
        row(285,188,3);row(361,-496,4);row(610,-610,3);
      });
    tree.top=-947;tree.floors=[15,-324];
    level('5-4','Joshis Waldhaus','Mit Joshi federn die Pfotenplatten. Dann nochmals springen.',4450,[2030],
      [[1130,1460],[2490,3010]],[[952,242],[2320,235],[4050,228]],
      ({mount,floor,foe,cache,move,chat,row})=>{
        mount(610);floor(795,329,221,'paw');foe('sleep',1640);
        floor(2160,327,248,'paw');cache(2380,'glide');move('paw',2680,367,154,65,45);
        foe('seed',3240);floor(3950,314,186,'paw');chat(3040,'diana','Joshi hat einen eigenen Hausschlüssel?');
        floor(1660,259,231,'branch');row(1710,216,4);floor(3410,332,224,'paw');
      });
    level('5-5','Pilzpost im Dunkeln','Leuchtpilze federn. Halte Sprung für den hohen Bogen.',4270,[1980],
      [[970,1270],[3430,3830]],[[828,180],[2240,182],[4000,314]],
      ({zone,cache,foe,floor,move,row})=>{
        zone('dark',490,3960);cache(280,'off');floor(628,385,221,'cap');foe('sleep',1510);foe('shy',2370,260);
        floor(2020,394,206,'cap');floor(2200,246,238,'branch');floor(2430,364,140,'cap');
        foe('moth',3090,235);move('cap',3290,362,132,49,22);floor(3590,353,131,'cap');
        floor(1290,317,275,'branch');floor(1650,226,185,'cap');
        floor(2750,338,222,'branch');row(2788,293,4);
      });
    level('5-6','Wurzel allen Übels','Beobachte den Boden. Ranken wachsen aus den roten Knospen.',4150,[1710,2660],
      [],[[574,323],[1230,222],[2160,205]],
      ({trap,cache,boss,move,foe,floor,row})=>{
        cache(281,'chili');trap('root',680);move('bud',1110,329,200,0,58);
        foe('seed',1870);trap('root',1940,91,1.4);move('bud',2090,314,164,0,85);
        boss('plant','Die Katzenminzenpflanze',3010);
        // Die unteren Knospen öffnen nacheinander. Die Blätter bieten einen Weg über die Ranken.
        trap('root',892,105,1.75);floor(1380,228,185,'branch');row(1415,185,4);
        floor(1670,303,147,'branch');trap('root',2340,115,.6);
      },'Ein Topf reicht ihr jetzt.');
    level('6-1','Lieferwagen ohne Bremsen','Aufs Dach steigen. Bei Schildern ↓ halten!',4780,[2180],
      [[790,2070],[2590,4220]],[[646,290],[2310,267],[4460,272]],
      ({move,cache,foe,floor,row,zone})=>{
        cache(271,'burger');floor(509,347,178);
        move('van',693,363,232,1180);row(827,321,10,90);zone('beam',1310,1510,279);
        floor(2240,342,205);foe('traffic',2370);move('van',2480,373,238,1520);
        zone('beam',3000,3250,289);foe('gull',3600,175);zone('beam',3750,3870,289);floor(4350,335,172);
      });
    level('6-2','U-Bahn nach Mitternacht','Mit X / B durch die Sperre. Auf dem Zugdach fährst du über den Verkehr.',4220,[1870],
      [],[[1070,316],[2230,349],[3320,322]],
      ({wall,cache,foe,zone,belt,chat,move,floor,row})=>{
        cache(588,'ghost');wall(881,265,'veil');foe('traffic',1250);foe('shy',2850,219);belt(1640,1800,78);
        cache(1920,'ghost');wall(2040,279,'veil');zone('dark',2390,3650);
        foe('sleep',2710);cache(2810,'ghost');wall(3050,292,'veil',444,135);wall(3200,269,'veil');
        chat(3720,'diana','Schwarzfahren gilt auch für Geister.');
        move('train',1460,337,327,221,0,.71);floor(2340,347,194,'shelf');
        floor(2600,243,275,'shelf');row(2650,200,5);
        move('train',3680,342,296,212,0,1.36);
      });
    const tower=level('6-3','Aufzug zur Chefetage','Spring vom Lift ins nächste Fenster. Nimm Anlauf.',798,[492,207],
      [],[[410,65],[761,-328],[393,-794]],
      ({cache,move,floor,foe,rope,row})=>{
        cache(298,'ice');move('lift',128,284,169,0,142,1.6,1.4);floor(358,136,217);
        floor(451,23,191);move('lift',648,-129,178,0,138);floor(678,-270,191);
        floor(441,-373,174);foe('clip',354,-486);floor(151,-490,190);
        move('lift',321,-633,158,0,123,1.65);floor(535,-757,160);floor(699,-868,218);
        row(415,92,3);row(463,-422,4);row(570,-806,3);
      });
    tower.top=-868;tower.floors=[23,-490];
    level('6-4','Kranballett','Warte auf die Haken. Die Lasten kreuzen sich in der Mitte.',4370,[1990],
      [[710,1630],[2260,2960],[3250,4020]],[[547,317],[1830,271],[4140,255]],
      ({move,cache,floor,foe,row})=>{
        cache(306,'glide');move('hook',830,355,170,151,34,1.4);move('hook',1280,320,169,-149,66,1.4);
        floor(1740,343,171);move('hook',2500,357,201,214,70,1.62);foe('clip',2830,175);
        move('hook',3300,369,168,123,41);move('hook',3730,335,176,-132,57);
        floor(4040,330,172);row(3430,265,6);
      });
    level('6-5','Aktenstau im Grossraumbüro','↓ hebt Kartons auf. X / B wirft sie gegen die Schilde.',4210,[1920],
      [],[[955,232],[1680,247],[3680,163]],
      ({crate,foe,floor,cache,press,chat,row,move})=>{
        crate(350);foe('shield',767);floor(823,332,241);crate(1380);floor(1570,339,164);foe('box',1820);
        cache(2010,'magnet');foe('medic',2510,270);foe('shield',2650);press(2860,.3);crate(3390);
        floor(3490,324,144);floor(3670,225,184);foe('drone',3930,182);
        chat(1480,'diana','Für den Papierkorb fehlt noch ein Formular.');
        // Über die Aktenschränke oder mit den Wurfkisten durch die untere Reihe.
        floor(1080,244,235,'file');floor(1830,245,194,'file');row(1870,194,4);
        move('lift',2260,334,180,0,78,.97);floor(2440,248,245,'file');floor(3000,360,175,'file');
      });
    level('6-6','Die letzte Sitzung','Bürostühle rollen aus den Liften. Von oben bleiben sie harmlos.',4390,[1690,2860],
      [[1960,2570]],[[671,261],[1820,313],[2720,312]],
      ({cache,foe,move,floor,boss,crate,row})=>{
        cache(306,'burger');floor(510,341,225);foe('chair',785);crate(1320);foe('shield',1480);
        move('lift',2180,355,178,119,71);foe('clip',2620,217);boss('chief','Der Geschäftsführer',3230);
        floor(810,247,270,'file');row(855,201,5);
      },'Sitzung geschlossen!');


    level('7-1','Jacke im Wind','Halte Sprung bis zur Landung. Flieg den Münzen nach.',4680,[2160],
      [[925,1320],[1710,2120],[2650,3110],[3560,4110]],[[750,272],[2440,254],[4260,216]],
      ({cache,wind,floor,row,foe})=>{
        cache(583,'glide');floor(694,345,211);row(970,255,7,48);wind(1410,2140,101);
        floor(2320,338,240);cache(2240,'glide');foe('gull',3220,208);foe('cloud',2380,109);floor(3320,312,231);
        wind(3260,4120,177);floor(3720,358,116,'wing');floor(4180,324,183);
      });
    level('7-2','Donner zwischen den Türmen','Funkeln am Boden? Verlass die Blitzspur!',4230,[1900],
      [[3170,3590]],[[760,338],[2150,255],[3810,266]],
      ({trap,cache,foe,floor,move,wind,row})=>{
        cache(299,'ice');trap('bolt',537,102);foe('drone',1150,256);trap('bolt',1450,120,1.3);
        floor(2020,342,193);trap('bolt',2240);trap('bolt',2620,112,2.2);wind(2840,3650,133);
        move('wing',3300,345,144,44,47);floor(3710,345,196);trap('bolt',3980,85,.6);
        move('wing',946,299,153,128,44);floor(1220,210,227,'wing');
        floor(1670,323,176,'wing');row(1250,165,5);
      });
    level('7-3','Paket mit Übergewicht','Blaue Felder halbieren die Schwerkraft. Rot zieht stärker.',4540,[2030],
      [[861,1220],[2630,3010],[3910,4270]],[[662,198],[2250,339],[3280,164]],
      ({zone,cache,floor,foe,row})=>{
        cache(291,'burger');zone('gravity',448,1350,.52);floor(585,261,189);
        zone('gravity',1480,1890,1.36);foe('parachute',2150,159);foe('wing',3150,264);zone('gravity',2410,3440,.48);
        row(2660,133,6,53);floor(3120,224,253);zone('gravity',3440,3660,1.42);zone('gravity',3700,4330,.55);
        floor(1340,203,285,'cargo');floor(1660,331,151,'cargo');row(1376,159,5);
        floor(3440,312,177,'cargo');
      });
    level('7-4','Der fliegende Paketbahnhof','Fallende Pakete geben den Takt vor. Wechsel das Luftschiff.',4430,[1950],
      [[780,1460],[2370,2950],[3320,4090]],[[584,258],[2150,230],[4210,301]],
      ({move,cache,foe,floor,trap,row})=>{
        cache(237,'magnet');floor(462,344,219);move('metal',726,376,195,604);
        foe('parachute',1170,149);foe('box',1740);floor(2080,324,151);cache(2240,'glide');
        move('wing',2580,349,191,155,41);foe('pilotfish',2730,195);trap('bolt',3060);
        move('wing',3490,336,172,119,35,1.4);move('wing',3790,361,193,-87,64,1.4);
        row(506,286,3);row(2100,279,3);row(2119,242,2);
      });
    level('7-5','Unter den Propellern','Über dem Rotor geht es hoch. Halte ↓, um unten zu bleiben.',4510,[1880],
      [[941,1210],[2220,2520],[3090,3410]],[[732,231],[2080,250],[3540,231]],
      ({mount,wind,foe,floor,cache,zone,row})=>{
        mount(305);floor(606,336,188,'paw');wind(710,1280,-96);foe('pilotfish',1230,206);
        cache(1930,'glide');floor(1990,335,190,'paw');wind(2015,2560,138);foe('handvac',2730,247);
        wind(2980,3460,-90);floor(3490,337,153,'paw');foe('gull',4230,191);
        zone('updraft',1440,1620,460,160);floor(1610,195,320,'wing');row(1660,146,5);
        zone('updraft',3605,3800,490,171);
      });
    level('7-6','Lieferung in letzter Sekunde','Der Kurier holt auf! Spring von Flügel zu Flügel.',4650,[1860,3010],
      [[820,1280],[2370,2740],[3680,3790],[3970,4080]],[[603,243],[2100,309],[2890,256]],
      ({s,cache,floor,move,wind,boss,row})=>{
        cache(300,'glide');floor(470,333,245);move('wing',930,355,152,73,60);wind(1380,1800,121);
        s.chase={kind:'pilot',start:555,end:3050,speed:181};cache(1980,'glide');floor(2190,334,160);
        floor(2800,339,172);boss('pilot','Der fliegende Lieferant',3480);
        move('wing',1680,302,221,91,0);row(1680,257,4);
      },'Endlich versandkostenfrei!');
    level('8-1','Die Zugbrücke brennt','Im Feierabendtempo über die Lava. Die Ketten bewegen die Mauer.',4460,[2030],
      [[1640,1970],[2460,3100],[3610,3900]],[[880,280],[2280,257],[4120,242]],
      ({cache,trap,move,floor,foe,row})=>{
        cache(580,'off');floor(759,347,228);trap('flame',1420);move('wall',1730,356,124,46,67);
        floor(2180,322,181);move('wall',2650,326,200,147,91);foe('tin',3300);foe('snap',770);trap('flame',3490,89,1.2);
        move('wall',3710,366,112,38,35);floor(4020,339,171);
        floor(1040,264,195,'wall');row(1084,218,4);
      });
    level('8-2','Teds falsche Wände','Die violette Tinte verrät verborgene Durchgänge.',4300,[2010],
      [],[[934,265],[1780,133],[3270,312]],
      ({wall,cache,rope,foe,zone,floor,press,row})=>{
        cache(283,'ghost');wall(608,281,'veil',444,126);floor(851,341,201);cache(1460,'cat');
        wall(1690,246,'scratch',444,196);rope(1640,140,444);zone('dark',1990,3870);cache(2240,'ghost');
        wall(2360,320,'veil');foe('moth',2570,231);press(3100,1.7);wall(3380,282,'veil');cache(3240,'ghost');
        foe('sleep',4000);
        floor(1100,230,253,'wall');row(1160,183,4);
        floor(2700,329,189,'wall');floor(2800,218,205,'wall');
      });
    level('8-3','Schmelzofen und Kühlfach','Friere die Dosen ein und spring vom Eisblock aufs Regal.',4140,[1910],
      [[1050,1220],[3310,3490]],[[813,206],[2140,241],[3090,218]],
      ({cache,foe,floor,trap,zone,move,row})=>{
        cache(271,'ice');foe('tin',677,406,50);floor(777,273,221);trap('flame',1480);
        cache(1980,'ice');foe('shield',2120);floor(2030,331,210);zone('ice',2550,3010);
        foe('crab',2870);foe('thorn',1460,406,78);floor(3040,275,153);trap('flame',3660);trap('root',3890,99,1.8);
        move('iceShelf',1710,335,177,69,30);floor(2300,242,224,'iceShelf');row(2350,192,4);
      });
    level('8-4','Der Kerker kippt','Wechsle zwischen Schwerelosigkeit und rot glühenden Pressen.',4680,[1880,3270],
      [[775,1180],[2430,2890]],[[598,169],[2160,338],[3470,285]],
      ({zone,floor,cache,press,move,lever,belt,foe,row})=>{
        cache(292,'burger');zone('gravity',410,1220,.47);floor(516,251,190);press(1360,.8);foe('stamp',2050,117);
        lever(1850);belt(1980,2420,-115,true);zone('gravity',2280,2950,.57);
        move('wall',2610,296,132,57,104);press(3060,1.1);floor(3380,344,175);
        zone('gravity',3940,4450,1.43);press(4480,1.9);
        floor(1540,314,195,'wall');move('wall',3730,278,142,110,72);
        floor(4070,342,221,'wall');row(4100,300,5);
      });
    level('8-5','Acht Schlüssel zum Napf','Alle Lieferwege führen zum Thron. R wechselt die Reserve.',6080,[1890,3800],
      [[2030,2620],[4130,4600],[4990,5310]],[[640,242],[3030,144],[4760,247]],
      ({cache,foe,move,wall,rope,trap,mount,floor,row})=>{
        cache(261,'burger');floor(542,335,162);foe('mixer',705);cache(1060,'chili');foe('shield',1350);
        cache(1470,'ice');foe('tin',1650);cache(1928,'magnet');move('metal',2000,372,176,510);
        cache(2690,'cat');wall(2920,237,'scratch',444,189);rope(2880,193,444);cache(3490,'ghost');
        wall(3630,288,'veil');cache(3910,'glide');floor(3980,329,148);floor(4670,343,193,'paw');
        mount(4630);cache(5380,'off');trap('flame',5610);foe('chair',5800);
        floor(760,235,179,'shelf');row(803,182,3);floor(3170,301,203,'branch');
      });
    level('8-6','King Teds letzte Dose','Ted: Wer meinen Thron will, muss erst das Dosenabo übernehmen!',5970,[1560,2580,3720],
      [[1790,1970],[4110,4280],[5390,5580]],[[675,307],[1410,255],[2270,312]],
      ({cache,foe,press,floor,boss,trap,chat,row,move})=>{
        cache(302,'burger');foe('box',548);floor(1310,345,207);press(1090,.6);foe('drone',2120,201);
        chat(2340,'lara','Weich den Pfoten aus. Triff Ted bei den Sternen!');
        boss('final','King Ted',2840);cache(3830,'off');trap('flame',4520);floor(5090,329,201);
        chat(5620,'diana','Der Roboter ist Schrott. Ted schläft im Karton.');
        floor(701,336,189,'wall');floor(4580,334,192,'wall');row(4618,291,4);
        move('wall',4900,278,156,67,36);
      },'Ted behält den Karton. Martin kriegt den Burger!');
    level('1-S','Im Wäschekorb','Mit der Wäsche über die Trommel. Im Schaum kannst du schwimmen.',3450,[1540],
      [[660,1230],[1780,2150],[2630,3010]],[[490,288],[1400,240],[2320,237]],
      ({move,foe,floor,cache,zone,row})=>{
        cache(240,'ice');move('bubble',823,350,193,138,79);floor(1300,339,180);foe('handvac',1660,211);
        zone('water',1740,2190,76,366);floor(2250,349,160,'cushion');foe('mixer',2510);move('bubble',2730,326,124,64,67);
        row(1350,273,2);row(1390,235,2);row(2244,290,3);
      });
    level('4-S','Die geheime Schiffsapotheke','Lass dich von Joshi durch das Wrack tragen.',3690,[1740],
      [[994,1310],[2970,3200]],[[670,171],[1910,217],[3420,172]],
      ({zone,mount,foe,floor,cache,row})=>{
        mount(240);zone('water',451,1390,-90,127);foe('eel',947,303);floor(1800,342,185,'paw');cache(2050,'glide');
        zone('water',2490,3540,98,122);foe('puff',2770,330);floor(3210,285,212,'wreck',{oneWay:false});
        floor(2040,258,191,'wreck');row(2076,220,4);
      });
    level('7-S','Fracht ohne Boden','Die Schwerkraft fällt aus. Halte die Jacke bereit.',3520,[1550],
      [[620,1440],[1890,2910]],[[510,226],[1730,305],[3160,190]],
      ({cache,zone,move,foe,floor,wind,row})=>{
        cache(270,'glide');zone('gravity',356,1500,.52);move('wing',934,361,163,170,54);
        zone('gravity',1750,2960,.58);wind(1800,2830,119);move('wing',2240,350,168,175,78);
        foe('parachute',2640,151);floor(3070,309,175);
        row(3102,269,3);row(3139,227,2);row(3176,185,1);
      });
    level('9-1','Inventur bei Kerzenlicht','Folge im Dunkeln dem Glanz der Schienen.',4660,[1970,3210],
      [[855,1510],[2310,2960],[3730,4110]],[[675,288],[1810,226],[3440,214]],
      ({zone,move,cache,foe,press,floor,row})=>{
        zone('dark',300,4510);cache(304,'magnet');move('metal',809,376,153,592);floor(1720,321,174);
        foe('moth',1630,210);cache(2010,'glide');press(2120,2.3);move('hook',2520,331,133,168,61);
        floor(3350,321,205);foe('drone',3510,196);move('paper',3870,335,139,95,53);press(4340,.4);
        row(1710,268,5);row(1760,219,3);row(3380,267,3);
      });
    level('9-2','Lohnlauf rückwärts','Gegenwind, Rückwärtsbänder und am Schluss ein Sprung im Eis.',4490,[1870,3040],
      [[3390,3580]],[[630,288],[2020,310],[3710,313]],
      ({cache,belt,lever,wind,zone,foe,trap,press,floor,row})=>{
        cache(205,'ice');lever(360);belt(450,820,-129,true);wind(1320,1730,-121);foe('chair',1220);
        lever(1820);belt(1980,2280,116,true);trap('bolt',2730);zone('ice',3090,3420);
        wind(3290,3680,-106);belt(3600,3890,-137,true);lever(3630);foe('traffic',4310);
        press(930,.6);floor(1410,332,200,'file');row(1450,284,4);
        belt(2300,2670,-83,true);floor(3940,332,160,'file');
      });
    level('9-3','Notausgang nach oben','Die Geschäftsleitung hat die Treppe wegrationalisiert.',805,[530,221],
      [],[[470,125],[824,-326],[171,-756]],
      ({move,rope,floor,foe,cache,row})=>{
        cache(241,'glide');floor(357,321,131);move('lift',389,172,139,28,69);floor(492,48,157);
        move('hook',701,-58,137,66,42);rope(790,-310,-30);floor(734,-256,139);foe('clip',426,-458);
        floor(451,-363,159);floor(182,-484,143);move('branch',131,-601,147,58,36);
        floor(306,-716,156);move('wing',535,-814,146,39,26);floor(734,-928,173);
        row(514,0,3);row(752,-302,3);row(336,-758,3);
      });
    const rooftop=courses.at(-1);rooftop.top=-928;rooftop.floors=[48,-484];
    level('9-4','Stempeln und verschwinden','Zum letzten Mal: Feierabend! Der Kopierer holt auf.',5270,[1860,3500],
      [[2190,2590],[3910,4150]],[[560,278],[2750,219],[4350,252]],
      ({s,cache,foe,zone,trap,floor,wind,move,row})=>{
        cache(210,'off');s.chase={kind:'copier',start:416,end:5100,speed:211};foe('box',1120);
        cache(1970,'glide');zone('gravity',2090,2660,.57);floor(2680,322,175);
        trap('bolt',2950);cache(3660,'off');wind(3810,4230,115);floor(4240,343,218);zone('gravity',4390,4990,.53);
        floor(715,344,228,'file');move('paper',1340,300,210,144,35,1.24);
        floor(3100,349,187,'file');move('paper',4480,297,232,127,63);row(4460,198,4);
      },'Alle ausgestempelt. Sogar Ted!');
    courses.sort((a,b)=>a.id.localeCompare(b.id,'en'));
    const road=courses.filter(c=>!c.hidden);
    for(const c of courses){
      c.world=+c.id[0];
      c.next=c.hidden?c.world+'-6':c.id==='8-6'?null:road[road.indexOf(c)+1]?.id||null;
    }
  };
})(typeof window==='undefined'?globalThis:window);
