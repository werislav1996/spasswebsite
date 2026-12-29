import {magazinformen} from './ausruestung.js'
import {gehaeuse} from './werkstatt-teile.js'
import {paare92,abstand92} from './werkstatt-92.js'

// Je Paar Blickseite, Neigung und Reihenfolge festlegen. Die Daten werden
// nur einmal für die Katalogteile aufbereitet. Mehrere Gehäuse teilen sich
// die Aufnahme desselben Magazins, der Zielpunkt folgt dem echten Schacht.
const modelle={
 pistol:['P226',-2.22,.28],compact:['P229',2.37,.24],revolver:['Model 29',-2.42,.39],
 eagle:['Desert Eagle',2.19,.32],g18:['Glock 18',-2.36,.33],b93:['Raffica',2.35,.48],
 sw500:['Model 500',-2.13,.27],c96:['Mauser C96',2.46,.46],mp:['UMP45',-2.24,.34],
 mp5:['MP5',2.15,.27],uzi:['Mini Uzi',-2.37,.23],p90:['P90',2.21,.68],
 vector:['Vector',-2.34,.26],mp7:['MP7',2.32,.29],bizon:['Bizon',-2.14,.04],
 fmg9:['FMG-9',2.38,.47],mp9:['MP9',-2.31,.37],double:['MP-43',2.12,.44],
 w1887:['Winchester 1887',-2.23,.15],hs10:['Model 10B',2.14,.31],shockwave:['Shockwave',-2.31,.19],
 p08:['P08',2.37,.51],saa:['Single Action',-2.33,.38],m1911:['M1911',2.23,.31],
 vp9:['VP9',-2.28,.42],m92:['Beretta 92FS',2.27,.44],rhino:['Rhino',-2.41,.21],
 p210:['P210',2.42,.32],ppsh:['PPSh',-2.15,.39],thompson:['Thompson',2.19,.25],
 mp40:['MP 40',-2.16,.27],mac10:['MAC-10',2.31,.46],vz61:['Škorpion',-2.42,.35],
 cop357:['COP 357',2.42,.56],lemat:['LeMat',-2.24,.38],gyrojet:['Gyrojet',2.36,.27],
 calico:['Calico',-2.26,.63],rsh12:['RSh-12',2.32,.17],judge:['Judge',-2.19,.37],
 alien:['Alien',2.33,.49],axe:['Henry Axe',-2.19,.06],af2011:['AF2011',2.4,.42],
 chronos:['Chronos',-2.3,.26]
}
// Ansicht und Verlauf beziehen sich auf die Gehäuseform. Die obere Bahn
// bleibt für Obermagazine frei, Hebel und Abzüge sieht man von unten.
const rahmen={
 zwilling110:['beide Karabinerrahmen im Rückstoss','shot',-.44,.19],
 spule105:['beide Wendelspeicher anheben','reload',.36,.21],
 kurzrahmen:['beide Seiten eindrehen','inspect',.43,-.16],
 langrahmen:['vom Heck zur Front','inspect',-.54,.05],
 karabinerrahmen:['beide Anschläge abfangen','shot',.35,.17],
 modern29:['die Oberseiten vergleichen','inspect',-.39,.25],
 frei29:['Griffwechsel beim Laden','reload',.42,-.26],
 kitmodern:['Gegentakt im Paar','shot',-.34,.11],
 fensterlauf:['durch die Öffnungen blicken','inspect',.28,.06],
 karabiner:['beide Rückläufe verfolgen','shot',-.38,.11],
 schulterbogen:['die Bögen anheben','inspect',-.4,-.23],
 bullpup:['beide Heckschächte füllen','reload',-.45,-.44],
 stufe:['Schusswechsel über den Stufen','shot',-.37,.21],
 ultrakurz:['kurze Fronten eindrehen','inspect',.3,-.07],
 oberkanal:['über die beiden Kanäle blicken','inspect',-.4,.19],
 spant:['beide Schächte von unten','reload',.4,-.47],
 schneckenrahmen:['die Unterseiten vergleichen','inspect',.37,-.26],
 gelenkrahmen:['beide Bügel im Schusswechsel','shot',-.46,.22],
 kippsteg:['nacheinander aufklappen','reload',.49,-.08],
 frei32:['Rücklauf links und rechts','shot',.37,.15],
 skelett61:['offene Heckbögen vergleichen','inspect',-.43,-.13],
 langbuegel:['Hebel nacheinander kippen','inspect',.43,-.38],
 kurzheck:['über beide Röhren laden','reload',-.36,-.37],
 pumpsteg:['zwei Repetierwege','shot',-.29,-.26],
 modern29c:['die Ladeöffnungen wechseln','reload',.45,-.43],
 frei29c:['die Vordergriffe vergleichen','inspect',-.35,-.22],
 ringlauf:['die Hülsen gegeneinander kippen','inspect',.26,.11],
 phosphat:['am offenen Schacht wechseln','reload',-.42,-.31],
 bronze:['beide Griffstücke eindrehen','inspect',.32,.02],
 klassik112:['beide Flanken vergleichen','inspect',.41,-.09],
 modern112:['Rückstoss im Wechsel','shot',-.48,.14],
 frei112:['nacheinander laden','reload',-.33,-.29],
 kittaktik:['beide Griffseiten prüfen','inspect',-.36,-.17],
 strebe96:['Blick durch die offenen Streben','inspect',.52,-.23]
}

