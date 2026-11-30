"""Generate the Kannada male voiceover + word timings for the Reel.

Voice: AI4Bharat Indic-TTS (https://github.com/AI4Bharat/Indic-TTS),
Kannada FastPitch + HiFi-GAN, speaker "male". This is the house voice:
use it for every Reel.

Reads BEATS / VOICE from src/beats.ts and writes:
  public/vo.mp3              60 s voiceover, each line placed at its beat start
  src/vo-words.generated.ts  per-word start/end times (seconds) for captions

Usage (see README "Voiceover"):
  KN_MODEL_DIR=/path/to/kn  python scripts/make_vo.py
KN_MODEL_DIR is the unzipped kn.zip from the Indic-TTS v1-checkpoints-release
(it contains fastpitch/ and hifigan/).
"""

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from TTS.utils.synthesizer import Synthesizer

ROOT = Path(__file__).resolve().parent.parent
MODEL_DIR = Path(os.environ.get("KN_MODEL_DIR", ROOT / "models" / "kn"))


def load_beats():
    js = "import('./src/beats.ts').then(m=>console.log(JSON.stringify({BEATS:m.BEATS,VOICE:m.VOICE,D:m.DURATION_SECONDS})))"
    out = subprocess.check_output(["node", "--no-warnings", "-e", js], cwd=ROOT)
    return json.loads(out)


def split_sentences(text):
    parts = re.split(r"(?<=[.?!])\s+", text.strip())
    return [p for p in parts if p]


def synth_sentence(syn, text, speaker_id):
    """Return (wav float32, per-word [(word, start, end)]) for one sentence."""
    model = syn.tts_model
    tok = model.tokenizer
    cleaned = tok.text_cleaner(text, lang=None) if tok.text_cleaner else text
    ids = tok.text_to_ids(text)
    # keep only characters the tokenizer actually encoded (1 id per char here)
    kept = []
    for c in cleaned:
        try:
            tok.characters.char_to_id(c)
            kept.append(c)
        except KeyError:
            pass
    assert len(kept) == len(ids), (len(kept), len(ids), text)

    x = torch.LongTensor(ids).unsqueeze(0)
    out = model.inference(x, aux_input={"speaker_ids": torch.LongTensor([speaker_id])})
    mel = out["model_outputs"][0].detach().cpu().numpy()  # [T, C]
    # frames per input char from the alignment matrix
    attn = out["alignments"][0].detach().cpu().numpy()
    dur = attn.sum(axis=0) if attn.shape[1] == len(ids) else attn.sum(axis=1)

    ap = model.ap
    voc_in = syn.vocoder_ap.normalize(ap.denormalize(mel.T))
    voc_in = torch.tensor(voc_in).unsqueeze(0)
    wav = syn.vocoder_model.inference(voc_in).squeeze().detach().cpu().numpy().astype(np.float32)

    sec_per_frame = len(wav) / max(dur.sum(), 1) / syn.output_sample_rate
    words, t, cur, cur_start = [], 0.0, "", None
    for c, d in zip(kept, dur):
        if c == " ":
            if cur:
                words.append([cur, cur_start, t])
            cur, cur_start = "", None
        else:
            if cur_start is None:
                cur_start = t
            cur += c
        t += d * sec_per_frame
    if cur:
        words.append([cur, cur_start, t])
    return wav, words


