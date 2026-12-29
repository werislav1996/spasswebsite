import {spannen104} from './arms-spirale104.js'
import {fuehrung99,griff99} from './arms-bewegung99.js'
import {bewegung111,nachgreifen111,bogenhaltung111,bogenarm111,ausrichten111} from './arms-bewegung111.js'
import {magazin94} from './arms-magazin94.js'
import {griff95} from './arms-paar95.js'
import {paarabstand78,paarablage78} from './arms-paar78.js'
import {ziehzeit,ablegen77,bildrand77} from './wechsel77.js'
import {vorschub71} from './arms-zufuhr71.js'
import {nachsetzen66} from './arms-zufuhr66.js'
import {pruefpose142,pruefhand142} from './arms-pruefung142.js'
import {spritzBild52} from './spritzer-modell52.js'
import {pose89} from './arms-mechanik89.js'
import {poseFeld53} from './arms-feld53.js'
import {gurtzug142} from './arms-142-pose.js'
import {ladebild57} from './arms-ladestand57.js'
import {zubringer62} from './arms-serie.js'
import {feldpose138,feldhand138} from './arms-feld138.js'
import {doppel128} from './arms-128-daten.js'
import {zubehoerBild} from './arms-zubehoer33.js'
import {kitSchale,kitPose,kitHand} from './arms-kitpose29d.js'
import {poseFrei32,handFrei32} from './arms-frei32.js'
import {kitStufe} from './werkstatt-kits.js'
import {ausbalancieren,fuehren} from './arms-fuehrung.js'
import {hauptgriff100} from './arms-100-pose.js'
import {handlich} from './arms-100-daten.js'
import {ladebogen} from './arms-magazine.js'
import {vorderbau} from './arms-vorderschaft.js'
import {pose29b} from './arms-29b.js'
import {pose29c} from './arms-29c.js'
import {poseMG29} from './arms-mg29.js'
import {poseKurz29} from './arms-kurz29.js'
import {poseMP29,handMP29} from './arms-mp29.js'
import {ist29a,kurz29a,mp29a} from './werkstatt-29a.js'
import {rahmenWahl} from './arms-gehaeuse.js'
import {pumpVersatz,imHeck} from './arms-rahmen.js'
import {laufspitze} from './muendungsbild.js';
import {magazinpose} from './magazin-abwurf.js';
import {auswurfpose} from './auswurf.js';
import {handarbeit,aermel,heckhaltung} from './arms-haende.js';
import {hatImpuls,rueckstoss63,schulter63} from './arms-gesten63.js';
import {ladeblick} from './arms-ladeblick.js';
import {bewegungen63,wechsel63,pose63,hand63} from './arms-arsenal63-pose.js';
import {einzelhub} from './arms-zeit.js';
import {unterPose,unterHand,unterGriff} from './arms-unterlauf.js';
import {trommelWechsel} from './arms-trommel.js';
import {behalten,menge,zeigeLadung,markiereErsatz} from './arms-ladung.js';
import {auflegen} from './arms-werkstatt.js';
import {schildVorschau} from './werkstatt-schild.js';
import {bewegungen,bewegteSerie,serienHand,sonderWechsel} from './arms-serienpose.js';
import {einrichten,fernblick,optikWechsel} from './arms-optik.js';
import {mp43Abstand,laufDelta,aufsatzLaenge} from './arms-punkte.js';
import {laufBild} from './arms-lauf.js';
import {schlittenBild} from './arms-schlitten.js';
import {seitenlage,anker,ladespur,ausgabePose,ausgabeHands} from './arms-haltung.js';
import {usasTrommel,istTrommel,canPair,capacity,traeger} from './ausruestung.js';
import {ausstatten,stuetzhand} from './arms-anbau.js';
import {book,mastered} from './bilanz.js';
import {anschlag,pruefmarke,current,GUNS,muzzle,weaponView,weaponSpec,variantFor,profilwert,heatAt,makeGun,createWeapons} from './weapons.js';
import {PI,bake,group,plateLight,glove,sleeve,join,brass,coal,cyl,box} from './arms-mesh.js';
import {toolPose,toolHands} from './arms-sonder.js';
import {firearm} from './arms-models.js';
import {props,act} from './arms-actions.js';
import {workPose,workHands} from './arms-work.js';

const T=globalThis.THREE;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const tmp=V(),attach=V(),elbow=V(),wrist=V(),q=new T.Quaternion(),basis=new T.Quaternion(),angles=new T.Euler();
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t));
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const mix=(a,b,u)=>a+(b-a)*u;
const peakTime={
  g18:.104,b93:.117,shield:.192,p90:.127,vector:.118,mp7:.109,bizon:.168,
  carbine:.155,scar:.203,g36c:.159,vss:.173,rifle:.18,
  aa12:.187,m60:.207,mg42:.148,harpoon:.214,bow:.122,rivet:.211,flare:.163,
  quad:.17,gatling:.145,eagle:.133,rotation:.153,mp5:.223,uzi:.102,sg550:.214,akm:.176,m82:.123,gl:.243,rocket:.19,taser:.21,mp:.17,revolver:.19,lmg:.228,compact:.134,fern:.146,flamer:.144,nail:.105,double:.128};

