# 会議の英語耳 (listening episodes)

The channel's current format (owner's yes, 2026-12-26): one long video a week on YouTube. One whole meeting is a story in
30–40 lines. Each line is heard four times (no subtitles → strong words only → slow → full speed + shadowing), then the
whole meeting is replayed without and with subtitles.

- `episodes/<slug>/script.json` — cast, hook, scenes, lines. The hook opens with a one-line listening test on frame 0, then a funny
  mishearing, the reason, an early win, and the promise, in about 30 s. `ph` = hand-written phonemes for connected speech. `*` marks a strong word; `ch` = meaning in heard order;
  `key` / `kana` = the squeezed phrase and how it sounds. Check `kana` against the phonemes Kokoro really uses.
- `build.py` — voices (Kokoro), word timings measured from the audio (PocketSphinx), `build/timeline.json`, `audio.wav`, `chapters.txt`.
- `people.js` cast drawings and lip sync · `player.js` screens · `render.js` frames → mp4 · `thumb.js` thumbnail.

```
pip install kokoro-onnx pocketsphinx soundfile scipy      # models: kokoro-onnx release "model-files-v1.0" (save as kokoro.onnx, voices.bin)
python build.py episodes/meeting-ears --models <dir>
node render.js episodes/meeting-ears/build --stills 2,45,160   # look first
node render.js episodes/meeting-ears/build --out out.mp4       # needs playwright, ffmpeg, fonts-inter, fonts-noto-cjk
node thumb.js episodes/meeting-ears/thumb_a.html episodes/meeting-ears/thumb_a.jpg   # a, b, c = three candidates
```

## Schedule

Made on Thursdays, public on **Sundays 20:00 JST**, after the owner's yes to that video. A late yes moves it to the first 20:00 JST
after it. #2 2027-01-03, #3 01-10, #4 01-17, compilation of #1–4 01-24, then one a week. Views: `stats/latest.json`, rows with kind
`listening`; `first7` = first 7 days, settled once `final` is true.

## Publishing (only after the owner's yes to that video)

`.github/workflows/listening-publish.yml` runs when `publish_request.json` is pushed to a `claude/**` branch or `main`.

1. `publish.md` holds the title and description (`## 題名`, `## 説明文`, with chapters).
2. GitHub refuses files over 100 MB, so split the approved mp4: `split -b 45M -d out.mp4 media/<slug>/long.mp4.part`. Commit and push
   each part to the working branch.
3. Commit `publish_request.json`: `{"slug", "thumb": "thumb_a.jpg", "sha256": "<of the whole mp4>", "tags": [...],
   "publish_at": "2027-01-03T20:00:00+09:00"}`, then push. The video is uploaded private and YouTube makes it public at that time.
   The workflow stops if the hash differs or `publish_at` is missing or less than 15 minutes ahead, and never uploads a slug that is in `published.json`.
4. The run's annotations give the link. Then pull, delete `media/` and `publish_request.json`, and open a pull request. **Squash-merge**
   it, so the video parts never reach `main`.
