import json
W=json.load(open('words.json'))
ALPHA='66'   # transparencia del relleno: 00 = opaco, FF = invisible
STY=[('Mont','Montserrat ExtraBold',96,0,0,True),('Play','Playfair Display',118,-1,-1,False),('Rubik','Rubik Mono One',68,0,0,True)]
def ts(t):
    t=max(0,t); h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
# chunks: <=4 words, <=17 chars, never across lyric lines
chunks=[]
byline={}
for w in W: byline.setdefault(w['line'],[]).append(w)
for li,ws in byline.items():
    cur=[]
    for w in ws:
        txt=' '.join(x['w'] for x in cur+[w])
        if cur and (len(cur)>=4 or len(txt)>18): chunks.append(cur); cur=[]
        cur.append(w)
    if cur: chunks.append(cur)
# balance a tiny trailing chunk (1 word) by moving a word from previous when same line
i=1
while i<len(chunks):
    if len(chunks[i])==1 and chunks[i-1][0]['line']==chunks[i][0]['line'] and len(chunks[i-1])>2:
        chunks[i].insert(0,chunks[i-1].pop())
    i+=1
hdr=f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
"""
for n,f,sz,b,i_,_ in STY:
    hdr+=f"Style: {n},{f},{sz},&H{ALPHA}FFFFFF,&H00FFFFFF,&HFF000000,&HC0000000,{b},{i_},0,0,100,100,0,0,1,0,3,2,80,80,280,1\n"
hdr+="\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
ev=[]
for ci,ch in enumerate(chunks):
    name,_,_,_,_,upper=STY[ci%3]
    words=[(x['w'].upper() if upper else x['w'].lower() if ch[0]['w']==x['w'] and False else (x['w'].upper() if upper else x['w'])) for x in ch]
    words=[w.rstrip(',.') if False else w for w in words]
    t0=ch[0]['t']-0.04
    nxt=chunks[ci+1][0]['t']-0.04 if ci+1<len(chunks) else 60.0
    tend=min(nxt, ch[-1]['t']+1.1)
    if ci+1<len(chunks): tend=max(tend, min(nxt,ch[-1]['t']+0.3))
    times=[x['t']-0.04 for x in ch]
    for k in range(len(ch)):
        a=times[k]; b=times[k+1] if k+1<len(ch) else tend
        if b-a<0.05: b=a+0.05
        parts=[]
        for j,w in enumerate(words):
            sp=' ' if j<len(words)-1 else ''
            if j>k: parts.append("{\\alpha&HFF&}"+w+sp)
            elif j==k: parts.append("{\\alpha&H00&\\1a&H%s&\\4a&HC0&\\fscx120\\fscy120\\t(0,150,\\fscx100\\fscy100)}"%ALPHA+w+"{\\fscx100\\fscy100}"+sp)
            else: parts.append("{\\alpha&H00&\\1a&H%s&\\4a&HC0&}"%ALPHA+w+sp)
        fad="{\\fad(0,140)}" if k==len(ch)-1 else ""
        ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},{name},,0,0,0,,{fad}{''.join(parts)}")
open('sub.ass','w').write(hdr+'\n'.join(ev)+'\n')
print(len(chunks),'bloques',len(ev),'eventos')
for ch in chunks[:12]: print(f"{ch[0]['t']:5.1f}",' '.join(x['w'] for x in ch))