export function recoil(id,t){
  if(t<0)return 0;
  const spec=GUNS[id],u=t/spec.settle;
  if(u>=1)return 0;
  if(hatImpuls(id))return rueckstoss63(id,u);
  if(id==='pistol'||id==='dual')return .69*ramp(t,0,.016)+.31*ramp(t,.016,.045)-.871*ramp(t,.045,.095)-.129*ramp(t,.095,.17);
  const peak=peakTime[id]??.14;
  const kick=ramp(u,0,peak)*(1-ramp(u,peak,1))*(1-.14*Math.sin(PI*u));
  // Die schwere Gruppe federt nach. Ein kurzer Verschluss beruhigt sich
  // früher. Alle Profile enden bei der unveränderten Beruhigungszeit.
  const nachlauf=id==='m82'||id==='eagle'||id==='scar'||id==='m60'?.19:
    id==='akm'||id==='lmg'||id==='fern'||id==='rotation'?.09:id==='uzi'||id==='mp5'?-.12:0;
  return kick*(1+nachlauf*ramp(u,peak,.56));
}
// Hub in mm, Ende der Rückführung in Sekunden, Verschlussfang.
// Sonderantriebe (Hebel, Rollen, Rücklauf und Kipplauf) behalten ihre Achsen.
const schloss={
  p08:[30,.094,true],m1911:[35,.084,true],m92:[38,.077,true],p210:[36,.092,true],hs10:[64,.148,false],benelli:[68,.136,true],garand:[71,.175,true],
  ppsh:[47,.061,false],thompson:[52,.079,false],mp40:[53,.102,false],mac10:[28,.051,false],vz61:[32,.066,false],
  fal:[64,.101,false],an94:[43,.082,false],stg44:[55,.106,false],wa2000:[66,.132,false],g3:[61,.098,false],sg553:[46,.079,false],
  mg34:[54,.069,false],m1919:[73,.118,false],lewis:[64,.101,false],chauchat:[81,.198,false],bren:[63,.108,false],
  dp27:[59,.099,false],m1918:[67,.129,false],mag58:[61,.075,false],rpd:[52,.084,false],
  s18:[80,.217,false],sw500:[0,0,false],fmg9:[29,.062,true],mp9:[31,.051,true],svd:[71,.127,false],
  m14ebr:[63,.093,false],g28:[58,.11,true],sg550sn:[61,.114,true],c96:[41,.097,false],pkm:[76,.083,false],
  pistol:[37,.079,true],compact:[29,.067,true],g18:[32,.058,true],b93:[35,.049,true],shield:[31,.09,true],
  mp:[38,.061,false],mp5:[45,.067,false],uzi:[34,.045,false],vector:[29,.047,true],
  mp7:[32,.053,true],p90:[36,.058,false],bizon:[43,.068,false],
  carbine:[45,.091,true],sg550:[49,.082,true],akm:[52,.089,false],scar:[59,.109,true],
  aug:[46,.073,true],famas:[43,.064,false],g36c:[47,.075,true],vss:[51,.107,false],
  aa12:[68,.144,true],spas:[73,.154,true],lmg:[54,.077,false],m60:[62,.099,false],mg42:[57,.044,false]
};
const standardHub=[45,.079,false];
// Der jüngste Impuls behält seine Spitze. Die Reste früherer Schüsse
// gehen mit stetig abnehmendem Gewicht in die Schulterbewegung ein.
function begrenzt(wert){
  const rest=Math.max(0,wert-1);
  return Math.min(1,wert)+rest/(1+rest*1.8);
}
function track(g,parent,x,y,z,rx=0,ry=0,rz=0,f=1){
  if(f<=0)return;
  // Hand und Modell sind Geschwister unter der Handkamera. Erst beide
  // Kontaktpunkte in denselben Raum bringen, dann auf dem freien Weg mischen.
  attach.set(x,y,z).applyMatrix4(parent.matrixWorld);
  g.position.lerp(attach,f);
  parent.getWorldQuaternion(basis);
  q.setFromEuler(angles.set(rx,ry,rz,'YXZ')).premultiply(basis);
  g.quaternion.slerp(q,f);
}
function kammergriff(hand,a,rx,ry,rz,f){
  if(a.id==='fern')return track(hand,a.bolt,70,-25,19,rx,ry,rz,f);
  track(hand,a.bolt,57,-16,15,rx,ry,rz,f);
  if(a.id==='rifle'&&a.magHome===a.magHinten&&f>0&&f<1){
    // Am Heckschacht führt die direkte Linie durch das Magazin. Beim
    // Umgreifen nach aussen und oben ausholen, beide Griffe beibehalten.
    hand.position.addScaledVector(tmp.set(52,28,0).applyQuaternion(a.body.quaternion),4*f*(1-f));
  }
}
// Jede Prüfung hat zwei eigene Ansichten. Die erste legt den zu prüfenden
// Beschlag frei, die zweite folgt der Hand beim Prüfen und Zurücksetzen.
// Griffpositionen in mm, Neigung, Schwenk und Rollwinkel in Radiant.
const carry={quad:[162,.48,.28],gatling:[166,.56,-.45],
  eagle:[86,.358,-.413],sechser:[101,.353,-.51],rotation:[119,.44,.546],
  mp5:[75,.282,.42],uzi:[59,.221,-.23],sg550:[117,.465,.56],akm:[99,.488,.54],
  m82:[148,.52,.63],gl:[96,.295,-.45],rocket:[144,.548,.29],taser:[48,.29,-.14],
  pistol:[54,.21,-.34],dual:[94,.09,-.22],compact:[45,.28,-.48],revolver:[79,.25,.5],
  mp:[59,.23,.31],carbine:[86,.34,.58],lmg:[121,.51,.29],rifle:[114,.46,.54],
  lever:[81,.36,.66],pump:[102,.42,-.31],double:[92,.48,-.42],fern:[136,.49,.71],
  bow:[29,.075,-.86],nail:[68,.22,-.62],bar:[89,-.37,.77],flare:[51,.24,.42],
  rivet:[109,.4,.17],shield:[31,.2,.16],flamer:[106,.42,-.47]
};
const poses={
  quad:[[159,-89,-735,.128,1.203,.06],[152,-85,-773,.091,2.35,-.36]],
  gatling:[[187,-61,-605,.19,1.126,.075],[210,-67,-790,.061,1.91,-.397]],
  fern:[[209,-39,-752,.137,1.235,.02],[134,-67,-664,.212,.86,.55]],
  flamer:[[137,-19,-531,.157,1.184,-.09],[107,31,-503,.057,.74,-.66]],
  eagle:[[99,-11,-302,.137,1.22,-.05],[123,13,-331,-.143,.94,.513]],
  sechser:[[128,-41,-542,.172,1.18,-.03],[82,-12,-519,.145,.681,.57]],
  rotation:[[158,-34,-615,.158,1.277,.12],[131,-14,-549,.124,.826,-.534]],
  mp5:[[112,-27,-411,.128,1.265,.045],[88,15,-432,-.08,.88,-.55]],
  uzi:[[79,18,-338,.13,1.209,.08],[94,14,-302,.028,.88,.57]],
  sg550:[[134,-19,-598,.143,1.187,.066],[94,-38,-574,.168,.887,.55]],
  akm:[[123,-4,-568,.13,1.28,-.1],[147,14,-553,.09,1.02,-.633]],
  m82:[[219,-43,-757,.145,1.266,.05],[101,-89,-678,.239,.902,.59]],
  gl:[[85,-19,-506,.175,1.198,.05],[130,20,-493,.08,.949,-.523]],
  rocket:[[136,-41,-634,.141,1.251,.07],[101,9,-603,.019,1.03,-.661]],
  taser:[[64,-15,-237,.173,1.15,.27],[59,4,-265,.05,.91,-.46]],
  pistol:[[82,-16,-252,.11,1.22,-.08],[90,-24,-267,.03,.82,.63]],
  mp:[[93,6,-389,.14,1.18,.06],[97,24,-414,-.09,.94,-.54]],
  bow:[[48,-96,-478,.29,.28,.27],[77,-76,-502,.23,.49,.64]],
  revolver:[[109,-22,-291,.16,1.21,.13],[89,-13,-285,.06,.57,.86]],
  rifle:[[93,-57,-529,.15,1.21,.04],[86,-75,-482,.21,.96,.49]],
  pump:[[112,-24,-506,.14,1.27,-.12],[82,3,-522,-.02,1.09,-1.29]],
  carbine:[[103,-53,-492,.07,1.19,.16],[92,-55,-506,.16,.96,.54]],
  double:[[120,-41,-478,.087,1.26,-.19],[71,5,-446,-.11,1.04,-.56]],
  lmg:[[136,-41,-538,.086,1.14,.13],[103,-68,-503,.089,.91,-.58]],
  lever:[[108,-27,-481,.135,1.17,.11],[95,12,-445,.105,1.07,.76]],
  compact:[[66,-9,-218,.05,1.24,.21],[78,17,-239,-.05,.91,.81]],
  nail:[[105,-13,-367,.07,1.27,.06],[88,4,-344,.048,.57,-.43]],
  flare:[[77,-15,-296,.29,1.17,-.24],[72,-8,-327,.09,.63,.83]],
  rivet:[[121,-43,-533,.12,1.34,.08],[105,-29,-507,.04,.85,-.67]],
  shield:[[103,-27,-354,.152,1.01,-.09],[76,-11,-311,.05,.77,.64]],
  bar:[[116,-3,-484,.41,.924,-.24],[125,-24,-423,.148,1.13,1.24]]
};
function examine(a,g,w,t,view){
  const {id,side,body}=a,{fit}=view;
  let u,weight=1;
  if(w.inspect?.id===id){
    u=clamp((t-w.inspect.start)/w.inspect.duration);
    a.checkTime=t;a.checkPhase=u;a.checkSerial=w.serial;a.checkGun=g;
  }else{
    // Beim Zielen oder Wegstecken folgt das Handgelenk noch kurz nach.
    // Ein bestätigter Schuss braucht hingegen sofort die richtige Mündung.
    // Die Handkamera verwendet dasselbe Modell auch für andere Exemplare
    // und nach einem Neustart. Eine alte Prüfpose darf dann nicht wiederkehren.
    if(!a.checkGun)return null;
    if(a.checkGun!==g||a.checkSerial!==w.serial||t<a.checkTime||t-a.checkTime>=.089||w.reload||w.mode||view.reach){
      a.checkGun=null;
      return null;
    }
    u=a.checkPhase;weight=1-ramp(t-a.checkTime,0,.089);
  }
  const hold=weight*pulse(u,0,.222,.795,1);
  const erste=pruefmarke(g,2),letzte=pruefmarke(g,3);
  const second=pulse(u,erste-.16,erste,letzte,Math.min(.96,letzte+.16));
  const raised=(g.akimbo||id==='dual')?(side>0?pulse(u,.08,.214,.346,.53):pulse(u,.356,.526,.704,.82)):0;
  let x,y,z,rx,ry,rz;
  if(g.akimbo||id==='dual'){
    // Erst anheben, dann eindrehen. Während des Handwechsels zeigen
    // beide Läufe nach vorne. Die wartende Hand schafft im Tiefenversatz
    // auch Platz für lange Magazine und die seitlichen Trommeln.
    const drehen=ramp(raised,.47,1);
    // Kipplauf und Repetierbügel schwingen im eigenen Halbraum. Die
    // lange Schnecke der Bizon passiert das Korn oberhalb des Partners.
    const flinte=id==='double'||id==='w1887'||id==='axe'&&g.zubehoer==='spin',schnecke=id==='bizon';
    const seitlich=flinte||id==='saa',breit=g.magazine==='twin'?34:0;
    x=side*(185+breit-(seitlich?14:67+breit)*drehen);
    y=-127+151*raised-(schnecke?68:0)*(1-raised);
    z=-461+134*raised-(flinte?186:0);
    if(['mp','mp5','uzi','mp7','p90','vector','mp40','bizon','ppsh','thompson'].includes(id))z-=154;
    rx=-.058+.267*raised;
    ry=side*(.025+(seitlich?.135:schnecke?.87:1.115)*drehen);
    rz=side*(-.19+(seitlich?.35:.62)*drehen);
    // Der geöffnete Kipplauf braucht mit dem breiten Kit einen geraden
    // Schwenk. P90 und Calico führen den Dämpfer über dem zweiten Bügel.
    if(id==='double'&&kitStufe(g)){
      ry=side*.025;
      x+=side*34*raised;
    }
    if((id==='p90'&&g.beschlag==='buegel')||(id==='calico'&&g.zubehoer==='buegel'))y-=76*(1-raised);
  }else{
    const [from,to]=poses[id];
    x=mix(from[0],to[0],second);y=mix(from[1],to[1],second);z=mix(from[2],to[2],second);
    rx=mix(from[3],to[3],second);ry=mix(from[4],to[4],second);rz=mix(from[5],to[5],second);
    if(g.silencer){x+=47;z-=99;}
  }
  const short=handlich(id)||id==='g18'||id==='b93'||id==='pistol'||id==='revolver'||id==='dual'||id==='compact'||id==='flare'||id==='shield';
  const portrait=1-fit;
  // Zwei Waffen im Hochformat nach vorn nehmen, ohne die Hände
  // zusammenzuschieben. Die Magazine brauchen ihre volle Breite.
  if(!g.akimbo&&id!=='dual')x*=1-.39*portrait;
  z-=(short?440:id==='mp'?771:1170)*portrait;
  const swing=view.amount*Math.sin((u-.2)*8.7);
  const present=!g.akimbo&&id==='pistol'?pulse(u,.49,.61,.752,.865):0;
  tmp.set(x-32*present,y+3.3*swing-31*portrait+72*present,z-92*present);
  body.position.lerp(tmp,hold);
  q.setFromEuler(angles.set(rx+.01*swing,ry,rz+.04*swing,'YXZ'));
  body.quaternion.slerp(q,hold);
  const pruefen=weight*(g.akimbo?raised:pulse(u,pruefmarke(g,1),erste,letzte-.043,letzte+.085));
  return {u,hold,weight,raised,paar:g.akimbo,pruefen,erste,letzte};
}
function checkGrip(a,main,off,c){
  const {u,hold,weight}=c;
  // Der Zeigefinger liegt dabei am Rahmen, ausserhalb des Abzugsbügels.
  main.finger.rotation.y=-.56*hold;
  main.finger.rotation.x=-.19*hold;
  main.thumb.rotation.x-=.22*hold;
  if(c.paar||a.id==='dual'){
    main.thumb.rotation.z=.36*c.raised*hold;
    return;
  }
  const grasp=c.pruefen;
  const show=weight*pulse(u,.501,.63,.746,.842);
  off.thumb.rotation.x=-.41*grasp;
  off.finger.rotation.x+=.34*grasp;
  switch(a.id){
  case 'g18':
  case 'b93':
  case 'eagle':
  case 'pistol':
    track(off.g,a.slide,-27,-6,14,-.32,-.21,-.4,grasp);
    track(off.g,a.mag,-15,-7,8,.12,.08,.23,weight*pulse(u,.47,.57,.758,.855));break;
  case 'p90':
  case 'bizon':
    track(off.g,a.mag,-22,a.id==='p90'?16:-21,25,.06,.241,a.id==='p90'?-1.39:1.26,grasp);break;
  case 'm60':
  case 'mg42':
    track(off.g,a.gurtDeckel,-27,18,219,.13,.35,.39,grasp);
    track(off.g,a.patronen[4],-18,6,0,.04,.31,1.23,show);break;
  case 'harpoon':
    track(off.g,a.ladehebel,-19,-51,-68,.04,.17,1.33,grasp);break;
  case 'scar':
  case 'vss':
    track(off.g,a.charger,...a.spannpunkt,.13,.18,.87,grasp);break;
  case 'mp7':
  case 'vector':
  case 'aug':
  case 'famas':
  case 'g36c':
  case 'aa12':
    track(off.g,a.mag,...a.magHold,.12,.27,.73,grasp);break;
  case 'mp':
    track(off.g,a.mag,-13,-168,1,.12,-.04,1.43,grasp);break;
  case 'bow':{
    const draw=pulse(u,.36,.51,.52,.63);
    track(off.g,a.body,-58,13,-136-26*draw,-.15,.31,.51,grasp);break;
  }
  case 'revolver':
    track(off.g,a.body,a.rotor.position.x-27,a.rotor.position.y-49,-105,.16,.5,.9,grasp);break;
  case 'fern':
  case 'rifle':
    if(a.scope.visible)track(off.g,a.knob,-29,-9,8,.22,-.03,-.32,grasp);
    else track(off.g,a.bolt,25,-9,8,.22,.15,-.32,grasp);
    track(off.g,a.body,-17,-41,-320,.04,.13,1.04,show);break;
  case 'spas':
  case 'pump':
    track(off.g,a.gate,-14,-27,63,.071,-.11,1.26,grasp);
    track(off.g,a.body,-16,-47,-297,.04,.11,1.04,show);break;
  case 'carbine':
    track(off.g,a.fold,-22,23,14,.06,.14,-.33,grasp);break;
  }
}
// Einleiten, Kontakt bei 34 Prozent und Abfangen. Die Stützhand folgt
// beim Schlag den Beschlägen des Modells, auch im Hochformat.
const strikes={
  quad:[[236,-179,-569,.074,.786,.146],[145,-124,-718,.139,1.329,.25]],
  gatling:[[184,-159,-477,.103,.67,.254],[92,-95,-697,.167,1.539,.384]],
  fern:[[185,-154,-470,.094,.786,.146],[101,-53,-680,.166,1.69,.417]],
  flamer:[[147,-133,-376,.07,.69,.25],[44,-38,-619,.101,.27,-.101]],
  eagle:[[175,-138,-309,-.229,.33,-.34],[78,33,-541,.821,.517,.473]],
  sechser:[[165,-188,-444,.097,.348,.223],[98,-33,-571,.211,1.236,-.671]],
  rotation:[[194,-176,-384,.079,.432,.519],[115,-51,-603,.246,1.297,.739]],
  mp5:[[165,-170,-309,-.18,.41,.16],[131,-43,-542,.28,1.32,-.58]],
  uzi:[[145,-128,-280,-.31,.25,.18],[48,-82,-492,.75,.444,-.24]],
  sg550:[[174,-92,-383,.017,.648,-.141],[168,-78,-622,.195,1.389,-.215]],
  akm:[[168,-127,-374,-.16,.632,.25],[146,-51,-561,.071,1.62,.36]],
  m82:[[201,-125,-474,.016,.984,.294],[121,-97,-711,.11,1.528,.633]],
  gl:[[177,-127,-341,.027,.354,-.042],[29,-43,-687,.139,.043,-.104]],
  rocket:[[217,-151,-467,.062,.8,.15],[131,-111,-682,.153,1.323,.24]],
  taser:[[146,-123,-283,-.34,.29,.095],[21,-109,-462,.743,.018,-.138]],
  // Magazinboden aufwärts, Lauf zur Seite.
  pistol:[[195,-164,-308,-.36,.49,.13],[8,-12,-560,1.04,-.34,-.31]],
  // Schwerer Rahmen im kurzen Rückhandschlag.
  revolver:[[199,-68,-346,.56,-.12,.34],[-53,-50,-517,-.17,1.21,.95]],
  // Unterarm und Schulterstütze quer vor der Brust.
  mp:[[164,-172,-341,-.17,.53,.11],[118,-41,-526,.24,1.23,-.52]],
  // Querbügel, Bolzen und Sehne bleiben auf der abgewandten Seite.
  bow:[[95,-194,-401,.21,.08,.05],[74,-116,-598,-.05,.47,-1.31]],
  // Schaftende vor, Lauf über die linke Schulter.
  rifle:[[193,-166,-493,.02,.98,.09],[92,-19,-611,.17,1.87,.48]],
  // Gerader Stoss mit beiden Händen, Vorderschaft verriegelt.
  pump:[[134,-139,-297,.27,.17,-.18],[23,-58,-638,.04,.11,-.27]],
  // Diagonaler Hieb mit dem Gehäuse unter dem Reflexvisier.
  carbine:[[191,-59,-383,.39,1.02,-.37],[144,-116,-568,-.24,.91,1.12]],
  // Eine Pistole pariert, die andere geht vor.
  dual:[[181,-117,-309,.29,.14,-.04],[64,-53,-579,.61,.32,-.63]],
  double:[[211,-119,-401,.16,.78,.14],[122,-71,-567,.19,1.49,.32]],
  lmg:[[183,-172,-412,.28,.55,.41],[109,-42,-539,.02,.76,-.92]],
  lever:[[169,-94,-435,.29,.22,-.07],[61,-33,-634,.085,.38,-.32]],
  compact:[[193,-143,-302,-.16,.33,.25],[-23,12,-515,.68,-.25,-.29]],
  nail:[[141,-86,-287,.28,.09,-.14],[9,-44,-631,.029,.14,-.096]],
  flare:[[163,-132,-303,.21,.25,.19],[-41,-56,-525,.94,-.32,-.62]],
  rivet:[[192,-147,-419,.17,.25,-.08],[26,-43,-582,.11,.22,-.49]],
  shield:[[151,-123,-282,.19,.11,.22],[209,-53,-617,.04,-.13,-.21]],
  bar:[[236,-74,-313,.62,-.84,-.28],[51,-57,-556,.052,.094,-.64]],
  overhead:[[101,79,-326,1.64,.011,.24],[14,-83,-581,.112,.026,.036]]
};
bewegungen(carry,poses,strikes);
bewegungen63(carry,poses,strikes);
function strikePose(a,view){
  const {u,fit}=view,{side,body,id}=a;
  const [from,to]=strikes[view.heavy?'overhead':view.pair&&id==='pistol'?'dual':id],parry=view.pair&&side<0;
  const hit=ramp(u,.135,.34),recover=ramp(u,.394,.93);
  const weight=ramp(u,0,.132)*(1-recover);
  const arc=Math.sin(PI*hit),swing=parry?.37:1;
  const at=k=>mix(from[k],to[k],hit*swing);
  tmp.set(side*fit*(at(0)+arc*(parry?-32:34)),at(1)+arc*42,at(2)-68*(1-fit));
  body.position.lerp(tmp,weight);
  q.setFromEuler(angles.set(at(3),side*at(4),side*at(5)-(parry?.87:0),'YXZ'));
  body.quaternion.slerp(q,weight);
}
// Nur die Zeichenspanne ist veränderlich. Die Geometrie von Haupt-,
// Reserve- und abgelegtem Magazin nutzt dieselben statischen Attribute.
function ladebereich(src,n=src.drawRange.count){
  const stand=new T.BufferGeometry();
  stand.setIndex(src.index);
  for(const [name,data] of Object.entries(src.attributes))stand.setAttribute(name,data);
  stand.setDrawRange(0,n);
  return stand;
}
function magParts(mag,spare=false){
  if(!mag.userData.magazine){
    const types={};
    for(const part of mag.children)if(part.userData.magazine)types[part.userData.magazine]=magParts(part,spare);
    return types;
  }
  const rounds=mag.getObjectByName('Sichtpatronen'),reserve=mag.getObjectByName('Sichtpatronen · Reserve');
  const rechts109=rounds.userData.getrennt&&mag.getObjectByName('Sichtpatronen · rechts');
  // Die beiden Seiten der Tuschekontur teilen ihre Zeichenspanne.
  // Dem zweiten Magazin gehört eine eigene Spanne für die Übergabe.
  if(spare)for(const teil of [rounds,reserve,rechts109]){
    if(!teil)continue;
    const buffer=ladebereich(teil.children[0].geometry);
    for(const mesh of teil.children)mesh.geometry=buffer;
  }
  const schacht=rounds.parent.getObjectByName('Federführung')
  const antrieb=mag.getObjectByName('Vorschubantrieb')
  const mitnehmer=mag.getObjectByName('Mitnehmer')
  const nabe=mag.getObjectByName('Mitnehmer 101')
  const links104=mag.getObjectByName('Spannrad 104 · 0')
  const rechts104=links104&&mag.getObjectByName('Spannrad 104 · 1')
  return {mag,rounds,reserve,schacht,antrieb,mitnehmer,nabe,links104,rechts104,rechts109,round:mag.getObjectByName('Zubringerpatrone'),holes:mag.children.filter(g=>g.name.startsWith('Kontrollloch-'))};
}
function witnessCount(node,count){
  node.children[0].geometry.setDrawRange(0,count*node.userData.indices);
  node.visible=count>0;
}
function loadedRounds(types,n,g){
  const key=g.magazine||'standard',parts=types[key],cap=capacity(g);
  for(const k in types)types[k].mag.visible=k===key;
  n=Math.min(n,cap);
  parts.mag.userData.rest=n;
  const felder=parts.rounds.userData.felder;
  const zahl=felder&&n?Math.max(1,Math.floor(felder*n/cap)):n;
  if(parts.rechts109){
    // Die Snake entnimmt die beiden Magazine einzeln. Nur die aktive
    // Ladung verwendet die gespeicherte Aufteilung, die Reserve ist voll.
    const links=n===g.mag&&g.links128!=null?Math.max(n-cap/2,Math.min(n,cap/2,g.links128)):Math.floor(n/2);
    parts.mag.userData.links109=links;
    parts.mag.userData.lauf109=['both','dualauto','burst'].includes(g.fireMode)?2:g.next128?0:1;
    witnessCount(parts.rounds,links);
    witnessCount(parts.rechts109,n-links);
  }else witnessCount(parts.rounds,zahl);
  if(parts.links104)spannen104(parts,n,cap)
  if(parts.nabe)parts.nabe.rotation.z=2*PI*(1-n/cap)
  if(parts.mitnehmer)vorschub71(parts.mitnehmer,n)
  if(parts.schacht)zubringer62(parts.schacht,n)
  if(parts.antrieb)nachsetzen66(parts.antrieb,parts.rounds,n)
  parts.round.visible=n>0;
  if(g.id==='metalstorm'||g.id==='gletscher')ladebild57(g,parts,n,cap,zahl);
  if(parts.reserve){
    witnessCount(parts.reserve,g.zweitMag||0);
    parts.mag.scale.x=g.zweitAktiv?-1:1;
    parts.mag.getObjectByName('Koppelmagazin').getObjectByName('Zubringerpatrone').visible=!!g.zweitMag;
  }
  parts.holes.forEach((v,i)=>{v.visible=n>=Math.ceil((i+1)*cap/parts.holes.length);});
}
// Beim taktischen Wechsel nimmt die Stützhand das Ersatzmagazin vom
// Gürtel, greift beide Magazine und dreht sie nebeneinander unter den
// Schacht. An der Verriegelung tauschen die zwei Modelle ihre Aufgaben.
function retain(a,g,initial,rp,reload){
  const {mag,spare,side,id}=a,[x,y,z]=a.magHome,short=id==='pistol'||id==='eagle'||id==='compact'||id==='flare'||id==='shield';
  const draw=1-ramp(rp,.036,.199),seat=ramp(rp,.484,.69),put=ramp(rp,.69,.848);
  const pull=ramp(rp,.2,.371)*(1-seat),turn=ramp(rp,.344,.512);
  const arc=Math.sin(turn*PI),span=short?41:48,back=short?34:47;
  const keep=rp<.69?mag:spare,next=rp<.69?spare:mag;
  const distance=short?399:459,depth=(short?122:138)*pull,away=51*pull;
  keep.position.set(x-side*(away+span*turn+68*put),y-depth-17*turn-distance*put,z+back*arc+73*put);
  next.position.set(x-side*(away+span*(1-turn)+63*draw),y-depth-17*(1-turn)-distance*draw,z-back*arc+59*draw);
  keep.rotation.set(.14*pull+.25*put,-side*(.26*arc+.16*put),-.24*put);
  next.rotation.set(.14*pull-.27*draw,-side*(.26*arc+.18*draw),.24*draw);
  mag.visible=true;spare.visible=rp>.036&&rp<.848;
  const cap=capacity(g);
  loadedRounds(a.feeder,rp<.69?initial:side<0?g.left:g.mag,g);
  if(spare.visible)loadedRounds(a.spareFeeder,rp<.69?Math.min(cap,behalten(reload,side<0)+menge(g)):initial,g);
}
// Ein grosser Tank passt allein in die Hand. Am unteren Bildrand wird
// der alte abgestellt. Erst dann kommt der neue an die Kupplung.
function wechselTank(a,g,r,rp){
  const {mag,spare}=a,[x,y,z]=a.magHome;
  const weg=ramp(rp,.19,.372),holen=1-ramp(rp,.406,.662);
  const ab=rp<.69?weg:0,bogen=Math.sin(PI*holen);
  mag.visible=rp<.373||rp>=.69;
  mag.position.set(x-89*ab,y-554*ab,z+72*ab);
  mag.rotation.set(.29*ab,.86*pulse(rp,.104,.218,.401,.468),.34*ab);
  spare.visible=rp>.399&&rp<.69;
  spare.position.set(x-89*holen-74*bogen,y-554*holen-31*bogen,z+72*holen);
  spare.rotation.set(.29*holen,.86*(1-ramp(rp,.586,.69)),.34*holen-.18*bogen);
  loadedRounds(a.feeder,rp<.69?r.initial:g.mag,g);
  if(spare.visible)loadedRounds(a.spareFeeder,Math.min(capacity(g),r.initial+g.reserve),g);
}
const trommelgriff=g=>istTrommel(g.magazine)||g.id==='rotation'&&usasTrommel(g.magazine);
function exchange(a,g,reload,rp,weight,u){
  const {id,mag,spare,side}=a,[x,y,z]=a.magHome;
  const short=id==='pistol'||id==='dual'||id==='eagle'||id==='compact'||id==='flare'||id==='shield',left=side<0,cap=capacity(g);
  const initial=left?reload?.initialLeft:reload?.initial;
  if(a.neu&&reload&&!reload.fromCase)return wechsel63(a,g,reload,rp,loadedRounds);
  if(sonderWechsel(a,g,reload,rp,loadedRounds))return;
  if(trommelgriff(g)&&reload&&!reload.fromCase)return trommelWechsel(a,g,reload,rp,loadedRounds);
  if(id==='flamer'&&reload)return wechselTank(a,g,reload,rp);
  if(initial>0&&!reload?.fast&&id!=='dual')return retain(a,g,initial,rp,reload);
  const n=left?g.left:g.mag;
  const empty=initial===0||reload?.fast,out=ramp(rp,.199,.434),enter=pulse(rp,.365,.45,.56,.69);
  // Das alte Magazin geht schräg nach aussen. Das Ersatzmagazin kommt
  // von unten, kippt auf die Schachtachse und rastet an der Tonmarke ein.
  const keep=!!reload&&!empty&&rp<.69;
  const check=a.neu&&!g.akimbo?0:weight*(g.akimbo||id==='dual'?pulse(u,left?.42:.11,left?.51:.21,left?.68:.33,left?.77:.44):
    id==='mp'?pulse(u,.346,.43,.508,.55):id==='compact'?pulse(u,.29,.39,.56,.65):pulse(u,.52,.617,.732,.816));
  const extract=id==='dual'?35:short?96:id==='mp'?23:21;
  // Die ausgeblendete Magazingruppe behält bis zum Einsetzen den
  // Abwurfpunkt, auch wenn der Renderframe nach der Tonmarke liegt.
  const ab=empty?Math.min(.32,rp):rp;
  const lift=rp<.69?(empty?ramp(ab,.199,.434):out):0,fall=empty&&rp<.69?clamp((ab-.208)/.236):0;
  const tuck=keep?ramp(rp,.43,.648):0;
  // Ein leeres Magazin kippt frei aus dem Schacht. Bei der Doppelwaffe
  // übernimmt die Gürteltasche das Magazin während des Handwechsels.
  // Ab der Auswurfmarke übernimmt das Weltmodell das fallende Magazin.
  mag.visible=rp<.32||rp>=.69||keep;
  const back=keep?lift*(short?117:158)+tuck*175:lift*53+fall*fall*(short?263:314);
  mag.position.set(x-side*(lift*(keep?88:46)+tuck*93+check*10),
    y-back-extract*check,z+lift*(keep?61:25)+tuck*82+check*(short?7:12));
  mag.rotation.set(.12*lift+.48*fall+.73*tuck+.073*check,-side*(.19*lift+.31*tuck+.16*check),.19*lift+.27*fall-.34*tuck);
  spare.visible=rp>=.36&&rp<.69;
  const rise=1-ramp(rp,.365,.69),align=pulse(rp,.364,.47,.53,.632);
  spare.position.set(x-side*(101*rise+65*align),y-(short?375:443)*rise-32*enter,z+37*rise-36*align);
  spare.rotation.set(-.27*rise+.14*align,-side*.37*align,side*.42*rise);
  loadedRounds(a.feeder,reload&&rp<.69?initial:n,g);
  if(spare.visible)loadedRounds(a.spareFeeder,Math.min(cap,(reload.fast?0:behalten(reload,left))+menge(g)+(!g.akimbo&&!initial&&!left?g.left:0)),g);
}
// Ein Griff ans Pult oder zur Tasche verwendet die freie Hand. Ein Schuss
// übernimmt im selben Bild wieder beide Hände und die unveränderte Mündung.
function interact(rig,s,fit,free){
  const {t,w}=s;
  if(s.pose||s.held||w.reload||w.switchUnder||w.mode||w.inspect||w.swing||w.held||t-w.last<.19)return;
  const call=s.flags?.call?s.vanAt:-10,button=call>(s.reachAt??-10);
  const u=(t-(button?call:s.reachAt??-10))/(button?.462:.416);
  if(u<=0||u>=1)return;
  const left=rig.L,dual=rig.guns[current(w).id]?.[1]?.body;
  const weight=free*pulse(u,.025,.385,.533,1);
  if(dual?.visible){
    dual.position.y-=411*ramp(u,0,.157)*(1-ramp(u,.857,1));
    dual.updateMatrixWorld(true);
    track(left.g,dual,-3,-66,8,-.13,0,0);
    if(u>.126&&u<.871)dual.visible=false;
  }
  const reach=cycleHand(u),press=pulse(u,.306,.411,.498,.578);
  tmp.set((-63-43*reach)*fit,button?-52+17*reach:-143-63*reach,button?-539-54*press:-412-93*reach);
  left.g.position.lerp(tmp,weight);
  q.setFromEuler(angles.set(button?.04:-.35,button?-.12:-.53,button?.88:1.123,'YXZ'));
  left.g.quaternion.slerp(q,weight);
  left.finger.rotation.x+=(button?-.27:.73)*weight;
  left.finger.rotation.y-=weight*(button?.79:.18);
  left.thumb.rotation.x-=.52*weight*press;
}
const cycleHand=u=>Math.sin(Math.PI*ramp(u,.127,.898));
// Beide Griffe bleiben an ihren Ankern. Die Finger folgen dem letzten
// Impuls dieser Hand, auch wenn die Gegenseite bereits wieder feuert.
function paargriff92(h,v,seite,masse){
  if(v.view.install||v.view.menu||v.view.strike)return;
  const links=seite<0, pruefen=v.pruefen;
  const sitz=v.reload&&!v.reload.fromCase?pulse(v.rp,.37,.58,.67,.84):0;
  const t=v.age/(.87+.46*masse);
  if(!pruefen&&!sitz&&t>.21)return;
  const kraft=(.69+.56*masse)*v.view.amount;
  const zug=pulse(t,0,.017,.044,.13)*kraft;
  const rueckweg=pulse(t,.03,.074,.097,.19)*kraft;
  h.daumen.rotation.x-=.21*zug+.13*pruefen-.12*sitz;
  h.druck.rotation.y+=.17*sitz-.16*rueckweg;
  for(let j=0;j<3;j++){
    // Rechts beginnt der Mittelfinger, links beginnt der kleine Finger.
    const versatz=(links?2-j:j)*.012;
    const druck=pulse(t-versatz,.001,.026,.064,.16)*kraft;
    const abrollen=(links?j:2-j)*.08*pruefen;
    h.glieder[j].mitte.rotation.y+=.08*druck-.62*abrollen;
    h.glieder[j].ende.rotation.y+=(.14+.04*j)*druck+.16*sitz-abrollen;
  }
}

