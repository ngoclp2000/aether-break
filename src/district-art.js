function inset(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
}

function footprint(ctx, x, y, width, height, fill) {
  ctx.beginPath();
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + width - 16, y);
  ctx.lineTo(x + width, y + 16);
  ctx.lineTo(x + width, y + height - 20);
  ctx.lineTo(x + width - 20, y + height);
  ctx.lineTo(x + 12, y + height);
  ctx.lineTo(x, y + height - 12);
  ctx.lineTo(x, y + 14);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function slabDetails(ctx, x, y, width, height, { plan, palette, chapter }) {
  const [, edge, shadow, accent] = palette;
  const floor = plan.floor;
  ctx.save();
  ctx.clip();
  if (['wood', 'quay', 'terrace'].includes(floor)) {
    for (let row = 0; row < height; row += 13) {
      inset(ctx, x, y + row, width, 2, shadow + 'a0');
      inset(ctx, x, y + row + 3, width, 1, edge + 'aa');
      for (let col = row % 26 ? 18 : 0; col < width; col += 57) {
        inset(ctx, x + col, y + row + 3, 2, 9, shadow + 'b0');
        inset(ctx, x + col + 3, y + row + 5, 2, 2, edge);
      }
    }
  } else if (['basin', 'channel', 'garden'].includes(floor)) {
    const wet = floor === 'basin' ? 94 : floor === 'channel' ? 49 : 28;
    for (const offset of [18, width - wet - 18]) {
      inset(ctx, x + offset - 4, y + 14, wet + 8, height - 28, edge);
      inset(ctx, x + offset, y + 18, wet, height - 36, '#25454a');
      for (let i = 0; i < 11; i++) {
        const shift = i * 23 % Math.max(10, wet - 10);
        inset(ctx, x + offset + shift, y + 23 + i * (height - 47) / 11, Math.min(24, wet - shift), 2,
          (i % 3 ? accent : shadow) + '55');
      }
    }
  } else if (['plate', 'rail'].includes(floor)) {
    for (let col = 17; col < width - 8; col += 24) {
      inset(ctx, x + col, y, 2, height, shadow);
      for (let row = 17; row < height; row += 28) inset(ctx, x + col + 5, y + row, 3, 3, edge);
    }
    for (const offset of [24, width - 28]) {
      inset(ctx, x + offset - 4, y, 12, height, shadow);
      inset(ctx, x + offset, y, 4, height, accent + '80');
      for (let row = 14; row < height; row += 24) inset(ctx, x + offset - 5, y + row, 14, 3, edge);
    }
  } else {
    const tile = floor === 'flags' ? 47 : 30;
    for (let row = 0; row < height; row += 23) {
      inset(ctx, x, y + row, width, 2, shadow + '94');
      for (let col = (row % 46) ? 11 : 0; col < width; col += tile) {
        inset(ctx, x + col, y + row, 2, 23, shadow + '92');
        inset(ctx, x + col + 4, y + row + 4, 13 + (col + row + chapter) % 11, 2, edge + '6b');
      }
    }
  }
  ctx.restore();
}

export function paintRoom(ctx, scene) {
  if (!scene) return;
  const { x, y, plan, palette, side } = scene;
  const [slab, edge, shadow, accent] = palette;
  const [w, h] = plan.size;
  const left = x - w / 2, top = y - h / 2;
  if (scene.lane.length) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    routeLine(ctx, scene.lane, shadow + '9c', 36, 0);
    routeLine(ctx, scene.lane, slab + 'c8', 28, 0);
    ctx.restore();
  }
  footprint(ctx, left - 6, top - 3, w + 13, h + 11, shadow + 'd8');
  footprint(ctx, left, top, w, h, edge + 'a0');
  footprint(ctx, left + 4, top + 4, w - 8, h - 8, slab);
  slabDetails(ctx, left + 4, top + 4, w - 8, h - 8, scene);
  inset(ctx, x - 21, top + h - 7, 42, 12, slab);
  inset(ctx, x - 15, top + h + 4, 30, 3, edge + '80');
  for (const offset of [-1, 1]) {
    const at = x + offset * (w / 2 - 18);
    inset(ctx, at - 4, top + 15, 8, 8, shadow);
    inset(ctx, at - 2, top + 17, 4, 4, accent + 'a0');
  }
  // Small paired stones flank the opening so the room reads from the street.
  for (const offset of [-31, 31]) {
    inset(ctx, x + offset - 6, y + h / 2 - 3, 12, 10, shadow);
    inset(ctx, x + offset - 4, y + h / 2 - 5, 8, 4, edge);
  }
  inset(ctx, x - w / 2 + 19 + (side === 1 ? 0 : w * .61), top + h - 13, w * .25, 2, accent + '65');
}

