(function (RPG) {
  'use strict';

  const H = RPG.Render.H;
  const World = RPG.Render.World;
  const Actors = RPG.Render.Actors;
  const C = RPG.Config;
  const TW = C.TILE_W;

  const Renderer = {
    canvas: null,
    ctx: null,
    game: null,
    dpr: 1,
    w: 0,
    h: 0,
    ground: null,
    lightCanvas: null,
    lightCtx: null,

    init(canvas, game) {
      this.canvas = canvas;
      this.game = game;
      this.ctx = canvas.getContext('2d');
      this.lightCanvas = document.createElement('canvas');
      this.lightCtx = this.lightCanvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
    },

    resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.lightCanvas.width = Math.round(w * dpr);
      this.lightCanvas.height = Math.round(h * dpr);
      if (this.game && this.game.camera) this.game.camera.resize(w, h);
    },

    setMap(map) {
      this.ground = World.buildGround(map);
    },

    render() {
      const game = this.game;
      const map = game.map;
      const player = game.player;
      if (!map || !player || !this.ground) return;

      const ctx = this.ctx;
      const cam = game.camera;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.fillStyle = map.bg || '#07070a';
      ctx.fillRect(0, 0, this.w, this.h);

      const shake = game.shakeMag || 0;
      const shx = shake ? (Math.random() - 0.5) * shake * 2 : 0;
      const shy = shake ? (Math.random() - 0.5) * shake * 2 : 0;
      const view = { x: cam.x - shx, y: cam.y - shy };
      const time = game.time;

      ctx.drawImage(this.ground.canvas, this.ground.origin.x - view.x, this.ground.origin.y - view.y);

      // Prédios ficam atrás dos atores: todas as áreas bloqueadas impedem
      // que o jogador ande atrás deles, então isso evita oclusões estranhas.
      for (const b of map.buildings) {
        World.drawBuilding(ctx, view, b, time);
      }

      const items = [];

      if (game.stairs && game.stairs.length) {
        for (const st of game.stairs) {
          items.push({
            d: st.x + (st.w || 2) - 1 + st.y + (st.h || 1) - 1 + 0.2,
            draw: () => Actors.drawProp(ctx, view, {
              type: 'stairwell',
              dir: 'down',
              x: st.x,
              y: st.y,
              w: st.w || 2,
              h: st.h || 3
            }, time)
          });
        }
      }

      for (const w of map.walls) {
        items.push({
          d: w.x + w.y + 0.1,
          draw: () => World.drawWall(ctx, view, w, map)
        });
      }

      for (const p of map.props) {
        if (p.type === 'pew' && p.w > 1) {
          for (let c = 0; c < p.w; c++) {
            items.push({
              d: p.x + c + p.y + (p.h || 1) - 1 + 0.2,
              draw: () => Actors.drawProp(ctx, view, { ...p, x: p.x + c, w: 1, fullW: p.w, seg: c }, time)
            });
          }
        } else {
          items.push({
            // placas de armadilha são decalques de chão: desenham embaixo de tudo
            d: p.type === 'trap_arrow' ? -1000 : Actors.propDepth(p),
            draw: () => Actors.drawProp(ctx, view, p, time)
          });
        }
      }

      for (const l of map.lights) {
        if (l.type !== 'sconce') continue;
        items.push({
          d: l.x + l.y + 0.5,
          draw: () => Actors.drawSconce(ctx, view, l, time)
        });
      }

      for (const npc of map.npcs) {
        items.push({
          d: npc.x + npc.y + 0.07,
          draw: () => Actors.drawVendor(ctx, view, npc, player, time)
        });
      }

      for (const e of game.enemies) {
        if (e.dead) continue;
        items.push({
          d: e.x + e.y + 0.05,
          draw: () => Actors.drawEnemy(ctx, view, e, time)
        });
      }

      for (const d of game.drops) {
        items.push({
          d: d.x + d.y + 0.03,
          draw: () => Actors.drawDrop(ctx, view, d, time)
        });
      }

      items.push({
        d: player.x + player.y + 0.06,
        draw: () => Actors.drawPlayer(ctx, view, player, time)
      });

      for (const pr of game.projectiles) {
        items.push({
          d: pr.x + pr.y + 0.12,
          draw: () => Actors.drawProjectile(ctx, view, pr)
        });
      }

      items.sort((a, b) => a.d - b.d);
      for (const it of items) it.draw();

      this.drawGlow(ctx, view, game, time);
      this.drawDarkness(ctx, view, game, time);

      // efeitos por cima da escuridão
      for (const fx of game.effects) Actors.drawEffect(ctx, view, fx);

      // alvo selecionado
      if (player.target && !player.target.dead) {
        const t = player.target;
        const s = H.screen(t.x, t.y, view);
        const pulse = 0.55 + Math.sin(game.time * 6) * 0.2;
        ctx.save();
        ctx.strokeStyle = `rgba(200,70,70,${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, 21, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,140,120,${pulse * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, 25, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      this.drawEnemyBars(ctx, view, game);
      this.drawParticles(ctx, view, game);
      this.drawFloaters(ctx, view, game);
      this.drawMarkers(ctx, view, game, time);
      this.drawHover(ctx, view, game);
    },

    lightOffset(type) {
      switch (type) {
        case 'lamp': return 50;
        case 'sconce': return 54;
        case 'window': return 32;
        case 'churchdoor': return 30;
        case 'well': return 16;
        case 'altar': return 28;
        case 'exit': return 10;
        case 'forge': return 30;
        case 'witch': return 40;
        case 'campfire': return 12;
        case 'shrine': return 44;
        default: return 24;
      }
    },

    drawGlow(ctx, view, game, time) {
      const map = game.map;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const l of map.lights) {
        const s = H.screen(l.x, l.y, view);
        const y = s.y - this.lightOffset(l.type);
        const flick = 1 + Math.sin(time * 7 + (l.seed || 0)) * 0.05;
        const r = l.r * TW * 0.72 * flick;
        const g = ctx.createRadialGradient(s.x, y, 0, s.x, y, r);
        g.addColorStop(0, H.rgba(l.color, 0.14));
        g.addColorStop(0.5, H.rgba(l.color, 0.06));
        g.addColorStop(1, H.rgba(l.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    drawDarkness(ctx, view, game, time) {
      const map = game.map;
      const darkness = map.darkness || 0;
      if (darkness <= 0.01) return;

      const lc = this.lightCtx;
      const dpr = this.dpr;
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.clearRect(0, 0, this.w, this.h);
      lc.fillStyle = `rgba(3,4,10,${darkness})`;
      lc.fillRect(0, 0, this.w, this.h);
      lc.globalCompositeOperation = 'destination-out';

      const cut = (sx, sy, r, alpha) => {
        const g = lc.createRadialGradient(sx, sy, 0, sx, sy, r);
        g.addColorStop(0, `rgba(0,0,0,${alpha})`);
        g.addColorStop(0.55, `rgba(0,0,0,${alpha * 0.62})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lc.fillStyle = g;
        lc.beginPath();
        lc.arc(sx, sy, r, 0, Math.PI * 2);
        lc.fill();
      };

      const p = H.screen(game.player.x, game.player.y, view);
      cut(p.x, p.y - 18, map.playerLight * TW * 0.62, 1);

      for (const l of map.lights) {
        const s = H.screen(l.x, l.y, view);
        const y = s.y - this.lightOffset(l.type);
        const flick = 1 + Math.sin(time * 7 + (l.seed || 0)) * 0.06;
        cut(s.x, y, l.r * TW * 0.68 * flick, 0.97);
      }

      lc.globalCompositeOperation = 'source-over';
      ctx.drawImage(this.lightCanvas, 0, 0, this.w, this.h);
    },

    drawEnemyBars(ctx, view, game) {
      for (const e of game.enemies) {
        if (e.dead || e.isDummy) continue;
        const hovered = game.hover && game.hover.ref === e;
        if (!(e.hp < e.maxHp || e.aggro || hovered)) continue;
        const s = H.screen(e.x, e.y, view);
        const bw = 44;
        const bh = 4;
        const x = s.x - bw / 2;
        const y = s.y - 62;
        ctx.fillStyle = 'rgba(5,4,8,.75)';
        ctx.fillRect(x - 1, y - 1, bw + 2, bh + 2);
        ctx.fillStyle = '#8e242c';
        ctx.fillRect(x, y, bw * Math.max(0, e.hp / e.maxHp), bh);
        ctx.fillStyle = 'rgba(255,255,255,.14)';
        ctx.fillRect(x, y, bw, 1);
      }
    },

    drawParticles(ctx, view, game) {
      ctx.save();
      for (const p of game.particles) {
        const a = Math.max(0, p.life / p.maxLife);
        if (a <= 0) continue;
        const s = H.screen(p.x, p.y, view);
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = p.glow ? 'lighter' : 'source-over';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y - p.z, Math.max(0.5, p.size * (0.4 + a * 0.6)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    drawFloaters(ctx, view, game) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const f of game.floaters) {
        const a = Math.max(0, f.life / f.maxLife);
        if (a <= 0) continue;
        const s = H.screen(f.x, f.y, view);
        ctx.globalAlpha = a;
        ctx.font = `700 ${f.size || 14}px "Segoe UI", sans-serif`;
        ctx.strokeStyle = 'rgba(0,0,0,.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(f.text, s.x, s.y - f.z);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, s.x, s.y - f.z);
      }
      ctx.restore();
    },

    drawMarkers(ctx, view, game, time) {
      const player = game.player;
      const pulse = 1 + Math.sin(time * 3.4) * 0.08;
      const drawDiamond = (x, y, color, glyph) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 22);
        g.addColorStop(0, H.rgba(color, 0.25));
        g.addColorStop(1, H.rgba(color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = H.rgba(color, 0.85);
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.fillStyle = H.rgba(color, 0.14);
        ctx.fillRect(-7, -7, 14, 14);
        ctx.rotate(-Math.PI / 4);
        if (glyph === 'coin') {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.5)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (glyph === 'hammer') {
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-1, 5);
          ctx.lineTo(2, -4);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.fillRect(-4, -6, 8, 4);
        } else if (glyph === 'potion') {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-2, -6);
          ctx.lineTo(-2, -3);
          ctx.lineTo(-4, 2);
          ctx.quadraticCurveTo(0, 7, 4, 2);
          ctx.lineTo(2, -3);
          ctx.lineTo(2, -6);
          ctx.stroke();
          ctx.fillStyle = H.rgba(color, 0.55);
          ctx.beginPath();
          ctx.arc(0, 2, 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (glyph === 'bow') {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(-1, 0, 6, -Math.PI * 0.42, Math.PI * 0.42);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-3, -5.3);
          ctx.lineTo(-3, 5.3);
          ctx.stroke();
        } else {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-3, 4);
          ctx.lineTo(-3, -2);
          ctx.quadraticCurveTo(0, -6, 3, -2);
          ctx.lineTo(3, 4);
          ctx.stroke();
        }
        ctx.restore();
      };

      for (const portal of game.map.portals) {
        // Portais com escadaria própria já são visíveis no chão.
        if (portal.type === 'exit' || portal.type === 'return_church') continue;
        const cx = portal.x + (portal.w || 1) / 2;
        const cy = portal.y + (portal.h || 1) / 2;
        if (Math.hypot(player.x - cx, player.y - cy) > 8) continue;
        const s = H.screen(cx, cy, view);
        const color = portal.type === 'exit' ? '#9fb8e8' : '#e2c68f';
        drawDiamond(s.x, s.y - (portal.type === 'exit' ? 48 : 72), color, 'door');
      }

      for (const npc of game.map.npcs) {
        if (npc.type !== 'merchant') continue;
        if (Math.hypot(player.x - npc.x, player.y - npc.y) > 9) continue;
        const vendor = RPG.Shop.vendorFor(npc.vendor);
        const s = H.screen(npc.x, npc.y, view);
        drawDiamond(s.x, s.y - 78, vendor.color, vendor.glyph);
      }
    },

    hoverPosition(game, hover) {
      if (!hover) return null;
      if (hover.type === 'enemy' && hover.ref) {
        const s = H.screen(hover.ref.x, hover.ref.y, { x: game.camera.x, y: game.camera.y });
        return { x: s.x, y: s.y - 62 };
      }
      if (hover.type === 'shop' && hover.ref) {
        const s = H.screen(hover.ref.x, hover.ref.y, { x: game.camera.x, y: game.camera.y });
        return { x: s.x, y: s.y - 82 };
      }
      return { x: hover.x, y: hover.y };
    },

    drawHover(ctx, view, game) {
      const hover = game.hover;
      if (!hover) return;
      let label = hover.label;
      if (hover.type === 'enemy' && hover.ref) {
        label = `${hover.ref.name} · Nv ${hover.ref.level}  ${Math.ceil(hover.ref.hp)}/${hover.ref.maxHp}`;
      }
      ctx.save();
      ctx.font = '600 12px "Segoe UI", sans-serif';
      const tw = ctx.measureText(label).width;
      const w = tw + 22;
      const h = 25;
      let x = hover.x - w / 2;
      let y = hover.y - h;
      x = Math.max(8, Math.min(this.w - w - 8, x));
      y = Math.max(8, Math.min(this.h - h - 8, y));
      H.roundRect(ctx, x, y, w, h, 3);
      ctx.fillStyle = 'rgba(8,7,11,.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,168,106,.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#e2d5bd';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
      // seta
      ctx.beginPath();
      ctx.moveTo(hover.x - 4, y + h);
      ctx.lineTo(hover.x + 4, y + h);
      ctx.lineTo(hover.x, y + h + 5);
      ctx.closePath();
      ctx.fillStyle = 'rgba(8,7,11,.9)';
      ctx.fill();
      ctx.restore();
    }
  };

  RPG.Renderer = Renderer;
})(window.RPG = window.RPG || {});
