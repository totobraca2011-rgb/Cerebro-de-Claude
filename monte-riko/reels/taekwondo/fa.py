import numpy as np, soundfile as sf, onnxruntime as ort, kaldi_native_fbank as knf, json, unicodedata, re, sys
D='asr/sherpa-onnx-nemo-fast-conformer-ctc-es-1424/'
vocab={}
for l in open(D+'tokens.txt',encoding='utf-8'):
    t,i=l.rstrip('\n').rsplit(' ',1); vocab[t]=int(i)
BLANK=1024
w,sr=sf.read('wav/a.wav',dtype='float32')
o=knf.FbankOptions(); o.frame_opts.dither=0; o.frame_opts.window_type='hann'; o.frame_opts.snip_edges=False; o.frame_opts.remove_dc_offset=False; o.frame_opts.preemph_coeff=0; o.frame_opts.samp_freq=16000; o.mel_opts.num_bins=80; o.mel_opts.high_freq=0; o.use_energy=False
f=knf.OnlineFbank(o); f.accept_waveform(16000,w); f.input_finished()
X=np.stack([f.get_frame(i) for i in range(f.num_frames_ready)])      # T x 80
X=(X-X.mean(0))/(X.std(0)+1e-5)
s=ort.InferenceSession(D+'model.onnx')
lp=s.run(None,{'audio_signal':X.T[None].astype(np.float32),'length':np.array([X.shape[0]],dtype=np.int64)})[0][0]   # T' x 1025
T=lp.shape[0]; fr=len(w)/sr/T
print('frames',T,'seg',round(fr,4))
inv={v:k for k,v in vocab.items()}
g=lp.argmax(1); out=[];prev=-1
for x in g:
    if x!=prev and x!=BLANK: out.append(inv[x])
    prev=x
print(''.join(out).replace('▁',' '))
np.save('lp.npy',lp); json.dump({'fr':fr},open('lp.json','w'))
