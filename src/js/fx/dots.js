// Yarim doirali nuqtalar to'ri: o'ngga qarab kattalashadi, kursorga burilib qaraydi.
export function createDots(canvas, isTall) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, r = 1, step = 40;
  return {
    resize(w, h, dpr) { W = w; H = h; r = Math.min(dpr, 1.5); step = isTall() ? 30 : 40; canvas.width = w * r; canvas.height = h * r; },
    draw(t, px, py, shift) {
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#DCC9B4'; g.beginPath();
      const x0 = isTall() ? 0 : W * .38;
      for (let y = step * .6 - (shift % step); y < H + step; y += step) for (let x = Math.ceil(x0 / step) * step; x < W; x += step) {
        const i = Math.round(x / step), j = Math.round((y + shift) / step), u = (x - x0) / (W - x0), dx = px - x, dy = py - y, q = Math.exp(-(dx * dx + dy * dy) / 26000);
        const R = (1.2 + u * u * 5) * (.75 + .25 * Math.sin(t * .9 + i * .55 + j * .35)) + q * 6.5; if (R < .9) continue;
        const a = (((i * 7 + j * 3) % 4) * Math.PI) / 2, turn = a + q * Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a));
        g.moveTo(x + Math.cos(turn) * R, y + Math.sin(turn) * R); g.arc(x, y, R, turn, turn + Math.PI); g.closePath();
      }
      g.fill();
    },
  };
}
