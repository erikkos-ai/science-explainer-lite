# mix.py: voice lines + ducked music + sound effects -> one mix at about -14 LUFS, muxed onto the silent render.
#   python3 mix.py mix.json silent.mp4 out.mp4
# mix.json: {"duration": 36.4, "dir": "audio",
#            "warp": [[0,0],[1.0,0.92], ...],          # optional: [real_time, visual_time] pairs, same as WARP in the page
#            "music": {"file": "music.mp3", "volume": 0.55},
#            "voice": [["vo_l1.mp3", 1.05], ...],      # [file, start in real seconds]
#            "sfx":   [["sfx_gulp.mp3", 19.92, 0.85, "v"], ...]}  # [file, time, volume, "v" = time is visual time]
import json, sys, subprocess
cfg, silent, outp = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
D, A, W = cfg["duration"], cfg.get("dir", "audio").rstrip("/") + "/", cfg.get("warp")
def real(v):
    if not W: return v
    for i in range(1, len(W)):
        if v <= W[i][1]: (r0, v0), (r1, v1) = W[i - 1], W[i]; return r0 + (r1 - r0) * (v - v0) / (v1 - v0)
    return W[-1][0]
ins = ["-i", A + cfg["music"]["file"]]; f = [f"[0:a]aresample=48000,atrim=0:{D},afade=t=in:d=0.3,afade=t=out:st={D - 1.5}:d=1.5,volume={cfg['music'].get('volume', 0.55)},apad=whole_dur={D}[m]"]
k, vl, sl = 1, [], []
for fn, st in cfg.get("voice", []):
    ins += ["-i", A + fn]; d = int(st * 1000); f.append(f"[{k}:a]aresample=48000,adelay={d}|{d}[v{k}]"); vl.append(f"[v{k}]"); k += 1
for e in cfg.get("sfx", []):
    fn, t, vol = e[0], e[1], e[2]; t = real(t) if len(e) > 3 and e[3] == "v" else t; d = int(t * 1000)
    ins += ["-i", A + fn]; f.append(f"[{k}:a]aresample=48000,volume={vol},adelay={d}|{d}[s{k}]"); sl.append(f"[s{k}]"); k += 1
if vl: f.append("".join(vl) + f"amix=inputs={len(vl)}:normalize=0:duration=longest,volume=1.6,apad=whole_dur={D},asplit=2[vo][sc]")
if sl: f.append("".join(sl) + f"amix=inputs={len(sl)}:normalize=0:duration=longest,apad=whole_dur={D}[fx]")
parts = "[md]" if vl else "[m]"
if vl: f.append("[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[md]")
ins_n = 1 + bool(vl) + bool(sl); f.append(parts + ("[vo]" if vl else "") + ("[fx]" if sl else "") + f"amix=inputs={ins_n}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14.5:TP=-2:LRA=11,alimiter=limit=0.88:level=false,apad=whole_dur={D},atrim=0:{D}[out]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + ins + ["-filter_complex", ";".join(f), "-map", "[out]", "-ar", "48000", "mix.wav"], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", "mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", outp], check=True)
r = subprocess.run(["ffmpeg", "-i", outp, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("loudness:", [l.strip() for l in r.splitlines() if l.strip().startswith(("I:", "Peak:"))][-2:])
