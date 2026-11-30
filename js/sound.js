(() => {
  'use strict';

  const tunes = {
    start: [330, 440, 660],
    eat: [660, 880],
    over: [330, 262, 196, 131],
    pause: [330, 262],
    win: [392, 494, 587, 784, 988]
  };

  let enabled = true;
  let context;
  let volume;

  function setEnabled(value) {
    enabled = Boolean(value);
    if (volume) volume.gain.value = enabled ? 0.07 : 0;
  }

  function note(frequency, start, duration) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(0.75, start + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(volume);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function play(name) {
    const melody = tunes[name];
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!enabled || !Audio || !melody) return;
    try {
      if (!context) {
        context = new Audio();
        volume = context.createGain();
        volume.gain.value = 0.07;
        volume.connect(context.destination);
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
      const length = name === 'over' ? 0.12 : 0.075;
      const start = context.currentTime;
      melody.forEach((frequency, i) => note(frequency, start + i * length, length));
    } catch {
      // A browser with restricted audio can still run the game.
    }
  }

  globalThis.SnakeSound = { play, setEnabled };
})();
