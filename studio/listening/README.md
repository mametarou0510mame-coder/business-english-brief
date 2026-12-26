# 会議の英語耳 (listening episodes) — proposal, 2026-12-26

A new format proposed to the owner after the growth review; **not approved for posting yet**. One whole meeting is a story in
30–40 lines. Each line is heard four times (no subtitles → strong words only → slow → full speed + shadowing), then the
whole meeting is replayed without and with subtitles.

- `episodes/<slug>/script.json` — cast, intro, scenes, lines. `*` marks a strong word; `ch` = meaning in heard order;
  `key` / `kana` = the squeezed phrase and how it sounds. Check `kana` against the phonemes Kokoro really uses.
- `build.py` — voices (Kokoro), word timings measured from the audio (PocketSphinx), `build/timeline.json`, `audio.wav`, `chapters.txt`.
- `people.js` cast drawings and lip sync · `player.js` screens · `render.js` frames → mp4 · `thumb.js` thumbnail.

```
pip install kokoro-onnx pocketsphinx soundfile scipy      # models: kokoro-onnx release "model-files-v1.0" (save as kokoro.onnx, voices.bin)
python build.py episodes/meeting-ears --models <dir>
node render.js episodes/meeting-ears/build --stills 2,45,160   # look first
node render.js episodes/meeting-ears/build --out out.mp4       # needs playwright, ffmpeg, fonts-inter, fonts-noto-cjk
node thumb.js episodes/meeting-ears/thumb.html episodes/meeting-ears/thumb.jpg
```
