/* Sechs Einsatzakten. Feste Seeds, Besetzungen, Routen und Sonderregeln. */
(function(root){
  'use strict';
  const chapters=['Der erste Futterkrieg','Die Besetzung des Wohnzimmers','Schlacht um die Burgerküche','Die Rebellion der Staubsauger','Krieg in der Chefetage','Die letzte Dose'];
  const missions=[];
  function mission(title,theme,seed,goal,brief,extra={}){
    const id=missions.length+1,chapter=Math.floor((id-1)/5);
    missions.push({id,title,theme,seed,goal,brief,chapter,chapterTitle:chapters[chapter],
      hero:'ted',foes:1,hp:65+chapter*9,limit:300,turn:30,...extra});
  }
  mission('Frühschicht','alps',109,'fight','Lara funkt vom Gipfel. «Ted, halte die Leertaste und lass beim goldenen Bogen los. Martin hat den Dosenöffner!»',{hp:40});
  mission('Die verlorene Lasche','lake',283,'collect','Ted hat die Lasche am See vergessen. Hol sie zu Fuss oder mit dem Jetpack.',{x:740,limit:75});
  mission('Leergut','factory',385,'precision','Diana zählt jedes Loch. Triff beide roten Zielscheiben mit direkten Schüssen.',{targets:[520,830],guns:['pistol','bazooka','jetpack'],limit:90});
  mission('Nur Handgepäck','airport',440,'limited','Martin hat die Ausrüstung eingecheckt. Lara, übrig sind nur Granaten und ein Seil.',{hero:'lara',guns:['grenade','rope'],hp:55});
  mission('Pfoten weg','pirate',514,'fight','«Zwei gegen zwei», ruft Martin. Ted hört nur «zwei Portionen». Verteidigt das Schiff!',{foes:2,pair:true});
  mission('Unter dem Kissen','lounge',633,'rescue','Lara steckt zwischen den Polstern. Lauf zu ihr und bleib auf trockenem Boden.',{x:1080,limit:90});
  mission('Ohne Krallen','tree',710,'rope','Lara zeigt den Trick. Ziele schräg nach oben auf den Balken. Durchquere beide Ringe am Seil.',{course:[370,590],limit:95});
  mission('Der Schleudergang','washer',811,'escape','Der Abfluss ist zu. Steig zur gelben Fahne, bevor das Bad vollläuft!',{x:1180,hero:'lara',rise:4,limit:80});
  mission('Sofawache','lounge',989,'defend','Ted schläft. Lara, bleib am Ende jedes eigenen Zugs bei der Decke und halte zwei Angriffe aus.',{hero:'lara',rounds:2,hp:135});
  mission('Die Fernbedienung','lounge',1071,'outnumbered','Diana und Martin wollen den Film aussuchen. General Ted übernimmt allein das Sofakommando.',{hero:'general',foes:2,hp:58});
  mission('Die erste Bestellung','kitchen',1110,'collect','Martin braucht die letzte Gurke. Hol sie vom anderen Ende der Anrichte.',{hero:'martin',x:1310,limit:64});
  mission('Drei auf einen Streich','kitchen',1230,'precision','Martin hat drei Teller hingestellt. Diana, triff jede Scheibe einmal. Streifschäden zählen nicht.',{hero:'diana',targets:[455,755,1080],limit:78});
  mission('Zartbitter','chocolate',1341,'limited','«Ohne Krümel, bitte!» Lara räumt mit Präzisionswaffen auf. Nutze den Bohrer für freie Sicht.',{hero:'cyber',guns:['laser','pistol','drill','bridge','jetpack'],hp:85});
  mission('Der Schichtleiter','factory',1401,'rescue','Martin, befreie General Ted vom Fliessband. Die Kühlflüssigkeit steigt.',{hero:'martin',ally:'general',x:1290,rise:2.6,limit:80});
  mission('Doppelter Käse','kitchen',1509,'fight','Lara deckt den Grill, Ted die Flanke. Räumt Martins Küchenteam vom Brett.',{pair:true,foes:2,hp:115});
  mission('Saugbert erwacht','office',1690,'fight','Die Putzkolonne hat den Roboter gehackt. Teste deinen eigenen Saugroboter gegen ihren Fahrer.',{hero:'martin',robot:true});
  mission('Kabelsalat','site',1720,'rope','General Ted, zieh dich am Kranseil hoch. Passiere die drei Ringe der Reihe nach.',{hero:'general',course:[350,565,795],limit:85});
  mission('Das nasse Ende','lake',1802,'escape','Die Roboter öffnen das Wehr. Diana, erreich den Bootssteg im Osten!',{hero:'diana',rise:5,x:1370,limit:69});
  mission('Ladestation','space',1995,'defend','Cyber-Lara hält die Steckdose. Bleib zum Zugende in der gelben Zone und überstehe drei Gegenangriffe.',{hero:'cyber',rounds:3,robot:true,hp:160});
  mission('Staubaufstand','factory',2003,'outnumbered','Eine ganze Putzkolonne gegen einen Kater. Der General empfiehlt Deckung und Fassketten.',{hero:'general',foes:3,hp:51,robot:true});
  mission('Aktenzeichen MIAU','office',2151,'collect','Diana braucht das geheime Protokoll. Zieh dich an den Deckenbalken hoch. Löse das Seil und hake gleich wieder ein.',{hero:'commander',x:1130,guns:['rope','bridge','torch','drill','chute'],limit:105});
  mission('Dienstweg','airport',2261,'reach','Lara, auf zum Gate! Erst zum linken Ende des ersten Deckenkrans, dann am Seil zum nächsten Träger schwingen.',{hero:'lara',x:1400,guns:['rope','bridge','chute','torch'],limit:100});
  mission('Probezeit','site',2354,'precision','Martin, die Bauleitung verlangt vier saubere Treffer. Das Zeitfenster ist knapp.',{hero:'martin',targets:[425,680,950,1240],limit:66});
  mission('Überstunden','office',2412,'limited','Diana hat den Lift abgeschaltet. Nur die Pistole bleibt unbegrenzt. Teile die übrige Munition ein.',{hero:'commander',guns:['pistol','smg','afterwork','teleport','wall'],foes:2,hp:63});
  mission('Verwaltungsrat','temple',2528,'outnumbered','King Ted und Lara gegen drei Vorstände. Verhindert die Kürzung der Futterration!',{hero:'king',foes:3,pair:true,hp:88});
  mission('Neun Leben später','grave',2699,'rescue','Lara, hol Ted aus der Gruft. Das Wasser spült bereits über die ersten Steine.',{hero:'lara',ally:'ted',rise:3.8,x:1380,limit:72});
  mission('Die obere Kammer','temple',2713,'rope','Lara liest die Inschrift. «Vier goldene Ringe, kein freier Flug.» Das letzte Seil gehört dir.',{hero:'lara',course:[355,565,805,1050],limit:90});
  mission('Schnee von morgen','alps',2848,'escape','Der See verschluckt das Tal. General Ted, sichere die höchste Fahne!',{hero:'general',rise:6.2,x:1430,limit:62});
  mission('Der letzte Karton','space',2931,'defend','Bleib bei jedem Zugende im Karton. Vier Angriffe oder die Kapitulation der Gegenseite.',{rounds:4,foes:2,hp:106,hero:'king',playerHp:200});
  mission('Deckel drauf','pirate',3017,'outnumbered','Das letzte Schiff, die letzte Dose. Ted und Lara gegen vier hungrige Rivalen. Holt das Futter nach Hause!',{foes:4,pair:true,hp:88,playerHp:165,rise:.52});
  // Alte Einsatzkarten und Lösungswege behalten ihre ursprüngliche Maske.
  const original=missions.slice();
  missions[16]={...original[16],edition:2,course:[400,800,1200],anchors:[320,270,335],rings:[555,456,540],
    brief:'General Ted, die drei Schächte sind offen. Hänge dich unter jeden Kran, senke dich zum Ring und zieh dich vor dem Wechsel hoch.'};
  missions[26]={...original[26],edition:2,course:[230,600,1000,1380],anchors:[291,335,246,304],rings:[478,520,420,485],
    brief:'Lara, die Kammer ist geflutet. Schwinge über die vier Wasserläufe. Nur am Seil zählen die Ringe. Wechsle den Anker noch in der Luft!'};
  const lookup=(id,edition=2)=>(edition===1?original:missions).find(m=>m.id===id);
  const solo=m=>['reach','escape','collect','rescue','rope','precision'].includes(m?.goal);
  const labels={fight:'Besiege das gegnerische Team',limited:'Siege mit begrenztem Gepäck',outnumbered:'Besiege die Übermacht',reach:'Erreiche die Fahne',escape:'Flieh zur Fahne',collect:'Sammle die goldene Dose ein',rescue:'Befreie deinen Verbündeten',rope:'Ringe am Seil passieren',precision:'Scheiben direkt treffen',defend:'Stellung halten'};
  function roster(m){
    const teams=WarWorld.teams().slice(0,2),member=role=>({role,name:WarWorld.cast[role]});
    teams[0].members=[member(m.hero)];if(m.pair)teams[0].members.push(member('lara'));
    teams[0].name='Einsatztrupp';
    const opponents=['martin','diana','general','commander','king'].filter(id=>id!==m.hero);
    teams[1].members=solo(m)?[]:opponents.slice(0,m.foes).map(member);
    if(m.robot)teams[1].name='Putzkolonne';
    return teams;
  }
  function setup(g,m){
    const t=g.terrain,route=m.course||m.targets;
    const state={progress:0,marks:[],held:false};
    if(m.edition===2&&m.course){
      // Die Schächte und Wasserläufe bleiben offen. Keine durchgehende Decke oder Ersatzboden.
      t._fillRect(44,0,1512,530,0);
      t.structures=[];t.outline=[];
      state.marks=m.course.map((x,i)=>{
        const y=m.anchors[i],w=m.id===17?188:148;
        t._fillRect(x-w/2,y-18,w,18,4);
        t._fillRect(x-14,y-44,28,26,3);
        t.structures.push({kind:'bridge',x:x-w/2,y:y-18,w,h:18});
        return {x,y:m.rings[i]};
      });
      t.version++;
    }else if(route){
      // Unobstructed lanes with real destructible ceilings. Each successive ring needs a new anchor or a swing.
      t._fillRect(110,120,1370,550,0);
      t._fillRect(110,620,1370,63,3);
      if(m.course){
        t._fillRect(135,302,1290,22,4);
        for(const x of route)t._fillRect(x-47,600,94,20,2);
        state.marks=route.map((x,i)=>({x,y:527-(i%2)*46}));
      }else state.marks=route.map((x,i)=>({x,y:488-i*56}));
      t.structures=[];t.outline=[];t.version++;
    }else if(m.x){
      const y=m.goal==='escape'?355:Math.min(590,t.surfaceAt(m.x));
      t._fillRect(m.x-65,0,130,y,0);t._fillRect(m.x-65,y,130,22,4);
      if(m.goal==='escape')for(let i=1;i<=4;i++)t._fillRect(m.x-65-i*145,y+i*64,133,14,4);
      if(m.id===21||m.id===22){
        // Begehbare Deckenkräne über den hohen Stufen des Dienstwegs.
        for(const x of (m.id===21?[460,780,1090]:[430,750,1080,1390]))t._fillRect(x-124,272,249,14,4);
      }
      state.marks=[{x:m.x,y:y-24}];t.version++;
    }
    if(m.goal==='defend'){
      t._fillRect(164,0,240,525,0);t._fillRect(164,525,240,60,3);t.version++;
      state.marks=[{x:282,y:501}];
    }
    return state;
  }
  function direct(g,x1,y1,x2,y2){
    if(g.mission?.goal!=='precision'||g.active.team!==0)return;
    const dx=x2-x1,dy=y2-y1;
    for(const mark of g.objective.marks){
      if(mark.done)continue;
      const u=Math.max(0,Math.min(1,((mark.x-x1)*dx+(mark.y-y1)*dy)/(dx*dx+dy*dy||1)));
      if(Math.hypot(mark.x-x1-u*dx,mark.y-y1-u*dy)>21)continue;
      mark.done=true;g.objective.progress++;g._emit('pickup',{kind:'target',x:mark.x,y:mark.y});break;
    }
  }
  function evaluate(g,endTurn=false){
    const m=g.mission,o=g.objective,u=g.units[0],mark=o.marks[o.progress];
    if(!g.units.some(v=>v.team===0&&v.alive))return 1;
    if(m.goal==='defend'){
      const at=o.marks[0],inside=Math.abs(u.x-at.x)<=112&&Math.abs(u.y-24-at.y)<78&&u.grounded;
      if(endTurn&&g.active.team===0){if(!inside)return 1;o.held=true;}
      if(endTurn&&g.active.team===1&&o.held){o.held=false;if(!inside)return 1;o.progress++;}
      if(o.progress>=m.rounds)return 0;
    }
    if(!solo(m))return g.units.some(v=>v.team===1&&v.alive)?null:0;
    if(mark&&m.goal!=='precision'){
      const near=Math.hypot(u.x-mark.x,u.y-24-mark.y)<(m.course?47:40);
      if(near&&(m.course?u.rope:u.grounded)){
        mark.done=true;o.progress++;g._emit('pickup',{kind:m.goal,x:mark.x,y:mark.y});
      }
    }
    return o.progress>=o.marks.length?0:null;
  }
  function description(m,n=0){
    const total=m.rounds||m.course?.length||m.targets?.length;
    return labels[m.goal]+(total?' · '+n+'/'+total:'');
  }
  // Kurze Ausschnitte der neuen Parcours. Nur die Markierungen dieses Versuchs ändern.
  function startDrill(g){
    const {mission:m,objective:o,terrain:t,active:u}=g;
    const crane=m.id===17,first=crane?0:o.marks.length-2,mark=o.marks[first];
    o.first=first;
    if(crane){
      o.marks.length=1;
      let x=mark.x;
      while(x<m.course[1]&&!t.solid(x,mark.y))x++;
      o.rim={x,y:t.surfaceAt(x,m.anchors[first]+1)};
    }else{
      o.progress=first;
      for(let i=0;i<first;i++)o.marks[i].done=true;
      o.nextBeam=t.structures[first+1];
    }
    u.x=mark.x;u.y=crane?m.anchors[first]+125:mark.y+106;u.grounded=false;
    g.setAim(90);
    if(!g.fire())throw new Error('Kein Halt am Start der Seilübung.');
    o.startRope=u.rope;
    // Der erste Schusswinkel nach dem Einholen zeigt an die linke Kante des nächsten Trägers.
    if(!crane)g.setAim(Math.atan2(m.anchors[first]+36-o.nextBeam.y-2,o.nextBeam.x-u.x)*180/Math.PI);
  }
  function drillGoal(g){
    const {objective:o,active:u}=g;
    if(g.drill===17)return o.progress?'↑ + → Über den rechten Rand':'↓ Zum Ring ablassen';
    if(o.nextRope)return '↑ + → Zu Ring 4 schwingen';
    if(!u.rope)return 'Jetzt wieder feuern!';
    if(o.progress===o.first)return '↑ Durch Ring 3 ziehen';
    return u.rope.length>37?'↑ Ganz nach oben ziehen':'Jetzt lösen und gleich wieder feuern';
  }
  function stepDrill(g){
    const {objective:o,active:u,terrain:t}=g;
    function finish(won,hint){o.hint=hint;g._finish(won?0:1,'drill');}
    if(g.drill===17){
      if(!o.progress){
        if(u.rope!==o.startRope)return finish(false,'Bleib bis zum Ring am Kranseil.');
        evaluate(g);
      }
      if(o.progress&&u.x-12>=o.rim.x&&u.y<=o.rim.y+.05)return finish(true,'So kommst du mit Schwung über den Schachtrand.');
      if(!u.rope&&u.y>o.rim.y)return finish(false,'Beim Loslassen noch zu tief.');
      if(u.grounded||!u.alive)return finish(false,'Zieh dich direkt nach dem Ring wieder hoch.');
      return;
    }
    if(!u.alive||u.grounded){
      if(o.nextRope)return finish(false,'Halte nach dem Einhaken gleich ↑ und →.');
      return finish(false,o.atTop?'Nach dem Lösen schneller wieder feuern.':'Zieh dich vor dem Wechsel ganz nach oben.');
    }
    if(u.rope===o.startRope){
      if(o.progress===o.first)evaluate(g);
      o.atTop=u.rope.length<=37;
      o.overWater=t.surfaceAt(u.x,u.y)>=g.waterY;
      return;
    }
    if(o.progress===o.first)return finish(false,'Zieh dich zuerst durch Ring 3.');
    if(!o.nextRope){
      if(!o.overWater)return finish(false,'Löse das Seil noch über dem Wasser.');
      if(!u.rope)return;
      const b=o.nextBeam,{cellX:x,cellY:y}=u.rope;
      if(t.surfaceAt(u.x,u.y)<g.waterY||x<b.x||x>=b.x+b.w||y<b.y||y>=b.y+b.h)
        return finish(false,'Hake dich über Wasser am rechten Träger ein.');
      o.nextRope=u.rope;
    }
    if(u.rope!==o.nextRope)return finish(false,'Bleib bis Ring 4 am zweiten Seil.');
    if(t.surfaceAt(u.x,u.y)>=g.waterY&&evaluate(g)===0)finish(true,'Der Hakenwechsel über dem Wasser hat geklappt.');
  }
  root.WarCampaign={chapters,missions,lookup,roster,setup,evaluate,direct,solo,description,startDrill,drillGoal,stepDrill};
})(globalThis);
