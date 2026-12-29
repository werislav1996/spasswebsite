import {arsenal142} from './arsenal142.js'
import {arsenal138} from './arsenal138.js'
import {arsenal136} from './arsenal136.js'
import {arsenal128} from './arsenal128.js'
import {arsenal120} from './arsenal120.js'
import {arsenal112} from './arsenal112-profile.js'
// Eine Kennung pro Grundmodell. art steuert die Mechanik, klasse die Suche und den Platz.
// Zahlen sind Spielwerte in der Reihenfolge von waffenprofil.js.
import {profil} from './waffenprofil.js'
const flinte='Flinten und Werfer',pistole='Kurzwaffen',mp='Maschinenpistolen',gewehr='Gewehre',fern='Präzision'
const holz={stock:'wood pad',griff:'wood leather'},kurz={stock:'none',griff:'wood rubber'}
const mg={...holz,stuetze:'bipod none',modus:'auto'}
const modern={stock:'factory pad',griff:'rubber contour',mund:'standard suppressor brake',visier:'iron dot prism',laser:true}
function modell(art,klasse,name,preis,magazine,werte,hint,teile){
 return {art,...profil(name,preis,klasse,typeof magazine==='number'?{standard:magazine}:magazine,werte,hint,teile)}
}
export const arsenal100={
 w1887:modell('lever',flinte,'Winchester Model 1887',1450,{standard:5,long:7},
  [.89,.245,12.4,.44,3.18,3.56,18,.078,.89,24,10],'Unterhebel und einzeln geladene Patronen. Im Paar dreht jede Hand ihre Flinte unabhängig.',
  {...holz,stock:'none wood',lauf:'KSV',paar:true,visier:'iron dot reflex',mund:'standard suppressor',laser:true}),
 hs10:modell('tube',flinte,'High Standard Model 10B',1650,{standard:4,long:6},
  [.34,.194,9,.29,2.61,2.97,15,.08,.76,21,9],'Kompakte halbautomatische Bullpup-Flinte. Einzeln nachladen, auch als Paar.',
  {stock:'body',griff:'rubber tape',paar:true,lauf:'SV',visier:'iron dot reflex',mund:'standard suppressor',laser:true}),
 benelli:modell('tube',flinte,'Benelli M4 Super 90',1750,{standard:5,long:7},
  [.318,.216,8.4,.26,3.19,3.51,17,.057,.91,28,9],'Halbautomatik mit schmaler Garbe. Das Rohr lässt sich zwischendurch auffüllen.',
  {...modern,stock:'factory telescopic',visier:'iron dot holo',mund:'standard suppressor brake',lauf:'KSV'}),
 w1897:modell('pump',flinte,'Winchester Model 1897',1150,5,
  [.76,.278,12.1,.42,3.43,3.82,19,.072,.97,25,10],'Beim Repetieren fährt der Verschluss sichtbar über den aussenliegenden Hahn.',{...holz,lauf:'KSV',modus:'pump'}),
 striker:modell('cylinder',flinte,'Armsel Striker',1850,12,
  [.39,.295,10.2,.35,5.71,6.35,15,.085,.89,22,9],'Zwölf Kammern, einzeln befüllt. Die grosse Trommel bleibt am Gehäuse.',
  {lauf:'KSV',stock:'fold',griff:'rubber tape steep skeleton',modus:'single'}),
 shockwave:modell('pump',flinte,'Mossberg 590 Shockwave',1050,5,
  [.69,.168,14,.38,2.78,3.11,17,.094,.69,18,10],'Kurzer Vorderschaft mit Handschlaufe. Schnell im Anschlag, breite Garbe.',
  {lauf:'SV',stock:'none',griff:'rubber wood',visier:'iron dot',laser:true,modus:'pump'}),
 six12:modell('cassette',flinte,'Crye Precision SIX12',2050,6,
  [.35,.226,8.6,.283,2.26,2.62,16,.066,.77,24,9],'Prototyp mit sechs Kammern. Beim Laden wird die gesamte Trommel gewechselt.',
  {stock:'body pad',griff:'rubber contour',visier:'iron dot holo',laser:true}),
 p08:modell('pistol',pistole,'Luger P08',600,8,
  [.205,.123,3.6,.144,1.18,1.52,41,.012,.61,82],'Der Kniegelenkverschluss klappt beim Schuss nach oben. Auch als Paar.',{...kurz,lauf:'SV',paar:true,visier:'iron dot reflex',laser:true,mund:'standard suppressor'}),
 saa:modell('cylinder',pistole,'Colt Single Action Army',850,6,
  [.51,.185,8.7,.31,3.91,4.37,74,.021,.7,85],'Der Daumen spannt den Hahn. Die Ladeklappe gibt eine Kammer nach der anderen frei.',
  {...kurz,griff:'wood leather',lauf:'KSV',paar:true,laser:true}),
 m1911:modell('pistol',pistole,'Colt M1911A1',700,{standard:7,long:8},
  [.202,.136,4.7,.183,1.16,1.42,49,.015,.62,81],'Kurzer kräftiger Impuls. Beim letzten Schuss bleibt der Schlitten hinten.',{...kurz,paar:true,laser:true,griff:'wood rubber leather contour',visier:'iron dot',lauf:'SVP',mund:'standard suppressor brake'}),
 vp9:modell('manual',pistole,'B&T VP9',950,5,
  [.91,.155,2.25,.19,1.64,2.04,61,.009,.71,58],'Schweizer Repetierpistole mit integriertem Dämpfer. Nach jedem Schuss von Hand repetieren.',
  {stock:'none',griff:'rubber tape',mund:'suppressor',visier:'iron reflex'}),
 m92:modell('pistol',pistole,'Beretta 92FS',750,{standard:15,long:20},
  [.163,.13,3.3,.132,1.12,1.38,34,.017,.64,80],'Offener Schlitten mit sichtbarem Lauf. Schnelle Wechsel zwischen den Händen.',
  {...kurz,paar:true,lauf:'SV',laser:true,mund:'standard suppressor',visier:'iron dot reflex'}),
 rhino:modell('cylinder',pistole,'Chiappa Rhino 60DS',1100,6,
  [.369,.172,6,.232,2.98,3.26,69,.014,.69,91],'Tiefer Lauf unter der Trommel. Die Mündung steigt beim Schuss nur wenig.',
  {...kurz,laser:true,visier:'iron dot reflex',extra:['speedloader']}),
 p210:modell('pistol',pistole,'SIG P210',875,8,
  [.219,.149,3.4,.124,1.27,1.59,46,.006,.65,96],'Schweizer Pistole 49. Der schmale Schlitten läuft im Rahmen.',{...kurz,griff:'wood contour',lauf:'SVP',visier:'iron dot reflex',laser:true,mund:'standard suppressor'}),
 ppsh:modell('drum',mp,'PPSh-41',1300,{standard:35,drum:71},
  [.068,.206,2.85,.144,2.15,2.44,24,.023,.86,74],'Schnelle Schussfolge mit gebogenem Kasten oder grosser Trommel.',{...holz,modus:'auto single',visier:'iron dot reflex',laser:true,mund:'standard suppressor'}),
 thompson:modell('drum',mp,'Thompson M1928',1375,{standard:20,long:30,drum:50},
  [.087,.215,3.43,.163,1.99,2.32,32,.022,.88,78],'Der Ladegriff läuft auf der Oberseite. Kasten oder Trommel und abnehmbarer Holzschaft.',
  {...holz,stock:'wood none',modus:'auto single',stuetze:'vertical none',visier:'iron dot reflex',laser:true,mund:'standard suppressor'}),
 mp40:modell('stick',mp,'MP 40',1000,32,
  [.118,.171,2.62,.146,1.81,2.1,29,.019,.83,78],'Ruhiger Takt und schmale Klappstütze.',{stock:'wire',griff:'tape leather rubber',modus:'auto',lauf:'KSV',visier:'iron dot holo',mund:'standard suppressor',laser:true}),
 mac10:modell('stick',mp,'MAC-10',1175,{standard:30,light:15},
  [.056,.121,3.24,.167,1.28,1.6,27,.033,.57,60],'Kurze Feuerstösse aus einer oder beiden Händen.',{stock:'telescopic none',griff:'rubber tape',modus:'auto single',mund:'standard suppressor',paar:true,visier:'iron dot reflex',laser:true}),
 vz61:modell('stick',mp,'Škorpion vz. 61',925,{standard:10,long:20},
  [.074,.114,2.1,.113,1.18,1.51,23,.024,.55,61],'Kompaktes Gehäuse mit Drahtstütze und kurzem Magazin. Auch als Paar.',
  {...kurz,mund:'standard suppressor',stock:'wire none',modus:'single auto',paar:true,visier:'iron dot reflex',laser:true}),
 garand:modell('clip',gewehr,'M1 Garand',1400,8,
  [.264,.248,7.2,.275,2.13,1.83,81,.012,.98,120],'Acht Patronen im Laderahmen. Nach der letzten Patrone springt er mit einem hellen Ping heraus.',
  {...holz,visier:'iron scope dot prism',zoom:[2,4],lauf:'SVP',mund:'standard suppressor',laser:true}),
 fal:modell('stick',gewehr,'FN FAL',1550,{standard:20,long:30,light:10},
  [.111,.241,6.6,.243,2.08,2.43,64,.014,.99,114],'Kräftiger Impuls im Dauerfeuer. B schaltet auf Einzel zurück.',
  {...modern,stock:'factory wood',modus:'single auto',visier:'iron dot holo prism scope',lauf:'KSHP',mund:'standard suppressor brake flash',stuetze:'none bipod'}),
 an94:modell('stick',gewehr,'AN-94',2000,{standard:30,long:45},
  [.1,.22,4.1,.192,1.96,2.36,42,.012,.92,102],'B wählt die schnelle Zweiersalve. Die zweite Patrone folgt vor dem vollen Rückstoss.',
  {...modern,visier:'iron dot holo prism scope',stock:'fold',modus:'single burst auto'}),
 stg44:modell('stick',gewehr,'StG 44',1325,30,
  [.115,.263,4.9,.222,2.16,2.54,47,.02,.93,96],'Langsamer Takt, gebogenes Magazin und gelochter Handschutz.',{...holz,modus:'auto single',visier:'iron dot holo prism',lauf:'KSH',mund:'standard suppressor brake',laser:true}),
 wa2000:modell('bullpup',fern,'Walther WA 2000',2500,6,
  [.427,.34,6.1,.283,2.5,2.92,111,.0039,.88,146],'Halbautomatische Bullpup. Das Magazin sitzt hinter der Schusshand.',
  {stock:'body pad',griff:'wood contour',visier:'scope',zoom:[4,8],lauf:'SP',stuetze:'bipod none'}),
 mosin:modell('strip',fern,'Mosin-Nagant M91/30',1075,5,
  [1.05,.308,9.7,.48,2.52,3.05,136,.006,1.08,143],'Langer Repetierweg. Der Ladestreifen füllt die freien Plätze von oben.',
  {...holz,visier:'iron scope',zoom:[3.5,4]}),
 g3:modell('stick',gewehr,'HK G3A3',1575,{standard:20,light:5,long:30},
  [.106,.253,6.9,.245,2.13,2.65,62,.013,.99,118],'Nach dem leeren Magazinwechsel schlägt die Hand den Spannhebel aus der Rast.',
  {...modern,lauf:'SHP',mund:'standard suppressor brake flash',visier:'iron scope dot holo prism',modus:'single auto',stuetze:'none bipod'}),
 sg553:modell('stick',gewehr,'SIG SG 553',1625,{standard:20,long:30,clear:20,light:10},
  [.086,.17,3.9,.16,1.63,1.98,38,.016,.76,86],'Kompaktes Gewehr mit Klappschaft. B wählt Einzelschuss, Dreiersalve oder Dauerfeuer.',
  {...modern,stock:'fold telescopic',lauf:'SVH',mund:'standard suppressor brake flash linear',visier:'iron dot holo prism hybrid',modus:'single burst auto',stuetze:'none vertical angled kurz'}),
 mg34:modell('belt',gewehr,'MG 34',1975,{standard:50,long:100,light:35},
  [.075,.318,5,.242,3.53,4.16,44,.021,1.04,117],'Gurtzuführung unter dem Deckel. Auch im Einzelfeuer einsetzbar.',{...mg,modus:'auto single',visier:'iron dot prism',lauf:'SH',mund:'standard suppressor',laser:true}),
 m1919:modell('belt',gewehr,'Browning M1919A6',2100,{standard:100,long:150},
  [.126,.395,6.8,.31,4.19,4.82,54,.024,1.09,121],'Schwere Gurtwaffe mit Schulterstütze und langem Lochmantel.',
  {...mg,stock:'factory pad',griff:'rubber tape',reserve:175}),
 lewis:modell('pan',gewehr,'Lewis Gun',1825,{standard:47,drum:97},
  [.108,.31,5.71,.239,2.84,3.2,49,.022,1.06,115],'Das Tellermagazin dreht sich oben auf dem Gehäuse mit jedem Schuss.',mg),
 chauchat:modell('curved',gewehr,'Chauchat Mle 1915',1225,20,
  [.247,.293,7.4,.284,2.41,2.89,66,.025,1.02,104],'Langsamer Rücklauf und markantes halbmondförmiges Magazin.',{...mg,modus:'auto single'}),
 m95:modell('bolt',fern,'Barrett M95',2850,5,
  [1.46,.52,19.5,.715,3.16,3.74,255,.004,1.19,162],'Bullpup-Repetierer. Der Kammerstängel sitzt hinter dem Griff.',
  {lauf:'SP',stock:'body pad',griff:'rubber contour',mund:'brake',visier:'scope thermal',zoom:[6,12],stuetze:'bipod none',reserve:8}),
 bren:modell('top',gewehr,'Bren Mk I',1700,30,
  [.122,.284,5.14,.23,2.19,2.62,48,.016,.99,120],'Das gebogene Magazin sitzt oben neben der seitlichen Visierlinie.',{...mg,modus:'auto single'}),
 dp27:modell('pan',gewehr,'DP-27',1650,47,
  [.11,.319,5.35,.259,2.97,3.41,51,.021,1.04,116],'Flaches Tellermagazin mit 47 Plätzen und schmalem Laufmantel.',mg),
 m1918:modell('stick',gewehr,'Browning M1918A2 BAR',1525,{standard:20,light:10},
  [.143,.286,6.13,.225,2.15,2.55,56,.016,1,118],'Kurzes Kastenmagazin. Die Schulterstütze fängt den langen Rücklauf ab.',{...mg,lauf:'SH'}),
 mag58:modell('belt',gewehr,'FN MAG',2100,{standard:100,long:200,light:50},
  [.082,.33,5.24,.25,3.79,4.4,49,.023,1.08,121],'Gurtkasten mit drei Grössen. Ein grösserer Kasten behält den bisherigen Füllstand.',
  {...mg,stock:'factory wood',griff:'rubber tape',visier:'iron dot holo prism',laser:true,lauf:'KSH',reserve:200,mund:'standard suppressor flash'}),
 rpd:modell('belt',gewehr,'RPD',1775,100,
  [.092,.297,4.41,.213,3.49,4.1,42,.022,.97,105],'Der Gurt läuft aus einem runden Behälter unter dem Gehäuse.',{...mg,reserve:200})
}
// Die Ausgabe 100 bleibt als eigener Filter und für alte Munitionsprofile erhalten.
export const neu100=Object.keys(arsenal100)
Object.assign(arsenal100,arsenal112,arsenal120,arsenal128,arsenal136,arsenal138,arsenal142)
export const modelleAb64=Object.keys(arsenal100)
