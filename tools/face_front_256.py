# 256px 정면 얼굴 만들기: 보내 준 1254x1254 픽셀 머리 그림 -> 90x91 칸 + 눈 감기 칸
# 사용: python3 tools/face_front_256.py <원본.png>  (결과: /tmp/h256/native.png, /tmp/h256/head256.json)
# 1) 원본 격자 읽기 (땀방울 지우기, 한 칸 약 13.2 x 13.41px)
import sys, os; os.makedirs('/tmp/h256', exist_ok=True)
from PIL import Image
import numpy as np
from collections import deque
a=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
a[918:1012,868:914]=[253,238,229]
px,ox,py,oy=13.2,6.0,13.41,1.25
nx=int((1254-ox)//px); ny=int((1254-oy)//py)
out=np.zeros((ny,nx,3),int)
for j in range(ny):
  for i in range(nx):
    x0=ox+i*px; y0=oy+j*py
    c=a[int(y0+py*.3):int(y0+py*.7)+1, int(x0+px*.3):int(x0+px*.7)+1].reshape(-1,3)
    out[j,i]=np.median(c,0)
# 배경: 가장자리에서 이어진 완전 검정
H,W=ny,nx; bg=np.zeros((H,W),bool); dark=out.max(2)<6
q=deque([(y,x) for y in (0,H-1) for x in range(W)]+[(y,x) for x in (0,W-1) for y in range(H)])
q=deque(p for p in q if dark[p])
for p in q: bg[p]=True
while q:
  y,x=q.popleft()
  for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
    yy,xx=y+dy,x+dx
    if 0<=yy<H and 0<=xx<W and not bg[yy,xx] and dark[yy,xx]: bg[yy,xx]=True; q.append((yy,xx))
ys,xs=np.where(~bg); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
print(nx,ny,'bbox',x0,x1,y0,y1, x1-x0, y1-y0)
img=Image.fromarray(out.astype(np.uint8)).quantize(48,method=Image.MAXCOVERAGE).convert('RGB')
o=np.dstack([np.array(img),np.where(bg,0,255)]).astype(np.uint8)[y0:y1,x0:x1]
Image.fromarray(o,'RGBA').save('/tmp/h256/native.png')
Image.fromarray(o,'RGBA').resize(((x1-x0)*6,(y1-y0)*6),Image.NEAREST).save('/tmp/h256/native_prev.png')
# 귀 밑에 떨어진 머리카락 한 가닥 (축소하면 땀방울처럼 보임) 지우기
a=np.array(Image.open('/tmp/h256/native.png')); a[75:79,71:73,3]=0
rgb=a[:,:,:3].astype(int); op=a[:,:,3]>0
# 2) 어두운 색은 붉은 기 빼고 살짝 푸른 검정으로
cols=[tuple(c) for c in np.unique(rgb[op].reshape(-1,3),axis=0)]
def fix(c):
    if max(c)<90: L=sum(c)/3; return tuple(max(0,min(255,round(v))) for v in (L+1,L-2,L+3))
    return tuple(int(v) for v in c)
chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
pal={chars[i]:'#%02x%02x%02x'%fix(c) for i,c in enumerate(cols)}
inv={c:chars[i] for i,c in enumerate(cols)}
rows=[''.join(inv[tuple(rgb[y,x])] if op[y,x] else '.' for x in range(a.shape[1])) for y in range(a.shape[0])]
# 3) 눈 감기: 눈 상자 안 흰자/눈동자 -> 피부, 아래쪽에 감은 선
import json
skin=inv[(253,236,226)] if (253,236,226) in inv else 't'; dark=inv[min(cols,key=sum)]
over=[]
for (x0,x1,y0,y1,yl) in ((25,38,56,61,59),(52,67,55,60,58)):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            c=rgb[y,x]
            if not op[y,x] or (c[0]>235 and c[0]-c[2]>12): continue
            if sum(c)<70 and y<y0+1: continue
            over.append([x,y,skin])
    for x in range(x0+1,x1): over.append([x,yl-(1 if x in (x0+1,x1-1) else 0),dark])
json.dump({'pal':pal,'rows':rows,'blink':over},open('/tmp/h256/head256.json','w'))