def atempo(wav, sr, factor):
    if abs(factor - 1) < 1e-3:
        return wav
    with tempfile.TemporaryDirectory() as td:
        a, b = Path(td, "a.wav"), Path(td, "b.wav")
        sf.write(a, wav, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-filter:a", f"atempo={factor:.4f}", b], check=True)
        out, _ = sf.read(b, dtype="float32")
    return out


def main():
    data = load_beats()
    beats, voice, total = data["BEATS"], data["VOICE"], data["D"]
    fp, hg = MODEL_DIR / "fastpitch", MODEL_DIR / "hifigan"
    if not fp.exists():
        sys.exit(f"Model not found in {MODEL_DIR}. Set KN_MODEL_DIR (see README).")
    # the released config points speakers_file at a training-time path; patch it
    cfg = json.loads((fp / "config.json").read_text(encoding="utf-8"))
    cfg["speakers_file"] = str(fp / "speakers.pth")
    cfg.setdefault("model_args", {})["speakers_file"] = str(fp / "speakers.pth")
    patched = Path(tempfile.mkdtemp()) / "config.json"
    patched.write_text(json.dumps(cfg), encoding="utf-8")
    syn = Synthesizer(
        tts_checkpoint=str(fp / "best_model.pth"),
        tts_config_path=str(patched),
        tts_speakers_file=str(fp / "speakers.pth"),
        vocoder_checkpoint=str(hg / "best_model.pth"),
        vocoder_config=str(hg / "config.json"),
        use_cuda=False,
    )
    sr = syn.output_sample_rate
    syn.tts_model.length_scale = float(voice.get("lengthScale", 1.0))
    speakers = syn.tts_model.speaker_manager.name_to_id
    speaker_id = speakers[voice["speaker"]]
    print(f"voice: {voice['engine']} / {voice['language']} / {voice['speaker']} (id {speaker_id}) @ {sr} Hz")

    master = np.zeros(int(total * sr), dtype=np.float32)
    all_words = []
    for b in beats:
        pieces, words, t = [], [], 0.0
        pause = np.zeros(int(voice["sentencePauseSeconds"] * sr), dtype=np.float32)
        for i, s in enumerate(split_sentences(b["voKn"])):
            if i:
                pieces.append(pause)
                t += len(pause) / sr
            wav, ws = synth_sentence(syn, s, speaker_id)
            words += [[w, a + t, e + t] for w, a, e in ws]
            pieces.append(wav)
            t += len(wav) / sr
        line = np.concatenate(pieces)
        slot = (b["end"] - b["start"]) - voice["tailSeconds"]
        natural = len(line) / sr
        factor = max(1.0, natural / slot)
        if factor > voice["maxTempo"]:
            print(f"  ! {b['id']}: line is {natural:.2f}s for a {slot:.2f}s slot "
                  f"(needs x{factor:.2f}); capped at x{voice['maxTempo']} — shorten voKn")
            factor = voice["maxTempo"]
        line = atempo(line, sr, factor)
        start = int(b["start"] * sr)
        end = min(len(master), start + len(line))
        master[start:end] += line[: end - start]
        for w, a, e in words:
            all_words.append({"beat": b["id"], "word": w,
                              "start": round(float(b["start"] + a / factor), 3),
                              "end": round(float(b["start"] + e / factor), 3)})
        print(f"  {b['id']:7s} {natural:5.2f}s -> {len(line)/sr:5.2f}s (x{factor:.2f}) in {slot+voice['tailSeconds']:.0f}s beat")

    peak = np.abs(master).max() or 1
    master = master / peak * 0.89  # ~ -1 dBFS
    wav_path = ROOT / "public" / "vo.wav"
    sf.write(wav_path, master, sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav_path, "-ar", "44100", "-ac", "1",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-b:a", "160k", ROOT / "public" / "vo.mp3"], check=True)
    wav_path.unlink()

    ts = ("// AUTO-GENERATED by scripts/make_vo.py — do not edit by hand.\n"
          f"// Voice: {voice['engine']} · {voice['language']} · {voice['speaker']}\n"
          "export type VoWord = {beat: string; word: string; start: number; end: number};\n"
          f"export const VO_WORDS: VoWord[] = {json.dumps(all_words, ensure_ascii=False, indent=1)};\n")
    (ROOT / "src" / "vo-words.generated.ts").write_text(ts, encoding="utf-8")
    print(f"wrote public/vo.mp3 and src/vo-words.generated.ts ({len(all_words)} words)")


if __name__ == "__main__":
    main()
