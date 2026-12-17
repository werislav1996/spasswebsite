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
  const symbols = { '1':'aBoat','2':'box','3':'dock','4':'dive','5':'pallet' };
  // Die drei Zahlen setzen die Fischlis auf die Rastplätze, danach folgt das Ziel.
  // . Insel, # Eis, < > Rollband, 1–5 Sonderplattformen, ! Richtungswechsel der nächsten Ziffer.
  const courses = [
    ['Gartentürli',      'f.C.l.c',           [-1, 1, 2], 1],
    ['Zone dreissig',    'cF.g.Lf.u',         [ 2,-1, 1],-1],
    ['Der gelbe Riese',  'b.cF.1L.g',         [-2,-3, 1], 2],
    ['Ente gut',         'fC.d.bl.Uc',        [ 1, 3,-2],-2],
    ['Mittag bei Lara',  'cU.gl.Fb.lC',       [-2, 1,-3], 0],
    ['Bellevue',         'eR.bc.Mf.v',        [-1, 2,-2], 2],
    ['Am Limmatquai',    'rB.1L.eC.s',        [ 3,-1,-2],-1],
    ['Umleitung',        'mv.Bt.rE.pC',       [ 1,-3, 2], 3],
    ['Langstrasse',      'uS.q.fR.cH',        [-2, 1, 3],-2],
    ['Letztes Tram',     'BrM.ec.Rv.sP',      [-3, 2,-1], 1],
    ['Milchsträssli',    'wA.l.fW.a',         [ 2,-1, 3],-3],
    ['Heu am Stecken',   'aF.!2l.wA.v',       [-1, 3,-2], 1],
    ['Kuhverkehr',       'aW.Bf.3!2.wU',      [-2, 2, 1], 2],
    ['Am Mühlbach',      'wL.1a.gW.!4l',      [ 1,-3,-1],-2],
    ['Alpabzug',         'WaF.2L.aWl.uC',     [ 3, 1,-2],-1],
    ['Aareschlaufe',     'lI.3!1.2L.i',       [ 1,-2, 3],-2],
    ['Unter Wasser',     'L4.!1i.4!3.d',      [-2, 1,-3], 0],
    ['Schöllenenschlucht','!2lI.1!4.3L.2i',   [-3, 3,-1], 2],
    ['Wildwasser',       'I4.2!3L.!1i.4L',    [ 3,-2, 1],-3],
    ['Rheinfall',        '4!1L.I2.!43i.L!4',  [-2, 2,-3], 1],
    ['Gleis drei',       'jE.r>J.z.e',        [ 1, 3,-2], 2],
    ['Rollkoffer',       'ej<Z.Jr.e>j.R',     [-1, 2,-3],-2],
    ['Schnellzug',       'rJ.eZ.j<E.zR',      [ 3,-3, 1],-1],
    ['Perronwechsel',    'z>J.eR.Zj.r<E',     [-2,-1, 3], 2],
    ['Letzter Anschluss','jZr.J>e.zR.Ze',     [ 2,-3, 1],-2],
    ['Einfahrt A1',      'cT.mV.bS.p',        [ 1,-2, 3], 1],
    ['Raststätte',       'vU.sP.gB.tMc',      [-3,-1, 2],-1],
    ['Überholspur',      'sMt.Vh.bC.pS',      [ 2,-2, 1], 3],
    ['Pannenstreifen',   'gV.TmP.sU.vH',      [-1, 3,-3], 0],
    ['Gubrist',          'tMs.Bv.hPc.Sm',     [-2, 2,-1],-3],
    ['Erster Schnee',    'nC.#f.Ln.b',        [-2, 1, 3], 2],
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
      const row = {key, dir, y, safe:key === '.', ice:key === '#', belt:'<>'.includes(key)};
      rows.push(row);
      if (row.safe && y && stop < 3) {
        items.push({ y, x:fish[stop], kind:'fish' });
        if (stop === 0 || stop === 2) items.push({y, x:-Math.sign(fish[stop])*(stop ? 2 : 1), kind:'power', id:(seed + stop*2)%6});
        stop++;
      }
      if (!types[key]) continue;
      const [label,len,pace,gap,color,hz,act] = types[key];
      const platform = ['float','dive','pallet'].includes(act);
      const speed = pace * (.79 + .44*difficulty) * (.94 + rng()*.12);
      const pitch = len + gap * (platform ? .9 + .14*difficulty : 1.2 - .19*difficulty);
      Object.assign(row, {label,len,color,hz,act,platform,water:platform && key!=='pallet',
        speed,pitch,offset:rng()*pitch, phase:rng()*6, freq:1 + (key.charCodeAt(0)%9)*.14});
    }
    return {name,seed,world,rows,items,goal,end:rows.length-1,limit:Math.round(43+rows.length*1.2-difficulty*15)};
  }
  function campaign(i) {
    return build(...courses[i], Math.floor(i/5), i/39, 4110+i*137);
  }
  function classic(round) {
    const level = build('Neun Leben', 'cF.bUm.s.Tl.1L', [-2,1,3],0,round%8,Math.min(1.55,round*.16),224+round);
    level.goals = [-3,0,3];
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
  const api = {worlds,types,courses,build,campaign,classic,procedural,random,powerNames};
  if (typeof module !== 'undefined') module.exports = api;
  else root.TedLevels = api;
})(globalThis);

