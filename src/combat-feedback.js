const voices = {
  hit: ['triangle', 170, 78, .075, .13],
  block: ['square', 560, 320, .075, .06],
  break: ['triangle', 780, 180, .18, .17],
};

let audio;
let nextSound = 0;
let lastSound;

export function primeCombatAudio() {
  try {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    audio ??= new Audio();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}

export function playCombatSound(kind) {
  if (audio?.state !== 'running') return;
  const now = audio.currentTime;
  if (now < nextSound && (kind !== 'break' || lastSound === 'break')) return;
  const [wave, start, end, duration, volume] = voices[kind];
  nextSound = now + .075;
  lastSound = kind;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(start, now);
  oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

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
