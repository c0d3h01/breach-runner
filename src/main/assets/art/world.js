// Vector artwork in a 360-unit viewport.
window.Art = (() => {
  function draw(c, s, width, height, t, o) {
    const a = tools(c),
      { box, poly, dot, halo, gradient } = a;
    const p = s.p,
      w = (width * 360) / height,
      q = o.quality,
      tint = o.tint || '#6fffe4';
    const cam = Math.max(0, Math.min(s.width - w, p.x - w * 0.32));
    if (scene !== s) {
      scene = s;
      impact = -10;
    } else if (lastDeaths !== s.deaths) impact = t;
    lastDeaths = s.deaths;
    const kick = o.shake ? Math.max(0, 1 - (t - impact) * 6) * 4 : 0;
    c.save();
    c.scale(height / 360, height / 360);
    const variant = s.district || 0,
      key = variant * 4 + q;
    if (key !== cityKey) {
      cityKey = key;
      city = [0, 1, 2].map((i) => district(i, variant, q === 1 ? 1 : 2));
    }
    box(gradient(0, 250, '#050e29', '#294878', skies[variant], '#ffc596'), 0, 0, w, 360);
    const moon = w * 0.7 - cam * 0.015;
    halo('#ff9368', moon, 94, 162);
    halo('#ffaf77', moon, 94, 85);
    dot(gradient(44, 100, '#fffad8', '#ffc38c', '#fa7879'), moon, 94, 49);
    // Thin wind-swept veils catch the light across the lower lunar disk.
    for (let i = 0; i < 21; i++) {
      const x = moon - 130 + noise(i) * 224,
        y = 91 + noise(i + 62) * 62;
      poly('#ffdec14d', x - 62, y, x, y - noise(i + 6) * 5, x + 92, y);
    }
    for (let layer = 0; layer < 3; layer++) {
      const offset = (cam * [0.07, 0.17, 0.39][layer]) % span;
      for (let x = -offset; x < w; x += span) c.drawImage(city[layer], x, 0, span, 360);
      if (layer === 0) box(gradient(95, 108, '#ffbd9400', '#ffc19c9c'), 0, 95, w, 200);
      if (layer === 1) {
        box(gradient(114, 114, '#7abaff00', '#699cd37a'), 0, 114, w, 200);
        if (q > 1)
          for (let i = 0; i < 8; i++) {
            const dir = i % 2 ? 1 : -1,
              u = (noise(i) * w + t * (11 + noise(i + 7) * 23)) % (w + 45);
            const x = dir === 1 ? u - 20 : w - u + 20,
              y = 52 + noise(i + 19) * 107;
            box('#ffbbb577', x - dir * 19, y, dir * 19, 0.6);
            box('#111c39', x - 4, y - 1.4, 8, 2.4);
            dot('#ffe4ae', x + dir * 4, y, 1);
            halo('#ff976b', x + dir * 4, y, 5);
          }
      }
    }
    box(gradient(139, 164, '#020b2000', '#041024ee'), 0, 139, w, 221);
    if (q > 1) {
      c.beginPath();
      for (let i = 0; i < w * (q === 3 ? 0.32 : 0.15); i++) {
        const y = (noise(i) * 360 + t * 238) % 360;
        const x = noise(i + 128) * (w + 50) - y * 0.13;
        c.moveTo(x, y);
        c.lineTo(x - 1.4, y + 10);
      }
      c.lineWidth = 0.5;
      c.strokeStyle = '#bdeaff42';
      c.stroke();
    }
    c.translate(-cam + sin(t * 93) * kick, sin(t * 75) * kick);
    const visible = (x, size = 36) => x + size >= cam && x <= cam + w + 32;
    const roof = gradient(292, 68, '#182b47', '#080e22', '#030718');
    const glass = gradient(309, 43, '#173750', '#071024');
    for (const { x, y, w: b, h } of s.platforms) {
      if (!visible(x, b)) continue;
      const end = x + b;
      box(roof, x, y, b, h);
      if (h > 20) {
        // Recessed ventilation bays, wet glass and diagonal support brackets.
        for (
          let u = x + 9 + 96 * Math.max(0, Math.floor((cam - x) / 96));
          u < end - 87 && visible(u, 96);
          u += 96
        ) {
          box('#213751', u, y + 14, 84, 44);
          box(ink, u, y + 15, 84, 44);
          box(glass, u + 3, y + 18, 78, 36);
          if (noise(u) > 0.54) {
            for (let j = 0; j < 6; j++) box(ink, u + 4, y + 20 + j * 6, 76, 4);
          } else {
            poly('#79e6ff0d', u + 24, y + 18, u + 52, y + 18, u + 30, y + 54, u + 3, y + 54);
            for (let j = 1; j < 5; j++) box(ink, u + 16 * j, y + 17, 3, 39);
          }
          poly('#1b2b45', u - 8, y + 10, u + 3, y + 10, u + 19, y + 28, u + 9, y + 28);
          dot('#63758c', u + 1, y + 14, 1.2);
          box('#03081b', u + 22, y + 9, 40, 6);
          const lamp = noise(u + 9) > 0.28 ? '#3ceaff' : '#ff7d54';
          box(lamp, u + 26, y + 10, 32, 1.6);
          if (q > 1) {
            box(gradient(y + 11, 28, lamp + '55', lamp + '00'), u + 26, y + 11, 32, 28);
            halo(lamp, u + 42, y + 11, 14);
          }
        }
      }
      box(gradient(y, 9, '#c1fbff', '#478baa', '#253650', '#080f23'), x, y, b, 9);
      box('#92fffd', x, y, b, 1);
      for (
        let u = x + 34 * Math.max(0, Math.floor((cam - x) / 34));
        u < end - 32 && u < cam + w + 32;
        u += 34
      ) {
        box('#121c3c', u + 2, y + 3, 1, 5);
        box('#d7ffffbb', u + 6, y + 1, 15 + 9 * sin(u + t * 2), 0.8);
        if (q > 1) box('#74eeff33', u + 6, y - 1, 9, 1);
      }
      for (const edge of [x, end - 11]) {
        box(ink, edge, y + 2, 11, 8);
        for (let j = 0; j < 2; j++)
          poly(
            gold,
            edge + 1 + j * 5,
            y + 8,
            edge + 4 + j * 5,
            y + 3,
            edge + 6 + j * 5,
            y + 3,
            edge + 3 + j * 5,
            y + 8
          );
      }
      if (p.x + p.w > x && p.x < end && p.y + p.h <= y + 1 && y - p.y - p.h < 52) {
        c.fillStyle = '#010615aa';
        c.beginPath();
        c.ellipse(p.x + p.w / 2, y, 13, 1.8, 0, 0, tau);
        c.fill();
      }
    }
    for (const { x, y, w: b, h, type } of s.hazards) {
      if (!visible(x, b)) continue;
      const mid = x + b / 2;
      if (q > 1) {
        halo(coral, mid, y + h / 2, b * 0.85);
        box(gradient(292, 15, '#ff275a88', '#ff275a00'), x, 292, b, 15);
      }
      if (type === 'spikes') {
        const d = b / Math.ceil(b / 11);
        for (let i = x; i < x + b - 0.1; i += d) {
          poly('#930933', i, y + h, i + d * 0.5, y, i + d, y + h);
          poly(coral, i, y + h, i + d * 0.5, y, i + d * 0.55, y + h);
          poly('#ffe2d2', i, y + h, i + d * 0.5, y, i + d * 0.45, y + h * 0.55);
        }
        box(coral, x, y + h - 2, b, 2);
      } else if (type === 'drone') {
        for (const rotor of [x + 5, x + b - 5]) {
          box(ink, rotor - 5, y + 2, 10, 9);
          box(coral, rotor - 4, y + 11, 8, 2);
          box(white, rotor - 7, y + 1, 14, 1);
          box('#ff9bac', rotor - 8 * sin(45 * t), y, 3, 2);
        }
        poly(ink, x + 3, y + 6, mid, y, x + b - 3, y + 6, mid + 7, y + h, mid - 7, y + h);
        dot(coral, mid, y + 10, 7);
        dot(ink, mid, y + 10, 5);
        dot(white, mid + sin(t * 4) * 2, y + 10, 2.8);
      } else {
        box(gradient(y, h, coral, '#ff214342', coral), x, y, b, h);
        for (let i = 2; i < b; i += 5) box('#ffffff60', x + i, y, 1, h);
        box(white, x, y, b, 1.5);
        box(ink, x, y + h - 3, b, 3);
        box(coral, x + 3, y + h - 2, b - 6, 2);
      }
    }
    for (const { x, y, got } of s.chips) {
      if (got || !visible(x)) continue;
      c.save();
      c.translate(x, y + sin(4 * t + x) * 2);
      if (q > 1) halo(gold, 0, 0, 21);
      c.scale(0.87 + 0.13 * sin(4 * t + x), 1);
      poly('#ff9c26', 0, -10, 9, -5, 9, 5, 0, 10, -9, 5, -9, -5);
      poly('#fff2ae', 0, -10, 9, -5, 0, 0, -9, -5);
      poly('#4d260f', 0, -7, 6, -3, 6, 3, 0, 7, -6, 3, -6, -3);
      for (let j = -1; j <= 1; j++) {
        box(gold, j * 3 - 1, -4, 2, 8);
        box(gold, -5, j * 3 - 1, 10, 2);
      }
      box(white, -3, -3, 6, 6);
      box('#ffae2e', -1.5, -1.5, 3, 3);
      c.restore();
    }
    function gate(x, y, open, label) {
      if (!visible(x)) return;
      const color = open ? tint : gold;
      const scan = y - 58 + ((t * 42) % 54);
      for (const u of [x - 16, x + 12]) {
        box(ink, u, y - 64, 5, 64);
        box(steel, u, y - 57, 2, 45);
        box(color, u + 2, y - 52, 1, 40);
        box(ink, u - 3, y - 10, 11, 10);
        box(color, u - 1, y - 8, 7, 2);
      }
      if (!open) {
        box('#ffaf312c', x - 11, y - 58, 23, 58);
        box(gradient(scan - 12, 12, '#ffbf4500', '#ffbf45aa'), x - 11, scan - 12, 23, 12);
        box(white, x - 11, scan, 23, 1);
      }
      if (q > 1) halo(color, x, y - 68, 29);
      box(color, x - 23, y - 79, 46, 20);
      box(ink, x - 22, y - 78, 44, 18);
      c.textAlign = 'center';
      c.font = 'bold 10px monospace';
      c.fillStyle = color;
      c.fillText(label, x, y - 65);
    }
    for (const g of s.gates) gate(g.x, g.y, g.open, g.open ? 'OK' : 'AUTH');
    gate(s.exitX, 292, true, 'EXIT');
    c.translate(p.x + p.w / 2, p.y + p.h);
    c.scale(p.face, 1);
    if (p.dash > 0) {
      for (let i = 0; i < 6; i++) box(tint, -56 + noise(i) * 25, -28 + i * 5, 38, 1.3);
    }
    robot(a, o, t, Math.abs(p.vx) > 15, !p.ground, p.dash);
    c.restore();
  }
  return { draw, portrait };
})();
