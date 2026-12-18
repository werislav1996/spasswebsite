// Rein aus Karte und Zeit abgeleitet. Keine zusätzlichen Zufallszüge im Kampf.
// Die Lawinenwarnung folgt dem Gefechtszeitgeber, der Tag der gesamten Spielzeit.
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{const n=clamp(x);return n*n*(3-2*n)}
const skies=[
  // Tageslänge, Startwinkel, Grundwind, Regen, Nebel
  [345,.75,.14,.27,.09], [310,1.68,.17,1,.12], [380,.38,.24,0,.16],
  [298,1.22,.21,.31,.22], [400,2.18,.12,.38,.78], [358,2.53,.27,.19,.21]
]
export function climate(mapId,t,blizzard=false){
  const [period,offset,breeze,wet,mist]=skies[mapId]||skies[0]
  const sun=(offset+t*(2*Math.PI/period))%(2*Math.PI)
  const night=smooth((.37-Math.cos(sun))/.94)
  const fronts=.5+.31*Math.sin(t*.049+1.18*mapId)+.19*Math.sin(t*.131+mapId)
  const gust=.5+.5*Math.sin(t*.53+2.1*mapId+Math.sin(t*.17))
  const storm=mapId===2?Number(blizzard):smooth((fronts-.52)/.42)*(mapId===5?1:wet)
  const wind=clamp(breeze+.19*gust+.22*fronts+.35*storm)
  const rain=wet*(mapId===1?.22+.78*fronts:smooth((fronts-.44)/.48))
  const snow=mapId===2?clamp(.16+.38*fronts+.48*storm):0
  const fog=clamp(mist*(.48+.5*fronts+.32*night)+.12*storm)
  return {sun,night,wind,rain,snow,fog,storm}
}
