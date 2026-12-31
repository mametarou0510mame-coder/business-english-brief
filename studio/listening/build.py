"""BEB listening episodes: script.json -> voices (Kokoro) + word timings (PocketSphinx) -> timeline.json + audio.wav

usage: python build.py episodes/<slug> --models <dir with kokoro.onnx and voices.bin>
needs: kokoro-onnx, pocketsphinx, soundfile, scipy. Word timings are measured from the voice, not guessed.
"""
import argparse, concurrent.futures as cf, hashlib, json, os, re
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

SR, FPS = 24000, 24
SLOW = 0.74
_K = None


def words_of(line):
    """'*Hi, tell ~her' -> [{'t': 'Hi,', 's': 1}, {'t': 'tell', 's': 0}, {'t': 'her', 's': 0, 'h': 1}]   * strong, ~ silent h"""
    return [dict({"t": w.lstrip("*~"), "s": int(w.startswith("*"))}, **({"h": 1} if "~" in w else {})) for w in line.split()]


def norm(w):
    return re.sub(r"[^a-z']", "", w.lower().replace("’", "'").replace("thirty-six", "thirtysix"))


def align(a, text):
    from pocketsphinx import Decoder
    ws = [norm(w) for w in text.split()]
    d = Decoder(samprate=16000, loglevel="FATAL")
    for w, ph in {"haru": "HH AA R UW", "thirtysix": "TH ER D IY S IH K S", "it'd": "IH D AH D"}.items():
        if d.lookup_word(w) is None:
            d.add_word(w, ph)
    missing = [w for w in ws if d.lookup_word(w) is None]
    if missing:
        raise SystemExit(f"not in dictionary: {missing}")
    x = np.concatenate([np.zeros(3200), resample_poly(a, 2, 3), np.zeros(3200)])
    d.set_align_text(" ".join(ws))
    d.start_utt(); d.process_raw((x * 30000).clip(-32767, 32767).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
    seg = [(s.word.split("(")[0], s.start_frame / 100 - .2, (s.end_frame + 1) / 100 - .2) for s in d.seg()]
    seg = [s for s in seg if not s[0].startswith("<") and not s[0].startswith("[")]
    if [s[0] for s in seg] != ws:
        raise ValueError(f"alignment mismatch: {text} -> {seg}")
    return [[round(max(0, b), 3), round(min(len(a) / SR, e), 3)] for _, b, e in seg]


def synth(job):
    global _K
    text, voice, lang, speed, ph, models, cache = job
    key = hashlib.sha1(json.dumps([text, voice, lang, speed] + ([ph] if ph else [])).encode()).hexdigest()[:16]
    p = os.path.join(cache, key)
    if not os.path.exists(p + ".json"):
        if _K is None:
            import onnxruntime as ort
            from kokoro_onnx import Kokoro
            o = ort.SessionOptions(); o.intra_op_num_threads = 1
            _K = Kokoro.from_session(ort.InferenceSession(os.path.join(models, "kokoro.onnx"), o, providers=["CPUExecutionProvider"]),
                                     os.path.join(models, "voices.bin"))
        a, _ = _K.create(ph or text, voice=voice, speed=speed, lang=lang, is_phonemes=bool(ph))  # ph: hand-written connected speech
        nz = np.where(np.abs(a) > 0.006)[0]
        a = a[max(0, nz[0] - 480): nz[-1] + 1400].astype(np.float32)
        a *= 0.1 / np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2))
        a = np.tanh(a * 1.1) / 1.1
        fade = np.linspace(1, 0, 600); a[-600:] *= fade
        sf.write(p + ".wav", a, SR)
        json.dump(align(a, text), open(p + ".json", "w"))
    return p


def env(a):
    n = SR // FPS
    r = np.sqrt([np.mean(a[i:i + n] ** 2) for i in range(0, len(a), n)])
    return [round(float(min(1, v / 0.17)), 2) for v in r]


def tone(freqs, dur, vol, attack=.005, decay=.25):
    t = np.arange(int(dur * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t) for f in freqs)
    return (x * np.minimum(1, t / attack) * np.exp(-t / decay) * vol).astype(np.float32)


