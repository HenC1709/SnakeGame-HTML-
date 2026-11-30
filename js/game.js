(() => {
  'use strict';

  function read(key) {
    try { return localStorage.getItem('pocket-arcade.snake.' + key); }
    catch { return null; }
  }

  function save(key, value) {
    try { localStorage.setItem('pocket-arcade.snake.' + key, String(value)); }
    catch { /* La partida también funciona sin almacenamiento. */ }
  }

  const el = id => document.getElementById(id);
  const board = el('board');
  const screen = el('lcd');
  const overlay = el('overlay');
  const actionText = el('screen-action').querySelector('span');
  const paddedScore = number => String(number).padStart(3, '0');
  const storedRecord = Number(read('record'));
  let record = Number.isSafeInteger(storedRecord) && storedRecord > 0 ? storedRecord : 0;
  let soundEnabled = read('sound') !== 'false';
  let state = SnakeEngine.create();
  let timer;

  const screens = {
    ready: ['SNAKE', 'Come manzanas y evita chocar.', 'Jugar'],
    paused: ['PAUSA', 'Tu partida está en pausa.', 'Continuar'],
    over: ['FIN DEL JUEGO', '', 'Volver a jugar'],
    won: ['¡GANASTE!', 'Completaste el tablero.', 'Volver a jugar']
  };

  function render() {
    SnakeDisplay.draw(board, state);
    screen.dataset.status = state.status;
    el('score').textContent = paddedScore(state.score);
    el('record').textContent = paddedScore(record);
    overlay.hidden = state.status === 'running';
    if (overlay.hidden) {
      el('primary').setAttribute('aria-label', 'Pausar partida');
      return;
    }
    const [title, message, action] = screens[state.status];
    el('screen-title').textContent = title;
    el('screen-message').textContent = message || `Puntuación final: ${state.score}`;
    actionText.textContent = action;
    el('primary').setAttribute('aria-label', action);
  }

  function schedule() {
    clearTimeout(timer);
    if (state.status === 'running') {
      const delay = Math.max(85, 180 - Math.floor(state.score / 30) * 7);
      timer = setTimeout(tick, delay);
    }
  }

  function tick() {
    const previousScore = state.score;
    SnakeEngine.step(state);
    if (state.score > record) {
      record = state.score;
      save('record', record);
    }
    if (state.status === 'over' || state.status === 'won') {
      SnakeSound.play(state.status === 'won' ? 'win' : 'over');
      el('announcement').textContent = `${screens[state.status][0]}. ${state.score} puntos.`;
    } else if (state.score > previousScore) {
      SnakeSound.play('eat');
      el('announcement').textContent = `${state.score} puntos.`;
    }
    render();
    schedule();
  }

  function primary() {
    if (state.status === 'running' || state.status === 'paused') SnakeEngine.togglePause(state);
    else SnakeEngine.start(state);
    const paused = state.status === 'paused';
    SnakeSound.play(paused ? 'pause' : 'start');
    el('announcement').textContent = paused ? 'Partida en pausa.' : 'Partida en curso.';
    render();
    schedule();
  }

  function restart() {
    state = SnakeEngine.create();
    primary();
  }

  function move(direction) {
    if (state.status === 'ready') primary();
    SnakeEngine.turn(state, direction);
  }

  function pause() {
    if (state.status === 'running') primary();
  }

  function updateSound() {
    SnakeSound.setEnabled(soundEnabled);
    el('sound-switch').setAttribute('aria-pressed', String(soundEnabled));
    el('sound-label').textContent = soundEnabled ? 'Sonido activado' : 'Sonido apagado';
    el('sound-icon').src = soundEnabled ? 'assets/sound.png' : 'assets/mute.png';
  }

  el('sound-switch').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    save('sound', soundEnabled);
    updateSound();
    if (soundEnabled) SnakeSound.play('eat');
  });
  SnakeControls.bind({ move, primary, restart, pause });
  SnakeDisplay.drawMascot(el('mascot'));
  updateSound();
  render();
})();
