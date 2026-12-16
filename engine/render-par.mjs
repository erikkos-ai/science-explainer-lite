// render-par.mjs: same contract as render.mjs (page defines window.seek(t) and window.DURATION), but splits the frames across
// N browser pages that render at the same time, each into its own segment, then joins the segments without re-encoding.
//   node render-par.mjs <page.html?query> <out.mp4> [--fps=30 --dur=8 --w=1920 --h=1080 --workers=6]
// Pages must be deterministic per frame (seek(t) draws the frame for t no matter what was drawn before). --still is not
// supported here; use render.mjs for stills.
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';

const [, , inFile, outFile, ...rest] = process.argv;
const opt = Object.fromEntries(rest.map(a => a.replace(/^--/, '').split('=')));
const fps = +(opt.fps ?? 30), W = +(opt.w ?? 1920), H = +(opt.h ?? 1080);
const N = +(opt.workers ?? Math.max(2, Math.min(8, os.cpus().length - 2)));
const out = resolve(outFile); mkdirSync(dirname(out), { recursive: true });
const [file, query] = inFile.split('?'); const url = 'file://' + resolve(file) + (query ? '?' + query : '');

const ARGS = ['--allow-file-access-from-files', '--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio'];
const browsers = [];   // one browser per worker: pages inside one browser take screenshots one at a time
const open = async () => { const b = await chromium.launch({ args: ARGS }); browsers.push(b); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.error('[page error]', e.message));
  await p.goto(url); await p.waitForFunction(() => typeof window.seek === 'function', null, { timeout: 60000 }); return p; };
const first = await open();
const dur = +(opt.dur ?? (await first.evaluate(() => window.DURATION)) ?? 8);
const frames = Math.round(dur * fps), n = Math.min(N, Math.max(1, Math.ceil(frames / 30)));
const per = Math.ceil(frames / n), tmp = out + '.parts'; mkdirSync(tmp, { recursive: true });
const t0 = Date.now();

async function worker(k, page) {
  const a = k * per, b = Math.min(frames, a + per); if (a >= b) return null;
  const seg = `${tmp}/s${String(k).padStart(2, '0')}.mp4`;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'medium', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) {
    await page.evaluate(t => window.seek(t), i / fps);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); return seg;
}
const pages = [first, ...(await Promise.all(Array.from({ length: n - 1 }, open)))];
const segs = (await Promise.all(pages.map((p, k) => worker(k, p)))).filter(Boolean);
await Promise.all(browsers.map(b => b.close()));
writeFileSync(`${tmp}/list.txt`, segs.map(s => `file '${s}'`).join('\n'));
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${tmp}/list.txt`, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
console.log(`${outFile}: ${frames} frames, ${n} workers, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
process.exit(r.status || 0);
