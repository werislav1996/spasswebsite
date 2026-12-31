import {stoff} from './wind.js'
// Bernstrasse bis zur Alterssiedlung. Gebäudekanten aus swissBUILDINGS3D,
// Vorplätze nach SWISSIMAGE 2024 und den Gehwegen der amtlichen Vermessung.
// Die räumliche Ausgestaltung der Schaufenster und Gärten ist angenähert.
import {site} from './platzmodell.js'
import {surface} from './werkhallen.js'
import {vehicle} from './platzleben.js'
export const bernViews=[
 {address:'Bernstrasse 4',name:'Suzuki',wall:[-489.65,-132.78,-477.37,-136.83],photo:true,view:[-470,-123,.156],pano:[47.113449,7.8408948,318]},
 {address:'Bernstrasse 6',name:'Migros',wall:[-525.34,-128.01,-517.42,-126.81],photo:true,view:[-514,-113,.175],pano:[47.1133761,7.8402489,352]},
 {address:'Bernstrasse 11',name:'Hafnerei',wall:[-517.43,-111.09,-524.03,-110.47],photo:true,view:[-517,-120,.029],pano:[47.1133761,7.8402489,211]}
]
const ivory=0xece8d7,iron=0x404545,tin=0x9ba49e,moss=0x476331,glass=0x394b56,clay=0xb15c39,
  navy=0x254476,red=0xb34132,orange=0xee6725,sand=0xbab2a1,basalt=0x72746e,pi=Math.PI
const plaster={
 1441492:0xe3dac5,1441468:0xe4c9bc,502117160:0x807f78,9010555:0xb6ab94,1441469:0xe4e0cb,
 502117171:0xb6b59b,1441470:0xe4ca90,1441487:0xc97852,1441471:0xe1e0d4,1441440:0xddb59a,
 1441441:0xe5e2d6,1441442:0xe2dfd1,1441482:0xf1e9d7,1441480:0xe8d19f,1441444:0xebe2cb
}
export function bernHue(id){return plaster[id]}

export function bernVorplatz(){
 const a=[]
 const part=(surface,...r)=>a.push({surface,type:surface==='garden'?'garden':'yard',rings:[r]})
 // Der Schauraum liegt unter dem Parkdeck, die Fahnen auf der Grüninsel.
 part('drive',-496,-162,-447.4,-163,-444,-161,-438,-158,-450,-142,-460.5,-136,-471,-129.5,-478,-127,-494,-124)
 part('parkfeld',-495,-165,-490.4,-164,-486.7,-142,-491.7,-140.1)
 part('garden',-479.9,-128.1,-469.9,-132.4,-451.1,-144.1,-451.3,-142,-459.4,-136,-471,-129.2,-479.3,-126.9)
 part('slabs',-430.9,-153.5,-427.8,-155.5,-416.2,-153.3,-416.4,-150.8,-429.5,-150.2)
 part('drive',-491.7,-115.9,-458.1,-125,-457.3,-114.9,-463.5,-106.7,-483.6,-108.6,-490.8,-109.3)
 part('garden',-488.9,-114.8,-484,-115.6,-484.2,-111.8,-488.6,-111.7)
 // Die gepflasterte Zufahrt zum Velostand geht in die Rampe über.
 part('apron',-544.3,-152,-539.2,-147,-536,-136,-500,-136,-495.2,-125.3,-529,-119.7,-540.8,-123.2,-545.3,-133)
 part('gravel',-542.55,-137.7,-539.9,-136.7,-537.4,-131.8,-535.8,-126.1,-539.9,-126.7,-542.1,-130.5)
 part('slabs',-517.8,-130.3,-508.7,-129.6,-509.2,-126.4,-517.9,-126.4)
 part('drive',-530.9,-112.6,-491.6,-116.1,-490.6,-101.1,-516.9,-100.8,-517.1,-109.8,-530.9,-109.6)
 part('slabs',-530.9,-112.2,-516.6,-113.4,-516.3,-110.6,-530.5,-109.1)
 part('garden',-546,-105.4,-542.9,-108.8,-532.7,-109.3,-532.2,-103.3,-544.5,-100.7)
 part('garden',-561.6,-126.4,-560.7,-120.8,-562.1,-117.9,-567,-116.9,-574.7,-115.7,-574.1,-125.9)
 part('drive',-575.4,-116.4,-583.5,-114.7,-584.1,-128.3,-574.2,-127.6)
 part('apron',-573.4,-105.9,-562.9,-108.9,-561.8,-104.9,-573.4,-103.5)
 // Übergang zu den Vorgärten und Gewerbehöfen. Die seitlichen Hauswege
 // und die Absenkungen am Trottoir bleiben zwischen den Hecken frei.
 part('drive',-632.4,-108.3,-621.4,-111,-619.1,-104.2,-629.8,-100.8)
 part('drive',-618,-120,-608.4,-121.5,-604.9,-106.3,-613.5,-104.4)
 part('apron',-710.3,-85.8,-680.2,-95.3,-678.2,-90,-709.7,-79.5)
 part('drive',-713.3,-87.3,-710.3,-87.7,-706.7,-77.6,-712.3,-74.5)
 part('slabs',-742.6,-38.7,-736.2,-43.1,-740.7,-49.1,-746.4,-44.7)
 part('slabs',-733.91,-44.76,-735.1,-43.97,-738.7,-49.31,-737.46,-50.12)
 part('slabs',-808.2,-.4,-802.1,-6.1,-800.6,-4.4,-806.7,1.4)
 part('slabs',-805.75,-2.64,-804.82,-3.54,-800.87,.54,-801.78,1.43)
 part('drive',-846.2,32.6,-842.8,29.6,-835.7,35.9,-838.4,39.4)
 // Rasen, Bollensteine und Aufstellfläche der Alterssiedlung.
 part('drive',-826.6,41.2,-819.5,49.1,-858.1,101.3,-875.7,95.8)
 part('garden',-836.8,49.8,-835.2,53.7,-870,90.7,-871.8,86.8)
 part('splitt',-835.9,53.3,-834.9,54.1,-869.7,90.8,-870.7,90)
 return a
}

