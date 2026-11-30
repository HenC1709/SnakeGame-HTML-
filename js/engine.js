(() => {
  "use strict";

  const directions = {
    up:    { x: 0, y: -1, opposite: "down" },
    down:  { x: 0, y: 1, opposite: "up" },
    left:  { x: -1, y: 0, opposite: "right" },
    right: { x: 1, y: 0, opposite: "left" }
  };

  function create() {
    return {
      cols: 30,
      rows: 16,
      snake: [{ x: 10, y: 8 }, { x: 9, y: 8 }, { x: 8, y: 8 }],
      food: { x: 20, y: 8 },
      direction: "right",
      turns: [],
      score: 0,
      status: "ready"
    };
  }

  function start(state) {
    if (state.status === "over" || state.status === "won") {
      Object.assign(state, create());
    }
    if (state.status === "ready") state.status = "running";
  }

  function turn(state, direction) {
    if (state.status !== "running" || state.turns.length >= 2) return;
    if (!Object.hasOwn(directions, direction)) return;

    const previous = state.turns.at(-1) || state.direction;
    if (direction !== previous && direction !== directions[previous].opposite) {
      state.turns.push(direction);
    }
  }

  function nextFood(state) {
    const occupied = new Set(state.snake.map(cell => cell.y * state.cols + cell.x));
    const free = [];
    for (let y = 0; y < state.rows; y++) {
      for (let x = 0; x < state.cols; x++) {
        if (!occupied.has(y * state.cols + x)) free.push({ x, y });
      }
    }
    return free[Math.floor(Math.random() * free.length)] || null;
  }

  function step(state) {
    if (state.status !== "running") return;
    state.direction = state.turns.shift() || state.direction;
    const delta = directions[state.direction];
    const head = { x: state.snake[0].x + delta.x, y: state.snake[0].y + delta.y };
    const eating = head.x === state.food.x && head.y === state.food.y;
    const outside = head.x < 0 || head.x >= state.cols || head.y < 0 || head.y >= state.rows;
    // Al avanzar sin comer, la cola deja libre su casilla en este mismo paso.
    const bodyLength = eating ? state.snake.length : state.snake.length - 1;
    const hitsBody = state.snake.some((cell, index) =>
      index < bodyLength && head.x === cell.x && head.y === cell.y
    );
    if (outside || hitsBody) {
      state.status = "over";
      return;
    }

    state.snake.unshift(head);
    if (eating) {
      state.score += 10;
      state.food = nextFood(state);
      if (!state.food) state.status = "won";
    } else {
      state.snake.pop();
    }
  }

  function togglePause(state) {
    if (state.status === "running") state.status = "paused";
    else if (state.status === "paused") state.status = "running";
  }

  globalThis.SnakeEngine = { create, start, turn, step, togglePause };
})();
