// Rend scene.html image par image et assemble la vidéo avec ffmpeg.
// Usage : node render.js musique.wav sortie.mp4   |   node render.js --preview dossier t1 t2 ...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const FPS = 30, DUR = 54;

(async () => {
  const args = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.join(__dirname, 'scene.html'));
  await p.evaluate(() => window.ready);
  await p.waitForTimeout(500);

  if (args[0] === '--preview') {
    for (const t of args.slice(2)) {
      await p.evaluate((t) => window.seek(t), +t);
      await p.screenshot({ path: path.join(args[1], `t${t}.jpg`), type: 'jpeg', quality: 80 });
    }
    return b.close();
  }

  const [wav, out] = args;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = FPS * DUR;
  for (let i = 0; i < total; i++) {
    await p.evaluate((t) => window.seek(t), i / FPS);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`${i}/${total}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await b.close();
  console.log('ok', out);
})();