// Die Oberkanten der Stufen und der schmalen Einkaufswagenrampe
// gelten sowohl für das sichtbare Profil als auch für den Spieler.
export function bernStufen(add){
 const rect=(x,z,dx,dz,u,U,v,V,h)=>{
   const p=(a,b)=>[x+dx*a-dz*b,z+dz*a+dx*b]
   add([...p(u,v),...p(U,v),...p(U,V),...p(u,V)],'stone',h)
 }
 rect(-427.21,-152.62,-.81,.586,.16,2.16,0,.47,()=>-1.22)
 rect(-427.21,-152.62,-.81,.586,.16,2.16,.47,.74,()=>-1.34)
 const ramp=(x,z)=>-.79-Math.max(0,.989*(x+525.34)+.15*(z+128.01))*.13
 rect(-525.34,-128.01,.989,.15,-6.7,0,1.46,2.82,ramp)
 rect(-525.34,-128.01,.989,.15,0,8.4,1.46,2.82,ramp)
 rect(-525.34,-128.01,.989,.15,-6.7,-.02,-1.52,1.46,ramp)
 for(let j=0;j<7;j++)rect(-525.34,-128.01,.989,.15,-5.97,-3.13,2.82+j*.292,3.112+j*.292,()=>-.94-j*.156)
 for(let j=0;j<10;j++)rect(-531.97,-104.13,-.996,.086,-.65,.65,.462*j,.462*(j+1),()=>.06-.186*j)
}

function board(s,label,u,y,w,h,col,bg=ivory,v=.156){
 s.box(u,y,v,w+.09,h+.068,.13,bg)
 s.k.sign(label,...s.p(u,y,v+.07),w,h,-Math.atan2(s.f.dz,s.f.dx),col,bg)
}
function pane(s,u,y,w,h,col,door=false){
 const n=s.panes(u,w,y,h,2,glass,.086,()=>36.214)
 if(!n)return
 for(const q of [-1,1]){
   const t=u+q*w*.713
   s.box(t,y+n*.5,.098,w*.363,n,.087,col)
   for(let i=1;i<7;i++)s.box(t,y+i*n/7,.146,w*.362,.026,.025,iron)
 }
 s.box(u,y+(door?.34:.68)*n,.154,w,.043,.052,ivory)
}
function rail(s,left,right,h,v,colour=iron){
 const n=Math.ceil((right-left)/.186)
 for(let i=0;i<=n;i++)s.box(left+i*(right-left)/n,h+.47,v,.029,.949,.034,colour)
 for(const y of [h+.113,h+.941])s.box((left+right)/2,y,v,right-left+.055,.052,.055,colour)
}

function corner(wall){
 const s=wall(-427.21)
 s.door(1.16,1.15,0x463941,.217)
 s.box(1.16,-.21,.238,.91,1.83,.049,0x332f39)
 s.box(1.77,-.3,.248,.043,.223,.076,tin)
 s.box(1.16,1.603,.49,2.28,.155,1.08,iron)
 for(const u of [.229,2.09])s.box(u,1.386,.317,.118,.397,.661,iron)
 pane(s,1.16,2.13,1.04,2.11,0x524749,true)
 s.box(1.16,2.04,.348,1.54,.136,.785,basalt)
 rail(s,.433,1.887,2.073,.707)
 for(const x of [-417,-429.09]){
   const t=wall(x),trim=0x414043
   const windows=x===-417?[1.74,5.27,8.53]:[1.68,5.91]
   for(const u of windows)for(const y of [-.72,2.413])pane(t,u,y,1.415,1.787,trim)
   t.box(t.len*.5,1.572,.077,t.len*.773,.547,.142,0x643645)
 }
}

