"""Put the round "0.7.0" into the maintainer's private checks page.

Used for: publishing the round. Reads the page as it is live, takes out an older copy of this round if there is one, and writes the new page.
Can go wrong: a word in cards.py that is not in the code (or an old one that is not in 0.6.0) stops it, and names the word.
Does not: publish, or touch a mark. The page's own script saves those under the ids in cards.py.

  python build.py <live index.html> <out folder with img/>
"""
import html
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image

from cards import LOOK_AGAIN, LOOKS, SMALL, WORDS

ROOT = Path(__file__).resolve().parents[3]
START, END = "<!-- round 0.7.0 -->", "<!-- /round 0.7.0 -->"


def plain(code):
    """Source code as a reader sees its words: tags, joins between strings and line breaks gone."""
    code = code.replace('{" "}', " ").replace("&apos;", "'").replace("**", "")
    code = re.sub(r"</?(?:strong|div|li|br)\b[^>]*>", "", code)
    code = re.sub(r'"\s*\+?\s*"', "", code)
    return re.sub(r"\s+", " ", code)


def check_words():
    here = " ".join(plain(p.read_text(encoding="utf8")) for d in ("src", "py_modules") for p in sorted((ROOT / d).rglob("*"))
                    if p.suffix in (".ts", ".tsx", ".py") and ".test." not in p.name)
    names = subprocess.run(["git", "-C", str(ROOT), "ls-tree", "-r", "--name-only", "v0.6.0", "src", "py_modules"], capture_output=True, text=True, check=True).stdout.split("\n")
    names = [n for n in names if n.endswith((".ts", ".tsx", ".py")) and ".test." not in n]
    old = subprocess.run(["git", "-C", str(ROOT), "cat-file", "--batch"], input="".join(f"v0.6.0:{n}\n" for n in names).encode(), capture_output=True, check=True).stdout
    old = plain(old.decode("utf8", "replace"))
    wrong = [w["new"] for _, _, _, rows in WORDS for w in rows if w["new"] not in here]
    wrong += ["0.6.0: " + w["old"] for _, _, _, rows in WORDS for w in rows if w["old"] and w["old"] not in old]
    if wrong:
        sys.exit("Not in the code:\n" + "\n".join(wrong))
    print("words checked:", sum(len(rows) for _, _, _, rows in WORDS))


e = lambda s: html.escape(s, quote=True)


def marks(id_, yes="Looks good"):
    b = lambda v, t: f'<button type="button" class="v v-{v}" data-v="{v}" data-for="{id_}" aria-pressed="false">{t}</button>'
    return (f'<div class="verdict" role="group" aria-label="Your answer">{b("pass", yes)}{b("fail", "Change this")}</div>'
            f'<div class="note-wrap"><textarea class="note" id="note-{id_}" data-for="{id_}" rows="1" placeholder="Write a note" aria-label="A note"></textarea></div>')


def card(id_, title, body, yes="Looks good"):
    return f'<article class="item" data-id="{id_}" data-kind="check" data-split="0"><h3>{e(title)}</h3>{body}{marks(id_, yes)}</article>\n'


def look(out, id_, title, text, pics):
    drawn = any(label == "drawn" for _, label, _ in pics)
    figs, waits = "", False
    for name, label, cap in pics:
        file = out / "img" / f"{name}.webp"
        if not file.exists():
            waits = True
            continue
        w, h = Image.open(file).size
        head = f'<span class="ev-label">{"The drawing you picked" if label == "drawn" else "On the Deck"}</span>' if drawn else ""
        figs += (f'<figure class="ev {"ev-want" if label == "drawn" else "ev-now"}">{head}<button type="button" class="zoom">'
                 f'<img src="img/{name}.webp" width="{w}" height="{h}" loading="lazy" alt="{e(title)}. {e(cap)}"></button><figcaption>{e(cap)}</figcaption></figure>')
    wait = '<p class="v070-wait">The Deck is making this picture now.</p>' if waits else ""
    again = '<p class="v070-again">This picture came after your mark. One more look, please.</p>' if id_ in LOOK_AGAIN else ""
    return card(id_, title, f"<p>{e(text)}</p>{again}{wait}" + (f'<div class="compare">{figs}</div>' if figs else ""))


def words(id_, title, text, rows):
    li = "".join(f'<li><b>{e(r["new"])}</b>' + (f'<small>Before: {e(r["old"])}</small>' if r["old"] else "") + (f'<i>{e(r["note"])}</i>' if r["note"] else "") + "</li>" for r in rows)
    return card(id_, title, (f"<p>{e(text)}</p>" if text else "") + f'<ul class="v070-words">{li}</ul>')


