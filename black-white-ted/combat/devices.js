import {propTypes} from '../levels/data.js';
import {dist} from './rules.js';

// Kilogramm, Kontaktbreite ab Mittelpunkt, Aufprall, Ausstoss, Flughöhe,
// Abprallanteil, Verzögerung auf dem Boden und Rückstellzeit in Sekunden.
// Die Reihenfolge entspricht dem Bauplan. Beim Wurf zählt die Masse beider Körper.
const settings=[
 [44,1.12,32,15,0,.39,.35,6], [165,.96,35,4,1.5,.08,3,4.6], [94,1.1,19,23,4,.36,2,3.2],
 [82,1.04,24,14,2,.55,1.2,5], [23,1.3,33,10,3,.09,2,13],[330,1.14,78,4,1,.13,6,4.8],
 [420,1.32,22,18,0,.2,2,3.2],[2,.65,15,9,4.7,.14,2.3,4],[16,.84,29,13,4,.44,1.8,5.2],
 [71,1.24,19,16,9.8,.83,.6,3.3],[74,1.23,21,3,1,.13,2,5],[54,.95,52,18,5.6,.42,.8,18],
 [610,1.21,23,14,5,.24,6,5.4],[480,1.34,28,19,0,.25,.28,3.8],[880,1.19,92,2,0,.04,9,6.1],
 [27,1.12,41,15,3.7,.22,2,7],[128,1.09,43,6,1.4,.2,4,5.3],[92,.99,50,17,0,.62,.25,7.1],
 [13,.98,30,17,6,.27,1.2,5.1],[32,1.36,38,10,2.5,.1,3,11],[590,1.32,73,22,0,.15,.16,9.6],
 [51,.88,46,7,6,.33,1.2,3.2],[1.8,.56,14,8,6.7,.68,1.5,2.9],[68,1.38,17,19,8.6,.79,.41,2.8],
 [36,1.21,39,18,0,.46,.39,5.1],[179,1.05,39,8,3,.15,3,5.7],[88,1.48,42,11,2,.19,3,16],
 [240,1.2,33,0,0,.19,2,6.2],[147,.97,24,2,1,.21,2,22],[218,1.11,20,21,1,.25,.34,4.3],
 [32,1.45,13,14,11.6,.94,.28,2.5],[134,1.26,45,21,0,.91,.55,6.8],[210,1.20,36,14,6,.31,3,4.9],
 [118,1.3,26,20,3.8,.51,1,4.6],[85,1.03,31,13,12,.77,.8,4.7],[1.1,.84,11,4,7.8,.52,2.1,3.2],
 [405,1.26,84,5,0,.12,7,5.3],[119,.92,38,5,1,.1,3,4.1],[98,1.06,27,3,1,.18,3,4.2],
 [52,1.13,37,15,0,.6,.46,6.4],[130,1.44,46,13,3.5,.14,3,17],[115,1.14,30,19,3,.49,1.1,3.6],
 [154,1.24,54,20,0,.71,.28,7.4],[270,1.08,39,16,4.6,.18,5,4.3],[3,.73,31,1,0,.09,2,24],
 [68,1.31,40,13,4,.46,1.5,12],[86,1.05,29,1,0,.03,.09,5.8],[2.7,.62,19,11,6.3,.21,.85,3.6],
 [138,1.12,41,6,2,.14,3,4.9],[18,.94,27,13,0,.72,.49,4.2],[4,.71,23,11,5.6,.12,2,3.8],
 [227,1.13,88,3,1,.05,5,5.9],[145,1.41,28,22,2,.18,2.2,4.7],[317,1.43,56,21,6.4,.33,4,17.4]
];
export const hardware=settings.map(([kg,radius,damage,kick,lift,bounce,drag,reset],i)=>
 ({...propTypes[i],kg,radius,damage,kick,lift,bounce,drag,reset}));

export const readyDevice=o=>o.kind==='prop'&&o.active&&!o.cooldown&&!o.flight&&!o.wreck;

// Dasselbe Volumen entscheidet über das Ende der Linie und den Aufprall.
// Erst contactDevice löst Schaden, Wertung und eine mögliche Staffel aus.
export function deviceAt(g,q,target,history){
 const hit=o=>{
  if(!o||!o.trap||o.railSlot!=null||!readyDevice(o)||history?.has(o.id))return false;
  const {radius}=hardware[o.type];
  return Math.abs(q.x-o.x)<=radius&&Math.abs(q.z-o.z)<=radius&&
   Math.abs(q.y-o.y)<(o.trapStyle==='spring'?1.18:2.24)&&dist(q,o)<=radius&&g.floor.clear(q,o,.09);
 };
 return hit(target)?target:g.props.find(hit);
}