// Grädel. Glasflächen am Fuss des Parkdecks, Aussentreppe und Tore der Werkstatt.
function salon(wall){
 const blue=0x234990
 const f=wall(-489.65),side=wall(-477.37),shop=wall(-474.32)
 for(const w of [f,side]){
   w.panes(w.len*.5,w.len-.38,-1.78,2.69,Math.round(w.len/2.57),0x526d74)
   w.box(w.len/2,1.392,.207,w.len+.33,.812,.669,0x8e8b84)
   for(let j=0;j<3;j++)board(w,j===1?'Grädel & Cie':'SUZUKI',w.len*(j+.5)/3,1.352,3.48,.585,j===1?iron:blue,ivory,.631)
   rail(w,.08,w.len-.08,1.814,.31,tin)
 }
 f.box(7.37,-.614,.205,1.726,2.451,.104,tin)
 for(const t of [6.977,7.766]){
   f.box(t,-.579,.277,.704,2.186,.055,glass,3)
   f.box(t,-.844,.349,.032,.321,.121,ivory)
 }
 for(const u of [3.48,9.17,14.9,21.17]){
   for(const v of [-1,1])shop.gate(u+v*1.293,2.398,0,0x485156)
   shop.box(u,1.097,.391,4.98,.364,.106,glass,3)
 }
 board(shop,'Service',10.31,2.235,3.282,.736,ivory,navy)
 board(shop,'OPEL',15.44,2.235,6.75,.736,iron,0xffc844)
 // Offene Gitterstufen mit zwei Wangen. Das Deck gehört zur Kulisse.
 const y0=side.base(1.3,1.24),h=(1.814-y0)/21
 const pt=(i,v,a)=>side.p(1.3+i*.261,y0+i*h+a,v)
 for(let i=1;i<=21;i++)side.box(1.3+i*.261,y0+i*h-.037,1.24,.278,.074,1.496,tin,6)
 for(const v of [.516,1.96]){
   for(const a of [-.111,.527,.993])side.k.wire(...pt(0,v,a),...pt(21,v,a),a<0?.142:.053,tin,'box')
   for(let i=0;i<22;i+=3)side.k.wire(...pt(i,v,-.098),...pt(i,v,1),.055,tin)
 }
 side.ground.block([...side.at(1.15,.44),...side.at(6.94,.44),...side.at(6.94,2.03),...side.at(1.15,2.03)])
 const west=wall(-485.75)
 for(let i=0;i<5;i++)west.panes(2.6+5.03*i,3.99,-.8,1.59,3)
 const back=wall(-447.62)
 for(let i=0;i<7;i++)back.panes(3.18+5.1*i,3.95,.04,1.64,3)
}

