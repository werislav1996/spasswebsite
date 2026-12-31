// Übergang zwischen Parkplatz und Spielplatz. Grenzen nach MOPUBE
// © Kanton Bern und Bodenwechsel nach SWISSIMAGE 2024 ©swisstopo.
// Geländer, Tischminigolf und Turnanlage nach dem Eröffnungsbericht
// der Gemeinde Huttwil vom Herbst 2022, Fotos Seiten 2 und 3.
// Anordnung einzelner Geräte und Oberflächen sind Annäherungen.
import {site} from './platzmodell.js'
import {rib,ribYaw} from './plaetze.js'

const frame=0x5f706b,galv=0xa5b5b1,steel=0x526267,light=0xd6d7c4
const dark=0x343f41,black=0x242828,wood=0xb38757,oak=0x8b603e
const red=0xb73229,green=0x357954,yellow=0xe6b838
const pi=Math.PI

export function paintBahnNord(ctx,x,z,span){
 if(x> -125||z> -274||x+span< -272||z+span< -367)return
 ctx.save()
 function stroke(line,width,tone){
   ctx.strokeStyle=tone
   ctx.lineWidth=width
   ctx.beginPath();ctx.moveTo(...line[0])
   for(const p of line.slice(1))ctx.lineTo(...p)
   ctx.stroke()
 }
 // Einfassungen enden vor den Durchgängen und laufen dort in den
 // Kiesweg aus. Schmale, ausgetretene Bänder unter der Seilbahn.
 ctx.lineCap='butt'
 for(const [a,b] of edges){
   stroke([rib(a,-.18),rib(b,-.18)],.186,'#b7b1a1')
   stroke([rib(a,-.107),rib(b,-.107)],.042,'#706e60')
 }
 ctx.lineJoin=ctx.lineCap='round'
 stroke([rib(86,.36),rib(86,-1.91),[-187,-332]],1.53,'#a8a084')
 stroke([rib(86,.36),rib(86,-1.91),[-187,-332]],1.36,'#c1b695')
 stroke([[-193,-336.21],[-183.22,-334.17],[-175.34,-332.44]],1.279,'#708044')
 stroke([[-193,-336.21],[-183.22,-334.17],[-175.34,-332.44]],.797,'#7d8a4d')
 // Im Luftbild die zusammenhängende helle Stelle zwischen den
 // zwei grossen Bäumen und der Tischminigolfwiese.
 ctx.beginPath()
 ctx.moveTo(-150.5,-339.3)
 for(const p of [[-148.62,-341.27],[-142.45,-341.3],[-140.69,-339.95],
     [-140.74,-335.085],[-142.43,-333.57],[-148.381,-333.72],[-150.48,-335.21]])ctx.lineTo(...p)
 ctx.closePath()
 ctx.fillStyle='#b6a58a';ctx.fill()
 ctx.strokeStyle='#847b61';ctx.lineWidth=.129;ctx.stroke()
 ctx.restore()
}

const edges=[[1.17,40.963],[43.85,68.48],[72.54,84.56],[87.523,104.11],[107.23,115.11]]


