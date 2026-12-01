import json, math
W=json.load(open('words_fa.json'))
ALPHA='66'   # 00 opaco, FF invisible
STY=[('Mont','Montserrat ExtraBold',240,0,0,True,0.70),('Play','Playfair Display',280,-1,-1,False,0.48),('Rubik','Rubik Mono One',150,0,0,True,0.86)]
MAXW=6        # palabras por pantalla
def ts(t):
    t=max(0,t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
byline={}
for w in W: byline.setdefault(w['line'],[]).append(w)
pages=[]
for li,ws in byline.items():
    n=len(ws); k=math.ceil(n/MAXW); size=math.ceil(n/k)
    for i in range(k): pages.append(ws[i*size:(i+1)*size])
def fit(words,base,kw):
    for fs in range(base,40,-5):
        cw=kw*fs; sp=0.3*fs; lines=1; x=0
        for w in words:
            ww=len(w)*cw
            if ww>980: break
            if x and x+sp+ww>980: lines+=1; x=ww
            else: x+= (sp if x else 0)+ww
        else:
            if lines*fs*1.22<=1500: return fs
    return 40
hdr="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
"""
for n,f,sz,b,i_,_,_ in STY:
    hdr+=f"Style: {n},{f},{sz},&H{ALPHA}FFFFFF,&H00FFFFFF,&HFF000000,&HC0000000,{b},{i_},0,0,100,100,0,0,1,0,6,5,50,50,0,1\n"
hdr+="\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
ev=[]
for pi,pg in enumerate(pages):
    name,_,base,_,_,upper,kw=STY[pi%3]
    words=[x['w'].upper() if upper else x['w'] for x in pg]
    fs=fit([w.strip(',.') for w in words],base,kw)
    t0=pg[0]['t']-0.06
    nxt=pages[pi+1][0]['t']-0.06 if pi+1<len(pages) else 60.0
    tend=min(nxt,pg[-1]['t']+1.6)
    times=[x['t']-0.06 for x in pg]
    for j in range(len(pg)):
        a=times[j]; b=times[j+1] if j+1<len(pg) else tend
        if b-a<0.05: b=a+0.05
        parts=[]
        for q,w in enumerate(words):
            sp=' ' if q<len(words)-1 else ''
            if q>j: parts.append("{\\alpha&HFF&}"+w+sp)
            elif q==j: parts.append("{\\alpha&HFF&\\t(0,260,\\alpha&H00&\\1a&H%s&\\4a&HA0&)}"%ALPHA+w+sp)
            else: parts.append("{\\alpha&H00&\\1a&H%s&\\4a&HA0&}"%ALPHA+w+sp)
        fad="\\fad(0,200)" if j==len(pg)-1 else ""
        ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},{name},,0,0,0,,{{\\fs{fs}{fad}}}{''.join(parts)}")
open('sub3.ass','w').write(hdr+'\n'.join(ev)+'\n')
print(len(pages),'pantallas')
for pg in pages[:8]: print(f"{pg[0]['t']:5.1f}",' '.join(x['w'] for x in pg))