// Markt. Die Gitterblende steht vor der Verglasung, der Eingang dahinter
// ist über Rampe und Treppe erreichbar. Das Werbesujet ist frei gestaltet.
function market(wall){
 const west=wall(-540.23),main=wall(-525.34),door=wall(-531.8),corner=wall(-542.51)
 for(const w of [west,corner,wall(-535.98),door,main]){
   w.box(w.len/2,2.998,.125,w.len+.04,1.19,.409,sand,37)
   for(let u=2.424;u<w.len;u+=2.44)w.box(u,2.998,.332,.021,1.193,.023,basalt)
 }
 for(const w of [main,door,corner]){
   const span=w.len*.981
   w.panes(w.len*.501,span,-.675,2.922,Math.round(span/1.7),0x303941)
   if(w===door)continue
   for(let i=.064;i<span;i+=.268)w.box(i,.888,.32,.023,2.87,.022,tin)
   for(let j=0;j<=11;j++)w.box(w.len*.5,-.559+j*.26,.319,span,.022,.027,tin)
 }
 // Roter Schriftzug auf der Attika und an der Ecke der Hirschmattstrasse.
 board(main,'MIGROS',1.17,4.457,6.21,.947,orange,ivory,1.691)
 for(const u of [-.9,3.22])main.box(u,3.961,1.679,.089,.526,.079,iron)
 board(main,'DAHEIM',2.305,.973,4.013,1.15,ivory,0x486257,.422)
 board(main,'Aus der Region',2.305,.19,4.015,.335,ivory,moss,.422)
 for(const u of [1.72,3.32,4.92]){
   door.box(u,.384,.192,.061,2.406,.091,tin)
   if(u<4.9)door.box(u+.8,.169,.24,1.55,.141,.06,orange)
 }
 door.box(3.32,1.91,.28,4.652,.247,.531,iron)
 const back=wall(-496.12)
 for(let u=4;u<38;u+=7)back.gate(u,4.44,0,0x727e80)
 const east=wall(-499.8)
 east.panes(8.62,15.68,-.934,2.68,8)
 east.door(18.2,2.22)
 east.canopy(10.7,1.932,19.542,2.42,[2,11.1,19.3])
 const stand=wall(-517.06)
 stand.box(3.73,.85,.053,7.414,3.37,.159,0x454748,6)
 stand.canopy(3.71,.48,7.03,2.189,[.397,7.04])
 for(const u of [1.1,2.8,4.5,6.2])stand.box(u,.126,.178,.055,2.713,.132,tin)
 // Der Gebäudesprung zur Garage ist vom Schauraum her einsehbar.
 // Technikblenden, Fallrohre und Seiteneingang sind rekonstruiert.
 const shaft=wall(-508.45),entry=wall(-501.77)
 shaft.box(3.023,7.425,.082,6.096,.172,.248,basalt,6)
 for(const y of [1.018,4.48]){
   const x=y>2?3.94:3.023,w=y>2?2.896:5.16
   shaft.box(x,y,.061,w,1.256,.179,iron,6)
   for(let i=-4;i<=4;i++)shaft.box(x,y+i*.132,.168,w-.107,.061,.101,tin)
   shaft.box(x,y,.204,.057,1.246,.056,sand)
 }
 entry.door(1.307,1.545,0x515b59)
 entry.canopy(1.301,.555,2.567,.873)
 for(const side of [wall(-498.13),wall(-497.29)]){
   const u=side.len*.5,l=side.base(u)
   side.panes(u,side.len-1.109,l+1.439,1.388,3)
   side.box(u,l+.226,.075,side.len,.64,.201,basalt,37)
   side.box(u,2.766,.104,side.len+.1,.244,.368,sand)
   side.k.cyl(...side.p(.197,(l+2.716)*.5,.19),.143,2.806-l,.143,tin)
 }
 const side=wall(-538.54)
 side.gate(11.942,6.167,0,0x5c5f5c)
 board(side,'P  →',11.96,1.16,2.561,.83,ivory,navy)
 const b=0x575858
 west.box(7.541,.125,.09,14.339,4.21,.163,b,6)
 for(let u=1;u<14;u+=1.82)west.box(u,.121,.174,.035,4.214,.028,iron)
 west.gate(8.512,5.414,0,0x706f69)
 board(west,'MM',13.51,2.984,2.397,.946,orange,sand,.438)
 for(const q of [-1,1]){
   const v=2.143+q*.661
   main.k.wire(...main.p(0,-.765,v),...main.p(8.42,-1.856,v),.114,sand,'box')
 }
}

// Der ehemalige Hafnerladen ist in den Gebäudedaten an die Nr. 11
// angeschlossen. Daneben liegen zwei Garagen auf getrennten Parzellen.
function hearth(s){
 s.box(3.05,-.364,.046,6.108,3.266,.143,0xbab99f)
 s.panes(2.451,3.22,-1.245,1.763,1,0x2c404a)
 board(s,'C. HUBER   HAFNERMEISTER',3.009,.827,4.819,.358,red,0xbab99f,.191)
 board(s,'Kleingeräte',2.451,.297,3.11,.248,ivory,navy,.241)
 for(const [i,t] of ['OFENBAU','BODEN- &','WANDBELÄGE'].entries())board(s,t,5.086,.41-i*.227,1.489,.178,red,0xbab99f,.154)
 s.box(2.48,-1.15,.209,3.145,.146,.207,sand)
 for(let j=0;j<3;j++){
   const u=1.33+j*1.04,y=-1.073
   s.box(u,y+.154,.213,.531,.343,.156,[iron,red,0x667b4c][j])
   for(const d of [-1,1])s.k.cyl(...s.p(u+d*.218,y+.091,.284),.207,.08,.208,iron,0,pi/2,-Math.atan2(s.f.dz,s.f.dx))
   s.k.wire(...s.p(u-.199,y+.193,.237),...s.p(u+.169,y+.726,.237),.035,tin)
 }
}
function ribDoor(s,u,w,h,c){
 const y=s.base(u)
 const high=Math.min(s.f.clear(u,w/2)-.135,y+h)
 if(high-y<1.75)return
 const mid=(y+high)/2
 s.box(u,mid,.061,w+.117,high-y+.179,.197,iron)
 s.box(u,mid,.166,w,high-y,.079,c,6)
 for(let i=1;i<12;i++)s.box(u-w*.5+i*w/12,mid,.215,.019,high-y,.026,basalt)
 s.box(u-.264,mid+.07,.255,.217,.078,.065,tin)
}

