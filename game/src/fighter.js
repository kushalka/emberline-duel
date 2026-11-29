// A fighter's body, movement and attack state machine.
import { FIGHTER, MOVES, VIEW } from './config.js';

function makeFighter(side, x, facing, palette) {
  return {
    side, x, y: 0, vx: 0, vy: 0, facing, palette,
    health: FIGHTER.maxHealth, guard: false, onGround: true,
    attack: null, cooldowns: { jab: 0, heavy: 0, upper: 0 },
    stun: 0, flash: 0, wins: 0, pose: 'idle', poseTime: 0,
  };
}

function startAttack(fighter, name) {
  if (fighter.attack || fighter.stun > 0 || fighter.cooldowns[name] > 0) return false;
  fighter.attack = { name, time: 0, hit: false };
  fighter.cooldowns[name] = MOVES[name].cooldown;
  fighter.pose = name;
  fighter.poseTime = 0;
  return true;
}

function takeHit(fighter, move, fromX) {
  const guarded = fighter.guard && fighter.onGround;
  const damage = guarded ? Math.max(1, Math.round(MOVES[move].damage * FIGHTER.guardScale)) : MOVES[move].damage;
  fighter.health = Math.max(0, fighter.health - damage);
  fighter.vx = (fighter.x < fromX ? -1 : 1) * FIGHTER.knockback * (guarded ? 0.35 : 1);
  fighter.flash = 0.18;
  if (!guarded) fighter.stun = FIGHTER.hitStun;
  return { damage, guarded };
}

function updateFighter(fighter, input, opponent, dt) {
  const move = MOVES[fighter.attack?.name];
  for (const key of Object.keys(fighter.cooldowns)) fighter.cooldowns[key] = Math.max(0, fighter.cooldowns[key] - dt);
  fighter.flash = Math.max(0, fighter.flash - dt);
  fighter.stun = Math.max(0, fighter.stun - dt);
  fighter.poseTime += dt;

  const locked = Boolean(fighter.attack) || fighter.stun > 0;
  fighter.guard = !locked && input.guard && fighter.onGround;

  if (!locked) {
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    fighter.vx = direction * FIGHTER.speed * (fighter.guard ? 0.35 : 1);
    if (direction !== 0 && !fighter.guard) fighter.pose = 'walk';
    else fighter.pose = 'idle';
    if (input.jump && fighter.onGround) { fighter.vy = -FIGHTER.jump; fighter.onGround = false; fighter.pose = 'jump'; }
    if (input.jab) startAttack(fighter, 'jab');
    else if (input.heavy) startAttack(fighter, 'heavy');
    else if (input.upper) startAttack(fighter, 'upper');
  } else {
    fighter.vx *= 0.82;
  }

  fighter.x += fighter.vx * dt;
  fighter.y += fighter.vy * dt;
  fighter.vy += FIGHTER.gravity * dt;
  if (fighter.y >= 0) { fighter.y = 0; fighter.vy = 0; fighter.onGround = true; }
  fighter.x = Math.max(58, Math.min(VIEW.width - 58, fighter.x));
  fighter.facing = opponent.x >= fighter.x ? 1 : -1;

  if (fighter.attack) {
    fighter.attack.time += dt;
    if (fighter.attack.time >= move.windup + move.active + move.recover) fighter.attack = null;
  }
}

function attackHit(fighter, opponent) {
  if (!fighter.attack || fighter.attack.hit) return null;
  const move = MOVES[fighter.attack.name];
  if (fighter.attack.time < move.windup) return null;
  if (fighter.attack.time > move.windup + move.active) return null;
  const center = fighter.x + fighter.facing * 34;
  const target = opponent.x;
  const distance = Math.abs(target - center);
  const verticalReach = FIGHTER.height + (fighter.attack.name === 'upper' ? 40 : 0);
  if (distance > move.range || Math.abs(fighter.y - opponent.y) > verticalReach) return null;
  const result = takeHit(opponent, fighter.attack.name, fighter.x);
  fighter.attack.hit = true;
  return result;
}

export { makeFighter, updateFighter, attackHit, startAttack, takeHit };
