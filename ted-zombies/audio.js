(function(){
'use strict';
const dialogue={"start": [[0.037, 4.2094, "Willkommen im Rex. Die Türen schliessen jetzt."],
  [4.34938, 4.96305, "Ein Billett. Eine Vorstellung. Kein Ausgang."],
  [9.41541, 2.80732, "Die letzte Gondel wartet nicht auf dich."],
  [12.32571, 2.68346, "Dein Platz war schon lange reserviert."]],
"power": [[15.11215, 3.76351, "Der Projektor läuft. Sieh genau hin."],
  [18.97863, 3.4436, "Licht im Saal. Schatten in den Gängen."],
  [22.52521, 4.19158, "Endlich Strom. Wer hat die Leinwand bewegt?"]],
"ted": [[26.81977, 1.82759, "Lasst die Bestie frei!"],
  [28.75033, 1.89743, "Das Kätzchen hat Hunger."],
  [30.75074, 2.34487, "Ted ist aus dem Keller entwischt."],
  [33.19859, 2.12546, "Wer hat den Kater geweckt?"],
  [35.42702, 2.33285, "Hörst du die Pfoten hinter dir?"],
  [37.86285, 2.68015, "Es riecht nach Rauch und Katzenfutter."]],
"boss": [[40.64598, 4.48877, "Premiere im grossen Saal. Bleib auf deinem Platz."],
  [45.23773, 2.41385, "Applaus für unseren Ehrengast!"],
  [47.75455, 2.83875, "Der Hauptdarsteller kommt persönlich."],
  [50.69627, 3.33698, "Für diesen Gast haben wir die Loge freigehalten."]],
"gondola": [[54.13623, 3.78115, "Letzte Bergbahn. Jetzt einsteigen!"],
  [58.02036, 3.49394, "Die Türen sind offen. Beeil dich!"],
  [61.61727, 3.66315, "Die Gondel ist da. Letzter Aufruf!"]],
"escape": [[65.38339, 4.28215, "Die Vorstellung ist zu Ende. Gute Heimfahrt."],
  [69.76852, 4.25462, "Du hast es geschafft. Zähl die Schatten in der Kabine."],
  [74.12612, 3.94786, "Ein Fahrgast im Tal. Vier auf der Liste."]],
"lost": [[78.17695, 2.01888, "Und wieder fällt der Vorhang."],
  [80.29881, 2.95829, "Wir sehen uns bei der nächsten Vorstellung."],
  [83.36008, 2.02673, "Dein Platz ist wieder frei."],
  [85.48979, 2.18528, "Hier endet deine Geschichte."],
  [87.77804, 2.40954, "Der Letzte macht das Licht aus."]],
"secret": [[90.29056, 5.16178, "Drei Rollen. Ein Film. Und niemand hat überlebt."],
  [95.55532, 2.55974, "Dieses Stück stand nie im Programm."],
  [98.21804, 2.81675, "Vorhang auf für die geheime Vorstellung."]],
"round": [[101.13777, 1.95734, "Der nächste Akt beginnt."],
  [103.19809, 2.24151, "Sie haben deine Spur gefunden."],
  [105.54258, 2.10138, "Bitte die Gänge freihalten."],
  [107.74693, 1.78228, "Noch eine Vorstellung."],
  [109.63219, 1.39661, "Vorhang auf!"],
  [111.13178, 1.83752, "Im Parkett wird es eng."],
  [113.07228, 3.47072, "Ein neuer Film. Dieselben Gesichter."],
  [116.64598, 2.34269, "Hörst du, wie sie näher kommen?"]],
"thirty": [[119.09165, 4.10428, "Runde dreissig. Warum lebst du immer noch?"],
  [123.2989, 4.86632, "Dreissig Runden. Jetzt will ich wissen, wie das endet."]],
"silent": [[128.2682, 2.94169, "Stummfilm. Keinen Laut."],
  [131.31287, 3.94079, "Ruhe im Saal. Der Ton ist ausgefallen."],
  [135.35664, 1.85067, "Schweigen wir eine Runde."]],
"clear": [[137.31029, 3.48038, "Kurze Pause. Noch ist es ruhig."],
  [140.89364, 3.76088, "Der Saal ist leer. Für einen Augenblick."],
  [144.7575, 2.53675, "Zeit für einen Besuch am Buffet."],
  [147.39723, 4.10015, "Der Film ist gerissen. Gleich geht es weiter."]],
"openBox": [[151.60036, 2.63562, "Versuch dein Glück, Sterblicher!"],
  [154.33895, 2.75045, "Was hat der Vorführer hier versteckt?"],
  [157.19237, 1.86097, "Die Kiste entscheidet."],
  [159.15632, 2.08505, "Heute noch eine Überraschung?"]],
"takeBox": [[161.34435, 2.13167, "Eine ausgezeichnete Wahl."],
  [163.579, 1.9694, "Behalte das gut im Auge."]],
"upgrade": [[165.65138, 3.30219, "Eine neue Fassung. Ungeschnitten."],
  [169.05655, 2.4114, "Jetzt wird die Leinwand brennen."],
  [171.57092, 2.17847, "Die Werkstatt lässt grüssen."]],
"reel": [[173.85237, 2.10963, "Eine Rolle aus dem Archiv."],
  [176.06498, 4.16428, "Vorsicht. Dieser Film ist leicht entflammbar."],
  [180.33224, 2.41113, "Das hätte niemand finden dürfen."]],
"allReels": [[182.84634, 3.68246, "Drei Rollen. Bring sie in die Vorführung!"],
  [186.63178, 4.43947, "Das Archiv ist vollständig. Zum Projektor!"]],
"call": [[191.17423, 4.75358, "Fünfundvierzig Sekunden. Halte die Bergstation!"],
  [196.03079, 4.52206, "Die Bergbahn fährt los. Überlebe die Wartezeit."]],
"missed": [[200.65582, 4.2699, "Abfahrt verpasst. Bis zur nächsten Vorstellung."],
  [205.0287, 3.80614, "Die Gondel ist weg. Du bleibst bei uns."]],
"revive": [[208.93782, 3.1124, "Katzenleben. Diesmal noch."],
  [212.15319, 1.67203, "Zurück auf die Beine!"],
  [213.9282, 2.01444, "Der Abspann muss warten."]],
"drop0": [[216.04562, 1.50673, "Doppelte Punkte!"],
  [217.65532, 3.53943, "Doppelte Punkte. Die Kasse klingelt!"],
  [221.29773, 2.09625, "Heute zählt alles doppelt!"]],
"drop1": [[223.49695, 1.54532, "Volle Vorräte!"],
  [225.14525, 2.30786, "Nachschub für den ganzen Saal!"],
  [227.55609, 1.90174, "Alles wieder aufgefüllt!"]],
"drop2": [[229.56081, 1.30051, "Neue Bretter!"],
  [230.9643, 2.13725, "Die Fenster sind wieder dicht!"],
  [233.20453, 1.82954, "Alle Fenster verriegelt!"]],
"drop3": [[235.13705, 1.2802, "Standbild!"],
  [236.52022, 1.79081, "Die Zeit steht still."],
  [238.41401, 1.71766, "Niemand bewegt sich!"]],
"drop4": [[240.23464, 1.17621, "Goldrausch!"],
  [241.51383, 1.66514, "Goldrausch im Rex!"],
  [243.28194, 2.28949, "Die goldenen Sekunden beginnen."]],
"drop5": [[245.67441, 1.15226, "Schutzschild!"],
  [246.92965, 1.82169, "Fünf Sekunden Schutz!"],
  [248.85432, 1.8924, "Der Schild ist aktiv!"]],
"perk0": [[250.8497, 4.6377, "Katzenleben. Ein Schluck, und du stehst wieder auf."]],
"perk1": [[255.59038, 5.01562, "Minz-Cola. Der frische Atem nach dem letzten Atemzug."]],
"perk2": [[260.70897, 3.96147, "Sprint-Soda. Schneller als die letzte Bahn."]],
"perk3": [[264.77342, 3.7036, "Plüschweste. Innen weich, aussen zäh."]],
"perk4": [[268.57999, 4.34328, "Kino-Fizz. Einmal schütteln, schneller wechseln."]],
"martin": [[273.02625, 1.95398, "Ist der Burger noch für mich?"],
  [275.08321, 2.25371, "Ich habe doch nur Pause gemacht!"],
  [277.4399, 1.77775, "Wer het min Burger gnoh?"],
  [279.32063, 2.86918, "Ich hab dich auf der Getränkekarte gesehen."],
  [282.29278, 3.3163, "Einmal mit allem. Ohne Zwiebeln."],
  [285.71206, 2.99589, "Lara, die Kasse klemmt schon wieder."],
  [288.81092, 2.54623, "Hast du mein Namensschild gesehen?"],
  [291.46013, 1.7626, "Die Sauce ist noch warm."],
  [293.32571, 3.40782, "Der Chef hat gesagt, ich darf früher gehen."],
  [296.8365, 1.907, "Wo ist das Personalessen?"],
  [298.84648, 2.63494, "Für den Preis esse ich dich gleich mit."],
  [301.58439, 2.15462, "Das war mein letzter Gutschein!"],
  [303.84199, 1.2128, "Ich rieche Pommes."],
  [305.15777, 2.55117, "Ich stehe schon seit gestern hier an."],
  [307.81192, 3.39439, "Zu spät. Das Buffet gehört mir."],
  [311.30929, 1.9509, "Ein Billett, bitte!"],
  [313.36317, 2.6119, "Komm zurück, das Wechselgeld!"],
  [316.07804, 2.67476, "Ich mach hier nur die Ferienvertretung."],
  [318.85578, 2.26083, "Ted hat die Küche leer gefressen."],
  [321.21959, 2.7119, "Wer hat das Licht im Kühlraum gelöscht?"],
  [324.03446, 1.79389, "Dä Burger isch für mich!"],
  [325.93133, 2.25299, "Du bist nicht auf der Gästeliste."],
  [328.28729, 2.51199, "Für dich haben wir noch eine Portion."],
  [330.90226, 2.58396, "Die Pause zählt als Arbeitszeit!"],
  [333.5892, 1.51203, "Wo ist mein Tablett?"],
  [335.20421, 2.51199, "Setz dich, ich bring dir was."],
  [337.81918, 2.18305, "Der letzte Bus ist längst weg."],
  [340.10521, 2.68714, "Na endlich, meine Ablösung!"],
  [342.89532, 1.98437, "Hast du noch einen Franken?"],
  [344.98267, 2.02959, "Ich wollte doch nur ins Kino."]],
"lara": [[347.11523, 1.81557, "Dein Platz ist noch frei."],
  [349.03378, 2.78487, "Ich weiss, wo du dich versteckst."],
  [351.92163, 1.96138, "Du chasch dich nöd verstecke."],
  [353.98598, 1.7343, "Jetzt bisch du dra."],
  [355.82326, 2.05036, "Ich hab dich im Spiegel gesehen."],
  [357.97659, 1.86197, "Die Loge ist nur für uns."],
  [359.94154, 1.19897, "Nicht umdrehen."],
  [361.24349, 2.51017, "Du kommst jedes Mal bis hierher."],
  [363.85664, 2.84151, "Hör auf, so laut zu atmen."],
  [366.80113, 2.33417, "Ich habe die Türen abgeschlossen."],
  [369.23827, 1.92178, "Der Film kennt dein Ende."],
  [371.26303, 2.0129, "Hinter dir ist ein Platz frei."],
  [373.3789, 2.02437, "Ich kann deine Schritte zählen."],
  [375.50625, 1.88895, "Gleich geht das Licht aus."],
  [377.49818, 1.52405, "Nimm doch meine Hand."],
  [379.12521, 1.77444, "Bist du auch alleine hier?"],
  [381.00262, 2.65711, "Hat der Vorhang gerade geblinzelt?"],
  [383.76271, 3.26791, "Noch eine Reihe. Dann bin ich da."],
  [387.1336, 1.02664, "Sieh mich an."],
  [388.26321, 3.54319, "Ich hab gewartet. Die ganze Nacht."],
  [391.90938, 1.99172, "Das steht nicht im Drehbuch."],
  [394.00407, 2.14006, "Wo hast du die Rollen versteckt?"],
  [396.24711, 2.09172, "Ich kenne einen kürzeren Weg."],
  [398.44181, 1.73784, "Hörst du das Flüstern?"],
  [400.28262, 2.28369, "Du hast deinen Mantel vergessen."],
  [402.66929, 2.39476, "Diese Szene mag ich am liebsten."],
  [405.16702, 2.07965, "Bleib doch bis zum Abspann."],
  [407.34965, 2.46949, "Die Leinwand wirft keinen Schatten."],
  [409.92212, 1.90437, "Das war nicht meine Stimme."],
  [411.92947, 2.30841, "Wir sitzen hier schon seit Jahren."]],
"diana": [[414.34085, 2.60528, "Mach Platz! Ich habe Vortritt!"],
  [417.04911, 1.75453, "Jetzt gibt es kein Zurück mehr."],
  [418.90661, 2.01684, "Mach Platz, du Vollpfoste!"],
  [421.02643, 1.146, "Ich ha Vortritt!"],
  [422.27541, 2.02147, "Rechts stehen, links rennen!"],
  [424.39986, 1.79575, "Hast du deine Brille vergessen?"],
  [426.29859, 1.75403, "Die nächste Kurve gehört mir."],
  [428.15559, 1.92215, "Das ist hier keine Spielstrasse!"],
  [430.18072, 1.69045, "Du stehst schon wieder im Weg."],
  [431.97414, 1.78768, "Steig aus, ich fahre!"],
  [433.8648, 1.41965, "Bei Grün geht es los."],
  [435.38743, 0.81049, "Bisch blind?"],
  [436.3009, 1.71444, "Ich war zuerst an der Kasse."],
  [438.11832, 1.17439, "Falsch abgebogen!"],
  [439.39568, 1.61426, "Ted, aus dem Weg!"],
  [441.11292, 2.2685, "Martin, lass den Burger liegen!"],
  [443.48439, 1.23661, "Das gibt eine Busse!"],
  [444.82398, 1.27879, "Kannst du auch schneller?"],
  [446.20575, 1.60033, "Keine Zeit für Smalltalk."],
  [447.90906, 1.58015, "Der Rückweg ist gesperrt."],
  [449.59219, 1.38723, "Wer hat hier parkiert?"],
  [451.0824, 2.09993, "Wir sehen uns an der Bergstation."],
  [453.2853, 1.51816, "Das war die letzte Warnung."],
  [454.90643, 1.82233, "Nicht schon wieder eine Baustelle!"],
  [456.83174, 1.71149, "Vorsicht, ich komme!"],
  [458.64621, 1.38863, "Jetzt wird überholt!"],
  [460.13782, 2.4982, "Keine Bremse. Keine Pause."],
  [462.739, 1.47049, "Das hier ist meine Spur!"],
  [464.31246, 2.087, "Du bist ja langsamer als die Gondel."],
  [466.50244, 1.72224, "Schluss mit der Stadtrundfahrt!"]]};
Rex.dialogue=dialogue;
// Draw without replacement. Critical announcements preempt chatter, while
// short-lived bonuses get a brief queue instead of interrupting one another.
class Director{
  constructor(random=Math.random){
    this.random=random;this.bags=new Map();this.last=new Map();this.reset();
  }
  reset(){this.pending=[];this.until=0;this.priority=0;this.lastChatter=-25;this.heroAt=-12;this.heroLine=-1}
  draw(key){
    const clips=dialogue[key];
    let bag=this.bags.get(key);
    if(!bag?.length){
      bag=clips.map((_,i)=>i);
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(this.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];
      }
      const i=bag.length-1;
      if(i>0&&bag[i]===this.last.get(key))[bag[0],bag[i]]=[bag[i],bag[0]];
      this.bags.set(key,bag);
    }
    const index=bag.pop();this.last.set(key,index);return clips[index];
  }
  request(time,key,priority=2,source=null){
    if(!dialogue[key])return;
    if(priority===0&&(time<this.until+2||time-this.lastChatter<13))return;
    if(priority>=4)this.pending=[];
    if(this.pending.some(p=>p.key===key))return;
    this.pending.push({key,priority,source,expires:time+(priority>=2?3.2:.7)});
    this.pending.sort((a,b)=>b.priority-a.priority);
    this.pending.length=Math.min(this.pending.length,3);
  }
  react(time,hero,trigger){
    const lines={
      door:[[15,16,28],[0,22,9],[4,3,10]],
      power:[[19,7],[13,16],[10,13]],
      trap:[[12,4,14],[25,16],[24,0,23]],
      ted:[[18,2],[23,6],[14,22]],
      hurt:[[1,6,23],[8,20,6],[8,11,0]],
      clear:[[8,27,23],[26,27,25],[25,29,17]],
      relic:[[11,24],[21,20],[21,18]],
      revive:[[29,1],[7,28],[26,1]]
    };
    if(!lines[trigger]?.[hero]||time<this.heroAt||this.pending.some(p=>p.hero!=null||p.priority>=3.5))return;
    const key=['martin','lara','diana'][hero],options=lines[trigger][hero].filter(n=>n!==this.heroLine);
    this.heroLine=options[Math.floor(this.random()*options.length)];
    this.heroAt=time+12;
    this.pending.push({key:'hero',hero,priority:1.5,clip:dialogue[key][this.heroLine],expires:time+6.5});
    this.pending.sort((a,b)=>b.priority-a.priority);
  }
  phone(time,id){
    // Paired lines use the same voice master as the wandering guests.
    const calls=[
      [['martin',5],['lara',20]],
      [['martin',2],['diana',15]],
      [['diana',19],['lara',22]]
    ];
    this.pending=this.pending.filter(p=>p.priority>=4);
    for(const [key,i] of calls[id]){
      this.pending.push({key,clip:dialogue[key][i],speaker:key,priority:3.5,expires:time+8});
    }
  }
  next(time){
    this.pending=this.pending.filter(p=>p.expires>=time);
    const p=this.pending[0];
    if(!p||time<this.until&&p.priority<=this.priority&&p.priority<4)return null;
    this.pending.shift();
    const clip=p.clip||this.draw(p.key);
    this.priority=p.priority;this.until=time+clip[1]+.29;
    if(p.source)this.lastChatter=time;
    return {...p,clip};
  }
}
Rex.Director=Director;
const pianoTitle='Abracadavre · Piano-Intro';
// Pitch sweep, duration, oscillator and three intervals (semitones).
// Each prop quotes its press melody on shots and as its reload closes.
const voices=[
  [392,196,.11,'triangle',7,12,16], [196,74,.24,'sine',4,7,19],
  [1245,830,.048,'square',3,10,15], [688,435,.065,'triangle',-5,0,7],
  [1490,1984,.19,'sine',7,14,19], [122,37,.32,'sine',-5,7,12],
  [618,924,.21,'sine',3,7,14], [438,219,.18,'triangle',-2,-7,5],
  [1150,345,.073,'triangle',4,11,16], [330,165,.21,'sine',-4,3,8],
  [540,1710,.098,'sine',12,7,19], [978,1956,.076,'triangle',6,12,18],
  [880,1320,.17,'triangle',7,9,16], [232,116,.34,'sine',7,12,19],
  [690,1390,.15,'triangle',3,12,10], [164,43,.26,'triangle',-3,-7,0],
  [276,589,.23,'sine',5,9,12], [294,880,.215,'sine',7,15,19],
  [261,82,.16,'triangle',4,7,12], [154,41,.28,'sine',-5,2,7],
  [415,104,.20,'triangle',3,10,12], [750,317,.055,'triangle',2,7,14],
  [1140,488,.074,'sine',7,2,9], [625,208,.084,'triangle',5,12,17],
  [980,570,.046,'triangle',4,9,16], [748,370,.063,'square',4,7,14],
  [173,59,.128,'triangle',-3,4,9], [189,54,.183,'sine',5,7,12],
  [932,466,.125,'sine',12,16,19], [206,82,.103,'triangle',7,12,24]
];
// Mechanical transient, decay, noise filter, body, action and press motif by stable ID.
const reelAudio={
  30:[238,.173,3830,'triangle',713,343,5,9,14],31:[329,.121,5680,'triangle',931,473,7,11,14],
  32:[363,.069,5180,'square',1105,865,3,8,12],33:[347,.066,7350,'triangle',1590,527,7,12,15],
  34:[442,.064,7100,'square',1250,934,2,5,14],35:[147,.23,3260,'sawtooth',493,322,5,7,17],
  36:[254,.123,4140,'triangle',694,578,4,9,12],37:[291,.089,4970,'square',872,715,3,6,12],
  38:[167,.157,3160,'sawtooth',707,427,-5,3,7],39:[263,.129,3710,'triangle',821,651,2,9,14],
  40:[109,.292,2510,'sawtooth',376,207,-3,4,12],41:[78,.56,1940,'triangle',294,182,5,12,17],
  42:[202,.152,3420,'triangle',632,491,3,7,10],43:[131,.185,2770,'sawtooth',415,281,-5,0,12],
  44:[69,.67,4210,'triangle',371,169,7,14,21],45:[62,.58,2870,'sawtooth',312,154,-7,5,12],
  46:[118,.39,3710,'triangle',617,277,4,11,16],47:[156,.27,4010,'triangle',727,397,5,9,17]
};
for(const [id,[pitch,tail,,wave,,tone,...steps]] of Object.entries(reelAudio))
  voices[id]=[tone,pitch,tail*.6,wave,...steps];
const stockAudio=[
  [215,.215,4520,'triangle',781],[139,.46,2610,'sawtooth',391],
  [328,.105,6200,'square',1120],[226,.145,3240,'triangle',615],
  [484,.337,6900,'sine',1670],[85,.51,1540,'triangle',177],
  [612,.38,4820,'sine',1024],[378,.64,3420,'sawtooth',1530],
  [671,.195,4120,'triangle',1220],[220,.43,1890,'sine',518],
  [468,.13,5100,'sine',1720],[352,.175,4120,'square',980],
  [180,.28,3620,'triangle',1210],[79,.72,1320,'sine',220],
  [519,.31,2450,'triangle',780],[125,.47,3160,'sawtooth',297],
  [276,.285,1820,'sine',465],[431,.58,2490,'triangle',1060],
  [291,.112,6240,'triangle',1030],[99,.341,2510,'sawtooth',412],[172,.23,3170,'triangle',623],
  [373,.081,5710,'square',990],[327,.104,4870,'triangle',1020],[218,.102,4980,'triangle',1120],
  [408,.068,6400,'square',1180],[251,.11,3690,'triangle',714],[114,.28,2180,'sawtooth',355],
  [103,.34,2420,'triangle',333],[178,.2,4010,'triangle',704],[88,.25,1860,'triangle',243]
];
// Snap in seconds, body frequency and gain, first mechanical contact.
// The return of a pump, lever or bolt is timed by the model's cycle.
const actionAudio={
  33:[.024,183,.099,.024],23:[.036,132,.167,.042],38:[.056,93,.21,.064],
  18:[.029,151,.16,.033],19:[.072,77,.24,.058]
};
function behind(m,source){
  const p=m.player;
  return (source.z-p.z)*Math.cos(p.yaw)-(source.x-p.x)*Math.sin(p.yaw)>0;
}
const footsteps={
  carpet:[465,.096,76,.135],wood:[918,.176,139,.167],concrete:[1170,.18,112,.168],
  metal:[2350,.139,173,.198],tile:[1780,.137,151,.136],snow:[3200,.13,89,.216],
  terrazzo:[1490,.147,144,.151],lino:[723,.11,96,.142]
};
class Sound{
  constructor(settings){
    this.opts=settings;this.song=new Audio();this.song.preload='none';
    this.builtin=window.REX_LOCAL_TRACK||'abracadavre-piano.flac';
    this.title=pianoTitle;this.epoch=0;this.pianoOffset=0;
    this.heartAt=0;this.whisperAt=10;this.howlAt=0;this.powerBeat=-1;
    this.playing=new Set();this.transients=new Set();this.serial=0;this.scanAt=0;this.step=0;
    this.beat=0;this.next=0;this.external=false;
    this.song.onended=()=>{if(!this.pianoNode)this.external=false};
    this.song.onerror=()=>{if(!this.pianoNode&&this.song.src){this.external=false;this.failed=true}};
    this.failed=false;
  }
  unlock(){
    if(!this.c){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      const c=this.c=new AC();
      this.voices=c.createGain();
      // Keep the mono master at its native rate instead of allocating a full
      // 48 kHz buffer for almost eight minutes of dialogue on mobile.
      const decoder=window.OfflineAudioContext?new OfflineAudioContext(1,1,22050):c;
      this.voiceBank=fetch('voices.mp3').then(r=>r.arrayBuffer()).then(b=>decoder.decodeAudioData(b)).catch(()=>null);
      this.fx=c.createGain();this.music=c.createGain();
      this.guns=c.createGain();this.guns.connect(this.fx);
      if(c.createStereoPanner)this.dual=[-.22,.22].map(x=>{
        const pan=c.createStereoPanner();pan.pan.value=x;pan.connect(this.guns);return pan;
      });
      const comp=c.createDynamicsCompressor();this.fx.connect(comp);this.voices.connect(comp);this.music.connect(comp);comp.connect(c.destination);
      this.roomDelay=c.createDelay(.25);this.roomWet=c.createGain();this.feedback=c.createGain();
      this.feedback.gain.value=.29;this.roomDelay.delayTime.value=.052;
      this.roomWet.gain.value=.15;
      const damp=c.createBiquadFilter();damp.frequency.value=2800;
      this.fx.connect(this.roomDelay);this.roomDelay.connect(damp);
      damp.connect(this.feedback);this.feedback.connect(this.roomDelay);
      damp.connect(this.roomWet);this.roomWet.connect(comp);
      this.buf=c.createBuffer(1,c.sampleRate*1.3,c.sampleRate);
      const data=this.buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      this.bus=c.createGain();this.bus.gain.value=.39;this.bus.connect(this.music);
      c.createMediaElementSource(this.song).connect(this.bus);this.update();
    }
    if(this.c.state!=='closed')this.c.resume().catch(()=>{});
  }
  select(file){
    this.stopTrack(true);this.failed=false;
    if(this.local)URL.revokeObjectURL(this.local);
    this.local=file?URL.createObjectURL(file):null;
    if(this.local)this.song.src=this.local;
    else{this.song.removeAttribute('src');this.song.load()}
    this.title=file?.name||pianoTitle;
  }
  syncTrack(m,restart=false){
    const mode=this.opts.trackMode;
    if(mode==='score'||mode==='reel'&&!m.song){this.stopTrack(true);return}
    if(restart)this.stopTrack(true);
    this.song.loop=!this.local||mode==='direct';
    if(!this.local&&this.c&&!this.mediaFallback){
      if(!this.pianoNode)return this.playPiano();
      return;
    }
    if(!this.song.src)this.song.src=this.local||this.builtin;
    if(this.song.ended)this.song.currentTime=0;
    this.playSong();
  }
  async playPiano(){
    // Loop the exact decoded sample range, without a media-element seek at the seam.
    const token=++this.epoch;
    this.external=true;this.failed=false;
    try{
      this.pianoBuffer??=fetch(this.builtin).then(r=>{
        if(!r.ok)throw Error('Piano '+r.status);
        return r.arrayBuffer();
      }).then(data=>this.c.decodeAudioData(data));
      const buffer=await this.pianoBuffer;
      if(token!==this.epoch)return;
      const node=this.c.createBufferSource();
      node.buffer=buffer;node.loop=true;node.connect(this.bus);
      const now=this.c.currentTime;
      node.start(now,this.pianoOffset);
      this.pianoStart=now-this.pianoOffset;this.pianoNode=node;
    }catch{
      if(token!==this.epoch)return;
      // Local file previews can play media even when fetch is unavailable.
      this.mediaFallback=true;this.song.src=this.builtin;this.playSong();
    }
  }
  stopTrack(reset=false){
    this.epoch++;this.external=false;this.song.pause();
    const node=this.pianoNode;
    if(node){
      this.pianoOffset=(this.c.currentTime-this.pianoStart)%node.buffer.duration;
      node.stop();node.disconnect();this.pianoNode=null;
    }
    if(reset){
      this.pianoOffset=0;
      if(this.song.src)this.song.currentTime=0;
    }
  }
  playSong(){
    const token=++this.epoch;
    this.external=true;this.failed=false;
    this.song.play().catch(e=>{
      if(this.epoch!==token||e.name==='AbortError')return;
      this.external=false;this.failed=true;
    });
  }
  update(){
    if(!this.c)return;
    for(const [bus,key] of [[this.fx,'effects'],[this.music,'music'],[this.voices,'voices']])bus.gain.setTargetAtTime(this.opts.mute?0:this.opts[key]/100,this.c.currentTime,.018)
  }
  pause(reset=false){
    this.stopTrack(reset);if(reset){
      this.heartAt=0;this.whisperAt=10;this.powerBeat=-1;this.howlAt=0;
      this.beds?.forEach(v=>{
        v.cancelScheduledValues(this.c.currentTime);
        v.setValueAtTime(0,this.c.currentTime);
      });
      this.serial++;this.clock=this.loadClock=null;this.fireLoad=0;this.warningUntil=0;this.pendingActions?.clear();
      if(this.guns){
        this.guns.gain.cancelScheduledValues(this.c.currentTime);
        this.guns.gain.setValueAtTime(1,this.c.currentTime);
      }
      for(const a of this.playing)a.node.stop();
      for(const source of this.transients)source.stop();
      this.transients.clear();this.playing.clear();this.next=this.scanAt=this.step=0;
      this.beat=0}
    if(this.c)this.c.suspend().catch(()=>{});
  }
  resume(m){this.unlock();this.syncTrack(m)}
  transient(source,at){
    this.transients.add(source);
    if(this.mechanical&&at>this.c.currentTime)(this.pendingActions??=new Map()).set(source,at);
    source.onended=()=>{this.transients.delete(source);this.pendingActions?.delete(source)};
  }
  tone(start,end,len,amp,type='sine',delay=0,music=false){
    if(!this.c||this.opts.mute)return;
    const c=this.c,t=(this.onset??c.currentTime)+delay,o=c.createOscillator(),a=c.createGain();
    o.type=type;o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
    a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(amp,t+Math.min(.02,len*.18));
    a.gain.exponentialRampToValueAtTime(.0001,t+len);
    this.transient(o,t);o.connect(a);a.connect(music?this.music:this.shotBus??this.fx);o.start(t);o.stop(t+len+.01);
  }
  noise(freq,len,amp,delay=0){
    if(!this.c||this.opts.mute)return;
    const c=this.c,t=(this.onset??c.currentTime)+delay,b=c.createBufferSource(),filter=c.createBiquadFilter(),a=c.createGain();
    b.buffer=this.buf;filter.type='lowpass';filter.frequency.value=freq;
    a.gain.setValueAtTime(amp,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);
    this.transient(b,t);b.connect(filter);filter.connect(a);a.connect(this.shotBus??this.fx);
    b.start(t,this.grain??0);b.stop(t+len);
  }
  // Coordinates are listener-relative. The active sources follow turns and movement.
  position(node,m,source){
    const dx=source.x-m.player.x,dz=source.z-m.player.z,a=m.player.yaw;
    const x=dx*Math.cos(a)+dz*Math.sin(a),z=dz*Math.cos(a)-dx*Math.sin(a);
    const y=Rex.height(source.z,source.x,source.upper)-Rex.height(m.player.z,m.player.x,m.player.upper);
    if(node.positionX){
      const t=this.c.currentTime;
      node.positionX.setTargetAtTime(x,t,.027);node.positionY.setTargetAtTime(y,t,.027);node.positionZ.setTargetAtTime(z,t,.027);
    }else node.setPosition(x,y,z);
  }
  playSample(m,source,buffer,bus,level,rate,offset,length,filterHz,pa=false){
    const c=this.c,node=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter();
    const item={source,node,gain,filter};
    node.buffer=buffer;node.playbackRate.value=rate;
    gain.gain.value=level;filter.type='lowpass';filter.frequency.value=filterHz;
    node.connect(filter);filter.connect(gain);
    if(source){
      const pan=c.createPanner();item.pan=pan;
      pan.panningModel=bus===this.voices||source.stage&&behind(m,source)?'HRTF':'equalpower';pan.refDistance=3.4;pan.rolloffFactor=.61;
      this.position(pan,m,source);gain.connect(pan);pan.connect(bus);
    }else gain.connect(bus);
    if(pa){
      const echo=c.createDelay(.3),wet=c.createGain();
      echo.delayTime.value=.13;wet.gain.value=.22;
      gain.connect(echo);echo.connect(wet);wet.connect(bus);
    }
    this.playing.add(item);
    node.onended=()=>{this.playing.delete(item)};
    if(bus===this.fx){
      const len=length/rate;
      gain.gain.setValueAtTime(level,c.currentTime);
      gain.gain.exponentialRampToValueAtTime(.0001,c.currentTime+len);
    }
    node.start(0,offset,length);
    return item;
  }
  speak(m,key,source=null){
    const clip=Array.isArray(key)?key:dialogue[key]?.[0];if(!clip||!this.c||!this.opts.voices||this.opts.mute)return;
    const stamp=++this.serial;
    this.voiceBank.then(buffer=>{
      if(!buffer||stamp!==this.serial||this.opts.mute)return;
      if(this.line&&this.playing.has(this.line))this.line.node.stop();
      this.line=this.playSample(m,source,buffer,this.voices,source?.96:.61,1,clip[0],clip[1],source?2450:3650,!source);
    });
  }
  // REX_THRESHOLD_BLEND — leave the reverb tail and beds running across
  // a doorway. The dry signal (including positional enemy cues) stays intact.
  space(m,blend){
    const c=this.c,now=c.currentTime,{mix,a,b,weight,outside}=blend;
    const wet=r=>r===2?.175:Rex.floor.outdoor(r)?.021:({3:.19,4:.3,5:.24,6:.095,7:.15}[r]??.14);
    const delay=r=>r===2?.092:Rex.floor.outdoor(r)?.15:({3:.055,4:.114,5:.068,6:.034,7:.052}[r]??.047);
    // Short return between two jambs. Fade it at both ends,
    // including on the way back and when the adjacent room is outdoors.
    const narrow=blend.gate?4*blend.u*(1-blend.u)*Math.min(1,3.6/blend.gate.width):0;
    const room=(v,hallway)=>v+(hallway-v)*narrow;
    const load=Math.max(0,(this.pressure(now)-.31)/.69),warning=now<this.warningUntil;
    this.roomWet.gain.setTargetAtTime(room(mix(wet(a),wet(b)),.196)*(1-.73*load),now,.047);
    this.roomDelay.delayTime.setTargetAtTime(room(mix(delay(a),delay(b)),.023),now,.085);
    this.feedback.gain.setTargetAtTime(room(.29-.17*outside+.17*weight(4),.15)*(1-.65*load),now,.06);
    this.guns.gain.setTargetAtTime(warning?.65:1,now,warning?.009:.076);
    if(!this.beds){
      // Generate a single loop of filtered projector ticks, not one
      // BufferSource per tick. All five gains follow the same effects bus.
      const loop=(hz,buffer)=>{
        const gain=c.createGain(),filter=c.createBiquadFilter();
        const node=buffer?c.createBufferSource():c.createOscillator();
        if(buffer){node.buffer=buffer;node.loop=true}else node.frequency.value=hz;
        filter.frequency.value=buffer?hz:260;
        node.connect(filter);filter.connect(gain);gain.gain.value=0;
        gain.connect(this.fx);node.start();return gain.gain
      };
      const reel=c.createBuffer(1,c.sampleRate,c.sampleRate),data=reel.getChannelData(0),noise=this.buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=noise[i]*Math.exp(-((i*14/data.length)%1)*24);
      this.beds=[loop(490,this.buf),loop(53),loop(114),loop(1750,reel),loop(83)];
    }
    const age=m.power?m.time-(m.powerAt??-10):-1,booth=weight(1),hall=weight(4);
    const motor=weight(5),rope=weight(2)+weight(8);
    const level=[.008+.057*outside,.033*motor+.011*weight(3),.009*rope,
      Math.min(1,Math.max(0,age-3))*(.072*booth+.025*hall),age>=.6?.012*hall+.009*motor:0];
    this.beds.forEach((param,i)=>param.setTargetAtTime(level[i],now,.104));
  }
  // REX_POWER_SEQUENCE — consume each beat once, even on a slow frame.
  powerSequence(m){
    if(!m.power)return;
    const elapsed=m.time-m.powerAt;
    const last=this.powerBeat;this.powerBeat=elapsed;
    if(this.opts.mute)return;
    if(last<.2&&elapsed>=.2){
      this.noise(2900,.068,.21);this.tone(208,83,.123,.135,'triangle');
      this.noise(2350,.092,.18,.085)
    }
    if(last<.6&&elapsed>=.6)this.noise(4700,.083,.118);
    if(last<1&&elapsed>=1){this.tone(27,82,1.34,.18,'triangle');this.noise(297,1.2,.093)}
    if(last<1.8&&elapsed>=1.8)this.noise(1550,.079,.089);
    if(last<2.5&&elapsed>=2.5)this.tone(347,289,.17,.042);
    if(last<3&&elapsed>=3)this.tone(42,118,.97,.046,'triangle')
  }

  motif(notes,step,timbre='triangle',volume=.115,music=true){
    for(const [i,n] of notes.entries())if(n){
      const f=220*2**(n/12);
      this.tone(f,f*.997,step*2.4,volume,timbre,i*step,music);
      this.tone(f/2,f/2,step*2,.045,'sine',i*step,music);
    }
  }
  howl(id){
    const d=[.74,.95,1.2][id];
    this.tone(166,344,d*.41,.23,'triangle');
    this.tone(347,85,d,.19,'triangle',d*.29);
    this.tone(112,44,d,.26,'sawtooth',d*.25);
    for(let j=0;j<8;j++)this.noise(317+j*40,.21,.24,j*.058);
  }
  lobby(){
    if(!this.c||this.c.state!=='running'||this.opts.mute||this.c.currentTime<this.next)return;
    const i=this.beat++%16;
    this.next=this.c.currentTime+.53;
    if(i%4===0){
      const f=[73.42,65.41,55,58.27][i>>2];
      this.tone(f,f*.985,3.8,.114,'triangle',0,true);this.tone(f*1.49,f*1.5,2.23,.057,'sine',0,true);
    }
    const note=[5,12,8,0,3,10,0,7,-3,5,4,0,1,8,7,0][i];
    if(note)this.motif([note],.63,'sine',.059);
  }
  transition(e,m){
    if(e.type==='clear'){
      this.motif([12,10,7,3,-2],.16,'triangle',.15);
      this.tone(82,44,1.56,.27,'sine',.56,true);this.noise(510,.7,.11,.55);
    }else if(e.type==='round'){
      this.beat=0;this.next=0;
      const root=55*2**((m.round%5)/12);
      for(const [i,rate] of [1,1.5,2,2.38].entries())this.tone(root*rate,root*rate*.98,1.12,.115,'triangle',i*.129,true);
      if(m.hounds){this.howl(2);this.howlAt=m.time+5}
      else if(m.premiere)this.motif([-5,2,7,8,7,2],.19,'sawtooth',.061);
      else this.motif([-9,-2,3,2],.145,'triangle',.13);
    }else if(e.type==='end'){
      const final=e.status==='escaped'?[65,82,98,131]:[98,87,73,49];
      final.forEach((f,i)=>{
        this.tone(f,f*.992,2.3,.179,'triangle',i*.68,true);
        this.tone(f*3,f*2.971,1.91,.074,'sine',i*.68,true);
      });
      this.noise(670,.95,.21,2.19);
      this.motif(e.status==='escaped'?[3,7,10,12,15,19,15,24]:[10,9,5,3,-2,-3,-9,-14],.32,'triangle',.195);
    }
  }
  pressSound(id,level){
    const [pitch,,len,wave,...notes]=voices[id];
    const root=pitch*2**(Math.round(Math.log2(350/pitch))+level/12);
    const beat=.076+len*.26;
    // The motif grows from three to five notes across the three upgrades.
    [0,...notes,24].slice(0,level+2).forEach((semitones,i)=>{
      const hz=root*2**(semitones/12);
      this.tone(hz,hz*1.004,beat*2.9,wave==='square'?.053:.12,wave,i*beat);
    });
    this.tone(root/2,root/4,.45,.13,'sine');
    this.noise(2800,.13,.086);
  }
  overtone(e){
    const [from,to,duration,wave,...steps]=voices[e.id];
    const ratio=2**((e.level-1)*2/12);
    const gain=wave==='square'?.047:from<220?.167:.096;
    this.tone(from*ratio,to*ratio,duration,gain,wave,.012);
    if(e.level>=2){
      const interval=steps[(e.turn-1)%e.level];
      const hz=from*2**(interval/12);
      this.tone(hz,hz*(e.level===3?1.5:.75),duration*.76,.054,'sine',.018+duration*.19);
    }
    if(e.id===19||e.id===27)this.noise(670,.125,.14,.064);
  }
  // A distinct pulse, timbre, room tail and mechanical accent per fictional prop.
  blast(e){
    const {id}=e, [pitch,tail,cut,voice,shine]=reelAudio[id]??stockAudio[id];
    const cycle=Rex.gear?.[id]?.cycle;
    // Keep the front edge even when the room is busy. The low pressure
    // component follows the size of the body, not a common 101 Hz drone.
    const [snap,bass,body,standalone]=actionAudio[id]??[
      Math.min(.06,.021+tail*.12),Math.min(178,56+pitch*.31),Math.min(.235,.105+tail*.32),
      Math.min(.24,tail*.39)];
    const lock=Rex.ShotMotion?.actionAt(id)??standalone;
    const busy=this.transients?.size>=28;
    const length=busy?tail*.69:tail;
    const drive=e.stroke?.drive??1,attack=.74+.26*drive;
    this.noise(cut*attack,snap,.47*attack);
    this.noise(cut*.46,length,busy?.21:.31);
    this.tone(pitch*(1.14-.14*drive),Math.max(30,pitch*.24),length,.18,voice);
    this.tone(bass,Math.max(28,bass*.38),length*.82,body*attack);
    // The first click is the slide travelling back. An empty pistol
    // stays open. A manual action has its own two, much later, stops.
    this.mechanical=true;
    this.tone(shine,shine*.67,Math.min(.059,snap*1.15),.092,'triangle',lock);
    if(cycle&&!e.last){
      const [back,forward]=cycle;
      this.noise(cut*.77,.102,.21,back);
      this.noise(cut*1.72,.052,.22,forward);
      this.tone(shine*1.46,shine*.52,.064,.113,'triangle',forward);
    }else if(!cycle&&id>=18){
      this.noise(shine*4.2,.029,.143,lock);
      if(id===18&&!e.last)this.noise(4210,.029,.16,.077);
      if(id===38)this.tone(2350,1940,.035,.065,'sine',lock+.003);
    }
    this.mechanical=false;
    if(!busy&&reelAudio[id]&&pitch<120)this.noise(cut*.36,tail*.58,.096,tail*.39);
    if(e.id===4||e.id===6||e.id===7)this.tone(shine*.57,shine,tail*.94,.057,'sine',.027);
    if(e.id===0&&e.plus)this.tone(e.turn%2?392:587,134,.131,.134,'triangle');
    if(e.id===9)this.tone(329,128,.31,.092,'triangle',.28);
    if(e.id===13)for(const n of [220,329,664])this.tone(n,n*.989,.98,.082);
    if(e.id===14){this.tone(344,676,.18,.154,'triangle');this.tone(666,221,.34,.12,'triangle',.124)}
    if(e.id===15){this.noise(280,.53,.95);this.tone(89,28,.52,.33)}
    if(e.id===16)this.tone(103,560,.24,.17);
    if(e.id===17)this.motif([12,7,15],.076,'sine',.073,false);
    if(e.plus)this.overtone(e);
    if(e.special&&e.id!==10){
      const [from,to,len]=voices[e.id];
      this.tone(to*1.5,from,Math.min(.15,len*1.3),.089,'sine',.028);
    }
    if(e.heat)this.tone(102+e.heat*240,75,.11,.107*e.heat,'triangle');
    if(e.id===10){
      this.tone(1800,e.swarm?2520:880,.072,.116,'sine');
      if(e.swarm)for(const [i,hz] of [659,880,1318].entries())
        this.tone(hz,hz*1.12,.084,e.level===3?.102:.066,'sine',i*.035);
    }
  }
  ambience(m){
    if(this.opts.mute){this.step=Math.floor(m.stride/Math.PI);return}
    const c=this.c,now=c.currentTime;
    if(now<this.scanAt)return;
    this.scanAt=now+.035;const blend=Rex.floor.threshold(m);this.space(m,blend);
    const duck=this.opts.voices>0&&this.line&&this.playing.has(this.line);
    const specialRound=m.interlude;
    this.bus.gain.setTargetAtTime(specialRound||m.onAir?.001:m.recovery?.06:duck?.32:.76,now,.12);
    if(m.player.hp<=35&&now>=this.heartAt){
      this.heartAt=now+(m.recovery?.48+(1-m.recovery/Rex.revivalTime)*.33:.64);
      this.tone(92,42,.176,.34);this.tone(77,40,.15,.27,'sine',.185);
    }
    if(m.recovery)return;
    if(m.time>=this.whisperAt&&m.enemies.length&&!m.silent&&!duck&&!m.hounds){
      this.whisperAt=m.time+11+Math.random()*9;
      const source=m.enemies[Math.floor(Math.random()*m.enemies.length)];
      this.playSample(m,source,this.buf,this.fx,.23,.64,.03,.97,2300);
      if(Math.random()>.5){
        // A distant cry, with a drifting second voice.
        for(const detune of [1,1.032]){
          this.tone(290,617*detune,.47,.026,'sawtooth');
          this.tone(618*detune,139,1.46,.032,'triangle',.28);
        }
      }else{
        // Breath through the ventilation grilles follows the off-screen source.
        for(let i=0;i<4;i++){
          this.noise(1800+i*720,.38,.031,.18*i);
          this.tone(440-i*37,260,.24,.012,'triangle',i*.21);
        }
      }
    }
    if(m.hounds&&!m.countdown&&m.time>this.howlAt){
      this.howlAt=m.time+4+Math.random()*2;this.howl(Math.floor(Math.random()*3));
    }
    for(const sound of this.playing)if(sound.pan)this.position(sound.pan,m,sound.source);
    const step=Math.floor((m.stride||0)/Math.PI);
    if(step!==this.step){
      this.step=step;
      const [freq,amp,pitch,len]=footsteps[blend.material];
      this.noise(freq,len,amp);this.tone(pitch,42,len*.73,.065,'triangle');
      if(blend.material==='metal')this.tone(412,337,.15,.019);
    }
    if(!m.effects.freeze)for(const e of m.enemies){
      if(!e.inside||Rex.dist(m.player,e)>15)continue;
      const beat=Math.floor(e.walk/(e.type===3?2.1:3.14));
      // The attack owns its own contacts. Never replay its final step on
      // returning to the ambient loop, even after muting or a long frame.
      if(e.stage!=='walk'||m.projected(e)||e.heard===undefined){e.heard=beat;continue}
      if(beat===e.heard)continue;e.heard=beat;
      // Keep four positions free for footsteps behind the listener.
      const rear=behind(m,e);
      if(this.playing.size>=(rear?14:10))continue;
      if(rear)this.warningUntil=Math.max(this.warningUntil||0,now+.17);
      const clear=m.clear(m.player,e);
      if(e.crawl){
        this.playSample(m,e,this.buf,this.fx,clear?.21:.09,.49,.18,.46,1550);
        continue;
      }
      this.playSample(m,e,this.buf,this.fx,clear?.34:.17,e.type===3?1.43:.83,Math.random()*.48,.21,clear?1050:360);
    }

  }
  // Sixteen bars, one beat every 400 ms. Derive the playhead from the match
  // clock so pausing or changing the sound options never queues an extra bar.
  musicBox(m){
    const i=Math.min(47,Math.floor((19.2-m.encoreLeft)*2.5+1e-5));
    if(this.waltzBeat===i)return;
    this.waltzBeat=i;
    const melody=[12,15,19,22,20,19,17,12,15,14,10,7,8,12,15,19,17,15,14,11,7,12,0,7,
      24,22,19,20,19,15,17,20,24,23,19,14,15,12,8,11,14,17,15,14,11,12,0,0];
    const bass=[-12,-4,-7,-5,-4,-7,-5,-12,-12,-4,-7,-5,-4,-5,-5,-12][Math.floor(i/3)];
    const hz=n=>220*2**(n/12);
    if(i%3===0)this.tone(hz(bass),hz(bass)*.99,1.17,.158,'triangle',0,true);
    else for(const n of [bass+12,bass+19])this.tone(hz(n),hz(n),.29,.051,'sine',0,true);
    if(melody[i]){
      const f=hz(melody[i]);
      this.tone(f,f*.997,.88,.16,'sine',0,true);
      this.tone(f*2.004,f*2,.32,.041,'triangle',.017,true);
    }
  }
  loadSound(e){
    const {id,level,step,empty}=e;
    const action=e.action??['grip','release','seat','rack','close'][step];
    const pitch=voices[id][0];
    if(action==='shell'){
      // One short stop per actual shell, even in the largest tube with Fizz.
      this.noise(3730,.024,.19);
      this.tone(pitch*3.2,pitch,.029,.074,'triangle');
      return;
    }
    if(action==='grip'||action==='check'||action==='ready'||action==='gripLid'){
      this.noise(action==='ready'?880:1530,.074,.092);
    }else if(action==='release'){
      this.noise(empty?5260:1860,.089,empty?.21:.145);
      this.tone(pitch*1.24,167,.048,.084,'triangle');
    }else if(action==='seat'){
      this.noise(id===33?4600:2870,.069,.26);
      this.tone(pitch,92,.078,.134,'triangle');
    }else if(action==='openLid'||action==='closeLid'){
      this.noise(3040,.121,.23);
      this.tone(action==='openLid'?630:342,98,.096,.13,'triangle');
    }else{
      this.noise(action==='rack'?2900:5780,action==='rack'?.105:.05,.214);
      this.tone(pitch*1.58,213,.061,.087,'triangle');
    }
    const accent=({33:1820,23:980,38:650,43:365,18:1380})[id];
    if(accent&&['release','openLid','seat','gripLid'].includes(action)){
      this.tone(accent,accent*.51,.043,.084,'triangle');
      if(id===43||id===38)this.noise(accent*3,.062,.12,.026);
    }
    if(id<18&&action==='seat'){
      const hz=reelAudio[id]?.[4]??pitch;
      this.tone(hz*.55,hz,.084,.062,'sine');
    }
    if(level&&step===4){
      const [hz,,len,wave,...notes]=voices[id];
      this.tone(hz,hz*2**(notes[level-1]/12),len+.05,.069,wave,.032);
    }
  }
  pressure(now){
    return Math.max(0,(this.fireLoad||0)-2*Math.max(0,now-(this.lastBlast??now)));
  }
  cue(e,m){
    if(e.type==='switch'){
      this.clock=this.loadClock=null;
      if(this.pendingActions){
        for(const [source,at] of this.pendingActions)if(at>this.c.currentTime)source.stop();
        this.pendingActions.clear();
      }
    }
    if(this.c&&(e.type==='sprint'||e.type==='land'||e.type==='breach'))this.warningUntil=this.c.currentTime+.34;
    if(!this.c||!Number.isFinite(e.at)||!['shot','impact','loadBeat'].includes(e.type))return this.playCue(e,m);
    // Several simulation steps can arrive together. Give all layers the
    // same onset, preserve their spacing and never queue beyond one frame.
    // A hit is stamped at the end of its simulation tick, whereas
    // the next shot can be backdated to the start of that tick. Even
    // a delayed hit must never advance the shot or reload clock.
    const loading=e.type==='loadBeat';
    const previous=loading&&e.step!==0?this.loadClock:this.clock;
    const now=this.c.currentTime,dt=e.at-previous?.at;
    this.onset=dt>=0&&dt<.26?Math.max(now,Math.min(now+.13,previous.when+dt)):now;
    if(loading)this.loadClock={at:e.at,when:this.onset};
    if(e.type==='shot'){
      this.clock={at:e.at,when:this.onset};
      this.fireLoad=Math.min(1,this.pressure(this.onset)+.31);
      this.lastBlast=this.onset;
      this.shotBus=e.id===0&&e.plus&&this.dual?this.dual[e.left?0:1]:this.guns;
      this.grain=((e.serial||0)*.073)%.44;
    }
    this.mechanical=e.type==='loadBeat';
    try{this.playCue(e,m)}
    finally{this.shotBus=this.onset=this.grain=undefined;this.mechanical=false}
  }
  playCue(e,m){
    this.transition(e,m);
    const chime=(ns)=>ns.forEach((v,i)=>this.tone(v,v*1.005,.48,.18,'triangle',i*.09));
    switch(e.type){
      case 'fallen':this.heartAt=0;this.noise(390,.75,.34);this.tone(370,41,1.51,.21,'triangle');break;
      case 'revive':this.tone(98,389,.47,.17,'triangle');this.motif([5,8,12,17],.115);break;
      case 'popcorn':
        if(m.room===6)for(let i=0;i<5;i++){
          this.tone(173+i*33,560+i*61,.073,.103,'sine',.104*i);
          this.noise(2200,.081,.071,.104*i);
        }break;
      case 'ring':
        for(const d of [0,.44])for(let i=0;i<5;i++){
          this.tone(903,882,.114,.061,'triangle',d+.048*i);
          this.tone(1244,1228,.095,.043,'sine',d+.048*i);
        }break;
      case 'encore':this.waltzBeat=-1;this.next=0;break;
      case 'storm':
        this.noise(5600,.36,.39);this.noise(286,2.2,.66,.12);
        this.tone(93,26,1.83,.39,'triangle',.21);this.noise(196,1.61,.49,.55);break;
      case 'outage':
        this.noise(5400,.18,.17);this.tone(154,27,.62,.09,'sawtooth');
        this.noise(2870,.09,.13,.78);this.tone(58,113,.36,.078,'triangle',.79);break;
      case 'tedBox':
        for(let i=0;i<3;i++){
          this.tone(400+i*65,766,.19,.13,'triangle',i*.45);
          this.tone(760,248,.34,.13,'triangle',.16+i*.45);
        }
        this.noise(960,.54,.42,1.54);break;
      case 'packReady':
        this.pressSound(e.id,e.level);break;
      case 'pulse':
        if(this.transients?.size>=36)break;
        if(e.id===25||e.id===27){
          this.tone(e.id===25?287:147,58,.24,.23,'sine');
          this.noise(e.id===25?3200:790,.18,.18,.025);break;
        }
        if(e.explosion){
          this.tone(143,34,.36,.32,'sine',.028);this.noise(1140,.26,.33,.035);
          this.tone(338,85,.154,.105,'triangle',.064);break;
        }
        if(e.id===4){
          for(const [i,hz] of [1760,1318,988].entries())this.tone(hz,hz*.98,.16,.08,'sine',i*.043);
          break;
        }
        if(e.id===1){
          this.tone(112,28,.52,.54);this.noise(1640,.39,.51);
          for(let i=0;i<6;i++)this.noise(4300-i*350,.052,.22,i*.052);
          break;
        }
        this.noise(e.id===16?2730:800,.4,.38);this.tone(210,39,.33,.19);break;
      case 'arc':
        if(this.transients?.size>=32)break;
        if(e.id===17)this.tone(726,277,.19,.082,'triangle');
        if(e.id===22)this.tone(1160,252,.112,.07,'triangle');
        break;
      case 'shot':{
        this.blast(e);
        if([15,16,17].includes(e.id)||this.transients?.size>=28)break;
        // One surface response per fan, even when several pellets meet the same wall.
        const material=e.ends?.find(q=>q.surface)?.surface;
        if(material==='metal')this.tone(1980,860,.19,.062,'triangle',.029);
        if(material==='wood')this.noise(610,.103,.139,.031);
        if(material==='plaster'||material==='concrete')this.noise(material==='concrete'?1820:3120,.115,.08,.028);
        if(material==='snow')this.noise(774,.12,.063,.024);
        if(material==='ice')this.tone(3370,2240,.14,.055,'triangle',.028);
        if(material==='glass')for(const i of [0,1,2])this.tone(2530+i*941,1710+i*723,.117,.035,'sine',.024+i*.026);
        break;
      }
      case 'impact':{
          this.noise(e.crit?5200:1700,.09,.19);
          this.tone(e.crit?1460:570,e.crit?910:220,.095,.1,'sine',.036);
          if(e.lethal)this.tone(e.crit?1840:850,460,.13,.081,'triangle',.061);
        }
        break;
      case 'hurt':this.noise(1000,.55,.5);this.tone(176,41,.55,.32);break;
      case 'buy':if(e.kind==='music'){if(this.opts.trackMode==='reel')this.syncTrack(m,true);break}
        if(e.kind==='trap'){
          this.noise(1630,.41,.24);
          this.motif(e.id?[14,12,7,5,2]:[3,7,10,15],.15);
          if(e.id)this.tone(435,54,1.28,.11,'triangle');
        }else if(e.kind==='phone'){
          this.noise(4400,.13,.23);this.tone(426,426,.22,.055);
          this.noise(3400,.78,.046,.18);
        }else if(e.kind==='box'&&e.received){
          this.noise(3700,.09,.17);this.tone(voices[e.weapon][0],156,.17,.12,'triangle',.06);
          this.noise(1090,.17,.1,.15);
        }else if(e.kind==='box'){
          this.noise(660,.42,.33);this.tone(126,256,.39,.096,'triangle');
          for(let j=0,time=.12;j<17;j++,time+=.075+.012*j){
            this.tone(330*2**((j*7%14)/12),200,.096,.083,'triangle',time);
            this.noise(3700,.047,.093,time);
          }
        }else if(e.kind==='door'){
          const i=e.source.i;
          if(this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,.29,.81,.05,i===5?.46:.26,i===5?4250:1240);
          this.tone(i===2||i===5?84:149,55,.34,.174,'triangle');
          if([3,9,16].includes(i))this.tone(687,542,.28,.038,'sine',.07);
          if(i===8)this.noise(530,.82,.09)
        }else if(e.kind==='power'){
          this.powerBeat=-1;this.noise(1210,.137,.32);this.tone(135,44,.28,.212,'triangle');
        }else if(e.kind==='wall'){
          this.noise(2310,.096,.14);this.tone(224+e.id*4,79,.137,.126,'triangle');
          this.noise(1450,.11,.126,.106)
        }
        else if(e.kind==='upgrade'){
          this.motif([3,7,10,15,14,10,7,12,15,19,22,24],.184,'triangle',.174,false);
          for(let i=0;i<12;i++){
            this.noise(920+i*105,.109,.16,.18*i);
            this.tone(108+i*16,67,.155,.082,'square',.18*i);
          }
          this.tone(120,694,1.84,.063,'sine',.4);
        }
        else if(e.kind==='perk'){
          this.noise(6500,.54,.085);
          this.tone(1230,1980,.11,.1,'sine',.23);this.noise(9300,.56,.096,.22);
          this.tone(715,510,.095,.069,'triangle',.85);
          const tunes=[[3,7,10,7,15,10,12,15],[7,11,14,11,12,16,19,14],[2,6,9,14,9,14,18,21],[-2,3,7,3,-2,7,10,15],[12,16,19,24,21,19,16,12]];
          this.motif(tunes[e.id],[.134,.179,.098,.185,.112][e.id],['triangle','sine','square','triangle','sine'][e.id],e.id===2?.054:.114);
          for(let j=0;j<3;j++)this.tone(290+j*25,140,.14,.09,'sine',.31+j*.163);
        }
        else chime([311,466,622]);break;
      case 'round':this.tone(138,38,2,.39,'triangle');this.tone(173,40,2.5,.17,'triangle',.21);break;
      case 'dry':this.noise(4210,.027,.12);this.tone(voices[e.id][0],101,.048,.065,'triangle');break;
      case 'offerReady':{
        const [hz,,,wave,...steps]=voices[e.id];
        this.tone(hz,hz*2,.16,.085,wave);this.motif([0,...steps],.093,'sine',.105,false);
        break;
      }
      case 'ding':case 'drop':case 'clear':chime([440,659,880]);break;
      case 'casing':{
        if(this.transients?.size>=24||this.c?.currentTime<this.warningUntil)break;
        const soft=e.material==='snow'||e.material==='carpet',shell=Rex.gear[e.id].family===3;
        this.noise(soft?770:shell?1850:4180,.036,soft?.029:.045);
        if(!soft)this.tone(shell?960:e.material==='metal'?3700:2470,1470,.068,.03,'sine');
        break;
      }
      case 'switch':{
        const duration=e.duration??.24;
        if(e.interrupted)this.noise(710,.085,.17);
        this.noise(1830+voices[e.id??18][0],duration*.65,.16);
        this.noise(4920,.054,.16,duration*.51);
        this.tone(296,136,.056,.08,'triangle',duration*.6);
        break;
      }
      case 'loadBeat':this.loadSound(e);break;
      case 'breach':
        if(this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,.73,.67,.1,.47,3460);
        break;
      case 'knock':
        if(e.source){
          if((e.board>0||e.frame)&&this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,e.frame?.32:.51,.73,.08,e.frame?.18:.33,1180);
        }else{this.noise(1630,.114,.29);this.tone(178,63,.17,.169,'triangle')}
        break;
      case 'sprintStep':
        if(this.c&&!this.opts.mute&&this.playing.size<16){
          const clear=m.clear(m.player,e.source,true);
          this.playSample(m,e.source,this.buf,this.fx,clear?.37:.13,e.foot%2?.91:.82,.12,.15,clear?1280:430);
        }
        break;
      case 'land':
        if(this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,.55,.65,.1,.27,680);
        break;
      case 'sprint':{
        const ted=e.source.type===3;
        if(this.c&&!this.opts.mute)this.playSample(m,e.source,this.buf,this.fx,ted?.44:.23,ted?.33:.5,0,.51,ted?1170:2100);
        if(ted){this.tone(164,64,.42,.16,'triangle');this.tone(123,49,.32,.18,'sawtooth',.27)}
        else this.tone(76,250,.62,.12,'sawtooth');
        break;
      }
      case 'arrive':
        if(this.c&&!this.opts.mute&&!m.boards[e.source.entry.id]){
          const w=e.source.entry;
          this.playSample(m,{x:w.x+w.dx*.7,z:w.z+w.dz*.7},this.buf,this.fx,.52,.63,.12,.39,1510);
        }
        if(e.typeId===3){
          this.tone(127,332,.29,.21,'triangle');this.tone(332,86,.67,.24,'triangle',.26);this.noise(520,.94,.24);
        }else{this.tone([108,178,152][e.typeId],52,.94,.12,'triangle');this.noise(390,1,.21)}
        break;
      case 'end':if(e.status==='escaped')chime([261,330,392,523]);else this.tone(180,29,2,.35,'triangle');break;
    }
  }
  tick(m){
    if(!this.c)return;
    this.powerSequence(m);this.ambience(m);
    if(m.recovery)return;
    if(m.onAir){this.musicBox(m);return}
    if(this.c.currentTime<this.next||m.silent&&m.countdown===0)return;
    if(m.hounds&&!m.countdown){
      const n=this.beat++%16;
      this.next=this.c.currentTime+.153;
      if(!(n%2))this.tone(93,36,.22,.33,'sine',0,true);
      const melody=[55,55,82,55,58,55,73,65];
      const f=melody[n%8];this.tone(f,f*.98,.21,.09,'sawtooth',0,true);
      if(n%4===3)this.tone(f*4,f*2,.24,.11,'triangle',0,true);
      return;
    }
    if(this.external)return;
    const i=this.beat++%32,b=m.song?.171:.35;
    this.next=this.c.currentTime+b;
    if(i%4===0)this.tone(69,59,2,.12,'sine',0,true);
    if(i%8===0)this.tone(138,139,3,.066,'triangle',0,true);
    if(i%4===2)this.tone(70,31,.32,.17,'sine',0,true);
    if(m.song||i%4===0){
      const f=[220,261.63,329.6,311.1,220,207.65,164.81,196][m.song?i%8:i>>2];
      this.tone(f,f*.995,m.song?.38:1.8,.084,'triangle',0,true);this.tone(f*1.5,f*1.51,.51,.044,'sine',.055,true)
    }
  }
}
Rex.Sound=Sound;
})();
