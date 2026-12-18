'use strict';
// Swiss Arcade Tour. Each row ends at a route metre. Radius is signed in
// metres (0 = straight), grade is in percent. Both views use this same table.
// The last item on a marker/event optionally restricts it to pass (-1) or bore (+1).
const raceRoad = (() => {
  const fork = 680, merge = 1740;
  const courses = [
    { // Bellevue, tram stop, quayside sprint
      shape:[[120,0,0],[246,340,2],[360,-300,0],[550,0,-2],[679,275,1],[796,-390,2],
        [935,-310,-1],[1080,390,-2],[1200,0,0],[1360,350,1],[1475,-285,0],[1600,0,0]],
      pads:[[165,1,'jump'],[508,3,'repair'],[732,0,'shortcut'],[1020,2,'jump'],[1402,1,'shortcut']],
      events:[[370,1,'cones'],[895,-1,'water'],[1280,1,'cones']],
    },
    { // Zytglogge, winding descent to the Aare, climb out of the valley
      shape:[[175,0,1],[311,-280,-3],[423,250,-4],[619,0,-3],[808,460,0],[970,-260,4],
        [1120,300,5],[1340,0,3],[1485,-330,0],[1660,-510,-3],[1840,265,2],[2100,0,0]],
      pads:[[215,2,'repair'],[450,0,'jump'],[755,1,'shortcut'],[1085,3,'repair'],[1390,2,'jump'],[1810,0,'shortcut']],
      events:[[330,-1,'fruit'],[910,1,'cones'],[1250,1,'fruit'],[1720,-1,'fruit']],
    },
    { // The route metre is common to both roads, including their timing gates.
      shape:[[140,0,2],[255,305,3],[420,-330,5],[545,390,2],[650,0,0],[1800,0,0],
        [1950,-315,-4],[2100,285,-3],[2260,-360,2],[2400,410,-2],[2600,0,0]],
      pads:[[185,1,'jump'],[475,2,'repair'],[850,0,'shortcut',-1],[950,3,'repair',1],
        [1145,1,'jump',-1],[1355,2,'shortcut',1],[1510,0,'shortcut',-1],[1880,2,'jump'],[2180,1,'repair'],[2470,3,'shortcut']],
      events:[[385,1,'cones'],[1030,-1,'ice',-1],[1180,1,'cones',1],[1420,-1,'ice',-1],
        [1610,1,'water',1],[2050,1,'ice'],[2360,-1,'cones']],
      tubes:[[790,1630,1]],
    },
    { // Lakefront sweep, straight bridge with cross traffic, tight old town
      shape:[[180,0,-2],[439,540,-1],[623,-480,0],[760,-295,2],[910,350,1],[1440,0,0],
        [1680,560,2],[1885,-390,3],[2050,0,-3],[2180,250,1],[2310,-240,-3],[2480,370,2],
        [2620,-400,1],[2900,0,0]],
      pads:[[253,1,'shortcut'],[644,3,'jump'],[901,0,'repair'],[1175,2,'shortcut'],[1470,1,'jump'],
        [1830,2,'repair'],[2070,3,'jump'],[2525,0,'shortcut'],[2770,1,'repair']],
      events:[[420,1,'water'],[1040,-1,'fruit'],[1360,1,'water'],[1960,-1,'cones'],[2410,1,'water']],
    },
    { // Rolling pasture and two tractor hairpins
      shape:[[132,0,3],[310,-360,5],[485,380,-4],[700,590,-3],[850,-245,4],[981,0,6],
        [1150,285,-4],[1370,-480,-4],[1520,0,1],[1730,-440,6],[1940,460,-5],[2120,405,-2],
        [2270,-245,5],[2420,0,4],[2640,500,-5],[2820,-340,-2],[3010,490,3],[3300,0,0]],
      pads:[[182,3,'repair'],[588,0,'jump'],[915,2,'shortcut'],[1110,1,'jump'],[1490,3,'repair'],
        [1810,2,'shortcut'],[2250,0,'jump'],[2605,1,'repair'],[2830,3,'jump'],[3140,2,'shortcut']],
      events:[[450,-1,'hay'],[810,1,'fruit'],[1320,1,'hay'],[1690,-1,'hay'],[2110,1,'fruit'],[2460,-1,'hay'],[3030,1,'fruit']],
    },
    { // Ticino galleries and downhill bends
      shape:[[110,0,-2],[340,450,-5],[560,-390,-4],[865,0,-2],[980,250,2],[1170,-350,3],
        [1420,510,-3],[1610,0,-1],[1850,-470,-2],[2030,365,-4],[2190,-330,1],[2370,0,2],
        [2575,520,-4],[2750,-420,-5],[2925,390,-3],[3150,0,0],[3300,-320,2],[3500,460,-1],[3750,0,0]],
      pads:[[154,2,'shortcut'],[555,3,'repair'],[790,1,'shortcut'],[1120,0,'jump'],[1445,2,'repair'],
        [1740,1,'jump'],[2020,3,'shortcut'],[2385,0,'repair'],[2680,2,'jump'],[3040,3,'shortcut'],[3420,0,'jump']],
      events:[[412,1,'gelato'],[942,-1,'water'],[1290,-1,'gelato'],[1890,1,'water'],[2220,1,'cones'],
        [2570,-1,'gelato'],[2860,1,'water'],[3260,-1,'gelato'],[3580,1,'cones']],
      tubes:[[570,850],[1450,1610],[2940,3180]],
    },
    { // Rhine bridges separated by short, sharp street corners
      shape:[[190,0,0],[308,-250,0],[420,255,2],[765,0,0],[912,295,-3],[1072,-315,0],
        [1210,-245,1],[1350,265,2],[1610,0,-2],[1770,355,0],[1970,-470,-1],[2150,390,2],
        [2290,-300,1],[2670,0,0],[2810,-280,-3],[2960,320,2],[3120,0,0],[3290,370,-2],
        [3430,-270,1],[3600,0,0],[3730,280,0],[3860,-310,1],[4050,0,0]],
      pads:[[226,0,'jump'],[527,2,'shortcut'],[814,3,'repair'],[1208,2,'jump'],[1515,1,'shortcut'],[1710,0,'jump'],
        [2055,2,'repair'],[2380,3,'jump'],[2545,1,'shortcut'],[3020,3,'repair'],[3330,0,'shortcut'],[3690,2,'jump'],[3930,1,'repair']],
      events:[[365,1,'drum'],[685,-1,'water'],[1015,1,'drum'],[1410,-1,'cones'],[1910,-1,'drum'],
        [2260,1,'water'],[2775,1,'drum'],[3180,-1,'drum'],[3530,1,'cones'],[3830,-1,'water']],
    },
    { // Seven districts, mountain gallery before the final sprint
      shape:[[165,0,0],[338,390,1],[501,-330,2],[660,0,3],[835,-350,5],[998,285,-4],
        [1160,-290,-3],[1330,380,2],[1525,0,5],[1630,235,6],[1760,-245,3],[1920,0,1],
        [2050,310,-4],[2190,-270,-5],[2410,460,-3],[2660,0,-1],[2820,-305,0],[2990,340,1],
        [3110,-270,2],[3270,0,0],[3480,480,1],[3625,-315,-2],[3785,0,0],[3970,-360,-3],
        [4130,330,2],[4260,-280,0],[4410,335,2],[4750,0,0]],
      pads:[[181,1,'jump'],[493,0,'shortcut'],[738,3,'jump'],[1075,2,'repair'],[1370,0,'shortcut'],[1575,1,'jump'],
        [1850,3,'repair'],[2120,0,'shortcut'],[2425,2,'jump'],[2600,3,'shortcut'],[2945,1,'repair'],[3190,0,'jump'],
        [3450,2,'repair'],[3790,1,'shortcut'],[4040,3,'jump'],[4350,2,'repair'],[4550,1,'shortcut']],
      events:[[333,1,'cones'],[612,-1,'hay'],[965,1,'fruit'],[1250,-1,'cones'],[1715,1,'ice'],
        [2010,-1,'ice'],[2240,1,'gelato'],[2790,-1,'water'],[3090,1,'drum'],[3380,-1,'hay'],
        [3625,1,'fruit'],[3910,1,'drum'],[4220,-1,'cones'],[4480,-1,'drum']],
      tubes:[[1775,1920],[2430,2650]],
    },
  ];

  // Smooth shoulders on each arc. Prefix integration gives position and
  // direction in constant time, even for a split-screen rear-view mirror.
  function build(course, side) {
    const path = [];
    let x=0, y=0, yaw=0, previous=0, slope=0;
    for (const [end,radius,percent] of course.shape) {
      const curve = radius ? 1/radius : 0;
      for(let z=path.length, start=z; z<end; z++) {
        const fade = Math.min(1,(z-start)/26);
        const k = previous+(curve-previous)*fade;
        const grade = slope+(percent/100-slope)*fade;
        let dx=0,dy=0;
        if (side && z>=fork && z<=merge) {
          // The pass leaves the main axis, climbs 17 m and winds back.
          // The shallower bore stays level. Both meet with matching tangents.
          const hill = (a,b) => {
            const t = Math.min(1,Math.max(0,(z-a)/(b-a)));
            return 64*(t*(1-t))**3;
          };
          const span=hill(fork,merge);
          dx=side===1 ? 6*span : -45*span-11*hill(720,1080)+14*hill(1030,1390)-11*hill(1340,1700);
          if(side<0)dy=17*span;
        }
        path.push({x:x+dx,y:y+dy});
        x+=yaw+k/2; yaw+=k; y+=grade;
      }
      previous=curve;
      slope=percent/100;
    }
    path.push({x,y});
    for(let i=0;i<path.length;i++) {
      const p=path[i],a=path[i-1]||p,b=path[i+1]||p;
      p.dir=i===0?0:i===path.length-1?yaw:(b.x-a.x)/2;
      p.grade=i===0?0:i===path.length-1?slope:(b.y-a.y)/2;
      p.bend=i===0||i===path.length-1?0:(b.x+a.x-2*p.x)*260;
    }
    return path;
  }
  for(const [i,course] of courses.entries()) {
    course.len=course.shape.at(-1)[0];
    course.path=build(course,i===2?1:0);
    if(i===2)course.pass=build(course,-1);
  }
  const modern = r => r?.roadVersion===2;
  const local = (r,z) => r.mode==='endless'?((z%courses[r.i].len)+courses[r.i].len)%courses[r.i].len:z;
  function forkAt(r,z) {
    if(!modern(r)||r.i!==2)return false;
    const m=local(r,z);
    return m>=fork&&m<merge;
  }
  const side = x => x<0?-1:1;
  function shared(r,a,b=r) {
    return !forkAt(r,a.z)||!forkAt(r,b.z)||side(a.x)===side(b.x);
  }
  function sample(r,z,x=r.x) {
    const course=courses[r.i];
    if(!modern(r)) {
      const a=z/105+r.i*2,b=z/54+r.i;
      return {x:-27*Math.sin(a)-5.4*Math.sin(b),dir:-27/105*Math.cos(a)-.1*Math.cos(b),
        bend:.7*Math.sin(a)+.32*Math.sin(b),y:0,grade:0};
    }
    const path=x<0&&course.pass?course.pass:course.path;
    const cycles = r.mode==='endless'?Math.floor(z/course.len):0;
    const m=z-cycles*course.len;
    const idx=Math.max(0,Math.min(path.length-1,Math.floor(m)));
    const a=path[idx],b=path[idx+1],t=m-idx;
    const end=path.at(-1);
    const dir=cycles*end.dir;
    const shift=cycles*end.x+end.dir*course.len*cycles*(cycles-1)/2+dir*m;
    return {x:shift+a.x+(b?b.x-a.x:a.dir)*t,y:cycles*end.y+a.y+(b?b.y-a.y:0)*t,
      dir:dir+a.dir+(b?b.dir-a.dir:0)*t,grade:a.grade,bend:a.bend};
  }
  function frame(r) {
    const origin=sample(r,r.z);
    return (d,x=r.x)=>{
      const p=sample(r,r.z+d,x);
      return {x:p.x-origin.x-origin.dir*d, y:p.y-origin.y-origin.grade*d*.8,
        yaw:-Math.atan(p.dir-origin.dir), pitch:Math.atan(p.grade-origin.grade*.8)};
    };
  }
  function tube(r,z=r.z,x=r.x) {
    if(!modern(r))return [2,5,7].includes(r.i)&&z%1000>650&&z%1000<840;
    const m=local(r,z);
    return courses[r.i].tubes?.some(([lo,hi,branch])=>m>=lo&&m<hi&&(!branch||side(x)===branch))||false;
  }
  function hint(r) {
    if(!modern(r)||r.i!==2)return '';
    const m=local(r,r.z);
    if(m>=fork-200&&m<fork)return '◀ PASS  ·  TUNNEL ▶  '+Math.ceil(fork-m)+' m';
    if(m>=fork&&m<fork+95)return r.x<0?'PASS · BERGAUF':'TUNNEL · LICHT AN';
    return m>=merge-85&&m<merge?'ZUSAMMENFÜHRUNG · '+Math.ceil(merge-m)+' m':'';
  }
  return {courses,fork,merge,modern,local,side,forkAt,shared,sample,frame,tube,hint};
})();
