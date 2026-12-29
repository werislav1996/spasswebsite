// Die Messpunkte folgen den Modellkoordinaten. Am Bullpup bezieht sich
// die Kamerafahrt auf den tatsächlichen Schacht des gewählten Gehäuses.
import {rahmen90} from './werkstatt-90.js'
function schale(name,art,ort,ziel,hoehe,yaw,pitch,schwenk,anker){
 return {name,art,ort,hoehe,yaw,pitch,kamera:'detail',fahrt86:{ziel,schwenk,anker},
  wechsel:art==='shot'?'zeitlupe':art==='reload'?'taktisch':undefined,tempo:art==='shot'?.25:.75}
}
const proben={
 compact:schale('Schlitten zwischen den Querspanten','shot',[0,19,-117],[0,25,-38],133,1.62,.38,.37,'griff'),
 sw500:schale('Die Trommel aus der Gabel schwenken','reload',[-9,22,-85],[-38,11,-102],175,-1.2,.51,-.64),
 p08:schale('Kniegelenk über dem Langholz','shot',[0,20,-60],[0,56,0],131,-1.27,.43,.38),
 p90:schale('Von der Grifföffnung zum Keilheck','inspect',[0,-8,-130],[0,5,125],192,1.64,-.19,.57),
 aug:schale('Magazin durch die Rippenwiege führen','reload',[0,2,0],[0,-74,-5],195,1.4,-.19,.51,'schacht'),
 famas:schale('Vom Tragebügel über den hinteren Bogen','inspect',[0,89,-79],[0,14,155],211,-1.43,.19,-.55),
 ppsh:schale('PPSh am hinteren Steg nachladen','reload',[0,-12,-3],[0,-85,2],248,-1.47,-.34,-.45,'schacht'),
 chauchat:schale('Magazinwechsel unter dem Holzrahmen','reload',[0,-32,-9],[0,-114,18],267,1.62,-.26,.31,'schacht')
}
for(const [id,p] of Object.entries(proben))p.teil90=rahmen90[id][0]
export const titel90=id=>proben[id]?.name
export const vorfuehrung90=g=>!g.akimbo&&proben[g.id]?.teil90===g.gehaeuse?proben[g.id]:undefined
