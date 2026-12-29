export const modul33={an94:'repetier',ash12:'repetier',m14ebr:'werfer',f2000:'werfer'}
export const daempferStufe={
 g11:0,martini:0,sw500:0,rhino:0,
 saa:1,bren:1,dp27:1,m1919:1,lewis:1,chauchat:1,cop357:2,tkb059:2
}
export const kitSperre=id=>'Schalldämpfer benötigt Kit '+(daempferStufe[id]===2?'II':'I oder II')
export const modulText=id=>modul33[id]?'Kit II schaltet '+(modul33[id]==='werfer'?'den Einzelschusswerfer':'Repetierschrot')+' unter Unterlauf frei.':'Kit II schaltet vier Waffenmodule unter Unterlauf frei.'
