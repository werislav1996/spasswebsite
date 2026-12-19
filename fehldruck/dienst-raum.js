// Gemeinsame Posen für Bewegung, Geschosse und das Bühnenbild.
// Die Schutztüren haben eine Lichtschranke. Kein Akteur wird eingeklemmt.
export function panelBox(x,y,z,w,h,d,kind){
 return {kind,x,y,z,w,h,d,left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:z-d/2,front:z+d/2,mat:'metal',dynamic:'command'}
}
export function tacticSolid(s){
 const c=s.command
 if(!c||!c.shift)return null
 if(c.kind==='port')return panelBox(c.x,7.5-c.shift*6.14,c.z,5.32,2.7,2.52,'crateLoad')
 if(c.kind==='vault')return panelBox(c.x,5.1-c.shift*3.4,c.z,10.8,3.4,.27,'grille')
 return null
}
