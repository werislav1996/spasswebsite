// Bahnhofstrasse 5. Versprünge der Giebel und Ansatz der beiden
// Terrassen nach der Geometrie von swissBUILDINGS3D, EGID 1441542.
// Der Blick von Westen zeigt die roten Profile, Storen und Eckstützen.
// https://www.myswitzerland.com/de-ch/reiseziele/huttwil/
// Achszahlen am verdeckten Westende und Masse sind eine Annäherung.
import {metzg} from './sonderauslage.js'
import {paneMode} from './windowstyles.js'
const rot=0x823449,rahmen=0x552835,alu=0xa9aa9e,blech=0x656665,
  braun=0x5e4131,schwarz=0x212529,weiss=0xeeeadd,ocker=0xd8a359,
  glas=0x3c5365,beton=0xbaab94,schatten=0x453c38
const seiten=[-1,1]

function fenster(s,u,y,w,h,n,storen,feld){
 const {box}=s
 box(u,y+h*.5,.029,w+.172,h+.158,.118,schatten)
 box(u,y+h*.5,.092,w+.087,h+.096,.084,rot)
 const t=w/n,b=feld?.376:0
 for(let i=0;i<n;i++){
   const x=u+(i+.5-n/2)*t
   box(x,y+(h+b)/2,.139,t-.049,h-b-.033,.028,glas,paneMode(x*100+(feld?17:0)+y*10,2))
   if(b)box(x,y+.164,.138,t-.049,.295,.028,glas,34)
   if(i)box(x-t*.5,y+h*.5,.171,.052,h+.031,.076,rot)
 }
 if(b)box(u,y+b-.032,.158,w,.07,.081,rot)
 box(u,y-.074,.137,w+.227,.091,.302,rot,6,.053)
 if(storen){
   const m=Math.ceil(h*storen/.084)
   for(let i=0;i<m;i++)box(u,y+h-.041-i*.084,.196,w,.081,.031,alu,6,-.235)
   box(u,y+h-.084*m,.213,w,.035,.059,blech)
 }
}

// Die vordere Kante verläuft im Grundriss über Eck. Die beiden
// Seiten der Brüstung stehen auf dem vorhandenen Dach des Erkers.
function terrasse({k,p,box,len:w,at,post},ost){
 const m=w/2,tiefe=m*.971,y=13.43
 for(const d of seiten){
   const first=p(m+d*(m-.085),y+.348,.023)
   const last=p(m,y+.348,tiefe)
   const dx=last[0]-first[0],dz=last[2]-first[2],l=Math.hypot(dx,dz)
   const a=-Math.atan2(dz,dx)
   const rand=(t,h,b,breite,farbe)=>k.box(first[0]+dx*t,y+h,first[2]+dz*t,l,b,breite,farbe,0,0,a)
   rand(.5,.309,.715,.221,beton)
   rand(.5,.697,.074,.259,rot)
   rand(.5,.914,.049,.046,rot)
   for(const f of [.015,.495,.985])k.box(first[0]+dx*f,y+.805,first[2]+dz*f,.049,.21,.054,rot,0,0,a)
   const q=t=>[first[0]+dx*t,first[2]+dz*t]
   const [x,z]=q(.744)
   k.box(x,y+.475,z,1.979,.493,.316,alu,6,0,a)
   for(let j=0;j<6;j++)k.box(x,y+.29+j*.074,z,1.976,.037,.327,0x878a84,0,0,a)
 }
 const stuetze=m-1.354,v=tiefe-1.317
 const top=p(stuetze,y,v)
 const fuss=at(stuetze,v)
 k.box(top[0],(fuss+y)/2-.057,top[2],.281,y-fuss+.16,.281,beton,37,0,ost?-.082:-.079)
 post(top[0],top[2],.187)
 // Kübel stehen innerhalb der Brüstung.
 for(let j=0;j<3;j++){
   const u=m+(j-1)*1.094
   box(u,y+.201,1.387,.95,.41,.477,0x945741)
   for(let i=-1;i<=1;i++)k.ell(...p(u+.268*i,y+.561,1.387),.411,.631-.132*i,.428,
     [0x5d693e,0x53603b,0x66713b][j],32)
 }
}

