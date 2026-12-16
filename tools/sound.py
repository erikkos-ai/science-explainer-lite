# sound.py: make music, sound effects and voice lines with ElevenLabs from one plan file.
#   python3 sound.py plan.json [out_dir]
# plan.json: {"music": {"prompt": "...", "seconds": 37},
#             "sfx": {"gulp": ["a big cartoon gulp", 0.9], ...},
#             "voice": {"voice_id": "...", "model_id": "eleven_v3", "lines": {"l1": "First line.", ...}}}
# Key: ELEVENLABS_API_KEY from the environment or a .env file in this folder or any parent. Never printed.
import json, sys, os, base64, pathlib, urllib.request
from concurrent.futures import ThreadPoolExecutor
plan = json.load(open(sys.argv[1])); out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "audio"); out.mkdir(parents=True, exist_ok=True)
def find_key():
    if os.environ.get("ELEVENLABS_API_KEY"): return os.environ["ELEVENLABS_API_KEY"]
    for d in [pathlib.Path.cwd(), *pathlib.Path.cwd().parents]:
        f = d / ".env"
        if f.exists():
            for l in open(f):
                if l.startswith("ELEVENLABS_API_KEY="): return l.split("=", 1)[1].strip().strip('"')
    sys.exit("No ELEVENLABS_API_KEY found (environment or .env).")
key = find_key()
def post(url, body):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    return urllib.request.urlopen(req, timeout=900).read()
jobs = []
if "music" in plan:
    m = plan["music"]; jobs.append(("music", lambda: open(out / "music.mp3", "wb").write(post("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
        {"prompt": m["prompt"], "music_length_ms": int(m["seconds"] * 1000), "force_instrumental": True}))))
for n, (text, d) in plan.get("sfx", {}).items():
    jobs.append((f"sfx_{n}", lambda n=n, text=text, d=d: open(out / f"sfx_{n}.mp3", "wb").write(post("https://api.elevenlabs.io/v1/sound-generation",
        {"text": text, "duration_seconds": d, "prompt_influence": 0.6}))))
v = plan.get("voice")
for n, text in (v or {}).get("lines", {}).items():
    def say(n=n, text=text):
        d = json.loads(post(f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_192",
                            {"text": text, "model_id": v.get("model_id", "eleven_v3")}))
        open(out / f"vo_{n}.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
        a = d.get("normalized_alignment") or d["alignment"]; return round(a["character_end_times_seconds"][-1], 2)
    jobs.append((f"vo_{n}", say))
with ThreadPoolExecutor(5) as ex:
    for (name, _), r in zip(jobs, ex.map(lambda j: j[1](), jobs)):
        print(f"{name}: {r:.2f} s" if name.startswith("vo_") else f"{name}: ok")
