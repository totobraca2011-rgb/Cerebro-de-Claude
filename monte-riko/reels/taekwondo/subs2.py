import json
W=json.load(open('words.json'))
ALPHA='66'   # 00 opaco, FF invisible
# nombre, familia, tamaño máximo, bold, italic, mayúsculas, ancho medio de letra (en em)
STY=[('Mont','Montserrat ExtraBold',250,0,0,True,0.68),('Play','Playfair Display',290,-1,-1,False,0.47),('Rubik','Rubik Mono One',150,0,0,True,0.84)]
def ts(t):
    t=max(0,t); return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
byline={}
for w in W: byline.setdefault(w['line'],[]).append(w)
chunks=[]
for li,ws in byline.items():
    cur=[]
    for w in ws:
        if cur and (len(cur)>=3 or len(' '.join(x['w'] for x in cur+[w]))>15): chunks.append(cur); cur=[]
        cur.append(w)
    if cur: chunks.append(cur)
i=1
while i<len(chunks):
    if len(chunks[i])==1 and chunks[i-1][0]['line']==chunks[i][0]['line'] and len(chunks[i-1])>2:
        chunks[i].insert(0,chunks[i-1].pop())
    i+=1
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
    hdr+=f"Style: {n},{f},{sz},&H{ALPHA}FFFFFF,&H00FFFFFF,&HFF000000,&HC0000000,{b},{i_},0,0,100,100,0,0,1,0,6,5,40,40,0,1\n"
hdr+="\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
ev=[]
for ci,ch in enumerate(chunks):
    name,_,base,_,_,upper,k=STY[ci%3]
    words=[x['w'].upper() if upper else x['w'] for x in ch]
    longest=max(len(w.strip(',.')) for w in words)
    fs=int(min(base,980/(longest*k)))
    nxt=chunks[ci+1][0]['t']-0.04 if ci+1<len(chunks) else 60.0
    tend=max(min(nxt,ch[-1]['t']+1.1), min(nxt,ch[-1]['t']+0.3))
    times=[x['t']-0.04 for x in ch]
    for j in range(len(ch)):
        a=times[j]; b=times[j+1] if j+1<len(ch) else tend
        if b-a<0.05: b=a+0.05
        parts=[]
        for q,w in enumerate(words):
            sp=' ' if q<len(words)-1 else ''
            if q>j: parts.append("{\\alpha&HFF&}"+w+sp)
            elif q==j: parts.append("{\\alpha&HFF&\\t(0,350,\\alpha&H00&\\1a&H%s&\\4a&HA0&)}"%ALPHA+w+sp)   # entra suave, sin salto
            else: parts.append("{\\alpha&H00&\\1a&H%s&\\4a&HA0&}"%ALPHA+w+sp)
        fad="\\fad(0,220)" if j==len(ch)-1 else ""
        ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},{name},,0,0,0,,{{\\fs{fs}{fad}}}{''.join(parts)}")
open('sub2.ass','w').write(hdr+'\n'.join(ev)+'\n')
print(len(chunks),'bloques')
