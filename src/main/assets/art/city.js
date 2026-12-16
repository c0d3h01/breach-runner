const skies = ['#cc7886', '#4caeae', '#ee8367', '#987ec4'];
const span = 960;
let city = [],
  cityKey,
  scene,
  lastDeaths,
  impact = -10;

// Seamless strips keep thousands of facade and window details off the hot path.
function district(layer, variant, scale) {
  const sheet = document.createElement('canvas');
  sheet.width = span * scale;
  sheet.height = 360 * scale;
  const c = sheet.getContext('2d');
  c.scale(scale, scale);
  const { box, halo, dot, gradient } = tools(c);
  const rand = (i) => noise(i + variant * 377 + layer * 943);
  const pitch = [16, 48, 96][layer];
  const wall = ['#465580', '#152d51', '#07152d'][layer];
  const side = ['#606588', '#284975', '#102b47'][layer];
  for (let i = 0; i < span / pitch; i++) {
    const x = i * pitch,
      b = pitch * (0.58 + rand(i) * 0.41);
    const y =
      layer === 0
        ? 116 + rand(i + 30) * 74
        : layer === 1
          ? 95 + rand(i + 32) * 110
          : i % 3 === 1
            ? 63 + rand(i + 52) * 49
            : 176 + rand(i + 22) * 64;
    const neon = rand(i + 47) > 0.58 ? '#ff7677' : '#47ebff';
    const mid = x + b * 0.5;
    // Stepped crowns, communication spires and a reflective lit edge.
    box(wall, mid - 1, y - 45, 2, 47);
    box(wall, x + b * 0.63, y - 32, 0.65, 34);
    dot('#ff716b', mid, y - 45, 1);
    if (layer) halo('#ff454e', mid, y - 45, 5);
    for (let k = Math.floor(rand(i + 67) * 4); k >= 0; k--) {
      const inset = k * b * 0.114,
        top = y - k * layer * 6;
      box(wall, x + inset, top, b - 2 * inset, 360 - top);
      box(side, x + inset, top, (b - 2 * inset) * 0.25, 360 - top);
      box('#f8b49299', x + inset, top, 0.75, 360 - top);
      if (layer) box(neon + '77', x + inset, top, b - 2 * inset, 0.65);
    }
    if (!layer) continue;
    for (let j = 0; j < 3; j++) {
      box('#00082088', mid + j * 4 - 4, y - 15, 2, 260);
      box(neon, mid + j * 4 - 4, y - 14, 1, 17 + j * 7);
    }
    for (let row = 0; row < 39 && y + row * 5 < 268; row++) {
      const top = y + row * 5 + 5;
      if (row % 7 === 4) {
        box('#020d2277', x, top, b, 3);
        box(neon + '77', x, top, b * 0.23, 0.7);
        continue;
      }
      for (let j = 2; j < b - 2; j += 4) {
        const n = rand(i * 1024 + row * 64 + j);
        if (n > 0.55) box(n > 0.9 ? '#ffcb90bb' : neon + '77', x + j, top, 2.4, n > 0.8 ? 2 : 1);
      }
    }
    if (layer === 2) {
      const sx = x + b * 0.78,
        sy = y + 18;
      box('#020c22', sx - 7, sy, 14, 46);
      box(neon, sx - 6, sy + 1, 0.8, 44);
      box(neon, sx - 6, sy + 1, 12, 0.8);
      halo(neon, sx, sy + 19, 25);
      c.fillStyle = neon;
      c.textAlign = 'center';
      c.font = 'bold 10px monospace';
      const sign = ['NOVA', '港区', 'DATA', '電脳'][i % 4];
      [...sign].forEach((ch, j) => c.fillText(ch, sx + 1, sy + 11 + j * 10));
      halo(neon, mid, y, 28);
    }
  }
  if (layer === 2) {
    for (let x = 156; x < span; x += 320) {
      box(wall, x - 1, 112, 2, 198);
      box(wall, x - 5, 124, 10, 2);
      dot(coral, x, 112, 1);
    }
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(-164, 127 + i * 4);
      for (let x = -164; x < span; x += 320) {
        c.quadraticCurveTo(x + 160, 234 + i * 12, x + 320, 127 + i * 4);
      }
      c.lineWidth = 0.85;
      c.strokeStyle = '#061327cc';
      c.stroke();
    }
  }
  return sheet;
}
