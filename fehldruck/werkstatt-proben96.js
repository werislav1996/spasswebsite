// Schnittpunkte an den sechs Modellrahmen. Die Zeitmarken für die Fahrt
// kommen wie bei den 9.0-Umbauten aus dem echten Schuss- bzw. Ladeablauf.
import {rahmen96} from './werkstatt-96.js'

function fahrt(id,name,art,ort,ziel,hoehe,yaw,pitch,schwenk){
 const wechsel=art==='shot'?'zeitlupe':art==='reload'?'leer':undefined
 return {name,art,ort,hoehe,yaw,pitch,kamera:'detail',fahrt86:{ziel,schwenk},wechsel,
  teil96:rahmen96[id][0],tempo:art==='shot'?.25:.65}
}
const filme={
 judge:fahrt('judge','Trommelkran unter der Strebenbrücke öffnen','reload',[0,0,-156],[0,7,-68],148,-1.29,.32,-.53),
 quad:fahrt('quad','Viererkern an der Seitenkassette fassen','reload',[0,72,-302],[-104,73,113],276,-1.71,.35,.49),
 flamer:fahrt('flamer','Ventilsitz im kurzen Joch prüfen','inspect',[0,4,-294],[0,-48,-148],162,1.57,-.11,.62),
 javelin:fahrt('javelin','Von der Doppeloptik zum Fachwerkschieber','inspect',[-93,58,-210],[-92,2,-23],218,-1.21,.33,-.66),
 m2:fahrt('m2','Gurt unter dem offenen Fensterkasten führen','reload',[0,21,-530],[0,46,-324],232,-1.37,.66,-.44),
 shield:fahrt('shield','Schlitten über der Schienenwiege','shot',[0,-22,-89],[0,-18,-37],113,1.36,.19,.41)
}
export const titel96=id=>filme[id]?.name
export const vorfuehrung96=g=>!g.akimbo&&filme[g.id]?.teil96===g.gehaeuse?filme[g.id]:undefined
