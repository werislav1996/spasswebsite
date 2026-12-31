// Die Gleise sind vermessen. Portale, Signale und Schaltanlagen werden
// für diese Szene im freien Raum zwischen den Achsen angeordnet.
import {weichenbau} from './weichen.js'
import {gleisplan} from './gleisplan.js'
import {regionalzuege,kontakt} from './nina.js'
import {black,charcoal,steel,slate,paper,white} from '../druckbogen.js'
import {trackLevel} from './langenthal.js'

const metall=0x888f89,blech=0xafb5ad,rost=0x6d5547,schiene=0x50554f
const kupfer=0x474036,beton=0x98958f,isolator=0x624637,rot=0xbc3025
const seiten=[-1,1],half=Math.PI/2
const traeger=kontakt+2.02,seil=kontakt+1.38

function mast({kit:k,ground,basis,height},x,z,ende){
 const y=trackLevel(basis??height,x,z)
 ground.post(x,z,.245)
 k.box(x,y+.105,z,.51,.43,.52,beton,4)
 k.box(x,y+.338,z,.402,.067,.392,schiene)
 for(const s of seiten){
   k.box(x+s*.119,(y+traeger+.89)/2,z,.024,traeger+.16-y,.215,metall,6)
   for(const f of seiten)k.cyl(x+s*.161,y+.394,z+f*.143,.036,.057,.036,slate)
 }
 k.box(x,(y+traeger+.89)/2,z,.233,traeger+.16-y,.023,schiene)
 k.box(x,traeger+.49,z,.292,.052,.25,blech)
 for(const h of [.55,.99,2.51])k.box(x,y+h,z,.279,.083,.234,slate)
 if(ende){
   // Abspannung mit Umlenkscheibe, Führungen und gestapelten Gewichten.
   const u=x+ende*.46
   k.box((x+u)/2,seil,z,.614,.11,.084,schiene)
   k.cyl(u,seil,z,.368,.093,.368,slate,0,half)
   k.cyl(u,seil,z,.156,.113,.156,blech,0,half)
   k.wire(u+ende*.168,seil,z,u+ende*.168,y+2.23,z,.027,kupfer)
   for(const h of [.78,2.67])k.box(x+ende*.398,y+h,z,.751,.067,.088,schiene)
   for(const s of seiten)k.cyl(u+ende*.168,y+1.73,z+s*.213,.033,1.92,.033,metall)
   for(let i=0;i<10;i++)k.cyl(u+ende*.168,y+1.18+i*.126,z,.35,.112,.35,i%3?beton:schiene)
 }
 return {x,z,y}
}

function portal(model,x,achsen,i,ende){
 const {kit:k}=model
 const [a,b,c]=achsen.map(g=>g.bei(x).z)
 // Südlicher Mast steht zwischen 1 und 2. Am östlichen Zusammenlauf
 // muss das Nachbargleis ebenfalls unter dem Querträger durchpassen.
 const r=(a+b)/2,l=c-2.25-(x===-222?1.6:0)
 const pfosten=[mast(model,x,l,ende),mast(model,x,r,ende)]
 const von=l-.52,bis=a+.83,len=bis-von,n=Math.ceil(len/1.05)
 for(const s of seiten){
   for(const h of [0,.39])k.box(x+s*.135,traeger+h,(bis+von)/2,.069,.075,len+.07,metall,6)
   for(let j=0;j<n;j++)k.wire(x+s*.135,traeger+.39*(j%2),von+len*j/n,
     x+s*.135,traeger+.39*(1-j%2),von+len*(j+1)/n,.043,schiene,'box')
   k.wire(x+s*.109,traeger-1.05,r,x+s*.109,traeger,r+1.5,.073,metall,'box')
   for(const z of [l,r])k.wire(x+s*.109,traeger-.88,z,x+s*.109,traeger,z+(z===l?1:-1)*1.38,.081,metall,'box')
 }
 const draht=[a,b,c].map((mitte,j)=>{
   const s=(i+j)%2?-1:1,z=mitte+s*.132,u=z+s*.49
   k.box(x,traeger+.18,z,.371,.476,.076,schiene)
   k.box(x,traeger-.055,u,.359,.124,.257,metall)
   k.cyl(x,traeger-.36,u,.077,.63,.077,slate)
   for(let h=0;h<6;h++)k.cyl(x,traeger-.159-.07*h,u,.177,.043,.177,isolator)
   k.box(x,seil,u-s*.253,.082,.071,.621,schiene)
   k.wire(x,seil,u,x,kontakt+.251,u,.044,metall)
   k.wire(x,seil,z,x,kontakt+.251,u,.029,schiene)
   k.wire(x,kontakt+.251,u,x,kontakt+.012,z,.036,metall)
   k.box(x,kontakt+.032,z,.173,.059,.067,schiene)
   if(ende)k.wire(x,seil,z,x+ende*.46,seil+.181,j===2?l:r,.023,schiene)
   return {x,z,versatz:z-mitte}
 })
 return {pfosten,draht}
}

