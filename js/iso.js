(function (RPG) {
  'use strict';

  const TW = RPG.Config.TILE_W;
  const TH = RPG.Config.TILE_H;

  RPG.Iso = {
    // Coordenadas de mundo (tiles, float) -> pixels de tela do "mundo iso".
    toScreen(wx, wy) {
      return {
        x: (wx - wy) * (TW / 2),
        y: (wx + wy) * (TH / 2)
      };
    },

    // Pixels do mundo iso -> coordenadas de tile.
    toWorld(sx, sy) {
      const a = sx / (TW / 2);
      const b = sy / (TH / 2);
      return { x: (a + b) / 2, y: (b - a) / 2 };
    },

    // Canto de grid (não centro de tile) -> pixels.
    corner(gx, gy) {
      return {
        x: (gx - gy) * (TW / 2),
        y: (gx + gy) * (TH / 2)
      };
    },

    // Profundidade de ordenação isométrica.
    depth(x, y) { return x + y; },

    tileCenter(tx, ty) { return { x: tx + 0.5, y: ty + 0.5 }; }
  };
})(window.RPG = window.RPG || {});