export function paintRoomWall(ctx, [x, y, width, height], [slab, edge, shadow, accent]) {
  inset(ctx, x + 5, y + 9, width, height, shadow + 'bc');
  inset(ctx, x, y, width, height, shadow);
  inset(ctx, x + 2, y + 1, width - 4, Math.max(6, height * .55), slab);
  inset(ctx, x + 2, y, width - 4, 2, edge);
  const horizontal = width >= height;
  const end = horizontal ? width : height;
  for (let t = 12; t < end - 8; t += 22) {
    inset(ctx, x + (horizontal ? t : 4), y + (horizontal ? 3 : t), horizontal ? 2 : width - 7, horizontal ? height * .38 : 2, edge + '86');
  }
  inset(ctx, x + 3, y + height - 4, width - 6, 2, accent + '3e');
}

function routeLine(ctx, path, edge, width, offset) {
  ctx.beginPath();
  path.forEach((point, i) => {
    const x = point.x + offset, y = point.y + offset;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.strokeStyle = edge;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function paintStreetDetails(ctx, region, scene) {
  if (!scene) return;
  const [slab, edge, shadow, accent] = scene.palette;
  const routes = region.paths.slice(0, region.mainPaths);
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  if ([0, 2, 5].includes(region.act)) {
    for (const path of routes) {
      routeLine(ctx, path, shadow + 'be', 8, 17);
      routeLine(ctx, path, edge + 'bc', 5, 17);
      routeLine(ctx, path, accent + '55', 1, 16);
    }
  }
  for (const path of routes) {
    for (let i = 1; i < path.length; i++) {
      const first = path[i - 1], end = path[i];
      const dx = end.x - first.x, dy = end.y - first.y;
      const length = Math.hypot(dx, dy);
      if (length < 90) continue;
      const gap = [104, 138, 116, 100, 127, 116][region.act];
      for (let step = 54; step < length - 36; step += gap) {
        const x = first.x + (dx * step - dy * 24) / length;
        const y = first.y + (dy * step + dx * 24) / length;
        if (region.terrain === 'banks' && x > 1010 && x < 1610) continue;
        inset(ctx, x - 9, y - 4, 18, 8, shadow + 'cc');
        inset(ctx, x - 8, y - 4, 16, 2, edge);
        inset(ctx, x - 5, y - 1, 4, 2, accent + '96');
        inset(ctx, x + 2, y - 1, 4, 2, slab);
      }
    }
  }
  ctx.restore();
}

export function paintStreetStation(ctx, guide, scene) {
  if (!scene) return;
  const [slab, edge, shadow, accent] = scene.palette;
  const { x, y } = guide;
  const wide = [76, 70, 80, 68, 86, 74][scene.act];
  footprint(ctx, x - wide - 3, y - 49, wide * 2 + 7, 92, shadow + 'db');
  footprint(ctx, x - wide, y - 48, wide * 2, 84, edge);
  footprint(ctx, x - wide + 4, y - 44, wide * 2 - 8, 76, slab);
  for (let dx = -wide + 15; dx < wide - 12; dx += 15) {
    inset(ctx, x + dx, y + 29, 10, 3, edge);
    inset(ctx, x + dx, y - 40, 10, 2, shadow);
  }
  for (const dx of [-wide + 12, wide - 12]) {
    inset(ctx, x + dx - 5, y - 30, 10, 16, shadow);
    inset(ctx, x + dx - 3, y - 28, 6, 4, accent);
  }
}

export function paintSealWorks(ctx, region, trail, scene) {
  if (scene?.chapter !== 0 || !trail) return;
  const [slab, edge, shadow, accent] = scene.palette;
  const [valve] = region.objectives;
  const { x, y } = valve;
  footprint(ctx, x - 109, y - 87, 218, 143, shadow + 'd7');
  footprint(ctx, x - 101, y - 81, 202, 132, slab);
  for (const side of [-1, 1]) {
    const wall = x + 73 * side;
    for (let top = y - 67; top <= y + 32; top += 16) {
      inset(ctx, wall - 5, top, 11, 12, shadow);
      inset(ctx, wall - 4, top, 9, 2, edge);
    }
  }
  const [lantern, pipes, cargo] = trail.steps;
  const feed = [{ x: x - 57, y: y - 18 }, { x: x - 57, y: trail.gate.y - 44 }, { x: cargo.x - 29, y: trail.gate.y - 44 },
    { x: cargo.x - 29, y: pipes.y + 23 }, { x: pipes.x, y: pipes.y + 23 }, { x: lantern.x, y: pipes.y + 23 }, lantern];
  ctx.save();
  ctx.lineJoin = 'round';
  routeLine(ctx, feed, shadow + 'ec', 12, 1);
  routeLine(ctx, feed, '#6e574a', 7, 0);
  routeLine(ctx, feed, '#ac8e6fb2', 2, -2);
  for (const point of feed.slice(1, -1)) {
    inset(ctx, point.x - 8, point.y - 5, 16, 9, '#2a393d');
    inset(ctx, point.x - 6, point.y - 4, 12, 3, edge);
  }
  inset(ctx, pipes.x - 15, pipes.y + 10, 30, 3, accent + 'c0');
  ctx.restore();
}

export function paintEncounterGround(ctx, point, district, boss) {
  if (!district) return;
  const [slab, edge, shadow] = district.palette;
  const { x, y } = point;
  const radius = boss ? 89 : 51;
  // Chips and worn paving along the boundary leave the centre clear for cues.
  for (const [dx, dy] of [[-1,-.72], [1,-.68], [-.92,.72], [.83,.84]]) {
    const atX = x + dx * radius, atY = y + dy * radius;
    const width = boss ? 29 : 21;
    inset(ctx, atX - 4, atY + 5, width + 8, 5, shadow + 'b0');
    inset(ctx, atX, atY, width, 4, slab);
    inset(ctx, atX + 1, atY, width - 2, 1, edge);
    inset(ctx, atX + width * .65, atY + 6, 5, 3, edge + 'a0');
  }
}

export function paintServiceRoute(ctx, trail, palette) {
  if (!trail) return;
  const { gate, exit } = trail;
  const [, edge, shadow] = palette;
  const lane = [trail.steps.at(-1), gate, exit];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  routeLine(ctx, lane, shadow + 'da', 52, 0);
  routeLine(ctx, lane, edge + '90', 42, 0);
  routeLine(ctx, lane, shadow + 'c4', 33, 0);
  if (trail.motif === 'signal' || trail.motif === 'rope') {
    for (let y = gate.y - 37; y < gate.y + 38; y += 9) {
      inset(ctx, gate.x - 25, y, 50, 6, '#765b4f');
      inset(ctx, gate.x - 23, y, 46, 1, '#bf8f6c');
    }
  } else {
    for (const dx of [-20, 20]) {
      inset(ctx, gate.x + dx - 2, gate.y - 36, 4, 72, edge);
      for (let y = gate.y - 32; y < gate.y + 33; y += 16) inset(ctx, gate.x + dx - 1, y, 2, 3, palette[3]);
    }
  }
  ctx.restore();
}

const visible = (point, camera) => point.x > camera.x - 112 && point.y > camera.y - 112 &&
  point.x < camera.x + camera.width + 112 && point.y < camera.y + camera.height + 112;

function light(ctx, x, y, lit, accent) {
  inset(ctx, x - 8, y + 2, 16, 6, '#16262dba');
  inset(ctx, x - 5, y - 6, 10, 10, '#45555b');
  inset(ctx, x - 3, y - 4, 6, 6, lit ? accent : '#584e46');
  if (lit) {
    ctx.fillStyle = accent + '21';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 23, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    inset(ctx, x - 1, y - 3, 2, 3, '#ffecb6');
  }
}

function gear(ctx, x, y, tick, ready, accent) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(ready ? (tick % 240) * Math.PI / 120 : Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    inset(ctx, 6, -2, 4, 4, '#ae8970');
  }
  inset(ctx, -6, -6, 12, 12, '#695a52');
  inset(ctx, -3, -3, 6, 6, ready ? accent : '#363d42');
  ctx.restore();
}

function drawUtility(ctx, x, y, mode, accent, ready, tick) {
  if (mode === 0 || mode === 2) {
    const length = ready ? 29 : 69;
    inset(ctx, x - length / 2 - 5, y + 4, length + 10, 14, '#192d35c8');
    inset(ctx, x - length / 2, y + 7, length, 8, ready ? '#3a6d6e' : '#376473');
    for (let i = 0; i < 3; i++) {
      const t = (tick / (ready ? 10 : 4) + i * 19) % Math.max(1, length - 9);
      inset(ctx, x - length / 2 + t, y + 8 + i * 2, 8, 1, accent + 'a0');
    }
    if (mode === 0) gear(ctx, x - 46, y - 16, tick, ready, accent);
  } else if (mode === 1) {
    inset(ctx, x - 38, y + 7, 76, 8, '#282532d0');
    for (const dx of [-27, 0, 27]) {
      inset(ctx, x + dx - 5, y + 8, 10, 5, ready ? '#d5ae8a' : '#775955');
      inset(ctx, x + dx - 2, y + 10, 4, 2, ready ? '#a65c56' : '#42343d');
    }
  } else if (mode === 5) {
    inset(ctx, x - 38, y + 5, 76, 7, '#1a2a36d7');
    inset(ctx, x - 36, y + 6, 73, 2, ready ? accent : '#697d80');
    gear(ctx, x - 46, y - 17, tick, ready, accent);
    gear(ctx, x + 46, y - 16, -tick, ready, accent);
  } else {
    for (const dx of [-52, 53]) light(ctx, x + dx, y + 4, ready, accent);
  }
}

export function drawDistrictEffects(ctx, camera, scene, quest, tick, read, route) {
  if (!scene) return;
  const accent = scene.palette[3];
  if (visible(scene, camera)) {
    const { x, note } = scene;
    for (const dx of [-19, 19]) light(ctx, x + dx, note.y + 9, read, accent);
    // Light on the inspection plate is subtle enough to remain a world detail.
    inset(ctx, x - 6, note.y - 6, 12, 2, (read ? accent : '#f0bc82') + 'b0');
    if (scene.chapter === 23 && route === 'water') {
      drawUtility(ctx, x, note.y + 20, 2, accent, true, tick);
    } else if (scene.chapter === 23 && route === 'workshop') {
      drawUtility(ctx, x, note.y + 20, 5, accent, true, tick);
    }
  }
  for (const point of quest.objectives) {
    if (visible(point, camera)) drawUtility(ctx, point.x, point.y + 12, scene.act, accent, point.done, tick);
  }
  if (visible(quest.guide, camera)) {
    const { x, y } = quest.guide;
    light(ctx, x - 57, y - 30, true, accent);
    light(ctx, x + 57, y - 30, quest.phase !== 'offer' || quest.rescue.done, accent);
  }
}
