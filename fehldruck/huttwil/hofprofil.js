// Details an weiteren freien Achsen der Hofseiten. Die Fensterreihen und
// die Traufgrenze stammen aus derselben Tabelle wie die Putzfassade.
import {wohnglas} from './windowstyles.js'

const rahmen=[0x34564a,0x76372a,0x3b4c58,0x71603e,0x624637,0x444744,0x6d714b]
const kupfer=[0x724733,0x66513d,0x76665a,0x787c74,0x4e584f]
const stoff=[0xd4b348,0x8c463a,0x51796c,0x658098,0xb6a685]
const dunkel=0x373833,stein=0xbdb3a1,hell=0xede3cb

function ablauf({s,u,w,width,n,id,profile},records){
 const {f,p,at,free,k,box}=s
 const step=f.pitch,start=step*.5-(f.shift??0)
 const belegt=profile===4?step*.41:Math.min(1.136,step*.469)
 // Der Rand eines versetzten Fensters oder eines Balkons kann fast bis
 // zur Kante reichen. Dann erst die andere Hausecke versuchen.
 const links=.176,rechts=f.len-.176
 for(const v of n%2?[links,rechts]:[rechts,links]){
   if(Math.abs(u-v)<(w??width)/2+.18||!free(v,.228,.146))continue
   if(f.windowRows.some((r,i)=>r&&Math.abs(v-start-i*step)<belegt+.108))continue
   const high=s.clear(v,.11),low=at(v,.134)
   if(!(high-low>2.61&&high-low<12.6))continue
   // Kein Fallrohr an der Spitze eines Giebels.
   const sign=v===links?1:-1
   if(Math.abs(s.clear(v+sign*.77,.074)-high)>.16)continue
   const c=kupfer[(n>>>5)%kupfer.length]
   const h=high-.113
   k.cyl(...p(v,(h+low)/2,.115),.105,h-low,.105,c)
   k.cyl(...p(v,low+.293,.115),.144,.725,.144,dunkel)
   for(let y=low+.634;y<h-.16;y+=2.15)box(v,y,.092,.137,.034,.185,0x474841)
   box(v,h-.036,.117,.164,.153,.168,c)
   box(v,h+.067,.114,.218,.076,.243,0x554d44)
   // Nur eine durchgehend horizontale Traufe erhält eine Rinne.
   const band=s.clear(f.len*.5,f.len*.5-.08)
   const rinne=Number.isFinite(band)&&Math.abs(band-high)<.045&&
      Math.abs(s.clear(f.len-v,.085)-high)<.071&&
      Math.abs(s.clear(f.len/2,.088)-high)<.075&&
      band>f.h+f.floor*(Math.max(...f.windowRows)-.5)+1.22
   if(rinne){
     box(f.len*.5,band-.046,.084,f.len-.056,.083,.182,c)
     box(f.len*.5,band-.016,.161,f.len-.047,.026,.031,stein)
   }
   records.push({id,kind:'Fallrohr',u:v,w:.219,top:h+.105,high,rinne})
   break
 }
}

function fenster({s,id,profile,n,index,u,w,width},records){
 const {f,box}=s
 if(profile===4||f.len<5.3||f.pitch<2.414)return
 const breit=profile===3,holz=profile===2
 const pitch=f.pitch,start=pitch*.5-(f.shift??0)
 const style=(n>>>5)%4
 const c=rahmen[(n>>>11)%rahmen.length]
 const span=breit?1.611:holz?1.149:1.215
 const b=breit?2.023:2.308
 for(let m=1;m<f.windowRows.length;m++)for(const sign of [-1,1]){
   const i=index+sign*m*(n%2?1:-1),r=f.windowRows[i],t=start+i*pitch
   if(!r||t<b/2+.3||t>f.len-b/2-.3||Math.abs(t-u)<((w??width)+b)/2+.12)continue
   const row=Math.min((n>>>17)%3,r-1),mid=f.h+(row+.5)*f.floor
   const half=Math.min(.886,f.floor*.285),h=breit?Math.min(1.465,2*half):2*half
   const top=mid+half+.148,base=mid-half-.192,high=s.clear(t,b/2+.036)
   if(top>=high||!s.free(t,.38,.22))continue
   if([t-b*.5,t,t+b*.5].some(x=>s.at(x,.188)>base-.2||!s.free(x,.255,.162)))continue
   // Geschlossene Leibung über dem gezeichneten Fenster samt Läden.
   box(t,(top+base)/2,.026,b,top-base,.076,holz&&row?0x946641:0xb9b09c,holz&&row?19:0)
   box(t,mid,.08,span+.141,h+.129,.08,c)
   box(t,mid,.127,span-.039,h-.074,.037,0x425a66,wohnglas(n+i*47,profile,true))
   box(t,mid-h/2-.105,.111,span+.244,.098,.243,stein)
   box(t+(style===1?.124:0),mid,.15,.056,h-.019,.034,hell)
   if(style===2||holz)box(t,mid+h*.222,.154,span,.042,.034,hell)
   if(breit||style===1){
     const shade=stoff[(n>>>14)%stoff.length]
     const l=h*(.162+.073*((n>>>10)%7))
     box(t,mid+h/2+.07,.147,span+.195,.148,.121,c)
     box(t,mid+(h-l)/2,.174,span+.043,l,.045,shade,35)
     box(t,mid+h/2-l,.18,span+.051,.041,.058,dunkel)
   }else{
     const sw=(b-span-.194)/2
     for(const side of [-1,1]){
       const a=t+side*(span*.5+.081+sw*.5)
       box(a,mid,.114,sw,h+.018,.091,c,style===0?19:35)
       for(const j of [-1,1])box(a-side*sw*.26,mid+h*.347*j,.159,sw*.53,.039,.029,dunkel)
     }
   }
   if(style===3){
     // Geranienkasten, sammelnde Untertasse und drei Blattgruppen.
     const ton=n%3===0?0x894232:0x5a655e
     box(t,mid-h/2+.039,.19,.995,.181,.137,ton)
     box(t,mid-h/2+.128,.194,1.018,.032,.145,ton)
     for(let j=-1;j<=1;j++){
       box(t+j*.309,mid-h/2+.201,.185,.334,.147+.058*(j+1),.162,j?0x597135:0x425d38,32)
       box(t+j*.31,mid-h/2+.227,.256,.136,.101,.031,n%2?0xbb4039:0xefe1d1)
     }
   }
   records.push({id,kind:'Fenster',u:t,w:b,row,index:i,top,high,style})
   return
 }
}

export function wandprofil(part,records){
 if(part.n%5<3)ablauf(part,records)
 if(part.n%5>0)fenster(part,records)
}
