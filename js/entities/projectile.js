(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  class Projectile {
    constructor(opts) {
      this.x = opts.x;
      this.y = opts.y;
      this.kind = opts.kind || 'arrow';
      this.team = opts.team || 'player';
      this.speed = opts.speed || 11;
      this.damage = opts.damage || 5;
      this.radius = opts.radius || 0.16;
      this.aoe = opts.aoe || 0;
      this.life = opts.life || 2;
      this.target = opts.target || null;
      this.homing = opts.homing || 0;
      this.z = opts.z || 20;
      this.dead = false;
      this.trailTimer = 0;
      this.color = opts.color || '#e8d7b0';

      let dx;
      let dy;
      if (opts.dir) {
        dx = opts.dir.x;
        dy = opts.dir.y;
      } else if (this.target) {
        dx = this.target.x - this.x;
        dy = this.target.y - this.y;
      } else {
        dx = 0;
        dy = 1;
      }
      const l = Math.hypot(dx, dy) || 1;
      this.vx = (dx / l) * this.speed;
      this.vy = (dy / l) * this.speed;
      this.angle = Math.atan2(this.vy, this.vx);
    }

    update(dt, game) {
      if (this.dead) return;
      this.life -= dt;
      if (this.life <= 0) {
        this.dead = true;
        return;
      }

      if (this.homing > 0 && this.target && !this.target.dead) {
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const l = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, this.homing * dt);
        let vx = this.vx + ((dx / l) * this.speed - this.vx) * k;
        let vy = this.vy + ((dy / l) * this.speed - this.vy) * k;
        const vl = Math.hypot(vx, vy) || 1;
        this.vx = (vx / vl) * this.speed;
        this.vy = (vy / vl) * this.speed;
      }

      const travel = Math.hypot(this.vx, this.vy) * dt;
      const steps = Math.max(1, Math.ceil(travel / 0.16));

      for (let s = 0; s < steps; s++) {
        this.x += (this.vx * dt) / steps;
        this.y += (this.vy * dt) / steps;

        if (!game.map.isWalkable(Math.floor(this.x), Math.floor(this.y))) {
          this.hitWall(game);
          return;
        }

        if (this.team === 'player') {
          for (const e of game.enemies) {
            if (e.dead) continue;
            if (U.dist(this.x, this.y, e.x, e.y) < e.radius + this.radius) {
              this.hitEnemy(e, game);
              return;
            }
          }
        } else if (!game.player.dead) {
          const p = game.player;
          if (U.dist(this.x, this.y, p.x, p.y) < p.radius + this.radius) {
            const dealt = p.takeDamage(this.damage, game, this);
            game.onPlayerHurt(dealt, this);
            if (!p.dead && this.kind === 'shadow') p.applyCurse(6, game);
            game.spawnParticles(this.x, this.y, {
              count: 6, color: '#d9535a', speed: 1.6, life: 0.3, size: 2, z: this.z
            });
            this.dead = true;
            return;
          }
        }
      }

      this.angle = Math.atan2(this.vy, this.vx);
      this.trailTimer -= dt;
      if (this.trailTimer <= 0 && (this.kind === 'fireball' || this.kind === 'bolt' || this.kind === 'shadow')) {
        this.trailTimer = 0.035;
        game.spawnParticles(this.x, this.y, {
          count: 1,
          color: this.kind === 'fireball' ? '#ff9a4a' : this.kind === 'shadow' ? '#b07ae0' : '#7db6ff',
          speed: 0.25,
          life: 0.35,
          size: this.kind === 'fireball' ? 3.5 : 2.5,
          z: this.z,
          gravity: -18
        });
      }
    }

    hitWall(game) {
      if (this.kind === 'fireball') {
        this.explode(game);
        return;
      }
      game.spawnParticles(this.x, this.y, {
        count: 4,
        color: '#b9a98f',
        speed: 1.2,
        life: 0.28,
        size: 2,
        z: this.z
      });
      this.dead = true;
    }

    hitEnemy(enemy, game) {
      if (this.kind === 'fireball') {
        this.explode(game);
        return;
      }
      enemy.takeDamage(this.damage, game, { projectile: this });
      game.spawnParticles(this.x, this.y, {
        count: this.kind === 'arrow' ? 5 : 8,
        color: this.kind === 'arrow' ? '#d8c7a4' : '#8fc4ff',
        speed: 2,
        life: 0.32,
        size: 2,
        z: this.z
      });
      this.dead = true;
    }

    explode(game) {
      if (this.dead) return;
      this.dead = true;
      const x = this.x;
      const y = this.y;
      game.spawnParticles(x, y, {
        count: 30, color: '#ff8a3c', color2: '#ffd07a',
        speed: 4.2, life: 0.55, size: 4, z: this.z, gravity: 60
      });
      game.spawnParticles(x, y, {
        count: 12, color: '#3a2a20', speed: 2.2, life: 0.7, size: 5, z: 8, gravity: -30
      });
      game.shake(7, 0.28);
      for (const e of game.enemies) {
        if (e.dead) continue;
        if (U.dist(x, y, e.x, e.y) <= this.aoe) {
          e.takeDamage(this.damage, game, { aoe: true });
        }
      }
    }
  }

  RPG.Projectile = Projectile;
})(window.RPG = window.RPG || {});
