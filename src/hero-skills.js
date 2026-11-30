export const SIGNATURES = {
  kael: { title: 'Phá Tuyến', type: 'ult', color: '#ff9b65', windup: 20, radius: 174, damage: 155, hint: 'Phá thế khiên bằng nhát chém diện rộng.' },
  vex: { title: 'Xuyên Bóng', type: 'shadow', color: '#cba4ff', windup: 9, radius: 105, damage: 144, hint: 'Lướt xuyên đội hình rồi chém ở điểm đến.' },
  lyra: { title: 'Bão Dẫn Mạch', type: 'storm', color: '#a0eaff', windup: 24, radius: 155, damage: 86, hint: 'Sét đánh hai nhịp. Nhịp đầu làm chậm địch.' },
  nera: { title: 'Triều Ngược', type: 'tide', color: '#6af4cc', windup: 17, radius: 160, damage: 80, hint: 'Kéo quái vào tâm rồi đánh nhịp sóng thứ hai.' },
  iona: { title: 'Mưa Tên', type: 'barrage', color: '#ffc97b', windup: 13, radius: 76, damage: 48, hint: 'Hai loạt tên tỏa hình quạt. Mỗi mũi xuyên mục tiêu.' },
  soren: { title: 'Thành Lũy', type: 'bulwark', color: '#afc8ff', windup: 17, radius: 118, damage: 108, hint: 'Đập đất phá khiên và tạo lá chắn hấp thụ sát thương.' },
};

export function burstParticles(origin, count, color, radius, tick) {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * Math.PI * 2 / count + tick * .06;
    const speed = 1.2 + (i % 4) * .62;
    return { x: origin.x + Math.cos(angle) * radius, y: origin.y + Math.sin(angle) * radius,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color,
      life: 16 + i % 6 * 3, size: i % 3 ? 3 : 5 };
  });
}
