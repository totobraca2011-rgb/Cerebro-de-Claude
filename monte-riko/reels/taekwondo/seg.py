import sherpa_onnx, soundfile as sf, numpy as np, json
d='asr/sherpa-onnx-whisper-small/'
w,sr=sf.read('wav/a.wav',dtype='float32')
hop=int(0.05*sr); n=len(w)//hop
rms=np.array([np.sqrt((w[i*hop:(i+1)*hop]**2).mean()) for i in range(n)])
k=np.ones(4)/4; sm=np.convolve(rms,k,'same')
cuts=[0.0]; t=0.0; total=len(w)/sr
while total-t>7:
    lo=int((t+3.5)/0.05); hi=int((t+7.0)/0.05)
    j=lo+int(np.argmin(sm[lo:hi])); t=j*0.05; cuts.append(t)
cuts.append(total)
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'small-encoder.int8.onnx',decoder=d+'small-decoder.int8.onnx',tokens=d+'small-tokens.txt',language='es',task='transcribe',num_threads=4)
out=[]
for a,b in zip(cuts[:-1],cuts[1:]):
    s=rec.create_stream(); s.accept_waveform(sr,w[int(max(0,a-0.1)*sr):int(min(total,b+0.1)*sr)]); rec.decode_stream(s)
    out.append((round(a,2),round(b,2),s.result.text.strip())); print(f"{a:5.1f}-{b:5.1f} {s.result.text.strip()}")
json.dump(out,open('asr/segs.json','w'),ensure_ascii=False)