// Nr. 32 mit Blick über den Balkon zum Gartentisch. Die angegebene
// Adressachse bleibt als Zugang zwischen den zwei Fensterpaaren erhalten.
function veranda(s){
 for(const u of [2.021,5.544]){
   pane(s,u,2.498,1.437,1.314,0x9faba0)
   pane(s,u,4.591,1.399,2.014,0x9faba0,true)
 }
 s.door(3.719,1.04,0xbebbb1)
 const bottom=4.493
 s.box(3.76,bottom,.692,6.345,.195,1.476,ivory)
 for(let i=0;i<9;i++){
   const u=.675+i*.769
   s.box(u,bottom-.151,.661,.096,.174,1.536,sand,19)
   if(i%2===0){
     s.box(u,bottom+.588,1.389,.048,1.093,.069,tin)
     if(i<8)s.box(u+.769,bottom+.553,1.396,1.472,.855,.058,0xd2d1c9,6)
   }
 }
 for(const u of [.676,6.834])s.box(u,bottom+.59,.738,.054,.91,1.225,0xd2d1c9)
 s.box(3.757,bottom+1.124,1.395,6.237,.067,.071,tin)
 s.panes(3.761,.838,7.156,1.011,2)
 const y=s.base(2.033,1)
 for(const u of [1.413,2.651])for(const v of [.693,1.326]){
   const low=s.base(u,v)-.063
   s.box(u,(y+.712+low)/2,v,.063,y+.712-low,.056,iron)
 }
 s.box(2.032,y+.723,1.017,1.54,.081,.926,0x656d5d)
 for(let i=0;i<3;i++){
   const u=1.65+i*.394,h=.213+i*.048
   s.k.cyl(...s.p(u,y+.763+h/2,.94),.22,h,.22,clay)
   s.k.cyl(...s.p(u,y+.743+h,.94),.281,.056,.281,clay)
   s.k.ell(...s.p(u,y+.83+h,.94),.31,.248,.33,i===1?moss:0x5f713c)
 }
 s.ground.block([...s.at(1.249,.56),...s.at(2.818,.56),...s.at(2.818,1.481),...s.at(1.249,1.481)])
}

function senior(wall){
 const s=wall(-829.99),wing=wall(-846.8),stairs=wall(-847.33),annex=wall(-825.3)
 for(const u of [2.343,5.365,8.387,14.431,17.453,20.475])ribDoor(s,u,2.839,2.291,0x868887)
 s.door(11.409,1.519,0x55544f)
 s.box(11.409,6.939,.075,2.893,.199,.188,sand)
 const decks=[7.22,10.207]
 for(const y of decks){
   for(let i=0;i<5;i++){
     const u=2.531+4.46*i
     s.panes(u-.356,1.127,y+.074,2.276,2,0x526573)
     s.panes(u+1.023,.796,y+.889,1.312,1,0x526573)
     const pot=u+.764
     s.box(pot,y+.949,1.534,.944,.269,.267,0x8f5c42)
     for(let j=0;j<5;j++){
       const p=pot-.351+j*.182,h=.094*(j%2)
       s.k.ell(...s.p(p,y+1.074+h,1.542),.284,.233,.281,moss)
       s.k.ell(...s.p(p,y+1.175+h,1.558),.149,.161,.139,j%3?red:ivory)
     }
   }
   s.box(11.393,y-.063,.66,22.58,.214,1.469,sand,37)
   s.box(11.393,y+.393,1.371,22.58,.799,.141,0xb9af9b,37)
   s.box(11.393,y+1.006,1.371,22.58,.058,.072,tin)
   for(let j=0;j<=15;j++){
     const u=.181+j*1.495
     s.box(u,y+.897,1.371,.041,.237,.05,basalt)
     if(j%3===0)s.box(u,y+1.441,1.217,.074,2.932,.08,tin)
   }
 }
 s.box(11.426,13.072,.712,22.72,.167,1.506,ivory)
 for(let j=0;j<4;j++)annex.panes(2.079+j*3.225,1.287,4.677,1.667,2)
 annex.door(11.699,1.111)
 wing.box(3.137,8.741,.111,6.186,8.293,.157,0xe5d7c8)
 board(wing,'ALTERSSIEDLUNG',3.137,8.768,4.633,.556,iron,0xe5d7c8,.271)
 board(wing,'HUTTWIL',3.137,8.133,3.079,.542,iron,0xe5d7c8,.271)
 for(const h of [4.652,7.453,10.218]){
   stairs.panes(4.058,7.831,h,2.199,6,0x455765)
   stairs.box(4.058,h-.15,.196,8.138,.395,.349,0x535b61,6)
 }
}

