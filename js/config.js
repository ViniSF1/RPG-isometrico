(function (RPG) {
  'use strict';

  RPG.Config = {
    TILE_W: 64,
    TILE_H: 32,

    PLAYER_RADIUS: 0.33,
    ENEMY_RADIUS: 0.28,
    INTERACT_DIST: 1.45,
    PICKUP_DIST: 0.62,

    CAMERA_SPEED: 5.5,
    MAX_DT: 0.05,

    INVENTORY_SIZE: 24,
    MAX_POTION_STACK: 20,
    START_GOLD: 80,

    COLORS: {
      hp: '#d9535a',
      mana: '#5f9be0',
      gold: '#d8b97b',
      damage: '#f0d0c0',
      heal: '#8fd39a',
      manaText: '#8fc0ff',
      xp: '#d8b97b'
    }
  };

  RPG.CLASS_IDS = ['warrior', 'mage', 'archer'];
})(window.RPG = window.RPG || {});
