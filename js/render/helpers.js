(function (RPG) {
  'use strict';

  const Iso = RPG.Iso;

  function hexToRgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  const H = {
    screen(x, y, cam) {
      const p = Iso.toScreen(x, y);
      return { x: p.x - cam.x, y: p.y - cam.y };
    },

    cornerScreen(gx, gy, cam) {
      const p = Iso.corner(gx, gy);
      return { x: p.x - cam.x, y: p.y - cam.y };
    },

    rgba(hex, a) {
      const c = hexToRgb(hex);
      return `rgba(${c.r},${c.g},${c.b},${a})`;
    },

    shade(hex, amt) {
      const c = hexToRgb(hex);
      const t = amt >= 0 ? 255 : 0;
      const k = Math.abs(amt);
      const r = Math.round(c.r + (t - c.r) * k);
      const g = Math.round(c.g + (t - c.g) * k);
      const b = Math.round(c.b + (t - c.b) * k);
      return `rgb(${r},${g},${b})`;
    },

    poly(ctx, pts, fill, stroke, lw) {
      if (!pts.length) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw || 1;
        ctx.stroke();
      }
    },

    line(ctx, a, b, color, lw) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw || 1;
      ctx.stroke();
    },

    lerpPt(a, b, t) {
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    },

    diamond(cx, cy, rx, ry) {
      return [
        { x: cx, y: cy - ry },
        { x: cx + rx, y: cy },
        { x: cx, y: cy + ry },
        { x: cx - rx, y: cy }
      ];
    },

    shadow(ctx, x, y, rx, ry, alpha) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,0,0,${alpha == null ? 0.35 : alpha})`;
      ctx.fill();
      ctx.restore();
    },

    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    },

    // Caixa isométrica a partir de 4 cantos da base [T,R,B,L].
    isoBox(ctx, pts, height, colors, stroke) {
      const T = pts[0];
      const R = pts[1];
      const B = pts[2];
      const L = pts[3];
      const Tt = { x: T.x, y: T.y - height };
      const Rt = { x: R.x, y: R.y - height };
      const Bt = { x: B.x, y: B.y - height };
      const Lt = { x: L.x, y: L.y - height };
      H.poly(ctx, [L, B, Bt, Lt], colors.left, stroke, 1);
      H.poly(ctx, [B, R, Rt, Bt], colors.right, stroke, 1);
      H.poly(ctx, [Tt, Rt, Bt, Lt], colors.top, stroke, 1);
      return { T, R, B, L, Tt, Rt, Bt, Lt };
    },

    // Divide uma face vertical em blocos (pedra) ou vigas (madeira).
    faceGrid(ctx, a, b, top, color, rows, cols, alpha) {
      const A = { x: a.x, y: a.y };
      const B = { x: b.x, y: b.y };
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha == null ? 0.18 : alpha;
      ctx.lineWidth = 1;
      for (let i = 1; i < rows; i++) {
        const t = i / rows;
        const y = top * t;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y - y);
        ctx.lineTo(B.x, B.y - y);
        ctx.stroke();
      }
      for (let i = 1; i < cols; i++) {
        const t = i / cols;
        const p = H.lerpPt(A, B, t);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y - top);
        ctx.stroke();
      }
      ctx.restore();
    },

    facePoint(a, b, t, up) {
      const p = H.lerpPt(a, b, t);
      return { x: p.x, y: p.y - (up || 0) };
    },

    flame(ctx, x, y, scale, time, seed) {
      const s = scale || 1;
      const flick = 0.85 + Math.sin(time * 11 + (seed || 0)) * 0.15;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, 0, x, y, 18 * s);
      g.addColorStop(0, 'rgba(255,220,140,.9)');
      g.addColorStop(0.4, 'rgba(255,150,60,.35)');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 18 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd58a';
      ctx.beginPath();
      ctx.ellipse(x, y - 2 * s, 3.2 * s, 6.5 * s * flick, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,120,40,.9)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1 * s, 2.2 * s, 3.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  RPG.Render = RPG.Render || {};
  RPG.Render.H = H;
})(window.RPG = window.RPG || {});