// Die Geometrie am Drahtzaun folgt den einzelnen Rasterhöhen. Das
// eigentliche Netz sitzt ein paar Millimeter neben dem Spanndraht.
function fence(model){
 const {height,kit:k,ground}=model
 for(const [a,b] of edges){
   const n=Math.ceil((b-a)/2.46),w=(b-a)/n
   const pos=t=>{
     const [x,z]=rib(t,-.185)
     return [x,height(x,z),z]
   }
   for(let i=0;i<=n;i++){
     const u=a+i*w,[x,y,z]=pos(u),end=!i||i===n,t=end?.086:.056
     k.cyl(x,y+.446,z,t,.983,t,frame)
     k.cyl(x,y+.936,z,t+.021,.043,t+.021,galv)
     if(end){
       k.cyl(x,y+.04,z,.164,.183,.164,0x948f81,4)
       k.cyl(x,y+.811,z,.089,.114,.089,light)
     }
     if(i===n)break
     const [X,Y,Z]=pos(u+w)
     for(const h of [.11,.294,.482,.67,.862]){
       const upper=h>.8
       k.wire(x,y+h,z,X,Y+h,Z,upper?.034:.014,upper?galv:frame,'box')
     }
     for(let j=1;j<15;j++){
       const [qx,qz]=rib(u+w*j/15,-.19)
       k.box(qx,y+(Y-y)*j/15+.486,qz,.011,.765,.011,frame,0,0,ribYaw)
     }
   }
   ground.block([...rib(a,-.224),...rib(b,-.224),...rib(b,-.14),...rib(a,-.14)])
 }
 // Geöffnete Torflügel. Der Pfad bleibt zwischen den Scharnieren
 // frei, die Unterkante liegt auch bei Quergefälle über dem Belag.
 for(const [u,side] of [[84.56,1],[87.523,-1],[68.48,1],[115.11,1]]){
   const {box,rise,block}=site(model,...rib(u,-.185),ribYaw+.14*side)
   const h=Math.max(0,rise(0,-1.39))+.136
   for(const v of [-.083,-1.36])box(0,h+.387,v,.054,.818,.055,steel)
   for(const v of [.0,.787])box(0,h+v,-.722,.058,.047,1.31,steel)
   box(0,h+.476,-1.347,.097,.169,.133,galv)
   box(.061*side,h+.506,-1.274,.065,.042,.174,dark)
   for(let j=1;j<=9;j++)box(0,h+.39,-.085-j*.127,.022,.772,.024,frame)
   for(const y of [.277,.808])box(0,y,-.049,.086,.088,.142,galv)
   block(0,-.732,.08,1.32)
 }
}

function gateway(model){
 const {box,rod,k,pt,rise,block}=site(model,...rib(83.38,-.743),ribYaw)
 for(const u of [-.71,.71]){
   rod([u,rise(u,0)-.121,0],[u,1.896,0],.138,oak)
   k.cyl(...pt(u,1.899,0),.156,.043,.156,steel)
   box(u,.828,0,.17,.093,.133,wood,19)
 }
 box(0,1.343,0,1.423,.912,.103,wood,19)
 box(0,1.676,.063,1.331,.215,.025,green)
 k.sign('RIBIMATTE',...pt(0,1.667,.079),1.15,.153,ribYaw,0xf3efd7,green)
 const map=k.stamp('Ribimatte / Spielplatztafel',2.08,(g,w,h)=>{
   g.scale(w/240,h/114)
   g.fillStyle='#efe7c7';g.fillRect(0,0,240,114)
   g.fillStyle='#a0b989'
   g.beginPath();g.moveTo(3,28);g.lineTo(230,19);g.lineTo(220,94);g.closePath();g.fill()
   g.strokeStyle='#56899a';g.lineWidth=7
   g.beginPath();g.moveTo(2,17);g.bezierCurveTo(90,5,174,16,240,11);g.stroke()
   for(const [x,y,c] of [[58,33,'#cb743b'],[119,38,'#548792'],[162,53,'#cd8f3a'],[194,41,'#c95a3e'],[210,67,'#568a45']]){
     g.fillStyle=c;g.beginPath();g.arc(x,y,7,0,2*pi);g.fill()
   }
   g.fillStyle='#b33929';g.beginPath();g.moveTo(163,72);g.lineTo(167,83);g.lineTo(155,79);g.closePath();g.fill()
   g.font='bold 13px Arial';g.fillStyle='#465d52';g.fillText('Spielplatz',14,82)
   g.font='bold 11px Arial';g.fillText('Spitalstrasse',110,106)
 },112)
 k.poster(map,...pt(0,1.235,.057),1.206,.563,ribYaw)
 box(0,1.963,.024,1.801,.088,.383,frame,0,.121)
 for(const s of [-1,1])for(const h of [1.011,1.488])
   k.cyl(...pt(.634*s,h,.057),.037,.043,.037,steel,0,pi/2,ribYaw)
 block(0,0,1.54,.153)
}