// Der Schusswechsel beginnt auf der Gegenseite der Serienprobe. Längere
// Rahmen geben der zweiten Hand vor dem Abziehen etwas mehr Zeit.
export function abstand95(g){
 const t=abstand92(g.id),kurz=g.gehaeuse==='kitmodern'||g.gehaeuse==='frei32'
 return -Math.sign(t)*Math.round(Math.abs(t)*(kurz?.76:.91)+(kurz?6:13))
}

// Titel, Ausgangsfüllung, seitlicher Bogen, Kamerahöhe und Nähe zum
// Schacht. Die Hand öffnet sich beim Abwurf anders als beim Rückbehalt.
const magazine={
 long:['Beide Langmagazine am Boden führen','taktisch',.36,-.18,.5],
 extra:['Die langen Kästen nacheinander abfangen','leer',-.48,-.29,.37],
 stick:['Überlange Magazine von unten ansetzen','taktisch',.52,-.32,.38],
 drum:['Zwei Trommeln am Rand aufnehmen','taktisch',-.44,-.28,.41],
 twin:['Beide Doppeltrommeln von unten stützen','taktisch',.38,-.35,.32],
 compactDrum:['Kurze Trommeln nacheinander einrasten','leer',-.49,-.11,.51],
 curve:['Zwei Bogenmagazine in den Schacht kippen','taktisch',.51,-.17,.46],
 clear:['Beide Sichtfenster beim Wechsel verfolgen','schnell',-.39,.03,.55],
 light:['Kurze Kästen an beiden Griffen wechseln','leer',.3,-.07,.52],
 rad75:['Beide Klarsichttrommeln unterfassen','taktisch',.49,-.21,.36],
 speiche80:['Speichentrommeln am Aussenring führen','leer',-.31,-.14,.39]
}
const besondere={
 c96:{
  long:['Ladestreifen über beiden Langkästen','leer',.31,.84,.47],
  bruecke85:['Durch beide Brücken nachladen','leer',-.34,.77,.54]
 },
 p90:{
  light:['Zwei leichte Obermagazine flach einsetzen','leer',-.44,.76,.45],
  clear:['Sichtfenster über beiden Schäften','taktisch',.36,.86,.52]
 },
 bizon:{
  long:['Lange Schnecken unter die Läufe führen','taktisch',-.54,-.26,.35],
  light:['Kurze Schnecken nacheinander einhängen','leer',.55,-.17,.46]
 },
 calico:{
  long:['Lange Schnecken über den Griffen','taktisch',.48,.74,.36],
  clear:['Beide Klarsichtschnecken abheben','taktisch',-.39,.9,.43],
  light:['Kompaktschnecken oben einrasten','leer',-.52,.73,.5],
  extra:['Die Stege beider Schnecken ausrichten','leer',.36,.84,.41]
 },
 w1887:{
  long:['Beide langen Röhren am Hebel nachfüllen','leer',.41,-.33,.38],
  steg90:['Patronen hinter beiden Messingstegen','leer',-.49,-.04,.4]
 },
 shockwave:{
  long:['Unter beiden Pumpgriffen nachladen','leer',-.52,-.37,.35],
  kurz90:['Kurze Sichtröhren einzeln füllen','leer',.47,-.1,.45]
 },
 hs10:{long:['Beide Röhren am Heck nachfüllen','leer',-.36,-.31,.39]},
 axe:{long:['Die Langröhren über den Hebeln bestücken','leer',.48,-.22,.45]}
}

export const ids95=Object.keys(modelle)
const filme={}
for(const id of ids95){
 const [name,yaw,pitch]=modelle[id],seite=Math.sign(yaw),liste=filme[id]={}
 for(const [k,[form]] of Object.entries(gehaeuse[id])){
  if(paare92[id][k])continue
  const [aktion,art,bogen,hoehe]=rahmen[k]
  const wechsel=art==='shot'?'folge95':art==='reload'?'leer':undefined
  liste[k]={name:name+' · '+form+' · '+aktion,teil95:k,art,wechsel,kamera:'paar',
   yaw,pitch:pitch+hoehe,bogen:seite*bogen,tempo:art==='shot'?.5:.75}
 }
 for(const k of magazinformen(id)){
  if(k==='standard')continue
  const [aktion,wechsel,bogen,hoehe,naehe]=besondere[id]?.[k]??magazine[k]
  liste[k]={name:name+' · '+aktion,teil95:k,magazin95:true,art:'reload',wechsel,kamera:'paar',
   yaw:-yaw,pitch:hoehe+(pitch-.3)*.29,bogen:seite*bogen,naehe,tempo:wechsel==='schnell'?.5:.75}
 }
}
export const titel95=id=>Object.values(filme[id]??{}).map(q=>q.name)
export function zusatzproben95(g){
 if(!g.akimbo)return []
 const liste=filme[g.id]
 return liste?[liste[g.gehaeuse],liste[g.magazine]].filter(Boolean):[]
}
