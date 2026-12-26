"""Publish one listening video on YouTube (public), once.

usage: python studio/listening/publish.py <request.json> <long.mp4>
request.json: {"slug", "thumb" (file in the episode folder), "sha256" (of the approved mp4), "tags"}
Title and description come from episodes/<slug>/publish.md. State: studio/listening/published.json."""
import hashlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "engine"))
import youtube as Y

STATE = os.path.join(HERE, "published.json")


def text(slug):
    md = open(os.path.join(HERE, "episodes", slug, "publish.md"), encoding="utf-8").read()
    part = {k.strip(): v.strip() for k, v in re.findall(r"^## (.+?)\n(.*?)(?=^## |\Z)", md, re.S | re.M)}
    title, desc = part["題名"], part["説明文"]
    # YouTube limits: 100 characters, 5,000 bytes, no angle brackets
    assert len(title) <= 100 and len(desc.encode()) <= 5000 and not re.search("[<>]", title + desc)
    return title, desc


def main():
    req = json.load(open(sys.argv[1], encoding="utf-8"))
    mp4, slug = sys.argv[2], req["slug"]
    st = json.load(open(STATE, encoding="utf-8")) if os.path.exists(STATE) else {}
    if st.get(slug, {}).get("long"):
        print(f"::notice title=listening::{slug} is already out: {st[slug]['long']}")
        return
    title, desc = text(slug)
    thumb = os.path.join(HERE, "episodes", slug, req["thumb"])
    assert os.path.exists(thumb), thumb
    got = hashlib.sha256(open(mp4, "rb").read()).hexdigest()
    if got != req["sha256"]:
        raise SystemExit(f"STOP: the video is not the approved file ({got}). Nothing was uploaded.")
    ch = json.load(open(os.path.join(ROOT, "channel.json"), encoding="utf-8"))
    tok = Y.token()
    Y.guard(tok, ch["youtube_channel_id"])
    vid = Y.upload(tok, mp4, {"title": title, "description": desc, "tags": req["tags"], "audio_lang": "en"})
    st[slug] = {"long": vid}
    json.dump(st, open(STATE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"::notice title=listening::{slug} https://youtu.be/{vid}")
    try:
        Y.set_thumbnail(tok, vid, thumb)
        print("::notice title=listening::thumbnail set")
    except Exception as e:
        print("::warning title=listening::thumbnail failed:", str(e)[:300])


if __name__ == "__main__":
    main()
