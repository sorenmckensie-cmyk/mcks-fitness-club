"""Adds pounds, inches, miles and Fahrenheit after the first metric figure of each kind in a post, for readers in the US."""
import re
N=r'(\d+(?:\.\d+)?)'
def lb(x): v=x*2.20462; return str(round(v)) if v>=10 else f'{v:.1f}'.rstrip('0').rstrip('.')
def inch(x): v=x/2.54; return str(round(v)) if v>=4 else f'{round(v*2)/2:g}'
def mi(x): v=x*.621371; return f'{v:.1f}'.rstrip('0').rstrip('.') if v<20 else str(round(v))
def fh(x): v=x*9/5+32; return str(int(round(v/25)*25)) if x>=120 else str(round(v))
U={'kg':(lb,'lb'),'kilos':(lb,'lb'),'cm':(inch,'in'),'km':(mi,'miles'),'C':(fh,'F')}
RX=re.compile(r'(?<![\d.(])'+N+r'(?:( to | and |-|–)'+N+r')? ?(kg|kilos|cm|km|°?C)\b(?! ?\()(?!\s*(?:a|per) (?:kg|kilo))')
def us(h):
    seen=set()
    def f(m):
        a,s,b,u=m.groups();k=u.replace('°','')
        pre=h[max(0,m.start()-9):m.start()]; post=h[m.end():m.end()+26]
        if (a,b,k) in seen or pre.rstrip().endswith('(') or re.search(r'per $|/$',pre) or re.search(r'\d ?(lb|pounds|in\b|inch|mile|F\b)',post): return m[0]
        seen.add((a,b,k)); g,n=U[k]; x,y=g(float(a)),g(float(b)) if b else None
        if y and float(x)>float(y): return m[0]
        return f"{m[0]} ({x+(' to '+y if y and y!=x else '')} {n if not(n=='miles' and x=='1' and not y) else 'mile'})"
    return ''.join(p if p.startswith('<') else RX.sub(f,p) for p in [h]) if False else RX.sub(f,h)
