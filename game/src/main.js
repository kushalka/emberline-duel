// Game loop, round rules and deterministic screenshot states.
import { VIEW, PALETTE, ROUND_SECONDS, MOVES } from './config.js';
import { createInput } from './input.js';
import { makeFighter, updateFighter, attackHit } from './fighter.js';
import { drawBackdrop, drawArena, drawHud, drawFighter, drawRangeOverlay, drawParticles, drawKo, drawTitle } from './render.js';

const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const input = createInput();
const shot = new URLSearchParams(location.search).get('shot');

const state = {
  phase: 'title',
  left: makeFighter('p1', 420, 1, PALETTE.cinder),
  right: makeFighter('p2', 860, -1, PALETTE.tide),
  clock: ROUND_SECONDS,
  round: 1,
  winner: null,
  particles: [],
  numbers: [],
  shake: 0,
  hitstop: 0,
  time: 0,
  showRanges: false,
};

canvas.addEventListener('pointerdown', () => {
  if (state.phase === 'title' || state.phase === 'ko') resetRound();
});

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function spark(x, y, color, count, random) {
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const speed = 90 + random() * 320;
    state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      size: 2 + random() * 5, life: 0.36 + random() * 0.3, maxLife: 0.66, color });
  }
}

function resolveHit(attacker, defender) {
  const result = attackHit(attacker, defender);
  if (!result) return;
  const move = MOVES[attacker.attack.name];
  const x = defender.x - defender.facing * 30;
  const y = VIEW.ground - defender.y - 80;
  const random = seeded(Math.floor(state.time * 1000) + state.particles.length * 31);
  spark(x, y, move.color, result.guarded ? 10 : 24, random);
  state.numbers.push({ x, y: y - 30, value: result.damage, guarded: result.guarded, life: 0.8, maxLife: 0.8,
    color: result.guarded ? '#bfeaff' : '#fff0d2' });
  state.shake = result.guarded ? 4 : 11;
  state.hitstop = result.guarded ? 0.04 : 0.1;
  document.getElementById('status').textContent = `${attacker.palette.name} hits for ${result.damage}`;
}

function finishRound(winner) {
  state.phase = 'ko';
  state.winner = winner;
  if (winner) winner.wins = Math.min(2, winner.wins + 1);
}

function resetRound() {
  if (state.phase === 'ko') state.round = Math.min(3, state.round + 1);
  state.hitstop = 0;
  state.left = makeFighter('p1', 420, 1, PALETTE.cinder);
  state.right = makeFighter('p2', 860, -1, PALETTE.tide);
  state.clock = ROUND_SECONDS;
  state.winner = null;
  state.particles = [];
  state.numbers = [];
  state.phase = 'fight';
}

function update(dt) {
  state.time += dt;
  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    input.endFrame();
    return;
  }
  state.shake = Math.max(0, state.shake - dt * 36);
  if (state.phase === 'title') {
    const a = input.actions('p1');
    const b = input.actions('p2');
    if (a.jab || a.heavy || a.upper || b.jab || b.heavy || b.upper) resetRound();
    input.endFrame();
    return;
  }
  if (state.phase === 'ko') {
    if (input.restartRequested()) resetRound();
    input.endFrame();
    return;
  }

  state.clock = Math.max(0, state.clock - dt);
  updateFighter(state.left, input.actions('p1'), state.right, dt);
  updateFighter(state.right, input.actions('p2'), state.left, dt);
  resolveHit(state.left, state.right);
  resolveHit(state.right, state.left);

  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 720 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const n of state.numbers) { n.y -= 52 * dt; n.life -= dt; }
  state.numbers = state.numbers.filter((n) => n.life > 0);

  if (state.left.health <= 0 && state.right.health <= 0) finishRound(null);
  else if (state.right.health <= 0) finishRound(state.left);
  else if (state.left.health <= 0) finishRound(state.right);
  else if (state.clock <= 0) finishRound(state.left.health === state.right.health ? null :
    (state.left.health > state.right.health ? state.left : state.right));
  input.endFrame();
}

function render() {
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  drawBackdrop(ctx, state.time);
  drawArena(ctx, state.time);
  if (state.showRanges) drawRangeOverlay(ctx, state.left);
  drawFighter(ctx, state.left, state.time);
  drawFighter(ctx, state.right, state.time + 0.9);
  drawParticles(ctx, state.particles, state.numbers);
  drawHud(ctx, state);
  ctx.restore();
  if (state.phase === 'title') drawTitle(ctx);
  if (state.phase === 'ko') drawKo(ctx, state);
}

function applyShot(name) {
  state.phase = 'fight';
  state.time = 1.4;
  state.showRanges = name === 'ranges';
  if (name === 'duel') {
    state.left.x = 470; state.right.x = 810;
    state.left.health = 74; state.right.health = 61;
    state.clock = 42; state.round = 2;
    state.left.pose = 'walk';
  } else if (name === 'ranges') {
    state.left.x = 430; state.right.x = 850;
    state.clock = 60; state.round = 1;
  } else if (name === 'impact') {
    state.left.x = 560; state.right.x = 690;
    state.left.health = 68; state.right.health = 52;
    state.clock = 37; state.round = 2;
    state.left.facing = 1; state.right.facing = -1;
    state.left.attack = { name: 'heavy', time: 0.24, hit: true };
    const random = seeded(7);
    spark(700, VIEW.ground - 76, MOVES.heavy.color, 30, random);
    state.numbers.push({ x: 704, y: VIEW.ground - 150, value: 15, guarded: false, life: 0.8, maxLife: 0.8, color: '#fff0d2' });
  } else if (name === 'ko') {
    state.left.x = 590; state.right.x = 820;
    state.left.health = 38; state.right.health = 0;
    state.clock = 19; state.round = 3;
    finishRound(state.left);
  }
}

if (shot) {
  applyShot(shot);
  render();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