def music(dur, vol=.02):
    """Soft electric-piano chords, written here, so there is no licence to clear."""
    chords = [[220, 277.18, 329.63, 415.3], [185, 220, 277.18, 329.63], [146.83, 220, 277.18, 369.99], [164.81, 207.65, 293.66, 329.63]]
    out = np.zeros(int((dur + 4) * SR), np.float32)
    beat, k = 0.68, 0
    while k * beat < dur:
        c = chords[(k // 8) % 4]
        i = int(k * beat * SR)
        n = tone([c[0] / 2] + c, 3.4, vol * .55, .02, 1.1) if k % 8 == 0 else tone([c[[0, 2, 1, 3, 2, 3, 1, 2][k % 8]] * 2], 1.4, vol * .5, .008, .4)
        m = min(len(n), len(out) - i)
        out[i:i + m] += n[:m]; k += 1
    out = out[:int(dur * SR)]
    out = sosfilt(butter(2, 2400, fs=SR, output="sos"), out)
    f = int(min(1.2, dur / 3) * SR)
    out[:f] *= np.linspace(0, 1, f); out[-f:] *= np.linspace(1, 0, f)
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("episode"); ap.add_argument("--models", required=True)
    a = ap.parse_args()
    ep = json.load(open(os.path.join(a.episode, "script.json"), encoding="utf-8"))
    out = os.path.join(a.episode, "build"); cache = os.path.join(out, "voices"); os.makedirs(cache, exist_ok=True)
    cast, L, F = ep["cast"], ep["lines"], ep["finale"]
    plain = lambda l: l["en"].replace("*", "").replace("~", "")

    def job(who, text, slow=False, ph=None):
        c = cast[who]
        return (text, c["voice"], c["lang"], round(c["speed"] * SLOW, 3) if slow else c["speed"], ph, a.models, cache)
    host = [x["en"] for x in ep["hook"]["beats"] if "en" in x] + [F["a"]["en"], F["b"]["en"]] + [x["en"] for x in F["out"]]
    jobs = [job(l["who"], plain(l), s, l.get("ph")) for l in L for s in (False, True)] + [job("host", t) for t in host] + [job(ep["hook"]["line"]["who"], plain(ep["hook"]["line"]), ph=ep["hook"]["line"].get("ph"))]
    with cf.ProcessPoolExecutor(4) as ex:
        paths = dict(zip([j[:5] for j in jobs], ex.map(synth, jobs)))

    def get(who, text, slow=False, ph=None):
        p = paths[job(who, text, slow, ph)[:5]]
        return sf.read(p + ".wav", dtype="float32")[0], json.load(open(p + ".json"))
    nat = [get(l["who"], plain(l), ph=l.get("ph")) for l in L]
    slow = [get(l["who"], plain(l), True, l.get("ph")) for l in L]

    t, ev, voice, tracks = 0.0, [], [], []

    def say(who, clip, at, **kw):
        voice.append(dict(who=who, start=round(at, 3), end=round(at + len(clip[0]) / SR, 3), env=env(clip[0]), words=clip[1], **kw))
        tracks.append((at, clip[0]))
        return at + len(clip[0]) / SR

    def add(type, start, end, **kw):
        ev.append(dict(type=type, start=round(start, 3), end=round(end, 3), **kw))
    # 1. hook: a listening test from the first frame, the reason, an early win, then what the viewer will get
    H = ep["hook"]; hl = H["line"]; hc = get(hl["who"], plain(hl), ph=hl.get("ph"))
    t, beats = 0.2, []
    for x in H["beats"]:
        b0 = t
        if x.get("play") == "line":
            t = say(hl["who"], hc, t + (.3 if x["show"] == "again" else 0), line=-1) + (.75 if x["show"] == "test" else .3)
        elif "play" in x:
            for i in x["play"]:
                t = say(L[i]["who"], nat[i], t, line=i) + .12
            t += .3
        else:
            t = say("host", get("host", x["en"]), t + .05) + .28 + x.get("gap", 0)
        beats.append(dict(x, start=round(b0, 3), end=round(t, 3)))
        if x["show"] in ("lettuce", "mishear"):
            tracks.append((b0, tone([523.3, 784], .4, .05)))
    t += .5
    add("hook", 0, t, beats=beats); s0 = next(x["start"] for x in beats if x["show"] == "stakes")
    tracks.append((beats[1]["start"], music(s0 - beats[1]["start"], .011)))
    # 2. chapters
    chapters = [(0, "この英語、聞き取れますか?")]
    # 3. questions, grouped by scene
    last = -1
    for i, l in enumerate(L):
        if l["s"] != last:
            last = l["s"]
            add("card", t, t + 4.6, scene=last); tracks.append((t, music(4.6, .03)))
            chapters.append((t, f"場面{last + 1} {ep['scenes'][last]['title']}(レベル{'★' * ep['scenes'][last]['level']})")); t += 4.6
        q0 = t
        d = len(nat[i][0]) / SR
        tracks.append((t + .15, tone([880, 1318.5], .5, .022)))
        p1 = t; t = say(l["who"], nat[i], t + .75, line=i) + 2.0
        p2 = t; t = say(l["who"], nat[i], t + .55, line=i) + 1.5
        p3 = t; tracks.append((t + .05, tone([1174.7, 1568], .45, .016)))
        t = say(l["who"], slow[i], t + .8, line=i, slow=1) + 2.5
        p4 = t; t = say(l["who"], nat[i], t + .5, line=i) + .35
        sh = t; t += d * 1.2 + .7
        add("q", q0, t, i=i, phases=[round(x, 3) for x in (p1, p2, p3, p4, sh)])
    # 4. the whole meeting, twice
    for mode, label in (("a", "会議をまるごと聞く(字幕なし)"), ("b", "会議をまるごと聞く(英日字幕)")):
        chapters.append((t, label))
        s0 = t; t = say("host", get("host", F[mode]["en"]), t + .5) + .7
        add("bridge", s0, t, **F[mode]); tracks.append((s0, music(t - s0, .013)))
        s0, beats = t, []; t += .5
        for i, l in enumerate(L):
            beats.append(dict(line=i, start=round(t, 3))); t = say(l["who"], nat[i], t, line=i) + (.75 if i + 1 < len(L) and L[i + 1]["s"] != l["s"] else .38)
        t += .5
        add("full", s0, t, beats=beats, subs=mode == "b")
    s0, beats = t, []; chapters.append((t, "おわりに")); t += .4
    for x in F["out"]:
        beats.append(dict(x, start=round(t, 3))); t = say("host", get("host", x["en"]), t) + .5
    t += 7.5
    add("outro", s0, t, beats=beats); tracks.append((s0, music(t - s0, .02)))

    mix = np.zeros(int((t + .1) * SR), np.float32)
    for at, x in tracks:
        i = int(at * SR); mix[i:i + len(x)] += x[:len(mix) - i]
    print("peak", float(np.abs(mix).max()))
    sf.write(os.path.join(out, "audio.wav"), np.clip(mix, -.98, .98), SR)
    lines = [dict({k: v for k, v in l.items() if k != "en"}, en=plain(l), words=words_of(l["en"])) for l in L]
    # measured, so the claim in the intro can be checked
    S, W = [], []
    for l, (x, w) in zip(lines, nat):
        for wd, (b, e) in zip(l["words"], w):
            (S if wd["s"] else W).append((e - b, float(np.sqrt(np.mean(x[int(b * SR):int(e * SR)] ** 2)))))
    for n, v in (("strong", S), ("weak", W)):
        v = np.array(v); print(n, len(v), "mean sec %.3f  rms %.3f" % tuple(v.mean(0)))
    ratio = round(float(np.mean([x[0] for x in S]) / np.mean([x[0] for x in W])), 1)
    hook = dict({k: v for k, v in H.items() if k not in ("line", "beats")}, **dict(hl, en=plain(hl), words=words_of(hl["en"])))
    json.dump(dict(hook=hook, total=round(t, 3), fps=FPS, ratio=ratio, cast=cast, scenes=ep["scenes"], lines=lines, events=ev, voice=voice),
              open(os.path.join(out, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False)
    open(os.path.join(out, "chapters.txt"), "w", encoding="utf-8").write("\n".join(f"{int(s) // 60}:{int(s) % 60:02d} {n}" for s, n in chapters))
    print(f"total {t:.1f}s", len(ev), "events")


if __name__ == "__main__":
    main()