function mount(rig,s,a,view){
  const {side,body}=a,hand=side<0?'L':'R',main=rig[hand],off=rig[side<0?'R':'L'];
  const {t,w,p}=s,g=current(w),spec=weaponSpec(w,g,hand),id=g.id;
  const {fit,free,amount,aim,shake,bob,nod,lag,step,drop,raise,reach}=view;
  const dual=g.akimbo||id==='dual',short=handlich(id)||['pistol','dual','eagle','revolver','compact','flare','shield','taser','uzi','g18','b93','mp7'].includes(id),scope=['scope','prism','thermal','variable'].includes(g.optic)&&!dual;
  const lade=ladespur(w,g,t,hand),reload=lade.r,elapsed=lade.elapsed??0;
  const progress=lade.prog,rp=lade.u;
  const holster=dual&&lade.hand&&lade.hand!==hand?pulse(lade.part??progress,0,.12,.882,1):0;
  const partner=dual&&!!reload;
  const variant=variantFor(w,g),tuning=view.menu?g.grip:profilwert(w,g,'grip');
  einrichten(a,g,variant,view);
  const loading=pulse(rp,0,.19,.76,1);
  // Der Sprintgriff löst sich beim Laden und Wegstecken. Die
  // Bewegungen folgen den lokalen Ladezeiten der jeweiligen Hand.
  const run=view.run*(1-loading)*(1-drop);
  const initial=side<0?reload?.initialLeft:reload?.initial;
  const tactical=initial>0&&!reload?.fast&&a.mag?pulse(rp,.085,.275,.643,.933):0;
  const release=(initial===0||reload?.fast)&&a.mag?pulse(rp,.107,.224,.251,.41):0;
  const reloadWeight=release+tactical;
  const brace=clamp(1-(w.near||0)*.48);
  const edge=(w.wallSide||0)*free*(1-loading)*brace;
  const magazineSwap=pulse(rp,.038,.175,.715,.923);
  const loaded=side<0?g.left:g.mag;
  const [weg,schluss,fang]=schloss[id]??standardHub;
  const heldOpen=fang&&(!loaded||reload&&!initial&&rp<.84);
  const suppressor=w.mode?.id==='pistol'?clamp((t-w.mode.start)/w.mode.duration):0;
  const thread=pulse(suppressor,0,.18,.77,1);
  if(a.optik){a.optik.position.x=a.optik.position.y=0;a.optik.rotation.z=0;}
  if(a.sport29){a.sport29.position.set(0,0,0);a.sport29.rotation.z=0;}
  if(a.laser)a.laser.rotation.x=0;
  let mostRecent=null,impulse=0,compression=0,feder=0;
  const masse=clamp((carry[id][0]-55)/102);
  for(let j=w.pulses.length-1;j>=0;j--){
    const evt=w.pulses[j];
    if(evt.hand!==hand)continue;
    mostRecent??=evt;
    const age=t-evt.time-(id==='g11'&&evt.folge>1?(evt.folge-1)*.034:0);
    if(age<0)continue;
    const f=recoil(id,age*GUNS[id].settle/spec.settle);
    const lauf=age/spec.settle;
    impulse+=f;
    compression+=pulse(lauf,0,.106+masse*.08,.22,.72+masse*.19);
    feder+=pulse(lauf,.13,.46,.52,1);
  }
  impulse=begrenzt(impulse);compression=begrenzt(compression);feder=begrenzt(feder);
  const age=mostRecent?t-mostRecent.time:20;
  // Nachlauf der Unterarme bei festem Griff, ohne den Kontaktpunkt zu versetzen.
  const rueckweg=amount*(1-aim*.75)*(1-(w.brace||0)*.6)*feder*(4+masse*11);
  main.feder=rueckweg;
  if(!dual)off.feder=rueckweg*.83;
  const swing=age<.18?amount*Math.sin(PI*age/.18)*Math.exp(-age*16):0;
  const heavy=mostRecent?.alt&&(id==='double'||id==='nail');
  const kick=impulse*(1-.47*(w.brace||0))*spec.kick*PI/180*(1-aim*.68)*amount*(heavy?1.51:1);
  // Masse der Schulterstütze und ein kleiner seitlicher Sattelimpuls.
  // Aus der Schussnummer abgeleitet, damit Zeitlupe und Wiederholung übereinstimmen.
  const bias=mostRecent?((mostRecent.seed>>>8)%23-11)/11:0;
  const shove=amount*(1-aim*.53)*(1-clamp(age/spec.settle));
  const rock=shove*Math.sin(Math.min(1,age/spec.settle)*PI*2.5)*(short?1:.66);
  const roll=(.023+.018*bias)*rock*spec.kick/4;
  const manuell=id==='pump'||id==='spas'&&(mostRecent?.fireMode??g.fireMode)==='pump';
  const pump=manuell?pulse(age,.23,.41,.46,.65):0;
  const charge=id==='fern'?pulse(age,.37,.59,.725,.966):id==='rifle'?pulse(age,.318,.51,.55,.765):0;
  // Anschlagschulter, Verschluss und Ladearm geben zu unterschiedlichen
  // Zeitpunkten nach. Der Lauf bleibt beim ersten Schuss auf dem Ziel.
  const braceIn=amount*free;
  const drive=id==='mp'?.32*clamp((w.chain-1)/6):id==='gatling'?.79*clamp((w.chain-1)/10):id==='lmg'?.61*clamp((w.chain-1)/10):0;
  const after=drive*braceIn*(1-ramp(age,.028,.279));
  const twist=(id==='revolver'?.172:dual?.083:id==='carbine'?-.052:0)*braceIn*pulse(age,0,.052,.079,spec.settle);
  const catchMag=(id==='mp'?1.22:id==='carbine'?.76:id==='pistol'?.43:id==='compact'?.32:0)*
    braceIn*(initial===0?1:.58)*pulse(rp,.651,.691,.704,.771);
  const loadRoll=id==='pump'||id==='spas'?-1.18:id==='revolver'?.58:id==='lever'?.94:id==='double'?.29:id==='lmg'||id==='gatling'?-.24:id==='quad'?-.28:id==='nail'?.53:a.mag?(short?-.48:-.53):.76;
  const present=a.mag?loading:0;
  const seat=loading*pulse(rp,.63,.685,.69,.76);
  const flash=!['alpenblick','gletscher','murmeltier','hornisse','gaemse','luchs','compound','throwing','blade','saw'].includes(id)&&mostRecent&&(!mostRecent.suppress||mostRecent.load==='dragon'||mostRecent.linkeLadung==='dragon')&&a.flash.children.length>0&&age>=0&&
    (age<.028||mostRecent.serial!==a.seen&&age<.068);
  const rest=free*(short?-.049:-.023);
  body.visible=reach<.96;
  const hipX=dual?(['mp','mp5','mp7'].includes(id)?226:191):short?139:id==='bow'?123:151;
  const hipY=id==='alpenblick'?-160:id==='steinwaechter'?-173:id==='metalstorm'?-171:id==='murmeltier'?-212:id==='gotthard'?-167:id==='javelin'?-223:id==='m2'?-187:id==='hornisse'?-182:id==='quad'?-251:id==='gatling'?-187:short?-113:scope||id==='lmg'||id==='rocket'?-166:id==='bar'?-62:-149;
  const hipZ=id==='alpenblick'?-395:id==='steinwaechter'?-465:id==='metalstorm'?-423:id==='gletscher'?-398:id==='murmeltier'?-443:id==='gotthard'?-462:id==='javelin'?-576:id==='intervention'?-475:id==='m2'?-487:id==='quad'?-582:id==='gatling'?-426:id==='sechser'?-434:id==='rotation'?-458:id==='eagle'?-398:id==='compact'?-310:id==='bar'?-335:short?-369:id==='fern'?-463:id==='flamer'?-427:id==='m82'?-482:id==='sg550'||id==='akm'?-416:-373;
  const adsZ=id==='murmeltier'?-334:id==='gotthard'?-319:id==='javelin'?-394:id==='m2'?-334:id==='quad'?-521:id==='gatling'?-352:dual?(short?-336:-406):scope?-212:short?-325:id==='mp5'?-261:id==='fern'?-367:id==='m82'?-389:id==='sechser'||id==='rotation'?-346:-284;
  const fitting=(1-fit)*free;
  const pushed=(1-.5*(w.brace||0))*(short?14:20)*compression*amount*(.76+.057*spec.kick)+rock*spec.kick*1.34;
  const handGuard=clamp(w.near)*(1-loading);
  const inboard=handGuard*(short?19:33)*side+edge*(dual?42:78);
  const liftGrip=handGuard*(short?51:88);
  body.position.set(
    side*((hipX*free+run*34)*fit+lag*31+step*9+(dual?-1:1)*loading*20+thread*15+release*28-tactical*16+roll*127)-inboard-a.sichtX*aim,
    hipY*free-a.sight*aim-113*fitting+bob*8+nod*21+shake*12+loading*83+thread*51+raise-drop*226-run*53+liftGrip+present*(short?87:114)+seat*8-275*reach+12*tactical-15*release-16*Math.abs(edge),
    mix(hipZ,adsZ,aim)-106*fitting+pushed-22*drop-52*loading-96*present-51*thread+22*run-16*seat+handGuard*(short?57:87)+Math.abs(edge)*37+22*reloadWeight);
  body.rotation.set(
    free*(short?.118:.092)+kick+nod*.094+shake*.043-loading*.084-.33*drop-handGuard*(short?.39:.41)-.19*run-.27*reach-.06*pump-.09*tactical+.14*release-.16*Math.abs(edge),
    side*((short?.214:.17)*free*fit+lag*.14+.24*loading+.37*run-.04*thread+.026*swing+.19*release+.121*tactical+roll*.36+handGuard*(short?.52:.84))+edge*.29,
    side*(rest+step*.019+.16*run+loadRoll*loading+.09*thread+.03*shake-.155*drop-.42*handGuard+.073*charge+roll+.24*release-.195*tactical)+edge*.45,
    'YXZ');
  // Kurzer Nachlauf beim Absetzen und Anheben schwerer Gehäuse. Beide
  // Endlagen bleiben unverändert, ebenso die Bereitschaft der Spielwaffe.
  const last=masse*amount*free*(1-loading)*(1-(w.brace||0));
  const nach=last*(4*run*(1-run)+Math.sin(PI*drop)+pulse(view.airtime??-1,0,.068,.09,.27));
  body.position.y+=18*after+16*catchMag-15*nach;
  body.rotation.x-=.036*nach;
  body.position.z-=11*catchMag;
  body.rotation.z+=side*(twist-.064*after+braceIn*(.184*charge-.119*pump)-.035*catchMag);
  if(id==='rifle')body.rotation.y+=.123*braceIn*charge;
  if(dual){
    // Enger Anschlag neben der Sichtlinie. Bei der Übergabe ist die
    // zweite Hand frei, die andere Waffe sinkt unter den Bildrand.
    // Das breite Paar behält beim Anlegen genug Abstand. Im schmalen
    // Bild den Griff entsprechend nach vorne versetzen.
    const breit=istTrommel(g.magazine)||id==='lemat';
    const trommelPlatz=breit?(1-fit)*(1-loading)*(g.magazine==='twin'?1:aim):0;
    body.position.x+=side*(aim*133*fit-loading*82*fit+138*trommelPlatz);
    body.position.z-=367*trommelPlatz;
    body.position.y-=aim*(short?51:77)+holster*553;
    body.position.z-=aim*19+holster*16;
    body.rotation.y+=side*(aim*.14*fit+.09*holster);
    body.rotation.x-=holster*.53;
    // Auf dem Weg zum Holster am anderen Handgelenk vorbeiführen.
    // Der Bogen endet vor dem Griff an die aktive Waffe.
    const bogen=4*holster*(1-holster)*amount;
    body.position.x+=side*fit*(short?45:67)*bogen;
    body.position.z-=bogen*(short?21:42);
    body.rotation.z-=side*.24*bogen;
    if(holster>.92)body.visible=false;
  }
  if(id==='f2000'){
    // Die Waffe wechselt beim Hinauslehnen zur freien Schulter.
    // Im Anschlag bleibt die Sichtlinie genau auf der Bildmitte.
    const wechsel=ramp(-(p.lean||0),.01,.23)*(1-loading);
    const neigung=(.068*free+.128*aim)*wechsel;
    body.position.x+=a.sight*aim*Math.sin(neigung)-2*hipX*fit*wechsel*free;
    body.position.y+=a.sight*aim*(1-Math.cos(neigung));
    body.rotation.y-=.34*fit*wechsel*free;
    body.rotation.z+=neigung;
  }
  if(id==='bren'&&!a.sichtX)body.position.x+=41*aim;
  if(id==='bar'){
    body.rotation.x+=.495*free;body.rotation.y-=.183*free;body.rotation.z-=.51*free;
  }
  if(drop>0){
    // An der Schulter zuerst lösen, beim Ziehen die Mündung nachführen.
    // Das Gewicht liegt bei der Heckzuführung näher am Körper. Trommeln
    // brauchen Platz am Unterarm, ein Langlauf schwenkt flacher ein.
    const [x,turn,roll]=carry[id],senken=!!w.outgoing;
    const kurz=g.geklappt||g.schaft==='none'||g.schaft==='stumpf';
    const heck=imHeck(id,g.gehaeuse);
    const breit=g.magazine==='twin'?1:trommelgriff(g)?.65:0;
    const laenge=a.front+laufDelta(g,variant)+aufsatzLaenge(g,variant);
    const lastVorn=clamp((laenge-240)/580-(heck?.24:0));
    const arc=Math.sin(PI*drop)*view.amount;
    const nachlauf=arc*(2*drop-1)*(senken?1:-1);
    const loesen=arc*(1-drop)*(kurz?0:1);
    body.position.z-=loesen*(heck?99:73)+arc*breit*16;
    body.position.y+=nachlauf*(10+lastVorn*21)-arc*breit*8;
    body.position.x+=side*fit*(arc*(x*(senken?1:-.73)+breit*27)+nachlauf*(kurz?31:14));
    body.rotation.y+=side*(turn*arc*(1-.24*lastVorn)+nachlauf*.12);
    body.rotation.z+=side*(roll*arc*(senken?1:-1)*(kurz?1.12:.86)+nachlauf*(.11+.15*breit));
    body.rotation.x-=arc*spec.reach*.27+nachlauf*(.05+.13*lastVorn);
    main.feder+=Math.abs(nachlauf)*(7+11*lastVorn);
  }
  if(view.strike)strikePose(a,view);
  const check=view.strike?null:examine(a,g,w,t,view);
  const u=check?.u||0,weight=check?.weight||0;
  if(a.trigger){
    a.trigger.rotation.x=age<.097?.38*(1-ramp(age,.024,.097)):0;
    main.finger.rotation.x=.42*a.trigger.rotation.x;
  }
  a.flash.visible=!!flash&&!view.reduced;
  if(flash){
    const licht=g.muzzle==='flash'&&!mostRecent.under&&mostRecent.load!=='dragon'?.33:1;
    a.flash.rotation.z=(mostRecent.seed%47)/7;
    a.flash.scale.setScalar(licht*(mostRecent.load==='dragon'?1.73:id==='pump'?1.43:id==='double'?1.27:id==='compact'?.51:id==='mp'?.63:1)*(1-clamp(age/.075)*.75));
    rig.flash=Math.max(rig.flash,(view.reduced?.025:.7)*licht);
  }
  if(mostRecent)a.seen=mostRecent.serial;
  const umbau=view.install;
  const freiEinbau=umbau?.after.gehaeuse==='frei32'&&umbau.before.gehaeuse!=='frei32';
  rahmenWahl(a,freiEinbau&&umbau.phase>=.38?'frei32':kitSchale(g,umbau));
  const front=laufBild(a,g,variant,view.install,suppressor,ramp);
  ausstatten(a,g,w);
  a.rush.visible=tuning==='rush';a.weight.visible=tuning==='weight';
  if(a.port){
    a.port.visible=(check?.pruefen||0)>.1;
    a.chamber.visible=loaded>0;
  }
  const tube=mostRecent?.tube??g.tube??0;
  const ecke=mostRecent?.fromChamber??Math.max(loaded-1,0);
  const zentral=id==='lemat'&&(mostRecent&&age<.2?mostRecent.alt:g.alt);
  const outletX=doppel128[id]?(mostRecent?.lauf===0?-1:1)*doppel128[id]:id==='quad'?(tube%2?46:-46):id==='cop357'?(ecke%2?10:-10):0;
  const unterMund=a.module?.[mostRecent?.under];
  const mund=unterMund?unterMund.g.position.z-unterMund.length:-front+(zentral?5:0);
  const outletY=unterMund?unterMund.g.position.y+unterMund.axis:a.height+(id==='quad'?(tube<2?46:-46):id==='gatling'?36:zentral?-32:id==='cop357'?(ecke>1?10:-10):0);
  a.flash.position.set(outletX,outletY,mund-4);
  if(doppel128[id]){
    a.secondFlash.visible=!!(a.flash.visible&&mostRecent?.lauf===2);
    a.secondFlash.position.set(-outletX,outletY,mund-4);
    a.secondFlash.rotation.z=-a.flash.rotation.z;
    a.secondFlash.scale.copy(a.flash.scale);
  }
  if(a.seitenlicht){
    if(flash)a.flash.scale.multiplyScalar(.59);
    for(const q of a.seitenlicht){
      q.visible=a.flash.visible;
      q.position.z=mund-4;
      q.rotation.z=a.flash.rotation.z+.031*q.position.x;
      q.scale.copy(a.flash.scale);
    }
  }
  if(a.plume){
    const temp=id==='gatling'?g.temp||0:heatAt(g,t);
    const glüht=temp>.56&&id!=='quad'&&id!=='rocket'&&!view.reduced;
    a.hot.visible=glüht&&!a.glut;
    if(a.glut)a.glut.visible=glüht;
    if(glüht){
      a.hot.material.opacity=Math.min(.7,(temp-.56)*1.51);
      a.hot.position.set(outletX,outletY,mund+19);
    }
    const hot=unterMund?age<.48:id==='gatling'?temp>.65:id==='quad'||id==='rocket'?age<.59:temp>.56||id==='double'||id==='pump'||id==='rifle'||id==='fern'||id==='revolver'||id==='lever'||
      w.pulses.length>=5&&t-w.pulses.at(-5).time<1.58;
    a.plume.visible=hot&&(age<.84||temp>.64)&&!view.reduced;
    if(a.plume.visible){
      const phase=age<.84?age:(t*.87)%.84;
      a.plume.position.set(outletX,outletY+83+38*phase,mund-4);
      a.plume.material.uniforms.phase.value=phase;
    }
  }
  if(a.slide){
    const empty=reload&&!(side<0?reload.initialLeft:reload.initial);
    const schuss=unterMund?0:pulse(age,0,.016,.023,schluss);
    const offen=heldOpen?(!mostRecent?1:ramp(age,0,.016)):0;
    const slide=fang&&empty&&loaded?1-ramp(rp,.823,.87):Math.max(schuss,offen);
    if(a.charger)a.charger.position.z=empty?57*pulse(rp,.739,.827,.831,.87):0;
    const loadBolt=empty?pulse(rp,.736,.808,.829,.904):0;
    const chamber=manuell&&empty?pulse(elapsed,.08,.278,.678,.84):0;
    a.slide.position.z=manuell?(pump+chamber)*92:id==='fern'?Math.max(charge,loadBolt)*123:id==='rifle'?Math.max(charge,loadBolt)*101:slide*weg;
    if(a.port&&!heldOpen)a.slide.position.z+=12*(check?.pruefen||0);
  }
  if(a.sigHahn)a.sigHahn.rotation.x=.28+.93*ramp(a.slide.position.z,0,21)-.34*pulse(age,0,.006,.009,.022);
  schlittenBild(a,g);
  if(a.pump){
    a.tubeRounds.parent.scale.y=g.magazine==='long'?1.39:1;
    const hub=einzelhub(reload,elapsed,.33,a.hub??={});
    const first=reload?.empty&&hub.erste;
    const holweg=hub.erste?1:ramp(hub.u,0,.31);
    a.greift=reload?pulse(elapsed,.09,.31,reload.duration-.31,reload.duration):0;
    const chamber=manuell&&reload?.empty?pulse(elapsed,.08,.278,.678,.84):0;
    a.pump.position.z=134*(pump+chamber);
    // Im Selbstlademodus schliesst der Verschluss nach der ersten
    // tatsächlich eingelegten Patrone, auch beim vorzeitigen Schliessen.
    if(!manuell&&reload?.empty)a.slide.position.z=weg*(hub.erste?1:hub.zweite?1-ramp(hub.seit,0,.079):0);
    witnessCount(a.tubeRounds,g.mag);
    const versatz=imHeck(id,g.gehaeuse)?pumpVersatz:0;
    a.gate.position.z=id==='spas'?-132:-163+versatz;
    a.gate.rotation.x=-.29*weight*pulse(u,.358,.43,.548,.606);
    const insert=hub.erste?ramp(hub.u,.09,1):1-holweg+ramp(hub.u,.31,1);
    a.shell.visible=hub.aktiv;
    if(first){
      // Erster Schuss bei leerem Rohr direkt ins offene Fenster.
      a.shell.position.set(-69*(1-insert),49-42*insert,-54-35*insert);
      a.shell.rotation.z=-.6*(1-insert);
    }else{
      // Nach der ersten Patrone aus dem Fenster zur nächsten Ladeposition.
      const fenster=reload?.empty&&hub.zweite?1-ramp(hub.seit,0,.14):0;
      a.shell.position.set(-39*(1-insert),-152+115*insert+44*fenster,-31-118*insert+60*fenster);
      a.shell.rotation.z=0;
    }
    a.shell.position.z+=versatz;
    a.points.load.position.z+=versatz;
  }
  if(a.bolt)a.bolt.rotation.z=1.12*Math.max(id==='fern'?pulse(age,.203,.391,.951,1.094):pulse(age,.19,.319,.747,.87),
    reload?.empty?pulse(rp,.695,.755,.909,.953):0);
  if(a.knob)a.knob.rotation.y=.42*weight*pulse(u,.34,.42,.488,.56)+.72*(w.optic||0);
  if(a.fold)a.fold.rotation.x=-1.5*(1-weight*pulse(u,.312,.38,.615,.67));
  if(a.neu&&reload&&!reload.fromCase)ladeblick(a,rp,view);
  if(a.mag){
    exchange(a,g,reload,rp,weight,u);
    // Snake führt die beiden Magazine einzeln, auch im hinteren Schacht.
    if(!reload?.seiten128)ladebogen(a,g,reload,rp);
    const change=view.install;
    const versetzen=change&&a.magHinten&&
      imHeck(id,change.before.gehaeuse)!==imHeck(id,change.after.gehaeuse);
    const ziel=versetzen?(imHeck(id,change.after.gehaeuse)?a.magHinten:a.magVorn):a.magHome;
    if(versetzen&&change.before.magazine===change.after.magazine&&!reload){
      // Das gleiche Magazin unter dem Griff herumführen. Beim Einrasten
      // wechselt magHome, daher den Start aus der alten Konfiguration lesen.
      const [x,y,z]=imHeck(id,change.before.gehaeuse)?a.magHinten:a.magVorn;
      const k=change.phase,heben=pulse(k,.13,.32,.55,.79);
      a.mag.position.set(x-side*97*heben,y-164*heben,z+(ziel[2]-z)*ramp(k,.29,.6));
      a.mag.rotation.z=side*.35*heben;
    }
    if(change&&change.before.magazine!==change.after.magazine){
      const k=change.phase,nach={id,magazine:change.after.magazine};
      const soll=Math.min(capacity(nach),side<0?(change.loadLeft?change.initialReserve:change.initialLeft):change.initial);
      if(reload?.fromCase){
        if(a.spare.visible)loadedRounds(a.spareFeeder,soll,nach);
      }else if(!change.locked){
        // Beim kombinierten Einbau hängt die Stützhand erst die Trommel
        // ein und greift danach zum Modul. Der Bestand wird bei .69 gebucht.
        const weg=change.magPhase??k;
        const aus=ramp(weg,.056,.36),ein=1-ramp(weg,.384,.69);
        const [x,y,z]=a.magHome,abstand=id==='rotation'?291:short?178:231;
        a.mag.position.set(x-side*117*aus,y-aus*abstand,z+aus*66);
        a.mag.rotation.z=side*.47*aus;a.mag.visible=weg<.36;
        a.spare.visible=weg>(istTrommel(change.before.magazine)||istTrommel(change.after.magazine)?.369:.275);
        a.spare.position.set(x-side*131*ein,y-abstand*ein,ziel[2]+(change.magPhase!=null?52:-68)*ein);
        a.spare.rotation.set(-.26*ein,-side*ein*(id==='rotation'?.96:.31),-.32*ein);
        // Beim Umbau auf derselben Achse aus dem Schacht wie beim Laden.
        // Zuerst gerade lösen, erst ausserhalb des Gehäuses schwenken.
        if(id==='fg42'||id==='calico'){
          const bewegen=(teil,t)=>{
            const frei=ramp(t,.37,1);
            if(id==='fg42'){
              teil.position.set(x-197*t,y-94*frei,z+42*frei);
              teil.rotation.set(0,-.32*frei,.39*frei);
            }else{
              teil.position.set(x-133*frei,y+162*t,z+27*frei);
              teil.rotation.set(0,.33*frei,.21*frei);
            }
          };
          bewegen(a.mag,aus);
          bewegen(a.spare,ein);
        }
        loadedRounds(a.spareFeeder,soll,nach);
      }
    }
  }
  if(a.rotor){
    const spent=side<0?g.leftSpent||0:g.spent;
    const open=Math.max(pulse(rp,.16,.25,.76,.86),weight*pulse(u,.26,.359,.633,.71));
    a.rotor.position.set(-74*open*side,-3-13*open,-92+7*open);
    join(a.crane,tmp.set(0,-28,-125),attach.set(-74*open*side,-3-13*open,-127+7*open));
    // Ein Impuls bewegt nur die geführte Trommel. Der Auswerfer
    // setzt beim Leeren die Markierung für den nächsten Satz zurück.
    // Der Zähler springt bei eject auf null. Die Trommel dreht erst
    // danach über den kürzeren Bogen in die Stellung des Laders.
    const alt=(side<0?reload?.initialLeftSpent:reload?.initialSpent)??spent;
    const index=reload&&rp>=.31?alt+(Math.round(alt/6)*6-alt)*ramp(rp,.31,.54):spent;
    a.rotor.rotation.z=(index-1+ramp(age,0,.063))*PI/3+open*PI*.58;
    a.rotor.rotation.z+=weight*PI/3*pulse(u,.411,.52,.574,.69);
    const extract=29*pulse(rp,.249,.31,.321,.402);
    a.ejector.position.z=extract;
    for(let j=0;j<a.chambers.length;j++){
      a.chambers[j].visible=open>.015&&j<loaded+spent;
      a.chambers[j].position.z=40+(j<loaded?.22:1)*extract;
      a.primers[j].visible=j<loaded;
    }
    a.hammer.rotation.x=g.alt?.76*ramp(t-(w.mode?.start??-9),.035,.173):.48*(1-ramp(age,0,.022));
    const snap=pulse(rp,.38,.54,.634,.77);
    a.loader.visible=!!reload&&rp>.37&&rp<.77;
    a.loader.rotation.z=a.rotor.rotation.z;
    a.loader.position.set(side*(-74-9*(1-snap)),-16-178*(1-snap),-17+95*(1-snap));
    const start=behalten(reload,side<0);
    for(let i=0;i<a.loaderRounds.length;i++){
      a.loaderRounds[i].visible=!!reload&&rp<(reload.fromCase?.69:.65)&&i>=start&&i<start+menge(g);
    }
  }
  // Auch ohne Reserve muss die Stützhand für jeden der vier Schüsse
  // spannen. Der Takt folgt der Feuerpause der jeweiligen Bogenvariante.
  const kassette=g.magazine==='cassette';
  const spannen=kassette&&g.mag>0&&!reload&&age<spec.rate&&g.fireAt>t;
  const drawTime=(spannen?age/spec.rate:rp)*GUNS.bow.empty;
  if(a.limbs){
    // Die Übersetzung bewegt Hebel, Sehne, Greifhand und Pfeil in derselben Phase.
    const spindle=variant==='sehne';
    a.kassette.visible=kassette;
    if(kassette){
      const hub=reload?pulse(rp,.13,.36,.48,.81):0;
      a.kassette.position.set(-93*hub,-164*hub,43*hub);
      a.kassette.rotation.z=-.32*hub;
      const vorrat=reload&&rp>.48&&drawTime<.99?behalten(reload)+menge(g):g.mag;
      a.bolzen.forEach((b,i)=>{
        b.visible=i<vorrat-1;
        b.position.y=-66-15*i-(spannen?15*(1-ramp(drawTime,.69,.89)):0);
      });
      a.hubplatte(a.bolzen[0].position.y,Math.max(0,Math.min(3,vorrat-1)));
      a.points.magazine.position.set(-24,-89,-253);
    }
    const tausch=reload?.initial&&!behalten(reload);
    const tension=spannen?1-ramp(age,0,.032)+ramp(drawTime,.29,.74):g.mag?1:reload?ramp(drawTime,.29,.74):1-ramp(age,0,.032);
    a.brace.visible=spindle;
    a.lever.rotation.x=spindle?1.19*pulse(drawTime,.18,.55,.651,.835):0;
    a.arrow.visible=!!g.mag&&(!tausch||drawTime<.37)||!!reload&&drawTime>.76;
    const aus=tausch&&drawTime<.37?ramp(drawTime,.1,.37):0;
    a.arrow.position.set(-96*aus,27+124*aus+(!g.mag||tausch&&drawTime>.37?81*(1-ramp(drawTime,.76,.99)):0),0);
    if(spannen){
      a.arrow.visible=true;
      a.arrow.position.y=-66+93*ramp(drawTime,.69,.94);
    }
    for(let i=0;i<2;i++){
      const side=i===0?-1:1,limb=a.limbs[i];
      const released=Math.max(0,(u-.52)*2.56);
      const flex=weight*(.017*pulse(u,.37,.506,.512,.527)+.012*Math.sin(released*88)*Math.exp(-released*15));
      limb.rotation.y=-side*(tension*.24+Math.sin(age*96)*.13*Math.exp(-age*16)+flex);
      limb.updateMatrix();
      tmp.set(279,0,127).applyMatrix4(limb.matrix);
      attach.set(0,23,-403+312*tension-221*flex);
      join(a.strings[i],tmp,attach);
      a.cams[i].visible=spindle;
      if(spindle){
        a.cams[i].rotation.y=tension*3.47+.11*flex;
        join(a.auxCords[i],tmp,attach.set(31*side,8,-321+43*tension));
      }
    }
  }
  const anim={fahrzeug138:s.boden138,drohne136:s.drohne136,waffe:w,rate:spec.rate,t,age,elapsed,rp,trommel:istTrommel(g.magazine),pruefen:check?.pruefen||0,cap:capacity(g),loading,free,aim,weight,u,reload,mostRecent,view};
  // Die letzte Hülse der Vierergruppe kann erst nach dem nächsten
  // Schuss austreten. Die Klappe bleibt bis zu ihrem Auswurf offen.
  if(id==='f2000'){
    anim.kanalAlter=t-(w.pulses.at(-1-g.kanal)?.time??-1);
    // Beim letzten Schuss kann der Kanal auch mit weniger als vier
    // Hülsen öffnen. Die Markierungen folgen den ausstehenden Auswürfen.
    anim.kanalStand=g.kanal;
    for(const e of w.events)if(e.id===id&&e.type==='case')anim.kanalStand++;
  }
  if(a.limbs)anim.drawTime=drawTime;
  if(s.probenStart!=null)anim.zeit32c=t-s.probenStart;
  if((id==='lemat'||id==='g18')&&w.mode)anim.umschalten=ramp(t-w.mode.start,0,w.mode.duration);
  // Die Einzelmodelle, Sichtfenster und Kit-Anzeigen lesen den lokalen
  // Magazinstand. Die Mechanik des Paars bleibt im Originalzustand.
  const bild=side<0&&dual?{...g,mag:g.left,rounds:g.leftRounds,spent:g.leftSpent||0,
    schrot:g.leftSchrot||0,chamber:g.leftChamber??0,chambers:g.leftChambers,chamberLoads:g.leftChamberLoads}:g;
  const work=workPose(a,bild,w,t,anim);
  if(work)toolPose(a,g,w,t,work);
  ausgabePose(a,g,w,t,anim);
  auflegen(a,g,w,anim);
  bewegteSerie(a,bild,anim,heatAt(g,t));
  if(id==='g11'&&mostRecent&&age<.22){
    let erster=mostRecent;
    for(let i=w.pulses.length-2;i>=0;i--){
      const q=w.pulses[i];
      if(q.folge!==erster.folge+1||erster.time-q.time>.042)break;
      erster=q;
    }
    const anzahl=erster.folge||1;
    anim.salve={anzahl,alter:t-erster.time,spitze:.034*(anzahl-1)+.026};
  }
  if(hatImpuls(id))schulter63(a,anim,spec.settle,w.brace||0);
  if(a.neu){
    anim.optic=w.optic;
    if(!dual)view.pruefgriff=Math.max(check?.hold||0,a.neu.streifen?loading:0);
    pose63(a,bild,anim);
  }
  fuehren(a,g,anim,check);
  ausbalancieren(a,g,anim,check,impulse,compression,feder);
  pruefpose142(a,g,anim,check);
  if(a.fensterschieber){
    const hub=a.breech?.position.z??a.slide?.position.z??0;
    const takt=id==='gatling'?pulse(age,0,.014,.021,.057):id==='m82'?pulse(age,.076,.111,.13,.22):0;
    a.fensterschieber.scale.z=1-.98*Math.max(anim.verschluss142||0,takt,clamp(hub/32));
  }
  optikWechsel(a,g,w,t,aim);
  unterPose(a,g,w,t,anim);
  if(anim.trommel&&!view.menu&&!view.install){
    const gewicht=free*(1-loading)*(1-weight);
    body.position.y-=8*gewicht;
    body.rotation.x-=.011*gewicht;
  }
  zeigeLadung(a,bild,reload,rp);
  // Beide Mündungen bleiben auf ihrer Körperseite. Der Korrekturwinkel
  // folgt der tatsächlichen Vorderkante inklusive langem Dämpfer. Hier
  // korrigieren, bevor die Hände ihr lokales Ziel übernehmen.
  if(dual&&!view.menu&&!view.install&&!view.strike&&!check){
    tmp.set(0,a.height,-front).applyQuaternion(body.quaternion);
    const freiraum=side*body.position.x-41;
    if(tmp.z<0&&-side*tmp.x>freiraum){
      const winkel=Math.atan2(-side*tmp.x,-tmp.z);
      const grenze=Math.asin(Math.max(-1,Math.min(1,freiraum/Math.hypot(tmp.x,tmp.z))));
      body.rotation.y-=side*(winkel-grenze);
    }
  }
  if(dual&&!view.menu&&!view.install){
    // Beim Absenken an naher Deckung darf eine ausgezogene Schulterstütze
    // auch bei starkem Rückstoss nicht hinter die Handkamera geraten.
    tmp.set(0,-35,a.schaftEnde).applyQuaternion(body.quaternion);
    body.position.z=Math.min(body.position.z,-tmp.z-76);
  }
  if(a.guard&&loading&&!view.menu&&!view.install){
    // Schild auf dem linken Unterarm abstützen. In Kamerakoordinaten
    // festhalten, während die Pistole unabhängig zum Magazin kippt.
    basis.copy(body.quaternion).invert();
    tmp.set(-264*fit,-237,-545).sub(body.position).applyQuaternion(basis);
    a.guard.position.lerp(tmp,loading);
    q.setFromEuler(angles.set(.08,-.22,-.08,'YXZ')).premultiply(basis);
    a.guard.quaternion.slerp(q,loading);
  }
  seitenlage(a,g,view,front);
  if(lade.ziehen){
    body.position.y-=673*lade.ziehen;
    body.rotation.x-=.46*lade.ziehen;
    if(lade.ziehen>.94)body.visible=false;
  }
  // Erst nach dem aktuellen Verschlusshub. Die Eagle trägt das Glas
  // auf dem festen Oberteil, die P90 auf der vorderen Schiene.
  if(a.optik){
    const gleitet=a.slide&&a.mechanik?.parent===a.slide&&id!=='eagle';
    const versatz=gleitet?a.slide.position.z:a.schieneZ||0;
    a.optik.position.z=a.optik.parent===a.slide?0:versatz;
    if(!a.sport29?.visible)a.points.optic.position.z+=versatz;
  }
  vorderbau(a,g,view.install,ramp,anim);
  if(kurz29a.includes(id))poseKurz29(a,bild,anim,w);
  else if(mp29a.includes(id))poseMP29(a,bild,anim,w);
  else if(a.b29)pose29b(a,bild,anim,w,s);
  else if(a.werk29c)pose29c(a,bild,anim,w,s);
  else if(a.mg29)poseMG29(a,g,anim,w,s);
  kitPose(a,bild,anim,w.pulses,w.einholZeit);
  zubehoerBild(a,bild,w,anim);
  if(a.rahmenAktiv?.userData.frei32)poseFrei32(a,bild,anim);
  if(a.pumplicht){
    const {teil,start,z}=a.pumplicht;
    a.laser.position.z=z+((g.gehaeuse==='modern29c'||g.gehaeuse==='frei29c'||kitStufe(g))?teil.position.z-start:0);
    a.points.laser.position.z=a.laser.position.z;
  }
  feldpose138(a,g,anim);
  poseFeld53(a,g,w,aim,front,t);
  if(a.mechanik89)pose89(a,bild,anim);
  magazin94(a,bild,anim);
  fuehrung99(a,g,anim);
  bewegung111(a,g,anim);
  if(a.schlittenSerie)a.points.slide.position.z+=a.slide.position.z;
  if(dual)paarabstand78(a,g,view,front,loading,check?.hold||0);
  ablegen77(a,view,loading);
  // Bei einem unmittelbar folgenden Wechsel fängt die Schulter den
  // Rücklauf ab. Verschluss und Magazin behalten ihre eigenen Zeitmarken.
  if(reload&&mostRecent&&reload.start>=mostRecent.time){
    const abstand=reload.start-mostRecent.time;
    const rest=(1-ramp(abstand,.025,.32))*pulse(elapsed,0,.052,.074,.21)*amount*free;
    body.position.z+=(7+8*masse)*rest;
    body.rotation.z+=side*(.028+.045*masse)*rest;
  }
  const ziel=dual?null:ausrichten111(a,g,anim);
  if(ziel&&!view.menu&&!view.install&&loading<1&&drop<1&&!ziel.zu){
    // Den Lauf der separaten Handkamera durch denselben Bildpunkt
    // führen. Der Griff bleibt am Schulteranschlag, die Hände folgen.
    const f=Math.tan(view.fov*PI/360),tiefe=1750;
    const modul=g.under?.active&&a.module?.[g.support];
    const mund=modul?V(0,modul.g.position.y+modul.axis,0):laufspitze(a,0);
    if(!modul&&a.module?.[mostRecent?.under])mund.y=a.height;
    const achse=V().set(mund.x,mund.y,0).applyQuaternion(body.quaternion).add(body.position);
    const v=V().set(ziel.x*f*view.ratio*tiefe,ziel.y*f*tiefe,-tiefe).sub(achse).normalize();
    const vorher=V().set(0,0,-1).applyQuaternion(body.quaternion);
    const korrektur=new T.Quaternion().setFromUnitVectors(vorher,v);
    const anteil=(anim.korrektur111??1)*(1-ramp(aim,.12,.85))*(1-ramp(w.sprint,.12,.45))*(1-ramp(drop,0,.46))*(1-loading);
    body.quaternion.premultiply(new T.Quaternion().slerp(korrektur,anteil));
  }
  if(id==='mortar'&&!view.ablage&&!view.menu&&!view.install&&!view.strike)
    bogenhaltung111(a,s,anim,muzzle);
  // Nach dem ersten Einbau können auch diese Baugruppen im Katalog
  // verbleiben. Beim Wiedereinblenden aktualisiert mount alle Gelenke.
  optional(a.rahmenAktiv);optional(a.vorn);
  optional(a.beschlagAktiv);optional(a.zubehoerAktiv);
  optional(a.schulter?.[g.schaft]);optional(a.laeufe?.[g.barrel]);
  body.updateMatrixWorld(true);
  bildrand77(body,view);
  if(a.messer)track(main.g,body,side*3,a.height,-16,-PI/2,0,0);
  else track(main.g,body,side*3,-66,8,-.13,0,0);
  if(anim.wirbel)hauptgriff100(a,anim,main,track);
  else if(id==='axe'&&a.neu.unterhebel.rotation.x){
    // Auch bei zwei Unterhebeln folgt jede Griffhand nur dem eigenen Bügel.
    const buegel=a.neu.unterhebel;
    track(main.g,buegel,side*3,-43,67,-.13,0,0,ramp(buegel.rotation.x,0,.15));
  }
  if(!dual||partner){
    if(!dual){
      if(!unterGriff(anim,off,track)&&!stuetzhand(a,g,off,track))track(off.g,body,...a.off,short?-.17:.065,short?.06:.27,short?.17:1.33);
    }
    else track(off.g,body,-side*27,-56,-38,-.1,side*.22,side*.31,loading);
    off.finger.rotation.x=mix(off.finger.rotation.x,-.51,dual?loading:1);
    // Auch nach dem Loslassen des Magazins läuft der Griff zum
    // Verschluss noch weiter. Beide Bewegungen enden unabhängig.
    if((!a.neu||reload?.fromCase)&&a.mag&&reload&&id!=='flamer'&&!a.gurtDeckel&&id!=='p90'&&id!=='bizon'&&reload.kind!=='koppeln'){
      const [rand,y,z]=a.magHold,x=side<0?Math.abs(rand):rand;
      const behaltenAlt=initial&&!reload.fast,wechsel=trommelgriff(g)&&!reload.fromCase;
      const neu=rp<.69?a.spare:a.mag;
      let griff;
      if(wechsel){
        // Nach dem Abwurf führt der freie Griff zur Tasche. Beim
        // Verstauen treffen sich die beiden Kontaktpunkte am Gürtel.
        const frei=reload.fast||!initial&&id==='rotation';
        griff=frei?pulse(rp,.242,.408,.704,.842):pulse(rp,.081,.178,.704,.842);
        track(off.g,a.mag,x,y,z,.22,side*.29,side*.77,griff);
        if(rp<.69)track(off.g,a.spare,x,y,z,.22,side*.29,side*.77,griff*ramp(rp,frei?.32:.387,.408));
      }else if(behaltenAlt){
        const turn=-.11+.37*Math.sin(ramp(rp,.21,.49)*PI);
        const alt=rp<.69?a.mag:a.spare;
        // Das alte Magazin bleibt in dieser Hand bis zur Tasche. Beim
        // Rollentausch bei lock hat es die identische Weltpose.
        griff=pulse(rp,.015,.183,.827,.99);
        track(off.g,neu,x,y,z,.04,side*turn,side*.11,griff);
        // Der Ballen liegt beim Drehen zwischen beiden Böden. Erst nach
        // dem Einrasten wandert der Griff wieder ganz zum alten Magazin.
        const teilen=alt.visible&&neu.visible ? .44*pulse(rp,.18,.273,.674,.728) : 0;
        track(off.g,alt,x,y,z,.04,side*turn,side*.11,griff*ramp(rp,.148,.213)*(1-teilen));
      }else{
        const los=ramp(rp,id==='mp5'?.232:.19,id==='mp5'?.409:.365);
        griff=magazineSwap;
        if(los<1)track(off.g,a.mag,x,y,z,.04,side*.11,side*.11,griff);
        if(los>0)track(off.g,neu,x,y,z,.02,-side*.12,side*.09,griff*los);
      }
      // Finger öffnen auf dem freien Weg. Der Daumen am Rahmen entriegelt.
      const kontakt=wechsel||behaltenAlt?griff:pulse(rp,.151,.175,.19,.235)+pulse(rp,.365,.391,.704,.785);
      off.thumb.rotation.x-=.41*kontakt;
      off.finger.rotation.x+=.43*magazineSwap-.59*kontakt;
      main.thumb.rotation.z-=.44*pulse(rp,.055,.138,.221,.31);
      if(!initial&&!a.kammergriff&&!a.spannpunkt&&!['rotation','mp5','uzi','rivet'].includes(id)){
        const bolt=pulse(rp,.701,.785,.863,.961);
        if(a.charger)track(off.g,a.charger,-56,4,-124,.06,.19,.94,bolt);
        else if(a.bolt){
          const angle=a.bolt.rotation.z;
          kammergriff(main.g,a,.04,.26,-.45*angle,pulse(rp,.65,.73,.921,.997));
        }
        else if(short)main.thumb.rotation.x-=.63*bolt;
        else track(off.g,a.slide,-30,-4,-67,.15,.03,.82,bolt);
      }
    }
    if(a.pump){
      if(!anim.kitGriff)track(off.g,a.pump,...a.off,.05,.18,1.28);
      if(reload){
        const {x,y,z}=a.shell.position;
        track(off.g,body,x-18,y-27,z+10,.39,.22,.53,a.greift);
      }
    }
    if(a.can&&thread){
      const {x,y,z}=a.can.position;
      track(off.g,body,x-18,y-13,z-37,.026,.03,.95+.55*Math.sin(4*PI*suppressor),thread);
    }
    if(a.bolt&&!reload){
      const lift=a.bolt.rotation.z;
      if(id==='fern')kammergriff(main.g,a,.121,.29,-lift*.65,pulse(age,.093,.203,1.094,1.18));
      else kammergriff(main.g,a,.18,.31,-lift,pulse(age,.083,.19,.87,.965));
    }
    if(a.rotor&&loading){
      const {x,y,z}=a.loader.position;
      const grab=pulse(rp,.32,.4,.74,.82);
      track(off.g,body,mix(a.rotor.position.x-30,x-21,grab),mix(-18,y-6,grab),mix(-74,z,grab),.24,.52,.28,loading);
      const tap=pulse(rp,.218,.285,.324,.406);
      track(off.g,body,a.rotor.position.x-24,a.rotor.position.y-7,-170+a.ejector.position.z,.24,.61,1.02,tap);
      off.thumb.rotation.y-=tap*.39;
    }
    if(kassette&&!reload)track(off.g,a.kassette,-26,-108,-258,.08,.22,1.35,1);
    if(a.limbs&&(spannen||reload)){
      const pull=ramp(drawTime,.29,.74),bolt=ramp(drawTime,.74,.81);
      track(off.g,body,-18,mix(28,a.arrow.position.y+11,bolt),mix(-403+312*pull,-196,bolt),-.18,.24,1.22,pulse(drawTime,.035,.244,.994,1.17));
      if(reload?.initial&&!behalten(reload))track(off.g,a.arrow,-22,-4,-171,.14,.3,.94,pulse(drawTime,0,.105,.342,.44));
      if(a.brace.visible)track(off.g,a.lever,-26,-33,163,.17,.11,1.04,pulse(drawTime,.03,.175,.695,.813));
      if(kassette&&reload)track(off.g,a.kassette,-26,-108,-258,.08,.22,1.35,pulse(rp,.1,.18,.81,.98));
      if(anim.halter)track(off.g,a.arrow,-24,-8,-212,.31,.23,1.08,pulse(drawTime,.75,.79,.955,1.064));
    }
    if(id==='revolver'&&g.alt)main.thumb.rotation.x=-.52;
  }
  if(view.strike){
    main.finger.rotation.x=-.37;main.finger.rotation.y=-.54;
    if(short&&!dual){
      const guard=pulse(view.u,0,.17,.49,.88);
      tmp.set(-134*fit,-107,-309);off.g.position.lerp(tmp,guard);
      q.setFromEuler(angles.set(-.24,.31,1.12,'YXZ'));off.g.quaternion.slerp(q,guard);
    }
  }
  if(check)checkGrip(a,main,off,check);
  if(work){
    if(!dual||partner){workHands(a,main,off,work,track);toolHands(a,off,work,track);}
  }
  if(!dual||partner||view.menu||view.install)ausgabeHands(a,g,anim,main,off,track);
  if(!dual||partner)serienHand(a,g,anim,off,track);
  if(a.neu&&(!dual||partner)&&!reload?.fromCase)hand63(a,g,anim,main,off,track);
  unterHand(a,g,anim,main,off,track);
  if(a.mp29&&(ist29a(g.gehaeuse)||(a.id==='mp7'||a.id==='fmg9')&&a.rahmenAktiv?.userData.kit))handMP29(a,g,anim,main,off,track);
  kitHand(a,g,anim,main,off,track);
  if(anim.freiKontakt)handFrei32(a,anim,main,off,track);
  feldhand138(a,g,anim,off,track);
  pruefhand142(a,anim,off,track);
  if(anim.umstieg142){
    track(main.g,a.neu.funk,5,-61,14,-.13,0,0,anim.umstieg142)
    track(off.g,a.neu.funk,-36,-72,7,.12,.19,.21,anim.umstieg142)
  }
  if(main.glieder){
    handarbeit(a,anim,main,off,!dual||partner,track);
    griff99(g,anim,main);
    if(g.akimbo){
      paargriff92(main,anim,side,masse);
      griff95(a,g,anim,main,off);
    }
    if(anim.nachgriff111)nachgreifen111(a,anim,off);
    if(anim.bogenlast111)bogenarm111(anim,main,off);
  }
  if(drop>0&&!reload){
    const absetzen=ramp(drop,.04,.57)*view.amount;
    main.finger.rotation.y-=.59*absetzen;
    main.thumb.rotation.x+=.17*absetzen;
  }
  if(reload){
    // Vor dem Entriegeln aus dem Bügel, erst nach dem Verschliessen zurück.
    const frei=pulse(rp,0,.081,.919,1);
    main.finger.rotation.y-=.67*frei;
    main.finger.rotation.x-=.17*frei;
  }
}
// Nur die montierte Variante benötigt Weltmatrizen. Der Anker der
// Stützhand (mag/spare) bleibt aktiv, selbst wenn der Kasten gerade
// verdeckt ist. Beim Wiedereinblenden erzwingt mount die gesamte Kette.
function optionaleBaugruppe(force){
  if(this.visible)T.Object3D.prototype.updateMatrixWorld.call(this,force);
}
// Beim Griff zur Tasche braucht die Stützhand die aktuelle Lage des
// unsichtbaren Ersatzmagazins. Seine Patronen und Gehäuse können bis
// zum Einblenden warten. mount aktualisiert dann alle Kinder mit force.
function ersatzmagazin97(force){
  if(this.visible)T.Object3D.prototype.updateMatrixWorld.call(this,force);
  else this.updateWorldMatrix(false,false);
}
function optional(teil){
  if(teil?.isObject3D&&teil.updateMatrixWorld!==optionaleBaugruppe)teil.updateMatrixWorld=optionaleBaugruppe;
}
function begrenzeAufbau(a){
  if(a.spare)a.spare.updateMatrixWorld=ersatzmagazin97;
  for(const typ of [a.feeder,a.spareFeeder]){
    if(typ)for(const {mag} of Object.values(typ))mag.updateMatrixWorld=optionaleBaugruppe;
  }
  // 8.2 · Unsichtbare Varianten behalten ihre lokalen Gelenke. Die
  // sichtbare Form wird beim nächsten mount mit force neu berechnet.
  for(const sammlung of [a.supports,a.schulter,a.laeufe,a.koepfe,a.schalen,a.extras,a.schlittenTeile]){
    if(!sammlung)continue;
    for(const teil of Object.values(sammlung))optional(teil);
  }
  if(a.sights)for(const o of Object.values(a.sights)){
    if(o?.g)o.g.updateMatrixWorld=optionaleBaugruppe;
  }
  for(const teil of [a.laser,a.can,a.port,a.prueffenster,a.abschluss,a.bremse]){
    if(teil?.isObject3D)teil.updateMatrixWorld=optionaleBaugruppe;
  }
}
function spareClip(a){
  if(!a.mag)return;
  a.spare=a.mag.clone();a.spare.name='Ersatzmagazin';a.spare.visible=false;
  a.body.add(a.spare);markiereErsatz(a);a.feeder=magParts(a.mag);a.spareFeeder=magParts(a.spare,true);
}
// Werkbank und Fundkoffer erhalten dieselbe Ruhepose wie der Vordergrund.
// Pro Modell werden nur einmal Geometrien aufgebaut. Die Klone teilen Puffer
// und Farben, während jedes Exemplar seinen eigenen Beschlag tragen kann.
const catalogue=new Map(),ladestaende=new WeakMap();
// Ein ausgeblendeter Ast kann Hunderte inaktive Anbauteile enthalten.
// Nur die gewählte Bauform kopieren. Die Originale bleiben im Katalog.
function sichtbareKopie(objekt){
  const kopie=objekt.clone(false);
  for(const kind of objekt.children)if(kind.visible)kopie.add(sichtbareKopie(kind));
  return kopie;
}
function ladebild(node,src,n){
  if(!ladestaende.has(src))ladestaende.set(src,new Map());
  const merker=ladestaende.get(src);
  if(!merker.has(n))merker.set(n,ladebereich(src,n));
  for(const mesh of node.children)if(mesh.geometry)mesh.geometry=merker.get(n);
}
export function benchModel(id,mods={},alt=false,cased=false,exemplar=null){
  const pair=id==='dual'||!!(exemplar?.akimbo??mods.config?.akimbo??mods.akimbo);
  if(id==='dual')id='pistol';
  if(!catalogue.has(id))catalogue.set(id,[]);
  const teile=catalogue.get(id);
  while(teile.length<(pair&&canPair(id)?2:1)){
    const root=group(),a=firearm(root,id,teile.length?-1:1);
    bake(root);spareClip(a);begrenzeAufbau(a);
    teile.push(a);
  }
  const w=createWeapons(),g=makeGun(id),base=group();
  Object.assign(g,mods,mods.config,exemplar);
  g.id=id;g.akimbo=pair;
  if(!exemplar&&alt){g.alt=true;if(id==='pistol'){g.silencer=true;g.muzzle='suppressor';}}
  w.slots[0]=g;w.mods={[id]:mods};
  const hand=()=>({g:group(),finger:group(),thumb:group()});
  const rig={L:hand(),R:hand(),flash:0};
  const view={ablage:true,fit:1,free:1,amount:0,aim:0,shake:0,run:0,bob:0,nod:0,lag:0,step:0,drop:0,raise:0,reach:0,reduced:true};
  for(const a of teile){
    if(a.side<0&&!pair)continue;
    mount(rig,{w,t:9,p:{}},a,view);
    const copy=sichtbareKopie(a.body);
    if(id==='steinwaechter')base.userData.mund=laufspitze(a).toArray();
    copy.rotation.set(0,0,0);copy.position.set(0,0,0);
    // Die Anzahl sichtbarer Patronen gehört diesem Exemplar. Identische
    // Waffen im selben Raum dürfen ihre Zeichenspannen nicht überschreiben.
    copy.traverse(node=>{
      if(node.userData.indices&&node.children.length){
        const src=node.children[0].geometry,n=src.drawRange.count;
        ladebild(node,src,n);
      }
    });
    if(pair)copy.position.set(37*a.side,68*a.side,-65*a.side);
    if(id==='shield'){
      const guard=copy.getObjectByName('Schutzplatte');
      if(guard){guard.position.set(cased?44:159,-12,-248);guard.rotation.set(0,PI*.5,0);}
      copy.position.z=75;
    }
    base.add(copy);
  }
  if(pair&&base.children.length===2)paarablage78(base);
  if(cased){base.scale.setScalar(.001);base.rotation.z=-PI/2;}
  return base;
}
import {schild53} from './platte53.js'
// Ein einziges Modell je Aufbau. Die sichtbare Gurtlänge folgt den
// Schüssen, ohne ein zweites Exemplar im Archiv oder in der Hand zu kürzen.
export function aufsetzen142(ding,g){
  const kapazitaet=capacity(g);
  const bild=benchModel(g.id,{},false,false,{...g,stand142:false,mag:kapazitaet});
  const kopf=bild.getObjectByName('Stativkopf');
  for(const kind of kopf.children)if(kind.name.startsWith('Stativbein'))kind.visible=false;
  ding.waffe.clear().add(bild);
  ding.mund=group(bild,...bild.userData.mund);
  ding.mund.name='Geschützmündung';
  const gurt=bild.getObjectByName('Sichtpatronen'),oben=bild.getObjectByName('Zubringerpatrone');
  const trommel={links104:bild.getObjectByName('Spannrad 104 · 0')};
  const zufuhr=bild.getObjectByName('Gurtzuführung');
  const glieder=zufuhr.children.filter(k=>k.name.startsWith('Gurtglied '));
  const src=gurt.children[0].geometry;
  const antrieb={gurt:zufuhr,glieder},slide=bild.getObjectByName('Spannhebel').parent;
  let rest,bewegt=false;
  return (n,age=Infinity)=>{
    if(age<.101||bewegt){
      gurtzug142(antrieb,slide,age);
      bewegt=age<.101;
    }
    if(rest===n)return;
    rest=n;
    const felder=gurt.userData.felder,zahl=felder&&n?Math.max(1,Math.floor(felder*n/kapazitaet)):n;
    ladebild(gurt,src,zahl*gurt.userData.indices);
    if(trommel.links104)spannen104(trommel,n,kapazitaet);
    gurt.visible=oben.visible=n>0;
    glieder.forEach((o,j)=>{o.visible=j<n;});
  };
}
export function createArms({vorladen=true}={}){
  let deckung53
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,16/9,4,6000),root=group(scene);
  const spritzer=spritzBild52(scene,1296,1000);
  const rig={articles:props(root),guns:{},flash:0};
  const before=[-1,1].map(()=>({at:V(),turn:new T.Quaternion()}));
  // Beim Spielstart nur die tatsächlich gezogenen Modelle bauen. Die
  // Geometriepuffer entstehen pro Hand, bevor das nächste Modell folgt.
  function bereitstellen(id,paar=vorladen){
    const models=rig.guns[id]??=[];
    while(models.length<(paar&&canPair(id)?2:1)){
      const side=models.length?-1:1;
      const a=firearm(root,id,side);
      bake(a.body);
      spareClip(a);
      if(id==='steinwaechter'){
        // Alle fertig montierten Geometrien samt Effekten unter einem Schalter.
        // Die Steuerung bleibt im selben Bezugssystem für beide Handanker.
        const traeger=a.neu.handwaffe142=group();
        traeger.name='Steinwächter · Handwaffe';
        traeger.add(...a.body.children.filter(o=>o!==a.neu.funk));
        a.body.add(traeger);
      }
      begrenzeAufbau(a);
      models.push(a);
    }
  }
  const zieheGlas=fernblick(scene),points={};
  const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    color:0x091019,transparent:true,depthWrite:false,depthTest:true
  }));
  shade.position.z=-5900;shade.scale.set(65000,25000,1);
  shade.visible=false;shade.renderOrder=-500;shade.name='Halle im Umbau';scene.add(shade);
  for(const side of [-1,1]){
    const h=glove(root,side);
    h.g.name=side<0?'Hand-L':'Hand-R';
    rig[side<0?'L':'R']=h;
    h.sleeve=sleeve(root,side);
    // Der Meisterstreifen ist auf die Manschette der führenden Hand genäht.
    if(side>0){
      const seal=rig.seal=group(h.sleeve.bund);seal.name='Meisterprägung';
      cyl(seal,brass,0,-18,0,46,20);
      for(const edge of [-1,1])cyl(seal,coal,0,-18+edge*11,0,46.5,2);
      for(let i=0;i<12;i++){
        const a=i*PI/6;box(seal,coal,46*Math.sin(a),-18,46*Math.cos(a),6,12,2,0,a,0);
      }
    }
  }
  bake(root);
  // Geometrie und Material teilen, den Ladestand getrennt darstellen.
  if(vorladen)for(const id of Object.keys(GUNS))if(id!=='dual')bereitstellen(id);
  let spieler,phase=0,yaw=0,pitch=0,prev=-1,prevMove=-1,ground=true,landed=-1,air=0,warmed=false;
  // Die Simulation beendet den Wechsel sofort. Der sichtbare Griff läuft
  // beim Absenken auf derselben Bahn zurück oder schliesst nach dem Lock
  // ab. Diese Renderpose löst weder Geräusche noch Buchungen aus.
  const rueckwege=new WeakMap();
  function restgriff(w,t){
    const g=w.outgoing?.gun??current(w),r=w.reload;
    if(r&&r.kind!=='under'&&r.id===g.id){
      rueckwege.set(w,{r,at:t,serial:w.serial});return;
    }
    const alt=rueckwege.get(w);
    if(!alt)return;
    const id=alt.r.id,ende=alt.r.start+alt.r.duration;
    if(r||g.id!==id||w.serial!==alt.serial||t<alt.at||(!alt.start&&t>=ende)){
      rueckwege.delete(w);return;
    }
    if(!['rocket','quad','gatling'].includes(id)){
      // Beim Wegstecken den letzten Griff bis unter den Bildrand halten.
      // Die Simulation hat bereits abgebrochen, daher keine Marke erneut abspielen.
      if(!w.outgoing){rueckwege.delete(w);return;}
      alt.start??=w.outgoing.start;
      return {...alt.r,start:t-(alt.at-alt.r.start)};
    }
    alt.start??=w.outgoing?.start??t;
    const dauer=w.outgoing?Math.max(.01,w.draw-alt.start):.28;
    const fort=(t-alt.start)/dauer;
    if(fort>=1){rueckwege.delete(w);return;}
    const p=clamp((alt.at-alt.r.start)/alt.r.duration);
    const fest=alt.r.marks.slice(0,alt.r.at).some(m=>m[1]==='lock');
    const phase=mix(p,fest?1:0,smooth(fort));
    return {...alt.r,start:t-phase*alt.r.duration};
  }
  // Three.js aktualisiert auch unsichtbare Unterbäume. In der laufenden
  // Partie bleiben nur die gezogenen Modelle am Szenengraphen. Zum
  // Wiederziehen dieselbe Instanz mitsamt ihren Geometrien verwenden.
  let aktiv;
  function poseHands(renderer,s,dt,options={}){
    const menu=s.montage,rest=!menu&&restgriff(s.w,s.t);
    if(menu){
      const slots=s.w.slots.slice();slots[s.w.slot]=menu.gun;
      s={...s,w:{...s.w,slots,aim:s.w.aim*(1-ramp(menu.time,0,.13)),sprint:0,mode:null,inspect:null,install:null}};
    }else if(s.w.outgoing)s={...s,w:weaponView(s.w)};
    else if(s.w.install?.loadLeft&&!s.w.install.locked){
      // Bis zur Rastmarke bleibt der Inventareintrag unverändert.
      const slots=s.w.slots.slice();
      slots[s.w.slot]={...current(s.w),akimbo:true};
      s={...s,w:{...s.w,slots}};
    }
    if(rest)s={...s,w:{...s.w,reload:rest}};
    const {w,t,p}=s,g=current(w),id=g.id;
    bereitstellen(id,g.akimbo);
    const teile=rig.guns[id];
    if(aktiv!==teile){
      if(aktiv)for(const a of aktiv){
        a.body.visible=false;
        if(!vorladen)a.body.removeFromParent();
      }
      aktiv=teile;
    }
    if(!vorladen)for(const a of teile){
      if(a.side<0&&!g.akimbo)a.body.removeFromParent();
      else if(!a.body.parent)root.add(a.body);
    }
    shade.visible=!!menu;
    if(menu)shade.material.opacity=.35*ramp(menu.time,0,.21);
    rig.seal.visible=mastered(book,id);
    const canvas=renderer.domElement,aspect=canvas.width/Math.max(1,canvas.height);
    if(camera.aspect!==aspect){
      camera.aspect=aspect;
      camera.fov=57+16*(1-ramp(aspect,.43,1.08));
      camera.updateProjectionMatrix();
    }
    if(!warmed){renderer.compile(scene,camera);warmed=true;}
    const move=s.moveTime??t;
    // Schiessstand und Vorführung nutzen dieselben Modelle. Der erste
    // Film darf die Blickneigung des vorherigen Spielers nicht übernehmen.
    if(spieler!==p||prev<0||t<prev||move<prevMove){
      spieler=p;prevMove=move;yaw=p.yaw;pitch=p.pitch;phase=0;landed=-1;ground=p.ground;air=+!ground;
    }
    prev=t;
    if(!ground&&p.ground)landed=move;
    ground=p.ground;
    const aim=smooth(w.aim),free=1-aim,amount=options.motion?.29:1;
    const fit=.49+.51*ramp(aspect,.43,1.13);
    const d=menu?0:Math.min(.084,Math.max(0,dt));
    const travel=menu?0:Math.min(.1,Math.max(0,move-prevMove));prevMove=move;
    phase+=travel*(p.speed||0)*3.25;
    const correction=Math.atan2(Math.sin(p.yaw-yaw),Math.cos(p.yaw-yaw));
    const inertia=.75+anschlag(w)*1.9;
    yaw=p.yaw-correction*Math.exp(-d*16/inertia);
    pitch+=(p.pitch-pitch)*(1-Math.exp(-d*15/inertia));
    const sway=amount*free;
    const walking=clamp((p.speed||0)/3.2)*sway*(p.motion?.kind==='slide'?.12:air>.2?.17:1);
    const step=Math.sin(phase+.11*Math.cos(phase*2))*walking;
    const bob=(.36*Math.sin(2.6*t)+.19*Math.sin(1.4*t))*sway+walking*(.54*Math.cos(2*phase)-.14*Math.sin(3*phase));
    air+=(+!ground-air)*(1-Math.exp(-travel*22));
    const crouch=clamp((1.65-(p.eye??1.65))/.64);
    const dive=p.motion?.kind==='dive'?Math.sin(Math.PI*clamp((p.motion.age??t-p.motion.start)/p.motion.duration)):0;
    // Beim Blick aus der Kanzel über das Pult sinkt der Lauf unter die
    // Ladebucht. Im Visier und beim Feuern bleibt der Anschlag unverändert.
    const pult=s.op==='port'&&p.y>4.75?free*ramp(-Math.cos(p.yaw),.49,.9)*
      (1-ramp(Math.hypot(p.x-48,p.z-56.15),1.55,2.52))*ramp(t-(w.pulses.at(-1)?.time??-2),.18,.39):0;
    const raise=amount*(8*crouch-8*dive-13*air-12*pulse(move-landed,0,.047,.056,.19))*free-208*pult;
    const pose=s.pose||w.swing||w.contact,idle=s.held?1:0;
    const u=pose?clamp((t-pose.start)/pose.duration):0;
    const inHand=pose?.id==='throw'&&pose.item!=='grenade';
    const strike=(pose?.id==='punch'||!!w.swing||!!w.contact)&&!s.held;
    const reach=strike?0:idle||(inHand?1-ramp(u,.829,1):pose?pulse(u,0,.157,.829,1):0);
    const install=w.install?{...w.install,phase:clamp((t-w.install.start)/w.install.duration)}:null;
    if(install&&install.before.vorderschaft!==install.after.vorderschaft){
      const {before,after,phase}=install;
      // Die Stützhand greift erst an den Vorderschaft, dann an den
      // Aufsatz. Beim Magazinwechsel hat die Übergabe Vorrang.
      if(before.magazine===after.magazine&&!before.akimbo&&!after.akimbo){
        const beides=before.muzzle!==after.muzzle;
        install.griffPhase=beides?clamp(phase/.48):phase;
        if(beides)install.kopfPhase=clamp((phase-.42)/.58);
      }
    }
    if(install&&install.before.magazine!==install.after.magazine&&install.before.support!==install.after.support&&
      traeger(g.id)){
      install.magPhase=install.phase*(.69/.326);
    }
    // Beim schnellen Weiterblättern kann eine Waffe noch im Ziehen sein.
    // Auch dann bleibt die Höhe am Beginn des Absenkens stetig.
    const ziehen=w.draw>=0?1-ramp(t-w.draw,0,ziehzeit(g)):0;
    const wechsel=menu?0:Math.max(w.outgoing?.drop||0,ziehen);
    const run=ramp(w.sprint,.025,1)*free;
    const view={menu,install,wechsel,live:dt>0,laufziel:options.laufziel,airtime:landed<0?-1:move-landed,pair:g.akimbo,ratio:aspect,left:menu?.left??options.leftHanded,width:canvas.width,height:canvas.height,fov:camera.fov,aim,free,amount,strike,heavy:!!w.swing?.alt||!!w.contact?.alt,u,fit,step,bob,raise,reach,run,
      lag:(clamp((yaw-p.yaw)*2+.5)-.5-.12*dive*(p.motion?.side||0))*sway,nod:(clamp((pitch-p.pitch)*2+.5)-.5)*sway,
      shake:pulse(t-(p.hurt??-1),0,.035,.062,.22)*amount,
      drop:Math.max(wechsel,s.hof||s.practice||s.op?0:1-ramp(t,1.64,1.93)),
      reduced:!!options.flash};
    rig.flash=0;
    for(const a of Object.values(rig.articles.items))a.visible=false;
    for(const h of [rig.L,rig.R]){h.thumb.rotation.set(0,0,0);h.finger.rotation.set(0,0,0);}
    // Beim Repetieren löst sich das Auge kurz vom Glas. Nur das sichtbare
    // Modell sinkt, die Weltkamera und ihre Zielrichtung bleiben unverändert.
    const schuss=w.pulses.at(-1),alter=t-(schuss?.time??-9);
    const kammer=id==='fern'?pulse(alter,.134,.288,.977,1.148):
      id==='m95'||id==='mosin'?pulse(alter/(schuss?.rate||1),.07,.18,.86,.982):0;
    // Den Klapp- oder Kippweg vor dem Übergang zur Vollbildoptik zeigen.
    const einschwenken=g.optic==='hybrid'||g.optic==='side'?ramp(t-(w.optikAb??-1),.08,.21):1;
    root.visible=!zieheGlas(g,variantFor(w,g),aspect,aim*(1-kammer)*einschwenken,w.optic);
    const [right,left]=teile;
    if(left)left.body.visible=false;
    const rightLast=g.akimbo&&ladespur(w,g,t,'R').hand==='R';
    if(rightLast)mount(rig,s,left,view);
    mount(rig,s,right,view);
    const schutz53=!menu&&!install&&!w.outgoing&&schild53(w);
    if(deckung53)deckung53.visible=false;
    if(schutz53){
      if(!deckung53){
        bereitstellen('shield',false)
        const platte=rig.guns.shield[0]
        platte.body.visible=false
        deckung53=platte.guard.clone()
        deckung53.name='Schild mit Holsterwaffe'
        root.add(deckung53)
      }
      const offen=w.reload||w.inspect||g.fireAt>t||s.pose
      deckung53.visible=true
      deckung53.position.set((-163-125*w.aim-(offen?96:0))*fit,-131+64*w.aim-(offen?150:0),-515)
      deckung53.rotation.set(offen?.26:0,-.12,offen?.22:0)
      if(!offen)track(rig.L.g,deckung53,-30,-32,86,0,.15,.32,1)
    }
    if(g.akimbo&&!rightLast)mount(rig,s,left,view);
    if(g.akimbo&&install&&install.before.muzzle!==install.after.muzzle&&!install.loadLeft){
      // Erst greift links an die rechte Mündung, dann rechts an die linke.
      // Währenddessen liegt die jeweils andere Waffe tief im Holster.
      const zweite=install.phase>=.5,k=install.phase*2-(zweite?1:0);
      const held=zweite?left:right,rest=zweite?right:left,hand=zweite?rig.R:rig.L;
      const holster=pulse(k,0,.14,.83,1),reach=pulse(k,.04,.21,.75,.96);
      rest.body.position.y-=605*holster;
      rest.body.visible=holster<.87;rest.body.updateMatrixWorld(true);
      track(hand.g,rest.body,rest.side*3,-66,8,-.13,0,0,holster);
      track(hand.g,held.aufsatz,-held.side*19,-7,-47,.17,.14,1.03+.61*Math.sin(k*12),reach);
    }
    if(menu){
      anker(right,camera,points);
      if(g.akimbo)anker(left,camera,points.L??={});
      else delete points.L;
    }
    else if(!w.install)interact(rig,s,fit,free);
    if(!strike&&(s.held||pose)){
      for(const [i,h] of [rig.L,rig.R].entries()){
        before[i].at.copy(h.g.position);before[i].turn.copy(h.g.quaternion);
      }
      act(rig,s,u,reach,fit);
      for(const [i,h] of [rig.L,rig.R].entries()){
        h.g.position.lerp(before[i].at,1-reach);
        h.g.quaternion.slerp(before[i].turn,1-reach);
      }
    }
    for(const h of [rig.L,rig.R]){
      wrist.set(20*h.side,-26,46).applyQuaternion(h.g.quaternion).add(h.g.position);
      const contact=free*Math.max(w.near||0,clamp(h.side*(w.wallSide||0)));
      elbow.set(h.side*(216+63*fit-56*contact),-294+raise*.51+38*contact-h.feder,-59+44*contact+h.feder);
      if(menu&&g.akimbo&&istTrommel(g.magazine)&&h.side===(view.left?1:-1)){
        // Am unteren Paargriff läuft der Ärmel seitlich aus dem Bild.
        // Bei senkrechtem Abgang läge er über der zweiten Trommel.
        const k=ramp(menu.time,.018,.238);
        elbow.lerp(tmp.set(wrist.x+h.side*384,wrist.y-256,wrist.z+311),k);
      }
      // Beim Prüfen den Ellenbogen unter den Handballen nehmen.
      // Dadurch führt der Ärmel aus dem Bild, ohne den Griff zu lösen.
      if(view.pruefgriff){
        // Auch bei weit vorgestreckten Händen und im Hochformat muss
        // der ganze Ärmelsaum unterhalb der Kamera bleiben.
        const rand=Math.tan(camera.fov*Math.PI/360);
        const laenge=Math.max(1,(wrist.y-rand*wrist.z+86)/(335+rand*246));
        elbow.lerp(tmp.set(h.side*128,-335,246).multiplyScalar(laenge).add(wrist),view.pruefgriff);
      }
      if(h.side>0)heckhaltung(right,g,view,elbow,wrist);
      aermel(h,elbow,wrist);
    }
    return w;
  }
  // Beide Kameras haben verschiedene Sichtfelder. Die projizierte Düsenlippe
  // liegt im Weltbild auf der Tiefe des echten, kollisionsgeprüften Austritts.
  // Diese Pose auch im zweiten Durchgang nutzen, damit der Arm nur einmal federt.
  const lip=V(),depth=V();
  let posed=null,welt=null;
  // Der Blitzanker folgt auch stummen Werkzeugen, dem gewählten Rohr,
  // dem Unterlauf und dem Rücklauf des Verschlusses. Nur seine Position
  // verwenden, nicht seine wechselnde Grösse oder Drehung.
  function austritt(q,zweiter=false){
    if(!posed||!root.visible||q.owner==='guard')return null;
    const g=current(posed.w);
    if((q.carrier||q.item)!==g.id||!q.origin)return null;
    const a=rig.guns[g.id][q.hand==='L'?1:0];
    if(!a?.body.visible||a.neu?.handwaffe142?.visible===false)return null;
    const p=g.id==='alpenblick'&&q.markierung142?
      a.body.worldToLocal(a.neu.laser142.getWorldPosition(V())):laufspitze(a,q.lauf);
    if(doppel128[g.id]&&q.lauf!=null)p.x=(q.lauf===0?-1:1)*doppel128[g.id];
    if(g.id==='double'){
      const paar=posed.w.pulses.findLast(e=>e.hand===(q.hand??'R'));
      const links=zweiter||(q.lauf!=null?q.lauf===1:paar?.alt&&q.serial===paar.serial+1);
      if(links||q.lauf===0)p.x=(links?-1:1)*mp43Abstand(g.barrel);
    }
    if(g.id==='tkb059'&&typeof zweiter==='number')p.x=(zweiter-1)*25;
    if(g.id==='cop357'&&q.fromChamber!=null){
      p.x=q.fromChamber%2?10:-10;
      p.y=a.height+(q.fromChamber>1?10:-10);
    }
    if(g.id==='lemat'&&q.alt!=null){
      p.z+=5*(+!!q.alt-+(p.y<a.height));
      p.y=a.height-(q.alt?32:0);
    }
    if(g.id==='quad'&&q.tube!=null){
      p.x=q.tube%2?46:-46;
      p.y=a.height+(q.tube<2?46:-46);
    }
    a.body.localToWorld(p).project(camera);
    const z=depth.copy(zweiter&&q.zweiterUrsprung||q.origin).project(welt).z;
    if(!Number.isFinite(p.x+p.y+z)||p.z>1||z< -1||z>1)return null;
    p.z=z;
    return p.unproject(welt);
  }
  // Den sichtbaren Auswurfpunkt und seine Richtung einmalig aus der
  // Handkamera übernehmen. Danach ist die Hülse frei in der Welt.
  function auswurf(e){
    if(!posed||!root.visible)return null;
    const g=current(posed.w);
    if(e.id!==g.id&&e.id!==g.support)return null;
    const a=rig.guns[g.id][e.hand==='L'?1:0];
    if(!a?.body.visible||a.neu?.handwaffe142?.visible===false)return null;
    const ort=e.type==='spentMag'?magazinpose(a,e):auswurfpose(a,e);
    if(!ort||ort.p.z>=-45){ort?.freigeben?.();return null;}
    if(ort.modell)ort.skala=.001*camera.projectionMatrix.elements[5]/welt.projectionMatrix.elements[5];
    const {p,v,lage}=ort;
    const tiefe=depth.set(0,0,p.z*.001).applyMatrix4(welt.projectionMatrix).z;
    p.project(camera);
    p.z=tiefe;
    p.unproject(welt);
    v.applyQuaternion(welt.quaternion);
    lage.premultiply(welt.quaternion);
    return ort;
  }
  // Eine seitliche Werkstattkamera sieht weiter als die Handkamera.
  // Die Griffpunkte bleiben fest. Nur den Stoff hinter dem Bund bis
  // über den Bildrand führen, auch bei einem schrägen Blick von oben.
  function werkstattaermel(kamera,mitte){
    const hoch=tmp.set(0,1,0).applyQuaternion(kamera.quaternion);
    for(const h of [rig.L,rig.R]){
      wrist.copy(h.sleeve.bund.position);
      const hoehe=attach.subVectors(wrist,mitte).dot(hoch);
      elbow.set((h.side*247-wrist.x)/330,-1,.56);
      const fall=-elbow.dot(hoch);
      if(fall<.65)elbow.addScaledVector(hoch,fall-.65);
      const laenge=Math.max(245,(hoehe+kamera.top+87)/Math.max(.65,fall));
      elbow.multiplyScalar(laenge).add(wrist);
      aermel(h,elbow,wrist);
    }
  }
  // Eine zum Zeitpunkt der Vorführung gestellte Pose. Die Werkstatt liest
  // die Gelenke, ohne Teile umzuhängen oder ein Spielinventar zu ändern.
  function probe(renderer,s,options){
    poseHands(renderer,s,0,options);
    plateLight(renderer.domElement.width,renderer.domElement.height,0,s.w);
    // mount aktualisiert bereits die gesamte Waffenhierarchie für die
    // Handkontakte. Auch der zweite Holstergriff aktualisiert seine Matrix.
    return rig.guns[current(s.w).id];
  }
  function outlet(renderer,s,dt,options,worldCamera,auswerfen=false){
    posed=null;
    const w=s.w;
    const g=current(w),welle=s.fireWaves?.at(-1);
    const unten=g.support==='flamme'&&g.under?.active&&welle?.version===3&&welle.carrier===g.id;
    const jet=welle&&(unten||Number.isFinite(w.ignite)&&g.id==='flamer');
    // Auch ein eingehakter oder zurücklaufender Greifer braucht den
    // projizierten Anfang der Leine nach dem Ende des Schussimpulses.
    const seil=g.id==='gaemse'&&(w.seil136||w.einholen136);
    const strahl=g.id==='alpenblick'&&w.laser142!=null&&w.punkt142||g.id==='gletscher'&&s.strahl142?.bis>s.t;
    if(w.outgoing||!auswerfen&&!jet&&!seil&&!strahl&&!(s.t-w.pulses.at(-1)?.time<.22))return null;
    poseHands(renderer,s,dt,options);posed=s;welt=worldCamera;
    camera.updateMatrixWorld();
    if(!jet)return null;
    const nozzle=unten?rig.guns[g.id][0].module.flamme.lippe:rig.guns.flamer[0].nozzle;
    nozzle.updateWorldMatrix(true,false);
    lip.set(0,0,unten?0:-50).applyMatrix4(nozzle.matrixWorld).project(camera);
    lip.z=depth.copy(muzzle(s)).project(worldCamera).z;
    return lip.unproject(worldCamera);
  }
  function render(renderer,s,dt,options={}){
    const w=posed===s?s.w:poseHands(renderer,s,dt,options),canvas=renderer.domElement;
    posed=null;
    plateLight(canvas.width,canvas.height,rig.flash,w);
    const auto=renderer.autoClear,schild=s.montage?.gun.id==='shield',sichtbar=root.visible;
    try{
      if(schild)root.visible=false;
      spritzer.start();
      if(root.visible)spritzer.griff(rig,current(w),s,options);
      spritzer.ende();
      renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);
      if(schild){
        const v=schildVorschau(renderer,s.montage,benchModel);
        anker(v,v.camera,points);
      }
    }finally{root.visible=sichtbar;renderer.autoClear=auto;}
    plateLight(canvas.width,canvas.height,0);
  }
  return {scene,camera,render,outlet,austritt,auswurf,probe,werkstattaermel,anchors:()=>points};
}
