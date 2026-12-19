// Die Vorlagen sind normale Editorstriche. Sie kennen weder den Simulator noch die Kamera.
(() => {
  "use strict";
  const FR = globalThis.FR = globalThis.FR || {};
  const rad = Math.PI / 180;
  const demos = [], challenges = [];

  class Blatt {
    constructor(name, speed, dir = 1) {
      this.track = {name, start: {x: 0, y: -15, speed, dir}, lines: [], objects: []};
      this.group = 0;
      this.move(-65, 0);
    }

    move(x, y, angle = 0) {
      this.x = x;
      this.y = y;
      this.a = angle * rad;
      return this;
    }

    stroke(points, type = "blue") {
      const group = ++this.group;
      for (let i = 2; i < points.length; i += 2) {
        this.track.lines.push({x1: points[i-2], y1: points[i-1], x2: points[i], y2: points[i+1], type, group});
      }
      return this;
    }

    run(length, type) {
      const x = this.x + length * Math.cos(this.a), y = this.y + length * Math.sin(this.a);
      this.stroke([this.x, this.y, x, y], type);
      this.x = x;
      this.y = y;
      return this;
    }

    // Tangentenstetige Kreisbögen. Auch bei grossem Radius bleiben die Sehnen kurz.
    arc(radius, degrees, type) {
      const sign = Math.sign(degrees), delta = degrees * rad;
      const n = Math.ceil(Math.abs(delta) * Math.max(14, radius / 17));
      const points = [this.x, this.y];
      const cx = this.x - sign * radius * Math.sin(this.a);
      const cy = this.y + sign * radius * Math.cos(this.a);
      for (let i = 1; i <= n; i++) {
        const angle = this.a + delta * i/n;
        this.x = cx + sign * radius * Math.sin(angle);
        this.y = cy - sign * radius * Math.cos(angle);
        points.push(this.x, this.y);
      }
      this.stroke(points, type);
      this.a += delta;
      return this;
    }

    item(type, x = this.x, y = this.y - 24) {
      this.track.objects.push({x, y, type});
      return this;
    }

    sketch(x, y, scale, ...lines) {
      for (const line of lines)
        this.stroke(line.map((v, i) => (i % 2 ? y : x) + v * scale), "green");
      return this;
    }

    end(distance = 200) {
      this.run(distance).item("flag", this.x, this.y - 25).run(120);
      return this;
    }

    // Der Eingang hat eine echte Lücke für die senkrechte Ausfahrt.
    // Verfehlt der Karton die gegenüberliegende Kante, fällt er vor dem Looping.
    loop(r, drop = 80) {
      this.move(this.x + 100, this.y + 9).run(r - 58).arc(r, -270);
      this.run(r + drop).arc(r, -90);
      return this;
    }

    demo() {
      this.track.demo = demos.length + 1;
      demos.push(this.track);
    }

    puzzle(task, budget) {
      this.track.task = task;
      this.track.challenge = challenges.length + 1;
      if (budget) this.track.budget = budget;
      challenges.push(this.track);
    }
  }

  // Kleine Bleistiftzeichnungen aus einzeln löschbaren grünen Linien.
  const fish = (b, x, y, s = 1) => b.sketch(x, y, s,
    [-25,0,-15,-8,-4,-11,8,-10,18,-6,26,0,19,6,7,10,-6,10,-16,7,-25,0,-37,10,-35,-10,-25,0],
    [12,-8,9,-3,9,3,12,8], [17,-2,18,-1], [-8,-11,-12,-18,0,-14,4,-11],
    [27,-9,29,-11,31,-9,29,-7,27,-9], [34,-16,37,-19,40,-16,37,-13,34,-16]);
  const cat = (b, x, y, s = 1) => b.sketch(x, y, s,
    [-24,0,-30,-8,-29,-24,-33,-43,-16,-34,-7,-36,7,-36,16,-34,31,-44,29,-25,31,-12,26,-3,22,0],
    [-19,-23,-10,-21], [10,-21,19,-24], [-3,-17,0,-15,3,-17], [-7,-12,0,-15,7,-12],
    [-17,-14,-38,-16], [-17,-11,-36,-8], [17,-15,37,-18], [17,-11,38,-9],
    [-18,0,-18,-4,-14,-7,-9,-6,-7,-3,-7,0], [8,0,8,-4,11,-7,16,-6,18,-3,18,0]);
  const plane = (b, x, y, s = 1) => b.sketch(x, y, s,
    [-27,-8,35,-18,-2,13,-6,6,-14,15,-15,0,-27,-8], [-14,15,-10,2,35,-18,-15,0],
    [-10,2,-6,6], [-31,9,-44,13], [-53,14,-66,15], [-76,14,-87,12]);
  const cloud = (b, x, y, s = 1) => b.sketch(x, y, s,
    [-44,0,-51,-3,-54,-9,-52,-15,-45,-19,-36,-18,-33,-26,-25,-30,-19,-29,-12,-26,
      -7,-38,0,-43,9,-45,19,-43,26,-37,30,-29,30,-21,38,-25,46,-23,52,-17,53,-11,
      60,-8,62,-3,58,0,29,1,9,0,-26,1,-44,0], [-8,8,27,8], [36,8,44,8]);
  const tape = (b, x, y, s = 1) => b.sketch(x, y, s,
    [-46,0,-48,-42,-64,-56,-18,-56,-7,-44,9,-44,19,-56,63,-56,48,-43,45,0,-46,0],
    [-48,-42,48,-43], [-9,-43,-8,-21,0,-25,8,-21,9,-42], [32,-7,32,-21,28,-16,32,-21,36,-16],
    [21,-7,21,-21,17,-16,21,-21,25,-16], [-38,-30,-29,-31,-23,-26,-23,-16,-36,-15,-38,-30]);
  const sofa = (b, x, y, s = 1) => b.sketch(x, y, s,
    [-150,0,-155,-45,-160,-72,-156,-82,-147,-85,-131,-85,-122,-79,-118,-67,-114,-34,
      -107,-45,-103,-47,-13,-47,-3,-44,0,-36,6,-46,14,-47,102,-47,111,-43,115,-35,118,-70,
      125,-82,137,-85,150,-84,158,-75,153,-41,149,0,-150,0],
    [-125,-81,-123,-112,-117,-118,-107,-120,106,-120,118,-117,123,-108,125,-82],
    [-114,-34,-113,-23,112,-23,115,-35], [0,-36,0,-23], [-137,0,-136,12,-126,12,-122,0],
    [120,0,124,12,135,12,136,0], [-73,-86,-68,-81], [-68,-86,-73,-81],
    [64,-85,69,-80], [64,-80,69,-85], [1,-117,0,-52]);

  function balcony(b, x, y, w) {
    b.stroke([x,y+7,x+w,y+7,x+w+4,y+17,x-3,y+17,x,y+7], "green");
    for (let i = 14; i < w; i += 44) b.stroke([x+i,y+18,x+i-2,y+85], "green");
    b.stroke([x+7,y+86,x+w-6,y+86], "green");
  }


  // STRECKEN
  // Jede Lieferung hat etwas Auslauf hinter dem Ziel, auch bei hohem Tempo.
  {
    const b = new Blatt("Die erste Lieferung", 107);
    b.run(125).arc(345,38).run(250).arc(440,-38).run(170,"red").arc(580,-11);
    b.move(1310,320,13).arc(540,-13).end().run(250);
    tape(b, 146, 124, .76);
    plane(b, 554, 77, 1.2);
    b.item("can", 1195, 267);
    fish(b, 1160, 386, 1.2);
    cat(b, 1739, b.y);
    b.demo();
  }
  {
    const b = new Blatt("Der grosse Sofasprung", 198);
    b.run(490,"red").arc(660,-19).move(1120,85,14).arc(700,-14).end(320).run(240);
    sofa(b, 877, 221, 1.36);
    cloud(b, 1080, -210);
    b.item("can", 874, -102).item("food", 1440, 81);
    b.demo();
  }
  {
    const b = new Blatt("Acht Dosen später", 272);
    b.run(140).arc(390,24).run(92).arc(280,-46).run(85,"red").arc(740,38)
      .arc(320,-28).run(110).arc(820,36).arc(340,-24).end().run(110);
    for (const [x,y] of [[142,-25],[421,70],[720,-19],[938,-42],[1120,-5],[1420,-42],[1725,-21],[2018,48]])
      b.item("can", x, y);
    fish(b, 374, -87, 1.2);
    tape(b, 933, 110);
    fish(b, 1537, 112);
    cat(b, 2322, b.y);
    b.demo();
  }
  {
    const b = new Blatt("Karottenpanik", 259);
    b.run(286).item("spring", 245, 7);
    for (let i = 0; i < 6; i++) b.item("carrot", 319 + i*41, -14 - 9*Math.sin(i));
    b.move(532,16).run(360,"red").arc(570,-13).move(1344,116).end(320).run(200);
    b.item("can", 398,-190).item("carrot", 1297, 56);
    cat(b, 1204, 107, 1.3);
    b.demo();
  }
  {
    const b = new Blatt("Doppelter Looping", 289);
    b.run(1050,"red").loop(200).run(245,"red").loop(235).end().run(385);
    plane(b, 730, -156, 1.45);
    fish(b, 1227, -181, 1.8);
    fish(b, 1708, 62, 1.8);
    b.item("can", 1227, -371).item("can", 1708, -151);
    b.demo();
  }
  {
    const b = new Blatt("Der IKEA-Karton", 275, -1);
    b.move(-430,-111,55).arc(260,-55).run(337).move(210,125).run(240,"red")
      .move(622,250).run(285).move(1075,365).end().run(135);
    // Regalbretter, Inbusschlüssel und ein Restteil.
    for (const [x,y,w] of [[-205,0,322],[210,125,240],[622,250,285],[1075,365,332]]) {
      b.sketch(x,y,1,[0,7,w,7,w,18,0,18,0,7], [22,19,22,48,52,19], [w-23,19,w-23,47,w-56,19]);
    }
    b.sketch(68, 212, 1, [-68,-39,-59,-39,-59,0,39,0,39,10,-68,10,-68,-39],
      [70,-17,83,-29,98,-25,102,-10,92,1,75,-2,70,-17], [80,-13,83,-20,91,-18,92,-10,85,-8,80,-13]);
    tape(b, 631, 31, 1.4);
    tape(b, 1135, 143, .9);
    b.item("can",-350,-75).item("can",340,103).item("food",838,225);
    b.demo();
  }
  {
    const b = new Blatt("Balkon-Express", 162);
    b.run(305,"red").move(390,90).run(185).move(730,195).run(286).item("spring",1003,202)
      .move(1370,74).run(295).move(1830,180).end(230).run(200);
    balcony(b, -55, 0, 295);
    balcony(b, 390, 90, 185);
    balcony(b, 730, 195, 286);
    balcony(b, 1370, 74, 295);
    balcony(b, 1830, 180, 524);
    cat(b, 2264, 180, 1.3);
    cloud(b, 687, -65);
    cloud(b, 1092, -49, .7);
    b.item("can",380,-6).item("can",725,88).item("can",1350,3).item("food",1823,83);
    b.demo();
  }
  {
    const b = new Blatt("Nassfutter-Weltrekord", 218);
    b.run(1490,"red").loop(275,36).run(460,"red").arc(1100,-15)
      .move(4000,490,13).arc(1180,-13).end(500).run(530);
    plane(b, 506,-126,1.75);
    cat(b, 1740,-171,2.6);
    cloud(b, 2700, 87, 1.9);
    cloud(b, 3556, 104, 1.3);
    for (const [x,y] of [[2690,253],[3020,211],[3360,204],[3680,239],[4000,324]])
      b.item("can", x, y);
    // Messlatte unter dem Weitsprung
    b.stroke([2510,546,3940,546], "green");
    for (let i = 0; i <= 22; i++) b.stroke([2510+i*65,546,2510+i*65, i%5 ? 529 : 507], "green");
    fish(b, 3204,463,2.2);
    b.demo();
  }


  // RÄTSEL
  // Die Vorlagen enthalten ausschliesslich feste Elemente, keine versteckten Lösungsstriche.
  {
    const b = new Blatt("Das Frühstück", 114);
    b.run(175).move(390,85).end(170).item("food", 467, 68);
    fish(b, 509,-38,.83);
    b.puzzle("Verbinde die Enden. Hol den Futterbeutel vor der Fahne.");
  }
  {
    const b = new Blatt("Das oberste Regal", 130);
    b.run(178).move(465,-112).end(220).run(115);
    balcony(b, 465,-112,425);
    b.puzzle("Beschleunige mit Rot bis zur Fahne oben im Regal.");
  }
  {
    const b = new Blatt("Retourenpost", 173, -1);
    b.move(-135,0).run(200).move(-650,96).run(244).item("flag", -556, 71);
    tape(b,-520,190,.85);
    b.puzzle("Ted fährt nach links. Zeichne den Boden von links nach rechts.");
  }
  {
    const b = new Blatt("Zwei Brücken", 142);
    b.run(175).move(195,22).run(180).move(465,44).end(130);
    balcony(b, 197,22,173);
    b.puzzle("Höchstens 190 px Fahrbahn. Fliege nie länger als 0,2 s.", 190);
  }
  {
    const b = new Blatt("Die Dreierpackung", 147);
    b.run(150).move(750,117).end(165);
    b.item("can",220,39).item("can",415,131).item("can",648,110);
    fish(b, 413,16);
    b.puzzle("Sammle alle drei Dosen und erreiche die Fahne.");
  }
  {
    const b = new Blatt("Gemüseverbot", 156);
    b.run(183).move(599,0).end(220);
    for (const x of [318,355,392]) b.item("carrot",x,-17);
    cat(b,904,0);
    b.puzzle("Erreiche das Ziel, ohne eine Karotte zu berühren.");
  }
  {
    const b = new Blatt("Sofapilot", 185);
    b.run(205).move(690,158).end(262).run(165);
    sofa(b,539,205,.95);
    b.puzzle("Fliege mindestens 0,65 s am Stück. Lande vor der Fahne.");
  }
  {
    const b = new Blatt("Katzenlift", 218);
    b.run(192).move(266,0).run(36).item("spring",326,7).move(468,-123).end(204);
    balcony(b,468,-123,310);
    b.puzzle("Nutze die Sprungfeder und lande auf dem oberen Balkon.");
  }
  {
    const b = new Blatt("Ruhe im Haus", 390);
    b.run(205).move(596,-87).end(165);
    cat(b,844,-87,1.12);
    b.puzzle("Passiere die Fahne auf der Bahn mit höchstens 180 px/s.");
  }
  {
    const b = new Blatt("Die Katzenklappe", 126);
    b.run(165).move(715,70).end(175).item("can",436,157);
    b.stroke([567,83,302,83]);
    b.sketch(302,83,1,[0,-6,0,-81,265,-81,265,-6],[18,-60,63,-60],[206,-60,250,-60]);
    b.puzzle("Tauche unter der Decke durch und hol die Dose im Tunnel.");
  }
  {
    const b = new Blatt("Der letzte Bleistift", 285);
    b.run(235).move(706,365).end(190).run(125).item("can",382,117);
    plane(b,589,146);
    b.puzzle("Hol die Dose und fliege mit höchstens 285 px Fahrbahn ins Ziel.", 285);
  }
  {
    const b = new Blatt("Rollkommando", 284);
    b.run(185).move(975,0).run(90,"red").loop(205).end(170).run(320);
    fish(b,1312,-180,1.25);
    b.puzzle("Baue den Anlauf für einen ganzen Looping bis zur Fahne.");
  }
  {
    const b = new Blatt("Kissenpost", 305);
    b.run(175).item("pillow",442,307).item("pillow",490,307).item("pillow",538,307).item("flag",490,275);
    cloud(b,277,135,.8);
    sofa(b,490,388,.60);
    b.puzzle("Lande auf den Sofakissen bei der Fahne.");
  }
  {
    const b = new Blatt("Express um fünf", 179);
    b.run(185).move(485,90).run(180).move(990,33).end(212).run(240);
    b.item("can",545,64).item("can",1017,7);
    b.item("carrot",572,-12);
    plane(b,868,-131,1.2);
    b.puzzle("Hol beide Dosen in 2,8 s bis zur Fahne. Meide die Karotte.");
  }
  {
    const b = new Blatt("Die Meisterprüfung", 296);
    b.run(265).move(972,0).run(130,"red").loop(212,68).run(178);
    const {x,y} = b;
    b.item("can",x+448,y-30).move(x+765,y+134).end(320).run(350);
    sofa(b, x+472,y+258,1.13);
    b.puzzle("Schaffe den Looping, fliege 0,65 s und hol die Dose.");
  }


  // Die Zusatzwertung darf weder die Fahne sperren noch Vorlagen verändern.
  // Die Feder ist ein zuschaltbares, festes Objekt. Alte Blätter bleiben exakt gleich.
  const masteries = {
    8: {task:"Lande nach dem Federsprung im goldenen Feld.", x:500, y:-123, radius:14},
    11: {task:"Lande im Goldfeld. Zieltempo bis 475 px/s.", x:790, y:365, radius:25, limit:475},
    12: {task:"Oben im Looping 390–480 px/s. Ziel bis 900 px/s.", low:390, high:480, limit:900},
    13: {task:"Springe mit der Feder auf die Kissenmitte.", x:490, y:300, radius:23}
  };
  function withSpring(track,enabled) {
    if(track.challenge!==13)return track;
    const objects=structuredClone(challenges[12].objects);
    if(enabled)objects.push({type:"spring",x:237,y:-21});
    return {...track,objects};
  }
  const speed=s=>Math.hypot(s.box.vx,s.box.vy);
  const onPillow=s=>s.supports.some(h=>h.type==="pillow");
  function measure(track,s) {
    const n=track.challenge, b=s.box;
    // Auch eine erste Landung auf einer selbst gezeichneten Linie zählt als Versuch.
    if(n===8 && s.landed && s.springTick && s.springTick<s.tick && s.touchdown==null){
      s.touchdown=b.x;
      s.landingDir=Math.sign(b.vx)||s.dir;
      s.onBalcony=Math.cos(b.a)>.9 && s.supports.some(h=>{
        const line=challenges[n-1].lines[h.index];
        return line?.y1===masteries[n].y && line.y2===line.y1;
      });
    }
    if(n===11 && s.landed && b.y>=335 && b.y<=354)s.touchdown=b.x;
    if(n===12 && b.y<-350 && Math.cos(b.a)<-.995 && b.x>=1250 && b.x<=1370){
      // Die Messung folgt dem höchsten Punkt, unabhängig von der Bildrate.
      if(!s.apex || b.y<s.apex.y)s.apex={y:b.y,speed:speed(s)};
    }
    if(n===13 && s.landed && onPillow(s)){
      s.touchdown=b.x;
      const middle=s.supports.some(h=>h.type==="pillow" && track.objects[h.object].x===masteries[n].x);
      s.middleLanding=middle ? s.tick : 0;
    }
  }
  function masteryResult(track,s) {
    const n=track.challenge,m=masteries[n],v=speed(s);
    const target="Ziel "+Math.ceil(v)+"/"+m.limit+" px/s";
    if(n===12){
      const top=s.apex?.speed;
      const detail=top==null?"Scheitel verfehlt":"Scheitel "+Math.round(top)+" px/s";
      return {earned:top>=m.low && top<=m.high && v<=m.limit,detail:detail+" · "+target};
    }
    const offset=Math.abs(s.touchdown-m.x);
    const distance=n===8 ? Math.round(offset) : Math.ceil(offset);
    const landing=Number.isFinite(offset)?distance+" px von der Mitte":"Landung verfehlt";
    if(n===8){
      if(!s.onBalcony)return {earned:false,detail:"Lande zuerst aufrecht auf dem Balkon."};
      if(offset<=m.radius)return {earned:true,detail:landing};
      const beyond=(s.touchdown-m.x)*s.landingDir>0;
      return {earned:false,detail:Math.max(1,Math.floor(offset-m.radius))+" px zu "+(beyond?"weit":"kurz")};
    }
    if(n===11)return {earned:offset<=m.radius && v<=m.limit,detail:landing+" · "+target};
    const afterJump=!!s.springTick && s.middleLanding>s.springTick;
    return {earned:afterJump && offset<=m.radius,
      detail:s.springTick && !afterJump ? "Mittleres Kissen verfehlt" :
        (s.springTick?"Federsprung":"Ohne Federsprung")+" · "+landing};
  }

  // Alle während der Fahrt aufgebauten Bedingungen reisen mit dem Physik-Snapshot.
  // Der Stiftvorrat zählt nur eigene tragende Striche, auch bei einem JSON-Import.
  function missing(track, s) {
    if (s.delivered) return "";
    if (s.detached) return "Ted muss im Karton ankommen.";
    const n = track.challenge, base = challenges[n-1];
    if (!base) return "";
    const length = FR.cost(track);
    if (!length) return "Zeichne zuerst ein Stück Fahrbahn.";
    if (base.budget && length > base.budget + 1e-6) return "Der Bleistift reicht nicht für so viel Fahrbahn.";
    if ((n === 6 || n === 14) && s.carrots.length) return "Ted hat eine Karotte erwischt.";
    if (n === 4 && s.airtime > .2 + 1e-9) return "Ted war zu lange in der Luft.";
    if (n === 14 && s.tick > 336) return "Die 2,8 Sekunden sind vorbei.";
    if ((n === 12 || n === 15) && !s.turns) return "Der Looping ist noch nicht komplett.";
    if (n === 2 && !s.usedBoost) return "Ted braucht Schub von einer roten Linie.";
    if (n === 8 && !s.usedSpring) return "Die Feder hat Ted verpasst.";
    if (n === 13 && !onPillow(s)) return "Lande auf dem Kissen direkt bei der Fahne.";
    if (n === 9 && Math.hypot(s.box.vx,s.box.vy) > 180) return "Ted ist noch zu schnell.";
    if ((n === 7 || n === 15) && s.airtime + 1e-9 < .65) return "Die Flugzeit ist zu kurz.";
    if ([7,8,9,13].includes(n) && !s.grounded) return "Ted braucht Bodenkontakt am Ziel.";
    const left = base.objects.filter((o,i) =>
      (o.type === "can" || o.type === "food") && !s.collected.includes(i)).length;
    if (left && n === 1) return "Der Futterbeutel fehlt.";
    if (left) return left === 1 ? "Eine Dose fehlt." : `Noch ${left} Dosen fehlen.`;
    return "";
  }

  function judge(track, s) {
    if (s.delivered) return true;
    if (s.detached) return false;
    if (masteries[track.challenge]) measure(track,s);
    if (s.boosted) s.usedBoost = true;
    if (s.springTick === s.tick) s.usedSpring = true;
    if (track.challenge && s.flags.length) s.atFlag ??= s.tick;
    // Eine früher berührte Fahne darf keine nachträglich geholte Dose quittieren.
    for (const index of s.flags) {
      const flag = track.objects[index];
      if (Math.min(Math.hypot(flag.x-s.box.x,flag.y-s.box.y),
        Math.hypot(flag.x-s.cat.x,flag.y-s.cat.y)) <= 44 && !missing(track,s)) {
        if(masteries[track.challenge])s.mastery=masteryResult(track,s);
        s.delivered = true;
        return true;
      }
    }
    return false;
  }

  Object.assign(FR, {demos, challenges, judge, missing, masteries, withSpring});
})();
