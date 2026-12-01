export const SCENERY = {};
export const LOADED_ACTORS = new Set();
export const HERO_POSES = {};
export const FORGE_FRAMES = {};

const root = (import.meta.env?.BASE_URL ?? './') + 'art/';

function atlasImage(group) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = root + group + '.webp';
  });
}

async function loadAtlas(group, apply) {
  const response = await fetch(root + group + '.json');
  if (!response.ok) throw new Error('Missing art atlas ' + group);
  const [image, frames] = await Promise.all([atlasImage(group), response.json()]);
  for (const [key, [x, y, width, height]] of Object.entries(frames)) {
    const frame = document.createElement('canvas');
    frame.width = width;
    frame.height = height;
    frame.getContext('2d').drawImage(image, x, y, width, height, 0, 0, width, height);
    apply(key, frame);
  }
}

export function loadGameArt(sprites, thumbnails) {
  if (typeof Image === 'undefined') return;
  const actor = (key, frame) => {
    sprites[key] = frame;
    thumbnails[key] = frame.toDataURL();
    LOADED_ACTORS.add(key);
  };
  const scenery = (key, frame) => { SCENERY[key] = frame; };
  return Promise.allSettled([
    loadAtlas('heroes', actor),
    loadAtlas('foes', actor),
    loadAtlas('residents', actor),
    loadAtlas('extras', (key, frame) => {
      if (key.startsWith('m_')) actor(key, frame);
      else SCENERY[key] = frame;
    }),
    ...['props', 'utility', 'district'].map(group => loadAtlas(group, scenery)),
    loadAtlas('forge-combat', (key, frame) => { FORGE_FRAMES[key] = frame; }),
  ]);
}

export function loadHeroPoses(heroes) {
  if (typeof Image === 'undefined') return;
  return Promise.allSettled(heroes.map(({ id, spr }) => loadAtlas(`walk-${id}`, (key, frame) => {
    HERO_POSES[spr] ??= {};
    HERO_POSES[spr][key] = frame;
  })));
}
