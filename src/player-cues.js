export const DIRECTIONAL_REACH = {
  fire: 216, bolt: 115, blink: 105, chain: 235, shadow: 126, barrage: 276,
};

const AIM_INK = '#e5fae6';
const AIM_SHADOW = '#132523';

export function drawPlayerDirection(ctx, player, angle, reach, { arc = 0, ground = false } = {}) {
  const tip = Math.min(reach - 3, arc ? 38 : 51);
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = AIM_INK;

  if (arc) {
    const cap = Math.min(arc / 2, 6 / reach);
    ctx.beginPath();
    ctx.arc(0, 0, reach, -arc, -arc + cap);
    ctx.moveTo(reach * Math.cos(arc - cap), reach * Math.sin(arc - cap));
    ctx.arc(0, 0, reach, arc - cap, arc);
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = .64;
    ctx.stroke();
  } else if (reach - tip > 10) {
    ctx.beginPath();
    ctx.moveTo(tip + 7, 0);
    ctx.lineTo(reach - 3, 0);
    ctx.setLineDash([2, 8]);
    ctx.lineWidth = 1;
    ctx.globalAlpha = .42;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (tip > 32) {
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(tip - 7, 0);
    ctx.lineWidth = 1;
    ctx.globalAlpha = .66;
    ctx.stroke();
  }

  if (tip >= 23) {
    ctx.beginPath();
    ctx.moveTo(tip - 6, -4);
    ctx.lineTo(tip, 0);
    ctx.lineTo(tip - 6, 4);
    ctx.globalAlpha = .94;
    ctx.strokeStyle = AIM_SHADOW;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = AIM_INK;
    ctx.lineWidth = 1.65;
    ctx.stroke();
  }

  if (ground) {
    ctx.globalAlpha = .88;
    ctx.beginPath();
    ctx.moveTo(reach - 4, 0);
    ctx.lineTo(reach, -4);
    ctx.lineTo(reach + 4, 0);
    ctx.lineTo(reach, 4);
    ctx.closePath();
    ctx.strokeStyle = AIM_SHADOW;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = AIM_INK;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  ctx.restore();
}
