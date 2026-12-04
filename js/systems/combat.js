(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  function damageRoll(player) {
    return U.randInt(player.stats.damageMin, player.stats.damageMax);
  }

  function spawnArrow(game, player, target, damage, angleOffset) {
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const base = Math.atan2(dy, dx) + (angleOffset || 0);
    const dir = { x: Math.cos(base), y: Math.sin(base) };
    game.projectiles.push(new RPG.Projectile({
      x: player.x + dir.x * 0.35,
      y: player.y + dir.y * 0.35,
      dir,
      target: angleOffset ? null : target,
      kind: 'arrow',
      speed: 13.5,
      damage,
      z: 21,
      radius: 0.15,
      life: 1.6,
      team: 'player'
    }));
  }

  function spawnBolt(game, player, target, damage) {
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const l = Math.hypot(dx, dy) || 1;
    game.projectiles.push(new RPG.Projectile({
      x: player.x + (dx / l) * 0.35,
      y: player.y + (dy / l) * 0.35,
      dir: { x: dx / l, y: dy / l },
      target,
      kind: 'bolt',
      speed: 9.5,
      damage,
      z: 23,
      radius: 0.18,
      homing: 4.5,
      life: 1.6,
      team: 'player'
    }));
  }

  const Combat = {
    playerAttack(player) {
      const game = RPG.Game;
      if (player.dead || player.attackCooldown > 0) return;
      const target = player.target;
      if (!target || target.dead) return;

      player.attackCooldown = player.stats.attackSpeed;
      player.attackAnim = 0.3;
      const dmg = damageRoll(player);

      if (player.classId === 'warrior') {
        const d = U.dist(player.x, player.y, target.x, target.y);
        if (d <= player.stats.range + target.radius + 0.2) {
          player.face(target.x, target.y);
          target.takeDamage(dmg, game, { melee: true });
          game.spawnParticles(target.x, target.y, {
            count: 7, color: '#b3373d', speed: 2.4, life: 0.35, size: 2.5, z: 18, gravity: 40
          });
          game.shake(2.2, 0.1);
          RPG.Audio.play('hit');
        }
      } else if (player.classId === 'archer') {
        spawnArrow(game, player, target, dmg);
        RPG.Audio.play('arrow');
      } else {
        spawnBolt(game, player, target, dmg);
        RPG.Audio.play('bolt');
      }
    },

    playerSkill(player, aimWorld) {
      const game = RPG.Game;
      const skill = player.def.skill;
      const manaCost = player.skillManaCost ? player.skillManaCost() : skill.mana;
      if (player.dead) return { ok: false, msg: 'Você está morto.' };
      if (player.skillCooldown > 0) return { ok: false, msg: 'Habilidade recarregando.' };
      if (player.mp < manaCost) return { ok: false, msg: 'Mana insuficiente.' };

      player.mp -= manaCost;
      player.skillCooldown = player.stats.skillCooldown || skill.cooldown;
      player.skillAnim = 0.5;
      player.combatTimer = 4;

      const target = player.target && !player.target.dead ? player.target : null;
      let aim = target ? { x: target.x, y: target.y } : aimWorld;
      if (!aim) {
        aim = { x: player.x + player.facing.x * 6, y: player.y + player.facing.y * 6 };
      }
      const dx = aim.x - player.x;
      const dy = aim.y - player.y;
      const l = Math.hypot(dx, dy) || 1;
      const dir = { x: dx / l, y: dy / l };
      player.face(player.x + dir.x, player.y + dir.y);

      if (player.classId === 'warrior') {
        const dmg = Math.round(damageRoll(player) * skill.multiplier);
        let hits = 0;
        for (const e of game.enemies) {
          if (e.dead) continue;
          if (U.dist(player.x, player.y, e.x, e.y) <= skill.radius) {
            e.takeDamage(dmg, game, { skill: true });
            hits++;
          }
        }
        game.effects.push({
          type: 'ring', x: player.x, y: player.y, radius: skill.radius,
          life: 0.42, maxLife: 0.42, color: '#e8ce9a'
        });
        game.shake(hits ? 4.5 : 2.5, 0.18);
        game.spawnParticles(player.x, player.y, {
          count: 18, color: '#d8b97b', speed: 3.4, life: 0.4, size: 2.5, z: 12
        });
        RPG.Audio.play('whirl');
      } else if (player.classId === 'mage') {
        const dmg = Math.round(damageRoll(player) * skill.multiplier);
        game.projectiles.push(new RPG.Projectile({
          x: player.x + dir.x * 0.5,
          y: player.y + dir.y * 0.5,
          dir,
          kind: 'fireball',
          speed: 8.2,
          damage: dmg,
          aoe: skill.radius,
          z: 25,
          radius: 0.24,
          life: 1.8,
          team: 'player'
        }));
        game.effects.push({
          type: 'flash', x: player.x + dir.x * 0.4, y: player.y + dir.y * 0.4,
          life: 0.22, maxLife: 0.22, color: '#ffb15e'
        });
        RPG.Audio.play('fire');
      } else {
        const dmg = Math.round(damageRoll(player) * skill.multiplier);
        const base = Math.atan2(dir.y, dir.x);
        for (const off of [-0.17, 0, 0.17]) {
          const d = { x: Math.cos(base + off), y: Math.sin(base + off) };
          game.projectiles.push(new RPG.Projectile({
            x: player.x + d.x * 0.35,
            y: player.y + d.y * 0.35,
            dir: d,
            kind: 'arrow',
            speed: 14,
            damage: dmg,
            z: 21,
            radius: 0.15,
            life: 1.5,
            team: 'player'
          }));
        }
        game.spawnParticles(player.x, player.y, {
          count: 8, color: '#a8c08a', speed: 2, life: 0.3, size: 2, z: 18
        });
        RPG.Audio.play('volley');
      }

      return { ok: true };
    }
  };

  RPG.Combat = Combat;
})(window.RPG = window.RPG || {});
