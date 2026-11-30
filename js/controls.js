(() => {
  'use strict';

  const directions = {
    ArrowUp: 'up', w: 'up', ArrowRight: 'right', d: 'right',
    ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left'
  };

  function bind({ move, primary, restart, pause }) {
    const arrows = document.querySelectorAll('[data-dir]');
    const buttons = Object.fromEntries(Array.from(arrows, button => [button.dataset.dir, button]));
    const primaryButton = document.getElementById('primary');
    const resetButton = document.getElementById('reset');
    const field = document.getElementById('playfield');

    function press(button) {
      button.classList.add('pressed');
      window.setTimeout(() => button.classList.remove('pressed'), 110);
    }

    for (const button of arrows) {
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        move(button.dataset.dir);
      });
      button.addEventListener('click', event => {
        if (event.detail === 0) move(button.dataset.dir);
      });
    }
    primaryButton.addEventListener('click', primary);
    resetButton.addEventListener('click', restart);
    document.getElementById('screen-action').addEventListener('click', primary);

    window.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const direction = directions[key];
      if (direction) {
        event.preventDefault();
        if (event.repeat) return;
        press(buttons[direction]);
        move(direction);
      } else if (key === ' ' || key === 'Enter') {
        if (event.target.closest('button') && (key === 'Enter' || event.target.matches(':focus-visible'))) return;
        event.preventDefault();
        if (event.repeat) return;
        press(primaryButton);
        primary();
      } else if (key === 'r' && !event.repeat) {
        press(resetButton);
        restart();
      } else if (key === 'Escape') {
        pause();
      }
    });

    let origin = null;
    field.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.target.closest('button') || event.button !== 0) return;
      origin = { x: event.clientX, y: event.clientY, id: event.pointerId };
      field.setPointerCapture(event.pointerId);
    });
    field.addEventListener('pointerup', event => {
      if (!origin || event.pointerId !== origin.id) return;
      const dx = event.clientX - origin.x;
      const dy = event.clientY - origin.y;
      origin = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
      const direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      press(buttons[direction]);
      move(direction);
    });
    field.addEventListener('pointercancel', () => { origin = null; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  }

  globalThis.SnakeControls = { bind };
})();
