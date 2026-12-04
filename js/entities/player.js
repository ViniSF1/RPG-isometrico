(function (RPG) {
  'use strict';

  const U = RPG.Utils;
  const C = RPG.Config;

  // Bênçãos do santuário da vila: aleatórias, uma por vez.
  const BLESSINGS = [
    { id: 'fury', name: 'Fúria', desc: '+4 de dano', color: '#ff9a6a', damage: 4 },
    { id: 'stone', name: 'Pele de Pedra', desc: '+4 de armadura', color: '#a8b8c8', armor: 4 },
    { id: 'swift', name: 'Passo Leve', desc: '+0.4 de velocidade', color: '#8fd8a8', speed: 0.4 },
    { id: 'vigor', name: 'Vigor', desc: '+30 de vida máxima', color: '#e07a7a', hp: 30 },
    { id: 'focus', name: 'Foco', desc: '+30 de mana e +1.2 de regeneração', color: '#8ab0ff', mana: 30, manaRegen: 1.2 }
  ];

  // Esquiva: impulso curto, sem invencibilidade.
  const DODGE_DURATION = 0.15;
  const DODGE_SPEED = 10;
  const DODGE_COOLDOWN = 0.9;

  // Atributos: +1 ponto por nível, com efeitos modestos para manter o desafio.
  const ATTR_DAMAGE_PER_POINT = 0.5;
  const ATTR_HP_PER_STR = 5;
  const ATTR_CAST_PER_INT = 0.02;
  const ATTR_CAST_MIN_MULT = 0.65;
  const ATTR_DODGE_PER_DEX = 0.03;
  const ATTR_DODGE_MIN = 0.35;

  const ATTRIBUTE_LIST = [
    {
      id: 'int', name: 'Inteligência', short: 'INT', color: '#6a91d8', icon: 'staff',
      desc: 'Aumenta o dano dos cajados e acelera a conjuração.',
      damageLabel: 'Dano de cajado'
    },
    {
      id: 'dex', name: 'Destreza', short: 'DEX', color: '#78b57c', icon: 'bow',
      desc: 'Aumenta o dano dos arcos e reduz a recarga da esquiva.',
      damageLabel: 'Dano de arco'
    },
    {
      id: 'str', name: 'Força', short: 'STR', color: '#c96b4a', icon: 'sword',
      desc: 'Aumenta o dano corpo a corpo e a vida máxima.',
      damageLabel: 'Dano corpo a corpo'
    }
  ];

  RPG.Attributes = {
    list: ATTRIBUTE_LIST,
    get(id) { return ATTRIBUTE_LIST.find((a) => a.id === id) || null; }
  };

  class Player {
    constructor(classId) {
      this.classId = classId;
      this.def = RPG.Classes[classId];
      this.name = this.def.name;

      this.x = 0;
      this.y = 0;
      this.radius = C.PLAYER_RADIUS;

      this.level = 1;
      this.xp = 0;
      this.xpNext = 100;
      this.gold = C.START_GOLD;

      this.hp = 1;
      this.maxHp = 1;
      this.mp = 0;
      this.maxMp = 0;
      this.stats = {};

      // Progressão por atributos: os pontos ficam pendentes até o jogador escolher.
      this.attributes = { int: 0, dex: 0, str: 0 };
      this.attrPoints = 0;

      this.inventory = new RPG.Inventory(C.INVENTORY_SIZE);
      this.equipment = { weapon: null, armor: null };

      this.path = [];
      this.target = null;
      this.queuedAttack = false;
      this.pendingInteract = null;
      this.chaseTimer = 0;

      this.attackCooldown = 0;
      this.skillCooldown = 0;
      this.dodgeCooldown = 0;
      this.dodgeTime = 0;
      this.dodgeDir = { x: 0, y: 1 };
      this.attackAnim = 0;
      this.skillAnim = 0;
      this.hitFlash = 0;
      this.combatTimer = 0;
      this.statuses = { curse: 0, slow: 0 };
      this.curseTick = 0;
      this.blessing = null;
      this.walkPhase = 0;
      this.animTime = 0;
      this.moving = false;
      this.facing = { x: 0, y: -1 };
      this.dead = false;

      this.equipment.weapon = { id: this.def.startWeapon, qty: 1 };
      this.inventory.add('potion_hp', 2);
      this.inventory.add('potion_mp', 1);

      this.recalcStats(true);
    }

    itemDef(stack) { return stack ? RPG.Items.get(stack.id) : null; }

    // Custo de mana da habilidade: cresce com o nível do personagem.
    skillManaCost() {
      const base = this.def.skill.mana;
      return Math.round(base * (1 + 0.08 * (this.level - 1)));
    }

    recalcStats(initial) {
      const base = this.def.base;
      const weapon = this.itemDef(this.equipment.weapon);
      const armor = this.itemDef(this.equipment.armor);
      const bonusDmg = (weapon && weapon.bonus && weapon.bonus.damage) || 0;
      const bonusArmor = (armor && armor.bonus && armor.bonus.armor) || 0;
      const lvl = this.level - 1;
      const bless = this.blessing || {};
      const weaponClass = (weapon && weapon.class) || this.classId;

      // O bônus de dano do atributo vale para a arma da classe correspondente.
      const attrDmg = weaponClass === 'mage'
        ? this.attributeDamage('mage')
        : weaponClass === 'archer'
          ? this.attributeDamage('archer')
          : weaponClass === 'warrior'
            ? this.attributeDamage('warrior')
            : 0;
      const strHp = this.attributeHpBonus();
      const castMult = this.castCooldownMult();
      // Cajados também conjuram mais rápido no ataque básico (efeito discreto).
      const castAttackMult = weaponClass === 'mage'
        ? Math.max(0.75, 1 - (this.attributes.int || 0) * 0.006)
        : 1;

      this.maxHp = base.hp + lvl * 8 + strHp + (bless.hp || 0);
      this.maxMp = base.mana + lvl * 4 + (bless.mana || 0);

      this.stats = {
        damageMin: base.damage[0] + bonusDmg + lvl + attrDmg + (bless.damage || 0),
        damageMax: base.damage[1] + bonusDmg + lvl + attrDmg + (bless.damage || 0),
        armor: base.armor + bonusArmor + (bless.armor || 0),
        range: base.range,
        speed: base.speed + (bless.speed || 0),
        attackSpeed: base.attackSpeed * castAttackMult,
        hpRegen: base.hpRegen + (bless.hpRegen || 0),
        manaRegen: base.manaRegen + (bless.manaRegen || 0),
        skillCooldown: this.def.skill.cooldown * castMult,
        castMult,
        dodgeCooldown: this.dodgeCooldownMax()
      };

      if (initial) {
        this.hp = this.maxHp;
        this.mp = this.maxMp;
      } else {
        this.hp = Math.min(this.hp, this.maxHp);
        this.mp = Math.min(this.mp, this.maxMp);
      }
    }

    /* ---------------- atributos ---------------- */
    attributeDamage(kind) {
      const pts = kind === 'mage'
        ? (this.attributes.int || 0)
        : kind === 'archer'
          ? (this.attributes.dex || 0)
          : (this.attributes.str || 0);
      return Math.round(pts * ATTR_DAMAGE_PER_POINT);
    }

    attributeHpBonus() {
      return (this.attributes.str || 0) * ATTR_HP_PER_STR;
    }

    castCooldownMult() {
      return Math.max(ATTR_CAST_MIN_MULT, 1 - (this.attributes.int || 0) * ATTR_CAST_PER_INT);
    }

    dodgeCooldownMax() {
      return Math.max(ATTR_DODGE_MIN, DODGE_COOLDOWN - (this.attributes.dex || 0) * ATTR_DODGE_PER_DEX);
    }

    addAttribute(id) {
      const def = RPG.Attributes.get(id);
      if (!def) return { ok: false, msg: 'Atributo inválido.' };
      if (this.attrPoints <= 0) return { ok: false, msg: 'Você não tem pontos de atributo.' };
      const oldMaxHp = this.maxHp;
      this.attributes[id] = (this.attributes[id] || 0) + 1;
      this.attrPoints--;
      this.recalcStats(false);
      const gainedHp = Math.max(0, this.maxHp - oldMaxHp);
      if (gainedHp > 0) this.hp = Math.min(this.maxHp, this.hp + gainedHp);
      return {
        ok: true,
        attr: def,
        value: this.attributes[id],
        gainedHp,
        msg: `${def.name} agora está em ${this.attributes[id]}.`
      };
    }

    // Aplica uma bênção aleatória, substituindo a anterior (só uma por vez).
    applyBlessing() {
      const pool = BLESSINGS.filter((b) => !this.blessing || b.id !== this.blessing.id);
      const def = pool[Math.floor(Math.random() * pool.length)] || BLESSINGS[0];
      this.blessing = def;
      this.recalcStats(false);
      if (def.hp) this.hp = Math.min(this.maxHp, this.hp + def.hp);
      if (def.mana) this.mp = Math.min(this.maxMp, this.mp + def.mana);
      return def;
    }

    clearBlessing() {
      if (!this.blessing) return;
      this.blessing = null;
      this.recalcStats(false);
    }

    /* ---------------- XP / cura ---------------- */
    gainXp(amount) {
      this.xp += amount;
      let levels = 0;
      while (this.xp >= this.xpNext) {
        this.xp -= this.xpNext;
        this.level++;
        this.xpNext = Math.round(this.xpNext * 1.55);
        this.attrPoints++;
        levels++;
      }
      if (levels > 0) {
        this.recalcStats(false);
        // Subir de nível recupera apenas metade da vida e da mana máximas.
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.5);
        this.mp = Math.min(this.maxMp, this.mp + this.maxMp * 0.5);
      }
      return levels;
    }

    heal(amount) {
      const before = this.hp;
      this.hp = Math.min(this.maxHp, this.hp + amount);
      return this.hp - before;
    }

    restoreMana(amount) {
      const before = this.mp;
      this.mp = Math.min(this.maxMp, this.mp + amount);
      return this.mp - before;
    }

    takeDamage(amount, game, source) {
      if (this.dead) return 0;
      const dmg = Math.max(1, Math.round(amount) - this.stats.armor);
      this.hp -= dmg;
      this.combatTimer = 4;
      this.hitFlash = 0.16;
      if (this.hp <= 0) {
        this.hp = 0;
        this.dead = true;
        game.onPlayerDeath();
      }
      return dmg;
    }

    moveSpeed() {
      return this.stats.speed * (this.statuses.slow > 0 ? 0.58 : 1);
    }

    applyCurse(seconds, game) {
      const fresh = this.statuses.curse <= 0;
      this.statuses.curse = Math.max(this.statuses.curse, seconds);
      this.curseTick = Math.min(this.curseTick || 0.4, 0.4);
      if (game) {
        game.addFloater(this.x, this.y, 'MALDIÇÃO', '#c48aff', 12, 58);
        if (fresh) {
          game.ui.log('Você foi amaldiçoado: a maldição drena sua vida.', 'bad');
          game.spawnParticles(this.x, this.y, {
            count: 12, color: '#b07ae0', color2: '#5a2f8a',
            speed: 1.8, life: 0.55, size: 2.4, z: 20, gravity: -22, glow: true
          });
        }
      }
    }

    applySlow(seconds, game) {
      const fresh = this.statuses.slow <= 0;
      this.statuses.slow = Math.max(this.statuses.slow, seconds);
      if (game) {
        game.addFloater(this.x, this.y, 'LENTO', '#9cc8ff', 12, 58);
        if (fresh) game.ui.log('Seus movimentos ficaram lentos.', 'bad');
      }
    }

    tickStatuses(dt, game) {
      if (this.dead) return;
      if (this.statuses.curse > 0) {
        this.statuses.curse = Math.max(0, this.statuses.curse - dt);
        this.curseTick -= dt;
        if (this.curseTick <= 0) {
          this.curseTick = 1;
          const dmg = Math.max(3, Math.round(3 + this.level * 0.4));
          this.hp -= dmg;
          game.addFloater(this.x, this.y, `-${dmg}`, '#c48aff', 12, 54);
          game.spawnParticles(this.x, this.y, {
            count: 6, color: '#b07ae0', color2: '#5a2f8a',
            speed: 1.2, life: 0.45, size: 2.2, z: 20, gravity: -20, glow: true
          });
          game.ui.updateHud();
          if (this.hp <= 0) {
            this.hp = 0;
            this.dead = true;
            game.onPlayerDeath();
            return;
          }
        }
      } else {
        this.curseTick = 0;
      }
      if (this.statuses.slow > 0) this.statuses.slow = Math.max(0, this.statuses.slow - dt);
    }

    /* ---------------- movimento ---------------- */
    setPath(path) {
      this.path = path.map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 }));
    }

    pathTo(map, tx, ty, exact) {
      const target = map.isWalkable(tx, ty)
        ? { x: tx, y: ty }
        : RPG.Pathfinder.nearestWalkable(map, tx, ty);
      if (!target) return false;
      const path = RPG.Pathfinder.find(map, this.x, this.y, target.x, target.y);
      if (!path) return false;
      if (path.length === 0) {
        this.path = [];
        return true;
      }
      this.setPath(path);
      if (exact && path.length) {
        const last = path[path.length - 1];
        if (last.x === target.x && last.y === target.y) {
          const safe = this.radius + 0.05;
          const minX = !map.isWalkable(target.x - 1, target.y) ? target.x + safe : target.x + 0.15;
          const maxX = !map.isWalkable(target.x + 1, target.y) ? target.x + 1 - safe : target.x + 0.85;
          const minY = !map.isWalkable(target.x, target.y - 1) ? target.y + safe : target.y + 0.15;
          const maxY = !map.isWalkable(target.x, target.y + 1) ? target.y + 1 - safe : target.y + 0.85;
          this.path[this.path.length - 1] = {
            x: U.clamp(exact.x, Math.min(minX, maxX), Math.max(minX, maxX)),
            y: U.clamp(exact.y, Math.min(minY, maxY), Math.max(minY, maxY))
          };
        }
      }
      return true;
    }

    moveTo(map, wx, wy) {
      this.target = null;
      this.queuedAttack = false;
      this.pendingInteract = null;
      return this.pathTo(map, Math.floor(wx), Math.floor(wy), { x: wx, y: wy });
    }

    goInteract(map, interact) {
      this.target = null;
      this.queuedAttack = false;
      this.pendingInteract = interact;
      if (!this.pathTo(map, Math.floor(interact.approach.x), Math.floor(interact.approach.y), interact.approach)) {
        this.pendingInteract = null;
        return false;
      }
      return true;
    }

    // Esquiva: impulso rápido na direção do movimento (ou do olhar).
    dodge(dx, dy) {
      if (this.dead || this.dodgeCooldown > 0) return { ok: false };
      let l = Math.hypot(dx, dy);
      if (!l) {
        dx = this.facing.x;
        dy = this.facing.y;
        l = Math.hypot(dx, dy);
      }
      if (!l) { dx = 0; dy = 1; l = 1; }
      this.dodgeDir = { x: dx / l, y: dy / l };
      this.dodgeTime = DODGE_DURATION;
      this.dodgeCooldown = this.dodgeCooldownMax();
      this.path.length = 0;
      this.pendingInteract = null;
      this.facing = { x: this.dodgeDir.x, y: this.dodgeDir.y };
      return { ok: true };
    }

    followPath(dt, map) {
      let remaining = this.moveSpeed() * dt;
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
        const dist = Math.min(remaining, d);
        const nx = this.x + (dx / d) * dist;
        const ny = this.y + (dy / d) * dist;

        if (!map || this.canStandAt(map, nx, ny)) {
          this.x = nx;
          this.y = ny;
          this.facing = { x: dx / d, y: dy / d };
          remaining -= dist;
          if (dist >= d) this.path.shift();
          moved = true;
        } else {
          this.path.length = 0;
          break;
        }
      }
      if (moved) {
        this.walkPhase += dt * 9.5;
        this.animTime += dt;
      }
      return moved;
    }

    face(x, y) {
      const dx = x - this.x;
      const dy = y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.facing = { x: dx / d, y: dy / d };
    }

    getOverlap(map, x, y) {
      if (!map) return 0;
      const r = this.radius;
      if (x - r < 0 || y - r < 0 || x + r >= map.w || y + r >= map.h) return 1.0;
      const minTX = Math.floor(x - r);
      const maxTX = Math.floor(x + r);
      const minTY = Math.floor(y - r);
      const maxTY = Math.floor(y + r);
      let maxPen = 0;

      for (let ty = minTY; ty <= maxTY; ty++) {
        for (let tx = minTX; tx <= maxTX; tx++) {
          if (!map.isWalkable(tx, ty)) {
            const nearX = Math.max(tx, Math.min(x, tx + 1));
            const nearY = Math.max(ty, Math.min(y, ty + 1));
            const dx = x - nearX;
            const dy = y - nearY;
            const d2 = dx * dx + dy * dy;
            if (d2 < r * r) {
              const pen = r - Math.sqrt(d2);
              if (pen > maxPen) maxPen = pen;
            }
          }
        }
      }
      return maxPen;
    }

    canStandAt(map, x, y) {
      return this.getOverlap(map, x, y) <= 0.0001;
    }

    moveByDir(map, dirX, dirY, dt, speed) {
      if (this.dead) return;
      const step = (speed == null ? this.moveSpeed() : speed) * dt;
      const moveX = dirX * step;
      const moveY = dirY * step;

      this.path.length = 0;
      this.pendingInteract = null;
      // o alvo é mantido: o ataque pendente dispara quando estiver ao alcance

      let moved = false;
      const curPen = this.getOverlap(map, this.x, this.y);

      // 1. Tenta movimento completo diagonal
      const nextX = this.x + moveX;
      const nextY = this.y + moveY;
      const penBoth = this.getOverlap(map, nextX, nextY);

      if (penBoth <= 0.0001 || (curPen > 0.0001 && penBoth < curPen)) {
        this.x = nextX;
        this.y = nextY;
        moved = true;
      } else {
        // 2. Deslizar nas paredes
        let bestX = 0;
        let bestY = 0;

        if (moveX !== 0) {
          const penX = this.getOverlap(map, this.x + moveX, this.y);
          if (penX <= 0.0001 || (curPen > 0.0001 && penX < curPen)) {
            bestX = moveX;
          } else {
            for (const f of [0.75, 0.5, 0.25]) {
              const pen = this.getOverlap(map, this.x + moveX * f, this.y);
              if (pen <= 0.0001 || (curPen > 0.0001 && pen < curPen)) {
                bestX = moveX * f;
                break;
              }
            }
          }
        }

        if (moveY !== 0) {
          const penY = this.getOverlap(map, this.x + bestX, this.y + moveY);
          if (penY <= 0.0001 || (curPen > 0.0001 && penY < curPen)) {
            bestY = moveY;
          } else {
            for (const f of [0.75, 0.5, 0.25]) {
              const pen = this.getOverlap(map, this.x + bestX, this.y + moveY * f);
              if (pen <= 0.0001 || (curPen > 0.0001 && pen < curPen)) {
                bestY = moveY * f;
                break;
              }
            }
          }
        }

        if (bestX !== 0 || bestY !== 0) {
          this.x += bestX;
          this.y += bestY;
          moved = true;
        }
      }

      if (moved) {
        this.facing = { x: dirX, y: dirY };
        this.walkPhase += dt * 9.5;
        this.animTime += dt;
        this.moving = true;
      }
    }

    /* ---------------- ataque manual ---------------- */
    // Um clique = um golpe. Com allowChase, persegue o alvo; sem allowChase
    // (movimento manual), apenas dispara quando o alvo já está ao alcance.
    tryQueuedAttack(dt, game, allowChase) {
      if (!this.queuedAttack || !this.target) return false;
      const target = this.target;
      const d = U.dist(this.x, this.y, target.x, target.y);
      const inRange = d <= this.stats.range + target.radius;
      const canSee = RPG.Pathfinder.lineWalkable(game.map, this.x, this.y, target.x, target.y);
      this.face(target.x, target.y);

      if (inRange && canSee) {
        this.path.length = 0;
        if (this.attackCooldown <= 0) {
          game.combat.playerAttack(this);
          this.queuedAttack = false;
          return true;
        }
        return false;
      }

      if (!allowChase) return false;

      this.chaseTimer -= dt;
      if (this.chaseTimer <= 0 || this.path.length === 0) {
        this.chaseTimer = 0.38;
        const path = RPG.Pathfinder.find(game.map, this.x, this.y, Math.floor(target.x), Math.floor(target.y));
        if (path && path.length) this.setPath(path);
        else this.path = [];
      }
      if (this.followPath(dt, game.map)) this.moving = true;
      return false;
    }

    /* ---------------- update ---------------- */
    update(dt, game) {
      this.animTime += dt;
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
      this.skillCooldown = Math.max(0, this.skillCooldown - dt);
      this.dodgeCooldown = Math.max(0, this.dodgeCooldown - dt);
      this.attackAnim = Math.max(0, this.attackAnim - dt);
      this.skillAnim = Math.max(0, this.skillAnim - dt);
      this.hitFlash = Math.max(0, this.hitFlash - dt);
      this.combatTimer = Math.max(0, this.combatTimer - dt);

      if (this.dead) return;

      this.tickStatuses(dt, game);
      if (this.dead) return;

      if (this.combatTimer <= 0 && this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + this.stats.hpRegen * dt);
      }
      if (this.mp < this.maxMp) {
        this.mp = Math.min(this.maxMp, this.mp + this.stats.manaRegen * dt);
      }

      if (!this.target || this.target.dead) {
        this.target = null;
        this.queuedAttack = false;
      }

      this.moving = false;

      if (this.dodgeTime > 0) {
        // Esquiva: impulso curto, sem invencibilidade.
        const stepDt = Math.min(dt, this.dodgeTime);
        this.dodgeTime = Math.max(0, this.dodgeTime - stepDt);
        this.moveByDir(game.map, this.dodgeDir.x, this.dodgeDir.y, stepDt, DODGE_SPEED);
      } else {
        const moveDir = game.input && game.canAcceptInput() ? game.input.getMovementVector() : null;
        if (moveDir) {
          // Dá para atacar enquanto anda: o clique pendente dispara
          // assim que o alvo estiver ao alcance.
          this.moveByDir(game.map, moveDir.x, moveDir.y, dt);
          this.tryQueuedAttack(dt, game, false);
        } else if (this.queuedAttack && this.target) {
          this.tryQueuedAttack(dt, game, true);
        } else if (this.path.length) {
          if (this.followPath(dt, game.map)) this.moving = true;
        }
      }

      if (this.pendingInteract) {
        const a = this.pendingInteract.approach;
        if (U.dist(this.x, this.y, a.x, a.y) < 1.15) {
          const it = this.pendingInteract;
          this.pendingInteract = null;
          this.path = [];
          game.interact(it);
        }
      }
    }

    /* ---------------- itens / equipamento ---------------- */
    countItem(id) { return this.inventory.count(id); }

    useItemAt(index) {
      const stack = this.inventory.slots[index];
      if (!stack) return { ok: false, msg: 'Item inválido.' };
      const def = RPG.Items.get(stack.id);
      if (!def) return { ok: false, msg: 'Item inválido.' };

      if (def.type === 'consumable') {
        if (def.use.hp && this.hp >= this.maxHp) return { ok: false, msg: 'Sua vida já está cheia.' };
        if (def.use.mana && this.mp >= this.maxMp) return { ok: false, msg: 'Sua mana já está cheia.' };
        if (def.use.hp) this.heal(def.use.hp);
        if (def.use.mana) this.restoreMana(def.use.mana);
        this.inventory.removeAt(index, 1);
        return { ok: true, msg: `Usou ${def.name}.`, used: def };
      }

      if (def.type === 'weapon' || def.type === 'armor') {
        return this.equipFromSlot(index);
      }
      return { ok: false, msg: 'Este item não pode ser usado.' };
    }

    equipFromSlot(index) {
      const stack = this.inventory.slots[index];
      if (!stack) return { ok: false, msg: 'Item inválido.' };
      const def = RPG.Items.get(stack.id);
      if (!def) return { ok: false, msg: 'Item inválido.' };
      if (def.type !== 'weapon' && def.type !== 'armor') {
        return { ok: false, msg: 'Este item não pode ser equipado.' };
      }
      if (def.class && def.class !== this.classId) {
        return { ok: false, msg: `${def.name} não serve para ${this.def.name}.` };
      }

      const slot = def.type;
      const prev = this.equipment[slot];
      this.inventory.removeAt(index, 1);
      this.equipment[slot] = { id: def.id, qty: 1 };
      if (prev) this.inventory.add(prev.id, 1);
      this.recalcStats(false);
      return { ok: true, msg: `Equipado: ${def.name}.`, equipped: def };
    }

    unequip(slot) {
      const cur = this.equipment[slot];
      if (!cur) return { ok: false, msg: 'Nada equipado.' };
      const def = RPG.Items.get(cur.id);
      if (!this.inventory.add(cur.id, 1)) {
        return { ok: false, msg: 'Inventário cheio.' };
      }
      this.equipment[slot] = null;
      this.recalcStats(false);
      return { ok: true, msg: `Desequipado: ${def.name}.` };
    }

    usePotion(id) {
      const fallbacks = id === 'potion_hp'
        ? ['potion_hp', 'potion_hp_greater', 'elixir_traveler']
        : id === 'potion_mp'
          ? ['potion_mp', 'potion_mp_greater', 'elixir_traveler']
          : [id];
      let idx = -1;
      for (const potionId of fallbacks) {
        idx = this.inventory.find(potionId);
        if (idx >= 0) break;
      }
      if (idx < 0) return { ok: false, msg: 'Você não tem essa poção.' };
      return this.useItemAt(idx);
    }
  }

  RPG.Player = Player;
})(window.RPG = window.RPG || {});
