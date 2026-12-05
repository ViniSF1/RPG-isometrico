(function (RPG) {
  'use strict';

  const defs = {
    /* ---------------- consumíveis ---------------- */
    potion_hp: {
      id: 'potion_hp', name: 'Poção de Vida', type: 'consumable', icon: 'potionHp',
      price: 30, stack: true, maxStack: 20, color: '#d7656a',
      desc: 'Um frasco de líquido vermelho e espesso.',
      use: { hp: 45 },
      stats: [{ label: 'Recupera', value: '+45 vida' }]
    },
    potion_mp: {
      id: 'potion_mp', name: 'Poção de Mana', type: 'consumable', icon: 'potionMp',
      price: 25, stack: true, maxStack: 20, color: '#6ea3e2',
      desc: 'Um frasco azul que parece conter uma névoa fria.',
      use: { mana: 40 },
      stats: [{ label: 'Recupera', value: '+40 mana' }]
    },
    potion_hp_greater: {
      id: 'potion_hp_greater', name: 'Poção de Vida Maior', type: 'consumable', icon: 'potionHp',
      price: 100, stack: true, maxStack: 20, color: '#ef6a70',
      desc: 'Um frasco maior, com líquido vermelho que parece ferver.',
      use: { hp: 120 },
      stats: [{ label: 'Recupera', value: '+120 vida' }]
    },
    potion_mp_greater: {
      id: 'potion_mp_greater', name: 'Poção de Mana Maior', type: 'consumable', icon: 'potionMp',
      price: 90, stack: true, maxStack: 20, color: '#5b9cf0',
      desc: 'Névoa azul condensada. Recupera muito mais mana.',
      use: { mana: 100 },
      stats: [{ label: 'Recupera', value: '+100 mana' }]
    },
    elixir_traveler: {
      id: 'elixir_traveler', name: 'Elixir do Viajante', type: 'consumable', icon: 'potionHp',
      price: 220, stack: true, maxStack: 10, color: '#d8b97b',
      desc: 'Uma mistura rara de ervas e cristais. Restaura vida e mana.',
      use: { hp: 100, mana: 90 },
      stats: [{ label: 'Recupera', value: '+100 vida · +90 mana' }]
    },

    /* ---------------- armas ---------------- */
    sword_worn: {
      id: 'sword_worn', name: 'Espada Desgastada', type: 'weapon', icon: 'sword',
      price: 20, stack: false, class: 'warrior', color: '#b9a58a',
      desc: 'Uma espada simples, mas ainda afiada.',
      bonus: { damage: 1 },
      stats: [{ label: 'Dano', value: '+1' }]
    },
    sword_iron: {
      id: 'sword_iron', name: 'Espada de Ferro', type: 'weapon', icon: 'sword',
      price: 120, stack: false, class: 'warrior', color: '#c9b18d',
      desc: 'Ferro batido com cuidado. Corta melhor que a antiga.',
      bonus: { damage: 5 },
      stats: [{ label: 'Dano', value: '+5' }]
    },
    sword_steel: {
      id: 'sword_steel', name: 'Espada de Aço', type: 'weapon', icon: 'sword',
      price: 340, stack: false, class: 'warrior', color: '#d6c6a6',
      desc: 'Aço polido, pesado na mão certa.',
      bonus: { damage: 9 },
      stats: [{ label: 'Dano', value: '+9' }]
    },
    sword_runic: {
      id: 'sword_runic', name: 'Espada Rúnica', type: 'weapon', icon: 'sword',
      price: 950, stack: false, class: 'warrior', color: '#a9c6e8',
      desc: 'Runas azuis percorrem a lâmina e cortam como gelo.',
      bonus: { damage: 14 },
      stats: [{ label: 'Dano', value: '+14' }]
    },
    sword_dragon: {
      id: 'sword_dragon', name: 'Espada do Dragão', type: 'weapon', icon: 'sword',
      price: 2100, stack: false, class: 'warrior', color: '#e8a05a',
      desc: 'Forjada com escamas de dragão. A guarda ainda parece quente.',
      bonus: { damage: 22 },
      stats: [{ label: 'Dano', value: '+22' }]
    },

    bow_worn: {
      id: 'bow_worn', name: 'Arco Curto', type: 'weapon', icon: 'bow',
      price: 20, stack: false, class: 'archer', color: '#b9a58a',
      desc: 'Madeira flexível, corda recém-trocada.',
      bonus: { damage: 1 },
      stats: [{ label: 'Dano', value: '+1' }]
    },
    bow_hunter: {
      id: 'bow_hunter', name: 'Arco de Caça', type: 'weapon', icon: 'bow',
      price: 120, stack: false, class: 'archer', color: '#a8c08a',
      desc: 'Um arco mais firme, feito para longas distâncias.',
      bonus: { damage: 5 },
      stats: [{ label: 'Dano', value: '+5' }]
    },
    bow_long: {
      id: 'bow_long', name: 'Arco Longo', type: 'weapon', icon: 'bow',
      price: 340, stack: false, class: 'archer', color: '#c2d1a0',
      desc: 'Alto e silencioso. Cada flecha parece pesar mais.',
      bonus: { damage: 9 },
      stats: [{ label: 'Dano', value: '+9' }]
    },
    bow_composite: {
      id: 'bow_composite', name: 'Arco Composto', type: 'weapon', icon: 'bow',
      price: 950, stack: false, class: 'archer', color: '#b7d18a',
      desc: 'Madeira, osso e tendão. Dispara com força surpreendente.',
      bonus: { damage: 14 },
      stats: [{ label: 'Dano', value: '+14' }]
    },
    bow_storm: {
      id: 'bow_storm', name: 'Arco da Tempestade', type: 'weapon', icon: 'bow',
      price: 2100, stack: false, class: 'archer', color: '#8fd0e8',
      desc: 'Quando a corda é puxada, o ar cheira a chuva.',
      bonus: { damage: 22 },
      stats: [{ label: 'Dano', value: '+22' }]
    },

    staff_worn: {
      id: 'staff_worn', name: 'Cajado Rachado', type: 'weapon', icon: 'staff',
      price: 20, stack: false, class: 'mage', color: '#a9a0c8',
      desc: 'A madeira está rachada, mas ainda conduz magia.',
      bonus: { damage: 1 },
      stats: [{ label: 'Dano', value: '+1' }]
    },
    staff_oak: {
      id: 'staff_oak', name: 'Cajado de Carvalho', type: 'weapon', icon: 'staff',
      price: 120, stack: false, class: 'mage', color: '#a9b8d8',
      desc: 'Madeira escura e pesada, com veios que brilham.',
      bonus: { damage: 5 },
      stats: [{ label: 'Dano', value: '+5' }]
    },
    staff_arcane: {
      id: 'staff_arcane', name: 'Cajado Arcano', type: 'weapon', icon: 'staff',
      price: 340, stack: false, class: 'mage', color: '#c0b6ea',
      desc: 'O cristal no topo pulsa quando há perigo por perto.',
      bonus: { damage: 9 },
      stats: [{ label: 'Dano', value: '+9' }]
    },
    staff_crystal: {
      id: 'staff_crystal', name: 'Cajado de Cristal', type: 'weapon', icon: 'staff',
      price: 950, stack: false, class: 'mage', color: '#9fd8ff',
      desc: 'Um cristal puro no topo canaliza magia sem hesitar.',
      bonus: { damage: 14 },
      stats: [{ label: 'Dano', value: '+14' }]
    },
    staff_void: {
      id: 'staff_void', name: 'Cajado do Vazio', type: 'weapon', icon: 'staff',
      price: 2100, stack: false, class: 'mage', color: '#c8a0ff',
      desc: 'A luz ao redor do cristal parece ser engolida pela madeira negra.',
      bonus: { damage: 22 },
      stats: [{ label: 'Dano', value: '+22' }]
    },

    /* ---------------- armaduras ---------------- */
    armor_leather: {
      id: 'armor_leather', name: 'Armadura de Couro', type: 'armor', icon: 'armor',
      price: 80, stack: false, class: null, color: '#b08d62',
      desc: 'Couro curtido, leve o bastante para não atrapalhar.',
      bonus: { armor: 2 },
      stats: [{ label: 'Armadura', value: '+2' }]
    },
    armor_chain: {
      id: 'armor_chain', name: 'Cota de Malha', type: 'armor', icon: 'armor',
      price: 200, stack: false, class: null, color: '#a8adb8',
      desc: 'Anéis de ferro entrelaçados. Pesada, mas confiável.',
      bonus: { armor: 5 },
      stats: [{ label: 'Armadura', value: '+5' }]
    },
    armor_plate: {
      id: 'armor_plate', name: 'Armadura de Placas', type: 'armor', icon: 'shield',
      price: 420, stack: false, class: null, color: '#c3c9d2',
      desc: 'Poucos conseguem vestir isso e continuar andando.',
      bonus: { armor: 9 },
      stats: [{ label: 'Armadura', value: '+9' }]
    },
    armor_mithril: {
      id: 'armor_mithril', name: 'Armadura de Mithril', type: 'armor', icon: 'armor',
      price: 850, stack: false, class: null, color: '#8fd4c8',
      desc: 'Leve como seda, resistente como aço. Um trabalho de mestre.',
      bonus: { armor: 14 },
      stats: [{ label: 'Armadura', value: '+14' }]
    },
    armor_dragon: {
      id: 'armor_dragon', name: 'Armadura de Escamas', type: 'armor', icon: 'shield',
      price: 1750, stack: false, class: null, color: '#c96b4a',
      desc: 'Escamas de dragão presas a uma base de aço escurecido.',
      bonus: { armor: 21 },
      stats: [{ label: 'Armadura', value: '+21' }]
    },

    /* ---------------- itens de missão ---------------- */
    crucifix: {
      id: 'crucifix', name: 'Crucifixo Sagrado', type: 'quest', icon: 'cross',
      price: 0, stack: false, class: null, color: '#f0cf70',
      desc: 'Uma relíquia de ouro puro guardada no altar da igreja. Pulsa com energia abençoada e revelou a passagem secreta para as catacumbas.',
      stats: [{ label: 'Tipo', value: 'Relíquia Sagrada' }]
    },
    relic_death: {
      id: 'relic_death', name: 'Coroa da Morte', type: 'quest', icon: 'skull',
      price: 0, stack: false, class: null, color: '#9fe8b0',
      desc: 'A coroa que restou quando A Morte caiu. Um troféu que ninguém na vila vai querer tocar.',
      stats: [{ label: 'Tipo', value: 'Troféu do Abismo' }]
    }
  };

  // Cada item usa o ícone pixel art específico quando existe um com o mesmo id.
  for (const id of Object.keys(defs)) {
    if (RPG.Icons && RPG.Icons.has && RPG.Icons.has(id)) defs[id].icon = id;
  }

  RPG.Items = {
    defs,
    get(id) { return defs[id] || null; },
    sellPrice(def) { return Math.max(1, Math.floor((def.price || 0) * 0.4)); },
    isStackable(def) { return !!(def && def.stack); }
  };
})(window.RPG = window.RPG || {});
