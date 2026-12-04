(function (RPG) {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const Icons = RPG.Icons;
  const Items = RPG.Items;

  function rgba(hex, a) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  const UI = {
    game: null,
    openPanel: null,
    tooltipEl: null,
    tooltipVisible: false,
    tooltipSuppressed: false,
    lastHint: null,
    cache: {},
    logTimers: [],
    toastTimer: null,
    zoneTimer: null,
    levelTimer: null,
    fadeCb: null,

    init(game) {
      this.game = game;
      this.el = {
        menu: $('#screen-menu'),
        cards: $('#class-cards'),
        hud: $('#hud'),
        portrait: $('#char-portrait'),
        charClass: $('#char-class'),
        charLevel: $('#char-level'),
        hpOrb: $('#hp-orb'),
        mpOrb: $('#mp-orb'),
        hpFrame: $('#hp-frame'),
        mpFrame: $('#mp-frame'),
        lowlife: $('#hud-lowlife'),
        gold: $('#gold-value'),
        hpFill: $('#hp-fill'),
        hpText: $('#hp-text'),
        mpFill: $('#mp-fill'),
        mpText: $('#mp-text'),
        xpFill: $('#xp-fill'),
        xpText: $('#xp-text'),
        skillBtn: $('#btn-skill'),
        skillIcon: $('#skill-icon'),
        skillCd: $('#skill-cd'),
        skillCdText: $('#skill-cd-text'),
        hpCount: $('#hp-potion-count'),
        mpCount: $('#mp-potion-count'),
        log: $('#log'),
        hint: $('#interact-hint'),
        zone: $('#zone-title'),
        help: $('#panel-help'),
        inventory: $('#panel-inventory'),
        attributes: $('#panel-attributes'),
        shop: $('#panel-shop'),
        pause: $('#panel-pause'),
        invGrid: $('#inv-grid'),
        equipWeapon: $('#equip-weapon'),
        equipArmor: $('#equip-armor'),
        charSheet: $('#char-sheet'),
        invGold: $('#inv-gold'),
        attrPoints: $('#attr-points'),
        attrList: $('#attr-list'),
        btnAttributes: $('#btn-attributes'),
        attrBadge: $('#attr-badge'),
        shopBuy: $('#shop-buy-list'),
        shopSell: $('#shop-sell-list'),
        shopGold: $('#shop-gold'),
        shopTitle: $('#shop-title'),
        dialog: $('#panel-dialog'),
        dialogIcon: $('#dialog-icon'),
        dialogName: $('#dialog-name'),
        dialogText: $('#dialog-text'),
        dialogShopBtn: $('#dialog-shop'),
        dialogLeaveBtn: $('#dialog-leave'),
        death: $('#screen-death'),
        deathSub: $('#death-sub'),
        fade: $('#fade'),
        damageFlash: $('#damage-flash'),
        tooltip: $('#tooltip'),
        toast: $('#toast'),
        levelup: $('#levelup-banner'),
        bossBar: $('#boss-bar'),
        bossFill: $('#boss-fill'),
        bossPhase: $('#boss-phase'),
        statusEffects: $('#status-effects'),
        btnMute: $('#btn-mute'),
        btnHelp: $('#btn-help'),
        btnPause: $('#btn-pause'),
        btnControls: $('#btn-controls'),
        btnRespawn: $('#btn-respawn'),
        btnResume: $('#btn-resume'),
        btnPauseHelp: $('#btn-pause-help'),
        btnRestart: $('#btn-restart')
      };
      this.tooltipEl = this.el.tooltip;

      Icons.apply(document);
      this.buildOrbFrames();
      if (this.el.cards) this.renderClassCards();
      this.bindButtons();
      this.bindTooltipMove();
      this.setMuted(RPG.Audio.muted);
      this.updateControlMode(this.game.controlMode);
      this.showMenu();
    },

    /* ---------------- menu ---------------- */
    renderClassCards() {
      if (!this.el.cards) return;
      this.el.cards.innerHTML = '';
      RPG.CLASS_IDS.forEach((id) => {
        const def = RPG.Classes[id];
        const weapon = Items.get(def.startWeapon);
        const card = document.createElement('div');
        card.className = 'class-card';
        card.style.setProperty('--class-color', def.color);
        card.style.setProperty('--class-glow', rgba(def.color, 0.18));
        card.innerHTML = `
          <div class="class-emblem">${Icons.html(def.icon)}</div>
          <h3>${def.name}</h3>
          <div class="class-tag">${def.tagline}</div>
          <p class="class-desc">${def.description}</p>
          <ul class="class-stats">
            ${this.statBar('Vida', def.bars.vida, def.base.hp)}
            ${this.statBar('Mana', def.bars.mana, def.base.mana)}
            ${this.statBar('Dano', def.bars.dano, `${def.base.damage[0]}–${def.base.damage[1]}`)}
            ${this.statBar('Alcance', def.bars.alcance, def.base.range.toFixed(1))}
          </ul>
          <div class="class-start">Arma inicial: <b>${weapon.name}</b></div>
          <button class="pick">Escolher ${def.name}</button>
        `;
        card.addEventListener('click', () => {
          if (this.game.state !== 'menu') return;
          RPG.Audio.ensure();
          RPG.Audio.play('ui');
          this.game.start(id);
        });
        this.el.cards.appendChild(card);
      });
    },

    statBar(label, value, display) {
      return `<li><span>${label}</span><span class="bar"><i style="width:${Math.round(value * 100)}%"></i></span><span class="val">${display}</span></li>`;
    },

    showMenu() {
      this.el.menu.classList.remove('hidden');
      this.el.hud.classList.add('hidden');
      this.el.death.classList.add('hidden');
      this.closeAll();
      if (RPG.Menu && RPG.Menu.show) RPG.Menu.show();
    },

    startGame() {
      this.el.menu.classList.add('hidden');
      this.el.hud.classList.remove('hidden');
      this.el.death.classList.add('hidden');
      this.closeAll();
      this.bindPlayer();
    },

    bindPlayer() {
      const p = this.game.player;
      if (!p) return;
      this.el.portrait.innerHTML = Icons.html(p.def.icon);
      this.el.charClass.textContent = p.def.name;
      this.el.skillIcon.innerHTML = Icons.html(p.def.skill.icon);
      this.el.skillBtn.title = `${p.def.skill.name} — ${p.skillManaCost()} mana (Q)`;
      this.updateHud(true);
    },

    /* ---------------- botões ---------------- */
    bindButtons() {
      this.el.btnMute.addEventListener('click', () => this.game.toggleMute());
      this.el.btnHelp.addEventListener('click', () => this.toggleHelp());
      if (this.el.btnControls) {
        this.el.btnControls.addEventListener('click', () => this.game.cycleControlMode());
      }
      document.querySelectorAll('[data-control-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.controlMode;
          if (mode) this.game.setControlMode(mode);
        });
      });
      $('#btn-inventory').addEventListener('click', () => this.toggleInventory());
      if (this.el.btnAttributes) {
        this.el.btnAttributes.addEventListener('click', () => this.toggleAttributes());
      }
      this.el.skillBtn.addEventListener('click', () => {
        if (this.game.canAcceptInput()) this.game.castSkillAt(null);
      });
      $('#btn-hp-potion').addEventListener('click', () => {
        if (this.game.canAcceptInput()) this.game.usePotion('potion_hp');
      });
      $('#btn-mp-potion').addEventListener('click', () => {
        if (this.game.canAcceptInput()) this.game.usePotion('potion_mp');
      });
      this.el.btnRespawn.addEventListener('click', () => this.game.respawn());
      if (this.el.btnPause) this.el.btnPause.addEventListener('click', () => this.togglePause());
      if (this.el.btnResume) this.el.btnResume.addEventListener('click', () => this.togglePause());
      if (this.el.btnPauseHelp) this.el.btnPauseHelp.addEventListener('click', () => this.open('help'));
      if (this.el.btnRestart) this.el.btnRestart.addEventListener('click', () => window.location.reload());

      // Caixa de diálogo: falar antes de abrir a loja.
      if (this.el.dialogShopBtn) {
        this.el.dialogShopBtn.addEventListener('click', () => {
          this.finishTypewriter();
          this.openShop(this.game.activeVendor);
        });
      }
      if (this.el.dialogLeaveBtn) {
        this.el.dialogLeaveBtn.addEventListener('click', () => this.closeAll());
      }
      if (this.el.dialogText) {
        this.el.dialogText.addEventListener('click', () => this.finishTypewriter());
      }

      document.querySelectorAll('[data-close]').forEach((btn) => {
        btn.addEventListener('click', () => this.closeAll());
      });
      document.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('[data-close]') : null;
        if (btn) this.closeAll();
      });
    },

    updateControlMode(mode) {
      mode = mode || (this.game ? this.game.controlMode : 'both');
      const labels = {
        both: 'WASD / Setas + Clique (Ambos)',
        keyboard: 'Apenas Teclado (WASD / Setas)',
        mouse: 'Apenas Clique (Mouse)'
      };
      if (this.el.btnControls) {
        this.el.btnControls.title = `Modo de Controle: ${labels[mode]} (Clique para alternar / Tecla C)`;
        this.el.btnControls.classList.toggle('off', mode === 'mouse');
      }
      if (RPG.Menu && RPG.Menu.setMode) RPG.Menu.setMode(mode);
      document.querySelectorAll('[data-control-mode]').forEach((btn) => {
        const isMatch = btn.dataset.controlMode === mode;
        btn.classList.toggle('active', isMatch);
        const check = btn.querySelector('.btn-check');
        if (check) check.textContent = isMatch ? '✓' : '';
      });
    },

    bindTooltipMove() {
      document.addEventListener('mousemove', (e) => {
        this.tooltipSuppressed = false;
        if (!this.tooltipVisible) return;
        this.placeTooltip(e.clientX, e.clientY);
      });
      // ao clicar em qualquer lugar, o tooltip antigo não deve seguir o cursor
      document.addEventListener('pointerdown', () => {
        if (this.tooltipVisible) this.hideTooltip();
      }, true);
    },

    /* ---------------- painéis ---------------- */
    modalOpen() { return this.openPanel !== null; },

    open(name) {
      this.closeAll();
      this.openPanel = name;
      this.hideTooltip();
      if (name === 'inventory') {
        this.el.inventory.classList.remove('hidden');
        this.renderInventory();
      } else if (name === 'attributes') {
        this.el.attributes.classList.remove('hidden');
        this.renderAttributes();
      } else if (name === 'shop') {
        this.el.shop.classList.remove('hidden');
        this.renderShop();
      } else if (name === 'help') {
        this.el.help.classList.remove('hidden');
      } else if (name === 'pause') {
        this.el.pause.classList.remove('hidden');
      }
      this.tooltipSuppressed = false;
      RPG.Audio.play('ui');
    },

    closeAll() {
      this.stopTypewriter();
      this.openPanel = null;
      this.el.inventory.classList.add('hidden');
      this.el.attributes.classList.add('hidden');
      this.el.shop.classList.add('hidden');
      this.el.dialog.classList.add('hidden');
      this.el.help.classList.add('hidden');
      this.el.pause.classList.add('hidden');
      this.hideTooltip();
    },

    toggleInventory() {
      if (this.openPanel === 'inventory') this.closeAll();
      else this.open('inventory');
    },

    toggleAttributes() {
      if (this.openPanel === 'attributes') this.closeAll();
      else this.open('attributes');
    },

    /* ---------------- caixa de diálogo ---------------- */
    openDialog(npc) {
      if (!npc) return;
      this.closeAll();
      this.game.activeVendor = npc;
      this.openPanel = 'dialog';
      this.hideTooltip();
      this.tooltipSuppressed = false;
      this.el.dialog.classList.remove('hidden');

      const isVendor = !!npc.vendor;
      const vendor = isVendor ? RPG.Shop.vendorFor(npc.vendor) : null;
      this.el.dialogName.textContent = npc.name || (vendor && vendor.name) || 'Morador';
      this.el.dialogIcon.innerHTML = Icons.html(isVendor ? (vendor.glyph || 'scroll') : 'scroll');
      if (this.el.dialogShopBtn) this.el.dialogShopBtn.classList.toggle('hidden', !isVendor);

      const playerName = this.game.player ? this.game.player.def.name : 'viajante';
      const text = this.game.npcDialogue(npc) ||
        (vendor && vendor.greeting) ||
        `Bem-vindo, ${playerName}.`;
      this.startTypewriter(text);
      RPG.Audio.play('ui');
    },

    startTypewriter(text) {
      this.stopTypewriter();
      this.dialogFull = text;
      this.dialogShown = 0;
      this.el.dialogText.textContent = '';
      this.el.dialog.classList.remove('done');
      this.dialogTimer = setInterval(() => {
        this.dialogShown++;
        this.el.dialogText.textContent = text.slice(0, this.dialogShown);
        if (this.dialogShown >= text.length) this.finishTypewriter();
      }, 24);
    },

    stopTypewriter() {
      if (this.dialogTimer) {
        clearInterval(this.dialogTimer);
        this.dialogTimer = null;
      }
    },

    finishTypewriter() {
      this.stopTypewriter();
      if (this.dialogFull != null) {
        this.el.dialogText.textContent = this.dialogFull;
        this.el.dialog.classList.add('done');
      }
    },

    openShop(npc) {
      if (npc) this.game.activeVendor = npc;
      this.open('shop');
    },
    closeShop() { this.closeAll(); },

    toggleHelp() {
      if (this.openPanel === 'help') this.closeAll();
      else this.open('help');
    },

    togglePause() {
      if (this.openPanel === 'pause') this.closeAll();
      else this.open('pause');
    },

    refreshPanels() {
      if (this.openPanel === 'inventory') this.renderInventory();
      else if (this.openPanel === 'attributes') this.renderAttributes();
      else if (this.openPanel === 'shop') this.renderShop();
    },

    /* ---------------- inventário ---------------- */
    renderInventory() {
      const p = this.game.player;
      if (!p) return;
      this.hideTooltip();
      this.tooltipSuppressed = true;

      this.el.invGrid.innerHTML = '';
      for (let i = 0; i < p.inventory.size; i++) {
        const stack = p.inventory.slots[i];
        const cell = document.createElement('div');
        cell.className = 'inv-cell' + (stack ? ' filled' : '');
        if (stack) {
          const def = Items.get(stack.id);
          cell.innerHTML = `<span class="icon" style="color:${def.color || '#cfc3ae'}">${Icons.html(def.icon)}</span>` +
            (stack.qty > 1 ? `<span class="qty">${stack.qty}</span>` : '');
          cell.addEventListener('click', () => this.game.useItemAt(i));
          this.attachTooltip(cell, def, 'Clique para usar / equipar');
        }
        this.el.invGrid.appendChild(cell);
      }

      this.renderEquip('weapon', this.el.equipWeapon);
      this.renderEquip('armor', this.el.equipArmor);

      const st = p.stats;
      const attrs = p.attributes || { int: 0, dex: 0, str: 0 };
      this.el.charSheet.innerHTML = `
        <div class="row"><span>Dano</span><b>${st.damageMin}–${st.damageMax}</b></div>
        <div class="row"><span>Armadura</span><b>${st.armor}</b></div>
        <div class="row"><span>Vida</span><b>${Math.ceil(p.hp)} / ${p.maxHp}</b></div>
        <div class="row"><span>Mana</span><b>${Math.ceil(p.mp)} / ${p.maxMp}</b></div>
        <div class="row"><span>Nível</span><b>${p.level}</b></div>
        <div class="row"><span>Atributos</span><b>INT ${attrs.int} · DEX ${attrs.dex} · STR ${attrs.str}</b></div>
        ${p.attrPoints > 0 ? `<button class="sheet-attr-btn" id="inv-attr-btn">Distribuir ${p.attrPoints} ponto(s) — K</button>` : ''}
      `;
      this.el.invGold.textContent = RPG.Utils.fmt(p.gold);
      const attrBtn = $('#inv-attr-btn');
      if (attrBtn) attrBtn.addEventListener('click', () => this.open('attributes'));
    },

    /* ---------------- atributos ---------------- */
    renderAttributes() {
      const p = this.game.player;
      if (!p) return;
      const list = RPG.Attributes.list;
      const points = p.attrPoints || 0;
      if (this.el.attrPoints) this.el.attrPoints.textContent = points;
      if (!this.el.attrList) return;
      this.el.attrList.innerHTML = '';

      for (const attr of list) {
        const value = p.attributes[attr.id] || 0;
        const card = document.createElement('div');
        card.className = 'attr-card' + (attr.id === this.primaryAttribute() ? ' favored' : '');
        card.style.setProperty('--attr-color', attr.color);

        let effects;
        if (attr.id === 'int') {
          const dmg = p.attributeDamage('mage');
          const cast = Math.round((1 - p.castCooldownMult()) * 100);
          effects = `
            <span class="attr-effect">${attr.damageLabel} <b>+${dmg}</b></span>
            <span class="attr-effect">Recarga da habilidade <b>-${cast}%</b></span>
          `;
        } else if (attr.id === 'dex') {
          const dmg = p.attributeDamage('archer');
          const cd = p.dodgeCooldownMax();
          effects = `
            <span class="attr-effect">${attr.damageLabel} <b>+${dmg}</b></span>
            <span class="attr-effect">Recarga da esquiva <b>${cd.toFixed(2)}s</b></span>
          `;
        } else {
          const dmg = p.attributeDamage('warrior');
          const hp = p.attributeHpBonus();
          effects = `
            <span class="attr-effect">${attr.damageLabel} <b>+${dmg}</b></span>
            <span class="attr-effect">Vida máxima <b>+${hp}</b></span>
          `;
        }

        card.innerHTML = `
          <div class="attr-emblem">${Icons.html(attr.icon)}</div>
          <div class="attr-info">
            <div class="attr-title">
              <b>${attr.name}</b><span class="attr-short">${attr.short}</span>
              ${attr.id === this.primaryAttribute() ? '<span class="attr-fav">Afinidade</span>' : ''}
            </div>
            <p class="attr-desc">${attr.desc}</p>
            <div class="attr-effects">${effects}</div>
          </div>
          <div class="attr-side">
            <span class="attr-value">${value}</span>
            <button class="attr-plus" data-attr="${attr.id}" ${points > 0 ? '' : 'disabled'}>+1</button>
          </div>
        `;
        const btn = card.querySelector('.attr-plus');
        btn.addEventListener('click', () => this.game.spendAttribute(attr.id));
        this.el.attrList.appendChild(card);
      }

      const note = $('#attr-note');
      if (note) {
        note.textContent = points > 0
          ? `Você tem ${points} ponto(s) para distribuir.`
          : 'Todos os pontos foram distribuídos. Suba de nível para ganhar mais.';
        note.classList.toggle('ready', points > 0);
      }
      const cont = $('#attr-continue');
      if (cont) cont.textContent = points > 0 ? 'Depois' : 'Continuar';
    },

    primaryAttribute() {
      const id = this.game.player && this.game.player.classId;
      return id === 'mage' ? 'int' : id === 'archer' ? 'dex' : 'str';
    },

    renderEquip(slot, el) {
      const p = this.game.player;
      const stack = p.equipment[slot];
      if (!stack) {
        el.innerHTML = '<span class="equip-empty">Vazio</span>';
        el.onclick = null;
        return;
      }
      const def = Items.get(stack.id);
      el.innerHTML = `<span class="icon" style="color:${def.color || '#cfc3ae'};width:24px;height:24px;display:grid;place-items:center">${Icons.html(def.icon)}</span><span class="item-name">${def.name}</span>`;
      el.querySelector('svg').style.width = '24px';
      el.querySelector('svg').style.height = '24px';
      el.onclick = () => this.game.unequip(slot);
      this.attachTooltip(el, def, 'Equipado — clique para remover');
    },

    /* ---------------- loja ---------------- */
    renderShop() {
      const p = this.game.player;
      if (!p) return;
      this.hideTooltip();
      this.tooltipSuppressed = true;
      const vendorNpc = this.game.activeVendor;
      const vendor = RPG.Shop.vendorFor(vendorNpc && vendorNpc.vendor);
      if (this.el.shopTitle) this.el.shopTitle.textContent = vendor.title;
      this.el.shopGold.textContent = RPG.Utils.fmt(p.gold);
      this.el.shopBuy.innerHTML = '';
      const stock = RPG.Shop.stockFor(p, vendor.id);

      for (const id of stock) {
        const def = Items.get(id);
        const row = document.createElement('div');
        row.className = 'shop-row';
        const canBuy = p.gold >= def.price && p.inventory.canAdd(id, 1);
        const stat = def.stats && def.stats.length ? def.stats.map((s) => `${s.label} ${s.value}`).join(' · ') : '';
        row.innerHTML = `
          <span class="icon" style="color:${def.color || '#c3b8a4'}">${Icons.html(def.icon)}</span>
          <span class="info"><span class="name">${def.name}</span><span class="sub">${stat}</span></span>
          <span class="price">${def.price}g</span>
          <button ${canBuy ? '' : 'disabled'} data-buy="${id}">Comprar</button>
        `;
        row.querySelector('button').addEventListener('click', (e) => {
          e.stopPropagation();
          this.game.buyItem(id);
        });
        this.attachTooltip(row, def, `Preço: ${def.price} de ouro`);
        this.el.shopBuy.appendChild(row);
      }
      if (!stock.length) {
        this.el.shopBuy.innerHTML = '<div class="shop-empty">Nada à venda para sua classe.</div>';
      }

      this.el.shopSell.innerHTML = '';
      let sold = 0;
      for (let i = 0; i < p.inventory.slots.length; i++) {
        const stack = p.inventory.slots[i];
        if (!stack) continue;
        const def = Items.get(stack.id);
        if (!def || def.type === 'quest') continue;
        sold++;
        const price = Items.sellPrice(def);
        const row = document.createElement('div');
        row.className = 'shop-row';
        row.innerHTML = `
          <span class="icon" style="color:${def.color || '#c3b8a4'}">${Icons.html(def.icon)}</span>
          <span class="info"><span class="name">${def.name}${stack.qty > 1 ? ` ×${stack.qty}` : ''}</span><span class="sub">${def.type === 'consumable' ? 'Consumível' : def.type === 'weapon' ? 'Arma' : 'Armadura'}</span></span>
          <span class="price">${price}g</span>
          <button data-sell="${i}">Vender</button>
        `;
        row.querySelector('button').addEventListener('click', (e) => {
          e.stopPropagation();
          this.game.sellItem(i);
        });
        this.attachTooltip(row, def, `Venda: ${price} de ouro`);
        this.el.shopSell.appendChild(row);
      }
      if (!sold) {
        this.el.shopSell.innerHTML = '<div class="shop-empty">Nada para vender.</div>';
      }
    },

    /* ---------------- tooltip ---------------- */
    attachTooltip(el, def, footer) {
      el.addEventListener('mouseenter', (e) => {
        if (this.tooltipSuppressed) return;
        this.showTooltip(this.itemTooltip(def, footer), e.clientX, e.clientY);
      });
      el.addEventListener('mousemove', (e) => {
        this.placeTooltip(e.clientX, e.clientY);
      });
      el.addEventListener('mouseleave', () => this.hideTooltip());
    },

    itemTooltip(def, footer) {
      const typeLabel = def.type === 'consumable' ? 'Consumível' : def.type === 'weapon' ? 'Arma' : 'Armadura';
      const stats = (def.stats || []).map((s) => `<div class="tt-stat"><span>${s.label}</span><b>${s.value}</b></div>`).join('');
      const req = def.class ? `<div class="tt-stat"><span>Classe</span><b>${RPG.Classes[def.class].name}</b></div>` : '';
      return `
        <h4>${def.name}</h4>
        <div class="tt-type">${typeLabel}</div>
        <div class="tt-desc">${def.desc}</div>
        ${stats}${req}
        ${footer ? `<div class="tt-foot">${footer}</div>` : ''}
      `;
    },

    showTooltip(html, x, y) {
      this.tooltipEl.innerHTML = html;
      this.tooltipEl.classList.remove('hidden');
      this.tooltipVisible = true;
      this.placeTooltip(x, y);
    },

    placeTooltip(x, y) {
      const w = 250;
      const h = this.tooltipEl.offsetHeight || 120;
      let px = x + 16;
      let py = y + 14;
      if (px + w > window.innerWidth - 8) px = x - w - 16;
      if (py + h > window.innerHeight - 8) py = window.innerHeight - h - 8;
      this.tooltipEl.style.left = Math.max(8, px) + 'px';
      this.tooltipEl.style.top = Math.max(8, py) + 'px';
    },

    hideTooltip() {
      this.tooltipVisible = false;
      this.tooltipEl.classList.add('hidden');
    },

    /* ---------------- molduras dos orbes ---------------- */
    buildOrbFrames() {
      const spikes = (id) => {
        let out = '';
        for (let i = 0; i < 12; i++) {
          const a = i * 30;
          const l = i % 2 ? 10 : 20;
          out += `<polygon transform="rotate(${a})" points="-9,-88 0,${-90 - l} 9,-88" fill="url(#metal-${id})" stroke="#2a1d0e" stroke-width="1"/>`;
        }
        return out;
      };
      const frame = (id, gem1, gem2, glow) => `
        <svg viewBox="-111 -111 222 222" aria-hidden="true">
          <defs>
            <linearGradient id="metal-${id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#f3d48b"/>
              <stop offset=".45" stop-color="#8d6a36"/>
              <stop offset="1" stop-color="#3a2810"/>
            </linearGradient>
            <radialGradient id="gem-${id}">
              <stop offset="0" stop-color="${gem1}"/>
              <stop offset="1" stop-color="${gem2}"/>
            </radialGradient>
          </defs>
          ${spikes(id)}
          <circle r="84" fill="none" stroke="url(#metal-${id})" stroke-width="12"/>
          <circle r="90.5" fill="none" stroke="#1a1209" stroke-width="2"/>
          <circle r="77.5" fill="none" stroke="#000" stroke-width="3" opacity=".7"/>
          <circle r="84" fill="none" stroke="${glow}" stroke-width="1.5" stroke-dasharray="2 9" opacity=".8"/>
          <g transform="translate(0,96)">
            <rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" fill="url(#metal-${id})" stroke="#1a1209"/>
            <circle r="6" fill="url(#gem-${id})" stroke="#000"/>
          </g>
        </svg>`;
      if (this.el.hpFrame) this.el.hpFrame.innerHTML = frame('hp', '#ff6a5a', '#6a0a10', '#ff8a6a');
      if (this.el.mpFrame) this.el.mpFrame.innerHTML = frame('mp', '#8ac4ff', '#0b2a6a', '#8ac4ff');
    },

    /* ---------------- HUD ---------------- */
    updateHud(force) {
      const p = this.game.player;
      if (!p || this.el.hud.classList.contains('hidden')) return;

      const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
      const mpPct = Math.max(0, Math.min(100, (p.mp / p.maxMp) * 100));
      const hpR = Math.round(hpPct * 10) / 10;
      const mpR = Math.round(mpPct * 10) / 10;
      const low = hpPct <= 25 && p.hp > 0;
      if (force || hpR !== this.cache.hpPct) {
        this.el.hpFill.style.height = hpR + '%';
        this.el.hud.style.setProperty('--life-fill', (hpPct / 100).toFixed(3));
        if (this.el.hpOrb) this.el.hpOrb.classList.toggle('low', low);
        if (this.el.lowlife) this.el.lowlife.classList.toggle('on', low);
        this.cache.hpPct = hpR;
      }
      if (force || mpR !== this.cache.mpPct) {
        this.el.mpFill.style.height = mpR + '%';
        this.el.hud.style.setProperty('--mana-fill', (mpPct / 100).toFixed(3));
        this.cache.mpPct = mpR;
      }

      const hpT = `${Math.ceil(p.hp)}/${p.maxHp}`;
      const mpT = `${Math.floor(p.mp)}/${p.maxMp}`;
      if (force || hpT !== this.cache.hpT) { this.el.hpText.textContent = hpT; this.cache.hpT = hpT; }
      if (force || mpT !== this.cache.mpT) { this.el.mpText.textContent = mpT; this.cache.mpT = mpT; }

      const goldT = RPG.Utils.fmt(p.gold);
      if (force || goldT !== this.cache.goldT) {
        this.el.gold.textContent = goldT;
        if (this.openPanel === 'shop') this.el.shopGold.textContent = goldT;
        if (this.openPanel === 'inventory') this.el.invGold.textContent = goldT;
        this.cache.goldT = goldT;
      }

      const lvlT = `Nível ${p.level}`;
      if (force || lvlT !== this.cache.lvlT) { this.el.charLevel.textContent = lvlT; this.cache.lvlT = lvlT; }

      const attrPts = p.attrPoints || 0;
      if (force || attrPts !== this.cache.attrPts) {
        if (this.el.attrBadge) {
          this.el.attrBadge.textContent = attrPts;
          this.el.attrBadge.classList.toggle('hidden', attrPts <= 0);
        }
        if (this.el.btnAttributes) this.el.btnAttributes.classList.toggle('has-points', attrPts > 0);
        this.cache.attrPts = attrPts;
      }

      const xpPct = Math.round((p.xp / p.xpNext) * 1000) / 10;
      if (force || xpPct !== this.cache.xpPct) {
        this.el.xpFill.style.width = Math.max(0, Math.min(100, xpPct)) + '%';
        this.cache.xpPct = xpPct;
      }
      const xpT = `${Math.floor(p.xp)} / ${p.xpNext} XP`;
      if (force || xpT !== this.cache.xpT) { this.el.xpText.textContent = xpT; this.cache.xpT = xpT; }

      const hpPot = p.countItem('potion_hp') + p.countItem('potion_hp_greater') + p.countItem('elixir_traveler');
      const mpPot = p.countItem('potion_mp') + p.countItem('potion_mp_greater') + p.countItem('elixir_traveler');
      if (force || hpPot !== this.cache.hpPot) {
        this.el.hpCount.textContent = hpPot;
        this.el.hpCount.classList.toggle('zero', hpPot === 0);
        this.cache.hpPot = hpPot;
      }
      if (force || mpPot !== this.cache.mpPot) {
        this.el.mpCount.textContent = mpPot;
        this.el.mpCount.classList.toggle('zero', mpPot === 0);
        this.cache.mpPot = mpPot;
      }

      const skill = p.def.skill;
      const cd = p.skillCooldown;
      if (cd > 0) {
        const pct = (cd / (p.stats.skillCooldown || skill.cooldown)) * 100;
        this.el.skillCd.style.setProperty('--cd', pct + '%');
        this.el.skillCdText.textContent = Math.ceil(cd);
        this.el.skillBtn.classList.remove('ready');
      } else {
        this.el.skillCd.style.setProperty('--cd', '0%');
        this.el.skillCdText.textContent = '';
        this.el.skillBtn.classList.add('ready');
      }
      this.el.skillBtn.classList.toggle('disabled', p.mp < p.skillManaCost());

      this.updateBossBar();
      this.updateStatuses();
    },

    updateBossBar() {
      const el = this.el.bossBar;
      if (!el) return;
      const boss = this.game.enemies && this.game.enemies.find((e) => e.isBoss && !e.dead);
      const show = !!boss && boss.aggro && this.game.state === 'playing';
      if (!show) {
        if (!el.classList.contains('hidden')) el.classList.add('hidden');
        this.cache.bossPct = null;
        return;
      }
      el.classList.remove('hidden');
      const pct = Math.max(0, Math.min(100, Math.round((boss.hp / boss.maxHp) * 1000) / 10));
      if (this.cache.bossPct !== pct) {
        this.el.bossFill.style.width = pct + '%';
        this.cache.bossPct = pct;
      }
      const phase = boss.phase || 1;
      if (this.cache.bossPhase !== phase) {
        this.el.bossPhase.textContent = phase === 3 ? 'Fase III — Fúria' : phase === 2 ? 'Fase II' : 'Fase I';
        el.classList.toggle('enraged', phase === 3);
        this.cache.bossPhase = phase;
      }
    },

    updateStatuses() {
      const el = this.el.statusEffects;
      if (!el) return;
      const p = this.game.player;
      const curse = p && p.statuses ? p.statuses.curse : 0;
      const slow = p && p.statuses ? p.statuses.slow : 0;
      const bless = p && p.blessing;
      const key = `${curse > 0 ? Math.ceil(curse) : 0}|${slow > 0 ? Math.ceil(slow) : 0}|${bless ? bless.id : ''}`;
      if (key === this.cache.statusKey) return;
      this.cache.statusKey = key;
      el.textContent = '';
      if (bless) {
        const pill = document.createElement('div');
        pill.className = 'status-pill blessing';
        pill.style.color = bless.color || '#e8cf8a';
        const dot = document.createElement('span');
        dot.className = 'dot';
        const label = document.createElement('span');
        label.textContent = `Bênção: ${bless.name}`;
        pill.append(dot, label);
        el.appendChild(pill);
      }
      if (curse > 0) {
        const pill = document.createElement('div');
        pill.className = 'status-pill curse';
        pill.innerHTML = '<span class="dot"></span>Maldição ' + Math.ceil(curse) + 's';
        el.appendChild(pill);
      }
      if (slow > 0) {
        const pill = document.createElement('div');
        pill.className = 'status-pill slow';
        pill.innerHTML = '<span class="dot"></span>Lento ' + Math.ceil(slow) + 's';
        el.appendChild(pill);
      }
    },

    /* ---------------- mensagens ---------------- */
    log(text, type) {
      const line = document.createElement('div');
      line.className = 'log-line' + (type ? ' ' + type : '');
      line.textContent = text;
      this.el.log.appendChild(line);
      while (this.el.log.children.length > 4) {
        this.el.log.firstElementChild.remove();
      }
      const timer = setTimeout(() => {
        line.classList.add('fade');
        setTimeout(() => line.remove(), 650);
      }, 7000);
      this.logTimers.push(timer);
    },

    toast(text) {
      this.el.toast.textContent = text;
      this.el.toast.classList.remove('hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.el.toast.classList.add('hidden'), 1900);
    },

    setHint(text) {
      if (text === this.lastHint) return;
      this.lastHint = text;
      if (!text) {
        this.el.hint.classList.add('hidden');
      } else {
        this.el.hint.textContent = text;
        this.el.hint.classList.remove('hidden');
      }
    },

    showZone(title) {
      this.el.zone.textContent = title;
      this.el.zone.classList.remove('show');
      void this.el.zone.offsetWidth;
      this.el.zone.classList.add('show');
      clearTimeout(this.zoneTimer);
      this.zoneTimer = setTimeout(() => this.el.zone.classList.remove('show'), 3400);
    },

    levelUp(level) {
      this.el.levelup.textContent = `NÍVEL ${level}`;
      this.el.levelup.classList.remove('show');
      void this.el.levelup.offsetWidth;
      this.el.levelup.classList.add('show');
      clearTimeout(this.levelTimer);
      this.levelTimer = setTimeout(() => this.el.levelup.classList.remove('show'), 2300);
    },

    flashDamage() {
      const el = this.el.damageFlash;
      el.classList.remove('active');
      void el.offsetWidth;
      el.classList.add('active');
      setTimeout(() => el.classList.remove('active'), 80);
    },

    setMuted(muted) {
      this.el.btnMute.textContent = muted ? '×' : '♪';
      this.el.btnMute.title = muted ? 'Som desligado' : 'Som ligado';
      this.el.btnMute.classList.toggle('off', muted);
    },

    /* ---------------- morte / transições ---------------- */
    showDeath() {
      this.closeAll();
      this.el.deathSub.textContent =
        `Você chegou ao nível ${this.game.player.level}. ` +
        'Mantém o ouro, o nível, os atributos e o equipamento; os itens soltos no inventário se perdem.';
      this.el.death.classList.remove('hidden');
      this.el.hud.classList.add('hidden');
    },

    hideDeath() {
      this.el.death.classList.add('hidden');
      this.el.hud.classList.remove('hidden');
    },

    fadeOut(cb) {
      this.el.fade.classList.add('active');
      setTimeout(() => { if (cb) cb(); }, 300);
    },

    fadeIn() {
      setTimeout(() => this.el.fade.classList.remove('active'), 40);
    }
  };

  RPG.UI = UI;
})(window.RPG = window.RPG || {});
