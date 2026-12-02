(function (RPG) {
  'use strict';

  const U = {
    clamp(v, min, max) { return v < min ? min : v > max ? max : v; },
    lerp(a, b, t) { return a + (b - a) * t; },
    damp(a, b, speed, dt) { return U.lerp(a, b, 1 - Math.exp(-speed * dt)); },

    dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); },
    dist2(ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; return dx * dx + dy * dy; },

    angle(ax, ay, bx, by) { return Math.atan2(by - ay, bx - ax); },
    normalize(x, y) {
      const l = Math.hypot(x, y) || 1;
      return { x: x / l, y: y / l };
    },

    rand(min, max) { return min + Math.random() * (max - min); },
    randInt(min, max) { return Math.floor(min + Math.random() * (max - min + 1)); },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    chance(p) { return Math.random() < p; },

    // Hash determinístico para variação visual de tiles/props.
    hash2(x, y, seed) {
      let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((seed | 0) + 1, 1442695041);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967295;
    },

    easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); },
    easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },

    fmt(n) { return Math.round(n).toLocaleString('pt-BR'); },

    tileKey(x, y, w) { return y * w + x; },

    // Ponto dentro de um losango isométrico centrado em (0,0).
    inDiamond(px, py, halfW, halfH) {
      return Math.abs(px) / halfW + Math.abs(py) / halfH <= 1;
    }
  };

  RPG.Utils = U;
})(window.RPG = window.RPG || {});