export function bernHouse(model,id,faces){
 if(![1441468,502117160,9010555,1441469,502117171,1441440,1441482,1441444].includes(id))return false
 function wall(x){
   const f=faces.find(q=>Math.abs(q.x-x)<.023&&q.len>2.12)
   f.pitch=0
   return surface(model,id,f)
 }
 if(id===1441468)corner(wall)
 if(id===502117160||id===9010555){
   for(const f of faces)f.pitch=0
   if(id===502117160)salon(wall)
   else market(wall)
 }
 if(id===1441469){
   const s=wall(-517.43)
   hearth(s)
   ribDoor(s,8.441,2.839,2.072,0x8b8981)
   // Die Wohnetagen des Haupthauses behalten ihre Lauben und Türen.
   return false
 }
 if(id===502117171)ribDoor(wall(-527.55),1.558,2.81,2.052,0x8b8981)
 if(id===1441440){
   // Die Garage liegt im Sockel, die Wohnräume sitzen gut 3 m höher.
   const s=wall(-731.52)
   s.door(3.584,1.263,0xc9b7a1)
   ribDoor(s,9.755,4.779,2.536,0xc1bcb4)
   for(const u of [2.749,6.517,10.091])s.panes(u,2.356,4.173,1.595,3)
 }
 if(id===1441482)veranda(wall(-807.96))
 if(id===1441444)senior(wall)
 return true
}

// Sockel und Sträucher folgen dem Terrain stückweise auch an der Kurve.
// In den Lücken zwischen den Teilstücken liegen die gemessenen Zugänge.
function hedge(model,x,z,X,Z,h,wall=0,paint=moss){
 const l=Math.hypot(X-x,Z-z),s=site(model,x,z,Math.atan2(z-Z,X-x))
 const n=Math.ceil(l/1.17),w=l/n
 let start=0
 function blockTo(i){
   if(i>start)s.block((start+i)*w/2,0,(i-start)*w,h?.636:.272)
   start=i+1
 }
 for(let i=0;i<n;i++){
   const u=(i+.5)*w,[a,b]=s.xy(u,0)
   if(['road','walk'].includes(model.ways.cover(a,b))||model.ground.occupied(a,b,.22)){
     blockTo(i)
     continue
   }
   const y=s.rise(u,0),d=s.rise(u+w*.5,0)-s.rise(u-w*.5,0),k=Math.atan2(d,w)
   if(wall>0){
     s.box(u,y+.5*wall-.118,0,w+.024,wall+.235,.273,0x887f72,37,0,k)
     s.box(u,y+wall+.026,0,w+.03,.081,.317,sand,37,0,k)
   }
   if(h>0){
     const q=h*(.988+Math.sin(i*5.726)*.056)
     const hue=i%5===1?0x425434:paint
     s.box(u,y+wall+q*.46,0,w+.051,q*.931,.651,hue,32,0,k)
     s.k.ell(...s.pt(u,y+wall+q*.854,.018),w+.298,.344,.82,hue,32,0,s.a,k)
   }
 }
 blockTo(n)
}
function bush({kit:k,ground,height},x,z,w,h,c=moss){
 if(ground.occupied(x,z,.163))return
 const y=height(x,z)
 k.cyl(x,y+.19,z,.097,.48,.097,0x644736)
 k.ell(x,y+h*.55,z,w,h*.983,w*.975,c,32)
 k.ell(x+w*.095,y+h*.623,z,w*.8,h*.847,w*.83,0x526c37,32)
 ground.post(x,z,w*.269)
}
function bed({kit:k,height,ground},x,z,n,a,col){
 const c=Math.cos(a),s=Math.sin(a)
 for(let i=0;i<n;i++){
   const u=x+c*i*.423,v=z-s*i*.423,y=height(u,v),h=.351+.137*Math.sin(i*13.771)
   if(ground.occupied(u,v,.064))continue
   k.ell(u,y+.192,v,.527,h+.214,.533,0x50723d,32)
   for(let j=-1;j<2;j++){
     const X=u+.159*c*j,Z=v-.159*s*j,H=y+h+.132*Math.cos(i+j)
     k.cyl(X,(H+y)/2,Z,.016,H-y,.016,moss)
     k.ell(X,H,Z,.149,.124,.152,j===0&&i%4===1?ivory:col)
   }
 }
}

