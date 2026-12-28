// Profilierte Felder beider Griffseiten. Alle Koordinaten bleiben relativ zur
// schrägen Schale. Die Felder werden erst beim ersten sichtbaren Griff gebacken.
export function praegung(muster,feld,strich){
 const {art,dunkel,hell,flaeche}=muster
 if(art==='holz'||art==='kunststoff'){
  // Versetzte Rauten mit einer Licht- und einer Schattenflanke.
  const holz=art==='holz',spalten=holz?6:4,reihen=holz?13:9
  for(let i=0;i<reihen;i++)for(let j=0;j<spalten-(i%2);j++){
   const y=.13+(i+.5)*.74/reihen,x=-.78+(j+(i%2)*.5+.5)*1.56/spalten
   const w=.75/spalten,h=.64/reihen
   feld(dunkel,.86,y-h,y,x-.008,x+.008,x-w,x+w)
   feld(hell,.87,y,y+h,x-w,x+w,x-.008,x+.008)
   feld(flaeche,.89,y-h*.55,y,x-.006,x+.006,x-.62*w,x+.62*w)
   feld(flaeche,.89,y,y+h*.56,x-.62*w,x+.62*w,x-.006,x+.006)
  }
 }else if(art==='gummi'){
  for(let i=0;i<7;i++){
   const y=.131+.106*i
   for(const s of [-1,1]){
    const x=s*.76
    strich(dunkel,1.07,y,y+.074,x,0,.092)
    strich(hell,1.14,y-.015,y+.059,x,0,.035)
   }
  }
 }else if(art==='leder'){
  for(let i=0;i<13;i++){
   const y=.12+.057*i
   feld(dunkel,.89,y,y+.042,-.2,.2)
   strich(hell,1.15,y,y+.044,-.16,.17,.065)
  }
  for(const s of [-1,1])strich(dunkel,.93,.12,.88,.72*s,.72*s,.029)
 }else{
  for(let j=0;j<5;j++){
   const h=.138+.155*j
   strich(dunkel,1.1,h,h+.09,-.79,.79,.14)
   strich(hell,1.14,h-.014,h+.076,-.79,.79,.05)
   for(let i=0;i<8;i++){
    const y=h+.036+.01*i,x=-.72+.188*i
    strich(hell,.89,y,y+.075,x+.08,x-.028,.025)
   }
  }
 }
}
