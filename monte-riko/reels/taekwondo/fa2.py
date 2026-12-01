import numpy as np, json, re, sys
sys.path.insert(0,'.')
D='asr/sherpa-onnx-nemo-fast-conformer-ctc-es-1424/'
vocab={}
for l in open(D+'tokens.txt',encoding='utf-8'):
    t,i=l.rstrip('\n').rsplit(' ',1); vocab[t]=int(i)
BLANK=1024
lp=np.load('lp.npy'); fr=json.load(open('lp.json'))['fr']; T=lp.shape[0]
old=json.load(open('words.json'))
def toks(word):
    s='▁'+re.sub(r"[^a-záéíóúüñ]",'',word.lower()); out=[]; i=0
    while i<len(s):
        for j in range(len(s),i,-1):
            if s[i:j] in vocab: out.append(vocab[s[i:j]]); i=j; break
        else: i+=1
    return out
seq=[];own=[]
for wi,wd in enumerate(old):
    for t in toks(wd['w']): seq.append(t); own.append(wi)
L=len(seq); S=2*L+1
ext=[BLANK]*S
for i,t in enumerate(seq): ext[2*i+1]=t
NEG=-1e9
dp=np.full((T,S),NEG); bp=np.zeros((T,S),dtype=np.int8)
dp[0,0]=lp[0,BLANK]; dp[0,1]=lp[0,ext[1]]
for t in range(1,T):
    for_s=np.arange(S)
    a=dp[t-1]
    b=np.concatenate([[NEG],dp[t-1][:-1]])
    c=np.concatenate([[NEG,NEG],dp[t-1][:-2]])
    allow=np.array([ (s>=2 and ext[s]!=BLANK and ext[s]!=ext[s-2]) for s in range(S)])
    c=np.where(allow,c,NEG)
    st=np.stack([a,b,c]); k=st.argmax(0)
    dp[t]=st.max(0)+lp[t,ext]; bp[t]=k
s=S-1 if dp[T-1,S-1]>dp[T-1,S-2] else S-2
path=[0]*T
for t in range(T-1,-1,-1):
    path[t]=s; s-=int(bp[t,s]) if t>0 else 0
first={}
for t,s in enumerate(path):
    if s%2==1:
        ti=(s-1)//2
        first.setdefault(ti,t)
times=[None]*len(old)
for ti,wi in enumerate(own):
    if wi not in [k for k in []] and times[wi] is None and ti in first: times[wi]=first[ti]*fr
new=[]
for wi,wd in enumerate(old):
    t=times[wi] if times[wi] is not None else wd['t']
    new.append({**wd,'t_old':wd['t'],'t':round(max(0,t-0.04),2)})
for i in range(1,len(new)):
    if new[i]['t']<=new[i-1]['t']: new[i]['t']=round(new[i-1]['t']+0.05,2)
json.dump(new,open('words_fa.json','w'),ensure_ascii=False)
d=[abs(n['t']-n['t_old']) for n in new]; print('dif media vs antes',round(float(np.mean(d)),2),'max',round(max(d),2))
cur=-1
for n in new:
    if n['line']!=cur: cur=n['line']; print(f"\n{n['t']:5.2f} ",end='')
    print(f"{n['w']}({n['t']-n['t_old']:+.1f})",end=' ')
print()
