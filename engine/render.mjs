// render.mjs: frame-exact HTML -> MP4.
// The page must define `window.seek(t)` (seconds; may return a Promise) and may set
// `window.DURATION` (seconds). Each frame: seek(t) -> screenshot -> piped into ffmpeg.
//
//   node render.mjs demos/threejs.html out/threejs.mp4 [--fps=30] [--dur=8] [--w=1920] [--h=1080] [--still=2.5]
//
// --still=<t> writes a single PNG at time t instead of a video (for quick checks / thumbnails).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const [, , inFile, outFile, ...rest] = process.argv;
if (!inFile || !outFile) { console.error('usage: node render.mjs <page.html> <out.mp4|out.png> [--fps=30 --dur=8 --w=1920 --h=1080 --still=t]'); process.exit(1); }
const opt = Object.fromEntries(rest.map(a => a.replace(/^--/, '').split('=')));
const fps = +(opt.fps ?? 30), W = +(opt.w ?? 1920), H = +(opt.h ?? 1080);
mkdirSync(dirname(resolve(outFile)), { recursive: true });

const browser = await chromium.launch({
  args: ['--allow-file-access-from-files', '--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[page error]', e.message));
await page.goto('file://' + resolve(inFile));
await page.waitForFunction(() => typeof window.seek === 'function', null, { timeout: 60000 });
const dur = +(opt.dur ?? (await page.evaluate(() => window.DURATION)) ?? 8);

if (opt.still !== undefined) {
  await page.evaluate(t => window.seek(t), +opt.still);
  await page.screenshot({ path: outFile });
  console.log('still ->', outFile);
  await browser.close(); process.exit(0);
}

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
const frames = Math.round(dur * fps), t0 = Date.now();
for (let i = 0; i < frames; i++) {
  await page.evaluate(t => window.seek(t), i / fps);
  const buf = await page.screenshot({ type: 'png' });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % fps === 0) process.stdout.write(`\r${outFile}: ${i}/${frames} frames`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
console.log(`\r${outFile}: ${frames} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
