// Die Tragflächen sitzen vor dem gedruckten Raum und bleiben hinter der
// Glaskante bei 37,3 cm. Stil und Warengruppen nach den Geschäften,
// Aufteilung, Plakate und Modelle sind eigene FEHLDRUCK-Entwürfe.
const farben=[0x943432,0x516970,0xd6a956,0x626845,0x403648,0xb5674f]
const papier=0xeee6d0,eisen=0x27282b,eiche=0x9a6842
export const regalboeden=[92,148,204]
const sorten=['food','bakery','shoes','optics','books','pharmacy','gifts']
export function vitrinen(s,kind,u,w,y,h,n){
 if(!sorten.includes(kind)||w<.759||h<1.18)return
 const {box,p,k,a}=s
 const raster=Math.min(.33,h*.173,w*.286)
 // Alternierende Fachhöhen und Gruppen, damit in der gegenüberliegenden
 // Scheibe nicht schon die gleiche Serie steht. Positionen sind beständig.
 for(let j=0;j<regalboeden.length;j++){
   const y0=y+h*(1-regalboeden[j]/240)
   const farbe=farben[(n+j)%farben.length]
   const x=u+((n+j)%3-1)*.192*w
   const r=raster
   const b=(v,t,d,width,height,depth,c,m=0)=>box(x+v*r,y0+(t+height/2)*r,d,width*r,height*r,depth,c,m)
   const kugel=(v,t,z,width,height,depth,c)=>k.ell(...p(x+v*r,y0+t*r,z),width*r,height*r,depth,c,0,0,a)
   const rund=(v,t,z,width,height,c)=>k.cyl(...p(x+v*r,y0+(t+height/2)*r,z),r*width,r*height,r*width,c)
   if(kind==='optics'){
     b(0,0,.29,1.33,.061,.124,eiche,19)
     for(const v of [-.349,.349]){
       const stand=(((n+j)%2&&v>0)?.48:.28)
       b(v,.061,.279,.036,stand,.036,0xab9b77)
       b(v,.043+stand,.306,.472,.034,.025,eisen)
       for(const a of [-1,1]){
         kugel(v+a*.13,.02+stand,.312,.222,.165,.036,farbe)
         kugel(v+a*.13,.02+stand,.333,.172,.119,.026,(n+j)%2?0x43515f:0xb5c9bc)
       }
     }
   }else if(kind==='bakery'){
     b(0,0,.291,1.47,.081,.129,eiche,19)
     if((n+j)%2){
       for(let i=0;i<3;i++)rund(0,.081+.102*i,.294,.412,.102,i===1?papier:0x743821)
       for(let i=-1;i<2;i++)kugel(i*.108,.405,.306,.099,.091,.056,i?papier:0xc82c28)
     }else{
       for(const i of [-.35,.35]){
         kugel(i,.292,.293,.561,.445,.116,0xb16c2f)
         for(let t=-1;t<=1;t++)kugel(i+t*.124,.32,.347,.041,.194,.024,0xf2c479)
       }
     }
   }else if(kind==='shoes'){
     b(0,0,.283,1.21,.29,.112,farbe)
     b(0,.272,.283,1.246,.074,.124,papier)
     b(0,.346,.298,1.131,.088,.114,eisen)
     b(-.32,.434,.296,.479,(n+j)%2?.536:.248,.087,farbe)
     kugel(.142,.524,.296,.868,.259,.107,farbe)
     for(let i=0;i<3;i++)b(-.118+i*.128,.556,.35,.044,.076,.018,papier)
   }else if(kind==='food'||kind==='pharmacy'){
     for(let i=0;i<4;i++){
       const v=(i-1.5)*.369,hoch=.434+.112*((n+i+j)%4)
       const farbton=farben[(n+j+(i>>1))%farben.length]
       if((n+j)%2){
         rund(v,0,.283,.263,hoch,farbton)
         rund(v,hoch,.283,.166,.073,papier)
       }else b(v,0,.281,.316,hoch,.086,farbton)
       b(v,.122,.331,.26,.186,.022,papier)
       b(v,.175,.344,.15,.052,.016,farbton)
     }
   }else{
     for(let i=0;i<6;i++){
       const v=(i-2.5)*.225,hoch=.469+.103*((i+n+j)%5)
       b(v,0,.278,.199,hoch,.106,farben[(i+n+j)%6])
       b(v,.109,.336,.19,.087,.019,papier)
       b(v,hoch-.117,.336,.098,.029,.019,0xe0af60)
     }
   }
   box(x,y0-.019,.352,.398*r,.149*r,.022,papier)
   box(x,y0-.014,.365,.235*r,.026*r,.012,eisen)
 }
}
