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

  RPG.Icons = {
    get(name) { return I[name] || I.scroll; },
    html(name) { return I[name] || I.scroll; },
    apply(root) {
      const scope = root || document;
      scope.querySelectorAll('[data-icon]').forEach((el) => {
        const name = el.getAttribute('data-icon');
        if (name && I[name]) el.innerHTML = I[name];
      });
    }
  };
})(window.RPG = window.RPG || {});
