"""Synthesize the reel voiceover locally with Kokoro (Apache-2.0, offline ONNX).

Each caption chunk in src/vo-plan.json is one TTS clip. Each scene is spoken at
minSpeed (faster only where a fixed window demands it), scenes are laid out
back to back sized to their narration, under maxFrames. Outputs:
  public/assets/voiceover.wav  (48 kHz, 16-bit, mono, speech normalised)
  src/vo-timing.json           (frame-accurate chunk timings for captions and visual hits)

Usage: python scripts/voiceover.py <model_dir>   (model_dir holds kokoro-v1.0.onnx, voices-v1.0.bin)
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
plan = json.loads((ROOT / "src/vo-plan.json").read_text())
model_dir = Path(sys.argv[1])
kokoro = Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))
FPS = plan["fps"]
LEAD = 4 / FPS  # start speaking 4 frames into each scene
TAIL = 6 / FPS  # finish at least 6 frames before the scene boundary
MAX_SPEED = 1.32


def pause_for(chunk):
    if "pauseAfter" in chunk:
        return chunk["pauseAfter"]
    t = chunk["tts"].rstrip()
    return 0.12 if t.endswith(",") else 0.2 if t.endswith(":") else 0.3


def synth(text, speed):
    ph = kokoro.tokenizer.phonemize(text, plan["lang"])
    for a, b in plan.get("phonemeFixes", {}).items():
        ph = ph.replace(a, b)
    audio, sr = kokoro.create(ph, voice=plan["voice"], speed=speed, lang=plan["lang"], is_phonemes=True)
    return audio.astype(np.float32), sr


MIN_SPEED = plan.get("minSpeed", 1.0)
MAX_FRAMES = plan.get("maxFrames", 2400)
END_TITLE = plan.get("endTitleFrames", 60)

timeline = np.zeros(int(MAX_FRAMES / FPS * 24000) + 48000, dtype=np.float32)
out_chunks = []
out_scenes = []
report = []
prev_end = 0.0
scene_from = 0
for scene in plan["scenes"]:
    # Soft start: never before the scene (+LEAD), never on top of the previous line.
    t0 = max(scene_from / FPS + LEAD, prev_end + 0.25)
    fixed = scene.get("fixedLen")
    # A fixed-length scene must fit its window (or its allowed spill, maxEnd).
    limit = (scene_from + scene["maxEnd"]) / FPS - TAIL if fixed and "maxEnd" in scene else (
        (scene_from + fixed) / FPS - TAIL if fixed else None)
    speed = MIN_SPEED
    for _ in range(6):
        clips = [synth(c["tts"], speed) for c in scene["chunks"]]
        pauses = [pause_for(c) for c in scene["chunks"]][:-1] + [0.0]
        speech = sum(len(a) / sr for a, sr in clips)
        if limit is None:
            break
        window = limit - t0
        if speech + sum(pauses) <= window or speed >= MAX_SPEED:
            break
        need = speech + sum(pauses) - window
        squeeze = min(need, sum(pauses) * 0.4)
        pauses = [p * (1 - squeeze / max(sum(pauses), 1e-6)) for p in pauses]
        if speech + sum(pauses) <= window:
            break
        speed = min(MAX_SPEED, speed * (speech / max(window - sum(pauses), 0.5)) * 1.02)
    t = t0
    for c, (audio, sr), p in zip(scene["chunks"], clips, pauses):
        start = int(round(t * sr))
        timeline[start : start + len(audio)] += audio
        dur = len(audio) / sr
        out_chunks.append({
            "id": c["id"], "scene": scene["id"], "text": c["text"], "key": c.get("key"),
            "from": int(round(t * FPS)), "to": int(round((t + dur) * FPS)),
        })
        t += dur + p
    prev_end = t - pauses[-1]
    vo_end = int(round(prev_end * FPS))
    if fixed:
        length = fixed
        assert limit is None or prev_end <= limit + 0.02, f"{scene['id']} overruns its window"
    else:
        length = max(scene.get("minLen", 0), vo_end + scene.get("tail", 20) - scene_from)
        if scene.get("endTitle"):
            length = max(length, vo_end + scene.get("tail", 12) + END_TITLE - scene_from)
    out_scenes.append({"id": scene["id"], "from": scene_from, "to": scene_from + length, "voEnd": vo_end})
    report.append(f"{scene['id']:<11} speed {speed:.2f}  scene {scene_from:5d}-{scene_from + length:5d}  vo {t0*FPS:6.1f}-{vo_end}")
    scene_from += length

TOTAL_FRAMES = scene_from
print("\n".join(report))
assert TOTAL_FRAMES <= MAX_FRAMES, f"reel is {TOTAL_FRAMES} frames, over the {MAX_FRAMES}-frame cap"

# Normalise speech to about -18 dBFS RMS over voiced samples, peak at most -1 dBFS.
voiced = timeline[np.abs(timeline) > 0.01]
rms = float(np.sqrt(np.mean(voiced**2))) if voiced.size else 1.0
gain = min(10 ** (-18 / 20) / rms, 10 ** (-1 / 20) / max(1e-6, float(np.abs(timeline).max())))
timeline = timeline[: int(TOTAL_FRAMES / FPS * 24000)] * gain

assets = ROOT / "public/assets"
assets.mkdir(parents=True, exist_ok=True)
tmp = assets / "voiceover-24k.wav"
sf.write(tmp, timeline, 24000, subtype="FLOAT")
# Two-pass EBU R128 loudness normalisation for social: -14 LUFS, -1.5 dBTP.
probe = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
m = json.loads(probe[probe.rindex("{"): probe.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", f"{ln},aresample=48000:resampler=soxr",
                "-ac", "1", "-c:a", "pcm_s16le", str(assets / "voiceover.wav")], check=True)
tmp.unlink()

(ROOT / "src/vo-timing.json").write_text(json.dumps({"voice": plan["voice"], "fps": FPS, "totalFrames": TOTAL_FRAMES, "endTitleFrames": END_TITLE, "scenes": out_scenes, "chunks": out_chunks}, indent=2) + "\n")
print(f"total {TOTAL_FRAMES} frames = {TOTAL_FRAMES / FPS:.2f} s")
print(f"wrote {assets / 'voiceover.wav'} and src/vo-timing.json ({len(out_chunks)} chunks)")
