// World units are pixels. Simulation uses fixed ticks independent of display rate.
(() => {
  'use strict';
  const FLOOR = 292,
    TICK = 1 / 120,
    SPEED = 240;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  function spawn(x) {
    return {
      x,
      y: FLOOR - 32,
      w: 22,
      h: 32,
      vx: 0,
      vy: 0,
      face: 1,
      ground: true,
      dash: 0,
      cooldown: 0,
      grace: 0.09,
      buffer: 0,
    };
  }

  function create(index, questionCount) {
    let seed = (index + 1) * 7919;
    const roll = (n) => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    };
    const run = {
      p: spawn(48),
      platforms: [],
      hazards: [],
      chips: [],
      gates: [],
      checkpoint: 48,
      time: 0,
      deaths: 0,
      collected: 0,
      wrong: 0,
      pending: null,
      won: false,
      events: [],
      remainder: 0,
      jumpHeld: false,
      dashHeld: false,
    };
    const chip = (x, y) => run.chips.push({ x, y, got: false });
    // Boundaries use the stable campaign order, including training at index zero.
    const tier = [34, 80, 117].filter((first) => index >= first).length;
    let start = 0,
      x = 250;
    function floorTo(end) {
      run.platforms.push({ x: start, y: FLOOR, w: end - start, h: 68 });
    }
    // One safe runway on either side of every obstacle. Upper routes are optional.
    chip(125, FLOOR - 18);
    for (let q = 0; q < questionCount; q++) {
      const count = 2 + tier + roll(2);
      for (let j = 0; j < count; j++) {
        const type = index === 0 ? (q + j) % 2 : roll(4);
        const w = 36 + tier * 6 + roll(12);
        if (type === 0) {
          floorTo(x);
          start = x + 58 + tier * 9 + roll(14);
        } else {
          const h = type === 2 ? 20 : 16;
          run.hazards.push({ x, y: FLOOR - h, w, h, type: ['', 'spikes', 'drone', 'pulse'][type] });
        }
        const ledge = index > 0 && roll(3) === 0;
        if (ledge) run.platforms.push({ x: x - 16, y: FLOOR - 66, w: 100, h: 10 });
        chip(x + 24, FLOOR - (ledge ? 82 : 103));
        chip(x + 160, FLOOR - 17);
        x += 302 + roll(55) - tier * 12;
      }
      run.gates.push({ x, y: FLOOR, open: false });
      x += 242;
    }
    run.width = x + 48;
    floorTo(run.width);
    run.exitX = run.width - 75;
    return run;
  }

  function answer(run, correct) {
    if (run.pending === null) return;
    if (!correct) {
      run.wrong++;
      return;
    }
    const gate = run.gates[run.pending];
    gate.open = true;
    run.checkpoint = gate.x + 8;
    run.pending = null;
  }

  function move(run, input) {
    const player = run.p;
    const direction = Number(!!input.right) - Number(!!input.left);
    player.grace = player.ground ? 0.09 : Math.max(0, player.grace - TICK);
    player.buffer = input.jump && !run.jumpHeld ? 0.12 : Math.max(0, player.buffer - TICK);
    player.cooldown = Math.max(0, player.cooldown - TICK);
    player.dash = Math.max(0, player.dash - TICK);
    if (!player.dash) {
      if (direction) player.face = direction;
      const acceleration = TICK * (player.ground ? 2250 : 1300);
      player.vx += clamp(direction * SPEED - player.vx, -acceleration, acceleration);
      if (player.buffer && player.grace) {
        player.vy = -540;
        player.buffer = player.grace = 0;
        run.events.push('jump');
      }
      if (input.dash && !run.dashHeld && !player.cooldown) {
        player.dash = 0.13;
        player.cooldown = 0.95;
        run.events.push('dash');
      }
    }
    run.dashHeld = !!input.dash;
    run.jumpHeld = !!input.jump;
    if (player.dash) player.vy = 0;
    else {
      if (!input.jump && player.vy < -295) player.vy = -295;
      player.vy += 1440 * TICK;
    }
    player.x = clamp(
      player.x + (player.dash ? 580 * player.face : player.vx) * TICK,
      0,
      run.width - player.w
    );
    const foot = player.y + player.h;
    player.y += player.vy * TICK;
    player.ground = false;
    for (const platform of run.platforms) {
      if (
        player.x + player.w <= platform.x ||
        player.x >= platform.x + platform.w ||
        foot > platform.y ||
        player.y + player.h < platform.y
      )
        continue;
      player.y = platform.y - player.h;
      player.vy = 0;
      player.ground = true;
    }
  }

  function hitsHazard(run) {
    const player = run.p;
    let hit = false;
    for (const hazard of run.hazards) {
      if (hazard.type === 'drone') hazard.y = FLOOR - 38 + 13 * Math.sin(run.time * 3 + hazard.x);
      if (hazard.type === 'pulse') {
        hazard.h = 12 + 32 * Math.max(0, Math.sin(run.time * 4 + hazard.x));
        hazard.y = FLOOR - hazard.h;
      }
      if (
        player.x + player.w - 3 > hazard.x &&
        player.x + 3 < hazard.x + hazard.w &&
        player.y + player.h > hazard.y &&
        player.y < hazard.y + hazard.h
      ) {
        hit = true;
      }
    }
    return hit;
  }

  function tick(run, input) {
    run.time += TICK;
    move(run, input);
    const player = run.p;
    if (hitsHazard(run) || player.y > 360) {
      run.deaths++;
      run.p = spawn(run.checkpoint);
      run.events.push('death');
      return;
    }
    for (const chip of run.chips) {
      if (
        !chip.got &&
        Math.abs(chip.x - player.x - player.w / 2) < 20 &&
        Math.abs(chip.y - player.y - player.h / 2) < 26
      ) {
        run.collected++;
        chip.got = true;
        run.events.push('chip');
      }
    }
    const gate = run.gates.findIndex((g) => !g.open);
    if (gate >= 0 && player.x + player.w >= run.gates[gate].x) {
      run.pending = gate;
      run.events.push('gate');
    } else if (player.x + player.w >= run.exitX) {
      run.won = true;
      run.events.push('win');
    }
  }

  function step(run, input, dt) {
    run.events.length = 0;
    if (run.pending !== null || run.won) return;
    run.remainder += clamp(dt, 0, 0.1);
    while (run.remainder >= TICK) {
      run.remainder -= TICK;
      tick(run, input);
      if (run.pending !== null || run.won) {
        run.remainder = 0;
        break;
      }
    }
  }
  window.Engine = { create, step, answer };
})();
