function robot(a, o, t, run, air, dash = false) {
  const { c, box, poly, dot, halo, gradient } = a;
  const tint = o.tint || '#6fffe4',
    lynx = o.unit === 1,
    tank = o.unit === 2;
  const ivory = '#fff7dc',
    cyan = '#67ffff';
  const cycle = t * 20,
    swing = dash ? 1 : air ? 0.72 : run ? sin(cycle) : 0;
  const bob = dash ? 2 : air ? 0 : run ? -Math.abs(swing) * 1.4 : sin(t * 3) * 0.4;
  function plate(color, x, y, w, h, r, edge = 0.8) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (edge) {
      c.strokeStyle = ink;
      c.lineWidth = edge * 2;
      c.stroke();
    }
    c.fillStyle = color;
    c.fill();
  }
  c.save();
  // Articulated boots: alternating plant and recovery, tucked trailing leg in flight.
  for (const k of [1, -1]) {
    const x = k * (4 + swing * 4),
      y = dash || air ? k * 2 - 3 : run ? Math.min(0, k * 4 * Math.cos(cycle)) : 0;
    poly(ink, k * 3 - 2, -10 + bob, k * 3 + 2, -10 + bob, x + 2, y - 1, x - 2, y - 1);
    plate(steel, x - 2.5, y - 6, 5, 4, 1);
    plate(gradient(y - 4, 3, ivory, '#8799ae'), x - 3, y - 4, 7, 3.5, 1.5);
    box(tint, x - 2, y - 1.8, 5, 0.7);
  }
  c.translate(0, bob - 9);
  c.rotate(dash ? 0.48 : run ? 0.14 : 0);
  c.translate(0, 9);
  const armor = gradient(-18, 10, ivory, '#c2c7c7', '#6280a5');
  function arm(k) {
    c.save();
    c.translate(k * 6, -15);
    c.rotate(dash ? -0.98 : -0.15 - k * swing * 0.95);
    plate(steel, -2, 1, 4, 8, 2);
    const sleeve = gradient(-2, 10, ivory, '#bfcfe1', '#6381a2');
    plate(sleeve, -2.6, 4, 5.2, 4, 1);
    const r = tank ? 4 : 3;
    plate(sleeve, -r, -2, r * 2, 5, 2);
    box(tint, -r + 1, 1, r * 2 - 2, 1);
    c.restore();
  }
  arm(1);
  plate(armor, -6, -18, 12, 10, 3);
  dot(ink, 2, -12, 3);
  dot(tint, 2, -12, 2);
  dot(white, 2, -12, 1);
  // Two edges of a silk ribbon, with the wave delayed at the tip.
  const end = dash ? -33 : run || air ? -25 : -20,
    wave = sin(t * 10) * 2,
    tip = sin(t * 10 - 2) * 2;
  c.beginPath();
  c.moveTo(-3, -18);
  c.bezierCurveTo(-12, -22 + wave, end + 8, -13 + tip, end, -19 + tip);
  c.lineTo(end + 3, -15 + tip);
  c.lineTo(end, -13 + tip);
  c.bezierCurveTo(end + 8, -8 + tip, -10, -17 + wave, -3, -14);
  c.fillStyle = gradient(-21, 11, '#ff9863', '#ff3825', '#9e1231');
  c.fill();
  arm(-1);
  plate('#ff3523', -7, -19, 14, 3.8, 1.8, 0.5);
  box('#ff9461', -5, -16.7, 8, 0.65);
  if (lynx) {
    for (const k of [-1, 1]) {
      poly(ink, k * 11, -37, k * 11, -25, k * 2, -29);
      poly(ivory, k * 10, -35, k * 10, -27, k * 4, -29);
      poly(tint, k * 9, -33, k * 9, -28, k * 6, -29);
    }
  } else if (tank) {
    c.scale(1.1, 1);
    plate(steel, -6, -34, 12, 4, 1);
    box(tint, -4, -33, 8, 1);
  }
  const shell = gradient(-33, 16, white, ivory, '#a6b9c8', '#5b769a');
  plate(shell, -10.8, -32.5, 21.6, 15, tank ? 3 : 6.8, 1);
  plate(white, -6, -32, 10, 0.8, 0.4, 0);
  plate(gradient(-29, 10, '#364863', '#0b192e', ink), -6.5, -29, 17.5, 10, tank ? 2 : 4, 0.5);
  plate('#7990aa', -4, -28.6, 9, 0.6, 0.3, 0);
  if (tank) box(tint, -9, -31, 18, 1);
  dot(ink, -9, -23, 3.5);
  dot(steel, -9, -23, 2.7);
  dot(tint, -9, -23, 1.7);
  dot(white, -9.4, -23.4, 0.7);
  if (o.quality > 1) halo(cyan, 3, -24, 7);
  for (const k of [-1, 1]) {
    c.save();
    c.translate(3.5 + k * 3.5, -24);
    if (lynx || dash) c.rotate(k * 0.5);
    const h = t % 4 > 3.87 ? 0.7 : tank ? 3 : 5;
    plate(cyan, -1.2, -h / 2, 2.4, h, 1, 0);
    c.restore();
  }
  c.restore();
}
function portrait(c, o, t = 1) {
  const a = tools(c);
  c.save();
  c.clearRect(0, 0, 240, 216);
  a.halo(o.tint || '#6fffe4', 120, 110, 108);
  c.translate(120, 196);
  c.save();
  c.scale(1, 0.13);
  a.dot(ink, 0, 0, 68);
  c.restore();
  c.scale(4.9, 4.9);
  robot(a, o, t, false, false);
  c.restore();
}
