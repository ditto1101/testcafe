// Pastdan ko'tariladigan qahva: uch qatlam to'lqin, ko'pik chizig'i va pufakchalar.
import { clamp } from '../ui.js';
export function createWave(canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, r = 1;
  const bubbles = Array.from({ length: 34 }, (_, i) => ({ x: (i * 0.618) % 1, s: 2 + (i * 7 % 9), v: .03 + (i % 5) * .013, p: i * 1.3 }));
  const y = (x, t, k, amp) => Math.sin(x * .0042 * k + t * 1.1) * amp + Math.sin(x * .0091 + t * 1.7 * k) * amp * .45 + Math.sin(x * .0017 - t * .7) * amp * .8;
  function body(t, top, k, amp) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, top + y(x, t, k, amp)); g.lineTo(W, H); g.closePath(); }
  return {
    resize(w, h, dpr) { W = w; H = h; r = Math.min(dpr, 1.5); canvas.width = w * r; canvas.height = h * r; },
    /** level 0…1; force — scroll tezligidan chayqalish */
    draw(t, level, force) {
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
      if (level <= 0) return;
      const amp = (14 + clamp(force, 0, 1) * 34) * clamp((1.02 - level) * 8), top = H * 1.12 - level * H * 1.3;
      g.fillStyle = '#C98A58'; body(t, top - 26, 1.15, amp * 1.2); g.fill();
      g.fillStyle = '#7A3517'; body(t + 1.4, top - 9, .9, amp); g.fill();
      const f = g.createLinearGradient(0, top, 0, top + H); f.addColorStop(0, '#47190B'); f.addColorStop(.35, '#2A0E06'); f.addColorStop(1, '#1B0803');
      g.fillStyle = f; body(t + .6, top + 8, 1, amp); g.fill();
      g.strokeStyle = 'rgb(243 214 184 / .75)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.setLineDash([90, 34, 160, 60, 40, 28]); g.lineDashOffset = -t * 40;
      g.beginPath(); for (let x = 0; x <= W + 16; x += 16) { const v = top + 8 + y(x, t + .6, 1, amp); x ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgb(232 178 132 / .2)';
      for (const b of bubbles) { const yy = H - ((t * b.v + b.p) % 1) * H; if (yy < top + 34) continue; g.beginPath(); g.arc(b.x * W + Math.sin(t + b.p) * 14, yy, b.s, 0, 7); g.fill(); }
    },
  };
}
