'use strict';
// Drei eigene Themen. Tonhöhen sind Halbtonabstände zum Grundton, die
// Indizes Achtel im zweitaktigen Motiv. Der Puls läuft durch den Phasenwechsel.
L4.score=function score(ctx,channel,voice){
  const sounds={};
  for(const [name,partials] of Object.entries({
    bow:[1,.43,.35,.19,.16,.08,.045,.036,.018],
    bell:[1,.07,.28,.03,.115,.032,.05,.015,.013],
    horn:[1,.75,.44,.2,.095,.035,.027,.01],
    bass:[1,.51,.19,.13,.056,.031]
  })){
    const sine=Float32Array.of(0,...partials);
    sounds[name]=ctx.createPeriodicWave(new Float32Array(sine.length),sine);
  }
  const themes=[
    // Ried. Die Rhythmik der Weichen setzt Akzente auf 3 + 3 + 2.
    {root:38,step:60/102/2,size:16,lead:'bow',bass:[0,-5,-2,-7],pulse:[0,3,6],
      line:{0:24,3:31,6:27,8:26,11:24,14:19},rest:{0:24,6:19,11:14}},
    // Klinik. Gegenläufige, kurze Halbtonpaare mit gläsernem Nachklang.
    {root:45,step:60/117/2,size:16,lead:'bell',bass:[0,1,-5,-7],pulse:[0,1,4,5],
      line:{0:19,1:20,5:15,8:13,9:12,13:19},rest:{0:19,1:20,8:12}},
    // Eichenalp. Zweistimmige Hornrufe im 6/8-Takt, Antwort eine Quinte tiefer.
    {root:40,step:60/84/2,size:12,lead:'horn',bass:[0,-7,-5,-10],pulse:[0,3,5],
      line:{0:31,3:24,5:26,6:19,9:15,11:19},rest:{0:31,3:24,9:19}}
  ];
  let next=-1,index=0,last=-1,boss=false,departing=false;
  return function conduct(s,now){
    const campaign=Math.min(2,Math.max(0,s.level>>2)),th=themes[campaign];
    // Im Abspann ruht die Simulation. Das Motiv löst sich auch dann auf,
    // wenn der letzte Spielstand noch einen Koloss oder einen Angriff zeigt.
    const leaving=s.rescue?.phase==='depart';
    const power=leaving?.17:Math.max(0,Math.min(1,s.intensity||0));
    const phase=leaving?4:({Erkundung:0,Spannungsaufbau:1,Angriff:2,Höhepunkt:3,Erholung:4})[s.phase]??0;
    const fight=phase===2||phase===3,urgent=phase===3,quiet=phase===0||phase===4;
    const hz=n=>440*Math.pow(2,(th.root+n-69)/12);
    // Nach einem ausgelassenen Bild keine verpassten Töne nachspielen.
    if(last!==campaign||next<0||now-next>th.step||leaving!==departing){
      const t=leaving?s.time-s.rescue.phaseAt:s.time;
      last=campaign;index=Math.max(0,Math.floor(t/th.step));next=now;
      departing=leaving;
    }
    if(!leaving&&s.boss&&!boss){
      // Der erste tiefe Ruf setzt unabhängig vom Takt sofort ein.
      const g=channel(null,4.5,'koloss',null,true);
      voice(g,sounds.horn,98,65.41,1.24,.24,0,[.038,.24]);
      voice(g,sounds.horn,138.59,92.5,1.38,.12,.085,[.045,.25]);
      voice(g,'noise',210,60,1.5,.16,.07);
    }
    boss=!leaving&&!!s.boss;
    while(next<=now+.075){
      const delay=Math.max(0,next-now),n=index++,k=n%th.size,bar=th.size/2,b=k%bar;
      const verse=Math.floor(n/th.size)%4,base=th.bass[verse];
      const level=(.75+.43*power)*(leaving?.83:1);
      next+=th.step;
      let g;
      function note(type,pitch,length,gain,attack=.025,hold=.15,after=0,bend=.999){
        if(g===undefined)g=channel(null,boss?3.8:2.4,'score',null,true);
        const f=hz(pitch);
        voice(g,sounds[type]||type,f,f*bend,length*th.step,gain*level,delay+after,[attack,hold]);
      }
      if(b===0){
        // Offene Quinten in der Erholung, sonst langsame Schwebung.
        const root=phase===4?0:base;
        note('bass',root-12,bar+2,quiet?.127:.168,.15,.43);
        note('bow',root+7,bar+.5,.044,.31,.39,0,1.006);
        if(phase===4)note('horn',root+14,bar+1,.031,.45,.37);
      }
      const melody=quiet?th.rest:th.line;
      if(melody[k]!=null){
        const pitch=melody[k]+(verse===2?-5:0);
        const rise=campaign===1?.009:campaign===2?.121:.061;
        note(th.lead,pitch,quiet?5.1:3.1,quiet?.058:.082,rise,campaign===1?.03:.24);
        if(campaign===1)note('sine',pitch+12,2.08,.023,.006,.04,.015,1.013);
        if(campaign===2&&k%3===0)note('horn',pitch-7,3.5,.029,.145,.27,.036,.997);
      }
      if(!quiet&&th.pulse.includes(b)){
        const main=b===0;
        note('bass',base+(main?0:7),1.18,phase===1?.075:.122,.014,.14);
        if(fight){
          voice(g,'sine',main?153:108,41,.26,(main?.30:.18)*level,delay,[.008,.045]);
          voice(g,'noise',campaign===0?1280:campaign===1?2820:650,145,.17,.13*level,delay);
        }
      }
      if(urgent||phase===1 && b%2===0){
        note('bow',base+(b%3===0?19:12),urgent?.93:1.4,urgent?.067:.041,.026,.09);
        if(urgent && b%2)voice(g,'noise',5500,1320,.105,.11*level,delay+.012);
      }
      if(boss && (b===0||b===2||b===3)){
        note('horn',b===3?1:-6,1.41,.17,.013,.16,0,.94);
        note('bass',-12,1.89,.17,.021,.23);
      }
    }
  };
};
