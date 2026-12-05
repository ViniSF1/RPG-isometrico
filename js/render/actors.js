(function (RPG) {
  'use strict';

  const H = RPG.Render.H;
  const U = RPG.Utils;
  const TW = RPG.Config.TILE_W;

  /* ============================================================
     ÁRVORES (sprites em cache)
     ============================================================ */
  const treeCache = [];

  function treeSprite(variant) {
    const v = ((variant || 0) % 3 + 3) % 3;
    if (treeCache[v]) return treeCache[v];
    const cw = 170;
    const ch = 210;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d');
    const bx = 85;
    const by = 198;

    // tronco
    ctx.strokeStyle = '#3a2b1e';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx - 4, by - 40, bx + 2, by - 76);
    ctx.stroke();
    ctx.strokeStyle = '#4a3726';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx + 2, by - 76);
    ctx.lineTo(bx - 18, by - 102);
    ctx.moveTo(bx + 2, by - 76);
    ctx.lineTo(bx + 22, by - 100);
    ctx.stroke();

    const palettes = [
      ['#1e2c21', '#273a29', '#314832', '#3e5839'],
      ['#202c1e', '#2a3a25', '#35472c', '#445837'],
      ['#1b2924', '#24362c', '#2f4536', '#3d5543']
    ];
    const pal = palettes[v];
    const blobs = [
      [-26, -118, 36, 30], [24, -120, 34, 28], [-4, -142, 40, 32],
      [-36, -94, 26, 22], [34, -96, 25, 21], [0, -108, 46, 34]
    ];
    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      ctx.fillStyle = pal[Math.min(3, 1 + (i % 3))];
      ctx.beginPath();
      ctx.ellipse(bx + b[0], by + b[1], b[2], b[3], 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // luz
    ctx.fillStyle = 'rgba(120,150,95,.18)';
    for (let i = 0; i < 5; i++) {
      const h = U.hash2(v, i, 9);
      ctx.beginPath();
      ctx.ellipse(bx - 20 + h * 44, by - 140 + h * 40, 8 + h * 6, 5 + h * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const sprite = { canvas: c, ax: bx, ay: by };
    treeCache[v] = sprite;
    return sprite;
  }

  /* ============================================================
     PROPS
     ============================================================ */
  function drawCrate(ctx, cam, p) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 16, 7, 0.28);
    const a = 0.5;
    const pts = [
      H.cornerScreen(p.x + 0.5 - a, p.y + 0.5 - a, cam),
      H.cornerScreen(p.x + 0.5 + a, p.y + 0.5 - a, cam),
      H.cornerScreen(p.x + 0.5 + a, p.y + 0.5 + a, cam),
      H.cornerScreen(p.x + 0.5 - a, p.y + 0.5 + a, cam)
    ];
    H.isoBox(ctx, pts, 22, { left: '#6b4e30', right: '#543b24', top: '#7d5b38' }, 'rgba(0,0,0,.35)');
    H.line(ctx, pts[3], { x: pts[2].x, y: pts[2].y - 22 }, 'rgba(35,22,12,.5)', 1.5);
    H.line(ctx, { x: pts[3].x, y: pts[3].y - 22 }, pts[2], 'rgba(35,22,12,.5)', 1.5);
  }

  function drawBarrel(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 15, 7, 0.28);
    const w = 14;
    const h = 28;
    ctx.save();
    ctx.fillStyle = '#5c4029';
    ctx.beginPath();
    ctx.moveTo(s.x - w, s.y - 4);
    ctx.bezierCurveTo(s.x - w - 3, s.y - h * 0.55, s.x - w, s.y - h + 6, s.x, s.y - h);
    ctx.bezierCurveTo(s.x + w, s.y - h + 6, s.x + w + 3, s.y - h * 0.55, s.x + w, s.y - 4);
    ctx.quadraticCurveTo(s.x, s.y + 4, s.x - w, s.y - 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(25,16,10,.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30,24,20,.65)';
    ctx.lineWidth = 2.5;
    for (const f of [0.25, 0.68]) {
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - h * f, w + 1, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a5a38';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - h, w - 1, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,12,.5)';
    ctx.stroke();
    ctx.restore();
  }

  function drawTombstone(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 12, 5, 0.3);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate((p.variant ? 1 : -1) * 0.06);
    ctx.fillStyle = '#5a5a60';
    H.roundRect(ctx, -11, -34, 22, 34, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,24,.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30,30,36,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -27);
    ctx.lineTo(0, -15);
    ctx.moveTo(-5, -22);
    ctx.lineTo(5, -22);
    ctx.stroke();
    ctx.fillStyle = 'rgba(120,140,100,.12)';
    ctx.beginPath();
    ctx.ellipse(-4, -8, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSign(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 8, 4, 0.3);
    ctx.save();
    ctx.strokeStyle = '#4a3522';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x, s.y - 44);
    ctx.stroke();
    ctx.fillStyle = '#5b422b';
    H.roundRect(ctx, s.x - 18, s.y - 62, 36, 20, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,106,.4)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#d8b97b';
    ctx.beginPath();
    ctx.moveTo(s.x + 10, s.y - 52);
    ctx.lineTo(s.x + 2, s.y - 57);
    ctx.lineTo(s.x + 2, s.y - 47);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawLamp(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 8, 4, 0.3);
    ctx.save();
    ctx.strokeStyle = '#2e2a28';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x, s.y - 48);
    ctx.stroke();
    ctx.fillStyle = '#37312c';
    H.roundRect(ctx, s.x - 7, s.y - 68, 14, 20, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,150,100,.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    H.flame(ctx, s.x, s.y - 57, 0.75, time, p.x * 3 + p.y);
    ctx.restore();
  }

  function drawWell(ctx, cam, p, time) {
    const s = H.screen(p.x + 1, p.y + 1, cam);
    H.shadow(ctx, s.x, s.y + 2, 42, 17, 0.32);
    // base de pedra
    ctx.save();
    ctx.fillStyle = '#5c5a5c';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 8, 34, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3a40';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 10, 25, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3344';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 11, 21, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,170,200,.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(s.x - 4, s.y - 13, 12, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    // colunas e telhado
    ctx.strokeStyle = '#3a2b1e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(s.x - 26, s.y - 14);
    ctx.lineTo(s.x - 26, s.y - 66);
    ctx.moveTo(s.x + 26, s.y - 14);
    ctx.lineTo(s.x + 26, s.y - 66);
    ctx.stroke();
    ctx.fillStyle = '#4a3524';
    ctx.beginPath();
    ctx.moveTo(s.x - 36, s.y - 64);
    ctx.lineTo(s.x, s.y - 82);
    ctx.lineTo(s.x + 36, s.y - 64);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.stroke();
    // balde
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 64);
    ctx.lineTo(s.x, s.y - 44);
    ctx.stroke();
    ctx.fillStyle = '#4a3a28';
    ctx.fillRect(s.x - 5, s.y - 44, 10, 8);
    ctx.restore();
  }

  function drawCampfire(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 16, 7, 0.3);
    ctx.save();
    ctx.translate(s.x, s.y);
    // pedras ao redor
    ctx.fillStyle = '#3f3b37';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 12, Math.sin(a) * 5 + 1, 4, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // lenha
    ctx.strokeStyle = '#5a402a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -1);
    ctx.lineTo(8, 2);
    ctx.moveTo(-5, 3);
    ctx.lineTo(6, -3);
    ctx.stroke();
    // chama
    H.flame(ctx, 0, -4, 1.15, time, p.x * 5 + p.y * 3);
    ctx.restore();
  }

  function drawColumn(ctx, cam, p) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 20, 8, 0.3);
    const pts = [
      H.cornerScreen(p.x + 0.16, p.y + 0.16, cam),
      H.cornerScreen(p.x + 0.84, p.y + 0.16, cam),
      H.cornerScreen(p.x + 0.84, p.y + 0.84, cam),
      H.cornerScreen(p.x + 0.16, p.y + 0.84, cam)
    ];
    H.isoBox(ctx, pts, 8, { left: '#5f5d64', right: '#47464d', top: '#6f6d75' }, 'rgba(0,0,0,.35)');
    H.isoBox(ctx, pts.map((q) => ({ x: q.x, y: q.y - 8 })), 74, {
      left: '#56555d', right: '#414048', top: '#67656e'
    }, 'rgba(0,0,0,.35)');
    H.isoBox(ctx, pts.map((q) => ({ x: q.x, y: q.y - 82 })), 9, {
      left: '#64626a', right: '#4c4b53', top: '#77757e'
    }, 'rgba(0,0,0,.35)');
    ctx.save();
    ctx.strokeStyle = 'rgba(20,20,26,.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const a = H.lerpPt(pts[3], pts[2], 0.2 + i * 0.25);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 8);
      ctx.lineTo(a.x, a.y - 82);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPew(ctx, cam, p) {
    const isSlice = p.fullW != null;
    const seg = isSlice ? p.seg : 0;
    const total = isSlice ? p.fullW : (p.w || 4);
    const isFirst = seg === 0;
    const isLast = seg === total - 1;

    const x = p.x;
    const y = p.y;
    const w = isSlice ? 1 : (p.w || 4);
    const pts = [
      H.cornerScreen(x + (isFirst ? 0.1 : 0), y + 0.1, cam),
      H.cornerScreen(x + w - (isLast ? 0.1 : 0), y + 0.1, cam),
      H.cornerScreen(x + w - (isLast ? 0.1 : 0), y + 0.9, cam),
      H.cornerScreen(x + (isFirst ? 0.1 : 0), y + 0.9, cam)
    ];
    H.shadow(ctx, (pts[0].x + pts[2].x) / 2, (pts[0].y + pts[2].y) / 2 + 2, isSlice ? 18 : (w * TW) / 2 - 8, 9, 0.28);
    H.isoBox(ctx, pts, 9, { left: '#4c3422', right: '#3a2718', top: '#5e412a' }, 'rgba(0,0,0,.4)');

    // encosto no lado norte
    const back = [
      { x: pts[0].x, y: pts[0].y - 9 },
      { x: pts[1].x, y: pts[1].y - 9 },
      { x: pts[1].x, y: pts[1].y - 34 },
      { x: pts[0].x, y: pts[0].y - 34 }
    ];
    H.poly(ctx, back, '#5a3d27', 'rgba(0,0,0,.4)', 1.2);
    ctx.save();
    ctx.strokeStyle = 'rgba(30,18,10,.4)';
    ctx.lineWidth = 1;
    if (isSlice) {
      const a = H.lerpPt(pts[0], pts[1], 0.5);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 9);
      ctx.lineTo(a.x, a.y - 33);
      ctx.stroke();
    } else {
      for (let i = 1; i < 4; i++) {
        const a = H.lerpPt(pts[0], pts[1], i / 4);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - 9);
        ctx.lineTo(a.x, a.y - 33);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawAltar(ctx, cam, p, time) {
    const x = p.x;
    const y = p.y;
    const w = p.w || 4;
    const h = p.h || 2;

    const pts = [
      H.cornerScreen(x + 0.12, y + 0.12, cam),
      H.cornerScreen(x + w - 0.12, y + 0.12, cam),
      H.cornerScreen(x + w - 0.12, y + h - 0.12, cam),
      H.cornerScreen(x + 0.12, y + h - 0.12, cam)
    ];
    H.shadow(ctx, (pts[0].x + pts[2].x) / 2, (pts[0].y + pts[2].y) / 2 + 3, 62, 15, 0.3);
    const box = H.isoBox(ctx, pts, 26, {
      left: '#46454f', right: '#33323a', top: '#585660'
    }, 'rgba(0,0,0,.42)');

    // moldura dourada no tampo de pedra
    H.poly(ctx, [box.Tt, box.Rt, box.Bt, box.Lt], null, 'rgba(201,168,106,.28)', 1.5);

    // toalha de altar: faixa central de tecido escuro, deixando a pedra à vista
    const cx0 = (box.Tt.x + box.Bt.x) / 2;
    const cy0 = (box.Tt.y + box.Bt.y) / 2;
    const inset = (pt, fx, fy) => ({
      x: pt.x + (cx0 - pt.x) * fx,
      y: pt.y + (cy0 - pt.y) * fy
    });
    const cloth = [
      inset(box.Tt, 0.1, 0.32),
      inset(box.Rt, 0.1, 0.32),
      inset(box.Bt, 0.1, 0.32),
      inset(box.Lt, 0.1, 0.32)
    ];
    H.poly(ctx, cloth, '#5d262c', 'rgba(20,10,12,.45)', 1);
    H.poly(ctx, cloth, null, 'rgba(201,168,106,.5)', 1.5);

    // cruz no centro (só desenha se o crucifixo ainda não foi recolhido)
    if (!RPG.Game || !RPG.Game.hasCrucifix) {
      const cx = cx0;
      const cy = cy0 - 6;

      // Se os esqueletos foram derrotados, o crucifixo brilha intensamente em ouro
      if (RPG.Game && RPG.Game.churchCleared) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glowPulse = 0.45 + Math.sin(time * 5) * 0.25;
        const g = ctx.createRadialGradient(cx, cy - 16, 0, cx, cy - 16, 34);
        g.addColorStop(0, `rgba(255,225,120,${glowPulse})`);
        g.addColorStop(1, 'rgba(255,200,80,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 16, 34, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.lineCap = 'round';
      // sombra da cruz sobre a toalha
      ctx.strokeStyle = 'rgba(0,0,0,.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 1.5, cy + 1);
      ctx.lineTo(cx + 1.5, cy - 33);
      ctx.moveTo(cx - 11, cy - 22);
      ctx.lineTo(cx + 13, cy - 22);
      ctx.stroke();
      // cruz dourada
      ctx.strokeStyle = RPG.Game && RPG.Game.churchCleared ? '#f5d78c' : '#c9a86a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - 34);
      ctx.moveTo(cx - 12, cy - 23);
      ctx.lineTo(cx + 12, cy - 23);
      ctx.stroke();
      ctx.restore();
    }

    // velas nas extremidades
    H.flame(ctx, box.Tt.x + 12, box.Tt.y - 8, 0.55, time, 1);
    H.flame(ctx, box.Rt.x - 14, box.Rt.y - 6, 0.55, time, 2);
  }

  /* Trono de ossos do Rei Lich: base de pedra, encosto alto e crânio dourado. */
  function drawThrone(ctx, cam, p, time) {
    const x = p.x;
    const y = p.y;
    const w = p.w || 2;
    const h = p.h || 2;

    const pts = [
      H.cornerScreen(x + 0.1, y + 0.1, cam),
      H.cornerScreen(x + w - 0.1, y + 0.1, cam),
      H.cornerScreen(x + w - 0.1, y + h - 0.1, cam),
      H.cornerScreen(x + 0.1, y + h - 0.1, cam)
    ];
    const cx = (pts[0].x + pts[2].x) / 2;
    const cy = (pts[0].y + pts[2].y) / 2;
    H.shadow(ctx, cx, cy + 6, 74, 18, 0.4);

    const box = H.isoBox(ctx, pts, 22, {
      left: '#241f2c', right: '#17131e', top: '#3a3346'
    }, 'rgba(0,0,0,.55)');

    const seat = {
      x: (box.Tt.x + box.Bt.x) / 2,
      y: (box.Tt.y + box.Bt.y) / 2
    };
    const bw = 40;
    const bh = 58;

    // encosto
    const back = [
      { x: seat.x - bw / 2, y: seat.y - 4 },
      { x: seat.x + bw / 2, y: seat.y - 4 },
      { x: seat.x + bw / 2, y: seat.y - 4 - bh },
      { x: seat.x - bw / 2, y: seat.y - 4 - bh }
    ];
    H.poly(ctx, back, '#2b2433', 'rgba(201,168,106,.55)', 2);

    // painel interno e brilho do crânio
    const panel = [
      { x: seat.x - bw / 2 + 5, y: seat.y - 9 },
      { x: seat.x + bw / 2 - 5, y: seat.y - 9 },
      { x: seat.x + bw / 2 - 5, y: seat.y - 4 - bh + 7 },
      { x: seat.x - bw / 2 + 5, y: seat.y - 4 - bh + 7 }
    ];
    H.poly(ctx, panel, '#1d1724', 'rgba(201,168,106,.28)', 1);

    // braços do trono
    const armW = 9;
    const armH = 21;
    H.poly(ctx, [
      { x: seat.x - bw / 2 - armW, y: seat.y - 2 },
      { x: seat.x - bw / 2, y: seat.y - 2 },
      { x: seat.x - bw / 2, y: seat.y - 2 - armH },
      { x: seat.x - bw / 2 - armW, y: seat.y - 2 - armH }
    ], '#3a3346', 'rgba(201,168,106,.4)', 1.5);
    H.poly(ctx, [
      { x: seat.x + bw / 2, y: seat.y - 2 },
      { x: seat.x + bw / 2 + armW, y: seat.y - 2 },
      { x: seat.x + bw / 2 + armW, y: seat.y - 2 - armH },
      { x: seat.x + bw / 2, y: seat.y - 2 - armH }
    ], '#2b2433', 'rgba(201,168,106,.4)', 1.5);

    // crânio no encosto
    const skullY = seat.y - 4 - bh + 20;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = 0.28 + Math.sin(time * 3.5) * 0.1;
    const g = ctx.createRadialGradient(seat.x, skullY, 0, seat.x, skullY, 28);
    g.addColorStop(0, `rgba(255,190,90,${glow})`);
    g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(seat.x, skullY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#d8c7a4';
    ctx.beginPath();
    ctx.arc(seat.x, skullY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(seat.x - 5, skullY + 4, 10, 5);
    ctx.fillStyle = '#241a16';
    ctx.beginPath();
    ctx.arc(seat.x - 3, skullY - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(seat.x + 3, skullY - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,120,70,.9)';
    ctx.beginPath();
    ctx.arc(seat.x - 3, skullY - 1, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(seat.x + 3, skullY - 1, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // coroa dourada sobre o crânio
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.moveTo(seat.x - 9, skullY - 7);
    ctx.lineTo(seat.x - 10, skullY - 16);
    ctx.lineTo(seat.x - 4, skullY - 11);
    ctx.lineTo(seat.x, skullY - 18);
    ctx.lineTo(seat.x + 4, skullY - 11);
    ctx.lineTo(seat.x + 10, skullY - 16);
    ctx.lineTo(seat.x + 9, skullY - 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 1;
    ctx.stroke();

    // velas nos braços
    H.flame(ctx, seat.x - bw / 2 - armW / 2, seat.y - 2 - armH - 5, 0.4, time, 1);
    H.flame(ctx, seat.x + bw / 2 + armW / 2, seat.y - 2 - armH - 5, 0.4, time, 2);
  }

  /* Escadaria de pedra embutida no piso.
     dir: 'down' desce, degrau a degrau, em direção ao fundo;
     dir: 'up' sobe em direção à luz do andar de cima. */
  function drawStairwell(ctx, cam, p, time) {
    const w = p.w || 2;
    const h = p.h || 3;
    const up = p.dir === 'up';
    const x0 = p.x;
    const y0 = p.y;
    const rim = Math.min(0.16, w * 0.07, h * 0.045);
    const n = up
      ? Math.max(3, Math.min(6, Math.round(h * 1.35)))
      : Math.max(4, Math.min(7, Math.round(h * 1.5)));
    const stepH = up ? 6 : 5;
    const innerN = y0 + rim;
    const innerS = y0 + h - rim;
    const span = (innerS - innerN) / n;
    const C = (gx, gy) => H.cornerScreen(gx, gy, cam);
    const raise = (pt, dz) => ({ x: pt.x, y: pt.y - dz });

    const ON = C(x0, y0);
    const OE = C(x0 + w, y0);
    const OS = C(x0 + w, y0 + h);
    const OW = C(x0, y0 + h);
    const IN = C(x0 + rim, innerN);
    const IE = C(x0 + w - rim, innerN);
    const IS = C(x0 + w - rim, innerS);
    const IW = C(x0 + rim, innerS);

    H.shadow(ctx, (ON.x + OS.x) / 2, (ON.y + OS.y) / 2 + 10, w * 21, h * 7, 0.26);

    if (up) {
      // Escada que sobe para o andar superior
      for (let k = n - 1; k >= 0; k--) {
        const yS = innerS - k * span;
        const yN = yS - span;
        const z = (k + 1) * stepH;
        const A = raise(C(x0 + rim, yN), z);
        const B = raise(C(x0 + w - rim, yN), z);
        const D = raise(C(x0 + w - rim, yS), z);
        const E = raise(C(x0 + rim, yS), z);
        const t = k / Math.max(1, n - 1);

        // espelho virado para a frente
        H.poly(ctx, [E, D, { x: D.x, y: D.y + stepH }, { x: E.x, y: E.y + stepH }],
          H.shade('#3a3544', -t * 0.12), 'rgba(8,6,12,.7)', 1);

        // piso do degrau
        H.poly(ctx, [A, B, D, E], H.shade('#615b6c', 0.04 - t * 0.34), 'rgba(8,6,12,.6)', 1);

        // quina iluminada
        H.line(ctx, E, D, `rgba(255,226,170,${0.12 + t * 0.16})`, 1.2);
      }

      // Luz quente vinda de cima
      const top = C(x0 + w / 2, innerN + span * 0.6);
      const tgx = top.x;
      const tgy = top.y - n * stepH - 4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const tg = ctx.createRadialGradient(tgx, tgy, 0, tgx, tgy, 42);
      tg.addColorStop(0, 'rgba(255,214,140,.14)');
      tg.addColorStop(0.55, 'rgba(255,180,90,.05)');
      tg.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tgx, tgy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Poço com degraus descendo para o fundo
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(IN.x, IN.y);
      ctx.lineTo(IE.x, IE.y);
      ctx.lineTo(IS.x, IS.y);
      ctx.lineTo(IW.x, IW.y);
      ctx.closePath();
      ctx.clip();

      H.poly(ctx, [IN, IE, IS, IW], '#07060b');

      const wallD = n * stepH + 4;
      // parede norte interna
      const nWall = [IN, IE, { x: IE.x, y: IE.y + wallD }, { x: IN.x, y: IN.y + wallD }];
      H.poly(ctx, nWall, '#332f3e');
      const ng = ctx.createLinearGradient(0, IN.y, 0, IN.y + wallD);
      ng.addColorStop(0, 'rgba(255,255,255,.07)');
      ng.addColorStop(1, 'rgba(0,0,0,.6)');
      H.poly(ctx, nWall, ng);
      for (let i = 1; i < 4; i++) {
        const t = i / 4;
        H.line(ctx, H.lerpPt(IN, IE, t), H.lerpPt({ x: IN.x, y: IN.y + wallD }, { x: IE.x, y: IE.y + wallD }, t),
          'rgba(0,0,0,.3)', 1);
      }

      // parede oeste interna
      const wWall = [IN, IW, { x: IW.x, y: IW.y + wallD }, { x: IN.x, y: IN.y + wallD }];
      H.poly(ctx, wWall, '#1f1c27');
      const wg = ctx.createLinearGradient(IN.x, 0, IW.x, 0);
      wg.addColorStop(0, 'rgba(0,0,0,.45)');
      wg.addColorStop(1, 'rgba(255,255,255,.05)');
      H.poly(ctx, wWall, wg);

      // degraus
      for (let k = n - 1; k >= 0; k--) {
        const yS = innerS - k * span;
        const yN = yS - span;
        const z = -(k + 1) * stepH;
        const A = raise(C(x0 + rim, yN), z);
        const B = raise(C(x0 + w - rim, yN), z);
        const D = raise(C(x0 + w - rim, yS), z);
        const E = raise(C(x0 + rim, yS), z);
        const t = k / Math.max(1, n - 1);

        H.poly(ctx, [A, B, D, E], H.shade('#615b6c', 0.02 - t * 0.5), 'rgba(8,6,12,.7)', 1);
        // quina frontal iluminada
        H.line(ctx, E, D, `rgba(198,208,238,${0.22 - t * 0.16})`, 1.1);
        // sombra na junção com o degrau de trás
        H.line(ctx, A, B, `rgba(0,0,0,${0.3 + t * 0.28})`, 1.2);
      }

      ctx.restore();
    }

    // Muretas laterais
    const wallH = 11;
    H.poly(ctx, [ON, OW, raise(OW, wallH), raise(ON, wallH)], '#4c4756', 'rgba(0,0,0,.5)', 1);
    H.poly(ctx, [OE, OS, raise(OS, wallH), raise(OE, wallH)], '#3b3744', 'rgba(0,0,0,.5)', 1);
    H.line(ctx, raise(ON, wallH), raise(OW, wallH), 'rgba(220,200,160,.24)', 1);
    H.line(ctx, raise(OE, wallH), raise(OS, wallH), 'rgba(220,200,160,.14)', 1);

    // Aro de pedra
    const ring = [
      [ON, OE, IE, IN],
      [OE, OS, IS, IE],
      [OS, OW, IW, IS],
      [OW, ON, IN, IW]
    ];
    for (const pts of ring) {
      H.poly(ctx, pts, '#5a5564', 'rgba(14,12,20,.9)', 1.2);
    }
    H.poly(ctx, [IN, IE, IS, IW], null, 'rgba(226,206,166,.16)', 1);

    // Quatro postes de pedra nos cantos
    const posts = [
      { x: x0, y: y0, ph: 21 },
      { x: x0 + w, y: y0, ph: 21 },
      { x: x0, y: y0 + h, ph: 17 },
      { x: x0 + w, y: y0 + h, ph: 17 }
    ].sort((a, b) => (a.x + a.y) - (b.x + b.y));

    for (const po of posts) {
      const hs = 0.11;
      const T = C(po.x - hs, po.y - hs);
      const R = C(po.x + hs, po.y - hs);
      const Bp = C(po.x + hs, po.y + hs);
      const L = C(po.x - hs, po.y + hs);
      H.isoBox(ctx, [T, R, Bp, L], po.ph, {
        left: '#514b5a', right: '#3a3543', top: '#6f6879'
      }, 'rgba(10,8,14,.85)');
      // capitel
      const cs = hs * 1.55;
      const cT = C(po.x - cs, po.y - cs);
      const cR = C(po.x + cs, po.y - cs);
      const cB = C(po.x + cs, po.y + cs);
      const cL = C(po.x - cs, po.y + cs);
      H.poly(ctx, [raise(cL, po.ph), raise(cB, po.ph), raise(cB, po.ph + 4), raise(cL, po.ph + 4)], '#5f586d', 'rgba(0,0,0,.5)', 1);
      H.poly(ctx, [raise(cB, po.ph), raise(cR, po.ph), raise(cR, po.ph + 4), raise(cB, po.ph + 4)], '#474152', 'rgba(0,0,0,.5)', 1);
      H.poly(ctx, [raise(cT, po.ph + 4), raise(cR, po.ph + 4), raise(cB, po.ph + 4), raise(cL, po.ph + 4)], '#7c748a', 'rgba(0,0,0,.4)', 1);
      H.line(ctx, raise(cT, po.ph + 4), raise(cR, po.ph + 4), 'rgba(255,255,255,.1)', 1);
    }

    // Tocha apoiada na mureta oeste
    const tb = H.lerpPt(raise(ON, wallH), raise(OW, wallH), 0.55);
    const tx = tb.x;
    const ty = tb.y - 6;
    ctx.save();
    ctx.strokeStyle = '#3a3038';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 6);
    ctx.lineTo(tx, ty - 5);
    ctx.stroke();
    ctx.fillStyle = '#6b5a3a';
    ctx.fillRect(tx - 3, ty - 7, 6, 4);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameGlow = ctx.createRadialGradient(tx, ty - 8, 0, tx, ty - 8, 52);
    flameGlow.addColorStop(0, 'rgba(255,184,96,.24)');
    flameGlow.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = flameGlow;
    ctx.beginPath();
    ctx.arc(tx, ty - 8, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    H.flame(ctx, tx, ty - 9, 0.55, time, p.x * 3 + p.y);

    // Brilho da direção: frio no fundo (descida) ou quente no topo (subida)
    let gx;
    let gy;
    if (up) {
      const gp = C(x0 + w / 2, innerN + span * 1.2);
      gx = gp.x;
      gy = gp.y - (n * stepH + 6);
    } else {
      const gp = C(x0 + w / 2, innerS - span * 1.8);
      gx = gp.x;
      gy = gp.y + n * stepH * 0.45;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.1 + Math.sin(time * 2.4 + p.x) * 0.03;
    const dg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 52);
    if (up) {
      dg.addColorStop(0, `rgba(255,214,140,${pulse + 0.08})`);
      dg.addColorStop(1, 'rgba(255,170,80,0)');
    } else {
      dg.addColorStop(0, `rgba(120,158,255,${pulse + 0.04})`);
      dg.addColorStop(1, 'rgba(80,120,220,0)');
    }
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(gx, gy, 52, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const ph = (time * 0.5 + i * 0.34) % 1;
      const mx = gx + Math.sin(time * 1.4 + i * 2.2) * 14;
      const my = up ? gy + 14 - ph * 24 : gy - 10 + ph * 26;
      ctx.fillStyle = up
        ? `rgba(255,226,170,${0.22 * (1 - ph)})`
        : `rgba(170,202,255,${0.2 * (1 - ph)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Seta indicando o sentido
    const ap = C(x0 + w / 2, y0 + h + 0.16);
    const ax = ap.x;
    const ay = ap.y - 4;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ag = ctx.createRadialGradient(ax, ay, 0, ax, ay, 18);
    ag.addColorStop(0, up ? 'rgba(255,214,140,.22)' : 'rgba(160,196,255,.2)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(ax, ay, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = up ? 'rgba(255,228,170,.9)' : 'rgba(190,214,255,.9)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (up) {
      ctx.moveTo(ax - 7, ay + 4);
      ctx.lineTo(ax, ay - 3);
      ctx.lineTo(ax + 7, ay + 4);
    } else {
      ctx.moveTo(ax - 7, ay - 4);
      ctx.lineTo(ax, ay + 3);
      ctx.lineTo(ax + 7, ay - 4);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCryptStairs(ctx, cam, p, time) {
    const cx = p.x + (p.w || 1) / 2;
    const cy = p.y + (p.h || 1) / 2;
    const base = H.screen(cx, cy, cam);
    const floorY = base.y + 12;

    // halo arcano no chão
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.24 + Math.sin(time * 2.6) * 0.07;
    const halo = ctx.createRadialGradient(base.x, floorY - 6, 0, base.x, floorY - 6, 70);
    halo.addColorStop(0, `rgba(96,140,220,${pulse})`);
    halo.addColorStop(0.5, `rgba(70,105,190,${pulse * 0.45})`);
    halo.addColorStop(1, 'rgba(60,90,170,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(base.x, floorY - 6, 68, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // círculo rúnico no piso
    ctx.save();
    ctx.strokeStyle = `rgba(126,160,240,${0.45 + Math.sin(time * 2.2) * 0.12})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.ellipse(base.x, floorY + 2, 42, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // arco gótico da descida
    const archBase = floorY - 34;
    const aw = 23;
    const apexY = archBase - 62;
    const opening = () => {
      ctx.beginPath();
      ctx.moveTo(base.x - aw, archBase);
      ctx.lineTo(base.x - aw, archBase - 34);
      ctx.quadraticCurveTo(base.x - aw, apexY + 10, base.x, apexY);
      ctx.quadraticCurveTo(base.x + aw, apexY + 10, base.x + aw, archBase - 34);
      ctx.lineTo(base.x + aw, archBase);
      ctx.closePath();
    };

    // interior escuro com névoa azul
    opening();
    const inner = ctx.createLinearGradient(0, apexY, 0, archBase);
    inner.addColorStop(0, '#0a0a14');
    inner.addColorStop(0.6, '#05050b');
    inner.addColorStop(1, '#0b1220');
    ctx.fillStyle = inner;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const mist = ctx.createRadialGradient(base.x, archBase - 8, 0, base.x, archBase - 8, 34);
    mist.addColorStop(0, `rgba(120,165,255,${0.3 + Math.sin(time * 3.2) * 0.09})`);
    mist.addColorStop(1, 'rgba(70,110,210,0)');
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.ellipse(base.x, archBase - 8, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const my = archBase - 4 - ((time * 16 + i * 17) % 42);
      ctx.fillStyle = `rgba(170,200,255,${0.25 - i * 0.05})`;
      ctx.beginPath();
      ctx.arc(base.x + Math.sin(time * 1.7 + i * 2.1) * 8, my, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // moldura de pedra
    opening();
    ctx.strokeStyle = '#5a5266';
    ctx.lineWidth = 7;
    ctx.stroke();
    opening();
    ctx.strokeStyle = 'rgba(206,178,116,.75)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // pilares laterais com capitéis
    for (const side of [-1, 1]) {
      const px = base.x + side * (aw + 6);
      const top = archBase - 34;
      H.poly(ctx, [
        { x: px - 5, y: archBase }, { x: px + 5, y: archBase },
        { x: px + 5, y: top }, { x: px - 5, y: top }
      ], '#443e4f', 'rgba(20,18,26,.7)', 1);
      H.poly(ctx, [
        { x: px - 8, y: top }, { x: px + 8, y: top },
        { x: px + 8, y: top - 5 }, { x: px - 8, y: top - 5 }
      ], '#6a6177', 'rgba(206,178,116,.5)', 1);
      H.flame(ctx, px, top - 12, 0.5, time, (p.x || 0) + side);
    }

    // degraus descendo para dentro do arco (da frente para o fundo)
    for (let i = 4; i >= 0; i--) {
      const sy = floorY + 2 - i * 7;
      const halfW = 28 - i * 2.8;
      const g = 118 - i * 10;
      H.poly(ctx, [
        { x: base.x - halfW, y: sy },
        { x: base.x + halfW, y: sy },
        { x: base.x + halfW - 1, y: sy - 6 },
        { x: base.x - halfW + 1, y: sy - 6 }
      ], `rgb(${g + 10},${g + 4},${g + 18})`, 'rgba(20,18,26,.8)', 1);
      H.line(ctx,
        { x: base.x - halfW + 1, y: sy - 6 },
        { x: base.x + halfW - 1, y: sy - 6 },
        'rgba(224,206,166,.4)', 1.3);
    }

    // seta indicando a descida
    const ay = floorY + 24;
    ctx.save();
    ctx.strokeStyle = 'rgba(200,215,255,.85)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(base.x - 6, ay - 2);
    ctx.lineTo(base.x, ay + 4);
    ctx.lineTo(base.x + 6, ay - 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCandelabra(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 8, 4, 0.25);
    ctx.save();
    ctx.strokeStyle = '#6b5a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x, s.y - 44);
    ctx.moveTo(s.x - 9, s.y - 38);
    ctx.lineTo(s.x + 9, s.y - 38);
    ctx.stroke();
    ctx.fillStyle = '#d8cbb4';
    [-9, 0, 9].forEach((dx, i) => {
      ctx.fillRect(s.x + dx - 1.5, s.y - 47 - (i === 1 ? 4 : 0), 3, 10);
      H.flame(ctx, s.x + dx, s.y - 49 - (i === 1 ? 4 : 0), 0.5, time, i + p.x);
    });
    ctx.restore();
  }

  function drawStairs(ctx, cam, p, time) {
    const cx = p.x + p.w / 2;
    const cy = p.y + (p.h || 1) / 2;
    const base = H.screen(cx, cy, cam);

    // borda de pedra ao redor do vão
    H.poly(ctx, H.diamond(base.x, base.y, 48, 24), '#1d1a26', 'rgba(86,78,104,.75)', 1.5);

    // degraus subindo para o norte (para longe da câmera)
    for (let i = 0; i < 4; i++) {
      const s = H.screen(cx, cy - 0.1 - i * 0.34, cam);
      const w = 40 - i * 6;
      const h = 20 - i * 3;
      const g = 96 - i * 14;
      H.poly(ctx, H.diamond(s.x, s.y, w, h), `rgb(${g},${g},${g + 12})`, 'rgba(0,0,0,.45)', 1);
    }

    // brilho azulado da passagem
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.18 + Math.sin(time * 2.2 + (p.x || 0)) * 0.05;
    const g2 = ctx.createRadialGradient(base.x, base.y - 22, 0, base.x, base.y - 22, 62);
    g2.addColorStop(0, `rgba(150,180,255,${pulse})`);
    g2.addColorStop(1, 'rgba(90,130,220,0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.ellipse(base.x, base.y - 20, 58, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // seta indicando subida
    const ax = base.x;
    const ay = base.y - 52;
    ctx.save();
    ctx.strokeStyle = 'rgba(190,210,255,.85)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax - 6, ay + 6);
    ctx.lineTo(ax, ay);
    ctx.lineTo(ax + 6, ay + 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawTrapArrow(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    const warn = p.warn > 0;
    const flash = p.flash > 0;

    ctx.save();
    // placa de ferro embutida no chão
    ctx.fillStyle = '#2a2730';
    ctx.strokeStyle = '#4a4452';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 21, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // furos por onde saem as flechas
    ctx.fillStyle = '#141218';
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if ((i + j) % 2 !== 0) continue;
        ctx.beginPath();
        ctx.ellipse(s.x + i * 9, s.y + j * 4.2, 1.6, 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (warn || flash) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = warn ? 0.4 + Math.sin(time * 26) * 0.22 : Math.max(0, p.flash / 0.3);
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 30);
      g.addColorStop(0, warn ? 'rgba(255,90,50,.8)' : 'rgba(255,190,90,.9)');
      g.addColorStop(1, 'rgba(255,60,30,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 30, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawShrine(ctx, cam, p, time) {
    const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
    H.shadow(ctx, s.x, s.y, 22, 10, 0.36);
    const pulse = 0.6 + Math.sin(time * 2.4) * 0.25;

    ctx.save();
    ctx.translate(s.x, s.y);

    // degraus
    ctx.fillStyle = '#3b3744';
    ctx.strokeStyle = '#575062';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4a4552';
    ctx.beginPath();
    ctx.ellipse(0, -6, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // pedestal
    ctx.fillStyle = '#55505f';
    ctx.fillRect(-7, -34, 14, 28);
    ctx.fillStyle = '#6a6478';
    ctx.fillRect(-7, -34, 5, 28);
    ctx.fillStyle = '#3b3744';
    ctx.beginPath();
    ctx.ellipse(0, -34, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // brilho do cristal
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, -46, 0, 0, -46, 26);
    g.addColorStop(0, `rgba(160,220,255,${0.55 * pulse})`);
    g.addColorStop(1, 'rgba(80,140,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -46, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // cristal
    ctx.fillStyle = '#bfe6ff';
    ctx.strokeStyle = '#e8f6ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(7, -46);
    ctx.lineTo(0, -36);
    ctx.lineTo(-7, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // runas no pedestal
    ctx.strokeStyle = 'rgba(160,220,255,.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-3, -26);
    ctx.lineTo(3, -22);
    ctx.moveTo(3, -26);
    ctx.lineTo(-3, -22);
    ctx.stroke();
    ctx.restore();
  }

  /* Poço de almas: vórtice esverdeado atrás do chefe final. */
  function drawSoulpit(ctx, cam, p, time) {
    const cx = p.x + (p.w || 1) / 2;
    const cy = p.y + (p.h || 1) / 2;
    const s = H.screen(cx, cy, cam);
    const rx = 26 * (p.w || 1) / 2 + 12;
    const ry = 13 * (p.h || 1) / 2 + 8;

    ctx.save();
    ctx.translate(s.x, s.y);

    // borda de pedra
    ctx.fillStyle = '#1b2420';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 6, ry + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a4a40';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // vórtice
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = time * (0.8 + i * 0.25) + i * 2.1;
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      g.addColorStop(0, `rgba(190,255,210,${0.32 - i * 0.07})`);
      g.addColorStop(0.5, `rgba(90,220,140,${0.20 - i * 0.05})`);
      g.addColorStop(1, 'rgba(20,80,50,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 5, Math.sin(a) * 2.5, rx - i * 5, ry - i * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // faíscas subindo
    for (let i = 0; i < 5; i++) {
      const a = time * 1.3 + i * 1.9;
      const rr = 0.4 + (i % 3) * 0.22;
      const px = Math.cos(a) * rx * rr;
      const py = Math.sin(a) * ry * rr - ((time * 18 + i * 13) % 26);
      ctx.fillStyle = `rgba(160,255,190,${0.5 + Math.sin(a * 2) * 0.25})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawProp(ctx, cam, p, time) {
    switch (p.type) {
      case 'tree': {
        const s = H.screen(p.x + 0.5, p.y + 0.5, cam);
        H.shadow(ctx, s.x, s.y, 22, 9, 0.32);
        const sp = treeSprite(p.variant);
        ctx.drawImage(sp.canvas, s.x - sp.ax, s.y - sp.ay);
        break;
      }
      case 'crate': drawCrate(ctx, cam, p); break;
      case 'barrel': drawBarrel(ctx, cam, p, time); break;
      case 'tombstone': drawTombstone(ctx, cam, p, time); break;
      case 'sign': drawSign(ctx, cam, p, time); break;
      case 'lamp': drawLamp(ctx, cam, p, time); break;
      case 'well': drawWell(ctx, cam, p, time); break;
      case 'campfire': drawCampfire(ctx, cam, p, time); break;
      case 'column': drawColumn(ctx, cam, p); break;
      case 'pew': drawPew(ctx, cam, p); break;
      case 'altar': drawAltar(ctx, cam, p, time); break;
      case 'throne': drawThrone(ctx, cam, p, time); break;
      case 'soulpit': drawSoulpit(ctx, cam, p, time); break;
      case 'candelabra': drawCandelabra(ctx, cam, p, time); break;
      case 'stairs': drawStairs(ctx, cam, p, time); break;
      case 'stairwell': drawStairwell(ctx, cam, p, time); break;
      case 'crypt_stairs': drawCryptStairs(ctx, cam, p, time); break;
      case 'trap_arrow': drawTrapArrow(ctx, cam, p, time); break;
      case 'shrine': drawShrine(ctx, cam, p, time); break;
      default: break;
    }
  }

  function propDepth(p) {
    return p.x + (p.w || 1) - 1 + p.y + (p.h || 1) - 1 + 0.2;
  }

  /* ============================================================
     PERSONAGENS
     ============================================================ */
  /* ---- helpers de pintura dos personagens ---- */
  function sGrad(ctx, x, y0, y1, stops) {
    const g = ctx.createLinearGradient(x, y0, x, y1);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function sLimb(ctx, x1, y1, x2, y2, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function sGlow(ctx, x, y, r, inner, outer) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function sHead(ctx, classId, time, col) {
    const cy = -34;

    // pescoço
    ctx.fillStyle = '#b07f58';
    H.roundRect(ctx, -2.4, -32, 4.8, 5.4, 1.4);
    ctx.fill();

    // orelha
    ctx.fillStyle = '#c08d64';
    ctx.beginPath();
    ctx.ellipse(-6.3, cy + 0.7, 1.5, 2.3, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // rosto
    ctx.fillStyle = sGrad(ctx, 0, cy - 6.8, cy + 6.8, [[0, '#d9ad82'], [0.55, '#c99b72'], [1, '#b07f58']]);
    ctx.beginPath();
    ctx.arc(0, cy, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // olhos
    ctx.fillStyle = '#2a1c16';
    ctx.beginPath();
    ctx.ellipse(-2.3, cy - 0.2, 0.85, 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.5, cy - 0.2, 0.85, 1.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // sobrancelhas
    ctx.strokeStyle = 'rgba(90,55,35,.7)';
    ctx.lineWidth = 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.5, cy - 2.3);
    ctx.lineTo(-1.4, cy - 2.7);
    ctx.moveTo(1.7, cy - 2.7);
    ctx.lineTo(3.7, cy - 2.3);
    ctx.stroke();

    // nariz e boca
    ctx.fillStyle = 'rgba(160,110,75,.45)';
    ctx.beginPath();
    ctx.ellipse(0.7, cy + 1.2, 0.8, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,34,.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-1.2, cy + 3.4);
    ctx.quadraticCurveTo(0.2, cy + 3.9, 1.6, cy + 3.3);
    ctx.stroke();

    if (classId === 'warrior') {
      // elmo de aço
      const steel = sGrad(ctx, 0, -43.5, -32.5, [[0, '#c9cbd3'], [0.5, '#9295a0'], [1, '#666a75']]);
      ctx.fillStyle = steel;
      ctx.beginPath();
      ctx.arc(0, -36.4, 7.5, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      // faixa da testa
      H.roundRect(ctx, -7.6, -37.2, 15.2, 3, 1.4);
      ctx.fill();
      // guarda do nariz
      ctx.fillRect(-1.4, -37.2, 2.8, 6.4);
      // brilho
      ctx.strokeStyle = 'rgba(255,255,255,.4)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(-1.2, -37.6, 5.2, Math.PI * 1.12, Math.PI * 1.5);
      ctx.stroke();
      // pluma
      ctx.fillStyle = '#b5503a';
      ctx.beginPath();
      ctx.ellipse(-1.2, -44.8, 3.4, 2, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,170,120,.35)';
      ctx.beginPath();
      ctx.ellipse(-2, -45.4, 1.8, 1, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // rebites
      ctx.fillStyle = '#d9c08a';
      ctx.beginPath();
      ctx.arc(-5.4, -35.6, 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(5.4, -35.6, 0.75, 0, Math.PI * 2);
      ctx.fill();
    } else if (classId === 'archer') {
      // capuz
      ctx.fillStyle = sGrad(ctx, 0, -47, -31, [[0, H.shade(col, 0.16)], [1, H.shade(col, -0.46)]]);
      ctx.beginPath();
      ctx.moveTo(-8.6, -32);
      ctx.quadraticCurveTo(-9.4, -43.5, -0.6, -46.8);
      ctx.quadraticCurveTo(9, -43.5, 8.4, -32);
      ctx.quadraticCurveTo(5, -35.2, 0.5, -35.2);
      ctx.quadraticCurveTo(-4.6, -35.2, -8.6, -32);
      ctx.closePath();
      ctx.fill();
      // sombra interna
      ctx.fillStyle = 'rgba(6,10,6,.35)';
      ctx.beginPath();
      ctx.ellipse(0.8, -34.6, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // costura
      ctx.strokeStyle = 'rgba(0,0,0,.25)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-0.5, -46.6);
      ctx.quadraticCurveTo(2, -43, 1, -36);
      ctx.stroke();
      // ponta do capuz
      ctx.fillStyle = '#2e4a2f';
      ctx.beginPath();
      ctx.moveTo(-5, -41);
      ctx.quadraticCurveTo(-12, -43, -10.5, -47.5);
      ctx.quadraticCurveTo(-7, -46, -5, -41);
      ctx.closePath();
      ctx.fill();
    } else {
      // capuz de mago
      ctx.fillStyle = sGrad(ctx, 0, -50.5, -30.5, [[0, H.shade(col, 0.18)], [1, H.shade(col, -0.52)]]);
      ctx.beginPath();
      ctx.moveTo(-8.4, -31.5);
      ctx.quadraticCurveTo(-10.6, -44, -1.2, -50.5);
      ctx.quadraticCurveTo(3.4, -47, 8.4, -31.5);
      ctx.quadraticCurveTo(5, -36, 0.5, -35.8);
      ctx.quadraticCurveTo(-5, -36, -8.4, -31.5);
      ctx.closePath();
      ctx.fill();
      // sombra interna
      ctx.fillStyle = 'rgba(7,11,28,.62)';
      ctx.beginPath();
      ctx.ellipse(1, -33.8, 5.4, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // olhos brilhantes
      const pulse = 0.65 + Math.sin(time * 3.4) * 0.2;
      sGlow(ctx, -1.7, -33.7, 3.4 * pulse, 'rgba(150,210,255,.9)', 'rgba(60,130,255,0)');
      sGlow(ctx, 3, -33.7, 3.4 * pulse, 'rgba(150,210,255,.9)', 'rgba(60,130,255,0)');
      ctx.fillStyle = '#e4f1ff';
      ctx.beginPath();
      ctx.arc(-1.7, -33.7, 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(3, -33.7, 0.85, 0, Math.PI * 2);
      ctx.fill();
      // borda dourada
      ctx.strokeStyle = 'rgba(201,168,106,.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-8.2, -32.2);
      ctx.quadraticCurveTo(-5, -36.6, 0.4, -36.4);
      ctx.quadraticCurveTo(5.4, -36.4, 8.2, -32.2);
      ctx.stroke();
    }
  }

  function drawPlayer(ctx, cam, p, time) {
    const s = H.screen(p.x, p.y, cam);
    const flip = (p.facing.x - p.facing.y) < 0 ? -1 : 1;
    const col = p.def.color;
    const moving = !!p.moving;
    const bob = moving ? Math.abs(Math.sin(p.walkPhase)) * 2.2 : Math.sin(p.animTime * 2) * 0.8;
    const swing = moving ? Math.sin(p.walkPhase) * 5 : 0;
    const attackP = p.attackAnim > 0 ? 1 - p.attackAnim / 0.3 : 0;

    H.shadow(ctx, s.x, s.y + 1, 15, 6.5, 0.38);

    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // ---- pernas e botas ----
    const legBack = -swing * 0.5;
    const legFront = swing * 0.5;
    sLimb(ctx, -3.2, -14, -3.2 + legBack, -5.5, 5, H.shade(col, -0.66));
    sLimb(ctx, 3.2, -14, 3.2 + legFront, -5.5, 5, H.shade(col, -0.54));
    ctx.fillStyle = '#231b16';
    H.roundRect(ctx, -3.2 + legBack - 2.8, -6, 7.4, 5, 2.2);
    ctx.fill();
    H.roundRect(ctx, 3.2 + legFront - 2.8, -6, 7.4, 5, 2.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    ctx.fillRect(-3.2 + legBack - 2.2, -5.5, 4.5, 1.2);
    ctx.fillRect(3.2 + legFront - 2.2, -5.5, 4.5, 1.2);

    // ---- braço de trás ----
    const armSwing = moving ? Math.sin(p.walkPhase + Math.PI) * 2.4 : 0;
    sLimb(ctx, -6.5, -25, -10, -15 + armSwing, 4.6, H.shade(col, -0.6));

    // ---- torso / manto ----
    const robeHem = p.classId === 'mage' ? -2.4 : -8.5;
    const hemW = p.classId === 'mage' ? 10.4 : 9.2;
    ctx.beginPath();
    ctx.moveTo(-9.4, -28);
    ctx.quadraticCurveTo(-12.4, -23, -9, -15);
    ctx.quadraticCurveTo(-10.6, robeHem + 2.5, -hemW, robeHem);
    ctx.lineTo(hemW, robeHem);
    ctx.quadraticCurveTo(10.6, robeHem + 2.5, 9, -15);
    ctx.quadraticCurveTo(12.4, -23, 9.4, -28);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -29, -2, [[0, H.shade(col, 0.12)], [0.55, H.shade(col, -0.12)], [1, H.shade(col, -0.5)]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.34)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // dobras do tecido
    ctx.strokeStyle = 'rgba(0,0,0,.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5.5, -26);
    ctx.quadraticCurveTo(-7, -16, -6.2, robeHem + 1);
    ctx.moveTo(0, -27);
    ctx.quadraticCurveTo(-0.8, -15, -0.5, robeHem + 0.8);
    ctx.moveTo(5, -26);
    ctx.quadraticCurveTo(6.2, -16, 6.2, robeHem + 1.5);
    ctx.stroke();
    // luz de contorno
    ctx.strokeStyle = 'rgba(255,235,200,.16)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, -26.5);
    ctx.quadraticCurveTo(-12.4, -22, -10.3, -13);
    ctx.stroke();

    // ---- cinto ----
    ctx.fillStyle = '#2b1f17';
    H.roundRect(ctx, -8.4, -14.8, 16.8, 3.6, 1.2);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    H.roundRect(ctx, -1.6, -14.6, 3.2, 3.2, 0.8);
    ctx.fill();
    ctx.fillStyle = '#8f7643';
    ctx.fillRect(-1, -14, 2, 2.1);

    // ---- braço da frente ----
    const frontArm = -2 - armSwing;
    sLimb(ctx, 6.5, -25, 10, -15 + frontArm, 4.8, H.shade(col, -0.06));
    ctx.fillStyle = p.classId === 'warrior' ? '#8e909a' : '#c99b72';
    ctx.beginPath();
    ctx.arc(10, -15 + frontArm, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // ---- cabeça ----
    sHead(ctx, p.classId, time, col);

    if (p.classId === 'warrior') {
      // peitoral
      const plate = p.equipment.armor
        ? sGrad(ctx, 0, -27, -11, [[0, '#b6b7c0'], [0.5, '#8e909a'], [1, '#63656f']])
        : sGrad(ctx, 0, -27, -11, [[0, H.shade(col, 0.1)], [1, H.shade(col, -0.35)]]);
      ctx.beginPath();
      ctx.moveTo(-7.4, -26.5);
      ctx.quadraticCurveTo(-8.8, -19, -6.4, -12.4);
      ctx.lineTo(6.4, -12.4);
      ctx.quadraticCurveTo(8.8, -19, 7.4, -26.5);
      ctx.quadraticCurveTo(0, -29, -7.4, -26.5);
      ctx.closePath();
      ctx.fillStyle = plate;
      ctx.fill();
      ctx.strokeStyle = 'rgba(25,25,30,.5)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // relevo central
      ctx.strokeStyle = 'rgba(255,255,255,.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -27);
      ctx.lineTo(0, -13);
      ctx.stroke();
      // gola dourada
      ctx.strokeStyle = '#b9975b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6.4, -27.4);
      ctx.quadraticCurveTo(0, -29.6, 6.4, -27.4);
      ctx.stroke();

      // saiote de placas
      ctx.fillStyle = sGrad(ctx, 0, -12, -4, [[0, '#8e909a'], [1, '#5f626c']]);
      ctx.beginPath();
      ctx.moveTo(-8.4, -11.6);
      ctx.lineTo(-8.8, -5.4);
      ctx.lineTo(-3.4, -4.6);
      ctx.lineTo(-2.8, -10.8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2.8, -10.8);
      ctx.lineTo(3.4, -4.6);
      ctx.lineTo(8.8, -5.4);
      ctx.lineTo(8.4, -11.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7d808a';
      H.roundRect(ctx, -2.4, -11.2, 4.8, 6.4, 1);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,168,106,.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-8.6, -5.7);
      ctx.lineTo(-3.4, -4.9);
      ctx.moveTo(3.4, -4.9);
      ctx.lineTo(8.6, -5.7);
      ctx.stroke();

      // ombreiras
      for (const side of [-1, 1]) {
        const px = side * 9.2;
        ctx.fillStyle = sGrad(ctx, px, -29, -22, [[0, '#a2a3ac'], [1, '#6b6c76']]);
        ctx.beginPath();
        ctx.ellipse(px, -25.5, 4.8, 4.1, side * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,30,36,.55)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = '#c9a86a';
        ctx.beginPath();
        ctx.arc(px + side * 1.6, -26.2, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // escudo
      ctx.save();
      ctx.translate(-11.5, -18);
      ctx.rotate(-0.08);
      ctx.fillStyle = '#5b4128';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.6, 7.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6d4f31';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.4, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50,34,18,.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -6.4);
      ctx.lineTo(0, 6.4);
      ctx.stroke();
      // aro metálico
      ctx.strokeStyle = '#b09a68';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.4, 7.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      // boss
      ctx.fillStyle = '#9a9ca6';
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath();
      ctx.arc(-0.7, -0.7, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // espada
      const ang = -0.55 + Math.sin(attackP * Math.PI) * 2.2;
      if (attackP > 0.05 && attackP < 0.95) {
        ctx.save();
        ctx.translate(11, -19);
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        const trail = ctx.createLinearGradient(0, -6, 0, -34);
        trail.addColorStop(0, 'rgba(220,235,255,0)');
        trail.addColorStop(1, `rgba(220,235,255,${0.24 * Math.sin(attackP * Math.PI)})`);
        ctx.strokeStyle = trail;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(-14, -22);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(11, -19);
      ctx.rotate(ang);
      const blade = ctx.createLinearGradient(-2, 0, 3, 0);
      blade.addColorStop(0, '#8f929b');
      blade.addColorStop(0.45, '#eceef2');
      blade.addColorStop(1, '#a9adb8');
      ctx.fillStyle = blade;
      ctx.beginPath();
      ctx.moveTo(-2.4, -5);
      ctx.lineTo(-1.8, -27);
      ctx.lineTo(0, -30.5);
      ctx.lineTo(1.8, -27);
      ctx.lineTo(2.4, -5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,42,52,.5)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120,128,140,.7)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, -26);
      ctx.stroke();
      // guarda
      ctx.fillStyle = '#b99a5e';
      H.roundRect(ctx, -5.2, -6.3, 10.4, 2.2, 1);
      ctx.fill();
      // cabo
      ctx.strokeStyle = '#4a3522';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -4.5);
      ctx.lineTo(0, 4.5);
      ctx.stroke();
      // pomo
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath();
      ctx.arc(0, 5.2, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // manopla
      ctx.fillStyle = '#8e909a';
      ctx.beginPath();
      ctx.arc(10, -15 + frontArm, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.classId === 'archer') {
      // gibão de couro
      ctx.fillStyle = sGrad(ctx, 0, -28, -12, [[0, '#6b5637'], [1, '#4a3a24']]);
      ctx.beginPath();
      ctx.moveTo(-7.2, -27.4);
      ctx.quadraticCurveTo(-8.4, -19, -6.6, -13);
      ctx.lineTo(6.6, -13);
      ctx.quadraticCurveTo(8.4, -19, 7.2, -27.4);
      ctx.quadraticCurveTo(0, -30, -7.2, -27.4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,14,8,.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // cordões centrais
      ctx.strokeStyle = '#c9b18d';
      ctx.lineWidth = 0.9;
      for (let i = 0; i < 4; i++) {
        const yy = -25 + i * 3;
        ctx.beginPath();
        ctx.moveTo(-1.4, yy);
        ctx.lineTo(1.4, yy + 1.4);
        ctx.moveTo(1.4, yy);
        ctx.lineTo(-1.4, yy + 1.4);
        ctx.stroke();
      }
      // tira de couro
      ctx.strokeStyle = 'rgba(30,22,14,.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6.6, -24);
      ctx.lineTo(6.6, -22);
      ctx.stroke();

      // abas laterais da capa
      ctx.fillStyle = H.shade('#78b57c', -0.34);
      ctx.beginPath();
      ctx.moveTo(-8.8, -11.8);
      ctx.lineTo(-10.4, -4.6);
      ctx.lineTo(-4.6, -4.2);
      ctx.lineTo(-4, -11);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -11);
      ctx.lineTo(4.6, -4.2);
      ctx.lineTo(10.4, -4.6);
      ctx.lineTo(8.8, -11.8);
      ctx.closePath();
      ctx.fill();

      // aljava
      ctx.save();
      ctx.translate(-7.5, -18);
      ctx.rotate(-0.32);
      ctx.fillStyle = '#4a3421';
      H.roundRect(ctx, -3, -12, 6, 15, 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = '#7a5a34';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-1.6 + i * 1.6, -11);
        ctx.lineTo(-2.4 + i * 1.6, -18);
        ctx.stroke();
        ctx.fillStyle = i === 1 ? '#c9b18d' : '#b4503c';
        ctx.beginPath();
        ctx.moveTo(-2.4 + i * 1.6, -18);
        ctx.lineTo(-4 + i * 1.6, -16.4);
        ctx.lineTo(-2.4 + i * 1.6, -15.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = '#2e2118';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-2.6, -9);
      ctx.lineTo(2.6, -5);
      ctx.stroke();
      ctx.restore();

      // braçadeira
      ctx.save();
      ctx.translate(9.6, -16 + frontArm);
      ctx.fillStyle = '#3f2f1e';
      H.roundRect(ctx, -2.8, -2.6, 5.6, 5.2, 1.4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,177,141,.5)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-2.3, -0.8);
      ctx.lineTo(2.3, -0.8);
      ctx.moveTo(-2.3, 1);
      ctx.lineTo(2.3, 1);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#c99b72';
      ctx.beginPath();
      ctx.arc(10.6, -13.8 + frontArm, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // arco
      ctx.save();
      ctx.translate(11.5, -18.5);
      const pull = attackP > 0 ? 7 * Math.sin(attackP * Math.PI) : 0;
      ctx.strokeStyle = '#6b4b2b';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(10, -8, 10, 0);
      ctx.quadraticCurveTo(10, 8, 0, 16);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(198,160,110,.5)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-0.4, -15);
      ctx.quadraticCurveTo(8, -8, 8, 0);
      ctx.stroke();
      // corda
      ctx.strokeStyle = 'rgba(235,225,205,.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(-pull, 0);
      ctx.lineTo(0, 16);
      ctx.stroke();
      // flecha
      if (pull > 1) {
        ctx.strokeStyle = '#c9b18d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-pull - 4, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.fillStyle = '#b9a98f';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(9.5, -2.4);
        ctx.lineTo(9.5, 2.4);
        ctx.closePath();
        ctx.fill();
      }
      // empunhadura
      ctx.strokeStyle = '#3e2d1d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(9.4, -2.2);
      ctx.lineTo(9.4, 2.2);
      ctx.stroke();
      ctx.restore();
    } else {
      // manto: barra dourada
      ctx.strokeStyle = 'rgba(201,168,106,.8)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-10, -2.9);
      ctx.quadraticCurveTo(0, -0.4, 10, -2.9);
      ctx.stroke();
      // faixa transversal
      ctx.fillStyle = 'rgba(30,48,96,.85)';
      ctx.beginPath();
      ctx.moveTo(-7.5, -24);
      ctx.lineTo(-2, -26.2);
      ctx.lineTo(8, -13.5);
      ctx.lineTo(4.2, -11);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,168,106,.55)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      // manto de ombros
      ctx.fillStyle = sGrad(ctx, 0, -30, -22, [[0, H.shade(col, 0.05)], [1, H.shade(col, -0.4)]]);
      ctx.beginPath();
      ctx.moveTo(-10, -26);
      ctx.quadraticCurveTo(-10.5, -30, -6.5, -30);
      ctx.quadraticCurveTo(0, -28.5, 6.5, -30);
      ctx.quadraticCurveTo(10.5, -30, 10, -26);
      ctx.quadraticCurveTo(0, -22.6, -10, -26);
      ctx.closePath();
      ctx.fill();
      // fecho dourado
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath();
      ctx.arc(0, -26.8, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9ec2ff';
      ctx.beginPath();
      ctx.arc(0, -26.8, 0.6, 0, Math.PI * 2);
      ctx.fill();

      // manga larga
      ctx.fillStyle = sGrad(ctx, 6, -26, 12, -13, [[0, H.shade(col, 0.02)], [1, H.shade(col, -0.44)]]);
      ctx.beginPath();
      ctx.moveTo(6.2, -27);
      ctx.quadraticCurveTo(11.5, -24, 12.6, -17);
      ctx.quadraticCurveTo(11, -13.5, 8.6, -14);
      ctx.quadraticCurveTo(6.4, -20, 5.4, -25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c99b72';
      ctx.beginPath();
      ctx.arc(10.4, -13.6 + frontArm * 0.35, 1.9, 0, Math.PI * 2);
      ctx.fill();

      // cajado
      const tilt = 0.1 + (attackP > 0 ? Math.sin(attackP * Math.PI) * 0.5 : 0);
      ctx.save();
      ctx.translate(12.5, -13);
      ctx.rotate(tilt);
      ctx.strokeStyle = '#5a4330';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(0, -38);
      ctx.stroke();
      // veios
      ctx.strokeStyle = 'rgba(160,130,90,.5)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 7; i++) {
        const y = -2 - i * 4.5;
        ctx.beginPath();
        ctx.moveTo(-1.2, y);
        ctx.lineTo(1.4, y - 2);
        ctx.stroke();
      }
      // garra
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-2, -38);
      ctx.quadraticCurveTo(-4, -42, 0, -43);
      ctx.moveTo(2, -38);
      ctx.quadraticCurveTo(4, -42, 0, -43);
      ctx.stroke();
      // orbe
      const glow = 0.65 + Math.sin(time * 4) * 0.18 + attackP * 0.5;
      sGlow(ctx, 0, -43.5, 15 * glow, 'rgba(150,200,255,.95)', 'rgba(60,100,220,0)');
      ctx.fillStyle = '#cfe4ff';
      ctx.beginPath();
      ctx.arc(0, -43.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath();
      ctx.arc(-1, -44.6, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // runas orbitando
      for (let i = 0; i < 3; i++) {
        const a = time * 1.5 + i * 2.09;
        const rx = Math.cos(a) * 9;
        const ry = -43.5 + Math.sin(a) * 3;
        ctx.save();
        ctx.globalAlpha = 0.45 + Math.sin(a) * 0.25;
        ctx.strokeStyle = '#9ec2ff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx - 1.3, ry - 1.3);
        ctx.lineTo(rx + 1.3, ry + 1.3);
        ctx.moveTo(rx + 1.3, ry - 1.3);
        ctx.lineTo(rx - 1.3, ry + 1.3);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // crucifixo carregado na mão
    if (p.countItem && p.countItem('crucifix') > 0) {
      const pulse = 0.55 + Math.sin(time * 3.1) * 0.16;
      ctx.save();
      ctx.translate(-13, -21);
      ctx.rotate(-0.12);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, -1, 0, 0, -1, 16);
      g.addColorStop(0, `rgba(255,225,140,${pulse * 0.8})`);
      g.addColorStop(0.5, `rgba(240,200,90,${pulse * 0.32})`);
      g.addColorStop(1, 'rgba(240,200,90,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -1, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#f0cf70';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 7);
      ctx.moveTo(-5, -3);
      ctx.lineTo(5, -3);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(0, -3, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    if (p.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.6, p.hitFlash * 3);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 20 - bob, 16, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSkeleton(ctx, cam, e, time, weapon, style) {
    style = style || {};
    const bone = style.bone || '#cfc6b2';
    const dark = style.dark || '#8f8778';
    const eye = style.eye || 'rgba(220,60,50,.8)';
    const sc = style.scale || 1;

    const s = H.screen(e.x, e.y, cam);
    const flip = (e.facing.x - e.facing.y) < 0 ? -1 : 1;
    H.shadow(ctx, s.x, s.y, 14 * sc, 6 * sc, 0.32);
    const bob = Math.sin(e.walkPhase * 2) * 1.4;
    const wind = e.winding > 0 ? 1 - e.winding / (e.windupTime || 0.38) : 0;
    const atk = e.attackAnim > 0 ? 1 - e.attackAnim / 0.4 : 0;

    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip * sc, sc);

    // pernas
    ctx.strokeStyle = bone;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    const sw = Math.sin(e.walkPhase) * 4;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(-4 + sw * 0.4, -6);
    ctx.lineTo(-6 + sw * 0.5, -1);
    ctx.moveTo(4, -14);
    ctx.lineTo(4 - sw * 0.4, -6);
    ctx.lineTo(6 - sw * 0.5, -1);
    ctx.stroke();

    // pélvis e coluna
    ctx.fillStyle = bone;
    ctx.beginPath();
    ctx.ellipse(0, -15, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = bone;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, -31);
    ctx.stroke();

    // costelas
    ctx.strokeStyle = bone;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -19 - i * 4, 7 - i * 0.6, 3.2, 0, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }

    // tanga
    ctx.fillStyle = 'rgba(50,40,34,.75)';
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.lineTo(6, -15);
    ctx.lineTo(4, -9);
    ctx.lineTo(0, -11);
    ctx.lineTo(-4, -8);
    ctx.closePath();
    ctx.fill();

    // braço esquerdo
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, -28);
    ctx.lineTo(-11, -20);
    ctx.lineTo(-9, -14);
    ctx.stroke();

    // braço direito: espada ou arco
    if (weapon === 'bow') {
      const draw = e.attackAnim > 0 ? Math.min(1, e.attackAnim / 0.5) : 0;
      ctx.save();
      ctx.translate(7, -27);
      ctx.rotate(-0.15 - draw * 0.25);
      ctx.strokeStyle = bone;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(4, 8);
      ctx.stroke();
      // arco
      ctx.translate(5, 9);
      ctx.rotate(-0.45);
      ctx.strokeStyle = '#8a6238';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 13, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
      // corda
      ctx.strokeStyle = 'rgba(235,225,195,.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(-Math.PI * 0.55) * 13, Math.sin(-Math.PI * 0.55) * 13);
      ctx.lineTo(-2 - draw * 4, 0);
      ctx.lineTo(Math.cos(Math.PI * 0.55) * 13, Math.sin(Math.PI * 0.55) * 13);
      ctx.stroke();
      // flecha encaixada
      if (draw > 0.05) {
        ctx.strokeStyle = '#d8c7a4';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
      }
      ctx.restore();
    } else if (weapon === 'claw') {
      const armAng = -0.2 - wind * 1.6 + atk * 2.4;
      ctx.save();
      ctx.translate(7, -26);
      ctx.rotate(armAng);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(3, 10);
      ctx.stroke();
      ctx.translate(3, 10);
      ctx.strokeStyle = bone;
      ctx.lineWidth = 1.6;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 2, 0);
        ctx.lineTo(i * 4 + 3, 7);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      const armAng = -0.3 - wind * 1.9 + atk * 2.2;
      const bladeDown = style.bigBlade ? 24 : 17;
      const bladeUp = style.bigBlade ? 25 : 17;
      ctx.save();
      ctx.translate(7, -27);
      ctx.rotate(armAng);
      ctx.strokeStyle = bone;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(2, 9);
      ctx.stroke();
      ctx.translate(2, 9);
      ctx.rotate(-0.5);
      ctx.strokeStyle = '#8f6a4a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, bladeDown);
      ctx.stroke();
      ctx.strokeStyle = '#b7a88a';
      ctx.lineWidth = style.bigBlade ? 3.6 : 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -bladeUp);
      ctx.stroke();
      ctx.strokeStyle = '#5a4028';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(style.bigBlade ? -6 : -4, -1);
      ctx.lineTo(style.bigBlade ? 6 : 4, -1);
      ctx.stroke();
      ctx.restore();
    }

    if (style.armor) {
      // peitoral e ombreiras
      ctx.fillStyle = '#3d3c46';
      ctx.beginPath();
      ctx.moveTo(-8, -31);
      ctx.lineTo(8, -31);
      ctx.lineTo(7, -17);
      ctx.lineTo(0, -13);
      ctx.lineTo(-7, -17);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#76737f';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = '#8f8b98';
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(0, -15);
      ctx.stroke();
      ctx.fillStyle = '#4a4954';
      ctx.beginPath();
      ctx.ellipse(-7, -29, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7, -29, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2f2e36';
      ctx.fillRect(-7, -18, 14, 3);
    }

    // crânio
    ctx.fillStyle = bone;
    ctx.beginPath();
    ctx.arc(0, -37, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4, -34, 8, 5);
    ctx.fillStyle = '#241a16';
    ctx.beginPath();
    ctx.arc(-2.8, -38, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2.8, -38, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = eye;
    ctx.beginPath();
    ctx.arc(-2.8, -38, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2.8, -38, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,40,.6)';
    ctx.lineWidth = 0.8;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 2, -31);
      ctx.lineTo(i * 2, -29);
      ctx.stroke();
    }

    if (style.armor) {
      // elmo: calota e protetor nasal
      ctx.fillStyle = '#3d3c46';
      ctx.beginPath();
      ctx.arc(0, -38, 8.4, Math.PI * 1.02, Math.PI * 1.98);
      ctx.fill();
      ctx.fillStyle = '#4a4954';
      ctx.fillRect(-8.5, -40, 17, 2.2);
      ctx.fillStyle = '#5a5864';
      ctx.fillRect(-1.2, -40, 2.4, 9);
    }

    ctx.restore();

    if (e.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.7, e.hitFlash * 4);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 22 - bob, 13, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ============================================================
     NECROMANTE
     ============================================================ */
  function drawNecromancer(ctx, cam, e, time, style) {
    style = style || {};
    const cloak = style.cloak || '#2a1b3e';
    const trim = style.trim || '#6b4a9a';
    const inner = style.inner || '#3a2555';
    const hood = style.hood || '#1e1330';
    const auraRgb = style.aura || '150,90,220';
    const orbRgb = style.orb || '225,185,255';
    const orbMid = style.orbMid || '150,90,230';
    const orbOuter = style.orbOuter || '90,30,160';
    const orbCore = style.orbCore || '#d8b6ff';

    const s = H.screen(e.x, e.y, cam);
    const flip = (e.facing.x - e.facing.y) < 0 ? -1 : 1;
    H.shadow(ctx, s.x, s.y, 16, 7, 0.36);
    const bob = Math.sin(e.animTime * 2.1) * 1.8;
    const wind = e.winding > 0 ? 1 - e.winding / 0.6 : 0;

    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // aura sombria
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = 0.12 + Math.sin(time * 3 + e.x) * 0.04;
    const ag = ctx.createRadialGradient(0, -22, 2, 0, -22, 36);
    ag.addColorStop(0, `rgba(${auraRgb},${aura})`);
    ag.addColorStop(1, `rgba(${auraRgb},0)`);
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, -22, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // manto
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(-7, -30);
    ctx.quadraticCurveTo(0, -38, 7, -30);
    ctx.lineTo(10, -2);
    ctx.quadraticCurveTo(0, 4, -10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // faixa interna
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(-3, -28);
    ctx.lineTo(3, -28);
    ctx.lineTo(4, -4);
    ctx.closePath();
    ctx.fill();

    // cinto
    ctx.strokeStyle = trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -18);
    ctx.lineTo(8, -18);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(0, -18, 2, 0, Math.PI * 2);
    ctx.fill();

    // capuz
    ctx.fillStyle = hood;
    ctx.beginPath();
    ctx.moveTo(-9, -30);
    ctx.quadraticCurveTo(0, -46, 9, -30);
    ctx.quadraticCurveTo(0, -25, -9, -30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // rosto vazio
    ctx.fillStyle = '#07040c';
    ctx.beginPath();
    ctx.ellipse(0, -33, 5.6, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // olhos brilhantes
    const glow = 0.55 + Math.sin(time * 5) * 0.3;
    ctx.fillStyle = `rgba(${orbRgb},${glow})`;
    ctx.beginPath();
    ctx.arc(-2.3, -34, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2.3, -34, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // braço esquerdo
    ctx.strokeStyle = cloak;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -26);
    ctx.lineTo(-12, -18);
    ctx.lineTo(-10, -12);
    ctx.stroke();

    // braço direito + arma
    ctx.save();
    ctx.translate(8, -25);
    ctx.rotate(-0.1 + wind * 0.55);
    ctx.strokeStyle = cloak;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(5, 9);
    ctx.stroke();
    if (style.scythe) {
      // foice da Morte
      ctx.strokeStyle = '#4a3a2a';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(8, 18);
      ctx.lineTo(8, -26);
      ctx.stroke();
      ctx.fillStyle = '#b8c8b8';
      ctx.beginPath();
      ctx.moveTo(8, -26);
      ctx.quadraticCurveTo(22, -35, 31, -25);
      ctx.quadraticCurveTo(22, -29, 10, -22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e8fff0';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      // cajado
      ctx.strokeStyle = '#5a4630';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(8, 15);
      ctx.lineTo(8, -22);
      ctx.stroke();
      // orbe
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const og = ctx.createRadialGradient(8, -25, 0, 8, -25, 11);
      og.addColorStop(0, `rgba(${orbRgb},.95)`);
      og.addColorStop(0.45, `rgba(${orbMid},.6)`);
      og.addColorStop(1, `rgba(${orbOuter},0)`);
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(8, -25, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = orbCore;
      ctx.beginPath();
      ctx.arc(8, -25, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // runas flutuantes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = time * 1.4 + i * (Math.PI * 2 / 3);
      const rx = Math.cos(a) * 15;
      const ry = -24 + Math.sin(a) * 6;
      ctx.fillStyle = `rgba(${auraRgb},${0.35 + Math.sin(a) * 0.15})`;
      ctx.beginPath();
      ctx.arc(rx, ry, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // coroa do Rei Lich
    if (style.crown) {
      ctx.fillStyle = '#c9a24a';
      ctx.beginPath();
      ctx.moveTo(-7, -45);
      ctx.lineTo(-8, -54);
      ctx.lineTo(-3, -49);
      ctx.lineTo(0, -57);
      ctx.lineTo(3, -49);
      ctx.lineTo(8, -54);
      ctx.lineTo(7, -45);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a6a2a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#ffe8b0';
      ctx.beginPath();
      ctx.arc(0, -50, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (e.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.7, e.hitFlash * 4);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 24 - bob, 14, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ============================================================
     ESPECTRO
     ============================================================ */
  function drawWraith(ctx, cam, e, time) {
    const s = H.screen(e.x, e.y, cam);
    const flip = (e.facing.x - e.facing.y) < 0 ? -1 : 1;
    H.shadow(ctx, s.x, s.y, 15, 6, 0.22);
    const bob = Math.sin(e.animTime * 2.4) * 2.2;
    const wind = e.winding > 0 ? 1 - e.winding / (e.windupTime || 0.55) : 0;
    const atk = e.attackAnim > 0 ? 1 - e.attackAnim / 0.5 : 0;

    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // aura etérea
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = 0.10 + Math.sin(time * 3.2 + e.x) * 0.04;
    const ag = ctx.createRadialGradient(0, -26, 2, 0, -26, 34);
    ag.addColorStop(0, `rgba(110,220,220,${aura})`);
    ag.addColorStop(1, 'rgba(30,90,95,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, -26, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // manto esfarrapado
    ctx.fillStyle = 'rgba(30,58,62,.92)';
    ctx.beginPath();
    ctx.moveTo(-11, -6);
    ctx.quadraticCurveTo(-14, -22, -8, -34);
    ctx.quadraticCurveTo(0, -40, 8, -34);
    ctx.quadraticCurveTo(14, -22, 11, -6);
    ctx.lineTo(7, 2);
    ctx.lineTo(4, -4);
    ctx.lineTo(1, 3);
    ctx.lineTo(-2, -4);
    ctx.lineTo(-5, 3);
    ctx.lineTo(-8, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,220,220,.35)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // faixa interna
    ctx.fillStyle = 'rgba(18,38,42,.9)';
    ctx.beginPath();
    ctx.moveTo(-3, -8);
    ctx.lineTo(-2, -30);
    ctx.lineTo(2, -30);
    ctx.lineTo(3, -8);
    ctx.closePath();
    ctx.fill();

    // capuz
    ctx.fillStyle = 'rgba(20,42,46,.96)';
    ctx.beginPath();
    ctx.moveTo(-10, -31);
    ctx.quadraticCurveTo(0, -48, 10, -31);
    ctx.quadraticCurveTo(0, -25, -10, -31);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,210,210,.4)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // rosto vazio
    ctx.fillStyle = '#04090c';
    ctx.beginPath();
    ctx.ellipse(0, -34, 5.4, 6.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // olhos
    const glow = 0.6 + Math.sin(time * 5.2) * 0.3;
    ctx.fillStyle = `rgba(150,255,245,${glow})`;
    ctx.beginPath();
    ctx.arc(-2.2, -35, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(2.2, -35, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // braço esquerdo
    ctx.strokeStyle = 'rgba(90,160,165,.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.lineTo(-14, -17 + wind * 3);
    ctx.lineTo(-11, -10 + wind * 2);
    ctx.stroke();

    // mão direita canalizando a sombra
    const armAng = -0.2 - wind * 1.2 + atk * 1.6;
    ctx.save();
    ctx.translate(8, -26);
    ctx.rotate(armAng);
    ctx.strokeStyle = 'rgba(90,160,165,.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(6, 10);
    ctx.stroke();
    ctx.fillStyle = `rgba(160,255,245,${0.5 + wind * 0.4})`;
    ctx.beginPath();
    ctx.arc(6, 11, 2.6 + wind * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // fragmentos de alma
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = time * 1.2 + i * (Math.PI * 2 / 3);
      ctx.fillStyle = `rgba(140,240,235,${0.25 + Math.sin(a) * 0.12})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 15, -22 + Math.sin(a * 1.3) * 10, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();

    if (e.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.7, e.hitFlash * 4);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 24 - bob, 14, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawEnemy(ctx, cam, e, time) {
    if (e.type === 'archer') drawSkeleton(ctx, cam, e, time, 'bow');
    else if (e.type === 'necromancer') drawNecromancer(ctx, cam, e, time);
    else if (e.type === 'lichking') drawNecromancer(ctx, cam, e, time, {
      cloak: '#4a1418', trim: '#c9a24a', inner: '#6a1e1e', hood: '#2a0a0c',
      aura: '255,120,70', orb: '255,220,150', orbMid: '255,150,70',
      orbOuter: '180,50,20', orbCore: '#ffe8b0', crown: true
    });
    else if (e.type === 'death') drawNecromancer(ctx, cam, e, time, {
      cloak: '#1c2a22', trim: '#8fb89a', inner: '#26382c', hood: '#101a14',
      aura: '150,235,180', orb: '210,255,220', orbMid: '120,220,150',
      orbOuter: '40,120,70', orbCore: '#e8fff0', scythe: true
    });
    else if (e.type === 'wraith') drawWraith(ctx, cam, e, time);
    else if (e.type === 'ghoul') drawSkeleton(ctx, cam, e, time, 'claw', { bone: '#a9b892', dark: '#6f7d5f', eye: 'rgba(150,235,120,.9)', scale: 0.94 });
    else if (e.type === 'boneknight') drawSkeleton(ctx, cam, e, time, 'sword', { bone: '#c2beb2', dark: '#8a857a', eye: 'rgba(255,110,80,.9)', scale: 1.14, armor: true, bigBlade: true });
    else if (e.type === 'dummy') drawDummy(ctx, cam, e, time);
    else drawSkeleton(ctx, cam, e, time, 'sword');
  }

  function drawDummy(ctx, cam, e, time) {
    const s = H.screen(e.x, e.y, cam);
    H.shadow(ctx, s.x, s.y, 18, 8, 0.34);
    const bob = Math.sin(e.animTime * 1.6) * 0.6;

    ctx.save();
    ctx.translate(s.x, s.y - bob);

    // base
    ctx.fillStyle = '#2f2a25';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // poste
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(-3, -52, 6, 52);
    ctx.fillStyle = '#3d2f20';
    ctx.fillRect(-3, -52, 2, 52);

    // travessa dos braços
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(-19, -42, 38, 4);
    ctx.fillStyle = '#3d2f20';
    ctx.fillRect(-19, -40, 38, 2);

    // saco de estopa
    ctx.fillStyle = '#b09a6a';
    ctx.beginPath();
    ctx.ellipse(0, -31, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a744c';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // cordas
    ctx.strokeStyle = '#6a5638';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -38);
    ctx.lineTo(10, -26);
    ctx.moveTo(10, -38);
    ctx.lineTo(-10, -26);
    ctx.stroke();

    // alvo pintado
    ctx.strokeStyle = '#b23a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -31, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b23a3a';
    ctx.beginPath();
    ctx.arc(0, -31, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // cabeça de palha
    ctx.fillStyle = '#c9b27a';
    ctx.beginPath();
    ctx.arc(0, -55, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9a8454';
    ctx.stroke();
    ctx.fillStyle = '#3a2f22';
    ctx.beginPath();
    ctx.arc(-3, -56, 1.2, 0, Math.PI * 2);
    ctx.arc(3, -56, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8c58a';
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 3, -62);
      ctx.lineTo(i * 4, -67);
      ctx.stroke();
    }

    if (e.hitFlash > 0) {
      ctx.globalAlpha = (e.hitFlash / 0.14) * 0.35;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(0, -32, 15, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // painel de dano / DPS
    if (e.dummyTimer > 0) {
      const dps = Math.round(e.dummyTotal / Math.max(0.5, e.dummyElapsed));
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(5,4,8,.72)';
      ctx.fillRect(s.x - 46, s.y - 92, 92, 30);
      ctx.strokeStyle = 'rgba(200,170,110,.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(s.x - 46, s.y - 92, 92, 30);
      ctx.fillStyle = '#f0d9a8';
      ctx.fillText(`Dano ${e.dummyTotal}`, s.x, s.y - 82);
      ctx.fillStyle = '#9fd8a8';
      ctx.fillText(`DPS ${dps}`, s.x, s.y - 68);
      ctx.restore();
    }
  }

  /* ============================================================
     BALÃO DE FALA / MARCA DE ATENÇÃO
     ============================================================ */
  const SPEECH = {
    citizen: "Ouviu falar da igreja? Dizem que há uma passagem secreta ali embaixo.",
    well: "Água fresca da praça. Boa para matar a sede.",
    campfire: "O fogo mantém o frio longe. Sente-se um pouco."
  };

  function wrapLines(ctx, text, maxW) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (line && ctx.measureText(test).width > maxW) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawSpeechBubble(ctx, cam, npc, time) {
    const text = npc.rumor || SPEECH[npc.kind] || SPEECH.citizen;
    const s = H.screen(npc.x, npc.y - 1.6, cam);
    ctx.save();
    ctx.font = '700 11px "Segoe UI", sans-serif';
    const lines = wrapLines(ctx, text, 168);
    let tw = 0;
    for (const ln of lines) tw = Math.max(tw, ctx.measureText(ln).width);
    const lineH = 14;
    const w = Math.ceil(tw) + 18;
    const h = lines.length * lineH + 10;
    const x = s.x - w / 2;
    const y = s.y - h - 46;

    // sombra do balão
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    H.roundRect(ctx, x + 2, y + 2, w, h, 5);
    ctx.fill();

    // balão
    ctx.fillStyle = 'rgba(10,8,12,.94)';
    H.roundRect(ctx, x, y, w, h, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,106,.65)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // ponta do balão
    ctx.beginPath();
    ctx.moveTo(s.x - 5, y + h - 0.5);
    ctx.lineTo(s.x + 5, y + h - 0.5);
    ctx.lineTo(s.x, y + h + 7);
    ctx.closePath();
    ctx.fillStyle = 'rgba(10,8,12,.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,106,.65)';
    ctx.stroke();

    // texto
    ctx.fillStyle = '#e2d5bd';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], s.x, y + 7 + lineH * i + lineH / 2);
    }
    ctx.restore();
  }

  function drawAttentionMark(ctx, cam, npc, time) {
    const s = H.screen(npc.x, npc.y, cam);
    const bob = Math.sin(time * 3 + npc.x * 1.7) * 2;
    const x = s.x;
    const y = s.y - 74 + bob;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 20px "Segoe UI", sans-serif';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(40,26,6,.95)';
    ctx.lineWidth = 4;
    ctx.strokeText('!', x, y);
    ctx.shadowColor = 'rgba(255,214,94,.85)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffd75e';
    ctx.fillText('!', x, y);
    ctx.restore();
  }

  /* ============================================================
     VENDEDORES
     ============================================================ */
  function drawVendor(ctx, cam, npc, player, time) {
    switch (npc.kind) {
      case 'smith': drawSmith(ctx, cam, npc, player, time); break;
      case 'witch': drawWitch(ctx, cam, npc, player, time); break;
      case 'hunter': drawHunter(ctx, cam, npc, player, time); break;
      case 'citizen': drawCitizen(ctx, cam, npc, player, time); break;
      default: drawMerchant(ctx, cam, npc, player, time); break;
    }
    // Balão de fala aparece apenas ao clicar no vendedor (sayTimer).
    // Enquanto não fala, uma exclamação chama a atenção do jogador.
    if (npc.sayTimer > 0) {
      drawSpeechBubble(ctx, cam, npc, time);
    } else if (npc.vendor) {
      drawAttentionMark(ctx, cam, npc, time);
    }
  }

  function drawMerchant(ctx, cam, npc, player, time) {
    const s = H.screen(npc.x, npc.y, cam);
    const flip = player && player.x < npc.x ? -1 : 1;
    H.shadow(ctx, s.x, s.y + 1, 16, 7, 0.35);
    const bob = Math.sin(time * 1.8) * 1.2;
    const sway = Math.sin(time * 1.35) * 0.6;
    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // pernas e botas
    ctx.fillStyle = '#2a201a';
    ctx.fillRect(-7, -8, 5, 8);
    ctx.fillRect(2, -8, 5, 8);
    ctx.fillStyle = '#1c1512';
    H.roundRect(ctx, -7.6, -3.2, 6, 3.2, 1.2);
    ctx.fill();
    H.roundRect(ctx, 1.6, -3.2, 6, 3.2, 1.2);
    ctx.fill();

    // casaco
    ctx.beginPath();
    ctx.moveTo(-9, -27);
    ctx.quadraticCurveTo(-15, -18, -13, -3);
    ctx.lineTo(13, -3);
    ctx.quadraticCurveTo(15, -18, 9, -27);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -28, -2, [[0, '#5e4a34'], [0.55, '#4a3a28'], [1, '#33271c']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // colete
    ctx.fillStyle = '#7a613c';
    ctx.beginPath();
    ctx.moveTo(-7.5, -25);
    ctx.quadraticCurveTo(-8.5, -14, -7, -5);
    ctx.lineTo(7, -5);
    ctx.quadraticCurveTo(8.5, -14, 7.5, -25);
    ctx.quadraticCurveTo(0, -28, -7.5, -25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.beginPath();
    ctx.moveTo(-6.4, -24);
    ctx.quadraticCurveTo(-6.8, -16, -5.6, -6);
    ctx.lineTo(-3.6, -6);
    ctx.quadraticCurveTo(-4.8, -16, -4.4, -24);
    ctx.closePath();
    ctx.fill();
    // botões
    ctx.fillStyle = '#c9a86a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, -22 + i * 4, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    // cinto
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(-8, -12, 16, 3.4);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(-1.6, -12, 3.2, 3.4);
    // bolsa
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.ellipse(8.5, -9, 4.4, 4.8, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(8.5, -9, 4.4, -0.3, Math.PI * 0.9);
    ctx.stroke();

    // braços
    sLimb(ctx, -8, -24, -12, -14 + sway, 4.4, '#4a3a28');
    sLimb(ctx, 8, -24, 12.5, -15 - sway, 4.4, '#5a4830');
    ctx.fillStyle = '#c99b72';
    ctx.beginPath();
    ctx.arc(-12.5, -13 + sway, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, -14 - sway, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // cabeça
    ctx.fillStyle = '#b98a63';
    H.roundRect(ctx, -2.4, -31, 4.8, 4, 1.4);
    ctx.fill();
    ctx.fillStyle = sGrad(ctx, 0, -41, -28, [[0, '#d8ab80'], [1, '#b9855c']]);
    ctx.beginPath();
    ctx.arc(0, -34, 7, 0, Math.PI * 2);
    ctx.fill();
    // orelha
    ctx.fillStyle = '#c08d64';
    ctx.beginPath();
    ctx.ellipse(-6.4, -33.6, 1.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#2a1c16';
    ctx.beginPath();
    ctx.ellipse(-2.3, -34.4, 0.8, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.5, -34.4, 0.8, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // sobrancelhas
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-3.6, -36.8);
    ctx.lineTo(-1.3, -36.4);
    ctx.moveTo(1.5, -36.4);
    ctx.lineTo(3.8, -36.8);
    ctx.stroke();
    // nariz
    ctx.fillStyle = 'rgba(160,110,75,.55)';
    ctx.beginPath();
    ctx.ellipse(0.8, -32.6, 1, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // barba
    ctx.fillStyle = '#7a6244';
    ctx.beginPath();
    ctx.moveTo(-5.6, -31.6);
    ctx.quadraticCurveTo(-5, -25.5, 0, -25);
    ctx.quadraticCurveTo(5, -25.5, 5.6, -31.6);
    ctx.quadraticCurveTo(0, -29.4, -5.6, -31.6);
    ctx.fill();
    // bigode
    ctx.strokeStyle = '#8a7150';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -30.4);
    ctx.quadraticCurveTo(0, -29.2, 3, -30.4);
    ctx.stroke();
    // chapéu
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath();
    ctx.ellipse(0, -39.4, 8, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -39.4);
    ctx.quadraticCurveTo(-5, -44, 0, -44.4);
    ctx.quadraticCurveTo(5, -44, 6, -39.4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    ctx.beginPath();
    ctx.ellipse(-1, -42, 3, 1.4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // lanterna
    ctx.save();
    ctx.translate(-13, -12);
    ctx.strokeStyle = '#3a3028';
    ctx.lineWidth = 1.8;
    H.roundRect(ctx, -3.6, -7, 7.2, 9.5, 1.5);
    ctx.stroke();
    ctx.fillStyle = '#2a221c';
    ctx.fillRect(-3.6, -7.6, 7.2, 1.4);
    ctx.fillRect(-3.6, 2.5, 7.2, 1.4);
    sGlow(ctx, 0, -2, 10, 'rgba(255,205,120,.65)', 'rgba(255,160,50,0)');
    ctx.fillStyle = '#ffd58a';
    ctx.beginPath();
    ctx.ellipse(0, -2.4, 1.8, 2.8 + Math.sin(time * 9) * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawSmith(ctx, cam, npc, player, time) {
    const s = H.screen(npc.x, npc.y, cam);
    const flip = player && player.x < npc.x ? -1 : 1;
    H.shadow(ctx, s.x, s.y + 1, 18, 8, 0.36);
    const bob = Math.sin(time * 1.6 + 1.3) * 1.1;
    const breathe = Math.sin(time * 1.6) * 0.5;
    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // pernas e botas
    ctx.fillStyle = '#2a201a';
    ctx.fillRect(-10, -12, 7.2, 12);
    ctx.fillRect(2.8, -12, 7.2, 12);
    ctx.fillStyle = '#1c1512';
    H.roundRect(ctx, -10.6, -4, 8.4, 4, 1.5);
    ctx.fill();
    H.roundRect(ctx, 2.2, -4, 8.4, 4, 1.5);
    ctx.fill();

    // tronco largo
    ctx.beginPath();
    ctx.moveTo(-14, -30);
    ctx.quadraticCurveTo(-21, -17, -15, -2.5);
    ctx.lineTo(15, -2.5);
    ctx.quadraticCurveTo(21, -17, 14, -30);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -31, -2, [[0, '#5a4433'], [0.6, '#463428'], [1, '#2e2119']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // avental de couro
    ctx.fillStyle = sGrad(ctx, 0, -27, -2, [[0, '#3a2b20'], [1, '#241a13']]);
    ctx.beginPath();
    ctx.moveTo(-9, -26);
    ctx.quadraticCurveTo(-10.5, -12, -8, -2.5);
    ctx.lineTo(8, -2.5);
    ctx.quadraticCurveTo(10.5, -12, 9, -26);
    ctx.quadraticCurveTo(0, -29, -9, -26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,177,141,.28)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-7.6, -24);
    ctx.lineTo(-6, -4);
    ctx.moveTo(7.6, -24);
    ctx.lineTo(6, -4);
    ctx.stroke();
    // cinto
    ctx.fillStyle = '#1e1712';
    ctx.fillRect(-11, -14, 22, 3.4);
    ctx.fillStyle = '#a88a52';
    ctx.fillRect(-1.6, -14, 3.2, 3.4);

    // braços musculosos
    ctx.strokeStyle = '#b9845a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13, -25);
    ctx.quadraticCurveTo(-20, -19, -18.5, -13 + breathe);
    ctx.moveTo(13, -25);
    ctx.quadraticCurveTo(20, -19, 19, -14 - breathe);
    ctx.stroke();
    // pulseiras
    ctx.strokeStyle = '#4a3524';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(-19.2, -15 + breathe);
    ctx.lineTo(-18.2, -12 + breathe);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(19.8, -16 - breathe);
    ctx.lineTo(18.6, -13 - breathe);
    ctx.stroke();
    ctx.fillStyle = '#b9845a';
    ctx.beginPath();
    ctx.arc(-18.5, -12 + breathe, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(19, -13 - breathe, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // cabeça
    ctx.fillStyle = '#b9845a';
    H.roundRect(ctx, -2.8, -31, 5.6, 4.6, 1.6);
    ctx.fill();
    ctx.fillStyle = sGrad(ctx, 0, -42, -28, [[0, '#c9946a'], [1, '#a06f4c']]);
    ctx.beginPath();
    ctx.arc(0, -34.5, 7.6, 0, Math.PI * 2);
    ctx.fill();
    // brilho na careca
    ctx.strokeStyle = 'rgba(255,235,200,.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-1, -36, 5.2, Math.PI * 1.12, Math.PI * 1.55);
    ctx.stroke();
    // orelha
    ctx.fillStyle = '#b07a53';
    ctx.beginPath();
    ctx.ellipse(-7, -34, 1.6, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.ellipse(-2.6, -34.6, 0.9, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.8, -34.6, 0.9, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // sobrancelhas
    ctx.strokeStyle = '#3a2618';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4.4, -37);
    ctx.lineTo(-1.6, -36.6);
    ctx.moveTo(1.8, -36.6);
    ctx.lineTo(4.6, -37);
    ctx.stroke();
    // nariz
    ctx.fillStyle = 'rgba(140,90,60,.6)';
    ctx.beginPath();
    ctx.ellipse(1, -32.8, 1.1, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    // barba
    ctx.fillStyle = '#4a3323';
    ctx.beginPath();
    ctx.moveTo(-6.2, -32);
    ctx.quadraticCurveTo(-6.4, -24, 0, -23.4);
    ctx.quadraticCurveTo(6.4, -24, 6.2, -32);
    ctx.quadraticCurveTo(3, -29.6, 0, -29.8);
    ctx.quadraticCurveTo(-3, -29.6, -6.2, -32);
    ctx.fill();
    // bigode
    ctx.strokeStyle = '#5a4030';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3.6, -30.6);
    ctx.quadraticCurveTo(0, -29, 3.6, -30.6);
    ctx.stroke();

    // luz quente da forja
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const forge = ctx.createLinearGradient(8, -30, 22, -6);
    forge.addColorStop(0, 'rgba(255,140,60,0)');
    forge.addColorStop(1, `rgba(255,140,60,${0.16 + Math.sin(time * 5) * 0.04})`);
    ctx.fillStyle = forge;
    ctx.beginPath();
    ctx.ellipse(16, -14, 8, 16, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // martelo
    ctx.save();
    ctx.translate(20, -14 - breathe);
    ctx.rotate(0.28);
    ctx.strokeStyle = '#6b4a2c';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -16);
    ctx.stroke();
    ctx.fillStyle = sGrad(ctx, 0, -23, -14, [[0, '#9a9da8'], [1, '#5f626c']]);
    H.roundRect(ctx, -7.5, -23, 15, 7.5, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,24,.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath();
    ctx.moveTo(-6.5, -21.6);
    ctx.lineTo(6.5, -21.6);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawWitch(ctx, cam, npc, player, time) {
    const s = H.screen(npc.x, npc.y, cam);
    const flip = player && player.x < npc.x ? -1 : 1;
    H.shadow(ctx, s.x, s.y + 1, 16, 7, 0.35);
    const bob = Math.sin(time * 1.5 + 0.6) * 1.5;
    const sway = Math.sin(time * 1.2) * 0.8;
    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // manto
    ctx.beginPath();
    ctx.moveTo(-13, -28);
    ctx.quadraticCurveTo(-19, -18, -16, -2);
    ctx.lineTo(16, -2);
    ctx.quadraticCurveTo(19, -18, 13, -28);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -29, -2, [[0, '#4c3466'], [0.55, '#3b2752'], [1, '#241631']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // dobras
    ctx.strokeStyle = 'rgba(0,0,0,.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.quadraticCurveTo(-11, -14, -9, -4);
    ctx.moveTo(0, -27);
    ctx.quadraticCurveTo(0.5, -14, 0, -3);
    ctx.moveTo(7, -26);
    ctx.quadraticCurveTo(10, -14, 8, -4);
    ctx.stroke();
    // barra dourada
    ctx.strokeStyle = 'rgba(201,168,106,.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-15.4, -2.6);
    ctx.quadraticCurveTo(0, -0.4, 15.4, -2.6);
    ctx.stroke();

    // xale
    ctx.fillStyle = sGrad(ctx, 0, -30, -22, [[0, '#5d3f7a'], [1, '#3a2450']]);
    ctx.beginPath();
    ctx.moveTo(-11, -27);
    ctx.quadraticCurveTo(-11.5, -31, -6.5, -31);
    ctx.quadraticCurveTo(0, -29.4, 6.5, -31);
    ctx.quadraticCurveTo(11.5, -31, 11, -27);
    ctx.quadraticCurveTo(0, -23, -11, -27);
    ctx.closePath();
    ctx.fill();
    // fecho
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(0, -27.8, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // braços e mãos
    sLimb(ctx, -9, -25, -13, -15 + sway, 4, '#3a2450');
    sLimb(ctx, 9, -25, 13.5, -16 - sway, 4, '#4c3466');
    ctx.fillStyle = '#d2b9a6';
    ctx.beginPath();
    ctx.arc(-13.4, -14 + sway, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14, -15 - sway, 1.9, 0, Math.PI * 2);
    ctx.fill();

    // cabeça
    ctx.fillStyle = '#d2b9a6';
    H.roundRect(ctx, -2.4, -31, 4.8, 4, 1.4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -34, 6.6, 0, Math.PI * 2);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#2a1c16';
    ctx.beginPath();
    ctx.ellipse(-2.2, -34.3, 0.75, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.4, -34.3, 0.75, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // nariz
    ctx.strokeStyle = 'rgba(150,100,75,.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0.8, -33.6);
    ctx.lineTo(1.4, -32);
    ctx.stroke();
    // boca e queixo
    ctx.strokeStyle = 'rgba(110,60,45,.55)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-1.4, -31.2);
    ctx.quadraticCurveTo(0.3, -30.6, 2, -31.4);
    ctx.stroke();
    ctx.fillStyle = 'rgba(120,70,60,.5)';
    ctx.beginPath();
    ctx.arc(3.6, -32.2, 0.8, 0, Math.PI * 2);
    ctx.fill();
    // rugas
    ctx.strokeStyle = 'rgba(120,80,60,.4)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-4, -37);
    ctx.lineTo(-2, -36.6);
    ctx.moveTo(2.4, -36.6);
    ctx.lineTo(4.2, -37);
    ctx.stroke();
    // cabelo branco
    ctx.fillStyle = '#e2ded6';
    ctx.beginPath();
    ctx.arc(-3, -36, 6, Math.PI * 0.55, Math.PI * 1.75);
    ctx.quadraticCurveTo(-8.5, -29, -6.5, -26);
    ctx.quadraticCurveTo(-5.4, -31, -3.5, -33.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4.6, -34);
    ctx.quadraticCurveTo(8.4, -31, 7, -25.5);
    ctx.quadraticCurveTo(5.8, -29, 4.6, -32);
    ctx.fill();
    // chapéu pontudo
    ctx.fillStyle = '#2e1d3e';
    ctx.beginPath();
    ctx.ellipse(0, -40.5, 12.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-7.4, -40.8);
    ctx.quadraticCurveTo(-3, -50, 2, -60);
    ctx.quadraticCurveTo(7, -48, 8, -40.8);
    ctx.closePath();
    ctx.fill();
    // faixa
    ctx.fillStyle = '#4a2d63';
    ctx.fillRect(-7.6, -43, 15.4, 2.4);
    ctx.fillStyle = '#c9a86a';
    H.roundRect(ctx, -1.6, -43.2, 3.2, 2.8, 0.7);
    ctx.fill();
    // brilho na aba
    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-1, -40.6, 9.6, 2.6, 0, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();

    // cajado
    ctx.save();
    ctx.translate(15, -2);
    ctx.rotate(0.03);
    ctx.strokeStyle = '#4a3522';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -40);
    ctx.stroke();
    // nós
    ctx.strokeStyle = 'rgba(150,115,75,.5)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -8 - i * 8, 1.6, 2.2, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // orbe
    const pulse = 0.75 + Math.sin(time * 3.2) * 0.2;
    sGlow(ctx, 0, -43, 13 * pulse, 'rgba(170,255,200,.9)', 'rgba(50,180,100,0)');
    ctx.fillStyle = '#ccffdd';
    ctx.beginPath();
    ctx.arc(0, -43, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(-0.8, -44, 0.9, 0, Math.PI * 2);
    ctx.fill();
    // faíscas
    for (let i = 0; i < 2; i++) {
      const a = time * 2 + i * Math.PI;
      const sr = 6 + i * 2;
      ctx.fillStyle = `rgba(200,255,220,${0.35 + 0.3 * Math.sin(time * 3 + i)})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * sr, -43 + Math.sin(a) * sr * 0.6, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawHunter(ctx, cam, npc, player, time) {
    const s = H.screen(npc.x, npc.y, cam);
    const flip = player && player.x < npc.x ? -1 : 1;
    H.shadow(ctx, s.x, s.y + 1, 15, 6.5, 0.35);
    const bob = Math.sin(time * 1.9 + 2.1) * 1.0;
    const sway = Math.sin(time * 1.5) * 0.7;
    ctx.save();
    ctx.translate(s.x, s.y - bob);
    ctx.scale(flip, 1);

    // pernas e botas
    ctx.fillStyle = '#2f261d';
    ctx.fillRect(-6.6, -10, 5.4, 10);
    ctx.fillRect(1.4, -10, 5.4, 10);
    ctx.fillStyle = '#211912';
    H.roundRect(ctx, -7.4, -3.6, 6.6, 3.6, 1.3);
    ctx.fill();
    H.roundRect(ctx, 0.8, -3.6, 6.6, 3.6, 1.3);
    ctx.fill();

    // capa
    ctx.beginPath();
    ctx.moveTo(-10, -27);
    ctx.quadraticCurveTo(-17, -15, -13, -2);
    ctx.lineTo(13, -2);
    ctx.quadraticCurveTo(17, -15, 10, -27);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -28, -2, [[0, '#3e5234'], [0.55, '#2e3d28'], [1, '#1e291b']]);
    ctx.fill();
    // barra farpada
    ctx.fillStyle = '#1e291b';
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(-10, -5);
    ctx.lineTo(-8, -2);
    ctx.lineTo(-5, -5.4);
    ctx.lineTo(-2, -2);
    ctx.lineTo(2, -5.4);
    ctx.lineTo(5, -2);
    ctx.lineTo(8, -5.4);
    ctx.lineTo(10, -2);
    ctx.lineTo(13, -2);
    ctx.closePath();
    ctx.fill();

    // peito de couro
    ctx.fillStyle = sGrad(ctx, 0, -27, -12, [[0, '#55703f'], [1, '#3b4f2d']]);
    ctx.beginPath();
    ctx.moveTo(-7, -26.5);
    ctx.quadraticCurveTo(-8, -18, -6.4, -12);
    ctx.lineTo(6.4, -12);
    ctx.quadraticCurveTo(8, -18, 7, -26.5);
    ctx.quadraticCurveTo(0, -29, -7, -26.5);
    ctx.closePath();
    ctx.fill();
    // tiras
    ctx.strokeStyle = '#2a2016';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6.6, -23);
    ctx.lineTo(6.6, -20.5);
    ctx.stroke();
    ctx.strokeStyle = '#c9b18d';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-1, -24);
    ctx.lineTo(1, -22.4);
    ctx.moveTo(1, -24);
    ctx.lineTo(-1, -22.4);
    ctx.stroke();
    // cinto
    ctx.fillStyle = '#2a2016';
    ctx.fillRect(-7, -14.4, 14, 3);
    ctx.fillStyle = '#a88a52';
    ctx.fillRect(-1.4, -14.4, 2.8, 3);

    // braços
    sLimb(ctx, -7.5, -24, -11, -14 + sway, 4.2, '#2e3d28');
    sLimb(ctx, 7.5, -24, 11.5, -15 - sway, 4.2, '#3e5234');
    ctx.fillStyle = '#b9845a';
    ctx.beginPath();
    ctx.arc(-11.2, -13 + sway, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(12, -14 - sway, 2, 0, Math.PI * 2);
    ctx.fill();
    // braçadeiras
    ctx.fillStyle = '#4e3824';
    H.roundRect(ctx, -12.4, -16 + sway, 3.4, 4.2, 1);
    ctx.fill();
    H.roundRect(ctx, 10.6, -17 - sway, 3.4, 4.2, 1);
    ctx.fill();

    // cabeça
    ctx.fillStyle = '#b9845a';
    H.roundRect(ctx, -2.4, -31, 4.8, 4.2, 1.5);
    ctx.fill();
    ctx.fillStyle = sGrad(ctx, 0, -41, -28, [[0, '#c9946a'], [1, '#a06f4c']]);
    ctx.beginPath();
    ctx.arc(0, -34, 6.8, 0, Math.PI * 2);
    ctx.fill();
    // barba rala
    ctx.fillStyle = 'rgba(74,51,35,.8)';
    ctx.beginPath();
    ctx.moveTo(-4.8, -32);
    ctx.quadraticCurveTo(-4.4, -27.6, 0, -27.2);
    ctx.quadraticCurveTo(4.4, -27.6, 4.8, -32);
    ctx.quadraticCurveTo(0, -30, -4.8, -32);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.ellipse(-2.3, -34.4, 0.8, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.5, -34.4, 0.8, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // capuz
    ctx.fillStyle = sGrad(ctx, 0, -44, -31, [[0, '#4e6640'], [1, '#2e3d28']]);
    ctx.beginPath();
    ctx.moveTo(-8.4, -32);
    ctx.quadraticCurveTo(-8.8, -42, 0, -43.6);
    ctx.quadraticCurveTo(8.8, -42, 8.4, -32);
    ctx.quadraticCurveTo(4.6, -35, 0, -35);
    ctx.quadraticCurveTo(-4.6, -35, -8.4, -32);
    ctx.closePath();
    ctx.fill();
    // sombra interna
    ctx.fillStyle = 'rgba(8,12,8,.28)';
    ctx.beginPath();
    ctx.ellipse(0.6, -34.6, 4.8, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // pena
    ctx.fillStyle = '#b4503c';
    ctx.save();
    ctx.translate(5.6, -40);
    ctx.rotate(0.55);
    ctx.beginPath();
    ctx.ellipse(0, -3, 2.1, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,200,160,.7)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -6.8);
    ctx.lineTo(0, 1);
    ctx.stroke();
    ctx.restore();

    // aljava
    ctx.save();
    ctx.translate(-8.5, -19);
    ctx.rotate(-0.3);
    ctx.fillStyle = '#4e3824';
    H.roundRect(ctx, -3, -11, 6, 14, 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2016';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = '#7a5a34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-1.8 + i * 1.8, -10);
      ctx.lineTo(-2.6 + i * 1.8, -17);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? '#c9b18d' : '#b4503c';
      ctx.beginPath();
      ctx.moveTo(-2.6 + i * 1.8, -17);
      ctx.lineTo(-4.2 + i * 1.8, -15.4);
      ctx.lineTo(-2.6 + i * 1.8, -14.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // arco
    ctx.save();
    ctx.translate(10.5, -18);
    ctx.rotate(-0.08);
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(9, -7, 9, 0);
    ctx.quadraticCurveTo(9, 7, 0, 14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(235,225,205,.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.strokeStyle = '#3e2d1d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(8.6, -1.8);
    ctx.lineTo(8.6, 1.8);
    ctx.stroke();
    ctx.restore();

    // faca no cinto
    ctx.strokeStyle = '#c9c3b4';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7.6, -11);
    ctx.lineTo(-3.4, -16);
    ctx.stroke();
    ctx.strokeStyle = '#5a4023';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3.8, -15.4);
    ctx.lineTo(-2.2, -17);
    ctx.stroke();

    ctx.restore();
  }

  function citizenMan(ctx, step, arm) {
    // pernas e sapatos
    ctx.fillStyle = '#2a201a';
    ctx.fillRect(-6 - step * 0.8, -11, 5, 11);
    ctx.fillRect(1 + step * 0.8, -11, 5, 11);
    ctx.fillStyle = '#1c1512';
    H.roundRect(ctx, -6.8 - step * 0.8, -2.4, 6, 2.4, 1);
    ctx.fill();
    H.roundRect(ctx, 0.8 + step * 0.8, -2.4, 6, 2.4, 1);
    ctx.fill();

    // braços
    sLimb(ctx, -6.5, -21, -9, -12 + arm, 3.4, '#6a4d31');
    sLimb(ctx, 6.5, -21, 9, -12 - arm, 3.4, '#7a5a3a');
    ctx.fillStyle = '#c99b72';
    ctx.beginPath();
    ctx.arc(-9.2, -11 + arm, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(9.2, -11 - arm, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // túnica
    ctx.beginPath();
    ctx.moveTo(-8, -23);
    ctx.quadraticCurveTo(-11, -14, -9, -3);
    ctx.lineTo(9, -3);
    ctx.quadraticCurveTo(11, -14, 8, -23);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -24, -3, [[0, '#8a6742'], [1, '#5d452c']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // dobras
    ctx.strokeStyle = 'rgba(0,0,0,.13)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-4, -21);
    ctx.lineTo(-5, -4);
    ctx.moveTo(3, -21);
    ctx.lineTo(4, -4);
    ctx.stroke();
    // cinto
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(-7.6, -12.6, 15.2, 2.6);
    ctx.fillStyle = '#a88a52';
    ctx.fillRect(-1.2, -12.6, 2.4, 2.6);

    // cabeça
    ctx.fillStyle = '#b98a63';
    H.roundRect(ctx, -2.2, -28, 4.4, 4, 1.3);
    ctx.fill();
    ctx.fillStyle = sGrad(ctx, 0, -35, -24, [[0, '#d3a57b'], [1, '#b07f58']]);
    ctx.beginPath();
    ctx.arc(0, -28, 6, 0, Math.PI * 2);
    ctx.fill();
    // cabelo
    ctx.fillStyle = '#3b2a1d';
    ctx.beginPath();
    ctx.arc(0, -30, 6.2, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.ellipse(-2, -28.4, 0.75, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.2, -28.4, 0.75, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // nariz e boca
    ctx.fillStyle = 'rgba(150,100,70,.5)';
    ctx.beginPath();
    ctx.ellipse(0.6, -26.8, 0.7, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,34,.55)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1, -24.6);
    ctx.lineTo(1.4, -24.6);
    ctx.stroke();
    // gorro de feltro
    ctx.fillStyle = '#4a3622';
    ctx.beginPath();
    ctx.ellipse(0, -33, 7.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-5.4, -33);
    ctx.quadraticCurveTo(-4.6, -37.6, 0, -37.9);
    ctx.quadraticCurveTo(4.6, -37.6, 5.4, -33);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,168,106,.3)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-5.2, -33.6);
    ctx.quadraticCurveTo(0, -35.4, 5.2, -33.6);
    ctx.stroke();
  }

  function citizenWoman(ctx, step, arm, time) {
    // pernas
    ctx.fillStyle = '#2a201a';
    ctx.fillRect(-5 - step * 0.6, -9, 4.4, 9);
    ctx.fillRect(1 + step * 0.6, -9, 4.4, 9);
    ctx.fillStyle = '#1c1512';
    H.roundRect(ctx, -5.6 - step * 0.6, -2.4, 5.4, 2.4, 1);
    ctx.fill();
    H.roundRect(ctx, 0.6 + step * 0.6, -2.4, 5.4, 2.4, 1);
    ctx.fill();

    // braços
    sLimb(ctx, -6.5, -21, -9.5, -12 + arm, 3.2, '#8a5148');
    sLimb(ctx, 6.5, -21, 9.5, -12 - arm, 3.2, '#9a5c52');
    ctx.fillStyle = '#d2a87f';
    ctx.beginPath();
    ctx.arc(-9.7, -11 + arm, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(9.7, -11 - arm, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // vestido
    ctx.beginPath();
    ctx.moveTo(-6.4, -23);
    ctx.quadraticCurveTo(-8, -18, -12, -2.5);
    ctx.lineTo(12, -2.5);
    ctx.quadraticCurveTo(8, -18, 6.4, -23);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -24, -2, [[0, '#9a5c52'], [0.5, '#83473f'], [1, '#5c302b']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // dobras do vestido
    ctx.strokeStyle = 'rgba(0,0,0,.14)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.lineTo(-7, -4);
    ctx.moveTo(1, -19);
    ctx.lineTo(1.5, -3.5);
    ctx.moveTo(5, -18);
    ctx.lineTo(8, -4);
    ctx.stroke();
    // avental
    ctx.fillStyle = 'rgba(226,214,190,.85)';
    ctx.beginPath();
    ctx.moveTo(-5.4, -17);
    ctx.lineTo(5.4, -17);
    ctx.quadraticCurveTo(6.4, -9, 5, -3);
    ctx.lineTo(-5, -3);
    ctx.quadraticCurveTo(-6.4, -9, -5.4, -17);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,120,90,.4)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-5.2, -17);
    ctx.lineTo(5.2, -17);
    ctx.stroke();
    // cinto
    ctx.fillStyle = '#6a4a2e';
    ctx.fillRect(-6.6, -18.4, 13.2, 2.2);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(-1, -18.4, 2, 2.2);

    // cabelo comprido atrás
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(-5.4, -30);
    ctx.quadraticCurveTo(-9, -24, -7.4, -17);
    ctx.quadraticCurveTo(-5, -20, -4.2, -27);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(5.4, -30);
    ctx.quadraticCurveTo(9, -24, 7.4, -17);
    ctx.quadraticCurveTo(5, -20, 4.2, -27);
    ctx.closePath();
    ctx.fill();

    // cabeça
    ctx.fillStyle = '#d2a87f';
    H.roundRect(ctx, -2.2, -28, 4.4, 4, 1.3);
    ctx.fill();
    ctx.fillStyle = sGrad(ctx, 0, -35, -24, [[0, '#e0b58c'], [1, '#c09068']]);
    ctx.beginPath();
    ctx.arc(0, -28, 6, 0, Math.PI * 2);
    ctx.fill();
    // franja
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(0, -29.4, 6.1, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.ellipse(-2, -28.4, 0.75, 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.2, -28.4, 0.75, 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    // sobrancelhas
    ctx.strokeStyle = 'rgba(80,45,30,.5)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-3.2, -30.4);
    ctx.lineTo(-1.4, -30.2);
    ctx.moveTo(1.6, -30.2);
    ctx.lineTo(3.4, -30.4);
    ctx.stroke();
    // boca
    ctx.strokeStyle = 'rgba(120,60,55,.6)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1, -25);
    ctx.quadraticCurveTo(0.2, -24.4, 1.4, -25);
    ctx.stroke();
    // lenço na cabeça
    ctx.fillStyle = '#d8c7a4';
    ctx.beginPath();
    ctx.arc(0, -30.4, 6.3, Math.PI * 1.03, Math.PI * 1.97);
    ctx.fill();
    ctx.fillStyle = '#c2ae86';
    ctx.beginPath();
    ctx.moveTo(4.6, -31.4);
    ctx.quadraticCurveTo(8.2, -28, 7, -23.4);
    ctx.quadraticCurveTo(6.2, -26.6, 4.2, -29);
    ctx.closePath();
    ctx.fill();
  }

  function citizenBeggar(ctx, step, arm) {
    // pés descalços
    ctx.fillStyle = '#8a6246';
    ctx.beginPath();
    ctx.ellipse(-4 - step * 0.6, -1.6, 3.4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4 + step * 0.6, -1.6, 3.4, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // pernas magras
    ctx.strokeStyle = '#7a5538';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.6, -9);
    ctx.lineTo(-4 - step * 0.6, -2.4);
    ctx.moveTo(3.6, -9);
    ctx.lineTo(4 + step * 0.6, -2.4);
    ctx.stroke();

    // túnica esfarrapada
    ctx.beginPath();
    ctx.moveTo(-7.4, -21);
    ctx.quadraticCurveTo(-10.5, -12, -9, -3);
    ctx.lineTo(-6.4, -5.6);
    ctx.lineTo(-4, -3.2);
    ctx.lineTo(-1.4, -5.8);
    ctx.lineTo(1.4, -3.2);
    ctx.lineTo(4, -5.8);
    ctx.lineTo(6.4, -3.2);
    ctx.lineTo(9, -5.4);
    ctx.quadraticCurveTo(10.5, -12, 7.4, -21);
    ctx.closePath();
    ctx.fillStyle = sGrad(ctx, 0, -22, -3, [[0, '#6a5c46'], [1, '#453a2c']]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // remendos
    ctx.fillStyle = '#7a6a52';
    H.roundRect(ctx, -4.6, -15, 3.4, 3, 0.6);
    ctx.fill();
    ctx.fillStyle = '#5a4d3b';
    H.roundRect(ctx, 3.2, -12, 2.8, 3, 0.6);
    ctx.fill();
    // corda na cintura
    ctx.strokeStyle = '#3a2b1e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, -11.4);
    ctx.lineTo(7, -11.4);
    ctx.stroke();

    // braços (um segurando a tigela)
    sLimb(ctx, -6.5, -19, -9, -11 + arm, 3, '#5a4c3a');
    sLimb(ctx, 6.5, -19, 7.5, -10, 3, '#6a5c46');
    ctx.fillStyle = '#8a6246';
    ctx.beginPath();
    ctx.arc(-9.2, -10 + arm, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(7.6, -9.4, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // tigela de esmolas
    ctx.fillStyle = '#5a4028';
    ctx.beginPath();
    ctx.ellipse(7.8, -6.6, 4, 2.1, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5a36';
    ctx.beginPath();
    ctx.ellipse(7.8, -7.2, 3.6, 1.6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(6.8, -7.8, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // cabeça encapuzada
    ctx.fillStyle = '#8a6246';
    H.roundRect(ctx, -2, -27, 4, 4, 1.3);
    ctx.fill();
    ctx.fillStyle = sGrad(ctx, 0, -33, -23, [[0, '#a97c58'], [1, '#7d5639']]);
    ctx.beginPath();
    ctx.arc(0, -27, 5.8, 0, Math.PI * 2);
    ctx.fill();
    // barba grisalha
    ctx.fillStyle = 'rgba(130,120,105,.8)';
    ctx.beginPath();
    ctx.moveTo(-4.4, -26);
    ctx.quadraticCurveTo(-4, -21.6, 0, -21.2);
    ctx.quadraticCurveTo(4, -21.6, 4.4, -26);
    ctx.quadraticCurveTo(0, -24, -4.4, -26);
    ctx.fill();
    // olhos
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.ellipse(-1.9, -27.6, 0.7, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2.1, -27.6, 0.7, 1, 0, 0, Math.PI * 2);
    ctx.fill();
    // capuz
    ctx.fillStyle = sGrad(ctx, 0, -36, -26, [[0, '#4a4133'], [1, '#2f291f']]);
    ctx.beginPath();
    ctx.moveTo(-6.4, -27);
    ctx.quadraticCurveTo(-6.6, -35.4, 0, -36.4);
    ctx.quadraticCurveTo(6.6, -35.4, 6.4, -27);
    ctx.quadraticCurveTo(4, -30, 0, -29.8);
    ctx.quadraticCurveTo(-4, -30, -6.4, -27);
    ctx.closePath();
    ctx.fill();
    // sombra
    ctx.fillStyle = 'rgba(10,8,6,.25)';
    ctx.beginPath();
    ctx.ellipse(0.4, -28.4, 4.4, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCitizen(ctx, cam, npc, player, time) {
    const s = H.screen(npc.x, npc.y, cam);
    const flip = player && player.x < npc.x ? -1 : 1;
    H.shadow(ctx, s.x, s.y + 1, 15, 6.5, 0.35);
    const walk = npc.walkPhase || 0;
    const moving = !!(npc.walk && npc.patrol);
    const step = moving ? Math.sin(walk * 2) * 1.2 : Math.sin(time * 1.6 + npc.x) * 0.4;
    const arm = moving ? Math.sin(walk * 2 + Math.PI) * 3 : Math.sin(time * 1.4 + npc.y) * 0.8;

    ctx.save();
    ctx.translate(s.x, s.y - Math.abs(step) * 0.6);
    ctx.scale(flip, 1);

    const female = npc.name === 'Vilã' || npc.female;
    const beggar = npc.name === 'Mendigo' || npc.beggar;

    if (female) {
      citizenWoman(ctx, step, arm, time);
    } else if (beggar) {
      citizenBeggar(ctx, step, arm);
    } else {
      citizenMan(ctx, step, arm);
    }

    ctx.restore();
  }

  /* ============================================================
     PROJÉTEIS / DROPS / EFEITOS
     ============================================================ */
  function drawProjectile(ctx, cam, pr) {
    const s = H.screen(pr.x, pr.y, cam);
    const y = s.y - pr.z;
    if (pr.kind === 'arrow') {
      const sxDir = pr.vx - pr.vy;
      const syDir = (pr.vx + pr.vy) * 0.5;
      const ang = Math.atan2(syDir, sxDir);
      ctx.save();
      ctx.translate(s.x, y);
      ctx.rotate(ang);
      ctx.strokeStyle = '#d8c7a4';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      ctx.fillStyle = '#b9a98f';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(3, -3);
      ctx.lineTo(3, 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(200,190,160,.65)';
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(-12, -3);
      ctx.moveTo(-9, 0);
      ctx.lineTo(-12, 3);
      ctx.stroke();
      ctx.restore();
    } else {
      const isFire = pr.kind === 'fireball';
      const isShadow = pr.kind === 'shadow';
      const r = isFire ? 8 : 5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(s.x, y, 0, s.x, y, r * 2.6);
      g.addColorStop(0, isFire ? 'rgba(255,235,170,.95)' : isShadow ? 'rgba(232,196,255,.95)' : 'rgba(210,235,255,.95)');
      g.addColorStop(0.4, isFire ? 'rgba(255,140,50,.55)' : isShadow ? 'rgba(150,80,230,.55)' : 'rgba(90,150,255,.5)');
      g.addColorStop(1, isFire ? 'rgba(255,90,20,0)' : isShadow ? 'rgba(80,30,160,0)' : 'rgba(50,90,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, y, r * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isFire ? '#ffd27a' : isShadow ? '#e2c6ff' : '#cfe6ff';
      ctx.beginPath();
      ctx.arc(s.x, y, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawDrop(ctx, cam, d, time) {
    const s = H.screen(d.x, d.y, cam);
    const bob = Math.sin(time * 3 + d.seed) * 2;
    H.shadow(ctx, s.x, s.y, 9, 4, 0.3);
    ctx.save();
    ctx.translate(s.x, s.y - 6 - bob);
    if (d.kind === 'gold') {
      ctx.fillStyle = '#5a4326';
      ctx.beginPath();
      ctx.ellipse(0, 2, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8b97b';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(-4 + i * 4, -1 - (i % 2) * 2, 3.2, 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 16);
      g.addColorStop(0, 'rgba(255,220,140,.28)');
      g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const isMana = d.itemId === 'potion_mp';
      ctx.fillStyle = '#2a2a32';
      H.roundRect(ctx, -5, -10, 10, 14, 3);
      ctx.fill();
      ctx.fillStyle = isMana ? '#4f86d0' : '#b3373d';
      H.roundRect(ctx, -4, -4, 8, 7, 2);
      ctx.fill();
      ctx.fillStyle = '#8a7a5a';
      ctx.fillRect(-2, -13, 4, 4);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, -3, 0, 0, -3, 15);
      g.addColorStop(0, isMana ? 'rgba(100,160,255,.25)' : 'rgba(255,90,90,.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -3, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEffect(ctx, cam, fx) {
    const s = H.screen(fx.x, fx.y, cam);
    const t = 1 - fx.life / fx.maxLife;
    if (fx.type === 'ring') {
      const rx = fx.radius * (TW / 2) * (0.25 + t * 0.95);
      const ry = rx * 0.5;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 4, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha *= 0.35;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    } else if (fx.type === 'flash') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, 1 - t);
      const g = ctx.createRadialGradient(s.x, s.y - 24, 0, s.x, s.y - 24, 38);
      g.addColorStop(0, fx.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y - 24, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (fx.type === 'bone_rain') {
      const rx = fx.radius * (TW / 2);
      const ry = rx * 0.5;
      ctx.save();

      // marcação telegrafada no chão
      const pulse = 0.55 + Math.sin(t * Math.PI * 9) * 0.25;
      ctx.globalAlpha = Math.min(1, 0.28 + t * 0.75);
      ctx.fillStyle = 'rgba(120,60,190,0.18)';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 4, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 4, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // ossos caindo
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#e6dcc4';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const a = (Math.PI * 2 / 7) * i + fx.x;
        const bx = s.x + Math.cos(a) * rx * 0.72;
        const by = s.y - 4 + Math.sin(a) * ry * 0.72;
        const fall = (t * 2.6 + i * 0.13) % 1;
        const yy = by - 130 * (1 - fall);
        ctx.globalAlpha = 0.35 + fall * 0.6;
        ctx.beginPath();
        ctx.moveTo(bx - 3, yy - 4);
        ctx.lineTo(bx + 3, yy + 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx + 3, yy - 4);
        ctx.lineTo(bx - 3, yy + 4);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSconce(ctx, cam, light, time) {
    const s = H.screen(light.x, light.y, cam);
    const y = s.y - 52;
    ctx.save();
    ctx.strokeStyle = '#3a3028';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, y + 4);
    ctx.lineTo(s.x, y - 3);
    ctx.stroke();
    H.flame(ctx, s.x, y - 5, 0.7, time, light.seed);
    ctx.restore();
  }

  RPG.Render.Actors = {
    drawProp,
    propDepth,
    drawPlayer,
    drawSkeleton,
    drawEnemy,
    drawMerchant,
    drawVendor,
    drawProjectile,
    drawDrop,
    drawEffect,
    drawSconce
  };
})(window.RPG = window.RPG || {});
