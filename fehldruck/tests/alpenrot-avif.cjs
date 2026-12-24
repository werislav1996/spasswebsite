// Nur für die Veröffentlichung. Der Bildvergleich selbst braucht kein Node.
const fs = require('node:fs')
const sharp = require('sharp')
const bilder = Object.entries(JSON.parse(fs.readFileSync(0, 'utf8')))
sharp.concurrency(2)

async function packen() {
  let bytes = 0
  async function naechstesBild() {
    while (bilder.length) {
      const [ziel, quelle] = bilder.pop()
      const bild = sharp(quelle)
      const {width, height} = await bild.metadata()
      const quality = /[\\/](vorher|nachher|bewegung)[\\/]\d\d-/.test(quelle) ? 48 : 52
      const info = await bild.avif({quality, effort: 3, chromaSubsampling: '4:2:0'}).toFile(ziel)
      if (width !== info.width || height !== info.height) throw Error('Abweichendes Bildformat ' + ziel)
      bytes += info.size
    }
  }
  const anzahl = bilder.length
  await Promise.all(Array.from({length: 4}, naechstesBild))
  console.log(anzahl, 'AVIF-Dateien mit unveränderter Auflösung,', bytes, 'Bytes')
}

packen().catch(error => {
  console.error(error)
  process.exitCode = 1
})
