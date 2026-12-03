(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  // Dificuldade fixa por andar: cada esqueleto tem seu próprio nível.
  // A igreja usa 1–2 e as catacumbas usam 3–4. Como o nível do inimigo
  // não acompanha mais o jogador, o andar 1 fica mais fácil conforme
  // o personagem evolui, sem risco de travar o progresso.
  const TIERS = {
    1: { hp: 44, dmg: [5, 8], xp: 26, gold: [8, 14] },
    2: { hp: 58, dmg: [7, 11], xp: 36, gold: [12, 20] },
    3: { hp: 72, dmg: [9, 13], xp: 46, gold: [16, 26] },
    4: { hp: 92, dmg: [11, 16], xp: 58, gold: [22, 34] },
    5: { hp: 118, dmg: [14, 20], xp: 72, gold: [28, 42] }
  };

  class Enemy {
    constructor(spawn) {
      this.type = spawn.type || 'skeleton';
      this.name = spawn.name || 'Esqueleto';
      this.x = spawn.x;
      this.y = spawn.y;
      this.radius = 0.29;

      // nível próprio do esqueleto, definido no mapa (não escala com o jogador)
      const lvl = Math.max(1, Math.min(9, Math.round(spawn.level || 1)));
      const tier = TIERS[lvl] || {
        hp: 18 + lvl * 14,
        dmg: [4 + lvl * 2, 6 + Math.round(lvl * 2.4)],
        xp: 18 + lvl * 10,
        gold: [6 + lvl * 4, 12 + lvl * 6]
      };
      this.level = lvl;
      this.hp = tier.hp;
      this.maxHp = this.hp;
      this.damage = tier.dmg.slice();
      this.speed = 2.02 + lvl * 0.03;
      this.range = 1.25;
      this.attackSpeed = 1.36 - lvl * 0.02;
      this.aggroRadius = 7.4 + lvl * 0.15;
      this.xp = tier.xp;
      this.gold = tier.gold.slice();

      this.dead = false;
      this.aggro = false;
      this.path = [];
      this.repath = 0;
      this.attackCooldown = U.rand(0.2, 0.8);
      this.winding = 0;
      this.attackAnim = 0;
      this.hitFlash = 0;
      this.walkPhase = U.rand(0, 10);
      this.animTime = U.rand(0, 10);
      this.facing = { x: 0, y: 1 };
      this.deathTimer = 0;
    }

    face(x, y) {
      const dx = x - this.x;
      const dy = y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.facing = { x: dx / d, y: dy / d };
    }

    followPath(dt) {
      let remaining = this.speed * dt;
      let moved = false;
      while (remaining > 0 && this.path.length) {
        const wp = this.path[0];
        const dx = wp.x - this.x;
        const dy = wp.y - this.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.001) {
          this.path.shift();
          continue;
        }
        if (d <= remaining) {
          this.x = wp.x;
          this.y = wp.y;
          this.path.shift();
          remaining -= d;
          moved = true;
        } else {
          this.x += (dx / d) * remaining;
          this.y += (dy / d) * remaining;
          this.facing = { x: dx / d, y: dy / d };
          remaining = 0;
          moved = true;
        }
      }
      if (moved) this.walkPhase += dt * 8;
      return moved;
    }

    update(dt, game) {
      if (this.dead) return;

      this.animTime += dt;
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      this.attackAnim = Math.max(0, this.attackAnim - dt);
      this.hitFlash = Math.max(0, this.hitFlash - dt);

      const player = game.player;
      if (!player || player.dead) return;

      const d = U.dist(this.x, this.y, player.x, player.y);
      const canSee = RPG.Pathfinder.lineWalkable(game.map, this.x, this.y, player.x, player.y);

      if (!this.aggro && d < this.aggroRadius && canSee) {
        this.aggro = true;
        this.repath = 0;
      }
      if (!this.aggro) return;

      if (d <= this.range + player.radius && canSee) {
        this.path.length = 0;
        this.face(player.x, player.y);
        if (this.attackCooldown <= 0 && this.winding <= 0) {
          this.winding = 0.38;
          this.attackCooldown = this.attackSpeed;
          this.attackAnim = 0.4;
        }
      } else {
        this.repath -= dt;
        if (this.repath <= 0 || this.path.length === 0) {
          this.repath = 0.42;
          const path = RPG.Pathfinder.find(game.map, this.x, this.y, Math.floor(player.x), Math.floor(player.y));
          if (path && path.length) this.setPath(path);
          else this.path = [];
        }
        this.followPath(dt);
      }

      if (this.winding > 0) {
        this.winding -= dt;
        if (this.winding <= 0) {
          const d2 = U.dist(this.x, this.y, player.x, player.y);
          if (d2 <= this.range + 0.45) {
            const raw = U.randInt(this.damage[0], this.damage[1]);
            const dealt = player.takeDamage(raw, game, this);
            game.onPlayerHurt(dealt, this);
          }
        }
      }
    }

    setPath(path) {
      this.path = path.map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 }));
    }

    takeDamage(amount, game, opts) {
      if (this.dead) return;
      const dmg = Math.max(1, Math.round(amount));
      this.hp -= dmg;
      this.hitFlash = 0.14;
      this.aggro = true;
      game.onEnemyHurt(this, dmg, opts || {});
      if (this.hp <= 0) {
        this.hp = 0;
        this.dead = true;
        game.onEnemyKilled(this);
      }
    }
  }

  RPG.Enemy = Enemy;
})(window.RPG = window.RPG || {});