function meter(model){
 // Zone 1 der Gemeinde. Keine Tarifangabe, da diese wechseln kann.
 const a=ribYaw+pi,{box,pt,k,block}=site(model,...rib(102.817,29.412),a)
 box(0,.041,0,.754,.216,.504,0x98978c,4)
 box(0,.337,0,.395,.467,.262,steel)
 box(0,1.079,0,.528,1.178,.319,frame)
 box(0,1.119,.156,.468,.842,.024,0xbebfb3)
 box(0,1.286,.177,.392,.262,.024,dark)
 box(0,1.283,.191,.327,.195,.017,0x809899)
 box(0,1.423,.211,.433,.036,.123,steel)
 box(0,.764,.183,.378,.056,.04,black)
 box(0,.724,.211,.438,.019,.09,steel)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)
   box(-.16+j*.055,.887+i*.065,.176,.043,.037,.026,steel)
 box(.094,1.042,.193,.132,.011,.025,dark)
 box(.094,.902,.196,.123,.052,.031,green)
 for(const side of [-1,1])box(.256*side,1.513,0,.038,.277,.335,0xd1742c)
 box(0,1.605,.157,.486,.145,.034,0xd1742c)
 k.sign('ZONE 1',...pt(0,1.605,.178),.39,.083,a,0xfff9e2,0xd1742c)
 box(0,1.701,0,.595,.087,.384,dark)
 k.cyl(...pt(0,1.948,0),.064,.5,.064,steel)
 box(0,2.257,0,.461,.451,.062,0x285781)
 for(const s of [-1,1])k.sign('P',...pt(0,2.257,s*.034),.27,.357,a+(s<0?pi:0),0xf4efda,0x285781)
 block(0,0,.75,.48)
}

// Echte Metallpfosten, Schuhe und Griffstangen. Der Kiesrand und
// die Geräte teilen sich die freie Fläche vor den alten Bäumen.
function sport(model){
 const {pt,k,box,rod,rise,xy,block}=site(model,-145.53,-337.299,.026)
 function upright(u,v,h,r,col){
   const y=rise(u,v)
   k.cyl(...pt(u,(h+y-.111)/2,v),r,h-y+.111,r,col)
   k.cyl(...pt(u,y+.074,v),r+.058,.204,r+.058,steel)
   k.cyl(...pt(u,h+.009,v),r+.012,.044,r+.012,dark)
   model.ground.post(...xy(u,v),r*.55)
 }
 for(const [u,v,h] of [[-1.42,-1.21,2.16],[.04,-1.21,2.56],[1.52,-1.21,2.56],
                          [-1.42,.131,1.956],[.04,.131,2.284],[1.52,.131,2.284]])
   upright(u,v,h,.121,red)
 for(const [u,v,w,t,h] of [[-1.42,-1.21,.04,-1.21,2.011],[.04,-1.21,1.52,-1.21,2.401],
   [.04,.131,1.52,.131,2.146],[-1.42,-1.21,-1.42,.131,1.74],[1.52,-1.21,1.52,.131,2.151]]){
   rod([u,h,v],[w,h,t],.048,dark)
   for(const [a,b] of [[u,v],[w,t]])k.cyl(...pt(a,h,b),.145,.089,.145,steel)
 }
 for(let j=0;j<7;j++)rod([-1.42,.26+.253*j,.131],[.04,.26+.253*j,.131],.04,galv)
 for(const u of [-2.996,-2.368,2.401,3.027]){
   for(const v of [-1.028,1.219])upright(u,v,1.154,.063,galv)
   rod([u,1.149,-1.029],[u,1.149,1.22],.063,galv)
 }
 for(const [u,v,w,d] of [[-2.684,.096,.704,2.353],[2.712,.096,.704,2.353],[-.71,.13,1.524,.132]])
   block(u,v,w,d)
 box(0,.823,.165,.105,.181,.048,red)
}

