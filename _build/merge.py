import re, sys

def split_top(s):
    out=[]; depth=0; q=None; cur=''
    for ch in s:
        if q:
            cur+=ch
            if ch==q: q=None
            continue
        if ch in '"\'': q=ch; cur+=ch; continue
        if ch in '([': depth+=1
        elif ch in ')]': depth-=1
        if ch==',' and depth==0:
            out.append(cur); cur=''
        else: cur+=ch
    if cur.strip(): out.append(cur)
    return out

def prefix_selectors(css, scope):
    res=[]; i=0; n=len(css)
    while i<n:
        j=i; q=None
        while j<n:
            ch=css[j]
            if q:
                if ch==q: q=None
            elif ch in '"\'': q=ch
            elif ch=='{': break
            j+=1
        if j>=n:
            res.append(css[i:]); break
        head=css[i:j]
        depth=1; k=j+1; q=None
        while k<n and depth>0:
            ch=css[k]
            if q:
                if ch==q: q=None
            elif ch in '"\'': q=ch
            elif ch=='{': depth+=1
            elif ch=='}': depth-=1
            k+=1
        body=css[j+1:k-1]
        stripped=head.strip()
        if stripped.startswith('@'):
            at=stripped.split()[0].lower()
            if at in ('@media','@supports','@layer','@container'):
                res.append(head+'{'+prefix_selectors(body, scope)+'}')
            else:
                res.append(head+'{'+body+'}')
        else:
            sels=split_top(stripped); news=[]
            for s in sels:
                s=s.strip()
                if not s: continue
                low=s.lower()
                if re.match(r'^(body|html|:root)\b', low):
                    rest=re.sub(r'^(body|html|:root)\b\s*', '', s, flags=re.I)
                    news.append(scope+(' '+rest if rest.strip() else ''))
                else:
                    news.append(scope+' '+s)
            res.append(','.join(news)+'{'+body+'}')
        i=k
    return ''.join(res)

def styles(fn):
    src=open(fn,encoding='utf-8').read()
    return re.findall(r'<style[^>]*>(.*?)</style>', src, re.S)

if __name__=='__main__':
    css='\n'.join(styles('_build/work-src.html'))
    out=prefix_selectors(css,'#sec-work')
    open('/tmp/wtest.css','w').write(out)
    print(out[:600]); print('...len',len(out))
