(function (RPG) {
  'use strict';

  const U = RPG.Utils;
  const Iso = RPG.Iso;
  const TW = RPG.Config.TILE_W;
  const TH = RPG.Config.TILE_H;

  class Camera {
    constructor() {
      this.x = 0;
      this.y = 0;
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.bounds = null;
      this.targetX = 0;
      this.targetY = 0;
    }

    resize(w, h) {
      this.w = w;
      this.h = h;
      this.x = this._clampX(this.x);
      this.y = this._clampY(this.y);
    }

    setMap(map) {
      const padX = 140;
      const padTop = 250;
      const padBottom = 120;
      this.bounds = {
        minX: -(map.h * TW) / 2 - padX,
        maxX: (map.w * TW) / 2 + padX,
        minY: -padTop,
        maxY: ((map.w + map.h) * TH) / 2 + padBottom
      };
    }

    _clampX(x) {
      if (!this.bounds) return x;
      const b = this.bounds;
      if (b.maxX - b.minX <= this.w) return (b.minX + b.maxX - this.w) / 2;
      return U.clamp(x, b.minX, b.maxX - this.w);
    }

    _clampY(y) {
      if (!this.bounds) return y;
      const b = this.bounds;
      if (b.maxY - b.minY <= this.h) return (b.minY + b.maxY - this.h) / 2;
      return U.clamp(y, b.minY, b.maxY - this.h);
    }

    _target(wx, wy) {
      const p = Iso.toScreen(wx, wy);
      return { x: p.x - this.w / 2, y: p.y - this.h / 2 };
    }

    snapTo(wx, wy) {
      const t = this._target(wx, wy);
      this.targetX = t.x;
      this.targetY = t.y;
      this.x = this._clampX(t.x);
      this.y = this._clampY(t.y);
    }

    follow(wx, wy, dt) {
      const t = this._target(wx, wy);
      this.targetX = t.x;
      this.targetY = t.y;
      const k = 1 - Math.exp(-RPG.Config.CAMERA_SPEED * dt);
      this.x = this._clampX(U.lerp(this.x, t.x, k));
      this.y = this._clampY(U.lerp(this.y, t.y, k));
    }

    screenToWorld(sx, sy) {
      return Iso.toWorld(sx + this.x, sy + this.y);
    }

    worldToScreen(wx, wy) {
      const p = Iso.toScreen(wx, wy);
      return { x: p.x - this.x, y: p.y - this.y };
    }
  }

  RPG.Camera = Camera;
})(window.RPG = window.RPG || {});