export function postEtage(s){
 const {n,len:w,box}=s
 if(n===1||n===3){
   fenster(s,w/2,8.658,w-1.19,1.895,5,n===3?.72:.223,true)
   fenster(s,w/2,11.392,w-1.55,1.523,4,n===3?.13:.61,false)
   terrasse(s,n===3)
   return
 }
 if(n===0){
   fenster(s,1.316,8.658,1.871,1.891,2,.245,true)
   fenster(s,3.656,8.658,1.865,1.891,2,0,true)
   fenster(s,1.262,11.523,1.506,1.314,1,.739)
   fenster(s,3.439,11.523,1.506,1.314,1,.38)
   fenster(s,1.257,14.045,1.421,1.756,2,0,true)
   return
 }
 // Der östlichste Teil unter der niedrigen Traufe am Café bleibt frei.
 const mitte=n===4?w-4.84:w*.5
 for(let i=0;i<4;i++){
   const u=mitte+(i-1.5)*2.307
   fenster(s,u,8.598,1.911,1.952,2,[.081,.713,.96,.219][(i+n)%4],true)
   fenster(s,u,11.493,1.47,1.373,1,[.89,.391,.69,0][(i+n)%4])
 }
 // Der mittlere Giebel springt oberhalb der Terrassen um 25 cm zurück.
 const giebel=n===2?{...s,box:(u,y,v,...werte)=>box(u,y,v-.25,...werte)}:s
 fenster(giebel,mitte-.982,14.419,.813,1.223,1,.971)
 fenster(giebel,mitte+.733,14.277,1.486,2.638,2,0,true)
 giebel.box(mitte+.733,15.922,.173,1.503,.119,.088,rot)
}

// Postfachwand neben Vitrine und Postomat. Die Referenz zeigt den
// Vorraum. Für die Aussenansicht ist die Tiefe hinter Glas verkürzt.
// https://immomax.ch/de/listing/schaufenster-beim-postgebaude-in-huttwil-43dc5d4a4d
function faecher({k,p,box,a},u,w,y,h){
 const l=u-w*.5
 const fach=0xd5c7a3,stahl=0x939794
 box(u,y+h/2,.103,w,h,.088,weiss)
 box(l+w*.232,y+.846,.154,w*.466,1.692,.052,rahmen)
 const b=(w*.466-.068)/4
 for(let i=0;i<4;i++)for(let j=0;j<10;j++){
   const x=l+.035+(i+.5)*b,t=y+.112+.157*j+(j>=5?.033:0)
   box(x,t,.188,b-.017,.146,.033,j%3?fach:0xcbbd98)
   box(x+b*.312,t,.213,.03,.027,.023,schatten)
   box(x-b*.117,t+.009,.211,.116,.039,.016,weiss)
 }
 // Seitliche Aufgabe mit Regenleiste, Label und Einwurfklappe.
 const brief=l+w*.392
 box(brief,y+.953,.306,.364,.483,.206,0xf2c02c)
 box(brief,y+1.05,.423,.288,.064,.051,schwarz)
 box(brief,y+1.102,.439,.33,.047,.084,0xd8a032)
 box(brief,y+.892,.421,.217,.139,.025,weiss)
 for(let i=0;i<3;i++)box(brief,y+.918-i*.032,.439,.153,.01,.012,schatten)
 // Durchlichtvitrine mit Büchern und kleinen Etuis.
 const fachX=l+.588*w
 box(fachX,y+1.218,.151,.228*w,.927,.114,rahmen)
 box(fachX,y+1.218,.213,.228*w-.059,.869,.021,0xb19c75)
 box(fachX,y+1.629,.249,.228*w-.066,.036,.103,0xffecb7,12)
 // Nur die Vitrine ist verglast. Einwurfklappe und Automat liegen frei.
 k.box(...p(fachX,y+1.218,.386),.228*w-.06,.866,.013,0x8bc5d6,8,0,a)
 for(const j of [0,1]){
   const t=y+.817+j*.365
   box(fachX,t,.283,.228*w-.068,.025,.182,alu)
   for(let i=0;i<4;i++){
     const dy=.077+(i*7+j*3)%5*.018
     box(fachX+(i-1.5)*.124,t+dy/2+.01,.28,.108,dy,.11,[rot,ocker,weiss,blech][(i+j)%4])
   }
 }
 // Stahlblechrahmen, eingelassener Bildschirm und Ablage.
 const x=l+w*.838
 box(x,y+1.112,.198,.672,.881,.134,blech)
 box(x,y+1.112,.264,.612,.819,.073,stahl,6)
 box(x,y+1.241,.308,.545,.078,.087,schatten)
 box(x,y+1.054,.302,.544,.327,.064,schatten)
 box(x-.061,y+1.065,.344,.354,.229,.023,0x467d90,34)
 box(x+.199,y+1.094,.344,.071,.036,.022,0x9fc461)
 box(x,y+.84,.322,.403,.067,.057,schwarz)
 box(x,y+1.503,.321,.685,.162,.115,0xf5d147,12)
 k.sign('PostFinance',...p(x,y+1.51,.388),.495,.087,a,schwarz,null)
 box(x,y+.64,.333,.726,.069,.352,schatten)
}

