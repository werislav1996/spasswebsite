// Freiraum um die ganze Austrittsfläche in Modellmillimetern. Der
// Kombihalter bleibt bei Wechsel von Lampe auf Diode am gleichen Platz.
const schiene={
 aa12:13,akm:10,alpenblick:4,an94:13,b93:13,benelli:13,billard:10,c96:7,
 carbine:10,double:7,fal:7,famas:13,fmg9:10,g18:16,g28:10,g3:7,g36c:10,
 garand:7,gletscher:4,hs10:13,intervention:13,javelin:4,lever:10,lmg:7,
 luchs:4,m14ebr:16,m2:7,mag58:10,martini:10,mg34:13,mp:13,mp40:13,
 mp5:10,mp7:13,mp9:7,p90:10,pistol:4,ppsh:10,revolver:7,rotation:10,
 scar:13,sg550:13,sg553:13,six12:13,spas:10,stg44:10,svd:13,uzi:13,
 vector:13,w1897:13
}
const wangen={
 bizon:7,bow:4,bren:10,chauchat:7,dp27:7,eagle:4,fern:7,flare:7,g11:10,
 gl:10,k31:7,lewis:7,m1918:10,m1919:4,m82:7,m95:7,mg42:10,mosin:10,
 pkm:10,rhino:4,rifle:10,rpd:4,sg550sn:10,stgw57:7,sw500:4,taser:7,
 vss:4,vz61:4,wa2000:10
}
export const ids98=[...Object.keys(schiene),...Object.keys(wangen)]
export function freistellen98(g,v){
 if(!g.laser||g.laser==='none')return v
 const kit=g.gehaeuse==='kittaktik'||g.gehaeuse==='kitmodern'
 const d=schiene[g.id]??(kit?wangen[g.id]:0)
 if(!d)return v
 // Zwischen Wurfarmen und Sehne liegt der freie Korridor tiefer.
 let quer=v.right&&g.id!=='bow'?Math.sign(v.right)*d:0
 let tief=quer?0:d
 if(g.id==='luchs')tief=5
 v.right+=quer/1000
 v.up-=tief/1000
 v.quer98=quer
 v.tief98=tief
 return v
}
