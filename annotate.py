"""Marks every piece of a page the owner can change in the website editor. Keys come from the original words,
so a rebuild keeps the owner's changes as long as that piece is still the same."""
import re, hashlib
from html.parser import HTMLParser
VOID = {"img", "base", "col", "wbr", "use", "rect", "line", "polyline", "ellipse", "br", "input", "hr", "meta", "link", "source", "path", "rect", "circle"}
LEAF = {"h1", "h2", "h3", "h4", "p", "li", "summary", "figcaption", "td", "th", "div"}
CARD = {"item", "tool", "plan", "club-row", "art-card", "btns", "lkhead", "mini-moves", "callout", "fold", "shop", "plans", "tools", "arts", "split"}
INL = {"b", "strong", "i", "em", "small", "br", "a"}
SKIP = {"form", "noscript", "svg", "button", "template", "nav", "script", "style", "select", "video"}
class P(HTMLParser):
    def __init__(s, src):
        super().__init__(convert_charrefs=False); s.src = src; s.ls = [0] + [m.end() for m in re.finditer("\n", src)]; s.st = []; s.all = []; s.feed(src)
    def off(s): l, c = s.getpos(); return s.ls[l - 1] + c
    def handle_starttag(s, t, a, close=False):
        o = s.off(); e = dict(t=t, a=dict(a), s=o, b=o + len(s.get_starttag_text()), up=s.st[-1] if s.st else None, kids=[]); s.all.append(e)
        if e["up"]: e["up"]["kids"].append(e)
        if t in VOID or close: e["e"] = e["b"]
        else: s.st.append(e)
    def handle_startendtag(s, t, a): s.handle_starttag(t, a, True)
    def handle_endtag(s, t):
        while s.st:
            x = s.st.pop()
            if x["t"] == t: x["c"] = s.off(); x["e"] = s.src.index(">", x["c"]) + 1; return
            raise SystemExit(f"unclosed <{x['t']}> at {x['s']}: {s.src[x['s']:x['s']+90]}")
def annotate(src):
    p = P(src); main = next(e for e in p.all if e["t"] == "main"); used = {}; pick = []
    def ups(e):
        while e["up"]: e = e["up"]; yield e
    def deep(e): return [k for c in e["kids"] for k in [c] + deep(c)]
    txt = lambda s: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()
    for e in p.all:
        U = list(ups(e))
        if main not in U or "e" not in e: continue
        cl = set((e["a"].get("class") or "").split()); inn = src[e["b"]:e.get("c", e["b"])]; k = None
        bad = any(u["t"] in SKIP or "hidden" in u["a"] or "strip" in (u["a"].get("class") or "") or "data-locked" in u["a"] or "aria-live" in u["a"] for u in U) or "hidden" in e["a"] or "data-locked" in e["a"] or "aria-live" in e["a"]
        if bad: continue
        dk = deep(e); inline = all(x["t"] in INL and not (set(x["a"]) - {"href", "target", "rel"}) for x in dk)
        if e["up"] is main and e["t"] in ("section", "article"): k = "s", e["a"].get("id") or txt(inn)[:60]
        elif e["t"] == "img" and not e["a"].get("id"): k = "i", e["a"].get("src", "") + e["a"].get("alt", "")
        elif e["t"] in ("a", "button") and "btn" in cl and inline and not e["a"].get("id") : k = "t", src[e["s"]:e["b"]] + inn
        elif e["t"] in LEAF and (e["t"] != "div" or "callout" in cl) and inline and txt(inn) and (not e["a"].get("id") or e["t"] in ("h1", "h2")): k = "t", inn
        elif (cl & CARD or e["t"] in ("ul", "ol", "figure", "details", "article")) and not (e["a"].get("id") and not dk): k = "c", " ".join(sorted(cl)) + e["t"] + txt(inn)[:80]
        if not k: continue
        h = k[0] + hashlib.md5(re.sub(r"\?v=\d+", "", k[1]).encode()).hexdigest()[:8]; used[h] = used.get(h, 0) + 1; h += f"-{used[h]}" if used[h] > 1 else ""
        pick.append((e, h))
    ins = []
    for e, h in pick:
        ins += [(e["s"], 1, e["s"], f"<!--[{h}-->"), (e["s"] + 1 + len(e["t"]), 0, 0, f' data-k="{h}"'), (e["e"], -1, -e["s"], f"<!--{h}]-->")]
    o = src
    for pos, _, _, t in sorted(ins, key=lambda x: (x[0], x[1], x[2]), reverse=True): o = o[:pos] + t + o[pos:]
    return o, len(pick)
