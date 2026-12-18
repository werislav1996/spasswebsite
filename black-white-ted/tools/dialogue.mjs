// Generate the list of literal dialogue variants from the same data as the browser.
import {writeFileSync} from 'node:fs';
import {lines} from '../audio/lines.js';
import {heroes,weapons} from '../combat/rules.js';
import {levels} from '../levels/data.js';
const rows=[];
for(const [category,pairs] of Object.entries(lines)){
 for(const [i,pair] of pairs.entries())for(const [speaker,text] of pair.entries()){
  const pool=text.includes('%hero')?heroes.map(h=>h.name):text.includes('%weapon')?weapons.map(w=>w.name):text.includes('%boss')?levels.map(l=>l.boss):[''];
  for(const [variant,name] of pool.entries())rows.push({category,i,speaker,variant,text:text.replace(/%hero|%weapon|%boss/g,name)});
 }
}
writeFileSync(process.argv[2],JSON.stringify(rows));
console.log(rows.length+' Sprechertexte mit Varianten');
