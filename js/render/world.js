(function (RPG) {
  'use strict';

  const H = RPG.Render.H;
  const Iso = RPG.Iso;
  const U = RPG.Utils;
  const C = RPG.Config;
  const TW = C.TILE_W;
  const TH = C.TILE_H;
  const G = RPG.Maps.GROUND;

  function up(p, h) { return { x: p.x, y: p.y - h }; }
  function norm(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l };
  }

  /* ============================================================
     CHÃO PRÉ-RENDERIZADO
     ============================================================ */
  function buildGround(map) {
    const pad = 56;
    const minX = -(map.h * TW) / 2 - pad;
    const maxX = (map.w * TW) / 2 + pad;
    const minY = -pad;
    const maxY = ((map.w + map.h) * TH) / 2 + pad;

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(maxX - minX);
    canvas.height = Math.ceil(maxY - minY);
    const ctx = canvas.getContext('2d');
    const origin = { x: minX, y: minY };

    const tileAt = (x, y) => {
      if (x < 0 || y < 0 || x >= map.w || y >= map.h) return -1;
      return map.ground[y * map.w + x];
    };

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const code = map.ground[y * map.w + x];
        const p = Iso.toScreen(x + 0.5, y + 0.5);
        const cx = p.x - origin.x;
        const cy = p.y - origin.y;
        const h = U.hash2(x, y, 17);
        let fill;
        if (code === G.GRASS) fill = `hsl(96, 13%, ${18 + h * 5}%)`;
        else if (code === G.DIRT) fill = `hsl(30, 16%, ${23 + h * 4}%)`;
        else if (code === G.STONE) fill = `hsl(225, 7%, ${26 + h * 4}%)`;
        else if (code === G.CARPET) fill = `hsl(351, 27%, ${17 + h * 3}%)`;
        else fill = `hsl(235, 9%, ${14 + h * 4}%)`;

        const pts = H.diamond(cx, cy, TW / 2, TH / 2);
        H.poly(ctx, pts, fill);

        // textura
        if (code === G.GRASS) {
          ctx.strokeStyle = `rgba(40,60,35,${0.18 + h * 0.12})`;
          ctx.lineWidth = 1;
          for (let i = 0; i < 2; i++) {
            const hh = U.hash2(x, y, 30 + i);
            const bx = cx + (hh - 0.5) * 34;
            const by = cy + (U.hash2(x, y, 50 + i) - 0.5) * 14;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + (hh - 0.5) * 3, by - 3 - hh * 3);
            ctx.stroke();
          }
          if (h > 0.93) {
            ctx.fillStyle = h > 0.965 ? 'rgba(190,180,120,.5)' : 'rgba(150,160,110,.35)';
            ctx.beginPath();
            ctx.arc(cx + (h - 0.5) * 30, cy + 2, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (code === G.DIRT) {
          ctx.fillStyle = `rgba(30,22,14,${0.16 + h * 0.12})`;
          ctx.beginPath();
          ctx.ellipse(cx + (h - 0.5) * 30, cy + (U.hash2(x, y, 8) - 0.5) * 12, 2.2, 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
          if (h > 0.75) {
            ctx.fillStyle = 'rgba(120,105,80,.28)';
            ctx.beginPath();
            ctx.arc(cx + (h - 0.5) * 36, cy + 3, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (code === G.STONE) {
          ctx.strokeStyle = 'rgba(0,0,0,.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - 22, cy - 3);
          ctx.lineTo(cx, cy + 8);
          ctx.lineTo(cx + 22, cy - 3);
          ctx.stroke();
          if (h > 0.82) {
            ctx.strokeStyle = 'rgba(0,0,0,.22)';
            ctx.beginPath();
            ctx.moveTo(cx - 10, cy - 2);
            ctx.lineTo(cx + 3, cy + 5);
            ctx.lineTo(cx + 8, cy + 3);
            ctx.stroke();
          }
        } else if (code === G.CARPET) {
          if (h > 0.55) {
            ctx.fillStyle = 'rgba(190,150,85,.16)';
            ctx.beginPath();
            ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.strokeStyle = `rgba(0,0,0,${0.2 + h * 0.15})`;
          ctx.lineWidth = 1;
          if (h > 0.55) {
            ctx.beginPath();
            ctx.moveTo(cx - 14 + h * 10, cy - 4);
            ctx.lineTo(cx + 2, cy + 3);
            ctx.lineTo(cx + 12, cy - 1);
            ctx.stroke();
          }
          if (h > 0.9) {
            ctx.fillStyle = 'rgba(90,90,100,.25)';
            ctx.beginPath();
            ctx.arc(cx + 8, cy + 4, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // bordas entre terrenos
        const nb = [
          { dx: 0, dy: -1, a: { x: cx, y: cy - TH / 2 }, b: { x: cx + TW / 2, y: cy } },
          { dx: 1, dy: 0, a: { x: cx + TW / 2, y: cy }, b: { x: cx, y: cy + TH / 2 } },
          { dx: 0, dy: 1, a: { x: cx, y: cy + TH / 2 }, b: { x: cx - TW / 2, y: cy } },
          { dx: -1, dy: 0, a: { x: cx - TW / 2, y: cy }, b: { x: cx, y: cy - TH / 2 } }
        ];
        for (const n of nb) {
          const other = tileAt(x + n.dx, y + n.dy);
          if (other === code || other === -1) continue;
          if (code === G.CARPET) {
            ctx.strokeStyle = 'rgba(201,168,106,.38)';
            ctx.lineWidth = 1.5;
          } else if (other === G.CARPET) {
            ctx.strokeStyle = 'rgba(0,0,0,.28)';
            ctx.lineWidth = 1;
          } else {
            ctx.strokeStyle = 'rgba(0,0,0,.14)';
            ctx.lineWidth = 1;
          }
          ctx.beginPath();
          ctx.moveTo(n.a.x, n.a.y);
          ctx.lineTo(n.b.x, n.b.y);
          ctx.stroke();
        }
      }
    }

    // sombra dos prédios
    for (const b of map.buildings) {
      const pts = [
        H.cornerScreen(b.x, b.y, origin),
        H.cornerScreen(b.x + b.w, b.y, origin),
        H.cornerScreen(b.x + b.w, b.y + b.h, origin),
        H.cornerScreen(b.x, b.y + b.h, origin)
      ].map((p) => ({ x: p.x + 6, y: p.y + 8 }));
      H.poly(ctx, pts, 'rgba(0,0,0,.3)');
    }

    // degraus nas portas (alinhados à face onde a porta é desenhada)
    for (const b of map.buildings) {
      const door = b.door || {};
      const t = door.t != null ? door.t : 0.5;
      const south = door.face === 'sw';
      // Centro do tile imediatamente à frente da porta, alinhado ao grid.
      const dx = south
        ? b.x + Math.floor(b.w * t) + 0.5
        : b.x + b.w + 0.5;
      const dy = south
        ? b.y + b.h + 0.5
        : b.y + Math.floor(b.h * t) + 0.5;
      const n = b.type === 'church' ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const p = Iso.toScreen(dx, dy + (south ? i : 0));
        const cx = p.x - origin.x;
        const cy = p.y - origin.y;
        const pts = H.diamond(cx, cy, TW / 2 - 3, TH / 2 - 2);
        H.poly(ctx, pts, i === 0 ? 'rgba(96,92,86,.92)' : 'rgba(78,76,72,.92)', 'rgba(0,0,0,.3)', 1);
      }
    }

    return { canvas, origin };
  }

  /* ============================================================
     PORTAS / JANELAS
     ============================================================ */
  function drawDoor(ctx, A, B, t, width, height, isChurch) {
    const p = H.lerpPt(A, B, t);
    const dir = norm(A, B);
    const half = width / 2;
    const bl = { x: p.x - dir.x * half, y: p.y - dir.y * half };
    const br = { x: p.x + dir.x * half, y: p.y + dir.y * half };
    const arch = width * 0.38;
    const topY = p.y - height;
    const tl = { x: bl.x, y: topY + arch };
    const tr = { x: br.x, y: topY + arch };

    const path = () => {
      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(tr.x, tr.y);
      ctx.quadraticCurveTo(p.x, topY - arch * 0.5, tl.x, tl.y);
      ctx.closePath();
    };

    // moldura de pedra
    ctx.save();
    ctx.translate(0, 0);
    const frameHalf = half + 5;
    const fbl = { x: p.x - dir.x * frameHalf, y: p.y - dir.y * frameHalf };
    const fbr = { x: p.x + dir.x * frameHalf, y: p.y + dir.y * frameHalf };
    const fTop = topY - 3;
    ctx.beginPath();
    ctx.moveTo(fbl.x, fbl.y);
    ctx.lineTo(fbr.x, fbr.y);
    ctx.lineTo(fbr.x, fTop + arch);
    ctx.quadraticCurveTo(p.x, fTop - arch * 0.6, fbl.x, fTop + arch);
    ctx.closePath();
    ctx.fillStyle = isChurch ? '#6b6a70' : '#57483a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.stroke();

    path();
    const grad = ctx.createLinearGradient(p.x, p.y - height, p.x, p.y);
    grad.addColorStop(0, isChurch ? '#241b17' : '#2c2017');
    grad.addColorStop(1, isChurch ? '#120d0b' : '#19110c');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // tábuas e ferragens
    ctx.save();
    path();
    ctx.clip();
    ctx.strokeStyle = 'rgba(90,65,42,.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const q = H.lerpPt(bl, br, i / 4);
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.lineTo(q.x, topY - 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(20,20,22,.65)';
    ctx.lineWidth = 2;
    [0.35, 0.68].forEach((f) => {
      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y - height * f);
      ctx.lineTo(br.x, br.y - height * f);
      ctx.stroke();
    });
    if (isChurch) {
      ctx.strokeStyle = 'rgba(160,140,90,.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, topY + 4);
      ctx.stroke();
    }
    ctx.restore();

    // fresta de luz
    if (isChurch) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p.x, p.y - 2, 0, p.x, p.y - 2, 28);
      g.addColorStop(0, 'rgba(255,190,100,.18)');
      g.addColorStop(1, 'rgba(255,190,100,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 2, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawWindow(ctx, A, B, t, bottomUp, width, height, warm) {
    const p = H.lerpPt(A, B, t);
    const dir = norm(A, B);
    const half = width / 2;
    const baseY = p.y - bottomUp;
    const bl = { x: p.x - dir.x * half, y: baseY - dir.y * half };
    const br = { x: p.x + dir.x * half, y: baseY + dir.y * half };
    const top = baseY - height;
    const arch = width * 0.4;

    ctx.beginPath();
    ctx.moveTo(bl.x, bl.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(br.x, top + arch);
    ctx.quadraticCurveTo(p.x, top - arch * 0.35, bl.x, top + arch);
    ctx.closePath();
    ctx.fillStyle = warm ? '#d8a45e' : '#26364e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,14,18,.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // caixilho
    ctx.strokeStyle = 'rgba(25,20,18,.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(p.x, baseY - 2);
    ctx.lineTo(p.x, top + 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bl.x + 2, baseY - height * 0.45);
    ctx.lineTo(br.x - 2, baseY - height * 0.45);
    ctx.stroke();

    if (warm) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p.x, baseY - height * 0.4, 0, p.x, baseY - height * 0.4, 34);
      g.addColorStop(0, 'rgba(255,190,100,.22)');
      g.addColorStop(1, 'rgba(255,190,100,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, baseY - height * 0.4, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawRoseWindow(ctx, A, B, t, bottomUp) {
    const p = H.lerpPt(A, B, t);
    const cx = p.x;
    const cy = p.y - bottomUp;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#2c3f5c';
    ctx.fill();
    ctx.strokeStyle = '#7a7468';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(201,168,106,.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
    g.addColorStop(0, 'rgba(90,140,220,.22)');
    g.addColorStop(1, 'rgba(90,140,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawButtress(ctx, A, B, t, height, color) {
    const p = H.lerpPt(A, B, t);
    const dir = norm(A, B);
    const half = 6;
    const a = { x: p.x - dir.x * half, y: p.y - dir.y * half };
    const b = { x: p.x + dir.x * half, y: p.y + dir.y * half };
    H.poly(ctx, [a, b, { x: b.x, y: b.y - height }, { x: a.x, y: a.y - height }], color, 'rgba(0,0,0,.3)', 1);
    H.poly(ctx, [
      { x: a.x - 2, y: a.y - height },
      { x: b.x + 2, y: b.y - height },
      { x: b.x + 2, y: b.y - height - 5 },
      { x: a.x - 2, y: a.y - height - 5 }
    ], H.shade(color, 0.12));
  }

  /* ============================================================
     TELHADO
     ============================================================ */
  function drawRoof(ctx, b, cam, wallH, isChurch) {
    const isWitch = b.type === 'witch';
    const isSmith = b.type === 'smith';
    const e = 0.18;
    const roofH = isChurch ? 40 : 30;
    const base = [
      H.cornerScreen(b.x - e, b.y - e, cam),
      H.cornerScreen(b.x + b.w + e, b.y - e, cam),
      H.cornerScreen(b.x + b.w + e, b.y + b.h + e, cam),
      H.cornerScreen(b.x - e, b.y + b.h + e, cam)
    ].map((p) => up(p, wallH));
    const [T, R, B, L] = base;

    const midY = b.y + b.h / 2;
    const E1 = up(H.cornerScreen(b.x - e, midY, cam), wallH + roofH);
    const E2 = up(H.cornerScreen(b.x + b.w + e, midY, cam), wallH + roofH);

    const wallCol = isChurch ? '#4b4a53' : isWitch ? '#3e2f4f' : isSmith ? '#4a3a33' : '#5a4a3a';
    H.poly(ctx, [T, L, E1], wallCol, 'rgba(0,0,0,.25)', 1);
    H.poly(ctx, [R, B, E2], H.shade(wallCol, -0.1), 'rgba(0,0,0,.25)', 1);

    const north = isChurch ? '#454c58' : isWitch ? '#3a2b4a' : isSmith ? '#3f342e' : '#5d3a2f';
    const south = isChurch ? '#555d6c' : isWitch ? '#4d3a63' : isSmith ? '#55443a' : '#714838';
    H.poly(ctx, [T, R, E2, E1], north, 'rgba(0,0,0,.3)', 1.2);
    H.poly(ctx, [L, B, E2, E1], south, 'rgba(0,0,0,.3)', 1.2);

    // telhas
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,.2)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      let a = H.lerpPt(T, E1, t);
      let b2 = H.lerpPt(R, E2, t);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.stroke();
      a = H.lerpPt(L, E1, t);
      b2 = H.lerpPt(B, E2, t);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.stroke();
    }
    ctx.restore();

    H.line(ctx, E1, E2, isChurch ? '#8a8d96' : isWitch ? '#8d72b0' : isSmith ? '#8a6a52' : '#8a6a52', 2.5);
    H.line(ctx, E1, E2, 'rgba(255,255,255,.12)', 1);
  }

  /* ============================================================
     IGREJA — TORRE
     ============================================================ */
  function drawTower(ctx, b, cam, wallH) {
    const tx = b.x + 1.0;
    const ty = b.y + 1.0;
    const tw = 1.55;
    const T = H.cornerScreen(tx, ty, cam);
    const R = H.cornerScreen(tx + tw, ty, cam);
    const B = H.cornerScreen(tx + tw, ty + tw, cam);
    const L = H.cornerScreen(tx, ty + tw, cam);
    const th = wallH + 56;

    H.isoBox(ctx, [T, R, B, L], th, {
      left: '#5b5a64', right: '#45444e', top: '#6a6974'
    }, 'rgba(0,0,0,.35)');

    const top = [up(T, th), up(R, th), up(B, th), up(L, th)];

    // janela sineira
    const faceA = L;
    const faceB = B;
    const p = H.lerpPt(faceA, faceB, 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y - th + 38);
    ctx.lineTo(p.x + 6, p.y - th + 38);
    ctx.lineTo(p.x + 6, p.y - th + 26);
    ctx.quadraticCurveTo(p.x, p.y - th + 18, p.x - 6, p.y - th + 26);
    ctx.closePath();
    ctx.fillStyle = '#121016';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.5)';
    ctx.stroke();
    ctx.restore();

    const apex = {
      x: (top[0].x + top[2].x) / 2,
      y: (top[0].y + top[2].y) / 2 - 40
    };
    H.poly(ctx, [top[0], top[1], apex], '#4a4a55', 'rgba(0,0,0,.3)', 1);
    H.poly(ctx, [top[1], top[2], apex], '#3c3c47', 'rgba(0,0,0,.3)', 1);
    H.poly(ctx, [top[2], top[3], apex], '#555560', 'rgba(0,0,0,.3)', 1);
    H.poly(ctx, [top[3], top[0], apex], '#44444f', 'rgba(0,0,0,.3)', 1);

    // cruz
    ctx.save();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(apex.x, apex.y);
    ctx.lineTo(apex.x, apex.y - 20);
    ctx.moveTo(apex.x - 7, apex.y - 13);
    ctx.lineTo(apex.x + 7, apex.y - 13);
    ctx.stroke();
    ctx.restore();
  }

  /* ============================================================
     PRÉDIOS
     ============================================================ */
  function drawBuilding(ctx, cam, b, time) {
    const isChurch = b.type === 'church';
    const isWitch = b.type === 'witch';
    const isSmith = b.type === 'smith';
    const T = H.cornerScreen(b.x, b.y, cam);
    const R = H.cornerScreen(b.x + b.w, b.y, cam);
    const B = H.cornerScreen(b.x + b.w, b.y + b.h, cam);
    const L = H.cornerScreen(b.x, b.y + b.h, cam);
    const wallH = isChurch ? 82 : 50;
    const Tt = up(T, wallH);
    const Rt = up(R, wallH);
    const Bt = up(B, wallH);
    const Lt = up(L, wallH);

    const leftCol = isChurch ? '#5b5a64' : isWitch ? '#4a3a58' : isSmith ? '#554a42' : '#6d5b45';
    const rightCol = isChurch ? '#46454f' : isWitch ? '#3a2c48' : isSmith ? '#423a34' : '#564734';

    H.poly(ctx, [L, B, Bt, Lt], leftCol, 'rgba(0,0,0,.35)', 1.2);
    H.poly(ctx, [B, R, Rt, Bt], rightCol, 'rgba(0,0,0,.35)', 1.2);
    H.line(ctx, L, B, 'rgba(0,0,0,.45)', 2.5);
    H.line(ctx, B, R, 'rgba(0,0,0,.45)', 2.5);

    if (isChurch) {
      H.faceGrid(ctx, L, B, wallH, '#1d1c22', 5, 6, 0.16);
      H.faceGrid(ctx, B, R, wallH, '#1d1c22', 5, 5, 0.2);
      [0.08, 0.3, 0.78, 0.94].forEach((t) => drawButtress(ctx, L, B, t, wallH, '#66656f'));
      [0.2, 0.5, 0.8].forEach((t) => drawButtress(ctx, B, R, t, wallH, '#514f59'));
      drawRoseWindow(ctx, L, B, 0.55, wallH + 8);
      drawWindow(ctx, B, R, 0.26, 40, 11, 30, false);
      drawWindow(ctx, B, R, 0.72, 40, 11, 30, false);
    } else if (isWitch) {
      H.faceGrid(ctx, L, B, wallH, '#241a30', 3, 4, 0.34);
      H.faceGrid(ctx, B, R, wallH, '#1d1428', 3, 4, 0.4);
      drawWindow(ctx, L, B, 0.3, 24, 20, 16, true);
      drawWindow(ctx, B, R, 0.3, 26, 16, 13, true);
    } else if (isSmith) {
      H.faceGrid(ctx, L, B, wallH, '#211c18', 3, 4, 0.38);
      H.faceGrid(ctx, B, R, wallH, '#1c1814', 3, 4, 0.44);
      drawWindow(ctx, L, B, 0.3, 24, 20, 16, true);
      drawWindow(ctx, B, R, 0.3, 28, 16, 13, true);
    } else {
      H.faceGrid(ctx, L, B, wallH, '#2a1d13', 3, 4, 0.42);
      H.faceGrid(ctx, B, R, wallH, '#2a1d13', 3, 4, 0.5);
      // diagonais de enxaimel
      ctx.strokeStyle = 'rgba(35,24,16,.45)';
      ctx.lineWidth = 2;
      const a = H.lerpPt(L, B, 0.18);
      const bb = H.lerpPt(L, B, 0.42);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(bb.x, bb.y - wallH);
      ctx.stroke();
      drawWindow(ctx, L, B, 0.27, 24, 20, 16, true);
      drawWindow(ctx, B, R, 0.26, 28, 16, 13, true);
    }

    // porta
    const face = b.door.face === 'sw' ? { A: L, B } : { A: R, B };
    drawDoor(ctx, face.A, face.B, b.door.t, isChurch ? 42 : 30, isChurch ? 50 : 34, isChurch);

    if (!isChurch) {
      const p = H.lerpPt(face.A, face.B, b.door.t);
      const dir = norm(face.A, face.B);
      const nx = dir.y;
      const ny = -dir.x;
      const half = 19;
      const baseY = p.y - 38;
      const a = { x: p.x - dir.x * half, y: baseY - dir.y * half };
      const c = { x: p.x + dir.x * half, y: baseY + dir.y * half };
      const ext = 17;
      const fl = { x: a.x + nx * ext, y: a.y + ny * ext + 6 };
      const fr = { x: c.x + nx * ext, y: c.y + ny * ext + 6 };
      H.poly(ctx, [a, c, fr, fl], '#6b2f2c', 'rgba(0,0,0,.4)', 1.2);
      ctx.save();
      ctx.globalAlpha = 0.65;
      for (let i = 1; i < 5; i++) {
        const t = i / 5;
        const s1 = H.lerpPt(a, c, t);
        const s2 = H.lerpPt(fl, fr, t);
        H.line(ctx, s1, s2, i % 2 ? '#e2cfae' : '#c9a86a', 2.2);
      }
      ctx.restore();
      // varal de sino? pequeno sino
      H.line(ctx, fl, fr, 'rgba(0,0,0,.4)', 2);

      // placa da loja / forja / cabana
      const sp = H.lerpPt(face.A, face.B, b.door.t - 0.17);
      const sx = sp.x;
      const sy = sp.y - 46;
      const signCol = isWitch ? '#b58ae0' : isSmith ? '#e08a5a' : '#d8b97b';
      H.line(ctx, { x: sx - 8, y: sy - 10 }, { x: sx - 8, y: sy }, 'rgba(30,22,16,.8)', 1.5);
      H.line(ctx, { x: sx + 8, y: sy - 10 }, { x: sx + 8, y: sy }, 'rgba(30,22,16,.8)', 1.5);
      H.poly(ctx, [
        { x: sx - 13, y: sy },
        { x: sx + 13, y: sy },
        { x: sx + 13, y: sy + 17 },
        { x: sx - 13, y: sy + 17 }
      ], '#3b2b1e', 'rgba(201,168,106,.45)', 1.2);
      ctx.save();
      if (isSmith) {
        ctx.fillStyle = signCol;
        ctx.fillRect(sx - 5, sy + 3, 10, 3.5);
        ctx.fillRect(sx - 1, sy + 6, 2, 9);
      } else if (isWitch) {
        ctx.fillStyle = signCol;
        ctx.beginPath();
        ctx.arc(sx, sy + 8, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3b2b1e';
        ctx.beginPath();
        ctx.arc(sx + 2.6, sy + 6.6, 4.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = signCol;
        ctx.beginPath();
        ctx.arc(sx, sy + 8, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6b4f28';
        ctx.beginPath();
        ctx.arc(sx, sy + 8, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawRoof(ctx, b, cam, wallH, isChurch);
    if (isChurch) drawTower(ctx, b, cam, wallH);

    // chaminé da loja
    if (!isChurch) {
      const ch = H.cornerScreen(b.x + 1.1, b.y + 1.1, cam);
      const cw = 12;
      H.poly(ctx, [
        { x: ch.x - cw, y: ch.y - 54 },
        { x: ch.x + cw, y: ch.y - 54 },
        { x: ch.x + cw, y: ch.y - 72 },
        { x: ch.x - cw, y: ch.y - 72 }
      ], '#4a3a2c', 'rgba(0,0,0,.4)', 1);
      H.poly(ctx, [
        { x: ch.x - cw - 3, y: ch.y - 72 },
        { x: ch.x + cw + 3, y: ch.y - 72 },
        { x: ch.x + cw - 2, y: ch.y - 78 },
        { x: ch.x - cw + 2, y: ch.y - 78 }
      ], '#6b5a48');
      // fumaça
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#c9c4ba';
      for (let i = 0; i < 4; i++) {
        const t = ((time * 0.16 + i * 0.25) % 1);
        const fx = ch.x + Math.sin(time * 0.9 + i * 2) * 6 + t * 14;
        const fy = ch.y - 82 - t * 46;
        ctx.beginPath();
        ctx.arc(fx, fy, 5 + t * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ============================================================
     PAREDES DA IGREJA
     ============================================================ */
  function drawWall(ctx, cam, w, map) {
    const low = w.y >= map.h - 1;
    const h = low ? 13 : 74;
    const T = H.cornerScreen(w.x, w.y, cam);
    const R = H.cornerScreen(w.x + 1, w.y, cam);
    const B = H.cornerScreen(w.x + 1, w.y + 1, cam);
    const L = H.cornerScreen(w.x, w.y + 1, cam);
    const hsh = U.hash2(w.x, w.y, 71);
    H.isoBox(ctx, [T, R, B, L], h, {
      left: `hsl(235,8%,${27 + hsh * 4}%)`,
      right: `hsl(235,9%,${20 + hsh * 3}%)`,
      top: `hsl(235,7%,${33 + hsh * 4}%)`
    }, 'rgba(0,0,0,.35)');
    if (!low) {
      H.faceGrid(ctx, L, B, h, '#111016', 4, 3, 0.18);
      H.faceGrid(ctx, B, R, h, '#111016', 4, 2, 0.2);
      H.line(ctx, { x: L.x, y: L.y - h }, { x: B.x, y: B.y - h }, 'rgba(255,255,255,.06)', 1);
    }
  }

  RPG.Render.World = { buildGround, drawBuilding, drawWall, drawRoof };
})(window.RPG = window.RPG || {});
