(function (RPG) {
  'use strict';

  const vendors = {
    general: {
      id: 'general',
      name: 'Mercador',
      title: 'Loja do Mercador',
      color: '#e2c68f',
      glyph: 'coin',
      stock: ['potion_hp', 'potion_hp_greater', 'elixir_traveler']  // poções e elixir de viagem
    },
    smith: {
      id: 'smith',
      name: 'Ferreiro',
      title: 'Forja do Ferreiro',
      color: '#e08a5a',
      glyph: 'hammer',
      stock: ['sword_iron', 'sword_steel', 'sword_runic', 'sword_dragon', 'armor_chain', 'armor_plate', 'armor_mithril', 'armor_dragon']
    },
    witch: {
      id: 'witch',
      name: 'Bruxa',
      title: 'Cabana da Bruxa',
      color: '#b58ae0',
      glyph: 'potion',
      // Bruxa: poções de mana + os cajados do mago (sem ela, o mago não tinha upgrade)
      stock: ['potion_mp', 'potion_mp_greater', 'staff_oak', 'staff_arcane', 'staff_crystal', 'staff_void']
    },
    hunter: {
      id: 'hunter',
      name: 'Caçador',
      title: 'Acampamento do Caçador',
      color: '#8fc98a',
      glyph: 'bow',
      stock: ['bow_hunter', 'bow_long', 'bow_composite', 'bow_storm', 'armor_leather']
    }
  };

  RPG.Shop = {
    vendors,

    vendorFor(id) {
      return vendors[id] || vendors.general;
    },

    weaponFor(classId) {
      const found = Object.keys(vendors).find((key) =>
        vendors[key].stock.some((itemId) => {
          const def = RPG.Items.get(itemId);
          return def && def.class === classId && def.type === 'weapon';
        })
      );
      if (!found) return null;
      const def = vendors[found].stock
        .map((itemId) => RPG.Items.get(itemId))
        .find((d) => d && d.class === classId && d.type === 'weapon');
      return def ? def.id : null;
    },

    stockFor(player, vendorId) {
      const vendor = this.vendorFor(vendorId);
      return vendor.stock.filter((id) => {
        const def = RPG.Items.get(id);
        if (!def) return false;
        if (def.class && player && def.class !== player.classId) return false;
        return true;
      });
    },

    buy(game, id) {
      const player = game.player;
      const def = RPG.Items.get(id);
      if (!def) return { ok: false, msg: 'Item inválido.' };
      if (def.class && def.class !== player.classId) {
        return { ok: false, msg: 'Seu personagem não pode usar isso.' };
      }
      if (player.gold < def.price) {
        return { ok: false, msg: 'Ouro insuficiente.' };
      }
      if (!player.inventory.canAdd(id, 1)) {
        return { ok: false, msg: 'Inventário cheio.' };
      }
      player.gold -= def.price;
      player.inventory.add(id, 1);
      RPG.Audio.play('coin');
      return { ok: true, msg: `Comprou ${def.name} por ${def.price} de ouro.` };
    },

    sell(game, index) {
      const player = game.player;
      const stack = player.inventory.slots[index];
      if (!stack) return { ok: false, msg: 'Item inválido.' };
      const def = RPG.Items.get(stack.id);
      if (!def) return { ok: false, msg: 'Item inválido.' };
      if (def.type === 'quest') {
        return { ok: false, msg: 'Este item não pode ser vendido.' };
      }
      const price = RPG.Items.sellPrice(def);
      player.inventory.removeAt(index, 1);
      player.gold += price;
      RPG.Audio.play('coin');
      return { ok: true, msg: `Vendeu ${def.name} por ${price} de ouro.` };
    }
  };
})(window.RPG = window.RPG || {});