function fahrleitung(model,plan){
 const k=model.kit,[a,b,c]=plan.gleise
 const ost=plan.achsen.find(g=>g.l===c.r&&g.r>0)
 const achsen=[a,b,{bei:x=>c.bei(x)??ost.bei(x)}]
 const orte=[-404,-368,-332,-294,-257,-222,c.r,-163,-130]
 const portale=orte.map((x,i)=>portal(model,x,achsen,i,i===0?-1:i===orte.length-1?1:0))
 const felder=[]
 for(let i=1;i<portale.length;i++)for(const [j,g] of achsen.entries()){
   const a=portale[i-1].draht[j],b=portale[i].draht[j]
   const n=Math.ceil((b.x-a.x)/6)
   let x=a.x,z=a.z,h=seil
   for(let m=1;m<=n;m++){
     // Hänger folgen dem Durchhang des Tragseils. Der Fahrdraht
     // bleibt auch in den Kurven auf Schleifleistenhöhe.
     const t=m/n,X=a.x+(b.x-a.x)*t,Z=g.bei(X).z+a.versatz*(1-t)+b.versatz*t
     const H=seil-1.48*t*(1-t)
     k.wire(x,kontakt+.011,z,X,kontakt+.011,Z,.022,kupfer,'box')
     k.wire(x,h,z,X,H,Z,.024,schiene,'box')
     if(m<n)k.wire(X,H,Z,X,kontakt,Z,.015,schiene,'box')
     felder.push({j,x,z,X,Z,y:kontakt})
     x=X;z=Z;h=H
   }
 }
 return {portale,felder}
}

// Schirme und Streulichtblenden aus einzelnen Körpern. Die Hauptsignale
// stehen auf Halt, die beiden NINA gehören zur ruhenden Aussenwelt.
function signale({kit:k,ground,basis,height},plan){
 const result=[]
 function signal(x,z,f,id,klein=false){
   const y=trackLevel(basis??height,x,z),a=half*f
   ground.post(x,z,.232)
   k.box(x,y+.038,z,.495,.244,.493,beton,4)
   if(klein){
     k.box(x,y+.394,z,.267,.512,.421,schiene)
     k.box(x+f*.135,y+.394,z,.043,.481,.392,black)
     k.box(x+f*.072,y+.669,z,.439,.043,.468,slate)
     for(const [d,h,licht] of [[-.096,.284,true],[.096,.284,true],[-.096,.48,false]]){
       k.cyl(x+f*.169,y+h,z+d,.133,.054,.133,slate,0,half,a)
       k.cyl(x+f*.197,y+h,z+d,.093,.019,.093,licht?paper:charcoal,licht?12:0,half,a)
     }
     k.sign(id,x+f*.161,y+.569,z,.201,.084,a,white,black)
   }else{
     k.box(x,y+2.46,z,.163,4.68,.162,schiene)
     k.box(x,y+.392,z,.299,.493,.32,metall,6)
     for(const s of seiten)k.box(x-.321*f,y+2.034,z+s*.161,.044,3.783,.043,metall)
     for(let i=0;i<14;i++)k.box(x-.321*f,y+.318+i*.264,z,.033,.036,.358,blech)
     for(const h of [.61,2.893,3.77])k.box(x-.165*f,y+h,z,.36,.054,.32,slate)
     for(const [u,w,h,col] of [[.141,.798,1.637,blech],[.176,.738,1.579,black]]){
       k.box(x+f*u,y+4.246,z,.088,h,w,col)
       for(const s of seiten)k.cyl(x+f*u,y+4.246+s*h/2,z,w,.088,w,col,0,half,a)
     }
     for(let i=-2;i<=2;i++){
       const h=y+4.246+.409*i
       k.cyl(x+f*.221,h,z,.335,.176,.335,slate,0,half,a)
       k.cyl(x+f*.319,h,z,.291,.041,.291,black,0,half,a)
       k.cyl(x+f*.344,h,z,.208,.021,.208,i===1?0xff271a:0x262827,i===1?12:0,half,a)
       k.box(x+f*.432,h+.151,z,.411,.042,.336,charcoal,0,0,0,-f*.099)
       for(const s of seiten)k.box(x+f*.37,h+.081,z+s*.153,.303,.14,.027,charcoal)
     }
     k.box(x+f*.118,y+2.75,z,.112,.398,.57,slate)
     k.sign(id,x+f*.18,y+2.75,z,.543,.373,a,black,paper)
     for(let i=0;i<4;i++)k.box(x+f*.094,y+1.093+i*.276,z,.029,.274,.151,i%2?white:rot)
   }
   result.push({x,y,z,f,id,klein})
 }
 const [a,b,c]=plan.gleise
 for(const [x,f,kennung] of [[-393,1,'B'],[-212,-1,'D']]){
   signal(x,a.bei(x).z+2.49,f,kennung+'1')
   const t=x+4*f
   signal(t,(a.bei(t).z+b.bei(t).z)/2,f,kennung+'2')
   signal(x,c.bei(x).z-(f<0?3.57:2.53),f,kennung+'3')
 }
 for(const [i,x] of [-436,-378,-335,-287,-278,-250,-229,-110].entries()){
   const zz=plan.achsen.map(g=>g.bei(x)?.z).filter(Number.isFinite)
   signal(x,Math.min(...zz)-2.136,i%2?1:-1,String(11+i),true)
 }
 return result
}

