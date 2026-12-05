(function (RPG) {
  'use strict';

  const U = RPG.Utils;
  const C = RPG.Config;

  const Game = {
    state: 'boot',
    time: 0,

    map: null,
    mapId: null,
    player: null,

    enemies: [],
    projectiles: [],
    drops: [],
    particles: [],
    floaters: [],
    effects: [],

    camera: null,
    ui: null,
    input: null,
    renderer: null,
    combat: null,

    hover: null,
    shakeMag: 0,
    shakeBase: 0,
    shakeTime: 0,
    shakeDur: 1,

    transitioning: false,
    portalCooldown: 0,
    churchCleared: false,
    catacombsCleared: false,
    cryptUnlocked: false,
    cryptCleared: false,
    ossuaryCleared: false,
    throneCleared: false,
    bonevaleCleared: false,
    abyssCleared: false,
    defeatedChurch: false,
    defeatedCatacombs: false,
    defeatedCrypt: false,
    defeatedOssuary: false,
    defeatedThrone: false,
    defeatedBonevale: false,
    defeatedAbyss: false,
    enteredCrypt: false,
    enteredOssuary: false,
    enteredThrone: false,
    enteredBonevale: false,
    enteredAbyss: false,
    hasCrucifix: false,
    stairs: [],
    lootFullTimer: 0,
    shrineCost: 60,
    controlMode: 'both',
    activeVendor: null,

    /* ============================================================
       INICIALIZAÇÃO
       ============================================================ */
    init(canvas) {
      try {
        const saved = localStorage.getItem('rpg_control_mode');
        if (saved === 'both' || saved === 'keyboard' || saved === 'mouse') {
          this.controlMode = saved;
        }
      } catch (e) {}

      this.camera = new RPG.Camera();
      this.ui = RPG.UI;
      this.combat = RPG.Combat;
      this.renderer = RPG.Renderer;
      this.input = RPG.Input;

      this.renderer.init(canvas, this);
      this.input.init(canvas, this);
      this.ui.init(this);

      this.state = 'menu';
    },

    start(classId) {
      if (this.state !== 'menu') return;
      if (!RPG.Classes[classId]) return;

      this.churchCleared = false;
      this.catacombsCleared = false;
      this.cryptUnlocked = false;
      this.cryptCleared = false;
      this.ossuaryCleared = false;
      this.throneCleared = false;
      this.bonevaleCleared = false;
      this.abyssCleared = false;
      this.defeatedChurch = false;
      this.defeatedCatacombs = false;
      this.defeatedCrypt = false;
      this.defeatedOssuary = false;
      this.defeatedThrone = false;
      this.defeatedBonevale = false;
      this.defeatedAbyss = false;
      this.enteredCrypt = false;
      this.enteredOssuary = false;
      this.enteredThrone = false;
      this.enteredBonevale = false;
      this.enteredAbyss = false;
      this.hasCrucifix = false;
      this.stairs = [];

      this.player = new RPG.Player(classId);
      this.loadMap('town', null);

      this.state = 'playing';
      this.time = 0;
      this.ui.startGame();
      this.ui.showZone(this.map.title);
      this.ui.log(`Classe escolhida: ${this.player.def.name}.`, 'good');
      this.ui.updateHud(true);
      RPG.Audio.play('ui');
    },

    loadMap(id, spawnOverride) {
      const map = RPG.Maps.create(id);
      this.map = map;
      this.mapId = id;

      // Andares já limpos continuam com inimigos, mas rendem menos ouro/XP.
      // Isso evita farmar o mesmo andar indefinidamente para comprar a arma final.
      const clearedFloor =
        (id === 'church' && this.defeatedChurch) ||
        (id === 'catacombs' && this.defeatedCatacombs) ||
        (id === 'crypt' && this.defeatedCrypt) ||
        (id === 'ossuary' && this.defeatedOssuary) ||
        (id === 'throne' && this.defeatedThrone) ||
        (id === 'bonevale' && this.defeatedBonevale) ||
        (id === 'abyss' && this.defeatedAbyss);
      this.enemies = (map.enemies || []).map((spawn) => new RPG.Enemy(
        clearedFloor ? Object.assign({}, spawn, { rewardMult: 0.35 }) : spawn
      ));
      this.projectiles = [];
      this.drops = [];
      this.particles = [];
      this.floaters = [];
      this.effects = [];

      const spawn = spawnOverride || map.spawn;
      const p = this.player;
      p.x = spawn.x;
      p.y = spawn.y;
      p.path = [];
      p.target = null;
      p.queuedAttack = false;
      p.pendingInteract = null;
      p.chaseTimer = 0;
      p.dodgeTime = 0;
      p.dodgeCooldown = 0;
      p.moving = false;
      p.facing = { x: 0, y: 1 };

      this.hover = null;
      this.shakeMag = 0;
      this.shakeBase = 0;
      this.shakeTime = 0;
      this.portalCooldown = 0.6;
      this.catacombsCleared = false;
      this.cryptCleared = false;
      this.ossuaryCleared = false;
      this.throneCleared = false;
      this.bonevaleCleared = false;
      this.abyssCleared = false;
      // O crucifixo fica no inventário, então a passagem continua revelada
      // mesmo ao sair e voltar para a igreja.
      this.hasCrucifix = !!(p && p.inventory && p.countItem('crucifix') > 0);
      this.churchCleared = id === 'church' && this.hasCrucifix;
      if (this.churchCleared) this.enemies = [];
      this.stairs = [];
      this.activeVendor = null;
      this.lootFullTimer = 0;

      if (id === 'crypt') this.enteredCrypt = true;
      if (id === 'ossuary') this.enteredOssuary = true;
      if (id === 'throne') this.enteredThrone = true;
      if (id === 'bonevale') this.enteredBonevale = true;
      if (id === 'abyss') this.enteredAbyss = true;

      // A passagem para a cripta, uma vez aberta, permanece aberta
      // mesmo que o jogador volte às catacumbas.
      if (id === 'catacombs' && this.cryptUnlocked) this.openCryptPassage(true);
      // A escada do Ossuário permanece aberta durante a mesma vida,
      // mesmo que o jogador volte à cripta.
      if (id === 'crypt' && this.defeatedCrypt) this.openOssuaryStairs(true);
      // O trono permanece acessível depois que o ossuário é limpo.
      if (id === 'ossuary' && this.defeatedOssuary) this.openThroneStairs(true);
      // O vale se abre depois que o Rei Lich cai, e o abismo depois do vale.
      if (id === 'throne' && this.defeatedThrone) this.openBonevaleStairs(true);
      if (id === 'bonevale' && this.defeatedBonevale) this.openAbyssStairs(true);

      this.camera.setMap(map);
      this.camera.snapTo(p.x, p.y);
      this.renderer.setMap(map);

      if (id === 'church' && this.hasCrucifix) this.revealStairs();
      if (this.ui) this.ui.setHint(null);
    },

    /* ============================================================
       PORTAS / TRANSIÇÕES
       ============================================================ */
    goTo(id, spawnOverride) {
      if (this.transitioning) return;
      this.transitioning = true;
      this.state = 'transition';
      this.hover = null;
      this.ui.closeAll();
      this.ui.setHint(null);
      this.player.path = [];
      this.player.target = null;
      this.player.pendingInteract = null;
      RPG.Audio.play('door');

      const from = this.mapId;
      this.ui.fadeOut(() => {
        this.loadMap(id, spawnOverride);
        this.state = 'playing';
        this.transitioning = false;
        this.ui.fadeIn();
        this.ui.showZone(this.map.title);
        if (id === 'church') {
          this.ui.log(from === 'catacombs' ? 'Você voltou à igreja.' : 'Você entrou na igreja.', 'combat');
        } else if (id === 'catacombs') {
          this.ui.log(from === 'crypt' ? 'Você voltou às catacumbas.' : 'Você desceu para as catacumbas.', 'combat');
        } else if (id === 'crypt') {
          this.ui.log(from === 'ossuary' ? 'Você voltou à Cripta Profunda.' : 'Você desceu para a Cripta Profunda.', 'combat');
        } else if (id === 'ossuary') {
          this.ui.log(from === 'throne' ? 'Você voltou ao Ossuário Profundo.' : 'Você desceu ao Ossuário Profundo.', 'combat');
        } else if (id === 'throne') {
          this.ui.log(from === 'bonevale' ? 'Você voltou ao Trono de Ossos.' : 'Você desceu ao Trono de Ossos. O ar está pesado.', 'combat');
        } else if (id === 'bonevale') {
          this.ui.log(from === 'abyss' ? 'Você voltou ao Vale dos Ossos.' : 'Você desceu ao Vale dos Ossos. O vento carrega poeira de túmulo.', 'combat');
        } else if (id === 'abyss') {
          this.ui.log(from === 'bonevale' ? 'Você desceu ao Coração do Abismo. Algo antigo respira aqui.' : 'Você entrou no Coração do Abismo.', 'combat');
        } else {
          this.ui.log('Você voltou à vila.', 'good');
        }
        this.ui.updateHud(true);
      });
    },

    enterPortal(portal) {
      if (!portal || this.transitioning || this.state !== 'playing') return;
      if (portal.type === 'church') {
        this.goTo('church', null);
      } else if (portal.type === 'exit') {
        this.goTo('town', this.map.returnSpawn || { x: 14.5, y: 22.5 });
      } else if (portal.type === 'catacombs') {
        this.goTo('catacombs', null);
      } else if (portal.type === 'return_church') {
        this.goTo('church', { x: 10.5, y: 4.6 });
      } else if (portal.type === 'crypt') {
        if (!this.cryptUnlocked) {
          this.ui.toast('A passagem está selada. Derrote os esqueletos das catacumbas.');
          RPG.Audio.play('error');
          return;
        }
        this.goTo('crypt', null);
      } else if (portal.type === 'return_catacombs') {
        this.goTo('catacombs', { x: 17, y: 5.0 });
      } else if (portal.type === 'ossuary') {
        if (!this.defeatedCrypt) {
          this.ui.toast('A escada está selada. Derrote o Necromante.');
          RPG.Audio.play('error');
          return;
        }
        this.goTo('ossuary', null);
      } else if (portal.type === 'return_crypt') {
        this.goTo('crypt', { x: 24, y: 30.5 });
      } else if (portal.type === 'throne') {
        if (!this.defeatedOssuary) {
          this.ui.toast('A escada está selada. Limpe o Ossuário Profundo.');
          RPG.Audio.play('error');
          return;
        }
        this.goTo('throne', null);
      } else if (portal.type === 'return_ossuary') {
        this.goTo('ossuary', { x: 22, y: 5.0 });
      } else if (portal.type === 'bonevale') {
        if (!this.defeatedThrone) {
          this.ui.toast('A passagem está selada. Derrote o Rei Lich.');
          RPG.Audio.play('error');
          return;
        }
        this.goTo('bonevale', null);
      } else if (portal.type === 'return_throne') {
        this.goTo('throne', { x: 26, y: 6.0 });
      } else if (portal.type === 'abyss') {
        if (!this.defeatedBonevale) {
          this.ui.toast('O abismo está selado. Limpe o Vale dos Ossos.');
          RPG.Audio.play('error');
          return;
        }
        this.goTo('abyss', null);
      } else if (portal.type === 'return_bonevale') {
        this.goTo('bonevale', { x: 28, y: 5.0 });
      }
    },

    requestChurch() {
      if (!this.canAct()) return;
      const portal = this.map.portals.find((p) => p.type === 'church');
      if (!portal) return;
      const approach = portal.approach || { x: portal.x + 0.5, y: portal.y + 0.5 };
      if (U.dist(this.player.x, this.player.y, approach.x, approach.y) < 1.4) {
        this.enterPortal(portal);
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, { type: 'church', approach, portal })) {
        this.ui.toast('Não há caminho até a porta.');
        RPG.Audio.play('error');
      }
    },

    requestExit() {
      if (!this.canAct()) return;
      const portal = this.map.portals.find((p) => p.type === 'exit');
      if (!portal) return;
      const approach = portal.approach || { x: portal.x + 0.5, y: portal.y + 0.5 };
      if (U.dist(this.player.x, this.player.y, approach.x, approach.y) < 1.4) {
        this.enterPortal(portal);
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, { type: 'exit', approach, portal })) {
        this.ui.toast('Não há caminho até a saída.');
        RPG.Audio.play('error');
      }
    },

    requestAltar() {
      if (!this.canAct()) return;
      if (!this.churchCleared) {
        this.ui.toast('Derrote os esqueletos primeiro.');
        return;
      }
      if (this.hasCrucifix) {
        this.ui.toast('O crucifixo já foi recolhido.');
        return;
      }
      const alt = this.map.props.find((pr) => pr.type === 'altar');
      const approach = alt
        ? { x: alt.x + (alt.w || 4) / 2, y: alt.y + (alt.h || 2) + 1.1 }
        : { x: 10.5, y: 4.2 };
      if (U.dist(this.player.x, this.player.y, approach.x, approach.y) < 1.5) {
        this.takeCrucifix();
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, { type: 'altar', approach, altar: alt })) {
        this.ui.toast('Não há caminho até o altar.');
        RPG.Audio.play('error');
      }
    },

    takeCrucifix() {
      if (!this.canAct() || this.hasCrucifix) return;
      const p = this.player;
      if (!p.inventory.add('crucifix', 1)) {
        this.ui.toast('Inventário cheio.');
        RPG.Audio.play('error');
        return;
      }
      this.hasCrucifix = true;
      this.revealStairs();
      this.ui.log('Você recolheu o Crucifixo Sagrado.', 'good');
      this.ui.toast('Uma escada se abriu no centro da nave.');
      this.ui.refreshPanels();
      this.addFloater(p.x, p.y, 'Crucifixo Sagrado', '#f0cf70', 12, 58);
      this.spawnParticles(p.x, p.y, {
        count: 24,
        color: '#f0cf70',
        color2: '#fff2c4',
        speed: 2.2,
        life: 0.7,
        size: 2.4,
        z: 20,
        gravity: -10,
        glow: true
      });
      RPG.Audio.play('level');
    },

    revealStairs() {
      if (!this.map || this.mapId !== 'church') return;
      this.stairs = [{
        x: 9, y: 6, w: 2, h: 4,
        label: 'Descer para as catacumbas',
        approach: { x: 10, y: 10.6 }
      }];
      if (this.map.lights && !this.map.lights.some((l) => l.type === 'stairs')) {
        this.map.lights.push({ x: 10, y: 8.4, r: 3.6, color: '#8fb0ff', type: 'stairs', seed: 321 });
      }
    },

    // Abre a passagem ao norte das catacumbas depois que todos os
    // esqueletos do andar caem. A porta fica marcada no mapa e é
    // reaberta automaticamente se o jogador voltar depois.
    openCryptPassage(silent) {
      if (!this.map || this.mapId !== 'catacombs') return;
      const hasPortal = this.map.portals.some((p) => p.type === 'crypt');
      if (!hasPortal) {
        this.map.portals.push({
          type: 'crypt',
          x: 16, y: 2, w: 2, h: 1,
          label: 'Descer para a Cripta Profunda',
          approach: { x: 17, y: 4.6 }
        });
      }
      const hasProp = this.map.props.some((p) => p.type === 'stairwell' && p.dir === 'down');
      if (!hasProp) {
        this.map.props.push({ type: 'stairwell', dir: 'down', x: 16, y: 1, w: 2, h: 3, blocking: false });
      }
      if (this.map.lights && !this.map.lights.some((l) => l.type === 'crypt_gate')) {
        this.map.lights.push({ x: 17, y: 2.6, r: 3.8, color: '#8f7ae0', type: 'crypt_gate', seed: 933 });
      }
      this.portalCooldown = Math.max(this.portalCooldown, 1.6);
      if (!silent) {
        this.ui.log('Uma passagem sombria se abriu ao norte das catacumbas.', 'good');
        this.ui.toast('A Cripta Profunda se revelou ao norte.');
        RPG.Audio.play('secret');
      }
    },

    // Abre a escada do Ossuário atrás do Necromante quando a cripta é limpa.
    openOssuaryStairs(silent) {
      if (!this.map || this.mapId !== 'crypt' || !this.defeatedCrypt) return;
      const hasPortal = this.map.portals.some((p) => p.type === 'ossuary');
      if (!hasPortal) {
        this.map.portals.push({
          type: 'ossuary',
          x: 23, y: 2, w: 2, h: 1,
          label: 'Descer ao Ossuário Profundo',
          approach: { x: 24, y: 3.4 }
        });
      }
      const hasProp = this.map.props.some((p) => p.type === 'stairwell' && p.x === 23 && p.y === 1);
      if (!hasProp) {
        this.map.props.push({ type: 'stairwell', dir: 'down', x: 23, y: 1, w: 2, h: 3, blocking: false });
      }
      if (this.map.lights && !this.map.lights.some((l) => l.type === 'ossuary_gate')) {
        this.map.lights.push({ x: 24, y: 2.6, r: 3.8, color: '#7fd8d0', type: 'ossuary_gate', seed: 1401 });
      }
      this.portalCooldown = Math.max(this.portalCooldown, 1.6);
      if (!silent) {
        this.ui.log('Uma escadaria oculta se abre atrás do Necromante.', 'good');
        this.ui.toast('O Ossuário Profundo se revelou.');
        this.spawnParticles(24, 3, {
          count: 24, color: '#9fe8e0', color2: '#5a8a8a',
          speed: 2.2, life: 0.8, size: 2.6, z: 20, gravity: -14, glow: true
        });
        RPG.Audio.play('secret');
      }
    },

    // Abre a escada do Trono de Ossos quando o Ossuário é limpo.
    openThroneStairs(silent) {
      if (!this.map || this.mapId !== 'ossuary' || !this.defeatedOssuary) return;
      const hasPortal = this.map.portals.some((p) => p.type === 'throne');
      if (!hasPortal) {
        this.map.portals.push({
          type: 'throne',
          x: 21, y: 2, w: 2, h: 1,
          label: 'Descer ao Trono de Ossos',
          approach: { x: 22, y: 4.2 }
        });
      }
      const hasProp = this.map.props.some((p) => p.type === 'stairwell' && p.x === 21 && p.y === 1);
      if (!hasProp) {
        this.map.props.push({ type: 'stairwell', dir: 'down', x: 21, y: 1, w: 2, h: 3, blocking: false });
      }
      if (this.map.lights && !this.map.lights.some((l) => l.type === 'throne_gate')) {
        this.map.lights.push({ x: 22, y: 2.6, r: 4.0, color: '#ffb060', type: 'throne_gate', seed: 1901 });
      }
      this.portalCooldown = Math.max(this.portalCooldown, 1.6);
      if (!silent) {
        this.ui.log('Ossuário limpo: uma escada dourada desce ainda mais fundo.', 'good');
        this.ui.toast('O Trono de Ossos se revelou.');
        this.spawnParticles(22, 3, {
          count: 26, color: '#ffd08a', color2: '#8a5a2a',
          speed: 2.2, life: 0.8, size: 2.6, z: 20, gravity: -14, glow: true
        });
        RPG.Audio.play('secret');
      }
    },

    // Abre a passagem do Vale dos Ossos quando o Rei Lich cai.
    openBonevaleStairs(silent) {
      if (!this.map || this.mapId !== 'throne' || !this.defeatedThrone) return;
      const hasPortal = this.map.portals.some((p) => p.type === 'bonevale');
      if (!hasPortal) {
        this.map.portals.push({
          type: 'bonevale',
          x: 29, y: 2, w: 2, h: 1,
          label: 'Descer ao Vale dos Ossos',
          approach: { x: 30, y: 3.6 }
        });
      }
      const hasProp = this.map.props.some((p) => p.type === 'stairwell' && p.x === 29 && p.y === 1);
      if (!hasProp) {
        this.map.props.push({ type: 'stairwell', dir: 'down', x: 29, y: 1, w: 2, h: 2, blocking: false });
      }
      if (this.map.lights && !this.map.lights.some((l) => l.type === 'bonevale_gate')) {
        this.map.lights.push({ x: 30, y: 2.5, r: 4.0, color: '#9fe8b0', type: 'bonevale_gate', seed: 2001 });
      }
      this.portalCooldown = Math.max(this.portalCooldown, 1.6);
      if (!silent) {
        this.ui.log('O trono afunda: uma fenda esverdeada se abre sob os ossos.', 'good');
        this.ui.toast('O Vale dos Ossos se revelou.');
        this.spawnParticles(26, 4, {
          count: 26, color: '#9fe8b0', color2: '#3a6a4a',
          speed: 2.2, life: 0.8, size: 2.6, z: 20, gravity: -14, glow: true
        });
        RPG.Audio.play('secret');
      }
    },

    // Abre o Coração do Abismo quando o Vale dos Ossos é limpo.
    openAbyssStairs(silent) {
      if (!this.map || this.mapId !== 'bonevale' || !this.defeatedBonevale) return;
      const hasPortal = this.map.portals.some((p) => p.type === 'abyss');
      if (!hasPortal) {
        this.map.portals.push({
          type: 'abyss',
          x: 27, y: 2, w: 2, h: 1,
          label: 'Descer ao Coração do Abismo',
          approach: { x: 28, y: 4.4 }
        });
      }
      const hasProp = this.map.props.some((p) => p.type === 'stairwell' && p.x === 27 && p.y === 1);
      if (!hasProp) {
        this.map.props.push({ type: 'stairwell', dir: 'down', x: 27, y: 1, w: 2, h: 2, blocking: false });
      }
      if (this.map.lights && !this.map.lights.some((l) => l.type === 'abyss_gate')) {
        this.map.lights.push({ x: 28, y: 2.5, r: 4.2, color: '#7fe8a0', type: 'abyss_gate', seed: 2101 });
      }
      this.portalCooldown = Math.max(this.portalCooldown, 1.6);
      if (!silent) {
        this.ui.log('O vale silencia: uma boca de pedra se abre ao norte.', 'good');
        this.ui.toast('O Coração do Abismo se revelou.');
        this.spawnParticles(28, 3, {
          count: 30, color: '#7fe8a0', color2: '#1a3a2a',
          speed: 2.4, life: 0.9, size: 2.8, z: 22, gravity: -16, glow: true
        });
        RPG.Audio.play('secret');
      }
    },

    requestAltarLocked() {
      this.ui.toast('Derrote os esqueletos primeiro.');
    },

    requestNextFloor(ref) {
      if (!this.canAct()) return;
      const st = ref || (this.stairs && this.stairs[0]);
      if (!st) {
        this.ui.toast('Nenhuma escada por aqui.');
        return;
      }
      const cx = st.x + (st.w || 1) / 2;
      const cy = st.y + (st.h || 1) / 2;
      if (U.dist(this.player.x, this.player.y, cx, cy) < 1.9) {
        this.descend();
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, {
        type: 'stairs',
        approach: st.approach || { x: cx, y: cy + 1 },
        stairs: st
      })) {
        this.ui.toast('Não há caminho até a escada.');
        RPG.Audio.play('error');
      }
    },

    descend() {
      if (!this.canAct() || this.transitioning) return;
      this.ui.toast('Descendo para as catacumbas...');
      this.goTo('catacombs', null);
    },

    requestShop(ref) {
      const npc = ref || this.map.npcs.find((n) => n.type === 'merchant');
      if (!npc) return;
      const approach = npc.interact || { x: npc.x, y: npc.y };
      if (U.dist(this.player.x, this.player.y, approach.x, approach.y) < 1.55) {
        this.openShop(npc);
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, { type: 'shop', approach, npc })) {
        this.ui.toast(`Não há caminho até ${npc.name || 'o vendedor'}.`);
        RPG.Audio.play('error');
      }
    },

    openShop(npc) {
      if (!this.canAct()) return;
      this.player.path = [];
      this.player.target = null;
      this.player.pendingInteract = null;
      this.activeVendor = npc || this.map.npcs.find((n) => n.type === 'merchant') || null;
      this.ui.openDialog(this.activeVendor);
    },

    /* ---------------- conversa com moradores ---------------- */
    dialogueStage() {
      if (this.defeatedAbyss) return 'abyssCleared';
      if (this.enteredAbyss) return 'abyss';
      if (this.defeatedBonevale) return 'bonevaleCleared';
      if (this.enteredBonevale) return 'bonevale';
      if (this.defeatedThrone) return 'throneCleared';
      if (this.enteredThrone) return 'throne';
      if (this.defeatedOssuary) return 'ossuaryCleared';
      if (this.enteredOssuary) return 'ossuary';
      if (this.defeatedCrypt) return 'cryptCleared';
      if (this.enteredCrypt) return 'crypt';
      if (this.cryptUnlocked) return 'catacombs';
      if (this.defeatedChurch) return 'church';
      return 'default';
    },

    npcDialogue(npc) {
      if (!npc) return '';
      const stage = this.dialogueStage();
      if (npc.lines) {
        const line = npc.lines[stage] || npc.lines.default;
        if (line) return line;
      }
      return npc.rumor || '...';
    },

    requestTalk(npc) {
      if (!npc) return;
      const approach = npc.interact || { x: npc.x, y: npc.y };
      if (U.dist(this.player.x, this.player.y, npc.x, npc.y) < 2.3) {
        this.talkTo(npc);
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, { type: 'talk', approach, npc })) {
        this.ui.toast(`Não há caminho até ${npc.name || 'o morador'}.`);
        RPG.Audio.play('error');
      }
    },

    talkTo(npc) {
      if (!this.canAct() || !npc) return;
      this.player.path = [];
      this.player.target = null;
      this.player.pendingInteract = null;
      this.ui.openDialog(npc);
    },

    /* ---------------- santuário ---------------- */
    requestShrine() {
      const shrine = this.map.props.find((p) => p.type === 'shrine');
      if (!shrine) return;
      const cx = shrine.x + 0.5;
      const cy = shrine.y + 0.5;
      if (U.dist(this.player.x, this.player.y, cx, cy) < 2.1) {
        this.useShrine(shrine);
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, {
        type: 'shrine',
        approach: { x: cx, y: cy + 1.3 },
        shrine
      })) {
        this.ui.toast('Não há caminho até o santuário.');
        RPG.Audio.play('error');
      }
    },

    useShrine(shrine) {
      if (!this.canAct()) return;
      const p = this.player;
      if (!p) return;
      if (p.gold < this.shrineCost) {
        this.ui.toast(`O santuário pede ${this.shrineCost} de ouro.`);
        this.ui.log(`O santuário exige ${this.shrineCost} de ouro.`, 'bad');
        RPG.Audio.play('error');
        return;
      }

      const old = p.blessing;
      p.gold -= this.shrineCost;
      const bless = p.applyBlessing();
      this.ui.updateHud(true);
      this.ui.log(
        old
          ? `A bênção de ${old.name} se desfaz. Nova bênção: ${bless.name} — ${bless.desc}.`
          : `Bênção recebida: ${bless.name} — ${bless.desc}.`,
        'good'
      );
      this.ui.toast(`Bênção: ${bless.name}`);

      const cx = shrine.x + 0.5;
      const cy = shrine.y + 0.5;
      this.spawnParticles(cx, cy, {
        count: 28, color: bless.color || '#9fd8ff', color2: '#ffffff',
        speed: 2.3, life: 0.85, size: 2.6, z: 24, gravity: -18, glow: true
      });
      this.spawnParticles(cx, cy, {
        count: 12, color: '#ffe9a8', color2: '#9fd8ff',
        speed: 1.2, life: 0.6, size: 2, z: 30, gravity: -8, glow: true
      });
      RPG.Audio.play('relic');
    },

    interact(obj) {
      if (!obj) return;
      if (obj.type === 'shop') {
        this.openShop(obj.npc);
      } else if (obj.type === 'talk') {
        this.talkTo(obj.npc);
      } else if (obj.type === 'shrine') {
        this.useShrine(obj.shrine || obj);
      } else if (obj.type === 'church' || obj.type === 'exit') {
        this.enterPortal(obj.portal || obj);
      } else if (obj.type === 'loot') {
        if (obj.drop && !obj.drop.picked && this.drops.indexOf(obj.drop) >= 0) {
          this.pickupDrop(obj.drop);
        }
      } else if (obj.type === 'altar') {
        this.takeCrucifix();
      } else if (obj.type === 'stairs') {
        this.descend();
      }
    },

    requestLoot(drop) {
      if (!this.canAct() || !drop || drop.picked) return;
      if (U.dist(this.player.x, this.player.y, drop.x, drop.y) < 1.2) {
        this.pickupDrop(drop);
        return;
      }
      this.player.target = null;
      if (!this.player.goInteract(this.map, { type: 'loot', approach: { x: drop.x, y: drop.y }, drop })) {
        this.ui.toast('Não há caminho até o item.');
        RPG.Audio.play('error');
      }
    },

    /* ============================================================
       ENTRADA / HUD
       ============================================================ */
    canAct() {
      return this.state === 'playing' && !!this.player && !this.player.dead && !this.transitioning;
    },

    canAcceptInput() {
      return this.canAct() && !!this.ui && !this.ui.modalOpen();
    },

    updateHint(hover) {
      if (!this.ui) return;
      this.ui.setHint(hover ? hover.label : null);
    },

    closePanels() {
      if (this.ui) this.ui.closeAll();
    },

    setControlMode(mode) {
      if (mode !== 'both' && mode !== 'keyboard' && mode !== 'mouse') mode = 'both';
      this.controlMode = mode;
      try { localStorage.setItem('rpg_control_mode', mode); } catch (e) {}
      if (this.ui) this.ui.updateControlMode(mode);
    },

    cycleControlMode() {
      const order = ['both', 'keyboard', 'mouse'];
      const next = order[(order.indexOf(this.controlMode) + 1) % order.length];
      this.setControlMode(next);
      const labels = {
        both: 'WASD / Setas + Clique (Ambos)',
        keyboard: 'Apenas Teclado (WASD / Setas)',
        mouse: 'Apenas Clique (Mouse)'
      };
      if (this.ui) this.ui.toast(`Controle: ${labels[next]}`);
      RPG.Audio.play('ui');
    },

    interactNearby() {
      if (!this.canAcceptInput() || !this.player || !this.map) return;
      const p = this.player;
      const maxDist = C.INTERACT_DIST || 1.6;

      // 1. Vendedores
      let vendor = null;
      let vendorDist = Infinity;
      for (const npc of this.map.npcs) {
        if (npc.type !== 'merchant') continue;
        const d = U.dist(p.x, p.y, npc.x, npc.y);
        if (d <= maxDist + 0.6 && d < vendorDist) {
          vendor = npc;
          vendorDist = d;
        }
      }
      if (vendor) {
        this.openShop(vendor);
        RPG.Audio.play('ui');
        return;
      }

      // 2. Altar da igreja
      if (this.mapId === 'church' && this.churchCleared && !this.hasCrucifix) {
        const alt = this.map.props.find((pr) => pr.type === 'altar');
        if (alt) {
          const ax = alt.x + (alt.w || 4) / 2;
          const ay = alt.y + (alt.h || 2) + 1.1;
          if (U.dist(p.x, p.y, ax, ay) <= maxDist + 0.6) {
            this.takeCrucifix();
            return;
          }
        }
      }

      // 3. Escadas reveladas
      for (const st of this.stairs) {
        const cx = st.x + (st.w || 1) / 2;
        const cy = st.y + (st.h || 1) / 2;
        if (U.dist(p.x, p.y, cx, cy) <= maxDist + 0.6) {
          this.descend();
          return;
        }
      }

      // 4. Portais
      for (const portal of this.map.portals) {
        const cx = portal.x + (portal.w || 1) / 2;
        const cy = portal.y + (portal.h || 1) / 2;
        if (U.dist(p.x, p.y, cx, cy) <= maxDist + 0.4) {
          this.enterPortal(portal);
          return;
        }
      }

      // 3. Loot
      for (const drop of this.drops) {
        if (!drop.picked && U.dist(p.x, p.y, drop.x, drop.y) <= maxDist) {
          this.pickupDrop(drop);
          return;
        }
      }
    },

    toggleMute() {
      const muted = RPG.Audio.toggleMute();
      this.ui.setMuted(muted);
      if (!muted) RPG.Audio.play('ui');
    },

    selectTarget(enemy) {
      if (!enemy || enemy.dead || !this.canAcceptInput()) return;
      this.player.pendingInteract = null;
      this.player.target = enemy;
      this.player.queuedAttack = true;
      this.player.chaseTimer = 0;
    },

    castSkillAt(world) {
      if (!this.canAcceptInput()) return;
      const res = this.combat.playerSkill(this.player, world || null);
      if (!res || !res.ok) {
        if (res && res.msg) this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      this.ui.updateHud(true);
    },

    spendAttribute(id) {
      if (!this.player || !this.ui) return;
      const res = this.player.addAttribute(id);
      if (!res.ok) {
        this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      this.ui.renderAttributes();
      this.ui.updateHud(true);
      this.ui.log(res.msg, 'good');
      RPG.Audio.play('ui');
      if (res.gainedHp > 0) {
        this.addFloater(this.player.x, this.player.y, `+${res.gainedHp} VIDA`, '#9dcf9f', 12, 60);
      }
    },

    dodge() {
      if (!this.canAcceptInput() || !this.player) return;
      const p = this.player;
      const move = this.input ? this.input.getMovementVector() : null;
      const dx = move ? move.x : p.facing.x;
      const dy = move ? move.y : p.facing.y;
      const res = p.dodge(dx, dy);
      if (!res.ok) return;
      RPG.Audio.play('dodge');
      this.spawnParticles(p.x, p.y, {
        count: 9, color: '#cfc6b2', color2: '#8f8778',
        speed: 1.9, life: 0.32, size: 2, z: 8, gravity: 26
      });
    },

    usePotion(id) {
      if (!this.canAcceptInput()) return;
      const res = this.player.usePotion(id);
      if (!res.ok) {
        this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      this.afterItemUse(res.used, id);
    },

    useItemAt(index) {
      if (!this.canAct()) return;
      const res = this.player.useItemAt(index);
      if (!res.ok) {
        this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      this.afterItemUse(res.used || res.equipped, null);
    },

    afterItemUse(def, potionId) {
      const p = this.player;
      if (def && def.type === 'consumable') {
        const isHp = !!(def.use && def.use.hp);
        this.addFloater(
          p.x, p.y,
          isHp ? `+${def.use.hp} vida` : `+${def.use.mana} mana`,
          isHp ? C.COLORS.heal : C.COLORS.manaText,
          12, 46
        );
        this.spawnParticles(p.x, p.y, {
          count: 12,
          color: isHp ? '#8fd39a' : '#7db6ff',
          speed: 1.4,
          life: 0.5,
          size: 2,
          z: 18,
          gravity: -18,
          glow: true
        });
        RPG.Audio.play(isHp ? 'heal' : 'potion');
        this.ui.log(isHp ? 'Poção de vida usada.' : 'Poção de mana usada.', 'good');
      } else if (def) {
        RPG.Audio.play('ui');
        this.ui.log(`Equipado: ${def.name}.`, 'good');
      } else {
        RPG.Audio.play('ui');
      }
      this.ui.updateHud(true);
      this.ui.refreshPanels();
    },

    unequip(slot) {
      if (!this.canAct()) return;
      const res = this.player.unequip(slot);
      if (!res.ok) {
        this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      RPG.Audio.play('ui');
      this.ui.log(res.msg, 'good');
      this.ui.updateHud(true);
      this.ui.refreshPanels();
    },

    buyItem(id) {
      if (!this.canAct()) return;
      const res = RPG.Shop.buy(this, id);
      if (!res.ok) {
        this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      this.ui.log(res.msg, 'loot');
      this.ui.updateHud(true);
      this.ui.refreshPanels();
    },

    sellItem(index) {
      if (!this.canAct()) return;
      const res = RPG.Shop.sell(this, index);
      if (!res.ok) {
        this.ui.toast(res.msg);
        RPG.Audio.play('error');
        return;
      }
      this.ui.log(res.msg, 'loot');
      this.ui.updateHud(true);
      this.ui.refreshPanels();
    },

    /* ============================================================
       ATUALIZAÇÃO
       ============================================================ */
    update(dt) {
      this.time += dt;
      this.portalCooldown = Math.max(0, this.portalCooldown - dt);
      this.lootFullTimer = Math.max(0, this.lootFullTimer - dt);

      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        const k = this.shakeDur > 0 ? this.shakeTime / this.shakeDur : 0;
        this.shakeMag = this.shakeBase * k;
        if (this.shakeTime === 0) {
          this.shakeBase = 0;
          this.shakeMag = 0;
        }
      } else {
        this.shakeMag = 0;
      }

      const paused = !this.ui || this.ui.modalOpen();
      if (this.state === 'playing' && !paused) {
        if (this.input) this.input.update(this);
        if (this.player) this.player.update(dt, this);

        if (this.state === 'playing' && !this.ui.modalOpen()) {
          for (const enemy of this.enemies) {
            if (this.state !== 'playing') break;
            enemy.update(dt, this);
          }

          // NPC patrol movement
          for (const npc of this.map.npcs) {
            // Contagem do balão de fala (aparece ao clicar no vendedor)
            if (npc.sayTimer > 0) npc.sayTimer = Math.max(0, npc.sayTimer - dt);

            if (npc.walk && npc.patrol) {
              const path = npc.patrol;
              if (path.length === 0) continue;

              const next = path[0];
              const dx = next[0] - npc.x;
              const dy = next[1] - npc.y;
              const dist = Math.hypot(dx, dy);

              const speed = npc.speed || 0.5;
              npc.x += (dx / dist) * speed * dt;
              npc.y += (dy / dist) * speed * dt;

              // Update walkPhase for walking animation
              npc.walkPhase = (npc.walkPhase || 0) + speed * dt * 2;

              if (dist < speed * dt) {
                // Move reached waypoint to end of path for continuous looping
                path.shift();
                path.push(next);
              }
            }
          }
        }

        if (this.state === 'playing' && !this.ui.modalOpen()) {
          for (const pr of this.projectiles) pr.update(dt, this);
          this.projectiles = this.projectiles.filter((pr) => !pr.dead);
          this.updateDrops(dt);
          this.updateTraps(dt);

          if (this.portalCooldown <= 0 && this.state === 'playing') this.checkPortals();

          if (this.state === 'playing') {
            this.camera.follow(this.player.x, this.player.y, dt);
          }
        }
      }

      this.updateParticles(dt);
      this.updateFloaters(dt);
      this.updateEffects(dt);

      // Mantém vida/mana/XP/recarga sincronizados mesmo com regeneração.
      if (this.ui && this.player && this.state !== 'menu') this.ui.updateHud();
    },

    checkPortals() {
      if (!this.map || !this.player) return;
      for (const portal of this.map.portals) {
        const cx = portal.x + (portal.w || 1) / 2;
        const cy = portal.y + (portal.h || 1) / 2;
        if (U.dist(this.player.x, this.player.y, cx, cy) <= 0.62) {
          this.enterPortal(portal);
          return;
        }
      }
    },

    updateDrops(dt) {
      const p = this.player;
      if (!p) return;
      for (const drop of this.drops) {
        if (drop.picked) continue;
        drop.age = (drop.age || 0) + dt;
        if (drop.age < (drop.delay || 0)) continue;
        const radius = drop.kind === 'gold' ? 1.35 : 1.1;
        if (U.dist(p.x, p.y, drop.x, drop.y) <= radius) {
          this.pickupDrop(drop);
        }
      }
      this.drops = this.drops.filter((drop) => !drop.picked);
    },

    /* ============================================================
       ARMADILHAS DE CHÃO (CRIPTA / OSSUÁRIO)
       ============================================================ */
    updateTraps(dt) {
      if (!this.map || this.state !== 'playing' || !this.player || this.player.dead) return;
      const p = this.player;
      for (const t of this.map.props) {
        if (t.type !== 'trap_arrow') continue;
        if (t.flash > 0) t.flash = Math.max(0, t.flash - dt);
        if (t.cd > 0) t.cd = Math.max(0, t.cd - dt);

        if (t.warn > 0) {
          t.warn -= dt;
          if (t.warn <= 0) this.fireTrap(t);
          continue;
        }
        if (t.cd > 0) continue;

        const cx = t.x + 0.5;
        const cy = t.y + 0.5;
        if (U.dist(p.x, p.y, cx, cy) <= 0.62) {
          t.warn = 0.45;
          t.cd = 4.5;
          t.flash = 0;
          RPG.Audio.play('trap');
        }
      }
    },

    fireTrap(t) {
      const cx = t.x + 0.5;
      const cy = t.y + 0.5;
      t.warn = 0;
      t.flash = 0.3;

      const p = this.player;
      if (p && !p.dead && U.dist(p.x, p.y, cx, cy) <= 1.05) {
        const dealt = p.takeDamage(U.randInt(12, 18), this, t);
        this.onPlayerHurt(dealt, t);
      }

      // Flechas saem em oito direções: quem pisa na placa leva o golpe
      // direto, mas pode escapar das flechas se sair do centro.
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 / 8) * i + Math.PI / 8;
        this.projectiles.push(new RPG.Projectile({
          x: cx + Math.cos(a) * 0.82,
          y: cy + Math.sin(a) * 0.82,
          dir: { x: Math.cos(a), y: Math.sin(a) },
          kind: 'arrow',
          team: 'enemy',
          speed: 7.4,
          damage: U.randInt(5, 8),
          z: 12,
          radius: 0.14,
          life: 1.1
        }));
      }

      this.spawnParticles(cx, cy, {
        count: 10, color: '#d8c7a4', color2: '#8f8778',
        speed: 2.2, life: 0.45, size: 2, z: 12, gravity: 40
      });
      this.spawnParticles(cx, cy, {
        count: 8, color: '#ff9a4a', speed: 1.2, life: 0.3, size: 2, z: 14, glow: true
      });
      RPG.Audio.play('arrow');
    },

    pickupDrop(drop) {
      if (!drop || drop.picked) return;
      const p = this.player;
      if (!p || p.dead) return;

      if (drop.kind === 'gold') {
        p.gold += drop.amount;
        drop.picked = true;
        this.addFloater(p.x, p.y, `+${drop.amount} ouro`, C.COLORS.gold, 12, 50);
        this.ui.log(`+${drop.amount} de ouro.`, 'loot');
        RPG.Audio.play('coin');
        this.ui.updateHud();
        return;
      }

      const def = RPG.Items.get(drop.itemId);
      if (!def) {
        drop.picked = true;
        return;
      }
      if (!p.inventory.canAdd(drop.itemId, 1)) {
        if (this.lootFullTimer <= 0) {
          this.ui.toast('Inventário cheio.');
          this.lootFullTimer = 2.2;
        }
        return;
      }

      p.inventory.add(drop.itemId, 1);
      drop.picked = true;
      this.addFloater(p.x, p.y, def.name, def.color || '#e2d5bd', 11, 48);
      this.ui.log(`Encontrou: ${def.name}.`, 'loot');
      RPG.Audio.play('pickup');
      this.ui.updateHud();
      if (this.ui.openPanel === 'inventory') this.ui.renderInventory();
    },

    updateParticles(dt) {
      for (const p of this.particles) {
        p.life -= dt;
        if (p.life <= 0) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.max(0, 1 - 2.2 * dt);
        p.vy *= Math.max(0, 1 - 2.2 * dt);
        p.vz -= (p.gravity || 0) * dt;
        p.z += p.vz * dt;
        if (p.z < 0) {
          p.z = 0;
          p.vz = 0;
        }
      }
      this.particles = this.particles.filter((p) => p.life > 0);
    },

    updateFloaters(dt) {
      for (const f of this.floaters) {
        f.life -= dt;
        f.z += 26 * dt;
      }
      this.floaters = this.floaters.filter((f) => f.life > 0);
    },

    updateEffects(dt) {
      for (const fx of this.effects) {
        // A chuva de ossos congela junto com o jogo (pausa/menus).
        if (fx.type === 'bone_rain' && (this.state !== 'playing' || (this.ui && this.ui.modalOpen()))) {
          continue;
        }
        fx.life -= dt;
        if (fx.type === 'bone_rain' && fx.life <= 0 && !fx.impacted) {
          fx.impacted = true;
          const p = this.player;
          if (p && !p.dead && U.dist(p.x, p.y, fx.x, fx.y) <= fx.radius) {
            const dealt = p.takeDamage(U.randInt(fx.damage[0], fx.damage[1]), this, fx);
            this.onPlayerHurt(dealt, fx);
            if (!p.dead && fx.slow) p.applySlow(fx.slow, this);
          }
          this.spawnParticles(fx.x, fx.y, {
            count: 24, color: '#d8c7a4', color2: '#8f8778',
            speed: 3.4, life: 0.6, size: 2.6, z: 14, gravity: 60
          });
          this.spawnParticles(fx.x, fx.y, {
            count: 14, color: '#b07ae0', color2: '#5a2f8a',
            speed: 2.2, life: 0.55, size: 2.4, z: 18, gravity: -16, glow: true
          });
          this.shake(4.2, 0.2);
          RPG.Audio.play('hit');
        }
      }
      this.effects = this.effects.filter((fx) => fx.life > 0);
    },

    /* ============================================================
       CALLBACKS DE COMBATE
       ============================================================ */
    onEnemyHurt(enemy, dmg, opts) {
      this.addFloater(enemy.x, enemy.y, String(dmg), '#f0d0c0', 14, 54);
      if (opts && (opts.projectile || opts.aoe)) RPG.Audio.play('hit');
    },

    onEnemyKilled(enemy) {
      const p = this.player;
      if (!p) return;

      const levels = p.gainXp(enemy.xp);
      this.addFloater(enemy.x, enemy.y, `+${enemy.xp} XP`, C.COLORS.xp, 12, 64);

      const gold = U.randInt(enemy.gold[0], enemy.gold[1]);
      if (gold > 0) {
        this.drops.push({
          kind: 'gold',
          amount: gold,
          x: enemy.x,
          y: enemy.y,
          seed: Math.random() * 8,
          age: 0,
          delay: 0.28
        });
      }

      if (!enemy.summonedBy && U.chance(0.42)) {
        this.drops.push({
          kind: 'item',
          itemId: U.chance(0.6) ? 'potion_hp' : 'potion_mp',
          x: enemy.x + 0.16,
          y: enemy.y + 0.12,
          seed: Math.random() * 8,
          age: 0,
          delay: 0.34
        });
      }

      // Troféu único do chefe final.
      if (enemy.type === 'death') {
        this.drops.push({
          kind: 'item',
          itemId: 'relic_death',
          x: enemy.x + 0.3,
          y: enemy.y + 0.2,
          seed: Math.random() * 8,
          age: 0,
          delay: 0.5
        });
      }

      this.spawnParticles(enemy.x, enemy.y, {
        count: 16,
        color: '#cfc6b2',
        color2: '#8f8778',
        speed: 2.3,
        life: 0.6,
        size: 2.4,
        z: 16,
        gravity: 50
      });

      this.ui.log(`${enemy.name} derrotado. +${enemy.xp} XP`, 'good');
      this.ui.updateHud(true);

      if (levels > 0) {
        this.ui.levelUp(p.level);
        this.ui.log(
          `Subiu para o nível ${p.level}. +${levels} ponto(s) de atributo — pressione K para distribuir.`,
          'good'
        );
        RPG.Audio.play('level');
        this.spawnParticles(p.x, p.y, {
          count: 26,
          color: '#d8b97b',
          color2: '#fff0c8',
          speed: 2.6,
          life: 0.8,
          size: 2.6,
          z: 22,
          gravity: -12,
          glow: true
        });
      }

      if (this.player.target === enemy) this.player.target = null;
      this.checkChurchCleared();
    },

    checkChurchCleared() {
      if (!this.enemies.length || !this.enemies.every((e) => e.dead)) return;
      if (this.mapId === 'church') {
        if (this.churchCleared) return;
        this.churchCleared = true;
        this.defeatedChurch = true;
        this.ui.log('Igreja limpa: todos os esqueletos foram derrotados.', 'good');
        this.ui.toast('Igreja limpa.');
      } else if (this.mapId === 'catacombs') {
        if (this.catacombsCleared) return;
        this.catacombsCleared = true;
        this.defeatedCatacombs = true;
        this.cryptUnlocked = true;
        this.ui.log('Catacumbas limpas.', 'good');
        this.ui.toast('Catacumbas limpas.');
        this.openCryptPassage(false);
      } else if (this.mapId === 'crypt') {
        if (this.cryptCleared) return;
        this.cryptCleared = true;
        this.defeatedCrypt = true;
        this.ui.log('Cripta Profunda limpa: o Necromante foi derrotado.', 'good');
        this.ui.toast('Cripta Profunda limpa.');
        this.openOssuaryStairs(false);
      } else if (this.mapId === 'ossuary') {
        if (this.ossuaryCleared) return;
        this.ossuaryCleared = true;
        this.defeatedOssuary = true;
        this.ui.log('Ossuário Profundo limpo: os mortos voltaram ao silêncio.', 'good');
        this.ui.toast('Ossuário Profundo limpo.');
        this.openThroneStairs(false);
      } else if (this.mapId === 'throne') {
        if (this.throneCleared) return;
        this.throneCleared = true;
        this.defeatedThrone = true;
        this.ui.log('Trono de Ossos limpo: o Rei Lich foi derrotado. Algo ainda respira mais fundo.', 'good');
        this.ui.toast('O Rei Lich caiu. O trono afunda.');
        this.openBonevaleStairs(false);
        this.spawnParticles(this.player.x, this.player.y, {
          count: 40, color: '#ffd08a', color2: '#fff0c8',
          speed: 3.0, life: 1.1, size: 3, z: 26, gravity: -18, glow: true
        });
        RPG.Audio.play('level');
      } else if (this.mapId === 'bonevale') {
        if (this.bonevaleCleared) return;
        this.bonevaleCleared = true;
        this.defeatedBonevale = true;
        this.ui.log('Vale dos Ossos limpo: a poeira baixou e o caminho ao abismo se abriu.', 'good');
        this.ui.toast('Vale dos Ossos limpo.');
        this.openAbyssStairs(false);
      } else if (this.mapId === 'abyss') {
        if (this.abyssCleared) return;
        this.abyssCleared = true;
        this.defeatedAbyss = true;
        this.ui.log('A Morte foi derrotada. O Coração do Abismo parou de bater. A dungeon foi conquistada!', 'good');
        this.ui.toast('A Morte caiu. Você venceu a dungeon!');
        this.spawnParticles(this.player.x, this.player.y, {
          count: 56, color: '#c8e8c0', color2: '#fff0c8',
          speed: 3.4, life: 1.3, size: 3.2, z: 28, gravity: -20, glow: true
        });
        RPG.Audio.play('level');
      }
    },

    onPlayerHurt(dmg, source) {
      if (!this.player) return;
      this.addFloater(this.player.x, this.player.y, `-${dmg}`, '#ff8a8a', 15, 48);
      this.ui.flashDamage();
      this.ui.updateHud();
      RPG.Audio.play('hit');
      this.shake(3.2, 0.16);
    },

    onPlayerDeath() {
      if (this.state === 'dead') return;
      if (this.player) this.player.clearBlessing();
      this.state = 'dead';
      this.player.path = [];
      this.player.target = null;
      this.player.queuedAttack = false;
      this.player.pendingInteract = null;
      this.player.dodgeTime = 0;
      this.hover = null;
      this.ui.setHint(null);
      this.ui.showDeath();
      RPG.Audio.play('death');
    },

    respawn() {
      if (this.state !== 'dead' || !this.player) return;
      const p = this.player;
      p.dead = false;
      p.clearBlessing();
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      p.statuses.curse = 0;
      p.statuses.slow = 0;
      p.curseTick = 0;
      p.dodgeTime = 0;
      p.dodgeCooldown = 0;

      // Roguelike: o ouro e o que está equipado ficam; o resto do inventário se perde.
      let lost = 0;
      for (const slot of p.inventory.slots) {
        if (slot) lost += slot.qty;
      }
      p.inventory.slots.fill(null);

      // A dungeon recomeça do zero.
      this.churchCleared = false;
      this.catacombsCleared = false;
      this.cryptUnlocked = false;
      this.cryptCleared = false;
      this.ossuaryCleared = false;
      this.throneCleared = false;
      this.bonevaleCleared = false;
      this.abyssCleared = false;
      this.defeatedChurch = false;
      this.defeatedCatacombs = false;
      this.defeatedCrypt = false;
      this.defeatedOssuary = false;
      this.defeatedThrone = false;
      this.defeatedBonevale = false;
      this.defeatedAbyss = false;
      this.enteredCrypt = false;
      this.enteredOssuary = false;
      this.enteredThrone = false;
      this.enteredBonevale = false;
      this.enteredAbyss = false;
      this.hasCrucifix = false;
      this.stairs = [];
      this.activeVendor = null;

      this.ui.hideDeath();
      this.loadMap('town', null);
      this.state = 'playing';
      this.ui.fadeIn();
      this.ui.showZone(this.map.title);
      this.ui.log(
        `Você renasceu na vila. Manteve ${p.gold} de ouro, o nível, os atributos e os itens equipados` +
        (lost ? `; ${lost} item(ns) do inventário foram perdidos.` : '.') +
        (p.attrPoints > 0 ? ` Você tem ${p.attrPoints} ponto(s) de atributo — pressione K.` : ''),
        'loot'
      );
      this.ui.updateHud(true);
    },

    /* ============================================================
       EFEITOS AUXILIARES
       ============================================================ */
    spawnParticles(x, y, opts) {
      opts = opts || {};
      const count = Math.max(0, opts.count || 1);
      const color = opts.color || '#ffffff';
      const color2 = opts.color2 || color;
      const glow = opts.glow != null
        ? opts.glow
        : (color === '#ff8a3c' || color === '#ff9a4a' || color === '#7db6ff');

      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = (opts.speed || 1) * (0.35 + Math.random() * 0.85);
        const life = (opts.life || 0.4) * (0.7 + Math.random() * 0.6);
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed * 0.8,
          z: (opts.z || 10) + (Math.random() - 0.5) * (opts.zSpread || 0),
          vz: opts.vz != null ? opts.vz : (0.3 + Math.random() * 1.2),
          gravity: opts.gravity || 0,
          life,
          maxLife: life,
          size: (opts.size || 2) * (0.7 + Math.random() * 0.6),
          color: Math.random() < 0.5 ? color : color2,
          glow
        });
      }

      if (this.particles.length > 700) {
        this.particles.splice(0, this.particles.length - 700);
      }
    },

    addFloater(x, y, text, color, size, z) {
      this.floaters.push({
        x,
        y,
        text,
        color: color || '#f0d0c0',
        size: size || 13,
        z: z == null ? 48 : z,
        life: 0.9,
        maxLife: 0.9
      });
    },

    shake(amount, duration) {
      this.shakeBase = Math.max(this.shakeBase, amount || 0);
      this.shakeTime = Math.max(this.shakeTime, duration || 0.2);
      this.shakeDur = this.shakeTime;
      this.shakeMag = this.shakeBase;
    }
  };

  RPG.Game = Game;
})(window.RPG = window.RPG || {});
