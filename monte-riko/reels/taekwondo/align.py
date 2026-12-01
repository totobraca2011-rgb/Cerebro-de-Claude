import json, re, unicodedata, difflib
LYR = """Si se desmayan mis rodillas y se me cae el cielo
si se desfigura el día y se convierte en hielo
si mi sangre se torna color cobarde frío
Si mi valor tiene el estómago vacío
si mis sueños se pelean con la suerte
puede que el fracaso abra los ojos y despierte
Pero estoy preparado para los días salados
cualquiera que camine se tiene que haber resbalado
Caí con todo el peso
pero si es fuerte la caída más impresionante será mi regreso
Ya no corro, que salieron alas a mis botas
mi cuerpo navega por el aire, flota
voy contra todo, hago sonar al viento
cada paso que doy va armando un cuento
hasta mis hazañas se asombran
La historia me persigue porque la convertí en sombra
los deseos me vieron nacer
los árboles me vieron crecer
el océano me vio navegar
las estrellas me vieron cruzar
las estrellas me vieron llegar
las estrellas me vieron perder""".split("\n")
def norm(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if unicodedata.category(c)!='Mn')
    return re.sub(r'[^a-zñ]','',s)
# ASR words
toks=json.load(open('asr/nemo_tokens.json'))
asr=[]  # (start, word)
for t,tok in toks:
    if tok.startswith(' ') or not asr:
        asr.append([t,tok.strip()])
    else: asr[-1][1]+=tok
asr=[(t,norm(w)) for t,w in asr if norm(w)]
words=[]  # (line_idx, text)
for li,l in enumerate(LYR):
    for w in l.split(): words.append((li,w))
A=[norm(w) for _,w in words]; B=[w for _,w in asr]
n,m=len(A),len(B); gap=-0.35
S=[[0]*(m+1) for _ in range(n+1)]; P=[[0]*(m+1) for _ in range(n+1)]
for i in range(1,n+1): S[i][0]=i*gap; P[i][0]=1
for j in range(1,m+1): S[0][j]=0; P[0][j]=2     # free leading ASR words
for i in range(1,n+1):
    for j in range(1,m+1):
        sim=difflib.SequenceMatcher(None,A[i-1],B[j-1]).ratio()
        sc=(sim-0.45)*2 if sim>=0.5 else -0.8
        c=[(S[i-1][j-1]+sc,0),(S[i-1][j]+gap,1),(S[i][j-1]+(0 if i==n else -0.15),2)]
        S[i][j],P[i][j]=max(c)
i,j=n,m; match={}
while i>0 and j>0:
    p=P[i][j]
    if p==0:
        if difflib.SequenceMatcher(None,A[i-1],B[j-1]).ratio()>=0.5: match[i-1]=asr[j-1][0]
        i-=1;j-=1
    elif p==1: i-=1
    else: j-=1
print(len(match),'of',n,'words matched')
# interpolate
T=[match.get(i) for i in range(n)]
known=[i for i in range(n) if T[i] is not None]
dur=60.0
for k in range(len(known)+1):
    a=known[k-1] if k>0 else -1; b=known[k] if k<len(known) else n
    ta=T[a] if a>=0 else max(0.0,(T[b]-0.4*(b-a)) if b<n else 0.0)
    tb=T[b] if b<n else min(dur,ta+0.35*(b-a))
    if b-a<=1: continue
    ws=[max(2,len(A[i])) for i in range(a+1,b)]; tot=sum(ws); acc=0
    if a<0: ta=max(0.0,tb-0.38*(b-a))
    for i,wl in zip(range(a+1,b),ws):
        T[i]=ta+(tb-ta)*acc/tot if a>=0 else ta+(tb-ta)*acc/tot; acc+=wl
# enforce monotonic
for i in range(1,n):
    if T[i]<=T[i-1]: T[i]=T[i-1]+0.08
out=[{'line':words[i][0],'w':words[i][1],'t':round(T[i],2),'m':i in match} for i in range(n)]
json.dump(out,open('words.json','w'),ensure_ascii=False,indent=0)
cur=-1
for o in out:
    if o['line']!=cur: cur=o['line']; print(f"\n{o['t']:5.1f} ",end='')
    print(o['w']+('' if o['m'] else '*'),end=' ')
print()
