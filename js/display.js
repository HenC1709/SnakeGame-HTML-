(() => {
  'use strict';

  const ink = '#253b2c';
  const skin = '#516d44';
  const light = '#a8b987';
  const colors = { '#': ink, '+': skin, o: light };
  const cell = 12;

  const apple = [
    '.....##...',
    '....##.##.',
    '..###.##..',
    '.##++###..',
    '##o++++##.',
    '#o++++++#.',
    '#+++++++#.',
    '.#+++++#..',
    '.##+++##..',
    '..##.##...'
  ];

  function sprite(ctx, rows, left, top) {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = colors[row[x]];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(left + x, top + y, 1, 1);
        }
      }
    });
  }

  function drawMascot(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / 66, canvas.height / 20);

    // Each column describes the silhouette of the curling body, from tail to neck.
    const spine = [
      [13, 13], [13, 14], [13, 15], [14, 15], [14, 16], [14, 16],
      [13, 16], [12, 16], [10, 15], [9, 14], [8, 13], [7, 12],
      [6, 11], [6, 11], [6, 11], [6, 11], [6, 12], [7, 13],
      [8, 14], [9, 15], [10, 16], [11, 16], [11, 17], [11, 17],
      [11, 17], [10, 17], [9, 16], [8, 15], [7, 14], [6, 13],
      [5, 12], [5, 11], [4, 11], [4, 11], [4, 11], [4, 11]
    ];
    spine.forEach(([top, bottom], index) => {
      const x = index + 1;
      ctx.fillStyle = ink;
      ctx.fillRect(x, top, 1, bottom - top + 1);
      if (bottom - top < 2) return;
      ctx.fillStyle = skin;
      ctx.fillRect(x, top + 1, 1, bottom - top - 1);
    });
    ctx.fillStyle = light;
    [[12, 9], [13, 8], [14, 8], [21, 13], [23, 14], [24, 14], [30, 8], [31, 7]].forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    sprite(ctx, [
      '...#######.....',
      '.###+++++###...',
      '##++ooo++++##..',
      '#+++++++oo#+##.',
      '#+++++++o##++#.',
      '#++++++++++++##',
      '.#ooo+++o++++##',
      '.#ooooooo#####.',
      '..##ooooooo##..',
      '....########...'
    ], 33, 3);

    ctx.fillStyle = ink;
    ctx.fillRect(47, 10, 5, 1);
    ctx.fillRect(52, 9, 2, 1);
    ctx.fillRect(52, 11, 2, 1);
    sprite(ctx, apple, 56, 5);
    ctx.restore();
  }

  function drawSnake(ctx, state) {
    const { snake, direction } = state;
    for (const color of [ink, skin]) {
      const margin = color === ink ? 1 : 3;
      ctx.fillStyle = color;
      snake.forEach((part, index) => {
        const previous = snake[index - 1] || part;
        const x = Math.min(previous.x, part.x) * cell + margin;
        const y = Math.min(previous.y, part.y) * cell + margin;
        const width = (1 + Math.abs(previous.x - part.x)) * cell - margin * 2;
        const height = (1 + Math.abs(previous.y - part.y)) * cell - margin * 2;
        ctx.fillRect(x, y, width, height);
      });
    }

    const eyes = {
      right: [[7, 2], [7, 7]], left: [[2, 2], [2, 7]],
      up: [[2, 2], [7, 2]], down: [[2, 7], [7, 7]]
    };
    const head = snake[0];
    for (const [dx, dy] of eyes[direction]) {
      const x = head.x * cell + dx;
      const y = head.y * cell + dy;
      ctx.fillStyle = light;
      ctx.fillRect(x, y, 3, 3);
      ctx.fillStyle = ink;
      ctx.fillRect(x + (direction === 'left' ? 0 : 1), y + (direction === 'up' ? 0 : 1), 2, 2);
    }
  }

  function draw(canvas, state) {
    const width = state.cols * cell;
    const height = state.rows * cell;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(37,59,44,0.16)';
    for (let x = cell; x < width; x += cell) {
      for (let y = cell; y < height; y += cell) ctx.fillRect(x, y, 1, 1);
    }
    if (state.food) sprite(ctx, apple, state.food.x * cell + 1, state.food.y * cell + 1);
    drawSnake(ctx, state);
  }

  globalThis.SnakeDisplay = { draw, drawMascot };
})();
