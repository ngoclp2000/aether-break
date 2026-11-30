export const DIRECTIONAL_REACH = {
  fire: 216, bolt: 115, blink: 105, chain: 235, shadow: 126, barrage: 276,
};

export function drawPlayerDirection(ctx, player, angle, reach, color, arc = 0) {
  const head = Math.min(reach, arc ? 57 : 94);
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (arc) {
    ctx.beginPath();
    ctx.arc(0, 0, reach, -arc, arc);
  } else {
    ctx.beginPath();
    ctx.moveTo(head, 0);
    ctx.lineTo(reach, 0);
  }
  ctx.setLineDash([5, 6]);
  ctx.lineWidth = 2;
  ctx.globalAlpha = .82;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  ctx.beginPath();
  ctx.moveTo(18, -3);
  ctx.lineTo(head - 13, -3);
  ctx.lineTo(head - 13, -9);
  ctx.lineTo(head, 0);
  ctx.lineTo(head - 13, 9);
  ctx.lineTo(head - 13, 3);
  ctx.lineTo(18, 3);
  ctx.closePath();
  ctx.strokeStyle = '#12312d';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}
