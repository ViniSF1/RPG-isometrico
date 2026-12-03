(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  // Dificuldade fixa por andar: cada inimigo tem seu próprio nível.
  // Igreja 1–2, catacumbas 4–5, cripta 5–6. O nível do inimigo não
  // acompanha o jogador, então andares antigos ficam mais fáceis com
  // a evolução do personagem, sem risco de travar o progresso.
  const TIERS = {
    1: { hp: 44, dmg: [5, 8], xp: 26, gold: [8, 14] },
    2: { hp: 58, dmg: [7, 11], xp: 36, gold: [12, 20] },
    3: { hp: 72, dmg: [9, 13], xp: 46, gold: [16, 26] },
    4: { hp: 92, dmg: [11, 16], xp: 58, gold: [22, 34] },
    5: { hp: 118, dmg: [14, 20], xp: 72, gold: [28, 42] },
    6: { hp: 148, dmg: [16, 23], xp: 92, gold: [34, 50] }
  };

  const TYPE_NAMES = {
    skeleton: 'Esqueleto',
    archer: 'Esqueleto Arqueiro',
    necromancer: 'Necromante'
  };

  class Enemy {
    constructor(spawn) {
      this.type = spawn.type || 'skeleton';
      this.name = spawn.name || TYPE_NAMES[this.type] || 'Esqueleto';
      this.x = spawn.x;
      this.y = spawn.y;
      this.radius = this.type === 'necromancer' ? 0.32 : 0.29;

      // nível próprio do inimigo, definido no mapa (não escala com o jogador)
      const lvl = Math.max(1, Math.min(9, Math.round(spawn.level || 1)));
      const tier = TIERS[lvl] || {
        hp: 18 + lvl * 14,
        dmg: [4 + lvl * 2, 6 + Math.round(lvl * 2.4)],
        xp: 18 + lvl * 10,
        gold: [6 + lvl * 4, 12 + lvl * 6]
      };
      this.level = lvl;
      this.maxHp = tier.hp;
      this.damage = tier.dmg.slice();
      this.speed = 2.02 + lvl * 0.03;
      this.range = 1.25;
      this.attackSpeed = 1.36 - lvl * 0.02;
      this.aggroRadius = 7.4 + lvl * 0.15;
      this.xp = tier.xp;
      this.gold = tier.gold.slice();

      // papel do inimigo: corpo a corpo, arqueiro ou invocador
      this.ranged = false;
      this.preferredRange = 0;
      this.summonedBy = spawn.summonedBy || null;
      this.summonCap = 0;
      this.summonCooldown = 0;
      this.summonTimer = 0;

      if (this.type === 'archer') {
        this.maxHp = Math.round(this.maxHp * 0.85);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * 0.85)));
        this.speed = 1.9 + lvl * 0.03;
        this.range = 5.2;
        this.preferredRange = 4.4;
        this.attackSpeed = Math.max(1.25, 2.05 - lvl * 0.05);
        this.aggroRadius = 9.2;
        this.ranged = true;
      } else if (this.type === 'necromancer') {
        this.maxHp = Math.round(this.maxHp * 1.45);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * 1.1)));
        this.speed = 1.65 + lvl * 0.02;
        this.range = 5.6;
        this.preferredRange = 4.8;
        this.attackSpeed = 2.15;
        this.aggroRadius = 10.5;
        this.ranged = true;
        this.summonCap = 3;
        this.summonCooldown = 8;
        this.summonTimer = 3;
      }

      // Invocações dão bem menos recompensa, para não virar fazenda.
      if (this.summonedBy) {
        this.xp = Math.max(1, Math.round(this.xp * 0.35));
        this.gold = [0, 0];
      }

      this.hp = this.maxHp;

      this.dead = false;
      this.aggro = false;
      this.path = [];
      this.repath = 0;
      this.attackCooldown = U.rand(0.2, 0.8);
      this.winding = 0;
      this.windupTime = this.type === 'archer' ? 0.5 : this.type === 'necromancer' ? 0.6 : 0.38;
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

    moveToward(dt, game, player) {
      this.repath -= dt;
      if (this.repath <= 0 || this.path.length === 0) {
        this.repath = 0.42;
        const path = RPG.Pathfinder.find(game.map, this.x, this.y, Math.floor(player.x), Math.floor(player.y));
        if (path && path.length) this.setPath(path);
        else this.path = [];
      }
      this.followPath(dt);
    }

    // Afasta-se do jogador mantendo distância, deslizando pelas paredes.
    retreat(dt, game, player) {
      const dx = this.x - player.x;
      const dy = this.y - player.y;
      const l = Math.hypot(dx, dy) || 1;
      const step = this.speed * dt;
      let nx = this.x + (dx / l) * step;
      let ny = this.y + (dy / l) * step;
      if (!game.map.isWalkable(Math.floor(nx), Math.floor(ny))) {
        nx = this.x + Math.sign(dx || 1) * step;
        ny = this.y;
        if (!game.map.isWalkable(Math.floor(nx), Math.floor(ny))) {
          nx = this.x;
          ny = this.y + Math.sign(dy || 1) * step;
          if (!game.map.isWalkable(Math.floor(nx), Math.floor(ny))) return;
        }
      }
      this.x = nx;
      this.y = ny;
      this.walkPhase += dt * 8;
      this.facing = { x: dx / l, y: dy / l };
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

      if (this.type === 'archer') this.updateArcher(dt, game, player, d, canSee);
      else if (this.type === 'necromancer') this.updateNecromancer(dt, game, player, d, canSee);
      else this.updateMelee(dt, game, player, d, canSee);
    }

    updateMelee(dt, game, player, d, canSee) {
      if (d <= this.range + player.radius && canSee) {
        this.path.length = 0;
        this.face(player.x, player.y);
        if (this.attackCooldown <= 0 && this.winding <= 0) {
          this.winding = this.windupTime;
          this.attackCooldown = this.attackSpeed;
          this.attackAnim = 0.4;
        }
      } else {
        this.moveToward(dt, game, player);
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

    updateArcher(dt, game, player, d, canSee) {
      // Durante o wind-up o arqueiro fica parado mirando.
      if (this.winding > 0) {
        this.winding -= dt;
        this.face(player.x, player.y);
        if (this.winding <= 0) this.fireArrow(game, player);
        return;
      }

      const tooClose = d < this.preferredRange - 1.1;
      const inRange = d <= this.preferredRange + 1.2 && canSee;

      if (tooClose) {
        this.path.length = 0;
        this.retreat(dt, game, player);
      } else if (!inRange) {
        this.moveToward(dt, game, player);
      } else {
        this.path.length = 0;
        if (this.attackCooldown <= 0) {
          this.winding = this.windupTime;
          this.attackCooldown = this.attackSpeed;
          this.attackAnim = 0.5;
        }
      }
      this.face(player.x, player.y);
    }

    fireArrow(game, player) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const l = Math.hypot(dx, dy) || 1;
      game.projectiles.push(new RPG.Projectile({
        x: this.x + (dx / l) * 0.32,
        y: this.y + (dy / l) * 0.32,
        dir: { x: dx / l, y: dy / l },
        kind: 'arrow',
        team: 'enemy',
        speed: 8.6,
        damage: U.randInt(this.damage[0], this.damage[1]),
        z: 18,
        radius: 0.15,
        life: 2.4
      }));
      RPG.Audio.play('arrow');
    }

    updateNecromancer(dt, game, player, d, canSee) {
      this.summonTimer -= dt;
      if (this.summonTimer <= 0) {
        this.summonTimer = this.hp < this.maxHp * 0.5 ? this.summonCooldown * 0.7 : this.summonCooldown;
        this.summon(game);
      }

      if (this.winding > 0) {
        this.winding -= dt;
        this.face(player.x, player.y);
        if (this.winding <= 0) this.castBolt(game, player);
        return;
      }

      const tooClose = d < this.preferredRange - 1.4;
      const inRange = d <= this.preferredRange + 1.4 && canSee;

      if (tooClose) {
        this.path.length = 0;
        this.retreat(dt, game, player);
      } else if (!inRange) {
        this.moveToward(dt, game, player);
      } else {
        this.path.length = 0;
        if (this.attackCooldown <= 0) {
          this.winding = this.windupTime;
          this.attackCooldown = this.attackSpeed;
          this.attackAnim = 0.6;
        }
      }
      this.face(player.x, player.y);
    }

    summon(game) {
      let alive = 0;
      for (const e of game.enemies) {
        if (!e.dead && e.summonedBy === this) alive++;
      }
      if (alive >= this.summonCap) return;

      // Fica mais agressivo quando está com pouca vida.
      const enraged = this.hp < this.maxHp * 0.5;
      const count = Math.min(enraged ? 2 : 1, this.summonCap - alive);
      let spawned = 0;

      for (let i = 0; i < count; i++) {
        let x = 0;
        let y = 0;
        let ok = false;
        for (let tries = 0; tries < 12; tries++) {
          const a = Math.random() * Math.PI * 2;
          const r = 1.35 + Math.random() * 1.05;
          x = this.x + Math.cos(a) * r;
          y = this.y + Math.sin(a) * r;
          if (game.map.isWalkable(Math.floor(x), Math.floor(y))) {
            ok = true;
            break;
          }
        }
        if (!ok) continue;

        const minion = new Enemy({
          type: 'archer',
          level: Math.max(1, this.level - 1),
          x,
          y,
          summonedBy: this
        });
        minion.aggro = true;
        game.enemies.push(minion);
        spawned++;

        game.spawnParticles(x, y, {
          count: 10, color: '#b07ae0', color2: '#6a3aa8',
          speed: 1.6, life: 0.5, size: 2.4, z: 16, gravity: -20, glow: true
        });
      }

      if (spawned) {
        game.spawnParticles(this.x, this.y, {
          count: 18, color: '#b07ae0', color2: '#5a2f8a',
          speed: 2.1, life: 0.7, size: 2.8, z: 20, gravity: -24, glow: true
        });
        game.ui.log('O Necromante ergue esqueletos arqueiros!', 'combat');
        RPG.Audio.play('secret');
      }
    }

    castBolt(game, player) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const l = Math.hypot(dx, dy) || 1;
      game.projectiles.push(new RPG.Projectile({
        x: this.x + (dx / l) * 0.35,
        y: this.y + (dy / l) * 0.35,
        dir: { x: dx / l, y: dy / l },
        target: player,
        kind: 'shadow',
        team: 'enemy',
        speed: 6.8,
        damage: U.randInt(this.damage[0], this.damage[1]),
        z: 21,
        radius: 0.2,
        homing: 1.4,
        life: 3.2
      }));
      RPG.Audio.play('bolt');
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