function minigolf(model,x,z,a,j){
 const {box,rise,pt,k,block,xy}=site(model,x,z,a),paint=j%3?green:yellow
 for(const u of [-1.074,1.074]){
   for(const v of [-.162,.162]){
     const y=rise(u,v)-.067
     box(u,(.753+y)/2,v,.088,.753-y,.08,paint)
     box(u,y+.053,v,.164,.13,.151,0x969a8d,4)
   }
   box(u,.18,0,.089,.062,.361,paint)
 }
 box(-.177,.744,0,2.561,.097,.442,0xc3c5ba)
 box(-.177,.798,0,2.561,.013,.401,0xd3d6c8)
 for(const s of [-1,1])box(-.166,.8,.219*s,2.623,.098,.03,galv)
 k.cyl(...pt(1.162,.749,0),.78,.123,.78,galv)
 k.cyl(...pt(1.162,.808,0),.738,.021,.738,0xd6d9c9)
 k.cyl(...pt(1.187,.821,0),.087,.016,.087,dark)
 if(j%3===1){
   for(const v of [-.179,.179])box(.265,.889,v,.516,.18,.043,yellow)
   box(.266,.983,0,.526,.053,.403,green)
 }else if(j%3===2){
   for(const u of [-.32,.025,.37])
     k.cyl(...pt(u,.862,u===.025?.084:-.084),.081,.136,.081,yellow)
 }else{
   box(-.014,.861,0,.364,.036,.41,yellow,0,0,.303)
   box(.326,.861,0,.364,.036,.41,green,0,0,-.303)
   box(.156,.857,0,.083,.128,.401,green)
 }
 block(-.177,0,2.56,.441)
 model.ground.post(...xy(1.162,0),.39)
}

function picnic(model,x,z,a){
 const {box,rise,rod,block}=site(model,x,z,a)
 for(const u of [-.794,.794]){
   for(const s of [-1,1]){
     rod([u,rise(u,s*.597)-.11,s*.597],[u,.778,-s*.296],.088,steel)
     box(u,.367,.472*s,.094,.091,.725,steel)
   }
 }
 for(let i=-2;i<=2;i++)box(0,.776,i*.148,2.249,.077,.14,i%2?wood:0xc29b65,19)
 for(const s of [-1,1])for(const v of [.576,.76])
   box(0,.447,s*v,2.236,.089,.17,wood,19)
 block(0,0,2.239,1.681)
}

function fire(model){
 const {pt,k,rod,block,box}=site(model,-210.693,-355.19,.183)
 k.cyl(...pt(0,.084,0),1.676,.243,1.676,0xa9a291,37)
 k.cyl(...pt(0,.345,0),1.192,.462,1.192,steel)
 k.cyl(...pt(0,.579,0),1.112,.051,1.112,black)
 for(let i=-5;i<=5;i++){
   const d=i*.09,w=Math.sqrt(.57**2-d*d)
   rod([-w,.615,d],[w,.615,d],.019,galv)
 }
 for(const u of [-.591,.591])rod([u,.585,0],[u,.953,0],.048,dark)
 rod([-.59,.951,0],[.59,.951,0],.037,galv)
 for(const d of [-.185,.024,.208])box(-1.37,.224,d,.639,.487,.188,oak,19)
 block(0,0,1.61,1.61)
 block(-1.37,0,.652,.689)
}

export function bahnNord(model,helpers){
 fence(model)
 gateway(model)
 meter(model)
 sport(model)
 // Die Tische auf dem Rasen lassen den Weg entlang des Ufers frei.
 for(const [j,[x,z,a]] of [[-150.12,-330.17,-.256],[-149.01,-326.12,.173],[-147.11,-322.82,-.221],
   [-143.762,-331.173,.079],[-141.79,-327.62,-.162],[-142.047,-323.13,.129],
   [-136.892,-326.78,.047],[-136.81,-331.36,-.179]].entries())
   minigolf(model,x,z,a,j)
 picnic(model,...rib(73.75,-2.38),ribYaw)
 picnic(model,...rib(77.68,-2.41),ribYaw+.206)
 picnic(model,-214.388,-355.098,-.111)
 picnic(model,-206.658,-354.675,.318)
 fire(model)
 helpers.litter(model,...rib(88.56,-.91),ribYaw)
}
