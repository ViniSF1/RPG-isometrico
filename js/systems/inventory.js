(function (RPG) {
  'use strict';

  class Inventory {
    constructor(size) {
      this.size = size;
      this.slots = new Array(size).fill(null);
    }

    count(id) {
      let n = 0;
      for (const s of this.slots) if (s && s.id === id) n += s.qty;
      return n;
    }

    find(id) {
      return this.slots.findIndex((s) => s && s.id === id);
    }

    isFull() {
      return this.slots.every((s) => s !== null);
    }

    firstEmpty() {
      return this.slots.findIndex((s) => s === null);
    }

    canAdd(id, qty) {
      const def = RPG.Items.get(id);
      if (!def) return false;
      let need = qty || 1;
      if (def.stack) {
        for (const s of this.slots) {
          if (s && s.id === id) need -= (def.maxStack || 99) - s.qty;
          if (need <= 0) return true;
        }
      }
      const empty = this.slots.filter((s) => s === null).length;
      return empty >= need;
    }

    add(id, qty) {
      qty = qty || 1;
      const def = RPG.Items.get(id);
      if (!def) return 0;
      let added = 0;

      if (def.stack) {
        const max = def.maxStack || 99;
        for (let i = 0; i < this.slots.length && added < qty; i++) {
          const s = this.slots[i];
          if (!s || s.id !== id || s.qty >= max) continue;
          const n = Math.min(max - s.qty, qty - added);
          s.qty += n;
          added += n;
        }
        for (let i = 0; i < this.slots.length && added < qty; i++) {
          if (this.slots[i]) continue;
          const n = Math.min(max, qty - added);
          this.slots[i] = { id, qty: n };
          added += n;
        }
      } else {
        for (let i = 0; i < this.slots.length && added < qty; i++) {
          if (this.slots[i]) continue;
          this.slots[i] = { id, qty: 1 };
          added++;
        }
      }
      return added;
    }

    removeAt(index, qty) {
      qty = qty || 1;
      const s = this.slots[index];
      if (!s) return 0;
      const n = Math.min(s.qty, qty);
      s.qty -= n;
      if (s.qty <= 0) this.slots[index] = null;
      return n;
    }

    remove(id, qty) {
      qty = qty || 1;
      let removed = 0;
      for (let i = 0; i < this.slots.length && removed < qty; i++) {
        const s = this.slots[i];
        if (!s || s.id !== id) continue;
        const n = Math.min(s.qty, qty - removed);
        s.qty -= n;
        removed += n;
        if (s.qty <= 0) this.slots[i] = null;
      }
      return removed;
    }
  }

  RPG.Inventory = Inventory;
})(window.RPG = window.RPG || {});
