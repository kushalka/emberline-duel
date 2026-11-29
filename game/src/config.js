// Shared tunables for Emberline Duel. Every value is in logical canvas pixels.
export const VIEW = { width: 1280, height: 720, ground: 556 };
export const FIGHTER = {
  width: 66, height: 126, speed: 310, jump: 690, gravity: 1900,
  maxHealth: 100, guardScale: 0.28, hitStun: 0.28, knockback: 240,
};
export const MOVES = {
  jab: { name: 'EMBER JAB', range: 78, damage: 7, windup: 0.06, active: 0.11, recover: 0.12, cooldown: 0.26, color: '#ffe6a0' },
  heavy: { name: 'CINDER SLASH', range: 132, damage: 15, windup: 0.18, active: 0.13, recover: 0.24, cooldown: 0.58, color: '#ff9a52' },
  upper: { name: 'RISING SPARK', range: 104, damage: 12, windup: 0.12, active: 0.16, recover: 0.28, cooldown: 0.72, color: '#7ef5ff' },
};
export const PALETTE = {
  cinder: { body: '#ff7043', trim: '#ffd07a', dark: '#7a2418', glow: '#ff9c4a', name: 'CINDER' },
  tide: { body: '#39b9d6', trim: '#c9fbff', dark: '#12475c', glow: '#7ef5ff', name: 'TIDE' },
};
export const ROUND_SECONDS = 60;