// Holzregal, Lichtpendel und Besprechungstisch nach der Innenansicht
// der BEKB Huttwil. Die 24-Stunden-Zone ist seit dem Umbau 2019 belegt.
// https://www.bekb.ch/die-bekb/portraet/mitarbeitermagazin-nff
// https://unter-emmentaler.ch/news-details/die-neue-bekb-ist-offiziell-eroeffnet.html
function atelier({k,p,box,a},u,w,y,h,rechts){
 const holz=0xb78755
 box(u,y+h/2,.102,w,h,.073,0x3e3733)
 if(rechts){
   box(u,y+h/2,.151,w*.83,h-.123,.035,0x656965)
   box(u,y+.887,.186,.926,1.721,.084,blech)
   box(u,y+1.564,.243,.923,.231,.069,rot)
   k.sign('24 h',...p(u,y+1.565,.287),.586,.18,a,weiss,null)
   box(u,y+1.087,.237,.718,.581,.084,alu,6)
   box(u,y+1.104,.288,.633,.447,.036,schwarz)
   box(u,y+1.114,.319,.541,.342,.026,glas,34)
   box(u,y+.78,.297,.682,.06,.126,schatten)
   box(u,y+.577,.241,.489,.072,.048,schwarz)
   for(let i=-1;i<=1;i++)box(u+i*.118,y+.596,.27,.068,.017,.027,alu)
 }else{
   for(let i=0;i<9;i++){
     const x=u+w*((i+.5)/9-.5)
     box(x-w/18,y+h*.5,.167,.027,h,.112,holz)
     for(let j=0;j<4;j++){
       const t=y+.183+j*.408+(i%2)*.117
       box(x,t,.169,w/9,.027,.114,holz)
       if((i*7+3*j)%5<2)box(x,t+.133,.162,.099,.238,.071,[rot,weiss,blech][i%3])
     }
   }
   box(u,y+1.138,.227,.958,.559,.099,blech)
   box(u,y+1.138,.294,.883,.483,.039,0xa32c39)
   k.sign('BEKB',...p(u,y+1.135,.32),.572,.172,a,weiss,null)
   box(u,y+.482,.293,w*.69,.071,.152,0xc8986c,19)
   for(const d of seiten)box(u+d*w*.244,y+.229,.281,.045,.46,.06,schwarz)
   for(const d of seiten){
     k.cyl(...p(u+d*w*.286,y+h-.37,.264),.014,.74,.014,schwarz)
     k.cyl(...p(u+d*w*.286,y+h-.794,.264),.173,.167,.173,schwarz)
     k.cyl(...p(u+d*w*.286,y+h-.884,.264),.128,.022,.128,weiss,12)
   }
   for(let j=-1;j<=1;j++)k.ell(...p(u+j*.104,y+.572,.31),.106,.101,.105,0xb03724)
 }
}

