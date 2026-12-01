export function deviceLayout({
  userAgent = '', platform = '', touchPoints = 0, mobile = false, coarse = false, shortEdge = Infinity,
} = {}) {
  // iPadOS Safari can identify as a Mac even when the primary pointer is a trackpad.
  const desktopIPad = touchPoints > 1 && (platform === 'MacIntel' || /Macintosh/i.test(userAgent));
  const androidTablet = /Android/i.test(userAgent) && !mobile && !/Mobile/i.test(userAgent);
  if (/iPad/i.test(userAgent) || desktopIPad || androidTablet) return 'tablet';
  if (mobile || /iPhone|iPod|Windows Phone|Android.*Mobile/i.test(userAgent) ||
      coarse && shortEdge > 0 && shortEdge <= 620) return 'phone';
  return 'desktop';
}

// Match the frame's aspect ratio in world units, even when the trial arena is narrower.
export function fitViewportView(width, height, bounds, fallback, heightLimit = 430) {
  if (!width || !height) return fallback;
  const ratio = width / height;
  const worldHeight = Math.min(heightLimit, height * 1.12, bounds.height, bounds.width / ratio);
  return { width: Math.min(bounds.width, Math.round(worldHeight * ratio)), height: Math.round(worldHeight) };
}
