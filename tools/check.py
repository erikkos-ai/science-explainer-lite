#!/usr/bin/env python3
"""Hard gate before you hand over a video. Fails (exit 1) when a rule is broken.

    python3 SKILL/tools/check.py final.mp4 [--out checkdir]

Checks:
  1. PACE: at least 0.8 picture changes per second on average (the examples run 1.0-1.3; a "slide" video 0.4).
  2. HOLD: no single picture (incl. the end card) for more than 6 s, even with small motion on it.
  3. LOUDNESS: integrated loudness -15.5 .. -12.5 LUFS, true peak <= -1 dB.
  Calibrated on examples/ (both pass) and on a slide-like free-model run (fails pace and hold).
It also writes checkdir/sheet.jpg (a frame every 1.5 s with timestamps). Open it and judge it next to
examples/paper_cut_story.mp4 before you call anything done. A pass here is the minimum, not the bar.
"""
import json, subprocess, sys, pathlib, re
import numpy as np

W, H, FPS = 18, 32, 10    # tiny colour frames: small motion (bubbles, bobbing) does not count as a change
HOLD_MAX = 6.0            # seconds on one picture
BEAT_DIFF = 20.0          # mean abs RGB change vs the frame that opened the beat = a new picture
PACE_MIN = 0.8            # picture changes per second


def frames(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H}:flags=area,format=rgb24",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)


def holds(fr):
    """Split into beats: a beat ends when the picture differs enough from the beat's first frame."""
    beats, start = [], 0
    for i in range(1, len(fr)):
        if np.abs(fr[i] - fr[start]).mean() > BEAT_DIFF:
            beats.append((start / FPS, i / FPS)); start = i
    beats.append((start / FPS, len(fr) / FPS))
    return beats


def loud(path):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summ = err[err.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", summ); p = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ)
    return (float(i.group(1)) if i else None), (float(p.group(1)) if p else None)


def main():
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    path = a[0]; out = pathlib.Path(a[a.index("--out") + 1] if "--out" in a else pathlib.Path(path).with_suffix("").as_posix() + "_check")
    out.mkdir(parents=True, exist_ok=True)
    fails = []
    fr = frames(path); beats = holds(fr)
    long_ = [(round(s, 1), round(e, 1)) for s, e in beats if e - s > HOLD_MAX]
    if long_: fails.append(f"HOLD: one picture for >{HOLD_MAX}s at {long_} -> add a new shot, an action or a reveal")
    pace = len(beats) / (len(fr) / FPS)
    if pace < PACE_MIN: fails.append(f"PACE: {pace:.2f} changes/s (min {PACE_MIN}) -> more beats: a visual change every 1.5-3 s")
    I, P = loud(path)
    if I is None: fails.append("LOUDNESS: no audio track")
    else:
        if not -15.5 <= I <= -12.5: fails.append(f"LOUDNESS: {I} LUFS -> mix to about -14 (raise the voice, not the music)")
        if P is not None and P > -1.0: fails.append(f"PEAK: {P} dBFS -> limit to -1.5")
    subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf",
                    "fps=1/1.5,scale=270:-1,drawtext=text='%{pts\\:flt}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black,tile=8x6",
                    "-frames:v", "1", "-y", str(out / "sheet.jpg")], check=False)
    rep = dict(file=path, changes=len(beats), pace=round(pace, 2), longest=round(max(e - s for s, e in beats), 1), lufs=I, peak=P, fails=fails,
               sheet=str(out / "sheet.jpg"))
    (out / "check.json").write_text(json.dumps(rep, indent=2))
    print(json.dumps(rep, indent=2))
    print("FAIL" if fails else "PASS (minimum only: now judge sheet.jpg next to the example)")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
