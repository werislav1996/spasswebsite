// Variationen innerhalb des geprüften Fensterrahmens. Das Profil gehört
// zum Haus, die Öffnungsweite der einzelnen Läden zur jeweiligen Wohnung.
const weiss=0xece7d6,draht=0x434747,kalk=0xd9cab1
const holz=[0x80513e,0x70422b,0x775641,0x554235,0x785036]

export function fluegel(box,u,y,w,h,typ,ton){
 // Die vorhandene Scheibe endet 16,85 cm vor der Wand. Die tiefen
 // Seiten und der Rücksprung sitzen hinter Läden und Fensterschmuck.
 const z=typ===3?.187:.182,rahmen=typ===3?ton:weiss
 for(const a of [-1,1]){
   box(u+a*(w/2+.026),y,.144,.058,h+.069,.116,rahmen)
   box(u,y+a*(h/2+.018),.142,w,.041,.114,rahmen)
 }
 if(typ===3){
   const breit=w>1.25
   for(const a of breit?[-.186,.186]:[.147])box(u+w*a,y,z,.042,h,.031,rahmen)
 }else{
   box(u,y,z,.047,h,.024,rahmen)
   if(typ!==2)box(u,y+h*.192,z,w,.036,.026,rahmen)
   if(typ===0)box(u,y-h*.161,z,w,.032,.024,rahmen)
 }
}

// Verschiedene Fassungen für paarige Holzfenster, Sturzplatten und
// schmale Treppenhausflügel. Kein Zusatz über dem bisherigen Sturz.
export function gewand(s,u,y,w,h,trim,profil,stiege,n){
 const {box}=s
 const ober=y+.5*h
 if(stiege){
   for(const a of [-1,1])box(u+a*(w/2+.058),y,.111,.091,h+.182,.159,trim)
   box(u,y+.178*h,.187,w,.048,.038,weiss)
   box(u,ober+.064,.153,w+.215,.093,.139,trim)
   return
 }
 const farbe=profil===0?kalk:profil===1?holz[n%holz.length]:profil===2?trim:0x585f62
 if(profil!==3){
   box(u,ober+.067,.151,w+.211,.108,.138,farbe,profil===1?19:0)
   if(profil===0){
     box(u,ober+.104,.21,w+.235,.036,.075,0xe9ddc9)
     box(u,ober+.077,.219,.154,.137,.079,0xc6b497)
   }
 }else box(u,y-h*.5-.064,.283,w+.143,.038,.082,draht,6)
}

// Die Achse unmittelbar über der Haustür wird nur bei genügend
// Wohnachsen zum Treppenhaus. Haus und Wand behalten ihren Rhythmus.
export function treppenachse(kind,entry,pitch,cols,rows){
 if(rows<2||cols<3||entry===undefined||pitch<2.08)return -1
 if(kind&&kind!=='garten'&&kind!=='stein')return -1
 const i=Math.floor(entry/pitch)
 return i>=0&&i<cols&&Math.abs((i+.5)*pitch-entry)<.86?i:-1
}
