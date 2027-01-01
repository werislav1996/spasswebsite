'use strict';
/* Handgezeichnete Sektorpläne. Die Textzeichen bestimmen Platzierung und
   Verbindungen. Es gibt weder Zufallskarten noch nachträgliches Freischaufeln. */
globalThis.TedoomMaps = ({enemy,makeDoor,legacy,ENEMY,skills}) => {

  const cast={z:'zombie',m:'martin',h:'gunner',g:'gatling',d:'diana',p:'pinky',j:'shadow',
    s:'skull',f:'caco',q:'mother',n:'knight',v:'baron',t:'skeleton',l:'lara',i:'spider',
    w:'reviver',o:'general',e:'worker',k:'vacuum',x:'soul',c:'cat'};
  const stock={3:['shotgun',16],4:['launcher',9],5:['gatling',95],6:['plasmaGun',110],
    7:['bfg',100],8:['chainsaw',70],9:['super',22],H:['armor',70],0:['health',45]};
  const gates={R:'key',U:'blue',Y:'yellow',A:'switch',B:'plate',F:'boss',D:''};
  const labels={key:'ROT',blue:'BLAU',yellow:'GELB',switch:'STROM',plate:'BODENPLATTE',boss:'BOSS',leader:'WACHE'};
  const keys={r:'key',u:'blue',y:'yellow'};
  // Gallery mouth (x,y,normal), cross-section, focal hall (x,y,radii),
  // roof profile, set piece and local sound. Coordinates are in world tiles.
  const districts={
    E1M1:[46,45,'S','split',31,35,10,8,'court','gantry','dock'],
    E1M2:[45,44,'S','nest',28,26,14,8,'truss','gantry','chain'],
    E1M3:[34,41,'N','bay',38,18,13,5,'vault','relay','signal'],
    E1M4:[45,42,'N','drain',27,32,11,14,'court','vent','drain'],
    E1M5:[50,57,'N','crypt',33,18,9,7,'truss','vent','steam'],
    E1M6:[25,57,'N','split',38,24,22,14,'dome','turbine','reactor'],
    E1M7:[34,56,'N','nest',43,34,25,14,'court','gantry','dock'],
    E1M8:[15,41,'N','split',33,23,22,10,'truss','blast','alarm'],
    E1M9:[38,41,'N','bay',33,23,20,10,'vault','relay','signal'],
    E2M1:[30,37,'S','drain',20,28,9,5,'truss','vent','chain'],
    E2M2:[14,36,'N','split',33,38,26,5,'truss','gantry','steam'],
    E2M3:[40,56,'E','bay',38,43,31,7,'court','ruin','siren'],
    E2M4:[28,50,'S','nest',38,47,24,6,'truss','wreck','alarm'],
    E2M5:[38,51,'N','crypt',38,40,8,6,'dome','specimen','signal'],
    E2M6:[19,62,'N','drain',38,33,25,5,'vault','vent','drain'],
    E2M7:[55,60,'S','bay',38,18,13,5,'court','ruin','siren'],
    E2M8:[14,50,'S','crypt',38,14,23,10,'dome','heart','beat'],
    E2M9:[29,51,'N','split',38,33,18,6,'vault','relay','signal'],
    E3M1:[33,46,'N','crypt',38,21,18,8,'court','spire','rift'],
    E3M2:[39,21,'N','nest',38,33,22,10,'court','idol','rift'],
    E3M3:[16,35,'S','crypt',21,13,7,8,'vault','altar','choir'],
    E3M4:[58,61,'N','drain',33,53,12,13,'vault','ossuary','chain'],
    E3M5:[43,61,'N','split',38,38,20,6,'vault','bell','bell'],
    E3M6:[34,61,'N','bay',38,43,16,6,'dome','idol','rift'],
    E3M7:[34,51,'N','nest',48,32,32,15,'court','spire','choir'],
    E3M8:[20,41,'N','split',43,13,24,9,'vault','throne','bell'],
    E3M9:[48,51,'N','crypt',48,18,23,10,'dome','throne','choir'],
    E4M1:[18,6,'N','nest',43,32,29,13,'court','ruin','rift'],
    E4M2:[43,11,'N','drain',38,37,25,10,'truss','turbine','steam'],
    E4M3:[68,6,'N','crypt',38,13,8,6,'vault','ossuary','bell'],
    E4M4:[23,30,'S','bay',48,51,18,8,'dome','idol','choir'],
    E4M5:[68,20,'S','split',43,33,34,7,'truss','gantry','chain'],
    E4M6:[78,51,'N','nest',53,13,27,9,'court','spire','rift'],
    E4M7:[38,15,'S','crypt',53,35,30,9,'vault','throne','siren'],
    E4M8:[18,65,'S','split',48,24,39,18,'dome','heart','beat'],
    E4M9:[63,31,'N','bay',23,14,15,10,'court','bell','bell']
  };
  // Each digit is a traversable stair. A central pier splits the paths
  // around the firing position. The far wall stays sealed from other rooms.
  const galleries={
    split:['11###11','22###22','3333333','4444444'],
    nest:['1111111','222#222','#33333#','##444##'],
    bay:['#11111#','1222221','2333332','##444##'],
    drain:['11#1#11','2222222','33###33','4444444'],
    crypt:['#1###1#','#22222#','333#333','#44444#']
  };
  // Shortcuts join two places already connected without a door, key,
  // teleport, lift or damaging floor. One narrow throat at each end.
  const passages={
    E1M1:[38,37,0,10],E1M2:[21,15,0,6],E1M3:[56,20,0,6],
    E1M4:[43,44,0,7],E1M5:[25,26,1,6],E1M6:[46,50,0,6],
    E1M7:[10,50,0,6],E1M8:[6,25,0,6],E1M9:[25,25,0,6],
    E2M1:[6,21,1,8],E2M2:[6,45,0,6],E2M3:[45,4,1,6],
    E2M4:[15,50,0,6],E2M5:[56,20,0,6],E2M6:[38,45,0,6],
    E2M7:[30,57,1,6],E2M8:[6,30,0,6],E2M9:[10,15,0,6],
    E3M1:[20,29,1,6],E3M2:[30,15,1,16],E3M3:[3,31,0,5],
    E3M4:[6,45,0,6],E3M5:[35,55,0,6],E3M6:[51,15,0,6],
    E3M7:[9,45,0,6],E3M8:[65,35,0,6],E3M9:[31,20,0,6],
    E4M1:[68,20,0,6],E4M2:[18,45,0,6],E4M3:[63,60,0,6],
    E4M4:[73,55,0,6],E4M5:[18,40,0,6],E4M6:[40,53,1,6],
    E4M7:[88,40,0,6],E4M8:[68,45,0,6],E4M9:[40,23,1,6]
  };
  function architecture(meta,data,prop){
    const {map,layout,doors,decor,enemies}=data;
    const [x,y,dir,plan,cx,cy,w,h,roof,feature,sound]=districts[meta.id];
    const [dx,dy]=({N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]})[dir];
    const point=(u,v)=>[x+dx*v-dy*u,y+dy*v+dx*u];
    const hell=meta.episode>=3,street=meta.id==='E2M3',arena=meta.arena;
    const open=(i,j)=>map.tiles[j]?.[i]===0;
    const protectedAt=(i,j)=>doors.some(d=>Math.abs(d.x-i)+Math.abs(d.y-j)<=1)||
      layout.windows.some(a=>a.x===i&&a.y===j)||
      layout.sectors.some(a=>i>=a.x&&i<a.x+a.w&&j>=a.y&&j<a.y+a.h);
    const beacon=(i,j,kind)=>layout.lights.push({x:i,y:j,kind});
    const scene=(type,i,j,extra={})=>prop(type,i,j,'',{scene:true,...extra});
    const step=plan==='drain'?-.2:.21;
    galleries[plan].forEach((line,n)=>[...line].forEach((c,k)=>{
      if(c==='#')return;
      const [i,j]=point(k-3,n+1);
      if(open(i,j))throw Error(meta.id+' gallery intersects existing room');
      map.tiles[j][i]=0;map.floorHeights[j][i]=step*Number(c);
      map.ceilingHeights[j][i]=3.6+Math.min(k,6-k)*.64;
      map.sky[j][i]=plan==='nest'||street;
      map.light[j][i]=.48+n*.16;
    }));
    const [ax,ay,east,len]=passages[meta.id],south=1-east;
    const narrow=['E2M7','E3M2','E3M3'].includes(meta.id);
    layout.passage=[];
    for(let n=1;n<len;n++){
      const edge=Math.min(n,len-n),width=narrow||edge===1?0:1;
      const i=ax+n*east,j=ay+n*south;
      layout.passage.push({x:i+.5,y:j+.5});
      for(let k=-width;k<=width;k++){
        const u=i+k*south,v=j+k*east;
        if(open(u,v))throw Error(meta.id+' passage overlaps room');
        map.tiles[v][u]=0;
        map.floorHeights[v][u]=Math.min(edge,4)*(hell||plan==='drain'?-.2:.19);
        map.ceilingHeights[v][u]=map.floorHeights[v][u]+(k?2.4:3.15);
        map.light[v][u]=.32+.4*Math.abs(Math.cos(n*Math.PI/len));
        map.sky[v][u]=meta.lake||street||meta.id==='E1M1';
      }
      if(n===Math.floor(len/2)){
        if(width)scene(hell?'torch':plan==='drain'?'vent':'lamp',i+south,j+east,{sound});
        beacon(i,j,sound);
      }
    }
    const trigger=({E1M3:'blue',E1M5:'switch',E1M6:'switch',E2M2:'plate',E2M5:'leader',
      E2M7:'blue',E3M4:'plate',E3M5:'yellow',E3M7:'key'})[meta.id];
    if(trigger){
      const d=makeDoor('passage',ax+east,ay+south,'RÜCKWEG',trigger);
      d.wall=true;doors.push(d);
      beacon(d.x,d.y,'signal');
    }
    const [gx,gy]=point(0,4);
    layout.gallery={x:gx+.5,y:gy+.5};
    scene(feature,gx,gy,{sound});beacon(gx,gy,sound);
    // Shift a nearby marksman to the flank. Leave scripted patrols intact.
    const [sx,sy]=point(plan==='crypt'?1:plan==='drain'?2:0,3);
    const guard=enemies.filter(e=>!e.frozen&&!e.leader&&!e.sentry&&/^s\d+_/.test(e.group)&&
      ['gunner','martin','gatling','zombie','diana','skeleton'].includes(e.type)&&
      Math.hypot(e.x-x,e.y-y)<14).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    if(guard)Object.assign(guard,{x:sx+.5,y:sy+.5,angle:Math.atan2(-dy,-dx)});
    layout.hall={x:cx,y:cy,w,h,roof,feature,sound};
    // Keep lifts, sight slits and door apertures at their authored heights.
    for(let j=1;j<map.height-1;j++)for(let i=1;i<map.width-1;i++){
      if(!open(i,j)||protectedAt(i,j))continue;
      const u=Math.abs(i-cx),v=Math.abs(j-cy),r=Math.hypot(u/w,v/h);
      if(u>w||v>h||roof==='dome'&&r>1)continue;
      const ridge=roof==='vault'?1-u/w:roof==='dome'?1-r:0;
      const beam=roof==='truss'&&v%5===2||roof==='vault'&&v%5===0;
      map.sky[j][i]=roof==='court';
      map.ceilingHeights[j][i]=Math.max(map.floorHeights[j][i]+(arena?4.6:3.2),
        roof==='court'?8:5.7+Math.round(ridge*7)*.62-(beam?1.55:0));
      map.light[j][i]=Math.max(.32,Math.min(1.16,meta.light+.27-.41*r+(beam?-.13:0)));
    }
    // Splayed corners on the 3x3 supports open diagonal firing lanes.
    for(let j=0;j<meta.plan.length;j++)for(let i=0;i<meta.plan[j].length;i++){
      if(meta.plan[j][i]!=='+')continue;
      const a=i*5+3,b=j*5+3;
      for(const u of [-1,1])for(const v of [-1,1]){
        const px=a+u,py=b+v;
        map.tiles[py][px]=0;
        for(const field of ['sky','ceilingHeights','floorHeights','light'])map[field][py][px]=map[field][py][px+u];
      }
    }
    const busy=(i,j)=>[...decor,...data.pickups,...data.barrels,...enemies].some(a=>Math.hypot(a.x-i-.5,a.y-j-.5)<1.15);
    function place(type,a,b,opts){
      for(let radius=0;radius<=4;radius++)for(let v=-radius;v<=radius;v++)for(let u=-radius;u<=radius;u++){
        const i=a+u,j=b+v;
        if(Math.max(Math.abs(u),Math.abs(v))!==radius||!open(i,j)||protectedAt(i,j)||busy(i,j)||
          map.hazards.some(q=>i>=q.x&&i<q.x+q.w&&j>=q.y&&j<q.y+q.h))continue;
        scene(type,i,j,opts);beacon(i,j,sound);return;
      }
    }
    place(feature,cx,cy-Math.floor(h*.6),{sound,monument:true});
    for(const side of [-1,1]){
      const i=cx+side*Math.round(w*.62);
      place(hell?'spire':street?'ruin':meta.episode===2?'wreck':'relay',i,cy+2,{sound});
      if(roof==='vault'||arena)place(hell?'ossuary':arena?'blast':'vent',i,cy-3);
    }
    const a=Math.floor(layout.spawn.x),b=Math.floor(layout.spawn.y);
    for(const side of [-1,1]){
      const secondary=['relay','vent','crate','lamp','wreck','terminal','relay','wreck','terminal'][meta.index%9];
      const type=side===1?feature:hell?(meta.mission%2?'torch':'spire'):meta.episode===2?(meta.mission%2?'vent':'relay'):secondary;
      place(type,a+side*(3+meta.mission%3),b-4-(meta.mission+side)%4,{sound});
    }
    // Lead the eye from the entrance into the first hall.
    for(let j=b-10;j<=b;j++)for(let i=a-5;i<=a+5;i++){
      if(!open(i,j)||protectedAt(i,j))continue;
      const d=Math.abs(i-a);
      map.light[j][i]=Math.max(.32,meta.light+.24-d*.095);
      if(!map.sky[j][i])map.ceilingHeights[j][i]=Math.max(map.ceilingHeights[j][i],4.9-d*.36);
    }
    for(const key of data.pickups.filter(q=>['key','blue','yellow'].includes(q.type))){
      beacon(Math.floor(key.x),Math.floor(key.y),'signal');
      place(hell?'ossuary':'wreck',Math.floor(key.x)-2,Math.floor(key.y)-2);
    }
  }
  function build(meta,difficulty,classic=false){
    const old=meta.legacy!=null,rows=meta.plan,width=rows[0].length*5+2,height=rows.length*5+2;
    const grid=v=>Array.from({length:height},()=>Array(width).fill(v));
    const data=old?legacy(meta.legacy):{map:{width,height,tiles:grid(1),light:grid(meta.light),sky:grid(false),
      ceilingHeights:grid(3.2),floorHeights:grid(0),explored:grid(false),zones:[],hazards:[]},
      layout:{bossAdds:[],returnEnemies:[]},enemies:[],decor:[],pickups:[],doors:[],barrels:[]};
    const {map,layout,doors,enemies,pickups,decor,barrels}=data;
    const skill=skills[difficulty],hard=skill.pace>1,hell=meta.episode>=3;
    Object.assign(layout,{tasks:old?['key','switch','boss']:[],stations:[],pads:[],sectors:[],windows:[],lights:[]});
    const pos=(x,y)=>({x:x+.5,y:y+.5});
    const item=(type,x,y,amount=1)=>pickups.push({id:'loot'+pickups.length,type,...pos(x,y),amount,taken:false});
    const prop=(type,x,y,label='',opts={})=>decor.push({id:'prop'+decor.length,type,...pos(x,y),label,...opts});
    const foe=(type,x,y,group,extra={})=>{
      const e=enemy('patrol'+enemies.length,type,x+.5,y+.5,group);
      enemies.push(Object.assign(e,extra));return e;
    };
    function barrel(x,y,core=false){
      const hp=core?55:24;
      barrels.push({id:'tank'+barrels.length,type:'barrel',...pos(x,y),hp,maxHp:hp,radius:.28,exploded:false,deadTime:0,core});
    }
    function rect(field,x,y,w,h,v){
      for(let j=y;j<y+h;j++)map[field][j].fill(v,x,x+w);
    }
    const sector=(kind,x,y,w,h,extra={})=>layout.sectors.push({kind,x,y,w,h,...extra});
    function secret(x,y,dx,dy,reward,exit=false){
      const door=makeDoor('cache'+doors.length,x+dx*2,y+dy*2,
        ['LOSER NIET','KALTE FUGE','HOHLRAUM'][doors.filter(d=>d.hidden).length%3],'',true);
      const clue=doors.filter(d=>d.hidden).length;
      door.sunken=clue===1;door.seam=clue===2;
      if(door.seam)layout.trail={x:door.x,y:door.y,dx,dy};
      doors.push(door);
      rect('tiles',x-1,y-1,3,3,0);map.tiles[door.y][door.x]=0;
      rect('light',x-1,y-1,3,3,1.08);map.light[door.y][door.x]=.92;
      item(reward,x,y,{shotgun:14,super:14,bfg:80,plasmaGun:90,chainsaw:45}[reward]||1);
      if(clue===0)prop('secret',door.x,door.y,door.label,{door:door.id});
      if(clue===1)prop('lamp',door.x+dx,door.y+dy,'',{fault:true});
      if(clue===2&&door.x>1&&door.x<map.width-2&&door.y>1&&door.y<map.height-2)
        layout.lights.push({x:door.x,y:door.y});
      if(exit){layout.secretExit=pos(x-dx,y-dy);prop('portal',x-dx,y-dy,'?');}
      else prop('sign',x-dx,y-dy,['TED WAR HIER','NUR FÜR PERSONAL','BURGERKASSE','9 LEBEN'][meta.mission%4]);
    }
    if(old){
      // V4 keeps its original entity IDs, including the return patrols.
      if(!classic){
        if(meta.legacy===0){
          secret(22,50,1,0,meta.rewards[0]);secret(53,6,0,1,meta.rewards[1]);
        }else if(meta.legacy===1){
          secret(12,38,1,0,meta.rewards[0]);secret(27,5,1,0,meta.rewards[1]);
          rect('tiles',31,34,3,4,0);rect('tiles',26,36,6,2,0);
          sector('belt',28,32,9,2);prop('press',32,33);prop('press',36,33);
          foe('worker',30,32,'press');item('shotgun',19,36,12);
        }else{
          rect('tiles',1,15,2,12,0);rect('tiles',1,22,5,2,0);
          rect('tiles',33,3,6,7,0);rect('tiles',36,9,2,2,0);
          map.zones.unshift({id:'crypt',name:'TIEFGRUFT',x:1,y:18,w:3,h:7,material:4},
            {id:'wing',name:'SEITENSCHIFF',x:33,y:3,w:6,h:7,material:6});
          secret(8,7,0,1,meta.rewards[0]);secret(36,38,0,-1,meta.rewards[1]);
          foe('skeleton',2,21,'crypt');foe('mother',35,5,'wing');prop('statue',37,4);
          item('super',8,36,18);item('plasmaGun',34,6,100);
        }
        if(hard)foe(difficulty==='nightmare'?'knight':'gunner',...[ [26,37],[22,26],[15,32] ][meta.legacy],'hub');
      }
    }else{
      const glyph=(x,y)=>rows[y]?.[x]||'#',cells=[];
      const dir=[[1,0],[-1,0],[0,1],[0,-1]];
      const task=t=>{if(!layout.tasks.includes(t))layout.tasks.push(t);};
      const zoneW=Math.ceil((width-2)/3);
      for(let col=0;col<3;col++)map.zones.push({id:'zone'+col,name:meta.places[col].toUpperCase(),
        x:1+zoneW*col,y:1,w:zoneW,h:height-2,material:(meta.episode+col+meta.mission)%6+1});
      for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
        const c=glyph(i,j),x=i*5+3,y=j*5+3;
        cells.push({c,x,y,i,j});
        const fill=(field,v)=>rect(field,x-2,y-2,5,5,v);
        const outdoor=meta.outdoor&&(meta.lake||meta.arena||j>2&&j<rows.length-3&&
          (meta.id!=='E2M3'||i%4===3||j===3||j===8||j===12||i===0||i===14));
        const mat=hell?(j<3?6:4):meta.cold?3:(i<4?2:i>8?3:1);
        fill('tiles',mat);
        if(c==='#'||'?$&'.includes(c))continue;
        const narrow=c==='-'||Object.hasOwn(gates,c)||c==='I';
        const ceil=outdoor?6.7:meta.arena?5.8:meta.tower?5.6:narrow?2.55:c==='*'?4.6:3.4+(j%3)*.28;
        fill('ceilingHeights',ceil);fill('sky',!!outdoor);
        fill('light',Math.min(1.08,meta.light+(outdoor?.09:0)+(c==='*'?.22:narrow?-.1:c==='@'?.18:(i%3)*.025)));
        if(narrow){
          const radius=c==='-'?1:0;
          for(const [dx,dy] of dir)if(glyph(i+dx,j+dy)!=='#'){
            for(let k=0;k<=2;k++)for(let r=-radius;r<=radius;r++)map.tiles[y+k*dy+r*dx][x+k*dx+r*dy]=0;
          }
        }else fill('tiles',0);
        const group='s'+Math.floor(i/3)+'_'+Math.floor(j/3);
        if(c==='@')layout.spawn={...pos(x,y),angle:-Math.PI/2};
        else if(c==='>'){layout.bowl=pos(x,y);prop('bowl',x,y,'NAPF',{id:'final_bowl'});prop('sign',x,y-1,'EXIT');}
        else if(c==='+')rect('tiles',x-1,y-1,3,3,mat);
        else if(c==='I'){
          map.floorHeights[y][x]=.81;map.ceilingHeights[y][x]=1.94;
          layout.windows.push({x,y});
        }else if(Object.hasOwn(gates,c)){
          const d=makeDoor('gate'+doors.length,x,y,labels[gates[c]]||'ZEITSCHOTT',gates[c]);
          d.timed=c==='D';doors.push(d);
        }else if(keys[c]){
          task(keys[c]);item(keys[c],x,y);
          for(let r=0;r<2;r++)rect('floorHeights',x-1+r,y-1+r,3-2*r,3-2*r,.2*(r+1));
          prop(hell?'torch':'lamp',x+1,y-1);
        }else if(c==='a'||c==='b'){
          const kind=c==='a'?'switch':'plate';task(kind);
          const id='relay'+layout.stations.length;
          layout.stations.push({id,...pos(x,y),kind,label:c==='a'?meta.circuit||'STROM':'BODENPLATTE'});
          prop(kind,x,y,meta.circuit,{id});prop('sign',x-1,y-1,meta.circuit||'STROM');
          layout.lights.push({x,y});
        }else if(c==='T'||c==='Q'){
          layout.pads.push({...pos(x,y),pair:c});prop('portal',x,y,c);
        }else if(c==='X'){
          const hp=[1450,1850,2450,2700][meta.episode-1];
          foe('boss',x,y,'boss',{hp,maxHp:hp,height:meta.episode>=3?3.65:2.95,phase:1});
          task('boss');layout.bossArea={x:1,y:1,w:width-2,h:height*.69};layout.finalName=meta.name;
        }else if(c==='N'){barrel(x,y,true);prop('sign',x,y-1,'ENERGIEKERN');}
        else if(c==='M'){
          const [name,type]=meta.minor,hp=ENEMY[type].hp*2+135;
          foe(type,x,y,group,{leader:true,label:name,maxHp:hp,hp,height:ENEMY[type].height*1.24});
          foe(meta.episode>1?'cat':'skull',x+2,y,group);foe('gunner',x-2,y,group);task('leader');
          prop('sign',x,y-2,name);
        }else if(c==='*'){
          const kind=meta.landmark==='coffee'&&i>6?'burger':meta.landmark==='printer'&&i%2?'desk':meta.landmark;
          prop(kind,x,y);layout.lights.push({x,y});
        }else if(c==='%'||c==='^'){
          if(c==='%'){barrel(x,y);barrel(x+1,y-1);item('food',x-1,y,6);}
          else{
            for(let r=0;r<3;r++)rect('floorHeights',x-2+r,y-2+r,5-2*r,5-2*r,.21*(r+1));
            foe(meta.episode===1?'martin':'gatling',x,y,group,{sentry:true});item('mouse',x+1,y,30);
          }
        }else if(c==='~'||c==='='){
          fill('floorHeights',-.2);const type=hell?'lava':'slime';
          if(c==='~'){
            map.hazards.push({x:x-2,y:y-2,w:5,h:5,type});
            if(meta.drain)sector('drain',x-2,y-2,5,5);
          }else{
            for(const [dx,dy] of dir)if(glyph(i+dx,j+dy)!=='#')for(let k=0;k<=2;k++)map.floorHeights[y+k*dy][x+k*dx]=0;
            for(const dx of [-1,1])for(const dy of [-1,1])map.hazards.push({x:x+(dx<0?-2:1),y:y+(dy<0?-2:1),w:2,h:2,type});
            if(meta.drain)sector('bridge',x-1,y-1,3,3);
          }
        }else if(c===':'){
          if(meta.ramps)prop('sign',x-1,y-2,'RAMPE');
          else{
            sector(meta.arena?'column':'lift',x-1,y-1,3,3,{offset:i+j});
            prop('plate',x,y,'LIFT');if(!meta.arena)item('energy',x,y,35);
          }
        }else if(c==='/')sector('belt',x-2,y-2,5,5);
        else if(c==='!'){sector('press',x-1,y-2,3,5,{offset:i});prop('press',x,y,'',{offset:i});}
        else if(stock[c]){
          item(stock[c][0],x,y,stock[c][1]);
          if(c==='3'||c==='5')item('mouse',x-1,y+1,38);
          if(c==='6'||c==='7')item('energy',x+1,y,65);
          if(c==='H')item('bonus',x-1,y,12);
        }else if(cast[c]){
          const type=cast[c],frozen=!!meta.cold&&'jp'.includes(c);
          foe(type,x,y,group,{frozen});
          if(frozen)prop('ice',x,y,'',{prison:true});
          if('mhgepnv'.includes(c)&&skill.pace>=1)foe(hell?'skull':'zombie',x-1,y+1,group);
          if(hard&&'lzqitw'.includes(c))foe(difficulty==='nightmare'?'skeleton':'gunner',x+1,y-1,group);
          if('pgwnmve'.includes(c))item('food',x+1,y+1,7);
          if('fhtlk'.includes(c))item('health',x-1,y-1,22);
          if('ivqn'.includes(c))item('energy',x+1,y-1,40);
          if('dzo'.includes(c))barrel(x+1,y+1);
        }else if(c!=='.'&&c!=='-')throw Error(meta.id+' unbekanntes Feld '+c);
      }
      for(const {c,x,y,i,j} of cells){
        if(!'?$&'.includes(c))continue;
        const [dx,dy]=dir.find(([dx,dy])=>map.tiles[y+3*dy]?.[x+3*dx]===0&&glyph(i+dx,j+dy)!=='I')||[];
        if(dx==null)throw Error(meta.id+' Geheimraum ohne Zugang '+i+','+j);
        secret(x,y,dx,dy,meta.rewards['?$&'.indexOf(c)],c==='&'&&meta.secret);
      }
      // Zugänge in der Wand, ausgelöst durch einen konkreten Auftragsschritt.
      // [Plan-Spalte, Plan-Zeile, Blickrichtung, Bedingung, Besatzung]
      const traps={
        E1M2:[[9,2,-1,0,'key','hp'],[4,7,0,-1,'key','hm']],
        E1M3:[[6,1,-1,0,'blue','ge'],[8,2,0,1,'switch','ss']],
        E1M4:[[2,6,-1,0,'switch','ff'],[9,10,1,0,'yellow','hp']],
        E1M5:[[8,1,-1,0,'switch','jp'],[7,4,-1,0,'switch','cj'],[9,7,-1,0,'switch','ph']],
        E1M6:[[11,3,-1,0,'switch','pl'],[2,5,1,0,'switch','sh']],
        E1M7:[[5,1,-1,0,'key','gc'],[4,3,0,1,'blue','sf']],
        E1M9:[[4,2,1,0,'switch','hk']],
        E2M2:[[4,4,1,0,'blue','ee'],[10,4,-1,0,'plate','ki']],
        E2M3:[[12,4,0,-1,'blue','hg'],[10,7,0,1,'key','ek']],
        E2M4:[[8,3,0,1,'switch','ij'],[10,5,-1,0,'switch','cc'],[11,10,0,-1,'yellow','jk']],
        E2M5:[[4,4,0,1,'key','ew'],[6,2,1,0,'switch','sc']],
        E2M6:[[9,3,0,-1,'switch','sf'],[12,9,0,1,'plate','jj']],
        E2M7:[[2,1,-1,0,'yellow','gh'],[11,2,0,-1,'key','ok'],[6,6,0,1,'blue','cw']],
        E2M9:[[3,1,0,1,'switch','oe'],[12,5,1,0,'yellow','ko']],
        E3M1:[[2,2,0,1,'key','nv'],[11,2,0,1,'key','qs']],
        E3M2:[[12,3,0,-1,'blue','xs']],
        E3M4:[[7,4,-1,0,'switch','ts'],[7,5,1,0,'plate','wj']],
        E3M5:[[5,3,1,0,'key','nf'],[12,6,0,1,'yellow','fc']],
        E3M6:[[1,1,0,1,'blue','jt'],[12,5,0,1,'switch','gw'],[7,7,0,-1,'yellow','ic']],
        E3M7:[[7,1,-1,0,'key','qw'],[10,2,0,1,'key','tx'],[15,2,-1,0,'key','vn']],
        E3M9:[[6,2,0,1,'switch','oc'],[14,4,0,1,'switch','ow']],
        E4M1:[[5,8,1,0,'key','th'],[11,8,-1,0,'key','nj']],
        E4M2:[[3,1,1,0,'blue','it'],[10,3,1,0,'switch','vf']],
        E4M3:[[5,8,1,0,'yellow','jc'],[10,1,-1,0,'leader','tw']],
        E4M4:[[12,9,1,0,'switch','ft'],[6,9,-1,0,'switch','ns']],
        E4M5:[[6,1,1,0,'plate','gi'],[11,10,1,0,'plate','vl']],
        E4M6:[[8,5,1,0,'switch','qi'],[12,5,-1,0,'switch','gt']],
        E4M7:[[7,4,1,0,'key','fg'],[4,5,1,0,'blue','wi'],[12,4,0,1,'yellow','ns']],
        E4M9:[[8,1,1,0,'key','jq'],[8,6,-1,0,'switch','qj']]
      };
      for(const [i,j,dx,dy,req,pack] of traps[meta.id]||[]){
        const x=i*5+3,y=j*5+3;
        const door=makeDoor('trap'+doors.length,x+dx*2,y+dy*2,'WARTUNGSSCHOTT',req);
        door.ambush=true;doors.push(door);rect('tiles',x-1,y-1,3,3,0);map.tiles[door.y][door.x]=0;
        rect('light',x-1,y-1,3,3,.38);prop(hell?'torch':'lamp',x-dx,y-dy);
        foe(cast[pack[0]],x,y,door.id);
        if(skill.pace>=1)foe(cast[pack[1]],x+dy,y-dx,door.id);
        item(hell?'energy':'food',x-dx,y-dy,hell?30:6);
      }
      // Side chambers indexed by the sector centre, with different approaches
      // (staircase, sunken store, lift landing or a level service passage).
      const vaults={
        E1M2:[[3,3,'E','steps','crate','SCHROT 12'],[8,38,'S','pit','crate','LAGER B']],
        E1M3:[[68,3,'S','hall','terminal','PAUSENFUNK'],[3,48,'N','steps','terminal','FREQUENZ 9']],
        E1M4:[[3,28,'N','lift','pump','TIEFBECKEN']],
        E1M5:[[8,3,'E','pit','ice','KÜHLKETTE'],[68,48,'N','steps','ice','MINUS 18']],
        E1M6:[[8,8,'N','steps','terminal','RESERVE'],[73,48,'S','lift','reactor','KERN 10']],
        E1M7:[[3,58,'N','lift','crate','RAUMFRACHT'],[58,63,'E','hall','terminal','COUNTDOWN']],
        E1M8:[[3,23,'N','steps','terminal','BUNKER 1'],[63,23,'S','pit','crate','BUNKER 2']],
        E1M9:[[23,3,'W','pit','coffee','ENTKOFFEINIERT'],[3,18,'S','hall','burger','MARTINS MENÜ']],
        E2M2:[[33,8,'W','steps','press','NACHTSCHICHT']],
        E2M3:[[3,68,'E','lift','neon','DACHBAR'],[73,53,'S','pit','car','GARAGE 13']],
        E2M4:[[3,13,'N','hall','car','FALSCHPARKER']],
        E2M5:[[3,3,'S','pit','tank','PROBE A38'],[68,48,'W','steps','tank','KLON 00']],
        E2M6:[[8,8,'W','lift','pump','ABLAUF'],[3,58,'E','steps','pump','REINWASSER']],
        E2M7:[[3,18,'N','hall','desk','PRIVAT'],[8,63,'E','steps','printer','GEHEIMAKTEN']],
        E2M8:[[8,8,'W','pit','tank','RESERVEKERN'],[68,8,'E','steps','terminal','NOTSTROM']],
        E2M9:[[43,23,'W','hall','desk','MEETING 7 UHR'],[3,43,'N','steps','printer','PAPIERSTAU']],
        E3M1:[[38,8,'W','steps','torch','LETZTES LICHT']],
        E3M4:[[8,3,'S','pit','statue','GRAB DER MAUS'],[73,28,'N','lift','torch','GRUFT IX']],
        E3M5:[[3,3,'S','steps','statue','ETAGE 9'],[3,68,'E','hall','torch','KELLER']],
        E3M6:[[3,3,'S','pit','statue','BLINDER FLECK'],[73,63,'N','steps','torch','SONNENUHR']],
        E3M7:[[8,3,'W','steps','torch','GEDENKFEUER'],[83,58,'E','pit','statue','NEUNTES LEBEN']],
        E3M8:[[3,23,'S','lift','torch','OPFERGABE'],[83,23,'N','steps','statue','MARTINS SCHATZ']],
        E3M9:[[8,3,'W','hall','sofa','TEDS RUHESITZ'],[88,3,'S','steps','coffee','CHEFKAFFEE'],[8,53,'W','pit','statue','MITARBEITER 01']],
        E4M1:[[78,8,'N','steps','torch','RISSWACHE']],
        E4M2:[[8,3,'E','pit','pump','RÜCKLAUF']],
        E4M3:[[13,8,'N','hall','bell','TOTENSTILLE']],
        E4M4:[[93,23,'S','steps','torch','DAS DRITTE TOR']],
        E4M5:[[3,63,'N','steps','crate','RESERVELAGER']],
        E4M6:[[103,63,'N','hall','torch','AUSSENPOSTEN']],
        E4M7:[[8,73,'E','pit','statue','DIE ERSTE WACHE']],
        E4M8:[[93,63,'S','steps','torch','LETZTES LICHT']],
        E4M9:[[8,63,'W','hall','bell','GEGENTON']]
      };
      for(const [x,y,heading,kind,object,text] of vaults[meta.id]||[]){
        const [dx,dy]=({E:[1,0],W:[-1,0],N:[0,-1],S:[0,1]})[heading];
        const target=pickups.find(a=>a.x===x+.5&&a.y===y+.5);
        if(!target)throw Error(meta.id+' Schatz fehlt');
        for(let n=2;n<=6;n++){
          const radius=n<=3?0:1;
          for(let j=-radius;j<=radius;j++){
            const u=x+n*dx+j*dy,v=y+n*dy-j*dx;
            if(!map.tiles[v]?.[u])throw Error(meta.id+' überlappende Geheimräume');
            map.tiles[v][u]=0;map.ceilingHeights[v][u]=4.55;
            map.light[v][u]=n===2?.42:.58+.075*n;
            if(kind==='pit'||kind==='steps')map.floorHeights[v][u]=(kind==='pit'?-.18:.18)*Math.min(3,n-1);
          }
        }
        const u=x+5*dx,v=y+5*dy;
        if(kind==='lift')sector('lift',u-1,v-1,3,3,{offset:x+y});
        Object.assign(target,pos(u,v));prop('sign',x,y,text);
        prop(object,u+dx+dy,v+dy-dx);
        if(layout.secretExit&&Math.hypot(layout.secretExit.x-x-.5,layout.secretExit.y-y-.5)<1.5){
          const portal=decor.find(a=>a.type==='portal'&&a.label==='?');
          layout.secretExit=pos(u+dx,v+dy);Object.assign(portal,layout.secretExit);
        }
      }

      // Balconies, stepped streets and distinct storeys. A rise is at most .2 per step.
      const terraces={
        E1M2:[[17,21,29,13,5],[35,3,13,11,4]],
        E1M3:[[4,2,19,10,4],[49,2,19,10,4]],
        E1M7:[[1,1,24,14,5],[56,1,24,14,5]],
        E1M8:[[10,6,45,18,4]], E1M9:[[10,8,47,15,4]],
        E2M3:[[9,25,20,10,4],[45,25,15,10,4]],
        E2M8:[[6,8,18,18,6],[51,8,18,18,6]],
        E2M9:[[6,1,18,13,3]],E3M4:[[21,41,24,19,5]],
        E3M7:[[31,10,27,14,5]],E3M8:[[27,6,31,14,5]],E3M9:[[31,6,28,14,4]],
        E4M1:[[1,7,21,11,4],[63,7,20,11,4]], E4M3:[[29,4,18,11,4]],
        E4M4:[[35,44,26,15,5]], E4M5:[[12,5,20,12,3],[52,5,20,12,3]],
        E4M7:[[61,1,37,9,4]], E4M8:[[31,6,33,13,5]], E4M9:[[1,30,33,12,3],[51,30,33,12,3]]
      };
      const baseAt=(x,y)=>{
        if(meta.tower||meta.ramps){
          const cuts=meta.tower?[47,22]:[39,19];
          return cuts.reduce((h,k)=>h+Math.max(0,Math.min(6,k-y))*.19,0);
        }
        let h=0;
        for(const [left,top,w,d,n] of terraces[meta.id]||[])
          h=Math.max(h,Math.min(n,x-left,left+w-x,y-top,top+d-y)*.18);
        return h;
      };
      for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
        const z=baseAt(x,y);
        if(z>0){
          map.floorHeights[y][x]+=z;map.ceilingHeights[y][x]+=z;
        }
      }
      for(const a of layout.sectors)if(a.kind==='lift'){
        a.base=baseAt(a.x+1,a.y+1);
        // A gallery above the shaft can only be reached near the top of the ride.
        if(meta.tower){
          const x=a.x+3,y=a.y+1;
          rect('floorHeights',x,y-1,1,3,a.base+2.25);
          rect('ceilingHeights',x,y-1,1,3,a.base+5.4);
          item('bonus',x,y,20);prop('sign',x,y-1,'GALERIE');
        }
        // Keep a level pit, with a landing on the high side.
        for(let y=a.y;y<a.y+a.h;y++)for(let x=a.x;x<a.x+a.w;x++)
          map.ceilingHeights[y][x]=Math.max(map.ceilingHeights[y][x],a.base+4.8);
      }
      if(meta.tower){
        for(const [n,y] of [[1,49],[2,25],[3,4]]){
          const x=map.tiles[y].findIndex((v,i)=>i>width*.3&&v===0);
          if(x>0)prop('sign',x,y,'EBENE 0'+n);
        }
      }
      // Give the approach to each objective its own landmark and supply point.
      for(const a of [...layout.stations,...pickups.filter(t=>['key','blue','yellow'].includes(t.type))]){
        const x=Math.floor(a.x),y=Math.floor(a.y);
        prop(hell?'torch':'lamp',x-2,y+1);
        item(meta.episode===1?'mouse':'food',x-1,y+1,meta.episode===1?35:8);
        item('health',x+1,y+1,28);
      }
      for(const {c,x,y,i,j} of cells)if(c==='+'||c==='D'){
        const px=c==='+'?x-2:x,py=c==='+'?y+1:y+2;
        if(!map.tiles[py][px]){
          prop(hell?'torch':meta.landmark==='car'?'lamp':'crate',px,py);
          if(c==='+'&&j%2===0)prop('sign',x+2,y-1,meta.places[Math.min(2,Math.floor(x/zoneW))]);
        }
      }
      if(meta.id==='E2M2'||meta.id==='E2M4')for(const d of doors)if(d.timed)d.label='FEUERSCHOTT';
      if(meta.id==='E1M6'||meta.id==='E3M6'){
        // Remove a whole bank of wall panels, opening a second return route.
        const [i,j]=meta.id==='E1M6'?[7,2]:[7,4],x=i*5+3,y=j*5+3;
        for(let offset=-1;offset<=1;offset++){
          const vertical=meta.id==='E1M6',cx=vertical?x+offset:x,cy=vertical?y:y+offset;
          if(vertical)rect('tiles',cx,cy-2,1,5,0);else rect('tiles',cx-2,cy,5,1,0);
          const d=makeDoor('wall'+offset,cx,cy,'SCHIEBEWAND','switch');
          d.wall=true;doors.push(d);
        }
      }

      if(meta.arena){
        const boss=enemies.find(e=>e.type==='boss');
        for(const dx of [-6,6]){
          const x=Math.floor(boss.x)+dx,y=Math.floor(boss.y);
          layout.bossAdds.push({...pos(x,y),type:dx<0?(hell?'knight':'caco'):(hell?'spider':'skull')});
          prop('portal',x,y,'!');
        }
      }
      const x=Math.floor(layout.spawn.x),y=Math.floor(layout.spawn.y);
      if(map.hazards.length)item('suit',x-1,y-1);
      if(meta.light<.55)item('visor',x+1,y-1);
      item('mouse',x,y-1,36);
      if(meta.episode>1)item('backpack',x+1,y);
      if(meta.episode>=3)item('rocket',x-1,y,6);

      if(meta.id==='E2M2')item('shotgun',x-1,y,12);
      if(meta.id==='E1M9')prop('sign',x+2,y-2,'PAUSE BIS 2099');
      if(meta.id==='E2M9')prop('sign',x+2,y-2,'A38 IN 9 KOPIEN');
      if(meta.id==='E3M9')prop('sign',x+2,y-2,'CHEF GESUCHT');
      if(meta.id==='E3M2')prop('sign',x-1,y-2,'PORTAL IM WESTEN');
      if(meta.id==='E3M8')prop('sign',x+2,y-2,'3 SIEGEL');
      if(meta.episode===4){
        const hints=['WESTTURM','ABLASS LINKS','GELB IM OSTEN','ZWEI TORE','PLATTE OST','ZWEI FEUER','DREI KARTEN','DREI KERNE','LICHT UND NACHT'];
        prop('sign',x+2,y-2,hints[meta.mission-1]);
      }
      if(meta.arena){
        item('shotgun',x-1,y-2,18);
        item('armor',x+1,y-2,80);
      }
      if(meta.id==='E1M4'||meta.id==='E2M6')item('suit',x+1,y+1);
    }
    if(!classic){
      architecture(meta,data,prop);
      // A single mirrored fortress, separated into a sunlit and a dark half.
      if(meta.id==='E4M9'){
        for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
          if(!map.tiles[y][x])map.light[y][x]=x<width/2?Math.min(1.18,map.light[y][x]+.48):Math.max(.28,map.light[y][x]-.07);
        }
      }
      for(const it of pickups)if(['health','mouse','energy','food','rocket','armor','fuel'].includes(it.type))
        it.amount=Math.ceil(it.amount*skill.stock);
      if(skill.pace<1)item('health',Math.floor(layout.spawn.x)-1,Math.floor(layout.spawn.y)+1,50);
      if(difficulty==='kitten')data.enemies=enemies.filter((e,i)=>i%4!==1||e.leader||e.type==='boss'||old);
    }
    data.totalEnemies=data.enemies.length+layout.returnEnemies.length+layout.bossAdds.length;
    return data;
  }
  return {build,labels};
};
