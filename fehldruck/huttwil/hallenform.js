// Nebeneinanderliegende Hallenschiffe mit eigenen Raumhöhen.
// Die gemeinsamen Kanten bleiben bis zur jeweils tieferen Decke offen.
// Derselbe Umriss dient den Wänden, der Fussgängerbewegung und den Tests.
export function hallenform(felder){
 const rand=[]
 for(const [l,r,v,t,h] of felder){
   for(const [quer,k,a,b,seite] of [[true,v,l,r,-1],[true,t,l,r,1],[false,l,v,t,-1],[false,r,v,t,1]]){
     const nachbarn=[]
     for(const [L,R,V,T,H] of felder){
       const anschluss=quer?(seite>0?V:T):(seite>0?L:R)
       if(k!==anschluss)continue
       const start=Math.max(a,quer?L:V),ende=Math.min(b,quer?R:T)
       if(start<ende)nachbarn.push([start,ende,H])
     }
     // Noch nicht überdeckte Abschnitte ergeben die Aussenwand.
     let anfang=a
     function wand(von,bis,unten){
       if(von<bis&&unten<h)rand.push({quer,k,von,bis,seite,unten,h})
     }
     for(const [start,ende,H] of nachbarn.sort((a,b)=>a[0]-b[0])){
       wand(anfang,start,0)
       wand(start,ende,H)
       anfang=ende
     }
     wand(anfang,b,0)
   }
 }
 function hoehe(x,d){
   for(const [l,r,v,t,h] of felder)if(x>=l&&x<=r&&d>=v&&d<=t)return h
 }
 function platz(x,d,radius){
   for(const {quer,k,von,bis,unten} of rand){
     if(unten)continue
     const u=quer?x:d,a=(quer?d:x)-k,b=Math.max(0,von-u,u-bis)
     if(a*a+b*b<radius*radius)return false
   }
   return true
 }
 return {rand,hoehe,platz}
}

// Zwischen den Feldern gibt es nur oberhalb der niedrigeren Traufe
// eine Wand. An den Anschlüssen bleiben Boden und Fahrgasse eben.
export function werkhalle(r,platte){
 const {box,felder,form,breite,tor,farben:[boden,wand,decke,rand]}=r
 const stiege=r.stock[0].stiege
 for(const [l,b,v,t,h] of felder){
   platte(box,l,b,v||.085,t,-.091,.182,boden,r.keller&&stiege,61)
   platte(box,l,b,v||.085,t,h+.046,.092,decke,h===r.vorhoehe?stiege:null)
 }
 for(const {quer,k,von,bis,seite,unten,h} of form.rand){
   function stueck(a,b,sohle){
     if(a>=b)return
     const teil=(y,hoehe,breite,farbe,versatz)=>{
       const m=(a+b)*.5,p=(quer&&k===0?.26:k)+seite*versatz
       if(quer)box(m,y,p,b-a,hoehe,breite,farbe)
       else box(p,y,m,breite,hoehe,b-a,farbe)
     }
     teil((sohle+h)*.5,h-sohle,.13,wand,.065)
     teil(sohle+.109,.214,.058,rand,-.022)
     teil(h-.125,.25,.1,wand,-.05)
   }
   if(quer&&k===0&&von<0&&bis>0){
     stueck(von,-breite/2,0)
     stueck(breite/2,bis,0)
     stueck(-breite/2,breite/2,tor??2.34)
   }else stueck(von,bis,unten)
 }
}

// Flügel laufen an der Innenseite der Leibung vorbei. Bei der Remise
// reichen die Gleise unter den Blättern bis in den Vorplatz.
export function hallentor(r,k){
 const {box,breite:w,tor:h,farben:[,,,rahmen,akzent]}=r
 const bahn=r.key==='remise',blatt=bahn?0x56726b:0x645746
 const met=0x43474a,b=w*.5
 box(0,-.066,-.263,w+.076,.132,.702,0x96938a)
 box(0,h+.035,.222,w*2+.3,.198,.283,met)
 box(0,h-.088,.264,w*2+.22,.082,.097,0x7e8587)
 for(const s of [-1,1]){
   box(s*(b+.042),h*.5,-.145,.093,h,.397,met)
   for(let j=0;j<5;j++)box(s*(b+.043),.16+.29*j,-.351,.092,.275,.042,j%2?rahmen:akzent)
 }
 k.end()
 const fluegel=[]
 for(const side of [-1,1]){
   const obj=k.begin(...r.p(0,0,0))
   const x=side*b*.5
   box(x,h*.5,.121,b-.013,h,.136,blatt,bahn?6:19)
   for(const s of [-1,1])box(x+s*(b*.5-.049),h*.5,.119,.093,h,.173,met)
   for(let i=0;i<8;i++)box(x,(i+.5)*h/8,.12,b-.088,.058,.197,met)
   for(const s of [-1,1]){
     const u=x+s*b*.226
     box(u,h*.57,.132,b*.41,.717,.193,met)
     box(u,h*.57,.132,b*.38,.591,.203,0x45616b)
     box(u,h*.57+.198,.132,b*.35,.034,.219,0x86a4a3)
   }
   for(const a of [-1,1])box(side*.167,1.231,.111+a*.152,.07,.481,.081,0xa1aaa5)
   k.end()
   fluegel.push({obj,side})
 }
 return fluegel
}
