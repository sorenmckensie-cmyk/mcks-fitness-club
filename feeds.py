# Full-text feed for Flipboard and other readers: only the posts anyone can read. Run by build.py.
import re, html, json, os
from PIL import Image
from email.utils import format_datetime
from datetime import datetime, timedelta, timezone
def make(B, posts, body, fresh):
    os.makedirs("img/feed", exist_ok=True); cols = ["#b9f23a", "#bfe3df", "#f3d9c4", "#f3f6f1"]; out = []; tz = timezone(timedelta(hours=-5))
    for i, d in enumerate(posts):
        f = f"img/feed/{d[0]}.jpg"; src = f"/home/claude/mcks-media/library/clipart/{d[5].replace('--', '/', 1)}.png"
        if not os.path.exists(f):
            a = Image.open(src if os.path.exists(src) else f"img/lib/{d[5]}.webp").convert("RGBA"); k = min(1080 / a.width, 560 / a.height); a = a.resize((int(a.width * k), int(a.height * k)), Image.LANCZOS)
            g = Image.new("RGB", (1200, 675), cols[i % 4]); g.paste(a, ((1200 - a.width) // 2, (675 - a.height) // 2), a); g.save(f, quality=86)
        h = body[d[0]]
        h = re.sub(r'<div class="demos">.*?</div>(?=<|$)', lambda m: "".join(f'<figure><img src="{B}{p}" alt="{html.escape(re.sub("<[^>]+>", "", c))}"><figcaption>{c}</figcaption></figure>' for p, c in re.findall(r'poster="([^"]+)".*?<figcaption>(.*?)</figcaption>', m[0], re.S)), h, flags=re.S)
        h = re.sub(r'<div class="callout try"><p><strong>(.*?)</strong></p><a [^>]*href="([^"]*)"[^>]*>(.*?)</a></div>', r'<p><strong>\1</strong> <a href="\2">\3</a></p>', h)
        h = re.sub(r'href="([a-z0-9-]+)\.html', rf'href="{B}\1', h).replace(' src="img/', f' src="{B}img/').replace(' src="media/', f' src="{B}media/')
        h = re.sub(r'</?div[^>]*>', '', h); h = re.sub(r' class="[^"]*"| target="_blank"| rel="noopener"', '', h)
        when = datetime(2026, 12, 23 if d[0] in fresh else 22, 16, 0, tzinfo=tz) - timedelta(minutes=7 * i); u = B + d[0]; im = B + f
        out.append(f'<item><title>{html.escape(d[1])}</title><link>{u}</link><guid isPermaLink="true">{u}</guid><pubDate>{format_datetime(when)}</pubDate><dc:creator>MCKS Fitness Club</dc:creator><description>{html.escape(d[4])}</description><enclosure url="{im}" type="image/jpeg" length="{os.path.getsize(f)}"/><media:content url="{im}" medium="image" width="1200" height="675"/><content:encoded><![CDATA[<figure><img src="{im}" alt="{html.escape(d[1])}"></figure>{h}]]></content:encoded></item>')
    open("feed.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>MCKS Fitness Club</title><link>' + B + f'</link><atom:link href="{B}feed.xml" rel="self" type="application/rss+xml"/><description>Home workouts, exercise form, food and sleep, with the sources named.</description><language>en-us</language>' + "".join(out) + "</channel></rss>\n")
    return len(out)