function marketLife(model,{velo}){
 const {kit:k,ground,height}=model
 // Schutzbügel zwischen Einmündung und Zebrastreifen.
 const hoops=[[-544.95,-132.52,-543.18,-127.031,3],[-543.06,-126.75,-540.21,-123.64,2],
     [-540.061,-123.591,-535.94,-121.678,2],[-535.76,-121.6,-529.069,-121.082,3]]
 for(const [x,z,X,Z,n] of hoops){
   const s=site(model,x,z,Math.atan2(z-Z,X-x))
   const w=Math.hypot(X-x,Z-z)/n
   for(let i=0;i<n;i++){
     const a=i*w+.192,b=(i+1)*w-.192
     const h=s.rise(a,0),j=s.rise(b,0)
     s.rod([a,h-.058,0],[a,h+.461,0],.051,tin)
     s.rod([a,h+.461,0],[a+.121,h+.571,0],.051,tin)
     s.rod([a+.121,h+.571,0],[b-.121,j+.571,0],.051,tin)
     s.rod([b-.121,j+.571,0],[b,j+.461,0],.051,tin)
     s.rod([b,j+.461,0],[b,j-.058,0],.051,tin)
     s.block((a+b)/2,0,b-a,.052)
   }
 }
 // Orange Stele und zwei Fahnen auf dem Vorplatz.
 const p=site(model,-537.83,-126.25,-.176)
 p.box(0,1.628,0,1.543,3.556,.423,orange)
 p.box(0,1.004,.222,.041,2.011,.045,ivory)
 for(const side of [1,-1]){
   const a=p.a+(side===1?0:pi)
   p.k.sign('MIGROS',...p.pt(0,2.855,side*.224),1.498,.716,a,orange,ivory)
   p.k.sign('← P',...p.pt(-.32*side,2.065,side*.226),.627,.333,a,ivory,navy)
 }
 p.block(0,0,1.563,.438)
 for(const q of [0,1]){
   const s=site(model,-538.374+2.07*q,-125.41+.47*q,-.215)
   s.k.cyl(...s.pt(0,3.337,0),.087,6.976,.087,tin)
   s.box(.573,6.652,0,1.274,.045,.078,tin)
   s.box(.609,4.65,0,1.04,3.984,.036,ivory,stoff(1.992))
   for(const side of [-1,1])s.k.sign('MIGROS',...s.pt(.606,4.666,.024*side),3.161,.522,s.a+(side===1?0:pi),orange,ivory,pi/2,0,74,stoff(1.976,true))
   ground.post(...s.xy(0,0),.091)
 }
 for(const [x,z,h] of [[-541.25,-133.5,1.532],[-541.29,-131.36,3.392],[-540.37,-129.24,3.799],[-539.26,-127.88,3.456],[-541.92,-151.9,1.293]])bush(model,x,z,1.079,h)
 const s=site(model,-517.06,-129.16,-.151)
 for(let i=0;i<9;i++){
   const u=1.133+i*.614
   for(const a of [-.082,.082])s.rod([u+a,s.rise(u,.278)+.103,.278],[u+a,s.rise(u,.378)+.441,.378],.022,tin)
   s.rod([u-.082,s.rise(u,.378)+.441,.378],[u+.082,s.rise(u,.378)+.441,.378],.023,tin)
 }
 for(const [u,c] of [[1.133,navy],[2.977,iron],[5.426,0xa84731]])velo(model,...s.xy(u,1.189),pi*.5+s.a,c,0)
 // Rinne am Ende der Rampe.
 const r=site(model,-517.331,-125.594,pi*.5-.15)
 const h=height(...r.xy(.683,0))-height(...r.xy(0,0))
 r.box(.683,h+.006,0,1.407,.058,.133,iron)
 for(let i=0;i<16;i++)r.box(i*.086,h+.037,0,.029,.016,.142,basalt)
}

