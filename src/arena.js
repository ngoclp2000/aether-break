export function createArena(base, light, chapter) {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  rect(0, 0, 400, 760, '#0b1420');
  for (let y = 96; y < 624; y += 24) {
    for (let x = 16; x < 384; x += 32) {
      const shade = (x * 5 + y * 7) % 11;
      rect(x, y, 31, 23, shade < 3 ? '#1c3041' : shade < 7 ? base : '#192635');
      if (shade === 1 || shade === 4) rect(x + 4, y + 8, 8, 2, '#314452');
    }
  }

  for (const x of [0, 382]) {
    rect(x, 80, 18, 552, '#304754');
    rect(x + 4, 86, 10, 542, '#121c2b');
    for (let y = 116; y < 600; y += 90) {
      rect(x, y + 8, 18, 16, '#263c4c');
      rect(x + 4, y, 10, 17, '#59828b');
      rect(x + 6, y + 1, 6, 11, light);
    }
  }
  rect(0, 81, 400, 15, '#263948');
  rect(0, 622, 400, 8, '#263948');
  rect(163, 71, 74, 41, '#0a131f');
  rect(156, 71, 8, 49, '#4b6c76');
  rect(236, 71, 8, 49, '#4b6c76');
  for (let x = 168; x < 236; x += 10) rect(x, 76, 4, 37, '#3b5b66');
  for (let y = 137; y < 540; y += 26) {
    rect(197, y, 6, 11, '#356466');
  }
  // Distinct landmarks use floor paint or sit behind the arena boundary.
  if (chapter === 1) {
    for (const x of [46, 94, 260, 308]) {
      rect(x, 97, 42, 33, '#221d30');
      for (let bar = 4; bar < 42; bar += 8) rect(x + bar, 100, 3, 25, '#645879');
    }
  } else if (chapter === 2) {
    for (const x of [53, 321]) {
      rect(x, 108, 26, 494, '#2a4337');
      rect(x + 9, 108, 6, 494, '#557151');
      for (let y = 143; y < 600; y += 51) rect(x - 4, y, 34, 4, '#749260');
    }
  } else if (chapter === 3) {
    rect(161, 95, 78, 17, '#694836');
    rect(170, 97, 60, 13, '#c08c4d');
    rect(182, 111, 36, 6, '#bd8d65');
    rect(194, 117, 12, 8, '#e1b977');
    for (const x of [96, 286]) {
      rect(x, 126, 18, 433, '#473348');
      rect(x + 7, 126, 4, 433, '#684753');
    }
  } else if (chapter === 4) {
    rect(18, 96, 364, 523, '#503f38');
    for (let y = 96; y < 619; y += 12) {
      rect(18, y, 364, 2, '#292530');
      if (y % 36 === 0) rect(30, y + 5, 15, 2, '#98745b');
    }
    for (const x of [16, 376]) rect(x, 96, 8, 524, '#a07a56');
  } else if (chapter === 5) {
    for (const x of [94, 299]) {
      rect(x, 100, 5, 500, '#38695f');
      for (let y = 113; y < 600; y += 22) rect(x - 2, y, 9, 3, '#6a9e79');
    }
    rect(128, 99, 144, 18, '#255149');
    for (let x = 133; x < 266; x += 13) rect(x, 103, 8, 9, '#519e78');
  }
  rect(0, 631, 400, 129, '#101a29');
  for (let y = 639; y < 760; y += 16) rect(0, y, 400, 1, '#1a2a3b');
  return canvas;
}
