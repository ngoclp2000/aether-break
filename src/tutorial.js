const lessons = {
  move: {
    number: 1, title: 'Đến gần người giữ đèn', focus: 'joy-zone',
    keyboard: 'Dùng W A S D để di chuyển đến Trực trạm Tâm.',
    touch: 'Kéo joystick trái để đi đến Trực trạm Tâm.',
  },
  meet: {
    number: 2, title: 'Nói chuyện với Tâm', focus: 'quest-interact',
    keyboard: 'Đứng sát Tâm rồi bấm X. Chọn Nhận nhiệm vụ.',
    touch: 'Đứng sát Tâm rồi chạm nút tương tác. Chọn Nhận nhiệm vụ.',
  },
  fight: {
    number: 3, title: 'Dọn đường đến van phía tây', focus: 'btn-atk',
    keyboard: 'Giữ J để đánh. Dùng Space để lướt hoặc đỡ khi quái áp sát.',
    touch: 'Giữ joystick và bấm nút đánh bằng ngón kia. Kéo nút đánh để ngắm.',
  },
  valve: {
    number: 4, title: 'Mở van buồng phía tây', focus: 'quest-interact',
    keyboard: 'Đến sát van rồi bấm X để mở.',
    touch: 'Đến sát van rồi chạm nút tương tác để mở.',
  },
  report: {
    number: 5, title: 'Quay lại chỗ Tâm', focus: 'quest-interact',
    keyboard: 'Bấm X cạnh Tâm để báo đã mở van và học kỹ năng.',
    touch: 'Chạm nút tương tác cạnh Tâm để báo đã mở van và học kỹ năng.',
  },
  cast: {
    number: 6, title: 'Tung thử kỹ năng',
    keyboard: 'Bấm E hoặc R theo ô kỹ năng đang sáng.',
    touch: 'Chạm ô kỹ năng đang sáng. Bạn vẫn có thể giữ joystick khi ra chiêu.',
  },
  portal: {
    number: 7, title: 'Đi qua cổng tím', focus: 'quest-interact',
    keyboard: 'Theo dấu tím đến cổng rồi bấm X để sang Dãy Xà Lim.',
    touch: 'Theo dấu tím đến cổng rồi chạm nút tương tác để sang Dãy Xà Lim.',
  },
};

export function offerTutorial(chapter, status, campaignStarted, requested = false) {
  return chapter === 1 && (requested || (!status && !campaignStarted));
}

export function tutorialLesson(tour, quest, guards, slot) {
  if (!tour) return null;
  let key;
  if (quest.phase === 'offer') key = tour.walked < 28 ? 'move' : 'meet';
  else if (quest.phase === 'active') key = guards > 0 ? 'fight' : 'valve';
  else if (quest.phase === 'return') key = 'report';
  else key = tour.casted ? 'portal' : 'cast';
  return { key, ...lessons[key], ...(key === 'cast' ? { focus: 'btn-s' + slot } : {}) };
}

export function drawTutorialMarker(ctx, point, camera, tick) {
  if (!point) return;
  const margin = 30;
  const x = Math.max(camera.x + margin, Math.min(camera.x + camera.width - margin, point.x));
  const y = Math.max(camera.y + margin, Math.min(camera.y + camera.height - margin, point.y));
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = '#ffe1a4';
  ctx.strokeStyle = '#171f26';
  ctx.lineWidth = 3;
  if (x !== point.x || y !== point.y) {
    ctx.rotate(Math.atan2(point.y - y, point.x - x));
    ctx.beginPath();
    ctx.moveTo(9, 0); ctx.lineTo(-5, -7); ctx.lineTo(-5, 7); ctx.closePath();
    ctx.stroke(); ctx.fill();
  } else {
    const radius = 23 + (tick ? 4 * Math.sin(tick * .075) : 0);
    ctx.beginPath();
    ctx.ellipse(0, 3, radius, radius * .51, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffdc9e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillRect(-2, -radius - 6, 5, 5);
  }
  ctx.restore();
}
