(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  // Dificuldade fixa por andar: cada inimigo tem seu próprio nível.
  // Igreja 1–2, catacumbas 4–5, cripta 5–6, ossuário 7–8, trono 9–10,
  // vale 11–12 e abismo 13–14. O nível do inimigo não acompanha o jogador,
  // então andares antigos ficam mais fáceis com a evolução do personagem.
  // O ouro foi apertado de propósito: a arma penúltima exige limpar o
  // ossuário, e a última só fica confortável depois do trono ou do vale.
  const TIERS = {
    1: { hp: 44, dmg: [5, 8], xp: 26, gold: [5, 8] },
    2: { hp: 58, dmg: [7, 11], xp: 36, gold: [7, 11] },
    3: { hp: 72, dmg: [9, 13], xp: 46, gold: [9, 14] },
    4: { hp: 92, dmg: [11, 16], xp: 58, gold: [12, 18] },
    5: { hp: 118, dmg: [14, 20], xp: 72, gold: [15, 23] },
    6: { hp: 148, dmg: [16, 23], xp: 92, gold: [18, 28] },
    7: { hp: 178, dmg: [19, 27], xp: 114, gold: [22, 34] },
    8: { hp: 212, dmg: [22, 31], xp: 138, gold: [26, 40] },
    9: { hp: 252, dmg: [26, 36], xp: 166, gold: [34, 50] },
    10: { hp: 296, dmg: [30, 42], xp: 196, gold: [40, 60] },
    11: { hp: 340, dmg: [34, 48], xp: 226, gold: [46, 68] },
    12: { hp: 392, dmg: [38, 54], xp: 260, gold: [52, 78] },
    13: { hp: 448, dmg: [42, 60], xp: 298, gold: [60, 88] },
    14: { hp: 508, dmg: [46, 66], xp: 340, gold: [68, 100] }
  };

  const TYPE_NAMES = {
    skeleton: 'Esqueleto',
    archer: 'Esqueleto Arqueiro',
    necromancer: 'Necromante',
    lichking: 'Rei Lich',
    death: 'A Morte',
    ghoul: 'Carniçal',
    wraith: 'Espectro',
    boneknight: 'Cavaleiro de Ossos'
  };

  class Enemy {
    constructor(spawn) {
      this.type = spawn.type || 'skeleton';
      this.name = spawn.name || TYPE_NAMES[this.type] || 'Esqueleto';
      this.x = spawn.x;
      this.y = spawn.y;
      this.radius = this.type === 'death' ? 0.42
        : this.type === 'lichking' ? 0.38
        : this.type === 'necromancer' ? 0.32
        : this.type === 'boneknight' ? 0.34
        : this.type === 'wraith' ? 0.30
        : this.type === 'ghoul' ? 0.28
        : 0.29;

      // nível próprio do inimigo, definido no mapa (não escala com o jogador)
      const lvl = Math.max(1, Math.min(14, Math.round(spawn.level || 1)));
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
      // Andares já limpos rendem menos ouro/XP ao serem repetidos.
      this.rewardMult = spawn.rewardMult != null ? spawn.rewardMult : 1;
      this.summonCap = 0;
      this.summonCooldown = 0;
      this.summonTimer = 0;
      this.isBoss = false;
      this.phase = 1;
      this.blinkCooldown = 0;
      this.boneRainTimer = 0;

      // Boneco de treino: não anda, não ataca e não morre.
      this.isDummy = this.type === 'dummy';
      this.dummyTotal = 0;
      this.dummyElapsed = 0;
      this.dummyTimer = 0;
      this.dummyHits = 0;

      if (this.type === 'archer') {
        this.maxHp = Math.round(this.maxHp * 0.85);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * 0.85)));
        this.speed = 1.9 + lvl * 0.03;
        this.range = 5.2;
        this.preferredRange = 4.4;
        this.attackSpeed = Math.max(1.25, 2.05 - lvl * 0.05);
        this.aggroRadius = 9.2;
        this.ranged = true;
      } else if (this.type === 'necromancer' || this.type === 'lichking' || this.type === 'death') {
        // Chefes: Necromante (cripta), Rei Lich (trono) e A Morte (abismo).
        const rank = this.type === 'death' ? 3 : this.type === 'lichking' ? 2 : 1;
        this.maxHp = Math.round(this.maxHp * [0, 2.3, 2.7, 3.2][rank]);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * [0, 1.15, 1.2, 1.3][rank])));
        this.speed = 1.65 + lvl * 0.02;
        this.range = rank === 3 ? 6.8 : 6.4;
        this.preferredRange = rank === 3 ? 5.8 : 5.4;
        this.attackSpeed = [0, 2.15, 1.95, 1.75][rank];
        this.aggroRadius = rank === 3 ? 12 : 11;
        this.ranged = true;
        this.isBoss = true;
        this.summonCap = [0, 2, 3, 4][rank];
        this.summonCooldown = [0, 10, 8, 6][rank];
        this.summonTimer = 3.5;
        this.blinkCooldown = [0, 5, 4, 3.5][rank];
        this.boneRainTimer = [0, 7, 5, 4.5][rank];
        this.xp = Math.round(this.xp * [0, 3, 3.6, 4.2][rank]);
        this.gold = rank === 3 ? [260, 360] : rank === 2 ? [140, 200] : [55, 80];
      } else if (this.type === 'ghoul') {
        // Carniçal: rápido, frágil e agressivo.
        this.maxHp = Math.round(this.maxHp * 0.82);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * 1.12)));
        this.speed = 2.32 + lvl * 0.035;
        this.range = 1.15;
        this.attackSpeed = Math.max(0.82, 1.18 - lvl * 0.02);
        this.aggroRadius = 8.4;
      } else if (this.type === 'wraith') {
        // Espectro: conjurador frágil que mantém distância e lança sombras.
        this.maxHp = Math.round(this.maxHp * 0.72);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * 0.95)));
        this.speed = 1.95 + lvl * 0.03;
        this.range = 6.2;
        this.preferredRange = 5.0;
        this.attackSpeed = 2.35;
        this.aggroRadius = 10.4;
        this.ranged = true;
      } else if (this.type === 'boneknight') {
        // Cavaleiro de Ossos: lento, resistente e com golpes pesados.
        this.maxHp = Math.round(this.maxHp * 1.6);
        this.damage = this.damage.map((v) => Math.max(1, Math.round(v * 1.28)));
        this.speed = 1.55 + lvl * 0.02;
        this.range = 1.45;
        this.attackSpeed = 1.6;
        this.aggroRadius = 8.0;
      }

      if (this.isDummy) {
        this.name = spawn.name || 'Boneco de Treino';
        this.maxHp = 1;
        this.damage = [0, 0];
        this.speed = 0;
        this.range = 0;
        this.aggroRadius = 0;
        this.xp = 0;
        this.gold = [0, 0];
        this.radius = 0.3;
      }

      // Invocações dão bem menos recompensa, para não virar fazenda.
      if (this.summonedBy) {
        this.xp = Math.max(1, Math.round(this.xp * 0.35));
        this.gold = [0, 0];
      }

      // Repetir um andar já limpo rende 35% do ouro e do XP.
      if (this.rewardMult !== 1) {
        this.xp = Math.max(1, Math.round(this.xp * this.rewardMult));
        this.gold = [
          Math.max(0, Math.round(this.gold[0] * this.rewardMult)),
          Math.max(0, Math.round(this.gold[1] * this.rewardMult))
        ];
      }

      this.hp = this.maxHp;

      this.dead = false;
      this.aggro = false;
      this.path = [];
      this.repath = 0;
      this.attackCooldown = U.rand(0.2, 0.8);
      this.winding = 0;
      this.windupTime = this.type === 'archer' ? 0.5
        : this.type === 'necromancer' ? 0.6
        : this.type === 'lichking' ? 0.55
        : this.type === 'death' ? 0.5
        : this.type === 'boneknight' ? 0.52
        : this.type === 'wraith' ? 0.55
        : this.type === 'ghoul' ? 0.3
        : 0.38;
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

      if (this.isDummy) {
        this.updateDummy(dt);
        return;
      }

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
      else if (this.type === 'necromancer' || this.type === 'lichking' || this.type === 'death') this.updateNecromancer(dt, game, player, d, canSee);
      else if (this.type === 'wraith') this.updateWraith(dt, game, player, d, canSee);
      else this.updateMelee(dt, game, player, d, canSee);
    }

    updateDummy(dt) {
      if (this.dummyTimer <= 0) return;
      this.dummyTimer = Math.max(0, this.dummyTimer - dt);
      this.dummyElapsed += dt;
      if (this.dummyTimer === 0) {
        this.dummyTotal = 0;
        this.dummyElapsed = 0;
        this.dummyHits = 0;
      }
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

    updateWraith(dt, game, player, d, canSee) {
      // Como o arqueiro, fica parado mirando durante o wind-up.
      if (this.winding > 0) {
        this.winding -= dt;
        this.face(player.x, player.y);
        if (this.winding <= 0) this.castShadow(game, player);
        return;
      }

      const tooClose = d < this.preferredRange - 1.0;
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
          this.attackAnim = 0.5;
        }
      }
      this.face(player.x, player.y);
    }

    castShadow(game, player) {
      game.projectiles.push(new RPG.Projectile({
        x: this.x,
        y: this.y,
        target: player,
        kind: 'shadow',
        team: 'enemy',
        speed: 6.2,
        damage: U.randInt(this.damage[0], this.damage[1]),
        z: 20,
        radius: 0.19,
        homing: 1.0,
        life: 3.0
      }));
      RPG.Audio.play('bolt');
    }

    updateNecromancer(dt, game, player, d, canSee) {
      // Fases do chefe: 100–60% / 60–30% / 30–0%.
      const ratio = this.hp / this.maxHp;
      const phase = ratio > 0.6 ? 1 : ratio > 0.3 ? 2 : 3;
      if (phase !== this.phase) this.enterPhase(phase, game);

      this.attackSpeed = phase === 3 ? 1.45 : phase === 2 ? 1.8 : 2.15;
      this.summonCap = phase === 3 ? 4 : phase === 2 ? 3 : 2;
      this.summonCooldown = phase === 3 ? 6 : phase === 2 ? 8 : 10;

      this.summonTimer -= dt;
      if (this.summonTimer <= 0) {
        this.summonTimer = this.summonCooldown;
        this.summon(game);
      }

      // A partir da fase 2 ele passa a marcar o chão com uma chuva de ossos.
      if (phase >= 2) {
        this.boneRainTimer -= dt;
        if (this.boneRainTimer <= 0) {
          this.boneRainTimer = (phase === 3 ? 4.5 : 6.5) + Math.random() * 1.2;
          this.castBoneRain(game, player);
        }
      }

      // Teleporte curto: encurta a distância de quem foge e escapa de quem cola.
      this.blinkCooldown -= dt;
      if (this.winding <= 0 && this.blinkCooldown <= 0) {
        if (d < 2.8) {
          if (this.blink(game, player, -1)) return;
        } else if (d > 8.2) {
          if (this.blink(game, player, 1)) return;
        }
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

    enterPhase(phase, game) {
      this.phase = phase;
      this.summonTimer = Math.min(this.summonTimer, 1.2);
      this.boneRainTimer = Math.min(this.boneRainTimer, phase === 3 ? 1.6 : 2.4);
      this.blinkCooldown = Math.min(this.blinkCooldown, 1.0);
      const bossName = this.type === 'death' ? 'A Morte' : this.type === 'lichking' ? 'O Rei Lich' : 'O Necromante';
      game.ui.log(
        phase === 2
          ? (this.type === 'death' ? `${bossName} ergue a foice: o abismo treme!` : `${bossName} ergue a mão: o chão treme!`)
          : `${bossName} entra em fúria!`,
        'bad'
      );
      game.ui.toast(phase === 2 ? `${bossName} desperta seu poder.` : `${bossName} está enfurecido!`);
      game.spawnParticles(this.x, this.y, {
        count: 32,
        color: this.type === 'death' ? '#c8e8c0' : '#c48aff',
        color2: this.type === 'death' ? '#3a6a4a' : '#5a2f8a',
        speed: 3.1, life: 0.9, size: 3, z: 24, gravity: -16, glow: true
      });
      game.shake(5.5, 0.32);
      RPG.Audio.play('secret');
    }

    blink(game, player, dir) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const l = Math.hypot(dx, dy) || 1;
      const base = Math.atan2(dy, dx);
      const toward = dir > 0;

      for (let tries = 0; tries < 14; tries++) {
        const ang = base + (toward ? 0 : Math.PI) + (Math.random() - 0.5) * 1.5;
        const dist = toward
          ? Math.min(4.6, Math.max(2.6, l - 2.4))
          : 3.0 + Math.random() * 1.2;
        const nx = this.x + Math.cos(ang) * dist;
        const ny = this.y + Math.sin(ang) * dist;
        if (!game.map.isWalkable(Math.floor(nx), Math.floor(ny))) continue;
        if (U.dist(nx, ny, player.x, player.y) < 2.2) continue;

        game.spawnParticles(this.x, this.y, {
          count: 14, color: '#b07ae0', color2: '#4a2470',
          speed: 2.2, life: 0.5, size: 2.6, z: 20, gravity: -18, glow: true
        });
        this.x = nx;
        this.y = ny;
        this.path.length = 0;
        game.spawnParticles(nx, ny, {
          count: 20, color: '#d8b6ff', color2: '#6a3aa8',
          speed: 2.8, life: 0.65, size: 3, z: 22, gravity: -22, glow: true
        });
        this.blinkCooldown = this.phase === 3 ? 4.5 : 6.5;
        this.face(player.x, player.y);
        RPG.Audio.play('bolt');
        return true;
      }

      this.blinkCooldown = 1.5;
      return false;
    }

    castBoneRain(game, player) {
      const base = this.phase === 3 ? [30, 38] : [24, 31];
      const mult = this.type === 'death' ? 1.35 : this.type === 'lichking' ? 1.25 : 1;
      game.effects.push({
        type: 'bone_rain',
        x: player.x,
        y: player.y,
        radius: 1.75,
        life: 1.15,
        maxLife: 1.15,
        damage: base.map((v) => Math.round(v * mult)),
        slow: 3,
        color: this.type === 'death' ? '#c8e8c0' : '#b07ae0',
        impacted: false
      });
      RPG.Audio.play('secret');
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
          count: 10,
          color: this.type === 'death' ? '#9fe8b0' : '#b07ae0',
          color2: this.type === 'death' ? '#3a6a4a' : '#6a3aa8',
          speed: 1.6, life: 0.5, size: 2.4, z: 16, gravity: -20, glow: true
        });
      }

      if (spawned) {
        game.spawnParticles(this.x, this.y, {
          count: 18,
          color: this.type === 'death' ? '#9fe8b0' : '#b07ae0',
          color2: this.type === 'death' ? '#1a3a2a' : '#5a2f8a',
          speed: 2.1, life: 0.7, size: 2.8, z: 20, gravity: -24, glow: true
        });
        game.ui.log(`${this.name} ergue esqueletos arqueiros!`, 'combat');
        RPG.Audio.play('secret');
      }
    }

    castBolt(game, player) {
      const base = Math.atan2(player.y - this.y, player.x - this.x);
      const shots = this.phase >= 3 ? [-0.2, 0, 0.2] : [0];

      for (const off of shots) {
        const ang = base + off;
        const homing = off === 0 ? 1.4 : 0;
        const dmg = U.randInt(this.damage[0], this.damage[1]);
        game.projectiles.push(new RPG.Projectile({
          x: this.x + Math.cos(ang) * 0.35,
          y: this.y + Math.sin(ang) * 0.35,
          dir: { x: Math.cos(ang), y: Math.sin(ang) },
          target: homing ? player : null,
          kind: 'shadow',
          team: 'enemy',
          speed: 6.8,
          damage: Math.max(1, Math.round(dmg * (homing ? 1 : 0.7))),
          z: 21,
          radius: 0.2,
          homing,
          life: 3.2
        }));
      }
      RPG.Audio.play('bolt');
    }

    setPath(path) {
      this.path = path.map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 }));
    }

    takeDamage(amount, game, opts) {
      if (this.dead) return;
      if (this.isDummy) {
        const dmg = Math.max(1, Math.round(amount));
        this.hitFlash = 0.14;
        if (this.dummyTimer <= 0) this.dummyElapsed = 0;
        this.dummyTotal += dmg;
        this.dummyHits++;
        this.dummyTimer = 4;
        game.onEnemyHurt(this, dmg, opts || {});
        return;
      }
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
