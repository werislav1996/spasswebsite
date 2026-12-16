'use strict';
// Locally synthesised German cast. One compressed radio reel, no remote speech service.
window.cabinRadio=function(duck){
  const clips={
  "Geh zur Markierung, wenn du bereit bist.": [0.0,3.4104],
  "Hinter den Sitzreihen rechts. Such die goldene Pfote.": [3.4854,4.3984],
  "Links hinter der Lounge steht ein Lesegerät.": [7.9589,3.2554],
  "Zu spät! Die Lieferung liegt jetzt bei Pawbucks.": [11.2893,3.9933],
  "Diana hat den Koffer vertauscht. Zum Lift hinter der Lounge!": [15.3576,4.8034],
  "Ich fahre die Brücke aus. Bleib hier bei mir!": [20.2359,3.9043],
  "Die Kleine fliegt ab jetzt bei mir mit!": [24.2152,2.9118],
  "Beide Tower-Modelle sind frei. Der Koffer ist auf Band 02!": [27.202,4.8693],
  "Mit deinem Bonus ist die Brücke schneller bereit. Weiter zu B7!": [32.1463,4.922],
  "Jetzt haben wir den richtigen Koffer auf dem Radar. Zu B7!": [37.1433,5.0439],
  "Alle draussen. Nimm die Rolltreppe nach oben!": [42.2621,3.8239],
  "Wir helfen euch am Gate. Ted wartet beim Tower-Lift hinter der Lounge.": [46.161,5.0876],
  "Mein Flug, meine Regeln. Gib mir den Koffer, Ted!": [51.3236,4.9308],
  "Die Kabine ist wieder frei. Diana wartet ganz vorne!": [56.3294,4.5571],
  "Bleib bei mir, Martin! Wir bringen die Leute zum Ausgang.": [60.9615,5.3228],
  "Hörst du das? Bei Schalter 03 sitzt noch eine Katze!": [66.3593,4.5511],
  "Du hast schon die Lachsportion für Donnerstag gefressen!": [70.9853,3.9373],
  "Noch eine Gruppe. Da vorne ist der Ausgang!": [74.9976,3.9313],
  "Noch ein Stück! Dann sind wir dran.": [79.0039,3.3981],
  "Meine letzte Ration! +35 HP": [82.4769,2.0133],
  "Martin! Hol meinen Gepäckschein an Schalter 03.": [84.5653,4.2279],
  "Bordpass gefunden! Schau auf der Tafel nach dem Gate.": [88.8681,4.6073],
  "Flug TED 141 gehört jetzt mir. Das Nassfutter bleibt an Bord!": [93.5504,5.3258],
  "Nimm die Rolltreppe nach oben.": [98.9512,2.2531],
  "Diana hat meinen Pass gesperrt. Wir brauchen einen anderen Weg.": [101.2793,5.0369],
  "Die Brücke ist dran. Los, ins Flugzeug!": [106.3911,4.4098],
  "Rechts durch die Economy. Der Vorhang trennt uns von Diana.": [110.8759,4.9497],
  "Nimm den goldenen Futterkoffer vorne mit!": [115.9006,2.9642],
  "Hier hinten, Martin! Bring mir den Koffer.": [118.9398,4.4588],
  "Mein Bordpass steckt im gelben Koffer auf Band 01.": [123.4736,3.7644],
  "Zurück zum gelben Rufknopf in Reihe drei!": [127.313,3.0699],
  "Zu spät, Martin! Wir sind schon auf der Startbahn.": [130.4579,4.5562],
  "Ausweis und Pfotenabdruck, bitte!": [135.0891,2.9878],
  "Dieser Koffer ist zu schwer!": [138.1519,2.1836],
  "Die Lounge ist gesperrt.": [140.4105,2.0135],
  "Noch jemand Katzenmilch?": [142.499,2.1347],
  "Hier geht es nur mit Bordkarte weiter.": [144.7087,2.7596],
  "Das Boarding ist beendet.": [147.5433,2.205],
  "Nächster Halt: Mallorca!": [149.8233,2.5596],
  "Mission erfolgreich. Und jetzt mach die verdammte Dose auf.": [152.4579,4.9151],
  "Flug TED 141 nach Mallorca verspätet sich. Der Kapitän schläft im Koffer.": [157.4481,6.3236],
  "Martin? Ich habe noch den Rückflug gebucht.": [163.8467,3.7711],
  "Und was ist jetzt eigentlich in dem Koffer?": [167.6927,3.074],
  "Thunfisch für zwei. Die Kleine bleibt bei mir.": [170.8417,4.0738],
  "Drei goldene Pfoten! Dann gibt’s heute Lachs für alle.": [174.9906,4.3982],
  "Ein Lachsmenü. Die Crew hat sogar an die Milch gedacht.": [179.4638,4.4129],
  "Thunfisch. Im Angebot.": [183.9517,2.9988],
  "Letzter Aufruf für Flug TED 141 nach Mallorca, Gate B7.": [187.0255,5.4301],
  "Achtung. Bitte verlassen Sie die Ankunftshalle.": [192.5306,3.9306],
  "Verstanden, Ted. Ich bin am Tower.": [196.5362,3.7569],
  "Band zwei. Da ist der Koffer!": [200.3681,3.3516]
};
  let reel=null,source=null,token=0,available=0,tail=null;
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
    click.buffer=tail;v.gain.value=gain*.51;click.connect(v);v.connect(ctx.destination);click.start(t);
    available=t+tail.duration;
  }
  function cancel(){
    token++;duck(false);
    if(source){source.stop();source=null;}
  }
  async function say(ctx,line,gain){
    if(!ctx||!clips[line]||!gain)return;
    if(source&&ctx.state==='running'&&ctx.currentTime>available)finish(ctx,gain);
    cancel();const id=token;
    try{
      // Preserve the mono reel at its native rate on devices with a 48 kHz output.
      reel??=fetch('radio.mp3?v=3.0').then(r=>r.arrayBuffer()).then(b=>{
        const decoder=window.OfflineAudioContext?new OfflineAudioContext(1,1,16000):ctx;
        return decoder.decodeAudioData(b);
      });
      const data=await reel;
      if(token!==id||ctx.state!=='running')return;
      const [start,duration]=clips[line],vol=ctx.createGain(),speaker=ctx.createBufferSource();
      speaker.buffer=data;speaker.connect(vol);vol.gain.value=.53*gain;vol.connect(ctx.destination);
      duck(true);source=speaker;speaker.start(Math.max(ctx.currentTime,available),start,duration);
      speaker.onended=()=>{vol.disconnect();if(source===speaker){source=null;duck(false);}};
    }catch{reel=null;duck(false);}
  }
  return {say,cancel};
};
