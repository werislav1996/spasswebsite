// Werkstoff und Gliederung sind Entwürfe. Gruppen derselben Überbauung
// bekommen dieselben Detailfarben. EGID, Dach und Wand bleiben massgebend.
// Geschosszahlen nach GWR, abgeglichen über Heimster (siehe HUTTWIL.md).
// Ein Registergeschoss kann am Hang teilweise unter Terrain liegen.
const geschosse=new Map()
for(const [zahl,ids] of [
 [1,[1441663]],
 [2,[1441617,191988631,1441641,1441643,1441649,1441012,192062198,
     1441067,1441071,1441089,1441149,190106474,1441220,1441223]],
 [3,[1441560,160015093,1441611,1441612,1441616,1441618,1441619,1441620,1441640,1441005,191979776]],
 [4,[1441093,191632391]]
])for(const id of ids)geschosse.set(id,zahl)

const kalk=1,giebel=2,schindeln=3,glatt=4,band=5,bretter=6,leisten=7,blech=8,beton=9
const wohnhaus=new Map()
function reihe(art,rahmen,eintraege){
 for(const [id,ton] of eintraege)
   wohnhaus.set(id,{art,ton,rahmen,etagen:geschosse.get(id)})
}

// Wohnhäuser und Einzelbauten vom Kern nach aussen. Die beiden Blöcke
// am Mühleweg haben begrünte Dächer, der Blumenweg eine Dreiergruppe
// von 2019. Die Fluhstrasse entstand erst 2022 bis 2024.
reihe(kalk,0x3c5649,[[1441560,0xe2cba5],[1441561,0xe7d8bd],[1441029,0xd1b595]])
reihe(band,0x49565d,[[1441098,0xd8d3c3],[160015093,0xddd8c8],
 [191133195,0xd1cbc0],[191133350,0xd8d4c6]])
reihe(giebel,0x78402f,[[1441149,0xe1d4b7],[3071687,0xdabf97],[1441152,0xd3bd9c]])
reihe(schindeln,0x4b4739,[[1441258,0xd7cfb0]])
reihe(glatt,0x394b50,[[191632391,0xe1dbce]])

// Doppelhäuser und Reihen am Dornackerweg, Flurweg und Meisenweg.
reihe(kalk,0x394f62,[[1441611,0xe3d3b5],[1441612,0xdbc9a8],[1441613,0xd6c5a8]])
reihe(giebel,0x634834,[[1441616,0xdfcdae],[1441617,0xe4d8c1],[1441618,0xd7c5a9],
 [1441619,0xe3d2b3],[1441620,0xe1d8c3]])
reihe(schindeln,0x63402e,[[1441640,0xc8bda3],[1441702,0xc5aa86]])
reihe(kalk,0x495b43,[[1441662,0xe0c9ac],[1441663,0xd7d6bd],[1441508,0xe9dfc9]])
reihe(glatt,0x364b58,[[1441655,0xc1c9c5],[3071696,0xcfd4cd]])
reihe(giebel,0x445644,[[1441696,0xe1caac],[1441697,0xdbd2be],[1441699,0xdfba94]])
reihe(kalk,0x7a392c,[[3071721,0xebd6b9],[3071722,0xe3cfae]])

// Sonnhalde, Sonnegg, Weidweg, Alpenstrasse und Blumenweg.
reihe(kalk,0x415768,[[1441005,0xc9c8c0],[1441143,0xe7d7b8],[1441144,0xcab498]])
reihe(schindeln,0x633933,[[1441164,0xd9bc93]])
reihe(band,0x485555,[[190619463,0xceccc2]])
reihe(glatt,0x464d51,[[191123390,0xdedccc],[190959329,0xcabab0]])
reihe(giebel,0x475745,[[1441158,0xddd4b9],[1441160,0xe2d1b4],[190106474,0xc5b79f]])
reihe(kalk,0x733e33,[[190197600,0xe2bba3]])
reihe(glatt,0x574e40,[[191975815,0xdfd9ce],[191979776,0xddd4bf]])
reihe(kalk,0x425246,[[1441641,0xe1c5a4],[1441643,0xe2d6b9],[1441649,0xd6b38e]])
reihe(giebel,0x454e59,[[1441652,0xe8ddc6],[1441653,0xe4d0b0]])
reihe(glatt,0x354c51,[[191751631,0xe2dfd2],[191751711,0xdddacf],[191751712,0xe4e1d6]])

// Mühlerain bis zur Bubenbergstrasse.
reihe(schindeln,0x664934,[[1441011,0xceb899],[1441012,0xdec9ae]])
reihe(glatt,0x43474a,[[191954336,0xddd6c8],[191975918,0xd1d5d0],
 [191976828,0xd8c5ad],[191988631,0xe2ded1]])
