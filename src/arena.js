export function createArena() {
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
      rect(x, y, 31, 23, shade < 3 ? '#1c3041' : shade < 7 ? '#1a2b3b' : '#192635');
      if (shade === 1 || shade === 4) rect(x + 4, y + 8, 8, 2, '#314452');
    }
  }

  for (const x of [0, 382]) {
    rect(x, 80, 18, 552, '#304754');
    rect(x + 4, 86, 10, 542, '#121c2b');
    for (let y = 116; y < 600; y += 90) {
      rect(x, y + 8, 18, 16, '#263c4c');
      rect(x + 4, y, 10, 17, '#59828b');
      rect(x + 6, y + 1, 6, 11, '#6adcd5');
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
  rect(0, 631, 400, 129, '#101a29');
  for (let y = 639; y < 760; y += 16) rect(0, y, 400, 1, '#1a2a3b');
  return canvas;
}
