const attacks = {
  charge: ['đòn lao', 'Né ngang khi vệt báo hướng hiện ra.'],
  shot: ['đạn bắn thẳng', 'Di chuyển ngang khỏi đường đạn.'],
  volley: ['loạt đạn', 'Né sang khoảng hở giữa các luồng đạn.'],
  slam: ['cú đập đất', 'Ra ngoài vòng báo trước khi đòn rơi.'],
  cross: ['làn chấn động', 'Đứng chéo giữa hai làn.'],
  hook: ['móc kéo', 'Rời khỏi vệt thẳng của móc.'],
  pool: ['vũng độc', 'Rời vùng độc trước khi quay lại đánh.'],
  bomb: ['vụ nổ', 'Rời khỏi vòng báo trên sàn.'],
  echo: ['vụ nổ dội', 'Để ý cả vùng nét đứt nổ sau.'],
  burrow: ['cú trồi đất', 'Di chuyển ra ngoài vòng trồi.'],
  ring: ['sóng vòng', 'Né vào tâm hoặc ra ngoài vòng.'],
  lanes: ['làn chấn động', 'Đứng vào khoảng trống giữa các làn.'],
  sweep: ['đòn quét', 'Lùi khỏi cung báo hoặc vòng ra sau.'],
};

export function defeatFeedback(hit) {
  if (!hit) return '';
  const [name, hint] = attacks[hit.style] ?? attacks.sweep;
  const timing = hit.evadeCooling && hit.style === 'charge' ? ' khi lướt còn hồi' : '';
  return `Trúng ${name}${timing}. ${hint}`;
}
