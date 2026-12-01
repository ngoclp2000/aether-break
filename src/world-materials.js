const MATERIALS = [
  ['#243238','#35464a','#293a40','#19272d','#577372','stone'],
  ['#312f39','#46404b','#39333f','#23212c','#765750','stone'],
  ['#27362f','#3b4a3c','#303d34','#192820','#6f8156','earth'],
  ['#3f3437','#52424a','#473942','#302830','#7e5956','cobble'],
  ['#313c37','#414c39','#36463b','#202f2c','#667353','earth'],
  ['#232f38','#394953','#2f3e47','#19262e','#627b73','plate'],
];

const styles = [
  ['crystal','rubble','crates','barrels','drain','lantern'],
  ['shelf','crates','shelf','lantern','barrels','rubble'],
  ['pipes','fungus','fungus','rubble','drain','lantern'],
  ['tree','crates','lantern','tree','barrels','rubble'],
  ['willow','barrels','crates','tree','willow','lantern'],
  ['winch','pipes','barrels','drain','rubble','lantern'],
];

export const sceneryFor = act => styles[act];

function random(seed) {
  let state = seed;
  return size => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * size);
  };
}
const cache = new Map();

function paintTile(ctx, colors, seed, paved) {
  const [base, light, middle, dark, accent, material] = colors;
  const pick = random(seed);
  const fill = (x,y,w,h,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
  fill(0,0,32,32,base);
  if (paved || material === 'stone' || material === 'cobble') {
    const height = material === 'cobble' || paved ? 8 : 16;
    const width = paved ? 16 : material === 'cobble' ? 10 : 23;
    for (let y = 0; y < 32; y += height) {
      for (let x = (y / height) % 2 ? -width / 2 : 0; x < 32; x += width) {
        const w = width - 1;
        fill(x,y,w,height-1,pick(3) ? middle : light);
        fill(x+1,y+1,w-2,1,light);
        fill(x+1,y+height-2,w-2,1,dark);
        if (pick(3) === 0) {
          const cx = x + 2 + pick(w - 4), cy = y + 2 + pick(height - 4);
          fill(cx,cy,1,2,dark); fill(cx+1,cy+1,2,1,dark);
        }
      }
    }
  } else if (material === 'plate') {
    for (const x of [0,16]) for (const y of [0,16]) {
      fill(x+1,y+1,14,14,middle);
      fill(x+2,y+2,12,1,light);
      fill(x+3,y+3,1,1,accent);
      fill(x+12,y+12,1,1,dark);
    }
  } else {
    for (let i=0;i<11;i++) {
      const x=pick(32), y=pick(32), w=2+pick(7);
      fill(x,y,w,2,i%4 ? middle : dark);
      fill(x+2,y+2,w-1,1,middle);
      if (i%4 === 0) { fill(x,y-1,2,1,light); fill(x+4,y+2,1,1,accent); }
    }
  }
  for (let i=0;i<18;i++) {
    const x=pick(32), y=pick(32);
    fill(x,y,1+(i%4===0),1,i%2 ? '#d3dbc217' : '#101b2838');
  }
}

function getTiles(act, paved) {
  const key = act + ':' + paved;
  if (!cache.has(key)) {
    const colors = MATERIALS[act];
    cache.set(key, Array.from({length:paved?1:8},(_,i)=>{
      const tiny=document.createElement('canvas');
      tiny.width=tiny.height=32;
      paintTile(tiny.getContext('2d'),colors,47+i*91+act*13,paved);
      const tile=document.createElement('canvas');
      tile.width=tile.height=64;
      const ctx=tile.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(tiny,0,0,64,64);
      return tile;
    }));
  }
  return cache.get(key);
}

export function drawGround(ctx, width, height, act, seed) {
  const tiles = getTiles(act, false);
  const pick = random(seed);
  ctx.imageSmoothingEnabled = false;
  for (let y=0;y<height;y+=64) for(let x=0;x<width;x+=64) ctx.drawImage(tiles[pick(tiles.length)],x,y);
}

export function pavingPattern(ctx, act, fallback) {
  return ctx.createPattern(getTiles(act, true)[0], 'repeat') || fallback;
}
