(function (RPG) {
  'use strict';

  const U = RPG.Utils;

  const G = { GRASS: 0, DIRT: 1, STONE: 2, CARPET: 3, DARK: 4 };

  function baseMap(id, title, w, h, fill) {
    const map = {
      id, title, w, h,
      ground: new Uint8Array(w * h).fill(fill),
      blocked: new Uint8Array(w * h),
      props: [],
      buildings: [],
      walls: [],
      lights: [],
      portals: [],
      npcs: [],
      enemies: [],
      darkness: 0.3,
      playerLight: 3.2,
      bg: '#08080b',
      spawn: { x: w / 2, y: h / 2 }
    };
    map.isWalkable = function (tx, ty) {
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
      return !this.blocked[ty * w + tx];
    };
    map.buildingAt = function (tx, ty) {
      for (const b of this.buildings) {
        if (tx >= b.x && ty >= b.y && tx < b.x + b.w && ty < b.y + b.h) return b;
      }
      return null;
    };
    return map;
  }

  function paint(map, x, y, w, h, code) {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) continue;
        map.ground[ty * map.w + tx] = code;
      }
    }
  }

  function blockRect(map, x, y, w, h) {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) continue;
        map.blocked[ty * map.w + tx] = 1;
      }
    }
  }

  function addBuilding(map, b) {
    map.buildings.push(b);
    blockRect(map, b.x, b.y, b.w, b.h);
  }

  function addProp(map, prop) {
    const w = prop.w || 1;
    const h = prop.h || 1;
    map.props.push(prop);
    if (prop.blocking !== false) blockRect(map, prop.x, prop.y, w, h);
  }

  function addTree(map, x, y, variant) {
    if (!map.isWalkable(x, y)) return;
    if (map.ground[y * map.w + x] !== G.GRASS) return;
    addProp(map, { type: 'tree', x, y, variant: variant || 0 });
  }

  function addLamp(map, x, y) {
    addProp(map, { type: 'lamp', x, y });
    map.lights.push({ x: x + 0.5, y: y + 0.5, r: 2.7, color: '#ffb15e', type: 'lamp', seed: x * 7 + y * 13 });
  }

  /* ============================================================
     VILA
     ============================================================ */
  function town() {
    const map = baseMap('town', 'Vila', 40, 34, G.GRASS);
    map.darkness = 0.36;
    map.playerLight = 2.7;
    map.bg = '#07070a';

    // avenidas principais
    paint(map, 18, 7, 3, 25, G.DIRT);
    paint(map, 6, 18, 31, 3, G.DIRT);

    // caminhos para as portas
    paint(map, 10, 7, 3, 12, G.DIRT);
    paint(map, 32, 10, 3, 9, G.DIRT);
    paint(map, 10, 15, 3, 4, G.DIRT);
    paint(map, 10, 20, 2, 9, G.DIRT);
    paint(map, 8, 28, 4, 3, G.DIRT);
    paint(map, 33, 19, 3, 10, G.DIRT);

    // calçamento da igreja, praça do poço, forja e clareira
    paint(map, 29, 10, 6, 4, G.STONE);
    paint(map, 20, 20, 7, 6, G.STONE);
    paint(map, 4, 18, 8, 4, G.STONE);
    paint(map, 6, 28, 6, 3, G.STONE);
    paint(map, 31, 20, 7, 6, G.DIRT);

    // prédios
    addBuilding(map, {
      type: 'shop', name: 'Loja', x: 4, y: 4, w: 6, h: 5,
      door: { tileX: 11, tileY: 7, face: 'se', t: 0.55 },
      interact: { x: 11.5, y: 7.5 }
    });
    addBuilding(map, {
      type: 'smith', name: 'Forja', x: 4, y: 13, w: 6, h: 5,
      door: { tileX: 11, tileY: 16, face: 'se', t: 0.55 },
      interact: { x: 11.5, y: 16.5 }
    });
    addBuilding(map, {
      type: 'witch', name: 'Cabana da Bruxa', x: 5, y: 24, w: 5, h: 4,
      door: { tileX: 11, tileY: 26, face: 'se', t: 0.55 },
      interact: { x: 11.5, y: 27.0 }
    });
    addBuilding(map, {
      type: 'church', name: 'Igreja', x: 29, y: 4, w: 8, h: 6,
      door: { tileX: 33, tileY: 10, face: 'sw', t: 0.55 },
      interact: { x: 33.5, y: 10.5 }
    });

    // poço da praça
    addProp(map, { type: 'well', x: 23, y: 21, w: 2, h: 2 });
    map.lights.push({ x: 24, y: 22, r: 2.3, color: '#9ec4e8', type: 'well', seed: 91 });

    // adereços da vila
    addProp(map, { type: 'crate', x: 10, y: 4 });
    addProp(map, { type: 'crate', x: 10, y: 5, variant: 1 });
    addProp(map, { type: 'barrel', x: 3, y: 9 });
    addProp(map, { type: 'barrel', x: 9, y: 3 });
    addProp(map, { type: 'barrel', x: 3, y: 18 });
    addProp(map, { type: 'crate', x: 3, y: 19 });
    addProp(map, { type: 'barrel', x: 25, y: 14 });
    addProp(map, { type: 'tombstone', x: 27, y: 10 });
    addProp(map, { type: 'tombstone', x: 27, y: 12, variant: 1 });
    addProp(map, { type: 'tombstone', x: 27, y: 14 });
    addProp(map, { type: 'sign', x: 11, y: 10 });
    addProp(map, { type: 'barrel', x: 11, y: 29 });
    addProp(map, { type: 'campfire', x: 32, y: 21 });

    // boneco de treino ao lado da forja
    map.enemies.push({ type: 'dummy', x: 13.4, y: 16.4, name: 'Boneco de Treino', level: 1 });

    // santuário: paga ouro por uma bênção aleatória (só uma por vez), ao lado do poço
    addProp(map, { type: 'shrine', x: 25, y: 21 });
    map.lights.push({ x: 25.5, y: 21.5, r: 2.6, color: '#9fd8ff', type: 'shrine', seed: 77 });

    // lampiões
    addLamp(map, 17, 10);
    addLamp(map, 21, 10);
    addLamp(map, 17, 14);
    addLamp(map, 12, 19);
    addLamp(map, 27, 19);
    addLamp(map, 17, 24);
    addLamp(map, 21, 25);
    addLamp(map, 10, 9);
    addLamp(map, 32, 12);
    addLamp(map, 10, 29);

    // vendedores (não bloqueiam)
    map.npcs.push({
      type: 'merchant', kind: 'merchant', vendor: 'general',
      name: 'Mercador', x: 11.6, y: 6.35,
      interact: { x: 11.5, y: 7.45 },
      rumor: 'Dizem que o padre da igreja desapareceu quando os esqueletos surgiram.',
      lines: {
        default: 'Poções de vida, recém-chegadas. O resto da vila que se cuide.',
        church: 'Se vai voltar à igreja, leve duas poções. Uma para você, outra para quem encontrar.',
        catacombs: 'As catacumbas estão cheias de ossos. Ossos não pagam, mas os mortos às vezes deixam ouro.',
        crypt: 'Dizem que o necromante não compra nada. Nem poção. Nem piedade.',
        cryptCleared: 'Com o necromante fora do caminho, posso até baixar o preço... brincadeira.',
        ossuary: 'Abaixo da cripta? Nem os mortos descem tão fundo. Leve tochas. E ouro.',
        ossuaryCleared: 'Você voltou do ossuário. Vou fingir que não vi o que trouxe na bota.',
        throne: 'Dizem que abaixo do ossuário há um trono feito de ossos. E que o rei ainda está sentado nele.',
        throneCleared: 'Então o Rei Lich caiu. Mas a fenda que se abriu embaixo do trono... não gostei do cheiro.',
        bonevale: 'Vale dos Ossos? Dizem que a poeira de lá gruda na alma.',
        bonevaleCleared: 'O vale silenciou? Então o que resta é o abismo. Reze para não precisar de mim.',
        abyss: 'O Coração do Abismo... nem os mortos falam desse lugar.',
        abyssCleared: 'A Morte caiu? Então hoje eu fecho a loja e bebo até esquecer esse nome.'
      }
    });
    map.npcs.push({
      type: 'merchant', kind: 'smith', vendor: 'smith',
      name: 'Ferreiro', x: 11.6, y: 15.35,
      interact: { x: 11.5, y: 16.5 },
      rumor: 'A igreja foi erguida sobre um cemitério antigo. As catacumbas estão cheias deles.',
      lines: {
        default: 'Aço bom não mente. Se a lâmina falhar, o problema é o braço.',
        church: 'Se os esqueletos voltarem, traga a espada que eu afio de graça. ... Brincadeira, nada é de graça.',
        catacombs: 'Ouvi dizer que a cripta tem armaduras antigas. Mas o que está lá dentro não quer dividir.',
        crypt: 'Se for enfrentar o necromante, venha com uma lâmina melhor. A sua atual vai rir de você.',
        cryptCleared: 'Você voltou inteiro. Isso já é propaganda suficiente para a forja.',
        ossuary: 'Dizem que lá embaixo os ossos andam em armadura. Aço contra aço, então.',
        ossuaryCleared: 'Se os ossos vestiam armadura, talvez eu consiga vender a sobra.',
        throne: 'Um rei de ossos? Aço não serve contra coroa. Leve uma lâmina que brilhe no escuro.',
        throneCleared: 'O Rei Lich caiu. Mas a forja sentiu um tremor vindo de mais fundo.',
        bonevale: 'Vale dos Ossos: se a lâmina voltar cega, não é culpa do aço.',
        bonevaleCleared: 'Você limpou o vale? Então guarde a lâmina para o que está no abismo.',
        abyss: 'Nada que eu forje corta a Morte. Mas você pode tentar.',
        abyssCleared: 'A Morte na bigorna? Essa eu queria ter visto.'
      }
    });
    map.npcs.push({
      type: 'merchant', kind: 'witch', vendor: 'witch',
      name: 'Bruxa', x: 11.6, y: 25.8,
      interact: { x: 11.5, y: 27.0 },
      rumor: 'Sinto uma energia sombria na igreja. Há algo escondido atrás do altar.',
      lines: {
        default: 'Mana é como a maré. Se você não aprende a nadar, afoga.',
        church: 'A igreja está limpa, mas a névoa que saiu de lá não se dissipou.',
        catacombs: 'Sinto ossos se mexendo sob a igreja. Muitos. E um deles está... acordado.',
        crypt: 'O necromante conhece magia antiga. Não gaste toda a mana em fogo.',
        cryptCleared: 'A cripta silenciou. Mas magia assim não morre; apenas espera.',
        ossuary: 'Ossuário é onde a morte guarda o que não conseguiu enterrar. Vá preparado.',
        ossuaryCleared: 'O silêncio que veio de lá é diferente. Mais fundo. Mais antigo.',
        throne: 'O Rei Lich não é um morto comum. Ele come mana. Guarde a sua para a hora certa.',
        throneCleared: 'A coroa se desfez. Mas o abismo... o abismo ainda chama.',
        bonevale: 'O vale é onde os ossos cantam. Não escute a canção.',
        bonevaleCleared: 'A canção parou. Agora só resta o coração.',
        abyss: 'A Morte não come mana. Ela come nomes. Guarde o seu.',
        abyssCleared: 'O abismo dorme. Que ninguém o acorde de novo.'
      }
    });
    map.npcs.push({
      type: 'merchant', kind: 'hunter', vendor: 'hunter',
      name: 'Caçador', x: 35.5, y: 21.0,
      interact: { x: 35.5, y: 22.0 },
      rumor: 'Vi luzes estranhas na igreja à noite. Juraria que há uma passagem sob o altar.',
      lines: {
        default: 'A floresta está quieta demais. Até os corvos foram embora.',
        church: 'Você entrou na igreja e saiu. Os corvos já voltaram para as árvores.',
        catacombs: 'Se descer, leve algo leve. Armadura pesada afunda em ossos.',
        crypt: 'Dizem que o necromante não anda; ele aparece. Mantenha distância.',
        cryptCleared: 'Nunca vi um necromante cair. Se você viu, eu quero ouvir essa história.',
        ossuary: 'Nenhum animal desce até lá. Só algo que não precisa respirar.',
        ossuaryCleared: 'Você cheira a poeira de osso. Vai precisar de um banho e uma fogueira.',
        throne: 'Nenhum bicho chega perto do trono. Nem corvo. Nem sombra.',
        throneCleared: 'O Rei Lich caiu? Os corvos voltaram... mas não pousaram no vale.',
        bonevale: 'Nenhum bicho entra no vale. Só os que já morreram.',
        bonevaleCleared: 'Você voltou do vale com os olhos diferentes. O abismo faz isso.',
        abyss: 'Não há pegada que leve ao abismo. Só uma que volta.',
        abyssCleared: 'A Morte caiu. Até a floresta vai demorar a acreditar.'
      }
    });

    // NPCs caminhantes da praça (longe da igreja)
    map.npcs.push({
      type: 'citizen', name: 'Vilão', x: 21.5, y: 21.5,
      walk: true, patrol: [[20,21],[23,21],[23,23],[20,23]], speed: 0.45,
      lines: {
        default: 'A vila anda estranha desde que os mortos começaram a sair da igreja.',
        church: 'Você limpou a igreja? Então o sino vai voltar a tocar.',
        catacombs: 'Ouvi dizer que as catacumbas estão silenciosas... mas o silêncio de lá é pior que o barulho.',
        crypt: 'Aquela passagem no norte das catacumbas... dizem que o ar fica gelado perto dela.',
        cryptCleared: 'O necromante caiu? Hoje a vila vai dormir sem rezar três vezes.',
        ossuary: 'Ossuário? Meu avô dizia que a escada só aparece para quem vence o guardião da cripta.',
        ossuaryCleared: 'Então era verdade. E você voltou. A vila inteira devia estar rezando.',
        throne: 'Ossuário, trono... a vila inteira devia estar rezando. Eu só tenho uma vela.',
        throneCleared: 'O Rei Lich caiu? A vila vai beber... mas o chão tremeu de novo.',
        bonevale: 'Vale dos Ossos... minha avó dizia que lá o vento chama pelo seu nome.',
        bonevaleCleared: 'O vento parou. Então o abismo é real.',
        abyss: 'Coração do Abismo? Eu nem sei rezar o suficiente para isso.',
        abyssCleared: 'A Morte morreu. A vila inteira vai cantar isso por gerações.'
      }
    });
    map.npcs.push({
      type: 'citizen', name: 'Vilã', x: 23.5, y: 20.5,
      walk: true, patrol: [[23,20],[26,20],[26,22],[23,22]], speed: 0.5,
      lines: {
        default: 'Cuidado ao sair à noite. Nem todo esqueleto fica na igreja.',
        church: 'O padre desapareceu, mas pelo menos os esqueletos pararam de rondar o altar.',
        catacombs: 'Meu avô dizia que as catacumbas foram construídas para esconder algo pior.',
        crypt: 'Se for descer mais fundo, leve poções. Muitas.',
        cryptCleared: 'A luz voltou para a igreja. Até as flores do cemitério parecem menos cinzas.',
        ossuary: 'Se descer mais, não leve nada que você queira de volta.',
        ossuaryCleared: 'Agora entendo por que o necromante não saía da cripta. Ele tinha medo do que havia embaixo.',
        throne: 'Se descer até o trono, não leve nada que você queira de volta. Nem o próprio nome.',
        throneCleared: 'A luz voltou ao trono? Então por que o sino ainda toca sozinho?',
        bonevale: 'Se descer ao vale, não responda quando ouvirem seu nome.',
        bonevaleCleared: 'Você voltou do vale. Mas o abismo ainda está lá.',
        abyss: 'Não leve nada para o abismo. Nem esperança.',
        abyssCleared: 'A Morte caiu. Até as flores do cemitério vão florescer de novo.'
      }
    });
    map.npcs.push({
      type: 'citizen', name: 'Mendigo', x: 19.5, y: 23.5,
      walk: true, patrol: [[19,23],[17,23],[17,25],[19,25]], speed: 0.4,
      lines: {
        default: 'Uma moeda, viajante? ... Não? Então leve ao menos um aviso: não confie no silêncio.',
        church: 'Você tem cara de quem enfrentou os mortos. Consegue uma moeda para quem não tem tanta coragem?',
        catacombs: 'Dizem que o necromante fala com os ossos. E que os ossos respondem.',
        crypt: 'Não desça. ... Mas se descer, não olhe para trás quando ouvir seu nome.',
        cryptCleared: 'O necromante morreu? Então essa moeda que eu guardava já não vale nada. Fique com ela.',
        ossuary: 'Uma moeda para o homem que desce onde os deuses não olham?',
        ossuaryCleared: 'Fique com a moeda. Você comprou sua própria história.',
        throne: 'Uma moeda para quem vai enfrentar um rei? ... Eu guardo a minha. Boa sorte.',
        throneCleared: 'O rei caiu e você voltou. Mas ainda tem uma moeda no seu bolso?',
        bonevale: 'Uma moeda para o vale? Lá o ouro não brilha.',
        bonevaleCleared: 'Fique com a moeda. Você vai precisar mais do que eu.',
        abyss: 'Uma moeda para quem desce ao abismo? Eu guardo a minha. Sempre guardei.',
        abyssCleared: 'Você voltou do abismo. Então não preciso mais guardar nada.'
      }
    });

    // árvores do perímetro
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const edge = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        const inner = x === 1 || y === 1 || x === map.w - 2 || y === map.h - 2;
        const campGap = x >= 37 && y >= 18 && y <= 27;
        if (edge) {
          if (!campGap) addTree(map, x, y, Math.floor(U.hash2(x, y, 3) * 3));
        } else if (inner && U.hash2(x, y, 11) > 0.52) {
          if (!campGap) addTree(map, x, y, Math.floor(U.hash2(x, y, 5) * 3));
        }
      }
    }

    // floresta do caçador (sudeste)
    for (let y = 21; y < map.h - 1; y++) {
      for (let x = 29; x < map.w - 1; x++) {
        // clareira e caminho ficam abertos; a floresta fecha ao redor
        if (x >= 29 && x <= 38 && y <= 30) continue;
        const path = x >= 33 && x <= 35 && y >= 19 && y <= 29;
        if (path) continue;
        if (U.hash2(x, y, 71) > 0.4) addTree(map, x, y, Math.floor(U.hash2(x, y, 73) * 3));
      }
    }

    // árvores internas
    [
      [2, 10], [2, 24], [6, 21], [9, 23], [15, 3], [24, 10],
      [27, 17], [14, 22], [27, 30]
    ].forEach(([x, y], i) => addTree(map, x, y, i % 3));

    // a clareira do caçador abre a mata, mas a borda do mapa continua fechada
    blockRect(map, 38, 18, 2, 10);

    // luzes de janela / porta / forja / bruxa / fogueira
    map.lights.push({ x: 10.1, y: 6.3, r: 3.0, color: '#ffbd72', type: 'window', seed: 33 });
    map.lights.push({ x: 33.4, y: 9.4, r: 3.4, color: '#ffd38f', type: 'churchdoor', seed: 47 });
    map.lights.push({ x: 11.1, y: 15.6, r: 3.2, color: '#ff7a3c', type: 'forge', seed: 53 });
    map.lights.push({ x: 10.8, y: 27.0, r: 3.1, color: '#a97ce0', type: 'witch', seed: 61 });
    map.lights.push({ x: 32.5, y: 21.5, r: 3.0, color: '#ff9f52', type: 'campfire', seed: 67 });

    // portais
    map.portals.push({
      type: 'church', x: 33, y: 10, label: 'Entrar na igreja',
      approach: { x: 33.5, y: 10.5 }
    });

    map.spawn = { x: 21.5, y: 23.5 };
    map.returnSpawn = { x: 33.5, y: 11.4 };
    return map;
  }

  /* ============================================================
     IGREJA / DUNGEON
     ============================================================ */
  function church() {
    const map = baseMap('church', 'Igreja — Nv 1–2', 20, 16, G.DARK);
    map.darkness = 0.8;
    map.playerLight = 4.3;
    map.bg = '#040409';

    paint(map, 1, 1, 18, 14, G.DARK);
    paint(map, 8, 3, 4, 12, G.CARPET);

    // paredes do perímetro (a fileira de baixo fica baixa na renderização)
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // abertura de saída na parede inferior
    const open = [[9, 15], [10, 15]];
    for (const [x, y] of open) {
      map.blocked[y * map.w + x] = 0;
      map.ground[y * map.w + x] = G.DARK;
      const wi = map.walls.findIndex((v) => v.x === x && v.y === y);
      if (wi >= 0) map.walls.splice(wi, 1);
    }

    // colunas
    [[5, 5], [5, 9], [14, 5], [14, 9]].forEach(([x, y]) => {
      addProp(map, { type: 'column', x, y });
    });

    // bancos
    addProp(map, { type: 'pew', x: 2, y: 7, w: 4, h: 1 });
    addProp(map, { type: 'pew', x: 2, y: 11, w: 4, h: 1 });
    addProp(map, { type: 'pew', x: 14, y: 7, w: 4, h: 1 });
    addProp(map, { type: 'pew', x: 14, y: 11, w: 4, h: 1 });

    // altar e presbitério (área sagrada no fundo da igreja)
    addProp(map, { type: 'altar', x: 8, y: 1, w: 4, h: 2 });
    blockRect(map, 6, 1, 8, 2); // Bloqueia o fundo atrás do altar e laterais para evitar clipping
    addProp(map, { type: 'candelabra', x: 7, y: 3 });
    addProp(map, { type: 'candelabra', x: 12, y: 3 });

    // escadaria de saída (sem colisão)
    map.props.push({ type: 'stairs', x: 9, y: 15, w: 2, h: 1, blocking: false });

    // tochas nas paredes
    const torches = [
      { x: 1.25, y: 4.5, side: 'w' }, { x: 1.25, y: 10.5, side: 'w' },
      { x: 18.75, y: 4.5, side: 'e' }, { x: 18.75, y: 10.5, side: 'e' }
    ];
    torches.forEach((t, i) => {
      map.lights.push({ x: t.x, y: t.y, r: 3.2, color: '#ffae5e', type: 'sconce', side: t.side, seed: 200 + i * 17 });
    });

    map.lights.push({ x: 10, y: 2.4, r: 3.4, color: '#ffcf8a', type: 'altar', seed: 301 });
    map.lights.push({ x: 10, y: 14.7, r: 2.2, color: '#9fb8e8', type: 'exit', seed: 311 });

    // inimigos — andar 1: níveis 1 e 2 (fixos)
    map.enemies.push(
      { type: 'skeleton', x: 4.5, y: 4.5, name: 'Esqueleto', level: 1 },
      { type: 'skeleton', x: 15.5, y: 4.5, name: 'Esqueleto', level: 1 },
      { type: 'skeleton', x: 10.5, y: 6.5, name: 'Esqueleto', level: 2 }
    );

    // saída
    map.portals.push({
      type: 'exit', x: 9, y: 15, w: 2, h: 1,
      label: 'Voltar à vila',
      approach: { x: 9.5, y: 14.2 }
    });

    map.spawn = { x: 9.5, y: 13.4 };
    map.returnSpawn = { x: 33.5, y: 11.4 };
    return map;
  }

  /* ============================================================
     CATACUMBAS (SEGUNDO ANDAR)
     ============================================================ */
  function catacombs() {
    const map = baseMap('catacombs', 'Catacumbas — Nv 4–5', 34, 26, G.DARK);
    map.darkness = 0.9;
    map.playerLight = 4.3;
    map.bg = '#030308';

    paint(map, 1, 1, 32, 24, G.DARK);

    // corredores principais em cruz
    paint(map, 2, 11, 30, 5, G.STONE);
    paint(map, 15, 2, 4, 22, G.STONE);

    // câmaras laterais
    paint(map, 4, 4, 7, 6, G.STONE);
    paint(map, 23, 4, 7, 6, G.STONE);
    paint(map, 4, 17, 7, 6, G.STONE);
    paint(map, 23, 17, 7, 6, G.STONE);

    // tapete central
    paint(map, 16, 2, 2, 23, G.CARPET);

    // paredes do perímetro
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // abertura da escada de volta
    const open = [[16, 25], [17, 25]];
    for (const [x, y] of open) {
      map.blocked[y * map.w + x] = 0;
      const wi = map.walls.findIndex((v) => v.x === x && v.y === y);
      if (wi >= 0) map.walls.splice(wi, 1);
    }

    // colunas
    [
      [5, 5], [9, 5], [24, 5], [28, 5],
      [5, 20], [9, 20], [24, 20], [28, 20],
      [13, 8], [20, 8], [13, 17], [20, 17],
      [3, 13], [30, 13]
    ].forEach(([x, y]) => addProp(map, { type: 'column', x, y }));

    // túmulos
    [
      [4, 8], [6, 8], [8, 8], [25, 8], [27, 8], [29, 8],
      [4, 21], [6, 21], [8, 21], [25, 21], [27, 21], [29, 21],
      [12, 6], [21, 6], [12, 19], [21, 19],
      [12, 9], [21, 9], [12, 16], [21, 16]
    ].forEach(([x, y], i) => addProp(map, { type: 'tombstone', x, y, variant: i % 2 }));

    // candelabros
    [
      [14, 4], [19, 4], [14, 9], [19, 9],
      [14, 17], [19, 17], [14, 21], [19, 21]
    ].forEach(([x, y]) => addProp(map, { type: 'candelabra', x, y }));

    // tochas nas paredes
    const torches = [
      { x: 1.25, y: 5.5, side: 'w' }, { x: 1.25, y: 12.5, side: 'w' }, { x: 1.25, y: 20.5, side: 'w' },
      { x: 32.75, y: 5.5, side: 'e' }, { x: 32.75, y: 12.5, side: 'e' }, { x: 32.75, y: 20.5, side: 'e' }
    ];
    torches.forEach((t, i) => {
      map.lights.push({ x: t.x, y: t.y, r: 3.0, color: '#ff9f52', type: 'sconce', side: t.side, seed: 400 + i * 19 });
    });
    map.lights.push({ x: 17, y: 8, r: 3.8, color: '#7ba0e0', type: 'altar', seed: 501 });
    map.lights.push({ x: 17, y: 22.6, r: 2.6, color: '#9fb8e8', type: 'exit', seed: 511 });

    // inimigos — andar 2: níveis 4 e 5 (fixos, mais difíceis)
    map.enemies.push(
      { type: 'skeleton', x: 7.5, y: 6.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 26.5, y: 6.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 7.5, y: 20.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 26.5, y: 20.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 10.5, y: 6.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 23.5, y: 6.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 16.5, y: 8.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 16.5, y: 18.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 11.5, y: 13.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 22.5, y: 13.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 16.5, y: 11.5, name: 'Esqueleto', level: 4 },
      { type: 'skeleton', x: 16.5, y: 15.5, name: 'Esqueleto', level: 4 }
    );

    // escada de volta à igreja
    map.props.push({ type: 'stairwell', dir: 'up', x: 16, y: 22, w: 2, h: 3, blocking: false });
    map.portals.push({
      type: 'return_church', x: 16, y: 23, w: 2, h: 1,
      label: 'Voltar à igreja',
      approach: { x: 17, y: 22.0 }
    });

    map.spawn = { x: 16.5, y: 21.2 };
    return map;
  }

  /* ============================================================
     CRIPTA PROFUNDA (TERCEIRO ANDAR)
     ============================================================ */
  function crypt() {
    const map = baseMap('crypt', 'Cripta Profunda — Nv 5–6', 48, 36, G.DARK);
    map.darkness = 0.93;
    map.playerLight = 4.6;
    map.bg = '#020106';

    paint(map, 1, 1, 46, 34, G.DARK);

    // câmara principal
    paint(map, 13, 7, 22, 20, G.STONE);
    // corredor de entrada
    paint(map, 22, 27, 4, 7, G.STONE);
    // câmara do necromante (norte)
    paint(map, 18, 2, 12, 6, G.STONE);
    paint(map, 22, 6, 4, 2, G.STONE);
    // câmaras laterais
    paint(map, 3, 10, 9, 14, G.STONE);
    paint(map, 36, 10, 9, 14, G.STONE);
    // corredores laterais
    paint(map, 11, 15, 3, 4, G.STONE);
    paint(map, 34, 15, 3, 4, G.STONE);
    // tapete central
    paint(map, 23, 2, 2, 32, G.CARPET);

    // paredes do perímetro
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // colunas
    [
      [15, 9], [20, 9], [27, 9], [32, 9],
      [15, 16], [20, 16], [27, 16], [32, 16],
      [15, 23], [20, 23], [27, 23], [32, 23],
      [4, 12], [9, 12], [4, 21], [9, 21],
      [38, 12], [43, 12], [38, 21], [43, 21],
      [19, 3], [28, 3]
    ].forEach(([x, y]) => addProp(map, { type: 'column', x, y }));

    // túmulos
    [
      [4, 14], [6, 14], [8, 14], [4, 18], [6, 18], [8, 18],
      [38, 14], [40, 14], [42, 14], [38, 18], [40, 18], [42, 18],
      [14, 8], [33, 8], [14, 25], [33, 25]
    ].forEach(([x, y], i) => addProp(map, { type: 'tombstone', x, y, variant: i % 2 }));

    // candelabros
    [
      [18, 5], [29, 5], [18, 7], [29, 7],
      [13, 10], [34, 10], [13, 23], [34, 23]
    ].forEach(([x, y]) => addProp(map, { type: 'candelabra', x, y }));

    // braseiros
    [[16, 8], [31, 8], [16, 24], [31, 24]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.4, color: '#ff9f52', type: 'campfire', seed: 700 + i * 13 });
    });

    // braseiros das câmaras laterais
    [[6, 13], [6, 20], [41, 13], [41, 20]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.2, color: '#ff9f52', type: 'campfire', seed: 820 + i * 17 });
    });
    map.lights.push({ x: 24, y: 4.6, r: 4.2, color: '#9a6ae0', type: 'altar', seed: 901 });
    map.lights.push({ x: 24, y: 33.0, r: 2.8, color: '#9fb8e8', type: 'exit', seed: 911 });

    // placas de flechas (pisar dispara uma salva)
    [
      [22, 9], [25, 9], [17, 14], [30, 14],
      [7, 16], [40, 16], [22, 28], [25, 28]
    ].forEach(([x, y]) => addProp(map, { type: 'trap_arrow', x, y, blocking: false }));

    // inimigos — andar 3: níveis 5 e 6 (fixos)
    map.enemies.push(
      { type: 'necromancer', x: 23.5, y: 4.5, name: 'Necromante', level: 6 },
      { type: 'skeleton', x: 20.5, y: 4.5, name: 'Guardião de Ossos', level: 6 },
      { type: 'skeleton', x: 26.5, y: 4.5, name: 'Guardião de Ossos', level: 6 },
      { type: 'skeleton', x: 23.5, y: 9.5, name: 'Guardião de Ossos', level: 6 },
      { type: 'archer', x: 16.5, y: 12.5, name: 'Esqueleto Arqueiro', level: 5 },
      { type: 'archer', x: 31.5, y: 12.5, name: 'Esqueleto Arqueiro', level: 5 },
      { type: 'archer', x: 23.5, y: 20.5, name: 'Esqueleto Arqueiro', level: 5 },
      { type: 'skeleton', x: 19.5, y: 18.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 28.5, y: 18.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 6.5, y: 16.5, name: 'Esqueleto', level: 5 },
      { type: 'skeleton', x: 41.5, y: 16.5, name: 'Esqueleto', level: 5 }
    );

    // escada de volta às catacumbas
    map.props.push({ type: 'stairwell', dir: 'up', x: 23, y: 32, w: 2, h: 3, blocking: false });
    map.portals.push({
      type: 'return_catacombs', x: 23, y: 33, w: 2, h: 1,
      label: 'Voltar às catacumbas',
      approach: { x: 24, y: 31.5 }
    });

    map.spawn = { x: 24, y: 30.5 };
    return map;
  }

  /* ============================================================
     OSSUÁRIO PROFUNDO (QUARTO ANDAR)
     ============================================================ */
  function ossuary() {
    const map = baseMap('ossuary', 'Ossuário Profundo — Nv 7–8', 46, 36, G.DARK);
    map.darkness = 0.95;
    map.playerLight = 4.8;
    map.bg = '#020106';

    paint(map, 1, 1, 44, 34, G.DARK);

    // salão central
    paint(map, 13, 9, 20, 17, G.STONE);
    // corredor de entrada (sul)
    paint(map, 20, 26, 4, 8, G.STONE);
    // câmara norte
    paint(map, 17, 2, 12, 6, G.STONE);
    paint(map, 21, 8, 4, 1, G.STONE);
    // alas ao norte
    paint(map, 4, 3, 7, 6, G.STONE);
    paint(map, 35, 3, 7, 6, G.STONE);
    paint(map, 10, 8, 4, 2, G.STONE);
    paint(map, 32, 8, 4, 2, G.STONE);
    // câmaras laterais
    paint(map, 3, 11, 8, 14, G.STONE);
    paint(map, 35, 11, 8, 14, G.STONE);
    paint(map, 11, 16, 2, 4, G.STONE);
    paint(map, 33, 16, 2, 4, G.STONE);
    // tapete central
    paint(map, 21, 2, 2, 32, G.CARPET);

    // paredes do perímetro
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // colunas
    [
      [15, 11], [25, 11], [30, 11],
      [15, 17], [30, 17],
      [15, 23], [25, 23], [30, 23],
      [17, 14], [28, 14], [17, 20], [28, 20],
      [5, 13], [8, 13], [5, 22], [8, 22],
      [37, 13], [40, 13], [37, 22], [40, 22],
      [18, 3], [27, 3], [18, 6], [27, 6],
      [6, 4], [9, 4], [36, 4], [39, 4]
    ].forEach(([x, y]) => addProp(map, { type: 'column', x, y }));

    // túmulos
    [
      [14, 12], [17, 12], [26, 12], [29, 12],
      [14, 22], [17, 22], [26, 22], [29, 22],
      [4, 16], [7, 16], [4, 20], [7, 20],
      [36, 16], [39, 16], [36, 20], [39, 20],
      [5, 5], [8, 5], [36, 5], [38, 5]
    ].forEach(([x, y], i) => addProp(map, { type: 'tombstone', x, y, variant: i % 2 }));

    // candelabros
    [
      [19, 7], [26, 7],
      [15, 13], [30, 13], [15, 21], [30, 21],
      [6, 12], [9, 12], [37, 12], [40, 12]
    ].forEach(([x, y]) => addProp(map, { type: 'candelabra', x, y }));

    // braseiros do salão
    [[14, 10], [31, 10], [14, 24], [31, 24]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.4, color: '#ff9f52', type: 'campfire', seed: 1100 + i * 17 });
    });

    // tochas nas paredes
    const torches = [
      { x: 1.25, y: 5.5, side: 'w' }, { x: 1.25, y: 12.5, side: 'w' },
      { x: 1.25, y: 21.5, side: 'w' }, { x: 1.25, y: 29.5, side: 'w' },
      { x: 44.75, y: 5.5, side: 'e' }, { x: 44.75, y: 12.5, side: 'e' },
      { x: 44.75, y: 21.5, side: 'e' }, { x: 44.75, y: 29.5, side: 'e' }
    ];
    torches.forEach((t, i) => {
      map.lights.push({ x: t.x, y: t.y, r: 3.0, color: '#ff9f52', type: 'sconce', side: t.side, seed: 1200 + i * 23 });
    });
    map.lights.push({ x: 22, y: 8.6, r: 4.0, color: '#9a6ae0', type: 'altar', seed: 1301 });
    map.lights.push({ x: 21, y: 33.4, r: 2.8, color: '#9fb8e8', type: 'exit', seed: 1311 });

    // placas de flechas nos corredores
    [[12, 17], [33, 17], [21, 26], [22, 26]].forEach(([x, y]) => {
      addProp(map, { type: 'trap_arrow', x, y, blocking: false });
    });

    // inimigos — andar 4: níveis 7 e 8 (fixos, sem chefe)
    map.enemies.push(
      // câmara norte
      { type: 'boneknight', x: 19.5, y: 4.5, name: 'Cavaleiro de Ossos', level: 8 },
      { type: 'wraith', x: 25.5, y: 5.5, name: 'Espectro', level: 7 },
      // salão central
      { type: 'ghoul', x: 16.5, y: 12.5, name: 'Carniçal', level: 7 },
      { type: 'ghoul', x: 28.5, y: 12.5, name: 'Carniçal', level: 7 },
      { type: 'boneknight', x: 22.5, y: 15.5, name: 'Cavaleiro de Ossos', level: 8 },
      { type: 'wraith', x: 16.5, y: 20.5, name: 'Espectro', level: 8 },
      { type: 'wraith', x: 27.5, y: 20.5, name: 'Espectro', level: 7 },
      { type: 'ghoul', x: 22.5, y: 22.5, name: 'Carniçal', level: 8 },
      // ala oeste
      { type: 'ghoul', x: 6.5, y: 14.5, name: 'Carniçal', level: 8 },
      { type: 'wraith', x: 5.5, y: 18.5, name: 'Espectro', level: 7 },
      { type: 'boneknight', x: 6.5, y: 21.5, name: 'Cavaleiro de Ossos', level: 8 },
      // ala leste
      { type: 'ghoul', x: 39.5, y: 14.5, name: 'Carniçal', level: 8 },
      { type: 'wraith', x: 40.5, y: 18.5, name: 'Espectro', level: 7 },
      { type: 'boneknight', x: 39.5, y: 21.5, name: 'Cavaleiro de Ossos', level: 8 },
      // alas ao norte
      { type: 'ghoul', x: 6.5, y: 5.5, name: 'Carniçal', level: 7 },
      { type: 'wraith', x: 9.5, y: 6.5, name: 'Espectro', level: 8 },
      { type: 'ghoul', x: 39.5, y: 5.5, name: 'Carniçal', level: 7 },
      { type: 'wraith', x: 36.5, y: 6.5, name: 'Espectro', level: 8 }
    );

    // escada de volta à cripta
    map.props.push({ type: 'stairwell', dir: 'up', x: 20, y: 32, w: 2, h: 3, blocking: false });
    map.portals.push({
      type: 'return_crypt', x: 20, y: 33, w: 2, h: 1,
      label: 'Voltar à Cripta Profunda',
      approach: { x: 21, y: 31.6 }
    });

    map.spawn = { x: 21, y: 30.6 };
    return map;
  }

  /* ============================================================
     TRONO DE OSSOS (QUINTO ANDAR / FINAL)
     ============================================================ */
  function throne() {
    const map = baseMap('throne', 'Trono de Ossos — Nv 9–10', 52, 40, G.DARK);
    map.darkness = 0.96;
    map.playerLight = 5.0;
    map.bg = '#020105';

    paint(map, 1, 1, 50, 38, G.DARK);

    // salão principal
    paint(map, 16, 8, 20, 22, G.STONE);
    // corredor de entrada (sul)
    paint(map, 24, 30, 4, 9, G.STONE);
    // câmara do trono (norte)
    paint(map, 20, 2, 12, 6, G.STONE);
    // corredores para as alas
    paint(map, 12, 16, 4, 5, G.STONE);
    paint(map, 36, 16, 4, 5, G.STONE);
    // alas laterais
    paint(map, 3, 11, 9, 15, G.STONE);
    paint(map, 40, 11, 9, 15, G.STONE);
    // alcovas ao norte
    paint(map, 4, 3, 8, 7, G.STONE);
    paint(map, 40, 3, 8, 7, G.STONE);
    paint(map, 7, 9, 2, 3, G.STONE);
    paint(map, 43, 9, 2, 3, G.STONE);
    // tapete central
    paint(map, 25, 2, 2, 35, G.CARPET);

    // paredes do perímetro
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // abertura da escada de volta (sul)
    // (o portal fica dentro do mapa; a parede do perímetro permanece fechada)

    // trono do Rei Lich
    addProp(map, { type: 'throne', x: 25, y: 1, w: 2, h: 2 });

    // colunas
    [
      [18, 10], [22, 10], [29, 10], [33, 10],
      [18, 15], [22, 15], [29, 15], [33, 15],
      [18, 20], [22, 20], [29, 20], [33, 20],
      [18, 25], [22, 25], [29, 25], [33, 25],
      [5, 14], [9, 14], [5, 21], [9, 21],
      [42, 14], [46, 14], [42, 21], [46, 21],
      [6, 5], [10, 5], [41, 5], [45, 5],
      [21, 4], [30, 4]
    ].forEach(([x, y]) => addProp(map, { type: 'column', x, y }));

    // túmulos
    [
      [4, 13], [6, 13], [8, 13], [4, 18], [6, 18], [8, 18],
      [43, 13], [45, 13], [47, 13], [43, 18], [45, 18], [47, 18],
      [17, 9], [34, 9], [17, 28], [34, 28],
      [5, 7], [8, 7], [43, 7], [46, 7]
    ].forEach(([x, y], i) => addProp(map, { type: 'tombstone', x, y, variant: i % 2 }));

    // candelabros
    [
      [20, 7], [31, 7],
      [17, 12], [34, 12], [17, 24], [34, 24],
      [6, 12], [9, 12], [42, 12], [45, 12],
      [7, 4], [44, 4]
    ].forEach(([x, y]) => addProp(map, { type: 'candelabra', x, y }));

    // braseiros do salão
    [[18, 9], [33, 9], [18, 27], [33, 27]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.8, color: '#ff9f52', type: 'campfire', seed: 1500 + i * 17 });
    });

    // braseiros das alas
    [[6, 16], [6, 23], [45, 16], [45, 23]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.4, color: '#ff9f52', type: 'campfire', seed: 1600 + i * 19 });
    });

    // tochas nas paredes
    const torches = [
      { x: 1.25, y: 6.5, side: 'w' }, { x: 1.25, y: 14.5, side: 'w' },
      { x: 1.25, y: 22.5, side: 'w' }, { x: 1.25, y: 30.5, side: 'w' },
      { x: 50.75, y: 6.5, side: 'e' }, { x: 50.75, y: 14.5, side: 'e' },
      { x: 50.75, y: 22.5, side: 'e' }, { x: 50.75, y: 30.5, side: 'e' }
    ];
    torches.forEach((t, i) => {
      map.lights.push({ x: t.x, y: t.y, r: 3.2, color: '#ff9f52', type: 'sconce', side: t.side, seed: 1700 + i * 23 });
    });

    map.lights.push({ x: 26, y: 2.4, r: 4.6, color: '#ffb060', type: 'altar', seed: 1801 });
    map.lights.push({ x: 26, y: 36.4, r: 2.8, color: '#9fb8e8', type: 'exit', seed: 1811 });

    // santuário antes do chefe (bênção por ouro)
    addProp(map, { type: 'shrine', x: 6, y: 24 });
    map.lights.push({ x: 6.5, y: 24.5, r: 2.8, color: '#9fd8ff', type: 'shrine', seed: 1821 });

    // placas de flechas nos corredores
    [
      [24, 32], [27, 32], [14, 18], [37, 18],
      [24, 12], [27, 12], [24, 24], [27, 24]
    ].forEach(([x, y]) => addProp(map, { type: 'trap_arrow', x, y, blocking: false }));

    // inimigos — andar 5: níveis 9 e 10 (fixos)
    map.enemies.push(
      // câmara do trono
      { type: 'lichking', x: 26.5, y: 4.5, name: 'Rei Lich', level: 10 },
      { type: 'boneknight', x: 23.5, y: 4.5, name: 'Guarda do Trono', level: 9 },
      { type: 'boneknight', x: 29.5, y: 4.5, name: 'Guarda do Trono', level: 9 },
      // salão central
      { type: 'ghoul', x: 19.5, y: 12.5, name: 'Carniçal', level: 9 },
      { type: 'ghoul', x: 32.5, y: 12.5, name: 'Carniçal', level: 9 },
      { type: 'wraith', x: 26.5, y: 12.5, name: 'Espectro', level: 10 },
      { type: 'boneknight', x: 20.5, y: 18.5, name: 'Cavaleiro de Ossos', level: 10 },
      { type: 'boneknight', x: 31.5, y: 18.5, name: 'Cavaleiro de Ossos', level: 10 },
      { type: 'wraith', x: 24.5, y: 22.5, name: 'Espectro', level: 9 },
      { type: 'wraith', x: 28.5, y: 22.5, name: 'Espectro', level: 9 },
      { type: 'ghoul', x: 26.5, y: 26.5, name: 'Carniçal', level: 10 },
      // ala oeste
      { type: 'ghoul', x: 6.5, y: 14.5, name: 'Carniçal', level: 9 },
      { type: 'wraith', x: 5.5, y: 19.5, name: 'Espectro', level: 9 },
      { type: 'boneknight', x: 8.5, y: 22.5, name: 'Cavaleiro de Ossos', level: 10 },
      // ala leste
      { type: 'ghoul', x: 45.5, y: 14.5, name: 'Carniçal', level: 9 },
      { type: 'wraith', x: 46.5, y: 19.5, name: 'Espectro', level: 9 },
      { type: 'boneknight', x: 43.5, y: 22.5, name: 'Cavaleiro de Ossos', level: 10 },
      // alcovas ao norte
      { type: 'ghoul', x: 5.5, y: 6.5, name: 'Carniçal', level: 9 },
      { type: 'wraith', x: 9.5, y: 6.5, name: 'Espectro', level: 9 },
      { type: 'ghoul', x: 44.5, y: 6.5, name: 'Carniçal', level: 9 },
      { type: 'wraith', x: 42.5, y: 6.5, name: 'Espectro', level: 9 }
    );

    // escada de volta ao ossuário
    map.props.push({ type: 'stairwell', dir: 'up', x: 25, y: 36, w: 2, h: 3, blocking: false });
    map.portals.push({
      type: 'return_ossuary', x: 25, y: 38, w: 2, h: 1,
      label: 'Voltar ao Ossuário Profundo',
      approach: { x: 26, y: 36.4 }
    });

    map.spawn = { x: 26, y: 34.8 };
    return map;
  }

  /* ============================================================
     VALE DOS OSSOS (SEXTO ANDAR / SEM CHEFE)
     ============================================================ */
  function bonevale() {
    const map = baseMap('bonevale', 'Vale dos Ossos — Nv 11–12', 56, 42, G.DARK);
    map.darkness = 0.94;
    map.playerLight = 5.2;
    map.bg = '#030407';

    paint(map, 1, 1, 54, 40, G.DARK);

    // vale principal
    paint(map, 5, 5, 46, 32, G.DIRT);
    // calçada de pedra do sul ao norte
    paint(map, 25, 4, 6, 34, G.STONE);
    // plataformas laterais
    paint(map, 3, 10, 8, 10, G.STONE);
    paint(map, 45, 10, 8, 10, G.STONE);
    paint(map, 3, 24, 8, 10, G.STONE);
    paint(map, 45, 24, 8, 10, G.STONE);
    // plataforma do portal norte
    paint(map, 20, 2, 16, 6, G.STONE);
    // entrada sul
    paint(map, 24, 36, 8, 4, G.STONE);

    // paredes do perímetro
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // colunas
    [
      [22, 8], [33, 8], [22, 14], [33, 14], [22, 20], [33, 20],
      [22, 26], [33, 26], [22, 32], [33, 32],
      [5, 12], [9, 12], [5, 18], [9, 18],
      [46, 12], [50, 12], [46, 18], [50, 18],
      [5, 26], [9, 26], [46, 26], [50, 26],
      [24, 4], [31, 4]
    ].forEach(([x, y]) => addProp(map, { type: 'column', x, y }));

    // túmulos
    [
      [6, 7], [10, 7], [14, 7], [40, 7], [44, 7], [48, 7],
      [6, 15], [10, 15], [46, 15], [50, 15],
      [6, 27], [10, 27], [46, 27], [50, 27],
      [18, 35], [38, 35], [24, 10], [31, 10],
      [14, 20], [41, 20]
    ].forEach(([x, y], i) => addProp(map, { type: 'tombstone', x, y, variant: i % 2 }));

    // candelabros
    [
      [24, 6], [31, 6], [24, 18], [31, 18], [24, 30], [31, 30],
      [7, 14], [48, 14], [7, 28], [48, 28]
    ].forEach(([x, y]) => addProp(map, { type: 'candelabra', x, y }));

    // braseiros
    [[12, 10], [43, 10], [12, 31], [43, 31], [26, 12], [29, 12], [26, 24], [29, 24]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.6, color: '#ff9f52', type: 'campfire', seed: 2100 + i * 17 });
    });

    // tochas nas paredes
    const torches = [
      { x: 1.25, y: 6.5, side: 'w' }, { x: 1.25, y: 15.5, side: 'w' },
      { x: 1.25, y: 24.5, side: 'w' }, { x: 1.25, y: 33.5, side: 'w' },
      { x: 54.75, y: 6.5, side: 'e' }, { x: 54.75, y: 15.5, side: 'e' },
      { x: 54.75, y: 24.5, side: 'e' }, { x: 54.75, y: 33.5, side: 'e' }
    ];
    torches.forEach((t, i) => {
      map.lights.push({ x: t.x, y: t.y, r: 3.0, color: '#ff9f52', type: 'sconce', side: t.side, seed: 2200 + i * 23 });
    });

    // santuário de preparação perto da entrada
    addProp(map, { type: 'shrine', x: 21, y: 35 });
    map.lights.push({ x: 21.5, y: 35.5, r: 2.8, color: '#9fd8ff', type: 'shrine', seed: 2301 });

    // placas de flechas
    [
      [26, 9], [29, 9], [26, 17], [29, 17],
      [26, 25], [29, 25], [26, 33], [29, 33]
    ].forEach(([x, y]) => addProp(map, { type: 'trap_arrow', x, y, blocking: false }));

    // inimigos — andar 6: níveis 11 e 12 (sem chefe)
    map.enemies.push(
      // plataforma norte
      { type: 'boneknight', x: 21.5, y: 4.5, name: 'Cavaleiro de Ossos', level: 12 },
      { type: 'wraith', x: 28.5, y: 4.5, name: 'Espectro', level: 12 },
      { type: 'boneknight', x: 34.5, y: 4.5, name: 'Cavaleiro de Ossos', level: 12 },
      { type: 'ghoul', x: 26.5, y: 6.5, name: 'Carniçal', level: 11 },
      // calçada central
      { type: 'ghoul', x: 27.5, y: 10.5, name: 'Carniçal', level: 11 },
      { type: 'wraith', x: 28.5, y: 16.5, name: 'Espectro', level: 12 },
      { type: 'ghoul', x: 26.5, y: 22.5, name: 'Carniçal', level: 11 },
      { type: 'wraith', x: 29.5, y: 28.5, name: 'Espectro', level: 12 },
      { type: 'boneknight', x: 27.5, y: 34.5, name: 'Cavaleiro de Ossos', level: 12 },
      // ala oeste
      { type: 'ghoul', x: 6.5, y: 12.5, name: 'Carniçal', level: 11 },
      { type: 'wraith', x: 9.5, y: 17.5, name: 'Espectro', level: 12 },
      { type: 'boneknight', x: 6.5, y: 26.5, name: 'Cavaleiro de Ossos', level: 12 },
      { type: 'ghoul', x: 9.5, y: 30.5, name: 'Carniçal', level: 11 },
      // ala leste
      { type: 'ghoul', x: 48.5, y: 12.5, name: 'Carniçal', level: 11 },
      { type: 'wraith', x: 45.5, y: 17.5, name: 'Espectro', level: 12 },
      { type: 'boneknight', x: 48.5, y: 26.5, name: 'Cavaleiro de Ossos', level: 12 },
      { type: 'ghoul', x: 45.5, y: 30.5, name: 'Carniçal', level: 11 },
      // extremos norte
      { type: 'wraith', x: 12.5, y: 6.5, name: 'Espectro', level: 12 },
      { type: 'ghoul', x: 43.5, y: 6.5, name: 'Carniçal', level: 11 },
      { type: 'boneknight', x: 14.5, y: 30.5, name: 'Cavaleiro de Ossos', level: 12 },
      { type: 'wraith', x: 41.5, y: 30.5, name: 'Espectro', level: 12 },
      // meio do vale
      { type: 'boneknight', x: 18.5, y: 20.5, name: 'Cavaleiro de Ossos', level: 12 },
      { type: 'wraith', x: 37.5, y: 20.5, name: 'Espectro', level: 12 },
      { type: 'ghoul', x: 28.5, y: 30.5, name: 'Carniçal', level: 11 }
    );

    // escada de volta ao trono
    map.props.push({ type: 'stairwell', dir: 'up', x: 27, y: 38, w: 2, h: 3, blocking: false });
    map.portals.push({
      type: 'return_throne', x: 27, y: 39, w: 2, h: 1,
      label: 'Voltar ao Trono de Ossos',
      approach: { x: 28, y: 37.6 }
    });

    map.spawn = { x: 28, y: 36.5 };
    return map;
  }

  /* ============================================================
     CORAÇÃO DO ABISMO (SÉTIMO ANDAR / CHEFE FINAL)
     ============================================================ */
  function abyss() {
    const map = baseMap('abyss', 'Coração do Abismo — Nv 13–14', 48, 40, G.DARK);
    map.darkness = 0.97;
    map.playerLight = 5.5;
    map.bg = '#010203';

    paint(map, 1, 1, 46, 38, G.DARK);

    // corredor de entrada (sul)
    paint(map, 21, 28, 6, 10, G.STONE);
    // arena central
    paint(map, 10, 10, 28, 18, G.STONE);
    // plataforma do chefe (norte)
    paint(map, 16, 2, 16, 8, G.STONE);
    // alas laterais
    paint(map, 3, 12, 7, 12, G.STONE);
    paint(map, 38, 12, 7, 12, G.STONE);
    paint(map, 3, 26, 7, 6, G.STONE);
    paint(map, 38, 26, 7, 6, G.STONE);
    // alcova do santuário
    paint(map, 17, 31, 7, 4, G.STONE);
    // tapete central
    paint(map, 23, 2, 2, 34, G.CARPET);

    // paredes do perímetro
    for (let x = 0; x < map.w; x++) {
      for (let y = 0; y < map.h; y++) {
        const border = x === 0 || y === 0 || x === map.w - 1 || y === map.h - 1;
        if (!border) continue;
        map.blocked[y * map.w + x] = 1;
        map.walls.push({ x, y });
      }
    }

    // poço de almas atrás do chefe
    addProp(map, { type: 'soulpit', x: 21, y: 2, w: 6, h: 2, blocking: false });
    map.lights.push({ x: 24, y: 3, r: 5.2, color: '#8fe8b0', type: 'soulpit', seed: 2401 });

    // colunas
    [
      [12, 12], [35, 12], [12, 18], [35, 18], [12, 24], [35, 24],
      [18, 10], [29, 10], [18, 26], [29, 26],
      [20, 4], [27, 4], [6, 14], [6, 22], [41, 14], [41, 22]
    ].forEach(([x, y]) => addProp(map, { type: 'column', x, y }));

    // túmulos
    [
      [4, 14], [6, 14], [4, 20], [6, 20],
      [41, 14], [43, 14], [41, 20], [43, 20],
      [4, 28], [6, 28], [41, 28], [43, 28],
      [14, 9], [33, 9], [14, 27], [33, 27]
    ].forEach(([x, y], i) => addProp(map, { type: 'tombstone', x, y, variant: i % 2 }));

    // candelabros
    [
      [18, 7], [29, 7], [18, 15], [29, 15],
      [18, 23], [29, 23], [8, 17], [39, 17]
    ].forEach(([x, y]) => addProp(map, { type: 'candelabra', x, y }));

    // braseiros
    [[12, 9], [35, 9], [12, 27], [35, 27], [22, 12], [25, 12], [22, 22], [25, 22]].forEach(([x, y], i) => {
      addProp(map, { type: 'campfire', x, y });
      map.lights.push({ x: x + 0.5, y: y + 0.5, r: 3.8, color: '#ff9f52', type: 'campfire', seed: 2500 + i * 19 });
    });

    // tochas nas paredes
    const torches = [
      { x: 1.25, y: 7.5, side: 'w' }, { x: 1.25, y: 16.5, side: 'w' },
      { x: 1.25, y: 25.5, side: 'w' }, { x: 1.25, y: 34.5, side: 'w' },
      { x: 46.75, y: 7.5, side: 'e' }, { x: 46.75, y: 16.5, side: 'e' },
      { x: 46.75, y: 25.5, side: 'e' }, { x: 46.75, y: 34.5, side: 'e' }
    ];
    torches.forEach((t, i) => {
      map.lights.push({ x: t.x, y: t.y, r: 3.2, color: '#8fe8b0', type: 'sconce', side: t.side, seed: 2600 + i * 23 });
    });

    // santuário antes do chefe
    addProp(map, { type: 'shrine', x: 19, y: 33 });
    map.lights.push({ x: 19.5, y: 33.5, r: 2.8, color: '#9fd8ff', type: 'shrine', seed: 2701 });

    // placas de flechas
    [
      [22, 30], [25, 30], [22, 14], [25, 14],
      [16, 20], [31, 20]
    ].forEach(([x, y]) => addProp(map, { type: 'trap_arrow', x, y, blocking: false }));

    // inimigos — andar 7: níveis 13 e 14 + chefe final
    map.enemies.push(
      // câmara do chefe
      { type: 'death', x: 24.5, y: 5.5, name: 'A Morte', level: 14 },
      { type: 'boneknight', x: 20.5, y: 5.5, name: 'Guarda do Abismo', level: 13 },
      { type: 'boneknight', x: 28.5, y: 5.5, name: 'Guarda do Abismo', level: 13 },
      // entrada da arena
      { type: 'wraith', x: 17.5, y: 9.5, name: 'Espectro', level: 14 },
      { type: 'wraith', x: 31.5, y: 9.5, name: 'Espectro', level: 14 },
      // arena central
      { type: 'ghoul', x: 14.5, y: 14.5, name: 'Carniçal', level: 13 },
      { type: 'ghoul', x: 33.5, y: 14.5, name: 'Carniçal', level: 13 },
      { type: 'wraith', x: 14.5, y: 22.5, name: 'Espectro', level: 14 },
      { type: 'wraith', x: 33.5, y: 22.5, name: 'Espectro', level: 14 },
      // fundo da arena
      { type: 'boneknight', x: 18.5, y: 25.5, name: 'Cavaleiro de Ossos', level: 13 },
      { type: 'boneknight', x: 29.5, y: 25.5, name: 'Cavaleiro de Ossos', level: 13 },
      // alas laterais
      { type: 'ghoul', x: 10.5, y: 18.5, name: 'Carniçal', level: 14 },
      { type: 'ghoul', x: 37.5, y: 18.5, name: 'Carniçal', level: 14 }
    );

    // escada de volta ao vale
    map.props.push({ type: 'stairwell', dir: 'up', x: 23, y: 36, w: 2, h: 3, blocking: false });
    map.portals.push({
      type: 'return_bonevale', x: 23, y: 37, w: 2, h: 1,
      label: 'Voltar ao Vale dos Ossos',
      approach: { x: 24, y: 35.4 }
    });

    map.spawn = { x: 24, y: 34.5 };
    return map;
  }

  RPG.Maps = {
    town,
    church,
    catacombs,
    crypt,
    ossuary,
    throne,
    bonevale,
    abyss,
    create(id) {
      if (id === 'town') return town();
      if (id === 'church') return church();
      if (id === 'catacombs') return catacombs();
      if (id === 'crypt') return crypt();
      if (id === 'ossuary') return ossuary();
      if (id === 'throne') return throne();
      if (id === 'bonevale') return bonevale();
      if (id === 'abyss') return abyss();
      return town();
    },
    GROUND: G
  };
})(window.RPG = window.RPG || {});
