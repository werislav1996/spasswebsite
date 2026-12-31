// Eine Scheibe behält ihre Ausstattung bei jedem Besuch und auch aus
// unterschiedlichen Blickwinkeln. Der ganzzahlige Materialtyp bleibt 36.
// Vier Rahmenprofile mit je 1024 Ausstattungen. Die binäre Teilung
// bleibt auch nach dem Transport im Float32-Instanzpuffer exakt.
export function paneMode(key,profile=1){
 let a=Math.imul(Math.round(key),0x45d9f3b)
 a=Math.imul(a^(a>>>16),0x45d9f3b)
 return 36+((profile&3)*1024+((a^(a>>>16))&1023))/8192
}

// Im gleichen Materialkanal markieren zwei Bits Wohnnutzung und echte
// Fensterpfosten. Bei Letzteren entfallen die gezeichneten Sprossen.
// Dieselben vier Rahmen und 1024 Muster bleiben für beide Fälle erhalten.
export function wohnglas(key,profile=1,pfosten=false){
 return paneMode(key,profile)+(pfosten?3:1)/32768
}
