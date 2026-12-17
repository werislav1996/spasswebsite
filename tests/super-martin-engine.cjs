const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const page=read('super-martin.html'),start=page.indexOf('/* SUPER MARTIN');
for(const name of ['routes','motion','encounters','atlas'])vm.runInThisContext(read('super-martin/'+name+'.js'),{filename:name+'.js'});
vm.runInThisContext(page.slice(start,page.indexOf('/* SUPER MARTIN',start+3)),{filename:'super-martin.html'});
module.exports=global.SM;