reihe(giebel,0x3c564a,[[1441220,0xdac9a5],[1441223,0xedd6b5],[1441979,0xe5ceab]])
reihe(band,0x504b44,[[1441103,0xd5c5af],[192051436,0xd6d6cd],[1441093,0xd1cbbb]])
reihe(kalk,0x543a32,[[1441110,0xebd8b9],[1441977,0xd5c6b5],[1441980,0xcebf9f]])
reihe(glatt,0x414e53,[[191305750,0xdccfbd],[191743715,0xd7dad1],[192062198,0xdddacf]])
reihe(giebel,0x744435,[[1441067,0xd9c8ac],[1441071,0xe1d5b9],[1441087,0xd8bf9c]])
reihe(schindeln,0x4b463f,[[1441089,0xc0b199],[1440970,0xdcc497]])
reihe(kalk,0x314f47,[[1441475,0xdfc9a4],[1441079,0xe2c5ac]])

function grundflaeche(r){
 let summe=0
 for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)
   summe+=r[j]*r[i+1]-r[i]*r[j+1]
 return Math.abs(summe)*.5
}

// Nebengebäude nach Höhe, Grundfläche, Aufstellfläche und Dachbild.
// Das Luftbild belegt die Dachfarbe, nicht den Farbanstrich der Wand.
export function entwurf(model,haus,faces,flat,dach){
 const {id,rings}=haus
 if(wohnhaus.has(id))return wohnhaus.get(id)
 const adresse=model.ways.land.addresses.get(id)?.[0]
 if(!adresse)return
 const a=grundflaeche(rings[0])
 let hof=0,gruen=0
 for(const f of faces){
   const ort=model.ways.cover(f.midX-.83*f.dz,f.midZ+.83*f.dx)
   if(ort==='garden'||ort==='field'||ort==='forest')gruen+=f.len
   else if(ort==='paved'||ort==='yard'||ort==='parking'||ort==='road')hof+=f.len
 }
 const ziegel=dach!==undefined&&(dach>>16)>(dach&255)+18
 const art=a>=310||flat&&a>98?blech:flat&&hof>=gruen?beton:
   flat||gruen<=hof&&!ziegel?leisten:a<45?bretter:giebel
 const roh=[0,0,0xd5c09e,0,0,0,0x946c49,0x998469,0x919693,0xb7b5a9][art]
 // Ein zusammenhängender Hof teilt seine Materialfamilie, die Helligkeit
 // folgt dem Belag im Umfeld und der gemessenen Helligkeit des Dachs.
 const faktor=Math.max(.86,Math.min(1.13,.96+.081*(hof-gruen)/(1+hof+gruen)+
   (dach?((dach>>8&255)-106)*.0011:0)))
 const wert=k=>Math.round((roh>>k&255)*faktor)<<k
 return {art,ton:wert(16)|wert(8)|wert(0),rahmen:0x534a3e,neben:true,flaeche:a}
}

// Der Werkstoff sitzt im ganzzahligen Teil oberhalb der fünf bisherigen
// Fenstertypen. Fenster ohne eigenen 3D-Rahmen nutzen denselben Putz.
export const materialtinte=`
vec3 mauer(vec3 c,vec2 p,float art,float blick){
 if(art<.5)return c;
 float klar=1.-smoothstep(22.,82.,blick);
 float plinthe=art<3.5?.54:.36;
 if(p.y<plinthe){
   vec2 block=p/vec2(.734,.234);
   block.x+=.5*mod(floor(block.y),2.);
   float naht=max(rule(block.y,.017),rule(block.x,.007));
   vec3 sockel=mix(c,vec3(.47,.444,.398),.61);
   c=sockel*(.92+klar*(.105*hash(floor(block))-.19*naht));
   if(art>3.5)c=mix(c,sockel,.8);
 }else if(art==2.&&p.y>3.04||art==3.&&p.y>2.81||art==6.||art==7.){
   float quer=art==7.?1.:0.;
   vec2 uv=mix(p,p.yx,quer);
   float reihe=uv.x*5.68;
   if(art==3.)reihe=p.y*7.15;
   float ende=step(2.5,art)*step(art,3.5);
   float stoss=rule(p.x*6.1+.5*mod(floor(reihe),2.),.025)*ende;
   float top=rule(reihe-.089,.044);
   if(art<3.5)c=mix(c,vec3(.434,.282,.188),.786);
   c*=.971+klar*(.112*(hash(vec2(floor(reihe),art))-.5)-.33*rule(reihe,.04)-.21*stoss+.082*top);
 }else if(art==4.||art==5.){
   float band=fract((p.y+.052)/2.99);
   if(art==5.&&band<.072)c*=.797;
   c*=1.-klar*.165*max(rule(p.x/2.53,.003),rule(p.y/1.44,.005));
 }else if(art==8.){
   float profil=fract(p.x*4.59);
   c*=1.+klar*(.08*step(.77,profil)-.177*step(profil,.104)-.122*rule(p.x/3.92,.004));
 }else if(art==9.)c*=1.-klar*.166*max(rule(p.x/2.06,.005),rule(p.y/1.09,.006));
 else c*=1.+klar*(.048*belag(p*.91)-.025);
 return c;
}
`
