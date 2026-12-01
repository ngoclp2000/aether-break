import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => {
  if (command !== 'build') return {};
  const source = fileURLToPath(new URL('./public/art', import.meta.url));
  const hash = createHash('sha256');
  for (const name of readdirSync(source).sort()) {
    const contents = readFileSync(join(source, name));
    hash.update(JSON.stringify([name, contents.length]));
    hash.update(contents);
  }
  const folder = `art-${hash.digest('hex').slice(0, 16)}`;
  return {
    define: { __AETHER_ART_FOLDER__: JSON.stringify(folder) },
    plugins: [{
      name: 'version-sprite-atlases',
      writeBundle({ dir }) {
        // Keep each atlas and its frame coordinates together across cached releases.
        renameSync(join(dir, 'art'), join(dir, folder));
      },
    }],
  };
});
