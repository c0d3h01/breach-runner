const ink = '#050c20',
  steel = '#344669',
  white = '#f0ffff',
  coral = '#ff4266',
  gold = '#ffcb54';
const tau = Math.PI * 2,
  sin = Math.sin;
function noise(i) {
  const a = sin(i * 17.413) * 9132;
  return a - Math.floor(a);
}
function tools(c) {
  function box(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function poly(color, ...xy) {
    c.beginPath();
    c.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function dot(color, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function halo(color, x, y, r) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color + '88');
    g.addColorStop(1, color + '00');
    box(g, x - r, y - r, r * 2, r * 2);
  }
  function gradient(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  return { c, box, poly, dot, halo, gradient };
}
