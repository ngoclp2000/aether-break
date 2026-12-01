const clips = import.meta.glob('./narration/*.mp3', { eager: true, query: '?url', import: 'default' });
let player;

export function hasNarration(id) {
  if (!id || !clips[`./narration/${id}.mp3`] || typeof Audio !== 'function') return false;
  player ??= new Audio();
  return Boolean(player.canPlayType('audio/mpeg'));
}

export function stopNarration() {
  if (!player?.src) return;
  player.pause();
  if (player.currentTime) player.currentTime = 0;
}

export function playNarration(id) {
  if (!hasNarration(id)) return;
  stopNarration();
  const next = clips[`./narration/${id}.mp3`];
  if (player.getAttribute('src') !== next) player.src = next;
  player.play()?.catch(() => {}); // Subtitles remain available when playback is blocked.
}