function residence(model){
 const {height,kit:k,ground}=model
 const s=site(model,-837,52,-2.33)
 // Das Steinband fängt den Unterschied zwischen Hof und Gehweg auf.
 for(let i=0;i<92;i++)for(let j=0;j<3;j++){
   const u=i*.51+.11*Math.sin(i*1.39+j*1.442),v=-1.629-j*.411
   const d=.471+.093*Math.sin(i*2.74+j)
   k.ell(...s.pt(u,s.rise(u,v)+.071,v),d,.357,.512,[0x978e7b,0xaeab9e,0xb7b096,0x807969][(i+j*7)%4],37,0,i*.77)
 }
 for(const [i,u] of [1.57,7.13,13.287,19.119,31.94,38.87,44.42].entries()){
   const xz=s.xy(u,-1.634),y=height(...xz)
   const [x,z]=xz
   k.cyl(x,y+.994,z,.117,2.155,.117,0x785938)
   k.ell(x,y+2.688,z,2.154,1.976,2.188,i%3===0?0x617b37:moss,32)
   k.ell(x+.314,y+2.819,z,1.775,1.721,1.879,0x526d2b,32)
   ground.post(x,z,.123)
 }
 for(const [u,t] of [[4,7],[9,11],[21.5,0],[27,9],[36.41,4]])vehicle(model,...s.xy(u,-5.31),s.a+(t%2?0:pi),t,t%2)
}
export function bernstrasse(model,helpers){
 const {kit:k,height,ground}=model
 // Garten am Kreisel. Die gemessene Mauer bleibt, ein dunkel lackierter
 // Zaun und die Hecken staffeln sich von der Strasse zum Mansarddach.
 for(const [x,z,X,Z] of [[-409.85,-200.59,-415.7,-191.5],[-415.7,-191.5,-424.84,-177.56]]){
   const s=site(model,x,z,Math.atan2(z-Z,X-x)),n=Math.ceil(Math.hypot(X-x,Z-z)/.246)
   const d=Math.hypot(X-x,Z-z)/n
   for(let i=0;i<=n;i++){
     const u=i*d,y=s.rise(u,0)
     s.box(u,y+.595,0,.033,1.243,.041,iron)
     if(i<n)for(const h of [.24,1.074])s.rod([u,y+h,0],[u+d,s.rise(u+d,0)+h,0],.046,iron)
   }
 }
 hedge(model,-411.07,-200.917,-416.07,-193.15,1.547)
 hedge(model,-427.34,-176.73,-431,-170.94,1.16)
 for(const [x,z,w,h] of [[-415.5,-198.611,4.04,3.231],[-418.11,-194.12,3.492,2.777],[-414.51,-202.19,2.716,4.24]])bush(model,x,z,w,h)
 for(const args of [
   [-469.14,-135.806,.453,11,1],[-463.76,-139.21,.559,8,0],[-457.49,-143.22,.578,0,1],[-451.9,-147.17,.724,1,3],
   [-492.69,-149.53,.153,2,3],[-493.06,-155.05,.149,6,0],[-493.64,-160.9,.138,5,3],
   [-441.01,-154.51,-2.321,4,3],[-465.3,-112.806,-1.315,5,3],[-502.323,-105.923,1.528,9,3]
 ])vehicle(model,...args)
 marketLife(model,helpers)
 // Fachgeschäft und Wohnhäuser mit ansteigenden Vorgärten.
 hedge(model,-533.124,-106.53,-543.34,-105.931,1.565,.196,0x384e29)
 hedge(model,-536.84,-108.526,-545.89,-107.866,.412,.224)
 bed(model,-534.43,-108.744,15,-3.082,0xefc149)
 hedge(model,-560.82,-131.507,-561.18,-123.528,.17,.344)
 hedge(model,-561.18,-123.528,-562.195,-119.96,.18,.362)
 hedge(model,-562.195,-119.96,-565.216,-118.241,.17,.371)
 hedge(model,-565.216,-118.241,-573.29,-116.908,.19,.413)
 bed(model,-562.966,-121.169,15,-2.993,0xd5533c)
 bush(model,-563.672,-123.148,1.861,2.853)
 hedge(model,-598.09,-98.37,-606.114,-96.199,.75,.241)
 hedge(model,-610.56,-95.22,-618.67,-93.14,1.006,.49)
 hedge(model,-622.28,-91.795,-626.127,-90.829,.665,.423)
 hedge(model,-634.4,-88.71,-646.34,-85.05,.59,.53)
 hedge(model,-668.2,-79.66,-681.11,-75.978,1.361,.52)
 hedge(model,-687.19,-73.189,-690.66,-71.902,.89,.423)
 hedge(model,-700.464,-68.733,-707.867,-65.598,.72,.224)
 hedge(model,-717.837,-60.19,-727.8,-54.523,1.115,.344)
 hedge(model,-729.1,-53.987,-733.617,-50.934,.634,.301)
 bed(model,-729.41,-52.762,10,-2.552,red)
 bush(model,-732.48,-50.109,1.51,3.949)
 // Gut sichtbar ab der Feldstrasse sind hohe Schnitthecken auf Mauern,
 // die tiefe Vorgartenterrasse bei Nr. 32 und die Koniferen bei Nr. 36.
 hedge(model,-753.727,-34.72,-761.61,-27.09,.721,.548)
 hedge(model,-765.47,-23.539,-774.234,-14.245,1.264,.722,0x334826)
 hedge(model,-779.163,-8.853,-784.22,-3.426,1.188,.607)
 hedge(model,-789.85,2.512,-799.24,12.535,.638,.729)
 for(const xz of [[-780.47,-5.42],[-792.81,8.82],[-795.22,11.208]])bush(model,...xz,1.457,2.442)
 const v=site(model,-807.96,-.5,.769)
 hedge(model,...v.xy(-.311,4.357),...v.xy(3.04,4.357),.911,.113)
 hedge(model,...v.xy(4.418,4.357),...v.xy(7.912,4.357),.703,.105)
 bed(model,...v.xy(5.114,3.13),7,v.a,red)
 bush(model,...v.xy(.384,2.813),1.459,1.038)
 bush(model,...v.xy(6.361,2.671),1.101,.946)
 hedge(model,-817.837,12.89,-825.317,20.528,.963,.17)
 hedge(model,-835.35,31.614,-840.051,35.943,.428,.26)
 hedge(model,-842.057,41.565,-846.923,46.428,2.983,.133)
 hedge(model,-846.71,45.303,-852.11,40.367,2.812)
 bush(model,-845.84,37.818,1.218,2.842)
 residence(model)
}
