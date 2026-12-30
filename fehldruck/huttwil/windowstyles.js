// Eine Scheibe behält ihre Ausstattung bei jedem Besuch und auch aus
// unterschiedlichen Blickwinkeln. Der ganzzahlige Materialtyp bleibt 36.
// Vier Rahmenprofile mit je 1024 Ausstattungen. Die binäre Teilung
// bleibt auch nach dem Transport im Float32-Instanzpuffer exakt.
export function paneMode(key,profile=1){
 let a=Math.imul(Math.round(key),0x45d9f3b)
 a=Math.imul(a^(a>>>16),0x45d9f3b)
 return 36+((profile&3)*1024+((a^(a>>>16))&1023))/8192
}
