'use strict';
// Locally synthesised German cast. One compressed radio reel, no remote speech service.
window.boardingLines={
  contact:["General Ted", "Martin, hörst du mich?", 0.0, 2.24606],
  arrival:["Martin", "Laut und deutlich. Ich sehe die Maschine.", 2.36606, 3.14581],
  greeting:["General Ted", "Da bist du ja! Folge mir zum Schalter.", 5.63187, 3.23025],
  lunch:["Martin", "Ted, warum fliegt dein Mittagessen nach Mallorca?", 8.98212, 3.2225],
  answer:["General Ted", "Genau das will ich auch wissen.", 12.32462, 1.89769],
  welcome:["Kapitänin Diana", "Willkommen an Bord. Nur für Katzen mit gültigem Ticket!", 14.34231, 3.86844],
  pass:["General Ted", "Bleib kurz hier. Ich öffne die Tür.", 18.33075, 3.02244],
  lift:["General Ted", "Ich halte den Lift. Komm rein!", 21.47319, 2.69919],
  quiet:["Martin", "Der ganze Flughafen steht still. Wegen sechs Dosen?", 24.29237, 3.89125],
  doses:["General Ted", "Sechs Dosen Lachs, Martin. Ein wichtiger Unterschied.", 28.30363, 4.39069],
  wait:["General Ted", "Ich warte hier auf dich. Folge meiner Stimme!", 32.81431, 3.37494],
  find:["General Ted", "Eine goldene Pfote! Wo hast du die denn gefunden?", 36.30925, 3.68175],
  kitten:["General Ted", "Die Kleine kommt mit. Ich kümmere mich um sie.", 40.111, 3.35756],
  rolling:["Martin", "Der Flieger bewegt sich schon!", 43.58856, 1.82737],
  evacuate:["Durchsage", "Terminal B wird geräumt. Folgen Sie den grünen Leuchten.", 45.53594, 4.16231],
  bridge:["General Ted", "Die Brücke ist offen. Ich gehe vor!", 49.81825, 2.97713],
  burger:["Martin", "Ein Burger vor dem Abflug musste sein.", 52.91537, 2.37812],
  bite:["General Ted", "Ich hab dich gesehen, Martin. Keinen Bissen für mich?", 55.4135, 4.3015],
  cabin:["General Ted", "Ich bleibe an der Tür. Hol den Koffer!", 59.835, 3.10381],
  reply:["Kapitänin Diana", "Die nächste Maschine nehme ich ohne euch.", 63.05881, 2.30206]
};
window.cabinRadio=function(duck,output=ctx=>ctx.destination){
  const extra=new Map(Object.values(boardingLines).map(([,line,...times])=>[line,times]));
  const departure=new Map(Object.values(window.boardingDeparture||{}).map(([,line,...times])=>[line,times]));
  const team=new Map(Object.values(window.boardingTeam||{}).map(([,line,...times])=>[line,times]));
  const crew=new Map(Object.values(window.boardingCrew||{}).map(([,line,...times])=>[line,times]));
  const ops=new Map(Object.values(window.operationRadio||{}).map(([,line,...times])=>[line,times]));
  const reels=new Map();
  const clips={
  "Geh zur Markierung, wenn du bereit bist.": [
    0.0,
    3.4104
  ],
  "Hinter den Sitzreihen rechts. Such die goldene Pfote.": [
    3.4854,
    4.3984
  ],
  "Links hinter der Lounge steht ein Lesegerät.": [
    7.9589,
    3.2554
  ],
  "Zu spät! Die Lieferung liegt jetzt bei Pawbucks.": [
    11.2893,
    3.9933
  ],
  "Diana hat den Koffer vertauscht. Zum Lift hinter der Lounge!": [
    15.3576,
    4.8034
  ],
  "Ich fahre die Brücke aus. Bleib hier bei mir!": [
    20.2359,
    3.9043
  ],
  "Die Kleine fliegt ab jetzt bei mir mit!": [
    24.2152,
    2.9118
  ],
  "Beide Tower-Modelle sind frei. Der Koffer ist auf Band 02!": [
    27.202,
    4.8693
  ],
  "Mit deinem Bonus ist die Brücke schneller bereit. Weiter zu B7!": [
    32.1463,
    4.922
  ],
  "Jetzt haben wir den richtigen Koffer auf dem Radar. Zu B7!": [
    37.1433,
    5.0439
  ],
  "Alle draussen. Nimm die Rolltreppe nach oben!": [
    42.2621,
    3.8239
  ],
  "Wir helfen euch am Gate. Ted wartet beim Tower-Lift hinter der Lounge.": [
    46.161,
    5.0876
  ],
  "Mein Flug, meine Regeln. Gib mir den Koffer, Ted!": [
    51.3236,
    4.9308
  ],
  "Die Kabine ist wieder frei. Diana wartet ganz vorne!": [
    56.3294,
    4.5571
  ],
  "Bleib bei mir, Martin! Wir bringen die Leute zum Ausgang.": [
    60.9615,
    5.3228
  ],
  "Hörst du das? Bei Schalter 03 sitzt noch eine Katze!": [
    66.3593,
    4.5511
  ],
  "Du hast schon die Lachsportion für Donnerstag gefressen!": [
    70.9853,
    3.9373
  ],
  "Noch eine Gruppe. Da vorne ist der Ausgang!": [
    74.9976,
    3.9313
  ],
  "Noch ein Stück! Dann sind wir dran.": [
    79.0039,
    3.3981
  ],
  "Meine letzte Ration! +35 HP": [
    82.4769,
    2.0133
  ],
  "Martin! Hol meinen Gepäckschein an Schalter 03.": [
    84.5653,
    4.2279
  ],
  "Bordpass gefunden! Schau auf der Tafel nach dem Gate.": [
    88.8681,
    4.6073
  ],
  "Flug TED 141 gehört jetzt mir. Das Nassfutter bleibt an Bord!": [
    93.5504,
    5.3258
  ],
  "Nimm die Rolltreppe nach oben.": [
    98.9512,
    2.2531
  ],
  "Diana hat meinen Pass gesperrt. Wir brauchen einen anderen Weg.": [
    101.2793,
    5.0369
  ],
  "Die Brücke ist dran. Los, ins Flugzeug!": [
    106.3911,
    4.4098
  ],
  "Rechts durch die Economy. Der Vorhang trennt uns von Diana.": [
    110.8759,
    4.9497
  ],
  "Nimm den goldenen Futterkoffer vorne mit!": [
    115.9006,
    2.9642
  ],
  "Hier hinten, Martin! Bring mir den Koffer.": [
    118.9398,
    4.4588
  ],
  "Mein Bordpass steckt im gelben Koffer auf Band 01.": [
    123.4736,
    3.7644
  ],
  "Zurück zum gelben Rufknopf in Reihe drei!": [
    127.313,
    3.0699
  ],
  "Zu spät, Martin! Wir sind schon auf der Startbahn.": [
    130.4579,
    4.5562
  ],
  "Ausweis und Pfotenabdruck, bitte!": [
    135.0891,
    2.9878
  ],
  "Dieser Koffer ist zu schwer!": [
    138.1519,
    2.1836
  ],
  "Die Lounge ist gesperrt.": [
    140.4105,
    2.0135
  ],
  "Noch jemand Katzenmilch?": [
    142.499,
    2.1347
  ],
  "Hier geht es nur mit Bordkarte weiter.": [
    144.7087,
    2.7596
  ],
  "Das Boarding ist beendet.": [
    147.5433,
    2.205
  ],
  "Nächster Halt: Mallorca!": [
    149.8233,
    2.5596
  ],
  "Mission erfolgreich. Und jetzt mach die verdammte Dose auf.": [
    152.4579,
    4.9151
  ],
  "Flug TED 141 nach Mallorca verspätet sich. Der Kapitän schläft im Koffer.": [
    157.4481,
    6.3236
  ],
  "Martin? Ich habe noch den Rückflug gebucht.": [
    163.8467,
    3.7711
  ],
  "Und was ist jetzt eigentlich in dem Koffer?": [
    167.6927,
    3.074
  ],
  "Thunfisch für zwei. Die Kleine bleibt bei mir.": [
    170.8417,
    4.0738
  ],
  "Drei goldene Pfoten! Dann gibt’s heute Lachs für alle.": [
    174.9906,
    4.3982
  ],
  "Ein Lachsmenü. Die Crew hat sogar an die Milch gedacht.": [
    179.4638,
    4.4129
  ],
  "Thunfisch. Im Angebot.": [
    183.9517,
    2.9988
  ],
  "Letzter Aufruf für Flug TED 141 nach Mallorca, Gate B7.": [
    187.0255,
    5.4301
  ],
  "Achtung. Bitte verlassen Sie die Ankunftshalle.": [
    192.5306,
    3.9306
  ],
  "Verstanden, Ted. Ich bin am Tower.": [
    196.5362,
    3.7569
  ],
  "Band zwei. Da ist der Koffer!": [
    200.3681,
    3.3516
  ],
  "Der Tower ist dunkel! Martin, wir brauchen Notstrom.": [
    203.7947,
    5.0439
  ],
  "Band zwei steht! Der gelbe Schalter ist bei den Spinden.": [
    208.9136,
    4.7672
  ],
  "Das Band läuft wieder. Zurück zur Sortierung!": [
    213.7559,
    4.2228
  ],
  "Brücke entriegelt. Mach rechts die letzte Durchsage!": [
    218.0537,
    4.0934
  ],
  "Die Brücke klemmt. Links ist der gelbe Hebel!": [
    222.2221,
    4.0127
  ],
  "Die Brücke fährt. Jetzt zum Mikrofon auf der anderen Seite!": [
    226.3099,
    4.9076
  ],
  "Sechs goldene Pfoten! Dann gibt’s heute Lachs für alle.": [
    231.2924,
    4.4559
  ],
  "Läuft! Jetzt zählen Flug und Aufkleber.": [
    235.8234,
    3.9719
  ],
  "Die falschen Etiketten sind von mir, Martin!": [
    239.8703,
    3.5864
  ],
  "Mein Koffer! Gelb, Pfote, Flug 141. Ab nach B7!": [
    243.5317,
    7.8815
  ],
  "Dachtest du wirklich, ich fliege ohne Proviant?": [
    251.4882,
    3.592
  ],
  "Diana! Das ist Teds Futter für die ganze Woche!": [
    255.1552,
    4.2554
  ],
  "Das war die letzte Durchsage. Komm zu mir, Martin!": [
    259.4856,
    4.9649
  ],
  "Ted, die Maschine rollt schon!": [
    264.5255,
    2.6206
  ],
  "Schnitt! Das war Trockenfutter. Noch einmal ab Gate B7.": [
    267.2211,
    5.7607
  ],
  "Der Rückflug ist gebucht. Diesmal fliegt der Koffer allein.": [
    273.0568,
    4.5487
  ],
  "Wer hat im Cockpit schon wieder Katzenstreu verteilt?": [
    277.6805,
    3.8148
  ],
  "Einfach die Pfote auf den Scanner legen, Martin!": [
    281.5702,
    4.0271
  ],
  "Flug nach Mallorca. Bitte halten Sie Ihre Bordkarten bereit.": [
    285.6724,
    4.8229
  ],
  "Am Gepäckband wird ein roter Koffer vermisst.": [
    290.5702,
    3.2319
  ],
  "Der Anschluss ist gesichert. Komm an Bord!": [
    293.8771,
    3.7479
  ]
};
  let source=null,token=0,available=0,tail=null;
  function finish(ctx,gain){
    const t=ctx.currentTime;
    if(!tail){
      tail=ctx.createBuffer(1,Math.round(.084*ctx.sampleRate),ctx.sampleRate);
      const a=tail.getChannelData(0);
      for(let i=0;i<a.length;i++){
        const u=i/ctx.sampleRate;
        a[i]=(.24*(Math.random()-.5)+.32*Math.sin(5290*u)*Math.exp(-u*100))*Math.exp(-u*32);
      }
    }
    const click=ctx.createBufferSource(),v=ctx.createGain();
    click.buffer=tail;v.gain.value=gain*.51;click.connect(v);v.connect(output(ctx));click.start(t);
    available=t+tail.duration;
  }
  function cancel(){
    token++;duck(false);
    if(source){source.stop();source=null;}
  }
  async function say(ctx,line,gain,who='',direction=0){
    const close=window.boardingTerminalClips?.[line];
    const field=window.boardingFieldClips?.[line];
    const times=close||field||departure.get(line)||team.get(line)||crew.get(line)||ops.get(line)||extra.get(line)||clips[line];
    if(!ctx||!times||!gain)return;
    const url=close?'terminal-radio.mp3?v=14':field?'field-radio.mp3?v=10.0':departure.has(line)?'departure.mp3?v=9.4':team.has(line)?'team.mp3?v=9.2':crew.has(line)?'crew.mp3?v=9.1':ops.has(line)?'operation.mp3?v=9.0':extra.has(line)?'dispatch.mp3?v=6.0':'radio.mp3?v=4.0';
    if(source&&ctx.state==='running'&&ctx.currentTime>available)finish(ctx,gain);
    cancel();const id=token;
    try{
      // Preserve the mono reel at its native rate on devices with a 48 kHz output.
      if(!reels.has(url))reels.set(url,fetch(url).then(r=>r.arrayBuffer()).then(b=>{
        const decoder=window.OfflineAudioContext?new OfflineAudioContext(1,1,16000):ctx;
        return decoder.decodeAudioData(b);
      }));
      // A short locally cached cue can decode before the audio device has
      // resumed. The token still cancels it on pause, skip or a new line.
      const [data]=await Promise.all([reels.get(url),ctx.state==='suspended'?ctx.resume():null]);
      if(token!==id||ctx.state!=='running')return;
      const [start,duration]=times,vol=ctx.createGain(),speaker=ctx.createBufferSource();
      speaker.buffer=data;
      const pa=who==='Durchsage'||line.startsWith('Achtung.')||line.startsWith('Letzter Aufruf für');
      const ted=who==='General Ted',diana=who.includes('Diana');
      const eq=ctx.createBiquadFilter();
      eq.type=pa?'bandpass':'peaking';eq.frequency.value=pa?1510:ted?420:diana?3100:1700;
      eq.Q.value=pa?.54:.93;eq.gain.value=ted?3:diana?2.2:.4;
      speaker.playbackRate.value=ted?.965:diana?1.028:1;
      speaker.connect(eq);eq.connect(vol);vol.gain.value=(pa?.69:.53)*gain;
      if(pa&&ctx.createStereoPanner){
        const pan=ctx.createStereoPanner(),echo=ctx.createDelay(.3),tap=ctx.createGain();
        pan.pan.value=.54*direction;echo.delayTime.value=.137;tap.gain.value=.23;
        vol.connect(pan);pan.connect(output(ctx));vol.connect(echo);echo.connect(tap);tap.connect(output(ctx));
      }else if(close&&ctx.createStereoPanner){
        const pan=ctx.createStereoPanner();
        pan.pan.value=.74*Math.max(-1,Math.min(1,direction));
        vol.connect(pan);pan.connect(output(ctx));
      }else vol.connect(output(ctx));
      duck(true);source=speaker;speaker.start(Math.max(ctx.currentTime,available),start,duration);
      speaker.onended=()=>{vol.disconnect();if(source===speaker){source=null;duck(false);}};
    }catch{reels.delete(url);if(token===id)duck(false);}
  }
  return {say,cancel};
};
