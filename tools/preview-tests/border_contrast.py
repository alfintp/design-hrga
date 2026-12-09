def h2r(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def lum(c):
    def f(v):
        v/=255; return v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    r,g,b=c; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def cr(a,b):
    la,lb=lum(a),lum(b); hi,lo=max(la,lb),min(la,lb); return (hi+0.05)/(lo+0.05)
themes={'A':('6E5848','FBF6EF'),'B':('51605A','F4F6F2'),'C':('5E5650','F8F5F0'),'D':('62504B','FBF8F1'),
        'E':('6A5A4C','F9F5E1'),'F':('66554F','F9F6F3'),'G':('5F5A57','F7F5F1'),'H':('5E6048','F6F3E0')}
W=0.72; white=(255,255,255); bad=0
for k,(m,paper) in themes.items():
    mc=h2r(m); mix=tuple(round(W*mc[i]+(1-W)*255) for i in range(3))
    a=cr(mix,white); b=cr(mix,h2r(paper))
    ok=a>=3.0
    bad+= (not ok)
    print(f"{'PASS' if ok else 'FAIL'} warna {k}: garis #{''.join('%02X'%x for x in mix)}  vs kolom putih {a:.2f}:1 | vs latar halaman {b:.2f}:1")
print("gagal:",bad)
