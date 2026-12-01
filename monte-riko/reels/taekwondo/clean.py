import cv2, numpy as np, subprocess
V='/home/user/Cerebro-de-Claude/editor-de-ia/crudos/taekwondo/taekwondo-comprimido-540p.mp4'
L=cv2.imread('mask_L.png',0); R=cv2.imread('mask_R.png',0)
L[522:]=0
def rect(m,x0,y0,x1,y1,p=5): m[y0-p:y1+p,x0-p:x1+p]=255
for r in [(483,725,517,765),(470,768,527,783),(407,793,530,807)]: rect(R,*r)
for r in [(8,438,57,478),(9,483,65,497),(9,506,130,519)]: rect(L,*r)
def wm(img): return (cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)>200).astype(np.float32)
a=cv2.imread('f0.png'); b=cv2.imread('f4.png')
TL=wm(a[430:530,0:135]); TR=wm(b[720:812,400:535])
cap=cv2.VideoCapture(V)
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','540x960','-r','30','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p','clean_video.mp4'],stdin=subprocess.PIPE)
n=0; usedL=usedR=0
while True:
    ok,f=cap.read()
    if not ok: break
    m=wm(f)
    sl=cv2.minMaxLoc(cv2.matchTemplate(m[400:560,0:200],TL,cv2.TM_CCOEFF_NORMED))[1]
    sr=cv2.minMaxLoc(cv2.matchTemplate(m[700:860,380:540],TR,cv2.TM_CCOEFF_NORMED))[1]
    mask=np.zeros((960,540),np.uint8)
    if sl>0.6: mask|=L; usedL+=1
    if sr>0.6: mask|=R; usedR+=1
    if mask.any():
        f=cv2.inpaint(f,mask,5,cv2.INPAINT_TELEA)
    out.stdin.write(f.tobytes()); n+=1
out.stdin.close(); out.wait(); print(n,usedL,usedR)