CSS = """
#r-v070 .item h3 { font-family: var(--display); font-size: 1.15rem; font-weight: 600; line-height: 1.3; margin: 0; }
#r-v070 .v, #r-v070 .v070-all { min-height: 2.9rem; padding: .55rem 1.1rem; font-size: 1rem; }
#r-v070 .verdict { display: flex; flex-wrap: wrap; margin-top: 1.1rem; }
#r-v070 .note { min-height: 2.9rem; font-size: 16px; padding: .65rem .7rem; }
#r-v070 .compare { grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 24rem)); }
#r-v070 .zoom img { max-height: none; }
#r-v070 .ev-label { font-family: var(--display); font-size: .85rem; letter-spacing: 0; text-transform: none; font-weight: 600; }
#r-v070 .eyebrow { font-family: var(--display); font-size: .9rem; letter-spacing: 0; text-transform: none; }
.item p.v070-wait { margin-top: 1rem; padding: 1.4rem 1rem; border: 1.5px dashed var(--faint); border-radius: 5px; text-align: center; color: var(--ink); }
.item p.v070-again { color: var(--amber); }
.v070-words { list-style: none; margin: .6rem 0 0; padding: 0; }
.v070-words li { padding: .6rem 0; border-top: 1px solid var(--line); overflow-wrap: break-word; }
.v070-words li:first-child { border-top: 0; }
.v070-words b { display: block; font-family: var(--display); font-weight: 500; font-size: 1rem; line-height: 1.4; }
.v070-words small, .v070-words i { display: block; margin-top: .2rem; font-size: .88rem; line-height: 1.4; color: var(--muted); }
#r-v070 .seen { margin-top: .9rem; }
.v070-all { font-family: var(--display); font-weight: 600; border: 1.5px solid var(--moss); color: var(--moss); background: var(--card); border-radius: 4px; cursor: pointer; }
.v070-all:focus-visible { outline: 2px solid var(--moss); outline-offset: 2px; }
#v070-all-said { margin: .5rem 0 0; color: var(--muted); }
"""
# Presses "Looks good" on every group of words that has no mark yet, so the page's own script saves each one.
JS = """
document.addEventListener("click", function (ev) {
  if (!ev.target.closest(".v070-all")) return;
  var open = Array.prototype.filter.call(document.querySelectorAll('#r-v070 [data-id^="v070-words-"]'), function (c) { return !c.querySelector('.v[aria-pressed="true"]'); });
  open.forEach(function (c) { c.querySelector(".v-pass").click(); });
  document.getElementById("v070-all-said").textContent = open.length ? "Done. Tap a button below to change one." : "All of them have a mark already.";
});
"""


def round_html(out):
    title, text, items = SMALL[1:]
    small = "".join(f"<li>{e(i)}</li>" for i in items)
    return (f'{START}<section class="round" id="r-v070" data-current data-label="0.7.0" aria-labelledby="h-v070"><style>{CSS}</style>'
            '<header class="round-head"><p class="eyebrow">Nothing here is urgent</p><h2 id="h-v070">A last look at 0.7.0</h2>'
            '<p class="lead">These are the new looks and the new words in 0.7.0, for your eye. Nothing here is urgent. If you do not answer, it stays as it is.</p></header>\n'
            '<div class="grp"><h3>Looks</h3><p class="group-note">Tap a picture to see it bigger.</p></div>\n'
            + "".join(look(out, *c) for c in LOOKS)
            + '<div class="grp"><h3>Words</h3><p class="group-note">No drawing had these words. The big line is what the screen says now.</p>'
            '<p><button type="button" class="v070-all">All the words look good</button></p><p id="v070-all-said" role="status"></p></div>\n'
            + "".join(words(*c) for c in WORDS)
            + '<div class="grp"><h3>Last</h3></div>\n'
            + card(SMALL[0], title, f'<p>{e(text)}</p><div class="seen"><ul>{small}</ul></div>', "Leave them")
            + '<p class="empty" hidden>Nothing here matches the filter.</p>'
            f"<script>{JS}</script></section>{END}\n")


def put_in(page, find, new, old_pattern):
    page = re.sub(old_pattern, "", page, flags=re.S)
    if page.count(find) != 1:
        sys.exit(f"The live page has changed: {find!r} is there {page.count(find)} times")
    return page.replace(find, new + find)


def main():
    page, out = Path(sys.argv[1]).read_text(encoding="utf8"), Path(sys.argv[2])
    check_words()
    page = put_in(page, '<section class="round" id="r-p114lib"', round_html(out), re.escape(START) + ".*?" + re.escape(END) + "\n")
    option = '<option value="v070">0.7.0</option>'
    page = put_in(page, '<option value="p114lib">', option, re.escape(option))
    nav = '<li><button type="button" class="nav-btn now" data-round="v070" aria-current="true"><span>0.7.0</span><span class="nav-n"></span></button></li>'
    page = put_in(page, '<li><button type="button" class="nav-btn now" data-round="p114lib"', nav, re.escape(nav))
    page = page.replace("newest first, and the newest one also has short clips to watch and a yes-or-no list", "newest first, and some also have short clips to watch or a yes-or-no list")
    (out / "index.html").write_text(page, encoding="utf8", newline="")
    print("round", len(round_html(out)), "characters. Cards that wait:", [c[0] for c in LOOKS if any(not (out / "img" / f"{p[0]}.webp").exists() for p in c[3])])


main()
