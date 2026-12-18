import { beamX, projector } from './night.js';
import { approaches, coastalPosts, craters } from './coast.js';
import { dist, ground, road, clamp, mounts, active } from './campaign.js';
// Local field sketch derived from the playable terrain and surviving cover.
export function fieldMap(canvas, g) {
  const c = canvas.getContext('2d'),
    s = g.s,
    p = s.p,
    q = g.mission.target(),
    ted = s.actors[0];
  const order = active(s);
  const other = order.choice && (s.detour === order.choice.id ? order : order.choice.other);
  const shore = s.ch <= 2 && !s.activity;
  const ox = shore ? 0 : (p.x + q.x) / 2,
    oz = shore ? (Math.max(22, p.z) - 126) / 2 : (p.z + q.z) / 2;
  const scale = Math.min(
    6.3,
    shore ? 290 / (Math.max(22, p.z) + 126) : 244 / (dist(q, p) + 14),
    other ? 365 / (Math.abs(other.x - ox) + 1) : Infinity,
    other ? 130 / (Math.abs(other.z - oz) + 1) : Infinity
  );
  const X = (x) => 440 + (x - ox) * scale,
    Y = (z) => 168 + (z - oz) * scale;
  const width = (canvas.width = 880),
    height = (canvas.height = 336);
  c.fillStyle = '#d6caab';
  c.fillRect(0, 0, width, height);
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4) {
      const u = ox + (x - 440) / scale,
        v = oz + (y - 168) / scale,
        h = ground(u, v);
      if (v > -4 || (v < -1060 && v > -1082 && Math.abs(u) > 4)) c.fillStyle = '#9badac';
      else if (Math.abs(u - road(v)) < 4 && v < -335) c.fillStyle = '#f3dfb7';
      else if (v > -93 && v < -88) c.fillStyle = '#b09d7c';
      else if (v > -24 && v < -4) c.fillStyle = '#c3b592';
      else if (v < -96)
        c.fillStyle = Math.abs(h % 2) < 0.16 && Math.abs(h - 6) > 0.2 ? '#9c9570' : '#c3c2a0';
      else continue;
      c.fillRect(x, y, 4, 4);
    }
  c.strokeStyle = '#574c3640';
  c.lineWidth = 1;
  for (let u = -450; u < 450; u += 15) {
    c.beginPath();
    c.moveTo(X(u), 0);
    c.lineTo(X(u), height);
    c.stroke();
  }
  for (let z = -2475; z < 300; z += 15) {
    c.beginPath();
    c.moveTo(0, Y(z));
    c.lineTo(width, Y(z));
    c.stroke();
  }
  if (shore) {
    for (const [x, z, radius] of craters) {
      c.beginPath();
      c.arc(X(x), Y(z), radius * scale, 0, Math.PI * 2);
      c.fillStyle = '#816c4f6e';
      c.fill();
      c.strokeStyle = '#7b6d4c';
      c.stroke();
    }
    c.lineWidth = 1.6;
    c.strokeStyle = '#365d4c';
    c.setLineDash([3, 4]);
    for (const lane of approaches) {
      c.beginPath();
      c.moveTo(X(0), Y(11));
      for (const [x,z] of lane) c.lineTo(X(x), Y(z));
      c.stroke();
    }
    c.setLineDash([]);
    c.fillStyle = '#4a4437';
    c.font = 'bold 16px monospace';
    for (const [line,z] of [['HÖHEN', -112], ['KIESWALL', -90], ['WRACKFELD', -53], ['FLUTLINIE', -5]])
      c.fillText(line, X(-62) - 112, Y(z) + 5);
  }
  for (const b of g.world.solids) {
    if (s.broken[b.id] || Math.abs(Y(b.z) - 168) > 250 || b.minY > ground(b.x, b.z) + 2.25) continue;
    c.fillStyle = b.mat === 'wood' ? '#726f45' : b.mat === 'metal' ? '#535858' : '#786d59';
    if (b.beams) {
      c.fillText('×', X(b.x) - 4, Y(b.z) + 5);
    } else c.fillRect(X(b.minX), Y(b.minZ), Math.max(2, b.w * scale), Math.max(2, b.d * scale));
  }
  for (const v of s.vehicles) {
    if (!v.solid && v.kind !== 'boat') continue;
    c.save();
    c.translate(X(v.x), Y(v.z));
    c.rotate(v.yaw);
    c.fillStyle = v.destroyed ? '#4b352b' : '#415641';
    const w = (v.kind === 'boat' ? 3.5 : v.w) * scale, d = (v.kind === 'boat' ? 11.2 : v.d) * scale;
    c.fillRect(-w / 2, -d / 2, w, d);
    c.restore();
  }
  if (s.ch === 10 && !s.flags.dark && s.step < 2) {
    c.fillStyle = '#cf902840';
    c.beginPath();
    c.moveTo(X(projector.x),Y(projector.z));
    c.lineTo(X(beamX(s.t)-5),Y(-1426));
    c.lineTo(X(beamX(s.t)+5),Y(-1426));
    c.closePath();
    c.fill();
  }
  if (order.mode === 'relay') {
    for (const [r,colour] of [[23,'#45653c'],[9,'#903e26']]) {
      c.strokeStyle=colour;
      c.lineWidth=2;
      c.beginPath();
      c.arc(X(order.x),Y(order.z),scale*r,0,Math.PI*2);
      c.stroke();
    }
  }
  if (shore) for (const post of s.actors) {
    if (!post.station) continue;
    const open = post.hp > 0 && !post.disabled;
    c.fillStyle = open ? '#a43c27' : '#3f624d';
    c.fillRect(X(post.x) - 7, Y(post.z) - 5, 14, 10);
    if (open) c.fillRect(X(post.x) - 1.6, Y(post.z), 3.2, 11);
  }
  c.strokeStyle = '#943d2e';
  c.lineWidth = 2.5;
  c.setLineDash([6, 8]);
  c.beginPath();
  c.moveTo(X(p.x), Y(p.z));
  if (g.opts.guide && !s.activity && !s.mount) for (const [x, z] of g.route || []) c.lineTo(X(x), Y(z));
  c.lineTo(X(q.x), Y(q.z));
  c.stroke();
  c.setLineDash([]);
  function dot(a, name, color, r = 8) {
    const x = X(a.x),
      y = Y(a.z);
    if (x < 4 || x > 876 || y < 4 || y > 332) return;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    c.strokeStyle = '#fff3ca';
    c.lineWidth = 2;
    c.stroke();
    if (!name) return;
    c.font = 'bold 20px monospace';
    c.fillStyle = '#f2e5c9';
    const w = c.measureText(name).width + 8;
    const u = clamp(name === 'TED' ? x - w - 12 : x + 12, 3, width - w - 2),
      v = clamp(y + (name === 'MARTIN' ? 22 : -18), 16, height - 15);
    c.fillRect(u, v - 13, w, 25);
    c.fillStyle = color;
    c.fillText(name, u + 4, v + 6);
  }
  for (const a of s.actors) if (a.side === 'us' && a.hp > 0 && a !== ted) dot(a, '', '#3d624c', 4);
  for (const [key, m] of Object.entries(mounts)) if (key !== 'rear') dot(m, '', '#2b3132', 5);
  if (s.ch===7 && order.mode==='escort')
    for (const b of s.actors) if (b.side==='civil') dot(b,'','#93691d',7);
  if (s.ch===9 && order.field==='spot') {
    const tank=s.vehicles.find(v=>v.id==='estatePanzer');
    if (tank) dot(tank,'PANZER','#83321e',7);
  }
  if (s.ch===8 && s.front?.river && s.bridgeCall && !s.flags.evacSafe) {
    const wagon=s.vehicles.find(v=>v.id==='evac');
    if (wagon) dot(wagon,'WAGEN','#245a44',7);
  }
  dot(ted, 'TED', '#395b34');
  dot(p, 'MARTIN', '#29476c');
  if (other) dot(other, 'WAHL', '#65502a', 7);
  dot(q, 'ZIEL', '#8a3128', 10);
  c.fillStyle = '#433925';
  c.font = 'bold 19px monospace';
  c.fillText('↑ N', 18, 29);
  c.fillRect(20, 307, 10 * scale, 4);
  c.fillText('10 m', 26 + 10 * scale, 316);
}

