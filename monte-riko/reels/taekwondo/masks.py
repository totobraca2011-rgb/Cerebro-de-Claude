import cv2, numpy as np
V='/home/user/Cerebro-de-Claude/editor-de-ia/crudos/taekwondo/taekwondo-comprimido-540p.mp4'
cap=cv2.VideoCapture(V)
frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(f)
F=np.array(frames); print(F.shape)
np.save('frames_small.npy',F[:, :, :, :]) if False else None
def mk(f0,f1,box,name,thr):
    x0,y0,x1,y1=box
    sub=F[f0:f1,y0:y1,x0:x1].astype(np.int16)
    mn=sub.min(axis=3).min(axis=0)           # min over time of min channel => stays high only for white
    m=(mn>thr).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((3,3),np.uint8),iterations=2)
    full=np.zeros(F.shape[1:3],np.uint8); full[y0:y1,x0:x1]=m
    cv2.imwrite(name,full); print(name,(full>0).sum())
mk(0,100,(0,425,150,535),'mask_L.png',150)
mk(110,1790,(395,715,540,815),'mask_R.png',120)
mk(0,1800,(370,912,540,960),'mask_C.png',120)
