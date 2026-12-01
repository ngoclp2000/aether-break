export function isPhone({ userAgent = '', mobile = false, coarse = false, shortEdge = Infinity } = {}) {
  if (mobile || /iPhone|iPod|Windows Phone|Android.*Mobile/i.test(userAgent)) return true;
  return coarse && shortEdge > 0 && shortEdge <= 620;
}

// Match the frame's aspect ratio in world units, even when the trial arena is narrower.
export function landscapeView(width, height, bounds, fallback) {
  if (!width || !height) return fallback;
  const ratio = width / height;
  const worldHeight = Math.min(430, height * 1.12, bounds.height, bounds.width / ratio);
  return { width: Math.min(bounds.width, Math.round(worldHeight * ratio)), height: Math.round(worldHeight) };
}