// Paper copy pinned in the western bunker. The contour colours and plotting
// coordinates use the same land profile as the player's field map.
export function situationChart(canvas) {
  canvas.width = 768;
  canvas.height = 456;
  const c = canvas.getContext('2d'), X = x => 392 + x * 2, Y = z => 392 + z * 1.65;
  for (let y = 0; y < canvas.height; y += 3) for (let x = 0; x < canvas.width; x += 3) {
    const u = (x - 392) / 2, v = (y - 392) / 1.65, h = ground(u,v);
    c.fillStyle = v > -4 ? '#859c9c' : v > -92 ? '#d1bd95' :
      h % 1.8 < 0.12 ? '#766e54' : h < 8 ? '#bfba8d' : '#a8ab83';
    c.fillRect(x, y, 3, 3);
  }
  c.fillStyle = '#73634845';
  for (let x = 0; x < 768; x += 40) c.fillRect(x, 0, 1, 456);
  for (let y = 0; y < 456; y += 33) c.fillRect(0, y, 768, 1);
  c.fillStyle = '#423c30';
  c.font = 'bold 17px monospace';
  for (const x of coastalPosts) {
    c.fillRect(X(x) - 10, Y(-112) - 5, 20, 10);
    c.fillRect(X(x) - 2, Y(-112), 4, 11);
  }
  for (const x of [-111, -85, 69, 111]) {
    c.fillStyle = '#545f3c';
    for (let i = 0; i < 120; i++) {
      c.beginPath();
      c.arc(X(x + 16 * Math.sin(i * 14.71)), Y(-191 + 16 * Math.cos(i * 3.43)), 3.2, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.lineWidth = 3;
  c.strokeStyle = '#675639';
  c.beginPath();
  c.moveTo(X(-196), Y(-131));
  c.bezierCurveTo(X(-110), Y(-110), X(-33), Y(-223), X(4), Y(-180));
  c.bezierCurveTo(X(55), Y(-135), X(103), Y(-173), X(181), Y(-131));
  c.stroke();
  c.strokeStyle = '#942c21';
  for (const lane of approaches) {
    c.beginPath();
    c.moveTo(X(0), Y(18));
    for (const [x,z] of lane) c.lineTo(X(x), Y(z));
    c.lineTo(X(4), Y(-104));
    c.lineTo(X(4), Y(-192));
    c.stroke();
  }
  c.fillStyle = '#912e1a';
  c.beginPath();
  c.arc(X(4), Y(-196), 12, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = '#403426';
  c.fillText('B 04', X(4) + 22, Y(-196) + 4);
  c.fillText('D-1', X(53), Y(-112) + 4);
  c.fillText('OMAHA', 121, 426);
  c.font = 'bold 23px Georgia';
  c.fillText('SEKTOR IV', 33, 41);
  c.strokeStyle = '#473722';
  c.strokeRect(9, 9, 750, 438);
}
