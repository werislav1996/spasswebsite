// One transparent pair, viewed from behind. All grips pivot at the notch
// between the upper toes and the lower toe, in the same 448 x 896 cells.
globalThis.TedoomPaws = (() => {
  'use strict';
  const toes = [new Path2D('M448 207L340 214L226 322L261 418H448Z'), new Path2D('M0 207L108 214L222 322L187 418H0Z')];
  const stock = [
    new Path2D('M84 52H187L180 159L176 176V190L163 192L144 189L137 197L141 206L147 211L161 256H85L99 206L100 174L104 126Z'),
    new Path2D(
      'M72 52H191L181 135L175 168L171 193L139 197L133 201L132 209L141 217L155 256H80L91 211L92 192L89 168L90 145L96 124Z'
    )
  ];
  const barrels = new Path2D('M0 0H256V169H167Q159 142 130 151Q101 142 91 168L89 256H0Z');
  const receiver = new Path2D(barrels);
  receiver.rect(0, 0, 256, 256);
  function prepare(images) {
    const pair = images.paws;
    // Draw the entire paw behind the object, then only the gripping toe in
    // front of it. The foreleg continues down past tall phone viewports.
    function paint(g, side, x, y, angle, scale, grip = 0, front = false) {
      if (front && !grip) return;
      const right = side === 1,
        src = right ? 448 : 0;
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.scale(scale, scale);
      g.translate(right ? -138 : -310, -211 - grip * 25);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      if (front) {
        g.clip(toes[+right]);
        g.globalAlpha *= grip;
        g.shadowColor = '#160b0899';
        g.shadowOffsetY = 2;
        g.shadowBlur = 4;
        g.drawImage(pair, src, 198, 448, 230, 0, 198, 448, 230);
      } else {
        g.drawImage(pair, src, 0, 448, 896, 0, 0, 448, 896);
        // Continue with full-resolution fur below the wrist. Alternate the
        // direction at matching edges instead of stretching pixels vertically.
        const repeats = g.canvas.height > g.canvas.width ? 5 : 1;
        for (let i = 0; i < repeats; i++) {
          g.save();
          g.translate(0, 895 + i * 415);
          if (i % 2 === 0) g.scale(1, -1);
          g.drawImage(pair, src, 480, 448, 416, 0, i % 2 === 0 ? -416 : 0, 448, 416);
          g.restore();
        }
      }
      g.restore();
    }
    // Cache the grip in the weapon artist's 256 px coordinates. While
    // reloading, only the support paw moves independently from the stock.
    function layer(draw) {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      draw(c.getContext('2d'));
      return c;
    }
    function gun(dual) {
      const left = layer((g) => paint(g, -1, dual ? 91.4 : 101.3, 176, 0.18, 0.225, 1));
      const weapon = layer((g) => {
        g.fillStyle = '#311910';
        g.fill(new Path2D('M125 182L160 185L157 201L135 211H119Z'));
        g.fillStyle = '#512b19';
        g.fill(new Path2D('M132 184L151 191L144 205L123 209Z'));
        g.save();
        g.clip(stock[+dual]);
        g.drawImage(dual ? images.double : images.pump, 0, 0);
        g.restore();
      });
      // Only the steel and wood open at the hinge. Never cut a paw with
      // the barrel mask, even if it extends above the hinge.
      const withGrip = (mask) =>
        layer((g) => {
          const thumb = (front) => paint(g, 1, dual ? 152.4 : 156.2, 189, -0.3, 0.237, 1, front);
          thumb(false);
          g.save();
          if (mask) g.clip(mask, 'evenodd');
          g.drawImage(weapon, 0, 0);
          g.restore();
          thumb(true);
        });
      const right = withGrip();
      const rest = layer((g) => {
        g.drawImage(left, 0, 0);
        g.drawImage(right, 0, 0);
      });
      if (!dual) return {left, right, rest};
      const tubes = layer((g) => {
        g.clip(barrels);
        g.drawImage(weapon, 0, 0);
      });
      return {left, rest, tubes, stock: withGrip(receiver)};
    }
    return {paint, pump: gun(false), double: gun(true)};
  }
  return {prepare};
})();
