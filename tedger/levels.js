// TEDGER · Kursbuch. Von unten nach oben, Grossbuchstaben fahren nach links.
(function (root) {
  'use strict';
  const worlds = [
    'Die Wohnstrasse', 'Zürich im Feierabendverkehr', 'Der Schweizer Bauernhof',
    'Der wilde Fluss', 'Der Hauptbahnhof', 'Die Autobahn', 'Der Alpenpass', 'Die Nassfutterlogistik'
  ];
  // Länge, Felder/Sekunde, freie Lücke, Farbe, Motorfrequenz, Sonderverhalten
  const types = {
    c: ['Kleinwagen', 1.32, 1.62, 4.6, 0x35c4bf, 95, 'lara'],
    s: ['Sportwagen', 1.61, 3.45, 5.4, 0xfa3949, 147, 'race'],
    t: ['Lastwagen', 2.65, 1.78, 4.3, 0x528ae7, 54],
    b: ['Postauto', 2.8, 1.52, 4.9, 0xffbd19, 66],
    m: ['Motorrad', 1.01, 2.94, 4.7, 0xff8637, 194],
    f: ['Fahrrad', 1.04, 1.1, 4.1, 0x27bb91, 650],
    v: ['Lieferwagen', 1.8, 2.05, 4.6, 0xf6ebd2, 93, 'blackout'],
    a: ['Traktor', 1.73, 1.16, 3.8, 0x82be36, 47],
    g: ['Müllwagen', 2.32, 1.42, 4.1, 0x26a684, 59],
    h: ['Feuerwehr', 2.4, 2.73, 5.4, 0xff4336, 85],
    p: ['Polizeiauto', 1.49, 3.14, 5.1, 0x4284ee, 118],
    r: ['Tram', 3.28, 2.37, 5.6, 0x4094c9, 124, 'rail'],
    z: ['Zug', 7.4, 5.12, 13.2, 0xeeeeea, 72, 'rail'],
    u: ['Burgerexpress', 1.98, 2.14, 5.1, 0x16b6a4, 83, 'burger'],
    n: ['Schneepflug', 2.16, 1.69, 4.2, 0xff742a, 63],
    j: ['Gepäckwagen', 2.2, 1.6, 3.9, 0xffba36, 103],
    k: ['Gabelstapler', 1.52, 1.67, 3.7, 0xf6ac28, 108],
    y: ['Lagerroboter', 1.03, 2.49, 3.6, 0xb993ef, 212],
    d: ['Entenfamilie', 2.3, .96, 5, 0xffda47, 328, 'ducks'],
    q: ['Katzenparade', 2.58, 1.32, 5.4, 0xc37948, 388, 'parade'],
    w: ['Kuh', 1.56, .8, 3.7, 0xfff4e8, 79],
    e: ['Fussgänger', .64, 1, 2.8, 0xef766d, 332],
    x: ['Steinschlag', 1, 2.58, 6, 0x82747a, 51, 'rocks'],
    o: ['Saugroboter', .9, 1.84, 4.8, 0x374359, 180, 'vacuum'],
    l: ['Baumstamm', 3.36, .87, 1.34, 0xb56e39, 0, 'float'],
    i: ['Schlauchboot', 2.52, 1.16, 1.32, 0xff704c, 0, 'float'],
    aBoat: ['Ruderboot', 2.43, .93, 1.27, 0xf4d592, 0, 'float'],
    box: ['Holzkiste', 1.62, .75, .92, 0xcc8b49, 0, 'float'],
    dock: ['Steg', 3.7, .68, 1.38, 0xb37549, 0, 'float'],
    dive: ['Tauchstamm', 2.8, .96, 1.21, 0x86834c, 0, 'dive'],
    pallet: ['Palette', 2.56, 1.26, 1.31, 0xcf8c47, 0, 'pallet']
  };
  // Separate inventory so the original campaign keeps its exact lane pool and seeds.
  const scenery = {
    trolley:['Einkaufswagen',1.12,1.67,3.65,0xe45248,147],
    mixer:['Betonmischer',2.44,1.43,4.4,0xf39822,63],
    digger:['Bagger',2.24,1.06,4.1,0xffbb20,54],
    jet:['Flugzeug',4.52,3.37,8.65,0xf3f5ef,81,'runway'],
    ferry:['Fähre',3.8,.91,1.53,0xf54335,0,'float'],
    rapid:['Strömung',3.1,1.33,1.18,0xf49846,0,'current'],
    crane:['Kranplattform',2.87,.94,1.1,0xffc030,0,'swing'],
    turn:['Abbieger',1.32,1.51,5.9,0x9e73db,110,'turn'],
    bus:['Linienbus',2.8,1.68,4.8,0xffb519,69,'light'],
    signal:['Ampelverkehr',1.32,2.05,4.4,0x35c4bf,95,'light']
  };
  const symbols = { '1':'aBoat','2':'box','3':'dock','4':'dive','5':'pallet',
    '6':'trolley','7':'mixer','8':'digger','9':'jet','0':'ferry','~':'rapid',
    '^':'crane','/':'turn','=':'bus',':':'signal','?':'door','+':'gate','*':'press',
    '$':'lift','%':'bridge','&':'escalator','[':'forkLeft',']':'forkRight',
    '(':'leftGap',')':'rightGap','_':'junction' };
  // Die Bänder führen zur Mittelinsel (|) oder zu zwei getrennten Randinseln (@).
  // Nur die ursprünglichen, durchgehenden Ufer tragen Fischlis und Dosen.
  const islands = { '|':'middle', '@':'sides' };
  // Die drei Zahlen setzen die Fischlis auf die Rastplätze, danach folgt das Ziel.
  // . Insel, # Eis, < > Rollband, 1–5 Sonderplattformen, ! Richtungswechsel der nächsten Ziffer.
  const courses = [
    ['Gartentürli',      'f.C.l.c',           [-1, 1, 2], 1],
    ['Zone dreissig',    'cF.g.Lf.u',         [ 2,-1, 1],-1],
    ['Der gelbe Riese',  'b.cF.1L.g',         [-2,-3, 1], 2],
    ['Ente gut',         'fC.d.bl.Uc',        [ 1, 3,-2],-2],
    ['Mittag bei Lara',  'cU.gl.Fb.lC',       [-2, 1,-3], 0],
    ['Bellevue',         'e|R.bc.Mf.v',       [-1, 2,-2], 2],
    ['Am Limmatquai',    'rB.1@L.eC.s',       [ 3,-1,-2],-1],
    ['Umleitung',        'mv.Bt.rE.pC',       [ 1,-3, 2], 3],
    ['Langstrasse',      'uS.q.fR.cH',        [-2, 1, 3],-2],
    ['Letztes Tram',     'BrM.ec.Rv.sP',      [-3, 2,-1], 1],
    ['Milchsträssli',    'wA.l.fW.a',         [ 2,-1, 3],-3],
    ['Heu am Stecken',   'aF.!2l.w|A.v',      [-1, 3,-2], 1],
    ['Kuhverkehr',       'aW.Bf.3!2.wU',      [-2, 2, 1], 2],
    ['Am Mühlbach',      'wL.1a.gW.!4l',      [ 1,-3,-1],-2],
    ['Alpabzug',         'WaF.2L.aWl.uC',     [ 3, 1,-2],-1],
    ['Aareschlaufe',     'l@I.3|!1.2L.i',     [ 1,-2, 3],-2],
    ['Unter Wasser',     'L|4.!1i.4@!3.d',    [-2, 1,-3], 0],
    ['Schöllenenschlucht','!2lI.1!4.3L.2i',   [-3, 3,-1], 2],
    ['Wildwasser',       'I4.2!3L.!1i.4L',    [ 3,-2, 1],-3],
    ['Rheinfall',        '4!1L.I2.!43i.L!4',  [-2, 2,-3], 1],
    ['Gleis drei',       'jE.r>J.z.e',        [ 1, 3,-2], 2],
    ['Rollkoffer',       'ej<Z.Jr.e>j.R',     [-1, 2,-3],-2],
    ['Schnellzug',       'rJ.eZ.j<E.zR',      [ 3,-3, 1],-1],
    ['Perronwechsel',    'z>J.eR.Zj.r<E',     [-2,-1, 3], 2],
    ['Letzter Anschluss','jZr.J>e.zR.Ze',     [ 2,-3, 1],-2],
    ['Einfahrt A1',      'cT.m@V.b|S.p',      [ 1,-2, 3], 1],
    ['Raststätte',       'vU.sP.gB.tMc',      [-3,-1, 2],-1],
    ['Überholspur',      'sMt.Vh.bC.pS',      [ 2,-2, 1], 3],
    ['Pannenstreifen',   'gV.TmP.sU.vH',      [-1, 3,-3], 0],
    ['Gubrist',          'tMs.Bv.hPc.Sm',     [-2, 2,-1],-3],
    ['Erster Schnee',    'n|C.#@f.L|n.b',     [-2, 1, 3], 2],
    ['Eisfeld',          'b#N.xC.!3l.n#F',    [ 3,-2, 1],-1],
    ['Kehre sieben',     'nX.c#B.lI.xN',      [ 2,-3,-1], 3],
    ['Lawinengalerie',   'Xn.bM.#xC.Ns',      [-1, 3,-2],-2],
    ['Passhöhe',         'n#X.CbN.xL.s#N',    [-3, 1, 2], 0],
    ['Wareneingang',     'k>Y.vU.5!5.o',      [ 2,-2, 3],-1],
    ['Dosenpost',        'yK.5<v.Ou.k>Y',     [-1, 3,-2], 2],
    ['Pfoten vom Band',  'oY>k.!5u.Kv.yO',    [ 3,-1,-3], 1],
    ['Expressversand',   'vK.5!5Y.o<U.kYv',   [-2, 2, 1],-2],
    ['Das grosse Fressen','kYo.V!5k.y>O.uS5', [ 1,-3, 3], 0]
  ];
  const powerNames = ['Zeitlupe','Fischmagnet','Schutzkarton','Doppelsprung','Schwimmring','Goldene Futterdose'];
  function random(seed) {
    let n = seed >>> 0;
    return () => ((n = (Math.imul(1664525,n) + 1013904223) >>> 0) / 4294967296);
  }
  function build(name, map, fish, goal, world, difficulty, seed) {
    const rng = random(seed), rows = [], items = [];
    let inverse = false, stop = 0;
    for (const symbol of '.' + map + '..') {
      if (symbol === '!') { inverse = true; continue; }
      const y = rows.length, key = symbols[symbol] || symbol.toLowerCase();
      const dir = inverse || symbol !== symbol.toLowerCase() || symbol === '<' ? -1 : 1;
      inverse = false;
      const row = {key, dir, y, safe:key === '.', ice:key === '#', belt:'<>'.includes(key)||key==='escalator'};
      if (islands[key]) Object.assign(row,{island:islands[key],safe:true});
      rows.push(row);
      if (fish && key === '.' && y && stop < 3) {
        items.push({ y, x:fish[stop], kind:'fish' });
        if (stop === 0 || stop === 2) items.push({y, x:-Math.sign(fish[stop])*(stop ? 2 : 1), kind:'power', id:(seed + stop*2)%6});
        stop++;
      }
      if (!types[key] && !scenery[key]) continue;
      const [label,len,pace,gap,color,hz,act] = types[key]||scenery[key];
      const platform = ['float','dive','pallet','current','swing'].includes(act);
      const speed = pace * (.79 + .44*difficulty) * (.94 + rng()*.12);
      const pitch = len + gap * (platform ? .9 + .14*difficulty : 1.2 - .19*difficulty);
      Object.assign(row, {label,len,color,hz,act,platform,water:platform && key!=='pallet' && key!=='crane',
        speed,pitch,offset:rng()*pitch, phase:rng()*6, freq:1 + (key.charCodeAt(0)%9)*.14});
    }
    return {name,seed,world,rows,items,goal,end:rows.length-1,limit:Math.round(43+rows.length*1.2-difficulty*15)};
  }
  function campaign(i) {
    const level=build(...courses[i], Math.floor(i/5), i/39, 4110+i*137);
    if(i===2) level.task='truck';
    if(i===16) level.task='logs';
    return level;
  }
  function classic(round, arcade=false) {
    const level = build('Neun Leben', 'cF.bUm.s.Tl.1L', [-2,1,3],0,round%8,Math.min(1.55,round*.16),224+round);
    level.goals = arcade ? [-4,-2,0,2,4] : [-3,0,3];
    if (arcade) level.name = 'Fünf Näpfe';
    return level;
  }
  const pools = ['fcgbuld','erbpmsv','awfl12','li1234','zjre','mpstvhu','nxbcl','okyuv5'];
  function procedural(seed, section, attempt, daily) {
    const rng = random(seed + section*73471 + attempt*2113);
    const world = daily ? Math.floor(rng()*8) : (seed+section)%8, pool = pools[world];
    const choose = () => pool[Math.floor(rng()*pool.length)];
    const diff = daily ? .72 : Math.min(1.65, section*.081);
    const groups = Array.from({length:4}, (_,index) => {
      const length = 1 + Number(rng()<.58+diff*.3) + Number(diff>.45 && rng()<.28);
      return Array.from({length},(_,i)=>{
        const k = choose();
        return (i+index+attempt)%2 ? (symbols[k] ? '!'+k : k.toUpperCase()) : k;
      }).join('');
    });
    return build(daily?'Tagesroute':'Etappe '+(section+1),groups.join('.'),
      [1,-2,3].map(n=>rng()<.5?n:-n), daily ? Math.floor(rng()*7)-3 : null,
      world,diff,Math.floor(rng()*1e8));
  }
  // Each space is a bank where Ted can stop. Seven districts, then a mixed finale.
  // / occupies two lanes, : = have signals, [ ] offer timed shortcuts, ( ) are fixed
  // passages, + has a plate, ? * $ % are timed doors, presses, lifts and bridges.
  const adventures = [
    ['Feierabendverkehr', 'Grüne Welle. Rote Dose. Perfekt.', [
      ['Quartierstrasse','fC : bF eC !:c [ mB'],
      ['Busdepot','=F e!= cB ] vU !:b'],
      ['Kreuzung West','/ !:f Cb ) !/ vS cF'],
      ['Spurabbau','tM [ 8 vB !7c ( mT'],
      ['Seebrücke','!:= / bP % cT !/ ] sM'],
      ['Stadtring','sBm !/ !:m [ pT vHb !:c /'],
      ['Letzte Ampel','!/ bSm ( cT !:!= ] UcF /']
    ]],
    ['Bahnhof Martin City', 'Anschluss verpasst. Anschlussdose erwischt.', [
      ['Bahnhofplatz','eJ & jE [ e!& rE j'],
      ['Unterführung','!&e jE ? eJ ) &J eR'],
      ['Gleis 3','rJ Z e& jR [ zE !&'],
      ['Gepäckumschlag','jK >J !&e ( Jj Z rE'],
      ['Fernverkehr','Ze !& jR ] zJ E& Z'],
      ['Perronwechsel','eJ &R !&j z ) Er JZ'],
      ['Nachtzug','!&E Zr j>E eJ [ Rz &eJ Z']
    ]],
    ['Zürichsee', 'Der Fisch ist trocken geblieben. Einer von uns immerhin.', [
      ['Bürkliplatz','l 1L 0 !1i % lI !0'],
      ['Schilfgürtel','L4 3!2 i !4l [ 0I 1L'],
      ['Fähranleger','0L !1i % l!0 ] 4I !3l'],
      ['Seeströmung','~ !0l 1!~ !4 iL !~3 %'],
      ['Insel Ufenau','2L 0!4 ( l!1 ~I % !0l'],
      ['Tauchgang','4I !~l [ !4 0!1 L~ !3i 4'],
      ['Landungssteg','!0~ % 4L !~i ] 2!3l 0I !4lI']
    ]],
    ['Supermarkt', 'Nur das Nötigste. Also die ganze Fischtheke.', [
      ['Eingang','? e!6 6 >E [ !6e ?'],
      ['Gemüseabteilung','6E ) !6> e!6 ( 6# !6'],
      ['Kühlraum','? #!6 e# ] !6E #6 ?'],
      ['Aktionsgang','[ 6!6 E> ( !6# 6e ]'],
      ['Fischtheke','E!6 #> !6e ? 6# ) e!6'],
      ['Kassenband','6< !6E [ >6 e!6 #< !6'],
      ['Ladenschluss','? !6#e 6E ] !6> 6!6e e# ?']
    ]],
    ['Baustelle', 'Bauzeit drei Jahre. Napfzeit drei Sekunden.', [
      ['Bauzufahrt','7 !8c [ t!7 8 kT !7'],
      ['Baugrube','8!7 $ 5!5 ^ ) !8k 7'],
      ['Kranplatz','^ !5k [ !^5 8 $ !7v'],
      ['Rohbau','!^ $ 7K !8 % 5!^ ] kV'],
      ['Betonwerk','!78 ( $ 7!7 !^k 8K ^'],
      ['Gerüst','5!^ !8 $ ] !7k ^!5 % 8'],
      ['Richtfest','!^5 $ 7!8k [ K!7 !5^ $ !8vK']
    ]],
    ['Flughafen', 'Das Handgepäck schnurrt. Bitte nicht öffnen.', [
      ['Abflughalle','eJ ? !&e jE [ J> eJ'],
      ['Sicherheitskontrolle','? <J e!& ) j> !&E ?'],
      ['Gepäcksortierung','>J 5!5 <k [ Jj 5< !5K'],
      ['Vorfeld','jV 9 Bm !9 ] vJ !9'],
      ['Rollfeld Süd','9J !:b !9 jV ( !9e Jb'],
      ['Startbahn','!9 J> 9v [ !9 Jb 9'],
      ['Gate T9','j!9 BvJ ] 9J !&e ? J<k e!&']
    ]],
    ['Nassfutterfabrik', 'Qualitätskontrolle erledigt. Probe vollständig vernichtet.', [
      ['Anlieferung','kV y> + 5!5 vK [ jY'],
      ['Filetierlinie','>k * Y5 !5y + k< *'],
      ['Portionierer','+ yK ] 5!5 * kY >5'],
      ['Dosenpresse','* !5k >Y + y!5 * Kv'],
      ['Deckelwerk','K> ( * !5y + >k 5Y'],
      ['Etikettierung','!5K + Y< * [ kV !5y +'],
      ['Endkontrolle','* 5!5 + >Y ] vKy * !5k> +']
    ]],
    ['Der letzte Weg zum Futternapf', 'Sieben Umwege für eine Dose. Und jetzt bitte Nachschlag.', [
      ['Rushhour','!:= / mB ] !/ pS !:c 8'],
      ['Letzter Anschluss','eJ &R zE ( J!& Zr eJ Z'],
      ['Über den See','!0l 4I % !~3 [ 0!4 ~L !1i'],
      ['Expresskasse','? 6!6 #e ] !6> E# 6!6 ?'],
      ['Hoch hinaus','7!8 $ !^5 [ !78 5!^ $ k!7'],
      ['Überflieger','9J !&e !9 ( j> 9v !9 Jb'],
      ['Nachtschicht','+ >y * !5K ] 5!5 + yV *'],
      ['Ein letzter Sprung','!/ Z % 4!~l ? !6# $ ^!5 9 + * UsC']
    ]]
  ];
  const districts=[1,4,3,8,9,10,7];
  function adventure(index) {
    const [name,ending,plan]=adventures[index], sections=[],banks=[];
    const seed=81081+index*701,rng=random(seed),groups=[];
    for(const [i,[title,pattern]] of plan.entries()) {
      const world=districts[index===7?i%7:index];
      const section={title,world,first:groups.length};
      sections.push(section);
      for(const group of pattern.split(' ')) groups.push(group.replaceAll('/','/_'));
      section.last=groups.length-1;
    }
    const level=build(name,groups.join('.'),null,index%2?-2:2,sections[0].world,.38+index*.051,seed);
    const {rows,items}=level;
    for(const r of rows) if(r.safe) banks.push(r.y);
    sections.forEach((part,i)=>{
      part.start=banks[part.first];part.end=banks[part.last+1];
      part.x=i?(i%2?2:-2):0;
      if(i) rows[part.start].checkpoint=i;
      for(let y=part.start;y<part.end;y++){
        const r=rows[y];
        r.section=i;r.world=part.world;
        if(r.act==='rail' && rows[y-1].safe) r.barrier=true;
        if(r.key==='gate') {
          r.plate=rows[y-1].plate=rng()<.5?-3:3;
        }
        if(['door','press','lift','bridge','forkLeft','forkRight','leftGap','rightGap'].includes(r.key)){
          r.phase=rng()*8;
          if(/Left|left/.test(r.key)) r.gap=-3;
          if(/Right|right/.test(r.key)) r.gap=3;
          if(r.gap) r.shortcut=r.key.startsWith('fork');
          else r.act=r.key;
        }
        if(r.key==='junction') r.source=y-1;
        if(r.act==='light') r.phase=1.7*i+index;
      }
      const y=banks[part.first+3],x=(i+index)%2?3:-3;
      items.push({kind:'fish',x,y});
      // No auto-jump across a locked passage. The classic power pool stays intact.
      if(i%2===1) items.push({kind:'power',id:[0,1,5,4][(i-1)/2],x:-x,y:banks[part.first+5]});
    });
    for(const r of rows.slice(sections.at(-1).end)) {
      r.section=sections.length-1;r.world=sections.at(-1).world;
    }
    return Object.assign(level,{adventure:index,sections,ending,limit:Infinity,fishTotal:sections.length});
  }
  // Time trials and collections have one catalogue: 0–39 short, 40–47 long.
  function challenge(mode,index) {
    const level=index<courses.length?campaign(index):adventure(index-courses.length);
    delete level.task;
    if(mode==='race') {
      level.items=level.items.filter(item=>item.kind==='fish');
      level.limit=Infinity;
    } else if(mode==='fish') {
      level.requireFish=true;level.fishTotal??=3;
    }
    return level;
  }
  const api = {worlds,types,courses,build,campaign,classic,procedural,random,powerNames,adventures,adventure,challenge};
  if (typeof module !== 'undefined') module.exports = api;
  else root.TedLevels = api;
})(globalThis);

