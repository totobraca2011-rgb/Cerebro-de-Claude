import sherpa_onnx, soundfile as sf, numpy as np, json
d='asr/sherpa-onnx-nemo-fast-conformer-ctc-es-1424/'
w,sr=sf.read('wav/a.wav',dtype='float32')
rec=sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=d+'model.onnx',tokens=d+'tokens.txt',num_threads=4)
res=[]
win=15*sr
for i in range(0,len(w),win):
    s=rec.create_stream(); s.accept_waveform(sr,w[i:i+win+sr]); rec.decode_stream(s)
    r=s.result; t0=i/sr
    print(f"[{t0:4.0f}] {r.text}")
    for tok,ts in zip(r.tokens,r.timestamps): res.append((round(t0+ts,2),tok))
json.dump(res,open('asr/nemo_tokens.json','w'),ensure_ascii=False)
print(res[:30])
