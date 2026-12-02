(function (RPG) {
  'use strict';

  RPG.Classes = {
    warrior: {
      id: 'warrior',
      name: 'Guerreiro',
      tagline: 'Força bruta',
      icon: 'sword',
      color: '#c96b4a',
      description: 'Resistente e direto. Causa dano alto de perto e suporta bem os golpes dos esqueletos.',
      base: {
        hp: 150,
        mana: 40,
        damage: [8, 13],
        range: 1.5,
        speed: 3.1,
        attackSpeed: 0.68,
        armor: 1,
        hpRegen: 1.5,
        manaRegen: 1.6
      },
      skill: {
        id: 'whirlwind',
        name: 'Golpe Giratório',
        icon: 'whirl',
        mana: 26,
        cooldown: 6,
        radius: 2.35,
        multiplier: 1.35,
        desc: 'Gira a arma e atinge todos os inimigos ao redor.'
      },
      startWeapon: 'sword_worn',
      bars: { vida: 0.95, mana: 0.25, dano: 0.82, alcance: 0.25 }
    },

    mage: {
      id: 'mage',
      name: 'Mago',
      tagline: 'Poder arcano',
      icon: 'staff',
      color: '#6a91d8',
      description: 'Frágil de perto, mas ataca de longe e usa mana para explodir grupos de inimigos.',
      base: {
        hp: 90,
        mana: 110,
        damage: [9, 13],
        range: 6.0,
        speed: 2.95,
        attackSpeed: 0.95,
        armor: 0,
        hpRegen: 1.2,
        manaRegen: 4.0
      },
      skill: {
        id: 'fireball',
        name: 'Bola de Fogo',
        icon: 'fire',
        mana: 36,
        cooldown: 5.5,
        radius: 1.9,
        multiplier: 1.8,
        desc: 'Lança uma bola de fogo que explode em área.'
      },
      startWeapon: 'staff_worn',
      bars: { vida: 0.45, mana: 0.95, dano: 0.6, alcance: 0.95 }
    },

    archer: {
      id: 'archer',
      name: 'Arqueiro',
      tagline: 'Precisão',
      icon: 'bow',
      color: '#78b57c',
      description: 'Ágil e preciso. Ataca à distância e usa a mobilidade para evitar o combate corpo a corpo.',
      base: {
        hp: 110,
        mana: 65,
        damage: [7, 11],
        range: 5.6,
        speed: 3.4,
        attackSpeed: 0.8,
        armor: 0,
        hpRegen: 1.4,
        manaRegen: 2.8
      },
      skill: {
        id: 'volley',
        name: 'Salva de Flechas',
        icon: 'arrow',
        mana: 24,
        cooldown: 5,
        radius: 0,
        multiplier: 0.85,
        desc: 'Dispara três flechas em cone.'
      },
      startWeapon: 'bow_worn',
      bars: { vida: 0.65, mana: 0.55, dano: 0.62, alcance: 0.9 }
    }
  };
})(window.RPG = window.RPG || {});
