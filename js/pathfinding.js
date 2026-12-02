(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  class MinHeap {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    push(item) {
      const a = this.a;
      a.push(item);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p].f <= a[i].f) break;
        [a[p], a[i]] = [a[i], a[p]];
        i = p;
      }
    }
    pop() {
      const a = this.a;
      const top = a[0];
      const last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = i * 2 + 1;
          const r = l + 1;
          let best = i;
          if (l < a.length && a[l].f < a[best].f) best = l;
          if (r < a.length && a[r].f < a[best].f) best = r;
          if (best === i) break;
          [a[best], a[i]] = [a[i], a[best]];
          i = best;
        }
      }
      return top;
    }
  }

  const DIRS = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]
  ];

  function octile(dx, dy) {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    return ax + ay + (Math.SQRT2 - 2) * Math.min(ax, ay);
  }

  function nearestWalkable(map, tx, ty, maxR) {
    maxR = maxR || 8;
    if (map.isWalkable(tx, ty)) return { x: tx, y: ty };
    for (let r = 1; r <= maxR; r++) {
      let best = null;
      let bestD = Infinity;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = tx + dx;
          const y = ty + dy;
          if (!map.isWalkable(x, y)) continue;
          const d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; best = { x, y }; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  function find(map, sx, sy, tx, ty, maxIter) {
    maxIter = maxIter || 6000;
    const w = map.w;
    const h = map.h;

    sx = U.clamp(Math.floor(sx), 0, w - 1);
    sy = U.clamp(Math.floor(sy), 0, h - 1);
    tx = Math.floor(tx);
    ty = Math.floor(ty);

    if (!map.isWalkable(tx, ty)) {
      const n = nearestWalkable(map, tx, ty);
      if (!n) return null;
      tx = n.x;
      ty = n.y;
    }
    if (sx === tx && sy === ty) return [];

    const size = w * h;
    const start = sy * w + sx;
    const goal = ty * w + tx;

    const g = new Float32Array(size).fill(Infinity);
    const from = new Int32Array(size).fill(-1);
    const closed = new Uint8Array(size);
    const heap = new MinHeap();

    g[start] = 0;
    heap.push({ i: start, f: octile(tx - sx, ty - sy) });

    let iter = 0;
    while (heap.size) {
      const cur = heap.pop();
      const idx = cur.i;
      if (closed[idx]) continue;
      closed[idx] = 1;
      if (idx === goal) break;
      if (++iter > maxIter) break;

      const cx = idx % w;
      const cy = (idx / w) | 0;
      const cg = g[idx];

      for (let d = 0; d < 8; d++) {
        const dx = DIRS[d][0];
        const dy = DIRS[d][1];
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (!map.isWalkable(nx, ny)) continue;
        if (dx !== 0 && dy !== 0) {
          // Não cortar cantos de paredes.
          if (!map.isWalkable(cx + dx, cy) || !map.isWalkable(cx, cy + dy)) continue;
        }
        const ni = ny * w + nx;
        if (closed[ni]) continue;
        const ng = cg + DIRS[d][2];
        if (ng + 1e-6 >= g[ni]) continue;
        g[ni] = ng;
        from[ni] = idx;
        heap.push({ i: ni, f: ng + octile(tx - nx, ty - ny) });
      }
    }

    if (from[goal] === -1 && goal !== start) return null;

    const path = [];
    let cur = goal;
    let guard = 0;
    while (cur !== start && cur !== -1 && guard++ < size) {
      path.push({ x: cur % w, y: (cur / w) | 0 });
      cur = from[cur];
    }
    if (cur !== start) return null;
    path.reverse();
    return path;
  }

  // Usado para suavizar caminhos: a linha entre dois pontos passa por tiles livres?
  function lineWalkable(map, x0, y0, x1, y1, step) {
    step = step || 0.12;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const n = Math.max(1, Math.ceil(len / step));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const x = x0 + dx * t;
      const y = y0 + dy * t;
      if (!map.isWalkable(Math.floor(x), Math.floor(y))) return false;
    }
    return true;
  }

  RPG.Pathfinder = { find, nearestWalkable, lineWalkable };
})(window.RPG = window.RPG || {});