// Die Verkaufsräume liegen im Innern der Passage. Auslagen aus
// dem Filialangebot, ohne Zuordnung zu einem konkreten Schaufenster.
// https://www.schaer-beck.ch/kontakt und https://flueckigermetzg.ch/
function baeckerei({box,k,p,a},u,w,y,h,index){
 const rahmen=0x976840
 box(u,y+h/2,.096,w,h,.071,braun,19)
 box(u,y+.226,.215,w,.446,.284,rahmen,6)
 for(const s of seiten)box(u+s*(w*.5-.046),y+h/2,.164,.072,h,.134,rahmen)
 const b=Math.floor(w/.294),d=w/b
 const typ=[0xb66329,0xe2a24e,0xcd843e,0xc49152]
 for(let i=0;i<3;i++){
   const t=y+.466+i*(h-.921)/3
   box(u,t,.243,w-.07,.046,.247,rahmen)
   box(u,t-.013,.361,w-.073,.047,.017,ocker)
   for(let j=0;j<b;j++){
     const x=u+(j+.5-b*.5)*d
     const v=(i*11+j*7+index)%4,ton=typ[v]
     if(index===1&&(i+j)%3===0){
       // Runde Törtchen zwischen den Schnitten.
       k.cyl(...p(x,t+.089,.228),.204,.128,.187,ton,0,0,a)
       k.cyl(...p(x,t+.158,.228),.198,.027,.185,weiss,0,0,a)
       for(const seite of seiten)k.ell(...p(x+seite*.047,t+.195,.238),.067,.056,.066,rot)
     }else if(index===1){
       // Patisserie mit zwei Böden, heller Crème und Frucht.
       for(let o=0;o<3;o++)
         box(x,t+.046+o*.042,.244,d*.681,.042,.178,o===1?weiss:v%2?braun:ton)
       k.ell(...p(x,t+.174,.247),.071,.054,.063,v%2?rot:ocker)
     }else if(index===3&&i===0){
       // Kleine Kartons in der untersten Reihe.
       const breit=d*(j%2?.718:.827)
       box(x,t+.143,.223,breit,.232,.19,j%2?weiss:ocker)
       box(x,t+.157,.317,breit*.76,.121,.018,braun)
       k.ell(...p(x,t+.151,.336),.093,.081,.048,weiss)
     }else if(index===3){
       for(let o=0;o<3;o++)
         k.ell(...p(x,t+.066+o*.045,.236),d*(.823-o*.165),.084,.165,weiss)
       k.ell(...p(x,t+.204,.231),.081,.053,.086,0xffefcd)
     }else if(index===4&&i===1){
       for(const seite of seiten)k.ell(...p(x,t+.122+seite*.049,.211),d*.821,.101,.163,ton)
       box(x,t+.121,.263,d*.852,.027,.108,0x638144)
       box(x,t+.14,.264,d*.746,.021,.121,0xce5b44)
     }else if(index===4){
       k.ell(...p(x,t+.085,.211),d*.691,.127,.141,ton)
       for(const seite of seiten)
         k.ell(...p(x+seite*d*.263,t+.067,.252),.096,.089,.139,ton)
       box(x,t+.105,.282,.026,.051,.015,0xf0c487,0,.266)
     }else{
       const hoch=i===2,r=hoch?.341:.146+.022*v
       k.ell(...p(x,t+.027+r*.5,.231),d*(hoch?.52:.85),r,.188,ton)
       for(let o=-1;o<=1;o++)
         box(x+o*d*.156,t+r*.644+.042,.317,.016,r*.364,.014,0xf0c487,0,.266)
     }
   }
   for(const side of seiten){
     const x=u+w*.298*side
     box(x,t+.066,.348,.016,.139,.023,ocker)
     box(x,t+.12,.358,.144,.084,.017,weiss)
     box(x,t+.12,.367,.097,.021,.009,braun)
   }
 }
 // Kleine gelb-weiss gestreifte Blende nach dem Farbkonzept des
 // Hauptgeschäfts, nicht als Beleg für die Passage zu verstehen.
 const streifen=Math.ceil(w/.113)
 for(let n=0;n<streifen;n++)
   box(u+w*((n+.5)/streifen-.5),y+.269,.362,w/streifen,.162,.019,n%2?ocker:weiss)
 const titel=['BROT','KONDITOREI','','M E R I N G U E S','GIPFELI'][index]
 box(u,y+h-.491,.231,w-.124,.173,.123,0xe5b23e)
 k.sign(titel,...p(u,y+h-.49,.306),w*.74,.12,a,schwarz,null)
}

export function passageAuslage(s,shop,u,w,y,cap,index){
 const h=cap-y
 if(shop.kind==='office')faecher(s,u,w,y,h)
 else if(shop.kind==='bank')atelier(s,u,w,y,h,index===2)
 else if(shop.kind==='food')metzg(s,u,w,y,h,index,false)
 else baeckerei(s,u,w,y,h,index)
}
