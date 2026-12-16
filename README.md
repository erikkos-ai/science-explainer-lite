# Science Explainer Lite — free AI skill for animated explainer videos

Ask a question, get a finished animated explainer video, made by your AI on your own computer. Bright flat-vector style: cells, animals, people, molecules, planets and whole worlds that move and act, with voiceover, music and sound. **Free voice, no API key, no paid AI video tool.**

![Demo: how a cut heals](docs/demo.gif)

Get more free skills and the full how-to videos in my community: **https://erikkos.com**

## How to use

1. Download this repo (green **Code** button → **Download ZIP**) and unzip it.
2. Put the folder in your project's skills folder:
   - Claude Code: `.claude/skills/science-explainer-lite/`
   - OpenCode / Antigravity: `.agents/skills/science-explainer-lite/`
3. Open the project in your AI tool and type:

> Use the science explainer skill. Make a 30-second animated explainer about: why do our fingers get wrinkly in water? Show me the beat sheet and the characters before you build anything.

Needs Node 20+, Python 3 and ffmpeg. The AI installs the rest. More ready-to-paste prompts are in `COPY-PASTE.txt`.

## What's inside

![Some of the builders](docs/builders.jpg)

- **Builders** (`engine/`): people, a dozen animal types (dog, bird, fish, elephant, toucan…), cells, viruses, bacteria, DNA, molecules, planets, and 20 background types in 5 lighting moods
- **Two full example stories with source:** how a cut heals (`templates/story_paper_cut.html`) and how toucans plant forests (`templates/story_acting.html`)
- **Style, motion and design guides** (`references/`) the AI follows: no outlines, soft shading, acting with anticipation and follow-through, camera moves instead of hard cuts
- **A quality check** (`tools/check.py`) that fails a video if it's too slow, holds too long or is too loud
- **Sound:** free voice with `edge-tts`, or ElevenLabs if you have a key

![Demo: toucans plant forests](docs/demo2.gif)

## Licence

MIT. Make your own stories and characters with it. Copy the craft, never someone else's content.

---

Made by Erik Kos. Want the step-by-step videos and the rest of my AI video skills? Join the community: **https://erikkos.com**
