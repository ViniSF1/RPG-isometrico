(function (RPG) {
  'use strict';

  const Iso = RPG.Iso;

  const Input = {
    canvas: null,
    game: null,
    mouseX: 0,
    mouseY: 0,
    mouseWorld: { x: 0, y: 0 },
    inside: false,
    keysDown: new Set(),

    init(canvas, game) {
      this.canvas = canvas;
      this.game = game;
      this.keysDown.clear();

      canvas.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        this.mouseX = e.clientX - r.left;
        this.mouseY = e.clientY - r.top;
        this.inside = true;
        this.mouseWorld = game.camera.screenToWorld(this.mouseX, this.mouseY);
        this.refreshHover();
      });

      canvas.addEventListener('pointerleave', () => {
        this.inside = false;
        game.hover = null;
        if (game.updateHint) game.updateHint(null);
        canvas.style.cursor = 'default';
      });

      canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        RPG.Audio.ensure();
        if (!game.canAcceptInput()) return;
        const r = canvas.getBoundingClientRect();
        this.mouseX = e.clientX - r.left;
        this.mouseY = e.clientY - r.top;
        this.mouseWorld = game.camera.screenToWorld(this.mouseX, this.mouseY);

        if (e.button === 2) {
          game.castSkillAt({ x: this.mouseWorld.x, y: this.mouseWorld.y });
          return;
        }
        if (e.button !== 0) return;

        const hover = this.computeHover(game);
        if (hover) {
          if (hover.type === 'enemy') {
            game.selectTarget(hover.ref);
          } else if (hover.type === 'altar_crucifix') {
            game.requestAltar();
          } else if (hover.type === 'altar_locked') {
            game.requestAltarLocked();
          } else if (hover.type === 'altar_empty') {
            game.ui.toast('O crucifixo sagrado já foi recolhido deste altar.');
          } else if (hover.type === 'next_floor') {
            game.requestNextFloor(hover.ref);
          } else if (hover.type === 'shop') {
            game.requestShop(hover.ref);
          } else if (hover.type === 'talk') {
            game.requestTalk(hover.ref);
          } else if (hover.type === 'shrine') {
            game.requestShrine();
          } else if (hover.type === 'church') {
            game.requestChurch();
          } else if (hover.type === 'exit') {
            game.requestExit();
          } else if (hover.type === 'catacombs' || hover.type === 'return_church' ||
                     hover.type === 'crypt' || hover.type === 'return_catacombs' ||
                     hover.type === 'ossuary' || hover.type === 'return_crypt' ||
                     hover.type === 'throne' || hover.type === 'return_ossuary' ||
                     hover.type === 'bonevale' || hover.type === 'return_throne' ||
                     hover.type === 'abyss' || hover.type === 'return_bonevale') {
            game.enterPortal(hover.ref);
          } else if (hover.type === 'loot') {
            game.requestLoot(hover.ref);
          }
          return;
        }
        if (game.controlMode !== 'keyboard') {
          game.player.moveTo(game.map, this.mouseWorld.x, this.mouseWorld.y);
          RPG.Audio.play('click');
        }
      });

      canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      window.addEventListener('keydown', (e) => {
        this.keysDown.add(e.code);

        const playing = game.state === 'playing' && game.player && !game.player.dead && !game.transitioning;

        // Previne rolagem de tela pelas setas ou espaço durante o jogo
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          if (playing) {
            e.preventDefault();
          }
        }

        if (e.repeat) return;
        const k = e.code;
        if (k === 'Escape') {
          if (game.ui && game.ui.modalOpen()) game.ui.closeAll();
          else if (game.state === 'playing') game.ui.togglePause();
          return;
        }
        if (k === 'KeyP') {
          if (game.state === 'playing' && game.ui && !game.ui.modalOpen()) {
            game.ui.togglePause();
            e.preventDefault();
          }
          return;
        }

        if (k === 'KeyI') {
          if (playing) {
            game.ui.toggleInventory();
            e.preventDefault();
          }
          return;
        }
        if (k === 'KeyK') {
          if (playing) {
            game.ui.toggleAttributes();
            e.preventDefault();
          }
          return;
        }
        if (k === 'KeyH') {
          if (playing) {
            game.ui.toggleHelp();
            e.preventDefault();
          }
          return;
        }
        if (k === 'KeyC') {
          if (playing) {
            game.cycleControlMode();
            e.preventDefault();
          }
          return;
        }
        if (k === 'KeyE') {
          if (playing && game.canAcceptInput()) {
            game.interactNearby();
            e.preventDefault();
          }
          return;
        }
        if (k === 'Space') {
          if (playing && game.canAcceptInput()) {
            game.dodge();
            e.preventDefault();
          }
          return;
        }

        if (!game.canAcceptInput()) return;

        if (k === 'KeyQ') {
          game.castSkillAt(this.inside ? this.mouseWorld : null);
          e.preventDefault();
        } else if (k === 'Digit1') {
          game.usePotion('potion_hp');
        } else if (k === 'Digit2') {
          game.usePotion('potion_mp');
        } else if (k === 'KeyM') {
          game.toggleMute();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keysDown.delete(e.code);
      });

      window.addEventListener('blur', () => {
        this.keysDown.clear();
      });
    },

    getMovementVector() {
      if (!this.game || this.game.controlMode === 'mouse') return null;

      let sx = 0;
      let sy = 0;

      if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) sy -= 1;
      if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) sy += 1;
      if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) sx -= 1;
      if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) sx += 1;

      if (sx === 0 && sy === 0) return null;

      const world = Iso.toWorld(sx, sy);
      return RPG.Utils.normalize(world.x, world.y);
    },

    update(game) {
      if (!this.inside) return;
      this.mouseWorld = game.camera.screenToWorld(this.mouseX, this.mouseY);
      this.refreshHover();
    },

    refreshHover() {
      const game = this.game;
      if (!game || !game.map || game.state !== 'playing' || !game.canAcceptInput()) {
        if (game) {
          game.hover = null;
          if (game.updateHint) game.updateHint(null);
        }
        this.canvas.style.cursor = 'default';
        return;
      }
      const hover = this.computeHover(game);
      game.hover = hover;
      this.canvas.style.cursor = hover ? 'pointer' : 'default';
      game.updateHint(hover);
    },

    computeHover(game) {
      if (!game.map || !game.player) return null;
      const sx = this.mouseX;
      const sy = this.mouseY;

      // 1. inimigos
      let best = null;
      let bestD = 30 * 30;
      for (const e of game.enemies) {
        if (e.dead) continue;
        const p = game.camera.worldToScreen(e.x, e.y);
        const d2 = (sx - p.x) ** 2 + (sy - (p.y - 18)) ** 2;
        if (d2 < bestD) {
          bestD = d2;
          best = { type: 'enemy', label: e.name, ref: e, x: p.x, y: p.y - 58 };
        }
      }
      if (best) return best;

      // 2. vendedores e moradores
      for (const npc of game.map.npcs) {
        const isMerchant = npc.type === 'merchant';
        const isCitizen = npc.type === 'citizen';
        if (!isMerchant && !isCitizen) continue;
        const p = game.camera.worldToScreen(npc.x, npc.y);
        const d2 = (sx - p.x) ** 2 + (sy - (p.y - 22)) ** 2;
        if (d2 < 32 * 32) {
          return {
            type: isMerchant ? 'shop' : 'talk',
            label: npc.name || (isMerchant ? 'Mercador' : 'Morador'),
            ref: npc,
            x: p.x,
            y: p.y - 64
          };
        }
      }

      // 2a. santuário da vila
      const shrine = game.map.props.find((pr) => pr.type === 'shrine');
      if (shrine) {
        const s = game.camera.worldToScreen(shrine.x + 0.5, shrine.y + 0.5);
        const d2 = (sx - s.x) ** 2 + (sy - (s.y - 16)) ** 2;
        if (d2 < 55 * 55) {
          const has = game.player && game.player.blessing;
          return {
            type: 'shrine',
            label: has
              ? `Santuário — Trocar bênção (${game.shrineCost} de ouro)`
              : `Santuário — Bênção aleatória (${game.shrineCost} de ouro)`,
            ref: shrine,
            x: s.x,
            y: s.y - 72
          };
        }
      }

      // 2b. altar da igreja
      if (game.mapId === 'church') {
        const alt = game.map.props.find((pr) => pr.type === 'altar');
        if (alt) {
          const s = game.camera.worldToScreen(alt.x + (alt.w || 4) / 2, alt.y + (alt.h || 2) / 2);
          const d2 = (sx - s.x) ** 2 + (sy - (s.y - 14)) ** 2;
          if (d2 < 60 * 60) {
            if (!game.churchCleared) {
              return {
                type: 'altar_locked',
                label: 'Altar Sagrado — Derrote os esqueletos primeiro',
                ref: alt,
                x: s.x,
                y: s.y - 68
              };
            } else if (!game.hasCrucifix) {
              return {
                type: 'altar_crucifix',
                label: 'Pegar o Crucifixo Sagrado no Altar',
                ref: alt,
                x: s.x,
                y: s.y - 68
              };
            } else {
              return {
                type: 'altar_empty',
                label: 'Altar Sagrado',
                ref: alt,
                x: s.x,
                y: s.y - 68
              };
            }
          }
        }
      }

      // 3. itens no chão
      for (const drop of game.drops) {
        if (drop.picked) continue;
        const p = game.camera.worldToScreen(drop.x, drop.y);
        const d2 = (sx - p.x) ** 2 + (sy - (p.y - 10)) ** 2;
        if (d2 < 24 * 24) {
          const def = drop.kind === 'gold' ? null : RPG.Items.get(drop.itemId);
          return {
            type: 'loot',
            label: drop.kind === 'gold' ? `${drop.amount} de ouro` : `Pegar: ${def ? def.name : 'item'}`,
            ref: drop,
            x: p.x,
            y: p.y - 44
          };
        }
      }

      // 4. portais
      const w = game.camera.screenToWorld(sx, sy);
      for (const p of game.map.portals) {
        const cx = p.x + (p.w || 1) / 2;
        const cy = p.y + (p.h || 1) / 2;
        const rad = Math.max(p.w || 1, p.h || 1) * 0.72 + 0.35;
        if (Math.hypot(w.x - cx, w.y - cy) <= rad) {
          return {
            type: p.type, label: p.label, ref: p,
            x: game.camera.worldToScreen(cx, cy).x,
            y: game.camera.worldToScreen(cx, cy).y - 58
          };
        }
      }

      // 5. prédios (inclui telhado)
      const b = this.buildingAtScreen(game, sx, sy);
      if (b && b.type === 'church') {
        return {
          type: 'church',
          label: 'Igreja — entrar',
          ref: b,
          x: sx, y: sy - 24
        };
      }

      // escadas
      if (game.stairs && game.stairs.length) {
        for (const st of game.stairs) {
          const sw = st.w || 1;
          const sh = st.h || 1;
          const nx = Math.max(st.x, Math.min(st.x + sw, w.x));
          const ny = Math.max(st.y, Math.min(st.y + sh, w.y));
          if (Math.hypot(w.x - nx, w.y - ny) <= 0.85) {
            const cx = st.x + sw / 2;
            const cy = st.y + sh / 2;
            const s = game.camera.worldToScreen(cx, cy);
            return { type: 'next_floor', label: st.label, ref: st, x: s.x, y: s.y - 24 };
          }
        }
      }

      return null;
    },

    buildingAtScreen(game, sx, sy) {
      let found = null;
      let best = Infinity;
      for (const b of game.map.buildings) {
        const pts = [
          RPG.Iso.corner(b.x, b.y),
          RPG.Iso.corner(b.x + b.w, b.y),
          RPG.Iso.corner(b.x + b.w, b.y + b.h),
          RPG.Iso.corner(b.x, b.y + b.h)
        ].map((p) => ({ x: p.x - game.camera.x, y: p.y - game.camera.y }));
        const minX = Math.min(...pts.map((p) => p.x)) - 12;
        const maxX = Math.max(...pts.map((p) => p.x)) + 12;
        const minY = Math.min(...pts.map((p) => p.y)) - 200;
        const maxY = Math.max(...pts.map((p) => p.y)) + 8;
        if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
          const cx = (minX + maxX) / 2;
          const cy = (minY + maxY) / 2;
          const d = (sx - cx) ** 2 + (sy - cy) ** 2;
          if (d < best) {
            best = d;
            found = b;
          }
        }
      }
      return found;
    }
  };

  RPG.Input = Input;
})(window.RPG = window.RPG || {});