function technik({kit:k,ground,basis,height},plan){
 // Die MOPUBE-Achsen enden genau an der Westwand von EGID
 // 502117183. Kein Prellbock vor einem Einfahrtstor. Torbau und
 // Farbgebung sind konstruiert, die drei Achsen kommen aus der AV.
 const tore=[]
 const anschluesse=plan.achsen.filter(g=>g.r> -267&&g.r< -266)
   .sort((a,b)=>a.bei(a.r).z-b.bei(b.r).z)
 const yaw=-Math.atan2(.44,15.11)
 for(const [i,g] of anschluesse.entries()){
   const {x,z}=g.bei(g.r),y=trackLevel(basis??height,x-.25,z)+.146
   const p=(u,h,d)=>[x+u*Math.cos(yaw)+d*Math.sin(yaw),y+h,z-u*Math.sin(yaw)+d*Math.cos(yaw)]
   const box=(u,h,d,l,b,w,t,m=0)=>k.box(...p(u,h,d),l,b,w,t,m,0,yaw)
   box(-.023,2.565,0,.095,5.262,4.462,charcoal)
   for(const f of seiten){
     const d=f*1.041
     box(-.098,2.538,d,.096,5.071,2.068,i===1?0x56726b:0x546965,6)
     box(-.127,2.545,f*2.153,.245,5.202,.142,metall,6)
     for(const h of [.48,2.58,4.676])box(-.24,h,f*2.076,.11,.224,.209,schiene)
     for(const h of [.32,1.004,1.688,2.372,3.056,3.74,4.424,5.023]){
       box(-.165,h,d,.048,.065,2.066,schiene)
       if(h<1.32||h>3.15)continue
       for(const v of [-.498,.498]){
         box(-.147,h+.344,d+v,.052,.603,.957,black)
         box(-.177,h+.344,d+v,.026,.514,.868,0x384950,34)
       }
     }
     box(-.165,2.55,.055*f,.093,5.117,.072,schiene)
     box(-.236,1.295,.153*f,.129,.412,.048,blech)
     box(-.217,4.3,f*2.32,.171,.732,.214,schiene)
     for(const h of [4.15,4.442])k.cyl(...p(-.314,h,f*2.32),.126,.051,.126,
       h>4.3?rot:charcoal,0,half,yaw-half)
   }
   box(-.208,5.243,0,.409,.173,4.656,metall)
   box(-.16,5.662,0,.273,.506,.76,schiene)
   k.sign(String(i+1),...p(-.302,5.662,0),.696,.462,yaw-half,white,0x19283b)
   box(-.43,5.991,0,.91,.084,1.625,slate)
   box(-.691,5.909,0,.198,.087,1.402,paper,12)
   tore.push({x,z,y})
 }
 for(const x of [-401,-239,-141]){
   const z=Math.min(...plan.achsen.map(g=>g.bei(x)?.z).filter(Number.isFinite))-2.81
   const y=trackLevel(basis??height,x,z)
   k.box(x,y+.098,z,1.632,.317,.644,beton,4)
   k.box(x,y+.978,z,1.468,1.482,.521,schiene)
   k.box(x,y+1.754,z,1.577,.078,.642,blech,6,.045)
   for(const s of seiten){
     ground.post(x+s*.39,z,.405)
     k.box(x+s*.359,y+.985,z+.122,.694,1.404,.322,metall,6)
     k.box(x+s*.11,y+.917,z+.302,.037,.234,.071,charcoal)
     for(let j=0;j<5;j++)k.box(x+s*.359,y+.42+.047*j,z+.298,.393,.024,.025,slate)
   }
   k.sign('⚡',x-.362,y+1.39,z+.285,.186,.219,0,black,0xf2ce45)
 }
 return tore
}

export function bahnanlagen(model){
 const plan=gleisplan(model.ways)
 const zuege=regionalzuege(model,plan.gleise)
 const weichen=weichenbau(model,plan)
 const {portale,felder}=fahrleitung(model,plan)
 return {zuege,weichen,portale,felder,signale:signale(model,plan),tore:technik(model,plan)}
}
