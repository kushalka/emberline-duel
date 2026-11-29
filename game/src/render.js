// All drawing for Emberline Duel: backdrop, arena, fighters, HUD and effects.
import { VIEW, FIGHTER, MOVES, PALETTE } from './config.js';

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace('ALPHA', String(alpha)));
  g.addColorStop(1, color.replace('ALPHA', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawBackdrop(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.ground);
  sky.addColorStop(0, '#101a38');
  sky.addColorStop(0.42, '#27335c');
  sky.addColorStop(0.78, '#7a4663');
  sky.addColorStop(1, '#e08a5b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  glow(ctx, 1000, 150, 260, 'rgba(255,196,132,ALPHA)', 0.5);
  ctx.fillStyle = '#ffd7a0';
  ctx.beginPath(); ctx.arc(1000, 150, 58, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#1b2645';
  for (let i = 0; i < 5; i++) {
    const x = i * 290 - 60;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.ground - 130);
    ctx.lineTo(x + 150, VIEW.ground - 330 - i * 17);
    ctx.lineTo(x + 320, VIEW.ground - 130);
    ctx.closePath(); ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255,220,180,0.22)';
  ctx.lineWidth = 2;
  for (const x of [95, 1185]) {
    ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 300); ctx.stroke();
    ctx.fillStyle = '#ffcf8a';
    ctx.beginPath(); ctx.arc(x, 320, 13, 0, Math.PI * 2); ctx.fill();
    glow(ctx, x, 320, 52, 'rgba(255,180,100,ALPHA)', 0.45);
  }
}

function drawArena(ctx, time) {
  const y = VIEW.ground;
  ctx.fillStyle = '#0a1020';
  ctx.fillRect(0, y + 66, VIEW.width, VIEW.height - y);

  ctx.fillStyle = '#2a3350';
  ctx.beginPath();
  ctx.moveTo(-30, y + 44); ctx.lineTo(VIEW.width + 30, y + 44);
  ctx.lineTo(VIEW.width - 90, y + 116); ctx.lineTo(90, y + 116);
  ctx.closePath(); ctx.fill();

  const floor = ctx.createLinearGradient(0, y - 6, 0, y + 58);
  floor.addColorStop(0, '#596987');
  floor.addColorStop(0.18, '#36425f');
  floor.addColorStop(1, '#18213a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, y, VIEW.width, 66);

  ctx.strokeStyle = 'rgba(255,214,154,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  for (let x = 0; x < VIEW.width; x += 80) {
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.moveTo(x + 40, y + 8); ctx.lineTo(x, y + 58); ctx.stroke();
  }

  ctx.fillStyle = 'rgba(8,12,24,0.9)';
  for (let i = 0; i < 22; i++) {
    const x = 24 + i * 58;
    const h = 22 + (i % 4) * 7;
    ctx.fillRect(x, y - h, 34, h);
    ctx.beginPath(); ctx.arc(x + 17, y - h, 17, Math.PI, 0); ctx.fill();
  }
  glow(ctx, VIEW.width / 2, y + 10, 520, 'rgba(255,140,80,ALPHA)', 0.12);
}

function drawHealthBar(ctx, x, y, width, health, palette, facingRight, name, wins) {
  ctx.save();
  ctx.translate(x, y);
  if (!facingRight) { ctx.translate(width, 0); ctx.scale(-1, 1); }
  ctx.fillStyle = 'rgba(8,12,24,0.86)';
  ctx.fillRect(-4, -4, width + 8, 34);
  ctx.fillStyle = '#2b3046';
  ctx.fillRect(0, 0, width, 22);
  const g = ctx.createLinearGradient(0, 0, width, 0);
  g.addColorStop(0, palette.dark);
  g.addColorStop(0.5, palette.body);
  g.addColorStop(1, palette.trim);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, Math.round(width * health / FIGHTER.maxHealth), 22);
  ctx.strokeStyle = palette.trim; ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, width, 22);
  ctx.restore();

  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = facingRight ? 'left' : 'right';
  ctx.fillStyle = '#f7f3e8';
  ctx.fillText(name, facingRight ? x : x + width, y - 12);
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.arc(x + (facingRight ? width + 26 + i * 22 : -26 - i * 22), y + 10, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? palette.trim : 'rgba(255,255,255,0.18)';
    ctx.fill();
  }
}

function drawHud(ctx, state) {
  const { left, right, clock, round } = state;
  drawHealthBar(ctx, 62, 62, 470, left.health, left.palette, true, left.palette.name, left.wins);
  drawHealthBar(ctx, VIEW.width - 62 - 470, 62, 470, right.health, right.palette, false, right.palette.name, right.wins);

  ctx.textAlign = 'center';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillStyle = '#fff6df';
  ctx.fillText(String(Math.ceil(clock)).padStart(2, '0'), VIEW.width / 2, 106);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,246,223,0.7)';
  ctx.fillText(`ROUND ${round}`, VIEW.width / 2, 130);
}

