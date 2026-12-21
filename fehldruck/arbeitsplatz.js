// Die Tafeln und Gestelle beschreiben die Hohlräume für Bild, Sicht und Treffer.
// Der Laufkörper bleibt die äussere Grundfläche, keine Tischplatte ist unterkriechbar.
export function unterbau(b){
 const {x,z,y,w,h,d,kind}=b,lo=y-h/2,hi=y+h/2
 const teile=[]
 function teil(x,y,z,w,h,d,typ){
  teile.push({x,y,z,w,h,d,typ,kind,mat:typ==='Bein'?'metal':b.mat,
   left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:z-d/2,front:z+d/2})
 }
 if(kind==='newsroom'||kind==='dienstplatz'||kind==='desk'&&!b.geschlossen){
  teil(x,hi-.057,z,w,.114,d,'Platte')
  teil(x,hi-.148,z,w-.07,.102,d-.058,'Rahmen')
  for(const a of [-1,1])for(const i of [-1,1])teil(x+a*(w/2-.105),y-.053,z+i*(d/2-.105),.094,h-.113,.094,'Bein')
  if(kind==='newsroom')teil(x+(w>d?w*.33:0),y-.074,z+(w>d?0:d*.33),.581,h-.18,.571,'Schubladen')
 }else if(kind==='shelf'&&b.fach){
  // Im ausgewählten Jahrgang fehlen die zum Leuchttisch gebrachten Schachteln.
  const breit=w>d,l=breit?w:d,t=breit?d:w
  const fach=(u,v,a,b,typ)=>teil(x+(breit?u:0),lo+v,z+(breit?0:u),breit?a:t,b,breit?t:a,typ)
  fach(0,.08,l,.16,'Sockel')
  for(let i=0;i<5;i++){
   const boden=.16+i*.49
   fach(0,boden,l,.08,'Boden')
   if(i===2){
    for(const s of [-1,1])fach(s*(l+1.12)/4,boden+.245,(l-1.12)/2,.41,'Archiv')
   }else fach(0,boden+.245,l,.41,'Archiv')
  }
  fach(0,h-.012,l,.024,'Deckel')
 }
 return teile.length?teile:null
}
