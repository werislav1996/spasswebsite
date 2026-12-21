// Die Kampagnengrenze bleibt s.practice. Beim Auflegen der Papierprobe
// bleiben Hof und Waffenauswahl bestehen, das Gefecht ruht vollständig.
export const trainingsplatz=s=>!!s?.practice&&s.training==='combat'&&!s.drill
export const gefecht=s=>trainingsplatz(s)&&!s.papier
export const wachbetrieb=s=>!s.practice||gefecht(s)
export const verwundbar=s=>!s.practice||gefecht(s)&&s.trainingDamage!==false