function drawFighter(ctx, fighter, time) {
  const p = fighter.palette;
  const baseY = VIEW.ground - fighter.y;
  const cx = fighter.x;
  const bob = fighter.onGround ? Math.sin(time * 4 + (fighter.side === 'p1' ? 0 : 1.4)) * 3 : 0;
  const bodyY = baseY - 86 + bob;
  const lean = fighter.attack ? fighter.facing * 8 : 0;

  const halo = fighter.side === 'p1' ? 'rgba(255,156,74,ALPHA)' : 'rgba(126,245,255,ALPHA)';
  glow(ctx, cx, bodyY - 20, 90, halo, fighter.flash > 0 ? 0.7 : 0.22);

  ctx.save();
  ctx.translate(cx + lean, bodyY);
  ctx.scale(fighter.facing, 1);

  ctx.strokeStyle = p.dark; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, 40); ctx.lineTo(-22, 78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 40); ctx.lineTo(24, 78); ctx.stroke();
  ctx.strokeStyle = p.body; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-22, 78); ctx.lineTo(-34, 80); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 78); ctx.lineTo(38, 80); ctx.stroke();

  const torso = ctx.createLinearGradient(0, -30, 0, 48);
  torso.addColorStop(0, p.trim); torso.addColorStop(0.45, p.body); torso.addColorStop(1, p.dark);
  ctx.fillStyle = torso;
  ctx.beginPath();
  ctx.moveTo(-25, -26); ctx.quadraticCurveTo(0, -42, 25, -26);
  ctx.lineTo(21, 42); ctx.quadraticCurveTo(0, 54, -21, 42);
  ctx.closePath(); ctx.fill();

  const striking = Boolean(fighter.attack) && fighter.attack.time > MOVES[fighter.attack.name].windup;
  ctx.strokeStyle = p.body; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-18, -16);
  if (striking) ctx.lineTo(66, -8); else ctx.lineTo(34, 12);
  ctx.stroke();
  ctx.strokeStyle = p.dark; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(18, -16);
  if (fighter.guard) ctx.lineTo(38, -44); else ctx.lineTo(30, 22);
  ctx.stroke();
  if (fighter.guard) {
    ctx.strokeStyle = p.trim; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(40, -24, 32, -1.3, 1.3); ctx.stroke();
  }

  ctx.fillStyle = p.trim;
  ctx.beginPath(); ctx.arc(0, -60, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.dark;
  ctx.beginPath(); ctx.moveTo(-22, -64); ctx.quadraticCurveTo(0, -94, 22, -64);
  ctx.lineTo(18, -74); ctx.quadraticCurveTo(0, -104, -18, -74); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#101522';
  ctx.fillRect(4, -64, 11, 4);
  ctx.fillStyle = p.trim;
  ctx.fillRect(4, -64, 5, 4);

  if (striking) {
    const move = MOVES[fighter.attack.name];
    ctx.strokeStyle = move.color; ctx.lineWidth = fighter.attack.name === 'heavy' ? 12 : 7;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(28, -6, move.range * 0.62, -0.9, 0.9);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawRangeOverlay(ctx, fighter) {
  const baseY = VIEW.ground - fighter.y - 20;
  ctx.save();
  ctx.translate(fighter.x + fighter.facing * 34, baseY);
  ctx.scale(fighter.facing, 1);
  for (const [name, move] of Object.entries(MOVES)) {
    ctx.strokeStyle = move.color;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.arc(0, 0, move.range, -0.75, 0.75); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff6df';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${move.name} · ${move.range}px`, move.range * 0.55, -move.range * 0.62 - 6);
  }
  ctx.restore();
}

function drawParticles(ctx, particles, numbers) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px system-ui, sans-serif';
  for (const n of numbers) {
    ctx.globalAlpha = Math.max(0, n.life / n.maxLife);
    ctx.fillStyle = n.color;
    ctx.fillText(n.guarded ? 'BLOCK' : `${n.value}`, n.x, n.y);
  }
  ctx.globalAlpha = 1;
}

function drawKo(ctx, state) {
  const winner = state.winner?.palette ?? null;
  ctx.fillStyle = 'rgba(6,9,20,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 132px system-ui, sans-serif';
  ctx.fillStyle = '#fff0d2';
  ctx.fillText('K.O.', VIEW.width / 2, 334);
  ctx.font = 'bold 42px system-ui, sans-serif';
  ctx.fillStyle = winner ? winner.trim : '#fff6df';
  ctx.fillText(winner ? `${winner.name} WINS` : 'DRAW', VIEW.width / 2, 404);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('PRESS R FOR A REMATCH', VIEW.width / 2, 458);

  const colors = ['#ff9a52', '#7ef5ff', '#ffe6a0', '#f06a9c'];
  for (let i = 0; i < 60; i++) {
    const x = (i * 137 + 41) % VIEW.width;
    const y = (i * 89 + 23) % 200;
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(x, y, 8, 14);
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(6,9,20,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 78px system-ui, sans-serif';
  ctx.fillStyle = '#fff0d2';
  ctx.fillText('EMBERLINE DUEL', VIEW.width / 2, 300);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#ffe0ad';
  ctx.fillText('CINDER  vs  TIDE', VIEW.width / 2, 350);
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('A/D + W + F G H + S     ·     ←/→ + ↑ + , . / + ↓', VIEW.width / 2, 420);
  ctx.fillText('CLICK OR PRESS ANY ATTACK KEY TO BEGIN', VIEW.width / 2, 462);
}

export { drawBackdrop, drawArena, drawHud, drawFighter, drawRangeOverlay, drawParticles, drawKo, drawTitle };
