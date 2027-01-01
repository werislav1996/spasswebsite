import { aufrufe } from './funk.js'
import { kapitel } from './kapitel.js'
import { rettungsflug } from './rettungsflug.js'
import { nachtschicht } from './nachtschicht.js'
import { stahlgewitter } from './stahlgewitter.js'
import { tiefflug } from './tiefflug.js'
import { geisterzug } from './geisterzug.js'
import { finale } from './finale.js'
export const chapters = [
  {
    kind: 'rettung',
    title: 'Black Hawk Down',
    label: 'Helirettung',
    people: 2,
    script: rettungsflug,
    brief:
      'Falke 2 stürzt ab. Erreiche die beiden Piloten zu Fuss. Halte die Landezone und decke den Einstieg bis zum Abflug.',
  },
  {
    script: nachtschicht,
    kind: 'nachtschicht',
    title: 'Nachtschicht',
    label: 'Hotel Krone',
    people: 1,
    brief:
      '02:00 Uhr, Regen. Suche den Informanten im ersten Stock, befreie ihn mit der Aktionstaste und begleite ihn zu Fuss nach draussen. Bei Alarm kommt Verstärkung.',
  },
  {
    script: stahlgewitter,
    kind: 'stahl',
    title: 'Stahlgewitter',
    label: 'K-71 Steinbock',
    people: 0,
    brief:
      'Starte im Panzer am Werkhof. Wechsle zwischen Fahrersitz und Geschütz. Stoppe zwei Kolonnen und ihre Luftdeckung. Bei Verlust des Panzers kämpfst du zu Fuss weiter.',
  },
  {
    script: tiefflug,
    kind: 'tiefflug',
    title: 'Tiefflug',
    label: 'UH-60M',
    people: 4,
    brief:
      'Fliege den Black Hawk selbst. Räume die Landezone, setze im Umkreis von 16 m auf und warte, bis vier Personen eingestiegen sind. Lande mit ihnen wieder am Werkhof.',
  },
  {
    script: geisterzug,
    kind: 'geisterzug',
    title: 'Geisterzug',
    label: 'Güterbahn',
    people: 0,
    brief:
      'Vom Black Hawk aufs Zugende. Kämpfe dich über die Waggons, sichere die Lok und betätige die Bremse vor der Ausfahrt. Hole dann die gelbe Kiste im Wagen dahinter.',
  },
  {
    script: finale,
    kind: 'ausgabe',
    title: 'Die letzte Ausgabe',
    label: 'Finale · 05:00',
    people: 0,
    brief:
      'Verteidige bis 05:00 Uhr bis zu drei eigene Posten. Wähle die Front im Tablet. Mindestens ein Posten muss halten. Bei Erfolg fallen ungeschützte Posten zurück an den Gegner. Gehe danach zur Spinnerei und drucke die Zeitung.',
  },
]
export function createChapter(ctx, job) {
  return kapitel(ctx, job, (job.funk ? aufrufe : chapters).find((c) => c.kind === job.kind).script)
}
