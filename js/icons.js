/* Ícones SVG inline — sem dependências externas. */
(function (RPG) {
  'use strict';

  const wrap = (body, extra) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ` +
    `stroke-linecap="round" stroke-linejoin="round" ${extra || ''}>${body}</svg>`;

  const I = {
    sword: wrap(`
      <path d="M12 2l3 4v8l-3 2-3-2V6l3-4z"/>
      <path d="M5 14h14"/>
      <path d="M12 14v6"/>
      <path d="M10 21h4"/>`),
    bow: wrap(`
      <path d="M7 3c7 3 7 15 0 18"/>
      <path d="M7 3v18"/>
      <path d="M3 12h14"/>
      <path d="M13 8l5 4-5 4"/>`),
    staff: wrap(`
      <path d="M6 21L16 6"/>
      <circle cx="17.5" cy="4.5" r="2.5"/>
      <path d="M12 9l4 2"/>
      <path d="M4 19l3 2"/>`),
    potionHp: wrap(`
      <path d="M9 3h6"/>
      <path d="M10 3v5l-4 7a4 4 0 0 0 3.5 6h5a4 4 0 0 0 3.5-6l-4-7V3"/>
      <path d="M7.4 14h9.2" opacity=".7"/>
      <path d="M8.2 14h7.6l.8 2.4a2.6 2.6 0 0 1-2.5 3.4h-4.2a2.6 2.6 0 0 1-2.5-3.4L8.2 14z" fill="currentColor" stroke="none" opacity=".28"/>`),
    potionMp: wrap(`
      <path d="M9 3h6"/>
      <path d="M10 3v5l-4 7a4 4 0 0 0 3.5 6h5a4 4 0 0 0 3.5-6l-4-7V3"/>
      <path d="M7.4 14h9.2" opacity=".7"/>
      <path d="M8.2 14h7.6l.8 2.4a2.6 2.6 0 0 1-2.5 3.4h-4.2a2.6 2.6 0 0 1-2.5-3.4L8.2 14z" fill="currentColor" stroke="none" opacity=".28"/>`),
    bag: wrap(`
      <path d="M5 9h14l1.4 9.8a2 2 0 0 1-2 2.2H5.6a2 2 0 0 1-2-2.2L5 9z"/>
      <path d="M9 9V7a3 3 0 0 1 6 0v2"/>
      <path d="M8 13h8"/>
      <path d="M9 13v3M15 13v3"/>`),
    coin: wrap(`
      <circle cx="12" cy="12" r="8"/>
      <circle cx="12" cy="12" r="3.5"/>
      <path d="M12 4v2M12 18v2M4 12h2M18 12h2" opacity=".5"/>`),
    armor: wrap(`
      <path d="M8 3l4 2 4-2 4 3-2 5v9H6v-9L4 6l4-3z"/>
      <path d="M12 5v15"/>
      <path d="M8 11h8" opacity=".5"/>`),
    shield: wrap(`
      <path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6l8-3z"/>
      <path d="M12 7v9" opacity=".5"/>`),
    skull: wrap(`
      <path d="M5 11a7 7 0 0 1 14 0v3l-2 2v3H7v-3l-2-2v-3z"/>
      <circle cx="9.2" cy="11" r="1.5" fill="currentColor" stroke="none"/>
      <circle cx="14.8" cy="11" r="1.5" fill="currentColor" stroke="none"/>
      <path d="M10 16v3M14 16v3M9 7.5c2-1 4-1 6 0" opacity=".6"/>`),
    fire: wrap(`
      <path d="M12 3c1.2 4.2 5 5.2 5 10a5 5 0 0 1-10 0c0-2.2 1.1-3.7 2.6-5.2C10.2 10 11 8.4 12 3z"/>
      <path d="M12 13c1 1.5 2 2 2 3.5a2 2 0 0 1-4 0c0-1.5 1-2.2 2-3.5z"/>`),
    whirl: wrap(`
      <path d="M4 12a8 8 0 0 1 14-5.3"/>
      <path d="M20 12a8 8 0 0 1-14 5.3"/>
      <path d="M18 3v4h-4"/>
      <path d="M6 21v-4h4"/>`),
    arrow: wrap(`
      <path d="M4 20L20 4"/>
      <path d="M13.5 4H20v6.5"/>
      <path d="M4 15.5V20h4.5"/>
      <path d="M8 16l-4 4" opacity=".5"/>`),
    cross: wrap(`
      <path d="M12 3v18"/>
      <path d="M6.5 9h11"/>
      <path d="M9 21h6" opacity=".4"/>`),
    door: wrap(`
      <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/>
      <path d="M3 21h18"/>
      <path d="M14.5 12h.01"/>
      <path d="M9 7h6v5H9z" opacity=".45"/>`),
    heart: wrap(`
      <path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/>`),
    drop: wrap(`
      <path d="M12 3s5 5.4 5 9a5 5 0 0 1-10 0c0-3.6 5-9 5-9z"/>`),
    scroll: wrap(`
      <path d="M6 4h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6"/>
      <path d="M6 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2z"/>
      <path d="M6 21a2 2 0 0 0 2-2v-1H4v1a2 2 0 0 0 2 2z"/>
      <path d="M9 9h7M9 13h7M9 17h4" opacity=".55"/>`),
    xp: wrap(`
      <path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3z"/>`)
  };

  /* ============================================================
     PIXEL ART — ícones 16×16 desenhados pixel a pixel.
     Cada linha usa um caractere da paleta; "." é transparente.
     ============================================================ */
  function pixel(rows, palette, opts) {
    const h = rows.length;
    const w = rows[0].length;
    if (rows.some((row) => row.length !== w)) {
      console.warn('Ícone pixel art com linhas de larguras diferentes.', rows);
    }
    const anim = (opts && opts.anim) || null;
    const extra = (opts && opts.extra) || '';
    const groups = {};
    let body = '';
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      let x = 0;
      while (x < w) {
        const ch = row[x];
        const color = palette[ch];
        if (!color) { x++; continue; }
        let run = 1;
        while (x + run < w && row[x + run] === ch) run++;
        const rect = `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${color}"/>`;
        const cls = anim && anim[ch];
        if (cls) (groups[cls] = groups[cls] || []).push(rect);
        else body += rect;
        x += run;
      }
    }
    // Agrupa os pixels animados: uma animação CSS por grupo, não por pixel.
    for (const cls of Object.keys(groups)) {
      body += `<g class="${cls}">${groups[cls].join('')}</g>`;
    }
    return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ` +
      `preserveAspectRatio="xMidYMid meet" ${extra}>${body}</svg>`;
  }

  const K = '#221a1c';

  /* ---------------- espadas ---------------- */
  const swordWorn = pixel([
    '................',
    '................',
    '.......kk.......',
    '......kLLk......',
    '......kLLk......',
    '......kLLk......',
    '.....kkRLkk.....',
    '......kLlk......',
    '......kLlk......',
    '...kkGGGGGGkk...',
    '......kHHk......',
    '......kHHk......',
    '.....kPPPPk.....',
    '................',
    '................',
    '................'
  ], { k: K, L: '#a8845f', l: '#6f5138', R: '#8a5a3a', G: '#7a6a4e', H: '#5b4632', P: '#8a7350' }, { anim: { L: 'px-glint' } });

  const swordIron = pixel([
    '................',
    '.......kk.......',
    '......kLLk......',
    '......kLLk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '...kkGGGGGGkk...',
    '......kHHk......',
    '......kHHk......',
    '.....kPPPPk.....',
    '................',
    '................',
    '................'
  ], { k: K, L: '#c9ccd4', l: '#8f95a2', G: '#8b7a5a', H: '#4c3a2c', P: '#a98d5c' }, { anim: { L: 'px-glint' } });

  const swordSteel = pixel([
    '................',
    '.......kk.......',
    '......kLLk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '......kLlk......',
    '...kkGGGGGGkk...',
    '......kHHk......',
    '......kHHk......',
    '.....kPPPPk.....',
    '................',
    '................'
  ], { k: K, L: '#e8eef6', l: '#a8b4c6', G: '#d8b25a', H: '#5a3f2a', P: '#e0c070' }, { anim: { L: 'px-glint' } });

  const swordRunic = pixel([
    '................',
    '.......kk.......',
    '......kLLk......',
    '......kLrk......',
    '......kLrk......',
    '......kLlk......',
    '......kLrk......',
    '......kLrk......',
    '......kLlk......',
    '......kLrk......',
    '...kkGGGGGGkk...',
    '......kHHk......',
    '......kHHk......',
    '.....kPPPPk.....',
    '................',
    '................'
  ], { k: K, L: '#7fa8d8', l: '#4f74a8', r: '#a8f0ff', G: '#b8c8e0', H: '#3a3f5a', P: '#6fd8ff' }, { anim: { L: 'px-glint', r: 'px-pulse' } });

  const swordDragon = pixel([
    '................',
    '.......k........',
    '......kLk.......',
    '.....kLLk.......',
    '......kLlk......',
    '.....kLLlk......',
    '......kLlk......',
    '.....kLLlk......',
    '......kLlk......',
    '...kkGGGGGGkk...',
    '......kHHk......',
    '......kHHk......',
    '.....kPRPk......',
    '................',
    '................',
    '................'
  ], { k: K, L: '#f08a3a', l: '#b8402a', G: '#e0b050', H: '#4a2418', P: '#e8c060', R: '#ff5a3a' }, { anim: { L: 'px-flicker', R: 'px-glow' } });

  /* ---------------- arcos ---------------- */
  const bowBase = (arrow) => [
    '................',
    '................',
    '..SbBBb.........',
    '..S.bBBb........',
    '..S..bBBb.......',
    '..S...bBBb......',
    '..S....bBBb.....',
    arrow ? '..fAAAAAAAAAAAHH' : '..S....bBBb.....',
    '..S....bBBb.....',
    '..S...bBBb......',
    '..S..bBBb.......',
    '..S.bBBb........',
    '..SbBBb.........',
    '................',
    '................',
    '................'
  ];

  const bowLongRows = (arrow) => [
    '................',
    '..SbBBb.........',
    '..S.bBBb........',
    '..S..bBBb.......',
    '..S...bBBb......',
    '..S....bBBb.....',
    arrow ? '..fAAAAAAAAAAAHH' : '..S....bBBb.....',
    '..S....bBBb.....',
    '..S....bBBb.....',
    '..S...bBBb......',
    '..S..bBBb.......',
    '..S.bBBb........',
    '..SbBBb.........',
    '................',
    '................',
    '................'
  ];

  const bowWorn = pixel(bowBase(true), {
    S: '#d8c9a8', b: '#3a2a1c', B: '#8a6438', f: '#a85a3a', A: '#c8b080', H: '#e0d0a8'
  }, { anim: { S: 'px-pluck', H: 'px-glow' } });

  const bowHunter = pixel(bowBase(true), {
    S: '#e0d6b8', b: '#2e3a1c', B: '#8aa85a', f: '#b4503c', A: '#d8c090', H: '#f0e0b8'
  }, { anim: { S: 'px-pluck', H: 'px-glow' } });

  const bowLong = pixel(bowLongRows(true), {
    S: '#e8dfc0', b: '#3a2e1a', B: '#b08a4a', f: '#b4503c', A: '#d8c090', H: '#f0e0b8'
  }, { anim: { S: 'px-pluck', H: 'px-glow' } });

  const bowComposite = pixel(bowLongRows(true).map((row) => row
    .replace(/SbBBb/g, 'SbWWb')
    .replace(/bBBb/g, 'bBCb')
  ), {
    S: '#f0e8d0', b: '#3a2a1a', B: '#8a6a3a', C: '#d8b878', W: '#e8dcc0',
    f: '#b4503c', A: '#d8c090', H: '#fff0c8'
  }, { anim: { S: 'px-pluck', W: 'px-glint', H: 'px-glow' } });

  const bowStorm = pixel([
    '..........L.....',
    '.........LL.....',
    '........LL......',
    '..SbBBb.........',
    '..S.bBBb........',
    '..S..bBBb.......',
    '..S...bBBb......',
    '..fAAAAAAAAAAAHH',
    '..S....bBBb.....',
    '..S...bBBb......',
    '..S..bBBb.......',
    '..S.bBBb........',
    '..SbBBb.........',
    '................',
    '................',
    '................'
  ], {
    S: '#cfe8ff', b: '#1e3a6a', B: '#4a8ad8', L: '#a8e8ff',
    f: '#e8f4ff', A: '#e8f4ff', H: '#8fe8ff'
  }, { anim: { S: 'px-pluck', L: 'px-bolt', H: 'px-glow' } });

  /* ---------------- cajados ---------------- */
  const staffWorn = pixel([
    '................',
    '.........ooo....',
    '........oOOOo...',
    '........oOOOo...',
    '.........ooo....',
    '........kk......',
    '.......kk.......',
    '......kk........',
    '.....k.k........',
    '....kk..........',
    '...kk...........',
    '..kk............',
    '.kk.............',
    'kk..............',
    '................',
    '................'
  ], { o: '#5a4a6a', O: '#8a7a9a', k: '#4a3a2a' }, { anim: { O: 'px-glow' } });

  const staffOak = pixel([
    '................',
    '.........ooo....',
    '........oOOOo...',
    '........oOOOo...',
    '.........ooo....',
    '........kk......',
    '.......kk.......',
    '......kk........',
    '.....kLk........',
    '....kk..........',
    '...kk...........',
    '..kk............',
    '.kk.............',
    'kk..............',
    '................',
    '................'
  ], { o: '#2e5a2a', O: '#8fd06a', L: '#b8f08a', k: '#4a3a22' }, { anim: { O: 'px-glow', L: 'px-pulse' } });

  const staffArcane = pixel([
    '................',
    '.........ooo....',
    '........oOOOo...',
    '........oOOOo...',
    '.........ooo....',
    '........kk......',
    '.......kk.......',
    '......kGk.......',
    '.....kk.........',
    '....kk..........',
    '...kk...........',
    '..kk............',
    '.kk.............',
    'kk..............',
    '................',
    '................'
  ], { o: '#4a2a7a', O: '#b58ae0', G: '#d8b25a', k: '#3a2a4a' }, { anim: { O: 'px-pulse', G: 'px-glint' } });

  const staffCrystal = pixel([
    '................',
    '..........k.....',
    '.........kCk....',
    '........kCCCk...',
    '.......kCCCCCk..',
    '........kCCCk...',
    '.........kCk....',
    '..........k.....',
    '........kk......',
    '.......kk.......',
    '......kk........',
    '.....kk.........',
    '....kk..........',
    '...kk...........',
    '..kk............',
    '.kk.............'
  ], { k: '#3a4a5a', C: '#9fd8ff', c: '#d8f4ff' }, { anim: { C: 'px-pulse' } });

  const staffVoid = pixel([
    '................',
    '........oooo....',
    '.......oOOOOo...',
    '.......oOOOOo...',
    '........oooo....',
    '........kk......',
    '.......kk.......',
    '......kk........',
    '.....kRk........',
    '....kk..........',
    '...kk...........',
    '..kk............',
    '.kk.............',
    'kk..............',
    '................',
    '................'
  ], { o: '#4a2a6a', O: '#8a4ac8', R: '#d8b0ff', k: '#3a2a4a' }, { anim: { O: 'px-pulse', R: 'px-glow' } });

  /* ---------------- armaduras ---------------- */
  const armorLeather = pixel([
    '................',
    '..kkk....kkk....',
    '.kAAk....kAAk...',
    '.kAAk....kAAk...',
    '.kAAAkkkkAAAk...',
    '..kAAAAAAAAAAk..',
    '..kAAAAAAAAAAk..',
    '..kAASSSSSSAAk..',
    '..kAASGGGGSSAk..',
    '..kAASSSSSSAAk..',
    '..kAAAAAAAAAAk..',
    '..kAAAAAAAAAAk..',
    '..kAAAAAAAAAAk..',
    '...kAAAAAAAAk...',
    '....kkkkkkkk....',
    '................'
  ], { k: K, A: '#a8763e', S: '#5a3a1c', G: '#d8b25a' });

  const armorChain = pixel([
    '................',
    '..kkk....kkk....',
    '.kAAk....kAAk...',
    '.kAAk....kAAk...',
    '.kAAAkkkkAAAk...',
    '..kAAAAAAAAAAk..',
    '..kAaAaAaAaAAk..',
    '..kAaAaAaAaAAk..',
    '..kAAAAAAAAAAk..',
    '..kAaAaAaAaAAk..',
    '..kAaAaAaAaAAk..',
    '..kAAAAAAAAAAk..',
    '..kAaAaAaAaAAk..',
    '...kAAAAAAAAk...',
    '....kkkkkkkk....',
    '................'
  ], { k: K, A: '#8f96a4', a: '#626a78' });

  const armorPlate = pixel([
    '................',
    '..kkk....kkk....',
    '.kAAk....kAAk...',
    '.kAAk....kAAk...',
    '.kAAAkkkkAAAk...',
    '..kAAHHHHHHAAk..',
    '..kAHHHHHHHHAk..',
    '..kAHHHHHHHHAk..',
    '..kAAHHHHHHAAk..',
    '..kAAAAAAAAAAk..',
    '..kAAGGGGGGAAk..',
    '..kAAAAAAAAAAk..',
    '..kAAAAAAAAAAk..',
    '...kAAAAAAAAk...',
    '....kkkkkkkk....',
    '................'
  ], { k: K, A: '#c3c9d2', H: '#eef4ff', G: '#d8b25a' });

  const armorMithril = pixel([
    '................',
    '..kkk....kkk....',
    '.kAAk....kAAk...',
    '.kAAk....kAAk...',
    '.kAAAkkkkAAAk...',
    '..kAAHHHHHHAAk..',
    '..kAHHHHHHHHAk..',
    '..kAHHGGGGHHAk..',
    '..kAAHGGGGHAAk..',
    '..kAAAHHHHAAAk..',
    '..kAAAAAAAAAAk..',
    '..kAAAAAAAAAAk..',
    '..kAAAAAAAAAAk..',
    '...kAAAAAAAAk...',
    '....kkkkkkkk....',
    '................'
  ], { k: K, A: '#8fc8c0', H: '#d8fff8', G: '#f0e0a0' });

  const armorDragon = pixel([
    '................',
    '..kkk....kkk....',
    '.kAAk....kAAk...',
    '.kAAk....kAAk...',
    '.kAAAkkkkAAAk...',
    '..kAAAAAAAAAAk..',
    '..kAaAaAaAaAAk..',
    '..kAaAaAaAaAAk..',
    '..kAAAAAAAAAAk..',
    '..kAaAaAaAaAAk..',
    '..kAAGGGGGGAAk..',
    '..kAaAaAaAaAAk..',
    '..kAAAAAAAAAAk..',
    '...kAAAAAAAAk...',
    '....kkkkkkkk....',
    '................'
  ], { k: K, A: '#c96b4a', a: '#8a3a28', G: '#e0b050' });

  /* ---------------- poções ---------------- */
  const potionBody = (liquid, extraRows) => {
    const rows = [
      '................',
      '......kkkk......',
      '......kCCk......',
      '......kCCk......',
      '.....kGGGGk.....',
      '....kGGGGGGk....',
      '...kGGGGGGGGk...',
      '...kGGGGGGGGk...',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '....kGLLLLGk....',
      '.....kGGGGk.....',
      '......kkkk......',
      '................'
    ];
    if (extraRows) extraRows(rows);
    return rows;
  };

  // Frasco maior: silhueta mais alta e gargalo com anel dourado.
  const potionBodyGreater = (extraRows) => {
    const rows = [
      '................',
      '......kkkk......',
      '......kCCk......',
      '.....kGCCGk.....',
      '.....kGGGGk.....',
      '....kGGGGGGk....',
      '...kGGGGGGGGk...',
      '...kGGGGGGGGSk..',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '...kGLLLLLLGk...',
      '....kGLLLLGk....',
      '.....kGGGGk.....',
      '......kkkk......'
    ];
    if (extraRows) extraRows(rows);
    return rows;
  };

  const potionHp = pixel(potionBody(), {
    k: K, C: '#8a5a32', G: '#cfd8e0', L: '#d7656a'
  });

  const potionHpGreater = pixel(potionBodyGreater(), {
    k: K, C: '#8a5a32', G: '#cfd8e0', L: '#ef6a70', S: '#fff2c0'
  });

  const potionMp = pixel(potionBody(), {
    k: K, C: '#8a5a32', G: '#cfd8e0', L: '#6ea3e2'
  });

  const potionMpGreater = pixel(potionBodyGreater(), {
    k: K, C: '#8a5a32', G: '#cfd8e0', L: '#5b9cf0', S: '#d8f0ff'
  });

  const elixirTraveler = pixel(potionBodyGreater((r) => {
    r[8] = '...kGLLggLLGk...';
    r[9] = '...kGLLggLLGk...';
    r[10] = '...kGLLLLLLGk...';
    r[11] = '...kGLLggLLGk...';
  }), { k: K, C: '#8a5a32', G: '#cfd8e0', L: '#d8b97b', g: '#8fd06a', S: '#fff2c0' });

  /* ---------------- relíquia ---------------- */
  const crucifix = pixel([
    '................',
    '.......kk.......',
    '......kGGk......',
    '......kGGk......',
    '......kGGk......',
    '..kkkkkGGkkkkk..',
    '..kGGGGGGGGGGk..',
    '..kGGGGGGGGGGk..',
    '..kkkkkGGkkkkk..',
    '......kGGk......',
    '......kGGk......',
    '......kGGk......',
    '......kGGk......',
    '......kGGk......',
    '.......kk.......',
    '................'
  ], { k: '#7a5a1a', G: '#f0cf70' });

  Object.assign(I, {
    sword_worn: swordWorn,
    sword_iron: swordIron,
    sword_steel: swordSteel,
    sword_runic: swordRunic,
    sword_dragon: swordDragon,
    bow_worn: bowWorn,
    bow_hunter: bowHunter,
    bow_long: bowLong,
    bow_composite: bowComposite,
    bow_storm: bowStorm,
    staff_worn: staffWorn,
    staff_oak: staffOak,
    staff_arcane: staffArcane,
    staff_crystal: staffCrystal,
    staff_void: staffVoid,
    armor_leather: armorLeather,
    armor_chain: armorChain,
    armor_plate: armorPlate,
    armor_mithril: armorMithril,
    armor_dragon: armorDragon,
    potion_hp: potionHp,
    potion_hp_greater: potionHpGreater,
    potion_mp: potionMp,
    potion_mp_greater: potionMpGreater,
    elixir_traveler: elixirTraveler,
    crucifix: crucifix
  });

  RPG.Icons = {
    get(name) { return I[name] || I.scroll; },
    html(name) { return I[name] || I.scroll; },
    has(name) { return !!I[name]; },
    apply(root) {
      const scope = root || document;
      scope.querySelectorAll('[data-icon]').forEach((el) => {
        const name = el.getAttribute('data-icon');
        if (name && I[name]) el.innerHTML = I[name];
      });
    }
  };
})(window.RPG = window.RPG || {});
