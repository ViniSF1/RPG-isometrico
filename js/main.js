(function (RPG) {
  'use strict';

  function boot() {
    const canvas = document.getElementById('game');
    if (!canvas) return;

    RPG.Game.init(canvas);

    let last = performance.now();

    function frame(now) {
      let dt = (now - last) / 1000;
      last = now;
      if (!isFinite(dt) || dt < 0) dt = 0;
      dt = Math.min(dt, RPG.Config.MAX_DT);

      RPG.Game.update(dt);
      RPG.Renderer.render();

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.RPG = window.RPG || {});
