const sharp = require('sharp');

async function removeBlackBgFloodFill(inputPath, outputPath) {
  const img = sharp(inputPath).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(width * height);

  // Use typed array queue to avoid JS array memory issues
  const maxSize = width * height * 2;
  const queue = new Int32Array(maxSize);
  let head = 0, tail = 0;

  function enqueue(x, y) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    const r = buf[p], g = buf[p+1], b = buf[p+2];
    if (r > 55 || g > 55 || b > 55) return; // not dark enough = not background
    visited[idx] = 1;
    buf[p+3] = 0;
    queue[tail++] = x;
    queue[tail++] = y;
  }

  // Seed from all 4 edges
  for (let x = 0; x < width; x++) { enqueue(x, 0); enqueue(x, height - 1); }
  for (let y = 0; y < height; y++) { enqueue(0, y); enqueue(width - 1, y); }

  while (head < tail) {
    const x = queue[head++];
    const y = queue[head++];
    enqueue(x+1, y);
    enqueue(x-1, y);
    enqueue(x, y+1);
    enqueue(x, y-1);
  }

  await sharp(buf, { raw: { width, height, channels: 4 } }).png().toFile(outputPath);
  console.log('Done:', outputPath);
}

Promise.all([
  removeBlackBgFloodFill('attached_assets/0_vistora_logo-01_1784895274129.png', 'public/logo-light-clean.png'),
  removeBlackBgFloodFill('attached_assets/0_vistora_logo-02.jpg_1784895281259.jpeg', 'public/logo-dark-clean.png'),
]).then(() => console.log('All done')).catch(console.error);
