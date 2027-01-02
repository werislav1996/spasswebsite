'use strict';
(() => {
  const T = THREE,
    pi = Math.PI,
    tooth = new T.Object3D();
  function chainPose(chain, travel) {
    const run = 0.632,
      r = 0.093,
      turn = r * pi,
      loop = 2 * (run + turn);
    for (let j = 0; j < chain.count; j++) {
      let d = ((j * loop) / chain.count + travel) % loop,
        y,
        z,
        a;
      if (d < run) {
        z = -0.429 - d;
        y = r;
        a = 0;
      } else if ((d -= run) < turn) {
        a = -d / r;
        y = r * Math.cos(a);
        z = -1.061 + r * Math.sin(a);
      } else if ((d -= turn) < run) {
        a = -pi;
        y = -r;
        z = -1.061 + d;
      } else {
        a = -pi - (d - run) / r;
        y = r * Math.cos(a);
        z = -0.429 + r * Math.sin(a);
      }
      tooth.position.set(0, y, z);
      tooth.rotation.set(a, j % 2 ? Math.PI : 0, 0, 'XYZ');
      tooth.updateMatrix();
      chain.setMatrixAt(j, tooth.matrix);
    }
    chain.instanceMatrix.needsUpdate = true;
  }
  const ease = (t, a = 0, b = 1) => {
    const x = ST.clamp((t - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
  const stroke = (t, a, b, c, d) => ease(t, a, b) - ease(t, c, d);
  function action(g, id, side) {
    const rec = g.actions?.[id * 2 + (side < 0 ? 1 : 0)];
    // Switching cancels the visible stroke, never a completed cylinder step.
    const age =
      rec && rec.serial > (g.drawnAfter ?? 0) && rec.start >= (g.drawnAt ?? 0)
        ? Math.max(0, g.time - rec.start)
        : Infinity;
    const t = rec ? Math.min(1, age / rec.length) : 1;
    const charge = id === 21 && t < 1 ? rec.charge : 0;
    return { age, t, rec, charge, count: rec?.count || 0, alt: !!rec?.alt };
  }
  const along = new T.Vector3(0, 0, 1),
    elbow = new T.Vector3(),
    toShoulder = new T.Vector3(),
    inverse = new T.Matrix4();
  function pose(gun, g, dt, aspect = 16 / 9, motion = true) {
    const { profile: f, id, units } = gun.userData,
      p = g.p;
    const w = ST.weapons[id],
      time = g.time,
      narrow = ST.clamp((aspect - 0.45) / 0.52, 0, 1);
    const sw = ST.clamp(p.swap / 0.16, 0, 1);
    const draw = id !== p.weapon ? ease(1 - sw, 0, 0.42) : 1 - ease(1 - sw, 0.42, 1);
    const m = motion ? 1 : 0;
    const sway = (g.weaponSway ??= { yaw: p.yaw, pitch: p.pitch });
    const mix = 1 - Math.exp(-dt * (9 + f.spring * 0.36));
    sway.yaw += (p.yaw - sway.yaw) * mix;
    sway.pitch += (p.pitch - sway.pitch) * mix;
    const lag = ST.clamp(sway.yaw - p.yaw, -0.24, 0.24) * m;
    const nod = ST.clamp(sway.pitch - p.pitch, -0.18, 0.18) * m;
    const step = Math.sin(p.stride) * m * p.moving * f.gait;
    const land = (time - (p.landedAt ?? -1)) * 17;
    const fall = (land >= 0 ? land * Math.exp(-land) * (p.landSpeed || 0) * 0.014 : 0) * m;
    gun.position.set(
      (f.dual ? 0 : f.x) * (0.47 + 0.53 * narrow) + lag * 0.18 + step * 0.014,
      -f.y -
        0.42 * draw -
        fall +
        0.0036 * Math.sin(time * 2.51 + f.balance) * m +
        step * Math.cos(p.stride) * 0.018 -
        nod * 0.12,
      -f.reach - 0.117 * (1 - narrow) + 0.025 * draw,
    );
    gun.rotation.set(
      -0.022 - draw * 0.45 + nod * 0.28 + p.vy * 0.006 * m,
      -lag * 0.31,
      step * 0.025 - draw * f.roll - 0.023,
    );
    gun.scale.setScalar(f.size * (0.78 + 0.22 * narrow));
    for (const u of units) {
      const { age, t, count, alt, rec, charge } = action(g, id, u.side),
        n = u.nodes,
        root = u.root,
        side = u.side;
      // Critically damped recoil, independent of the cam that indexes the action.
      const q = (age * f.spring * 2.6) / (id === 21 ? 0.68 + 0.78 * charge : 1);
      const spring = q < 35 ? q * Math.exp(1 - q) * (1 - ease(t, 0.72, 1)) : 0;
      const kick = spring * (alt ? 1.24 : 1) * (id === 21 ? 0.4 + 0.6 * charge : 1),
        pulse = Math.sin(t * pi);
      const half = stroke(t, 0.01, 0.2, 0.31, 0.68);
      root.position.set(
        f.dual ? side * f.x * (0.55 + 0.45 * narrow) : 0,
        -kick * f.balance * 0.058,
        kick * (0.056 + w.kick * 0.041),
      );
      root.rotation.set(
        kick * f.lift,
        side * f.yaw,
        side * (kick * (count % 2 ? 0.054 : -0.036) - (id === 17 ? 0.104 : 0)),
      );
      for (const name in n) {
        const a = n[name];
        a.position.copy(a.userData.rest);
        a.rotation.set(0, 0, 0);
        a.scale.setScalar(1);
        a.visible = true;
      }
      if (n.trigger) n.trigger.rotation.x = -half * 0.57;
      if (n.triggerPawDigits) n.triggerPawDigits.rotation.x = half * 0.12;
      if (n.support) n.support.rotation.z = 0.055 * step - 0.092 * kick;
      if (n.bank) n.bank.scale.y = 0.92 + 0.27 * half + 0.032 * Math.sin(time * 7);
      if (n.gauge && id !== 21) n.gauge.rotation.z = 1.1 - 2.2 * (id === 6 ? p.heat || 0 : half);
      const index = ((count - 1 + ease(t, 0.12, 0.66)) * pi) / 3;
      switch (id) {
        case 0: {
          const drawBack = stroke(t, 0, 0.19, 0.19, 0.4),
            hit = stroke(t, 0.17, 0.43, 0.53, 0.97);
          root.rotation.y += alt ? pi * 2 * ease(t, 0.04, 0.9) : 1.71 * hit - 0.59 * drawBack;
          root.rotation.z += alt ? -1.1 * pulse : 0.98 * hit - 0.42 * drawBack;
          root.rotation.x += drawBack * 0.37 - 1.17 * hit + 0.12 * Math.sin(t * 4 * pi) * pulse;
          root.position.x -= hit * (alt ? 0.68 : 0.43);
          root.position.z -= 0.26 * hit;
          n.triggerPaw.rotation.z = -0.16 * hit;
          break;
        }
        case 1:
          n.slide.position.z += stroke(t, 0, 0.16, 0.21, 0.66) * 0.103;
          break;
        case 2: {
          const open = stroke(t, 0.19, 0.41, 0.72, 0.87);
          root.rotation.x -= 0.156 * stroke(t, 0.13, 0.34, 0.8, 1);
          root.rotation.z -= 0.32 * open;
          root.position.y -= 0.048 * open;
          n.topLever.rotation.y = 0.39 * stroke(t, 0.13, 0.21, 0.79, 0.89);
          n.hinge.rotation.x = -0.704 * open;
          n.shells.visible = t < 0.394 || t > 0.51;
          n.shells.position.z += t < 0.49 ? 0.065 * ease(t, 0.34, 0.4) : 0.218 * (1 - ease(t, 0.51, 0.724));
          n.shells.position.y += 0.047 * stroke(t, 0.49, 0.55, 0.55, 0.68);
          break;
        }
        case 3:
        case 4:
        case 5:
        case 18:
        case 20: {
          const pull =
            id === 18
              ? stroke(t, 0.24, 0.479, 0.54, 0.79)
              : id === 20
                ? stroke(t, 0.29, 0.48, 0.58, 0.78)
                : id === 3
                  ? stroke(t, 0.04, 0.25, 0.31, 0.72)
                  : stroke(t, 0.015, 0.21, 0.25, 0.62);
          n.bolt.position.z += pull * (id === 4 ? 0.077 : id === 20 ? 0.18 : 0.129);
          n.feed.visible = pull > 0.26;
          n.feed.position.y += 0.028 * pull;
          n.feed.position.z += pull * 0.029;
          if (id === 18) {
            root.rotation.x -= 0.117 * stroke(t, 0.15, 0.37, 0.64, 0.99);
            root.rotation.z -= pull * 0.119;
            n.pump.position.z += pull * 0.181;
            n.support.rotation.x = -pull * 0.21;
          }
          if (id === 20) n.bolt.rotation.z = -1.04 * stroke(t, 0.19, 0.31, 0.775, 0.88);
          if (id === 4) root.rotation.z += Math.sin(time * 171) * kick * 0.048;
          if (id === 3) root.position.z += pull * 0.049;
          break;
        }
        case 6: {
          n.barrels.rotation.z = p.barrelAngle || 0;
          n.drive.rotation.z = -n.barrels.rotation.z * 0.5;
          n.belt.position.x += 0.029 * ease(t, 0, 0.72);
          n.belt.position.y += 0.006 * Math.sin(time * 49) * p.spin;
          n.barrels.children
            .find((o) => o.isMesh)
            .material.emissive.setRGB((p.heat || 0) ** 3 * 0.73, (p.heat || 0) ** 4 * 0.072, 0);
          root.rotation.x += p.spin * Math.sin(time * 97) * 0.012;
          root.position.x += p.spin * 0.006 * Math.cos(time * 123);
          break;
        }
        case 7:
          n.launcher.position.z += 0.123 * half;
          n.rocket.position.z -= 0.29 * ease(t, 0.24, 0.74);
          n.rocket.position.y -= 0.128 * ease(t, 0.47, 0.76);
          n.rocket.visible = t < 0.76 || t > 0.86;
          if (t > 0.76) {
            n.rocket.position.copy(n.rocket.userData.rest);
            n.rocket.position.z += 0.17 * (1 - ease(t, 0.76, 1));
          }
          break;
        case 8:
          n.drum.rotation.z = index;
          n.striker.position.z += 0.071 * half;
          break;
        case 9:
          n.focus.rotation.z = ((count - 1 + ease(t, 0.18, 0.94)) * pi) / 2;
          for (let i = 0; i < 4; i++)
            n['channel' + i].scale.setScalar(1 + (rec && i === rec.serial % 4 ? 0.32 : 0.06) * half);
          break;
        case 10:
          for (let i = 0; i < 3; i++) {
            n['coil' + i].position.z += 0.092 * stroke(t, 0.03 * i, 0.23 + i * 0.09, 0.46 + i * 0.09, 0.97);
            n['coil' + i].rotation.z = time * (i % 2 ? 2 : -2) + half;
          }
          n.core.scale.setScalar(1 - 0.39 * half + 0.05 * Math.sin(time * 6));
          break;
        case 11:
          n.arc.visible = age < 0.24 && Math.sin(age * 139) > -0.65;
          n.arc.scale.y = 1 + half * 2;
          pairMove(n, 'electrode', 0.14 * half);
          n.core.scale.y = 1 + 0.27 * half;
          break;
        case 12:
          for (const s of [-1, 1]) n['valve' + s].rotation.y = s * pulse * 1.63;
          n.ice.scale.setScalar(0.53 + 0.54 * Math.exp(-age * 2.3));
          n.core.scale.y = 1 + 0.15 * half;
          break;
        case 13:
          n.ram.position.z += 0.19 * half;
          n.ball.position.y -= 0.187 * stroke(t, 0, 0.32, 0.56, 0.94);
          n.ball.rotation.x = pi * 2 * ease(t, 0.23, 0.88);
          break;
        case 14:
          for (let j = 0; j < 6; j++) {
            const a = (j * pi) / 3,
              v = stroke(t, 0.018 * j, 0.26, 0.63, 0.96) * 0.086;
            n['shield' + j].position.x += Math.sin(a) * v;
            n['shield' + j].position.y += Math.cos(a) * v;
          }
          n.core.rotation.z = time * 1.6 + pi * 2 * ease(t, 0.1, 0.9);
          n.core.scale.y = 1 + 0.28 * pulse;
          break;
        case 15: {
          const swing = stroke(t, 0.09, 0.46, 0.56, 1),
            sign = count % 2 ? 1 : -1;
          root.rotation.x -= 0.58 + swing * (alt ? 0.93 : 0.68);
          root.rotation.z += -0.41 + (alt ? -0.19 : sign * 1.36) * swing;
          root.position.z -= swing * (alt ? 0.56 : 0.268);
          root.position.x -= swing * (alt ? 0.27 : sign * 0.4);
          n.triggerPaw.rotation.x = swing * 0.153;
          break;
        }
        case 16: {
          const rpm = p.sawRPM || 0,
            load = p.sawLoad || 0;
          const cycle = age < 0.12 ? 1 - ease(age, 0.04, 0.12) : 0;
          const vibration = m * (0.0015 + rpm * 0.003 + load * 0.007);
          chainPose(u.chain, p.chainDistance || 0);
          n.sprocket.rotation.x = -(p.chainDistance || 0) / 0.093;
          root.rotation.set(
            0.242 + 0.026 * cycle - 0.093 * load + vibration * Math.sin(time * 91),
            f.yaw + 0.104 - 0.128 * load + vibration * Math.cos(time * 63),
            0.275 - 0.124 * load + 2 * vibration * Math.sin(time * 73),
          );
          root.position.set(
            0.019 - 0.045 * rpm,
            -0.019 + 0.022 * load + vibration * Math.cos(time * 82),
            -0.109 * rpm + 0.048 * load - 0.018 * cycle,
          );
          if (n.support) n.support.rotation.x = -0.086 * load;
          if (n.triggerPaw) n.triggerPaw.rotation.z = -0.071 * load;
          break;
        }
        case 17:
        case 25:
          n.drum.rotation.z = index;
          n.hammer.rotation.x = 0.61 * stroke(t, 0, 0.14, 0.34, 0.71);
          root.rotation.x += 0.075 * stroke(t, 0.14, 0.4, 0.57, 1);
          break;
        case 19:
          n.valve.rotation.y = pulse * 1.84;
          n.pilot.scale.z = (age < 0.109 ? 3.6 : 1) + 0.19 * Math.sin(time * 46);
          break;
        case 21: {
          // At release the piston starts where the live charge left it. Let the
          // needle bleed down while the barrel compresses the return spring.
          const pressure = Math.max(p.charge, charge * (1 - ease(t, 0, 0.22)));
          const travel = pressure * 0.082 + kick * 0.095;
          n.gauge.rotation.z = 1.1 - 2.2 * pressure;
          n.cannon.position.z += travel;
          n.tension.position.z += travel * 0.36;
          n.tension.scale.z = 1 - travel * 3.3;
          n.charge.scale.setScalar(0.49 + pressure * 1.14 + kick * 0.22);
          root.rotation.z += Math.sin(time * 91) * 0.023 * p.charge * m;
          root.position.y += 0.008 * Math.cos(time * 93) * p.charge * m;
          break;
        }
        case 22: {
          const prep = stroke(t, 0.01, 0.18, 0.31, 0.56),
            throwing = stroke(t, 0.31, 0.48, 0.67, 0.98);
          n.pin.position.y += 0.113 * prep;
          n.pin.rotation.z = prep * 1.48;
          n.pin.visible = t < 0.35 || t > 0.87;
          n.support.position.y += 0.182 * prep;
          n.support.position.x -= 0.177 * prep;
          root.rotation.x += 0.56 * prep - 0.72 * throwing;
          root.position.z += 0.122 * prep - 0.43 * throwing;
          n.bomb.position.z -= 1.66 * ease(t, 0.423, 0.63);
          n.bomb.position.y += 0.87 * ease(t, 0.423, 0.63);
          n.bomb.visible = t < 0.6 || t > 0.93;
          if (t > 0.93) n.bomb.position.copy(n.bomb.userData.rest);
          break;
        }
        case 23:
          for (let j = 0; j < 6; j++) {
            const a = (j * pi) / 3,
              v = stroke(t, 0.042 * j, 0.21 + 0.044 * j, 0.67, 0.94);
            n['lid' + j].rotation.set(0.54 * v * Math.cos(a), -0.54 * v * Math.sin(a), 0);
            n['dart' + j].position.z -= 0.39 * ease(t, 0.055 * j, 0.11 + 0.055 * j);
            n['dart' + j].visible = t < 0.105 + 0.055 * j || t > 0.86;
            if (t > 0.86) n['dart' + j].position.copy(n['dart' + j].userData.rest);
          }
          n.lock.rotation.y = 0.36 * Math.sin(time * 3) * (1 - pulse);
          n.lock.scale.setScalar(1 - 0.4 * pulse);
          break;
        case 24:
          n.ram.position.z -= 0.184 * half;
          n.burger.position.y -= 0.191 * stroke(t, 0.055, 0.28, 0.58, 0.87);
          n.burger.rotation.y = pulse * 1.71;
          break;
      }
    }
    gun.updateMatrixWorld(true);
    inverse.copy(gun.matrixWorld).invert();
    for (const u of units)
      for (const { arm, joint, f, wrist } of u.links) {
        arm.position.copy(wrist).applyMatrix4(joint.matrixWorld).applyMatrix4(inverse);
        elbow.set(f * (0.31 + 0.075 * narrow), -0.53, -0.123).applyMatrix4(inverse);
        toShoulder.subVectors(elbow, arm.position);
        arm.scale.z = toShoulder.length();
        arm.quaternion.setFromUnitVectors(along, toShoulder.normalize());
        arm.updateMatrixWorld(true);
      }
  }
  function pairMove(nodes, name, amount) {
    for (const s of [-1, 1]) nodes[name + s].rotation.y = s * amount;
  }
  Object.assign(ST, { chainPose, weaponPose: pose, weaponAction: action });
})();
