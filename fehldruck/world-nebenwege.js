import {fittings} from './world-technik.js'
import {solids,workshop} from './layout.js'
import {bells,finds} from './nebenwege.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,wood=0x8f6242,honey=0xdca45a,blue=0x14608b,gold=0xf8bb36
const cut=t=>Math.max(0,Math.min(1,t))
const ease=t=>cut(t)**2*(3-2*cut(t))
const age=(s,b)=>s.damage?.[b.damageId]?s.t-s.damage[b.damageId].at:-1

// Türblatt, Riegel und Lesepult erhalten eigene Gelenke. Die übrigen
// Einbauten werden beim Laden in die Halle und deren Atlas eingepasst.
export function serviceWing(k,moving){
 const {box,cyl,wire,flat,stamp,poster,begin,end}=k
 function label(text,x,y,z,w,h,yaw=0,fg=paper,bg=black,tilt=0){
  const uv=stamp(['Werk 6',text,fg,bg].join('/'),w/h,(c,W,H,css)=>{
   c.fillStyle=css(bg);c.fillRect(0,0,W,H)
   c.fillStyle=css(fg);c.font='900 '+Math.round(H*.85)+'px Arial, sans-serif';c.textBaseline='middle'
   c.translate(W*.05,H*.53);c.scale(W*.9/c.measureText(text).width,1);c.fillText(text,0,0)
  },32)
  poster(uv,x,y,z,w,h,yaw,0,tilt)
 }
 box(2.2,-.099,52.25,3.6,.196,24.5,steel,5)
 box(2.2,3.55,52.25,3.6,.2,24.5,black,6)
 box(11,-.1,2.2,10,.2,3.6,slate,3)
 box(11,3.56,2.2,10,.12,3.6,charcoal,7)
 fittings(k,moving,label)
 // Längs verlaufende Rohrposten, Revisionskappen und handgesetzte Routen.
 for(let j=0;j<3;j++){
  cyl(1.13+j*.27,3.074,52.25,.18,24.2,.18,[ox,steel,black][j],0,R)
  for(let z=41;z<64;z+=2.06)cyl(1.13+j*.27,3.074,z,.23,.089,.23,honey,0,R)
 }
 for(let z=41;z<64;z+=3.69){
  box(2.2,3.32,z,3.6,.2,.14,slate)
  box(2.32,3.127,z,1.17,.18,.32,charcoal)
  box(2.32,3.025,z,1.06,.048,.235,paper,12)
  flat(2.44,.014,z,3.32,3.95,honey,13)
 }
 for(let z=45;z<61;z+=.67)box(2.91,.009,z,.082,.011,.51,gold)
 box(3.1,1.49,43.55,1.8,.3,1.91,steel,6)
 for(let i=0;i<9;i++)cyl(2.38+i*.196,.034,43.55,.092,1.7,.092,steel,0,R)
 for(const side of [-1,1])box(3.24,.055,43.55+side*.838,2.04,.115,.061,black)
 label('DUCKEN',2.18,1.49,43.55,1.12,.229,-R,black,gold)
 label('DUCKEN',4.24,1.66,43.55,1.52,.28,R,black,gold)
 label('BOTENZIMMER',4.27,2.77,61,2.43,.44,R,black,petrol)
 label('DIENST  /  17',.63,2.28,51.52,2.39,.37,R,paper,ox)
 label('NEGATIV  /  2',7.74,2.34,.58,2.65,.44,0,black,petrol)
 label('RETUSCHE',10.2,2.83,4.254,2.87,.48,0,paper,ox)
 label('DACH  →',14.38,2.21,.59,2.22,.45,0,black,gold)
 label('ANTRIEB  /  02',31.1,7.84,3.749,2.48,.36,P,black,gold)
 label('DACH',31.1,7.84,4.264,2.04,.35,0,black,petrol)
 for(let i=0;i<4;i++){
  const x=7.4+i*2.42
  box(x,3.25,2,.16,.28,3.6,steel)
  box(x,3.066,2,.25,.1,1.32,paper,12)
  flat(x,.013,2.07,3.46,4.32,0xc8eaff,13)
 }
 for(let i=0;i<7;i++){
  const x=17.12+i*1.702,y=5*(x-16)/12
  box(x,y+.45,.76,.09,.25,.09,charcoal)
  box(x,y+.51,.799,.072,.13,.068,gold,12)
 }
 // Regenrinne und aufgesetzte Abdeckung trennen die Treppe vom Dach.
 box(16,3.58,2.2,.113,.29,3.68,steel,6)
 box(30.53,5.019,3.25,2.47,.029,.17,paper,11)
 for(const b of solids){
  if(b.kind==='parcels'){
   for(let j=0;j<6;j++)box(b.x,b.h*(j+.5)/6,b.z,b.w-.012*j,b.h/6-.011,b.d-.009*j,j%3?light:paper,14,0,.024*Math.sin(j))
   for(const side of [-1,1])box(b.x+side*b.w*.32,b.y,b.z,.055,b.h+.012,b.d+.016,ox)
  }
 }
 for(const q of finds){
  const left=q.key==='kurier',x=left?1.14:7.79,z=left?51.54:1.08,a=left?R:0
  const set=begin(x,0,z)
  box(x,.91,z,1.86,.1,.88,wood,17)
  for(const i of [-1,1]){
   box(x+.83*i,.45,z,.079,.91,.82,slate)
   box(x+.81*i,.081,z,.126,.162,.82,black)
  }
  box(x,.56,z-.31,1.65,.52,.063,charcoal)
  box(x,1.36,z-.404,1.67,.8,.093,black)
  if(left){
   // Die Schultertasche hängt unter dem Pult am eingekerbten Haken.
   wire(x-.78,.84,z+.411,x-.548,.53,z+.389,.052,honey,'beam')
   wire(x-.78,.84,z+.411,x-.79,.41,z+.393,.052,honey,'beam')
   box(x-.507,.43,z+.428,.75,.403,.229,0x35241c,17)
   box(x-.507,.521,z+.571,.773,.281,.061,wood,17)
   for(const side of [-1,1]){
    box(x-.507+side*.244,.432,z+.612,.053,.339,.049,black)
    box(x-.507+side*.244,.421,z+.646,.079,.071,.033,honey)
   }
   label('17',x-.506,.503,z+.64,.192,.127,0,black,paper)
   // Sortierwand mit Briefen und roten Fächern für die gestrichenen Touren.
   for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const xx=x-.664+i*.266,y=1.105+.243*j
    box(xx,y,z-.337,.253,.222,.04,(j+i)%5===0?ox:wood,17)
    if(i===3&&j===2){
     // Der letzte Brief für Tour 17 ragt über den Fachrand.
     box(xx,y+.045,z-.195,.218,.164,.017,paper,0,.83)
     box(xx+.074,y+.091,z-.139,.042,.052,.019,ox,0,.83)
    }else if((j+2*i)%4)box(xx,y+.018,z-.303,.204,.12,.033,paper,0,.19,0,.05*Math.sin(i*j))
    box(xx,y-.057,z-.262,.253,.067,.087,charcoal)
    box(xx,y-.057,z-.213,.128,.035,.012,honey)
   }
  }else{
   box(x,1.38,z-.334,1.48,.61,.081,white,12)
   for(let i=0;i<4;i++){
    const xx=x-.55+i*.366
    box(xx,1.397,z-.283,.309,.49,.015,black)
    for(const side of [-1,1])for(let j=0;j<6;j++)box(xx+side*.128,1.217+.073*j,z-.27,.028,.039,.017,light)
    box(xx,1.415,z-.272,.182,.278,.012,blue)
    cyl(xx,1.469,z-.257,.102,.029,.102,charcoal,0,R)
    box(xx,1.352,z-.264,.137,.096,.023,slate)
    if(i===1){
     // Ganz links im zweiten Bild ist der fehlende Mann wieder da.
     cyl(xx-.062,1.445,z-.236,.052,.019,.052,honey,0,R)
     box(xx-.066,1.359,z-.231,.057,.105,.012,ox)
     box(xx,1.413,z-.215,.012,.285,.012,light)
    }
    if(i===0)box(xx,1.39,z-.224,.051,.438,.028,red,0,0,0,-.4)
   }
  }
  for(let i=0;i<3;i++)box(x-.51,1.023+i*.024,z+.01,.319,.028,.28,i===1?ox:light,14,0,.24*i)
  cyl(x+.58,1.07,z+.156,.175,.196,.175,left?ox:slate)
  cyl(x+.58,1.17,z+.156,.135,.019,.135,black)
  for(let i=0;i<3;i++)cyl(x+.558+.03*i,1.231,z+.153,.016,.252,.016,i?gold:red,0,.15*i)
  end();set.rotation.y=a
  const file=begin(q.x,q.y,q.z)
  for(let i=0;i<4;i++)box(q.x,q.y-.11+i*.016,q.z,.51,.022,.352,i===1?red:paper,0,0,.03*i)
  box(q.x,q.y-.022,q.z,.41,.035,.27,left?blue:ox)
  box(q.x,q.y+.01,q.z,.048,.031,.278,gold)
  cyl(q.x,q.y+.039,q.z,.108,.031,.108,red)
  end();file.rotation.y=a;file.name='Versteck · '+q.title
  moving.push(s=>{file.visible=!s.flags[q.key]})
 }
 for(const b of workshop)if(b.kind==='serviceDoor'){
  const {x,z,w,d,h,y}=b,left=d>w,L=Math.max(w,d),lo=y-h/2
  const leaf=begin(x,lo,z);leaf.name='Holztür · '+b.damageId
  for(let i=0;i<9;i++){
   const xx=x+L*((i+.5)/9-.5)
   box(xx,y,z,L/9-.012,h,.131,i%3?wood:0x795845,17)
  }
  for(const side of [-1,1]){
   for(const height of [.189,h-.189])box(x,lo+height,z+side*.07,L,.136,.036,black)
   box(x,y+.23,z+side*.083,L,.177,.043,light,11)
   const offset=left?-.63:.63
   box(x+offset,y-.26,z+side*.11,.12,.26,.077,charcoal)
   box(x+offset*.84,y-.221,z+side*.157,.28,.05,.049,honey)
   if(left&&side>0||lo>4&&side<0){
    // Der verlängerte Griff trifft beim Absprung die linke Vorderpfote.
    wire(x+offset,y-.28,z+side*.16,x+offset*.84,y-.35,z+side*.519,.042,honey)
    box(x+offset*.84,y-.35,z+side*.52,.218,.078,.07,petrol)
   }
  }
  end();leaf.rotation.order='YXZ';leaf.rotation.y=left?R:0
  for(const side of [-1,1]){
   const dx=left?0:L/2,dz=left?L/2:0
   box(x+side*dx,y,z+side*dz,left?.43:.112,h,left?.112:.43,black)
  }
  const splinters=begin(x,lo,z)
  splinters.rotation.y=left?R:0
  for(let j=0;j<8;j++){
   const side=j%2?1:-1
   const u=side*(.74+.031*j),v=(j*.282-.964)*(left?1:-1)
   box(x+u,lo+.024+j*.003,z+v,.126,.038,.39+.097*(j%3),j%3?wood:honey,17,0,.63*Math.sin(j*2.4))
  }
  end()
  moving.push(s=>{
   const t=age(s,b),quiet=s.flags['quiet_'+b.damageId]
   splinters.visible=t>=.28&&!quiet
   leaf.visible=t<(quiet?.65:.28)
   if(!leaf.visible)return
   const u=cut(t/(quiet?.65:.49))
   const fall=quiet?0:u*u
   leaf.rotation.x=(left||lo<4?-1:1)*fall*1.549
   leaf.position.y=lo+1.17*fall*(1-u)+(quiet?h*ease(u):0)
   leaf.position.z=z+(left?0:lo<4?-.19*fall:.19*fall);leaf.position.x=x-(left?.19*fall:0)
  })
 }
 for(const b of bells){
  const top=b.key==='catVan',a=top?P:R,{x,y,z}=b
  const boxset=begin(x,y,z)
  box(x,y,z-.071,.39,.427,.17,black)
  box(x,y,z+.019,.34,.365,.029,petrol)
  cyl(x,y,z+.067,.216,.118,.216,ox,0,R)
  cyl(x,y,z+.133,.174,.037,.174,red,0,R)
  label('TED',x,y+.352,z+.027,.467,.206,0,black,petrol)
  end();boxset.rotation.y=a
  moving.push(s=>{boxset.visible=!s.damage[b.door]&&!s.flags[b.key]})
  const sx=top?33.5:4.72,sz=top?3.28:64.165,h=top?5:0
  box(sx,h+.06,sz,.71,.12,.74,charcoal)
  box(sx,h+.6,sz,.79,.09,.84,steel)
  for(const side of [-1,1])box(sx+(top?0:side*.354),h+.337,sz+(top?side*.351:0),top?.74:.04,.63,top?.04:.74,slate)
 }
}
