import math, json
W,H=36,42
G=[['.']*W for _ in range(H)]
fl=lambda v:int(math.floor(v+0.5))
def put(x,y,c,only=None):
    x,y=fl(x),fl(y)
    if 0<=x<W and 0<=y<H and (only is None or G[y][x] in only): G[y][x]=c
def poly(pts,c,only=None):
    for y in range(H):
        for x in range(W):
            px,py=x+0.5,y+0.5; ins=False
            for i in range(len(pts)):
                (x1,y1),(x2,y2)=pts[i],pts[i-1]
                if (y1>py)!=(y2>py) and px < (x2-x1)*(py-y1)/(y2-y1)+x1: ins=not ins
            if ins and (only is None or G[y][x] in only): G[y][x]=c
def ell(cx,cy,rx,ry,c,only=None):
    for y in range(H):
        for x in range(W):
            if ((x+0.5-cx)/rx)**2+((y+0.5-cy)/ry)**2<=1 and (only is None or G[y][x] in only): G[y][x]=c
def line(x0,y0,x1,y1,c,only=None):
    n=int(max(abs(x1-x0),abs(y1-y0)))+1
    for i in range(n+1): put(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c,only)

# 볼륨 있는 머리 (위와 옆으로 부풂)
ell(18,13,18,13.5,'K')
poly([(0,12),(8,13),(7.5,27),(4,30),(0.5,23)],'K')
poly([(28,10),(36,13),(35,20),(31.5,22),(28.5,16)],'K')
# 귀 (오른쪽)
poly([(29.5,19),(33,18.5),(34,22.5),(32.5,27),(30,27)],'M'); line(31.6,21,32,25,'O')
# 얼굴: 광대가 조금 넓고 턱은 V
poly([(7.5,14),(29.5,14),(30.5,22),(28.5,29),(23.5,34.5),(18.5,38),(15.5,37),(10.5,31.5),(7.5,24)],'S')
for y in range(H):
    row=[x for x in range(W) if G[y][x]=='S']
    if not row: continue
    if y>22: G[y][row[0]]='D'
    if y>18: G[y][row[-1]]='M'
    if y>28: G[y][row[-1]]='D'
line(10.5,31.5,15.5,37,'D',only='S'); line(15.5,37.4,18.5,38,'D',only='SM')
# 앞머리: 뭉치 끝이 이마 아래~눈썹선, 사이로 이마가 비침
poly([(6,8),(31,8),(31,13.5),(6,13.5)],'K')
for tx,ty,hw in [(8,19,2.6),(11.5,17,2),(14.5,18.5,1.8),(17.5,16.5,1.6),(20,19,1.8),(23.5,16.5,2),(26.5,18,2.3),(29.5,16.5,1.8)]:
    poly([(tx-hw-1.4,13),(tx+hw+1.4,13),(tx,ty)],'K')
# 머리 명암 (가장자리 어둡고 안쪽 중간톤, 정수리 빛 띠)
ell(18,13,16,11.5,'H',only='K')
ell(18,14.5,13.5,9.5,'K',only='H')
for x in range(7,29):
    y=4.6+((x-17.5)/10.5)**2*3.2
    put(x,y,'L',only='KH'); 
    if 9<x<26: put(x,y+1,'H',only='KHL')
for (a,b,c2,d) in [(12,8,9.5,14),(17,7,16,13),(22,8,24.5,14),(27,10,29,15)]: line(a,b,c2,d,'H',only='K')   # 머리 결
# 앞머리 아래 그늘
for x in range(W):
    for y in range(1,H):
        if G[y][x]=='S' and G[y-1][x]=='K': G[y][x]='B'
# 눈: 위 눈꺼풀 1줄 + 바깥 꼬리, 흰자, 큰 눈동자(5줄), 반사광
def eye(cx,cy,mirror):
    s=-1 if mirror else 1
    poly([(cx-3.8,cy+0.6),(cx+3.8,cy+0.6),(cx+3.2,cy+5),(cx-3.2,cy+5)],'V')
    ell(cx+0.4*s,cy+2.9,2.2,2.6,'I')
    ell(cx+0.4*s,cy+2.1,2.2,1.4,'J',only='I')
    put(cx+0.4*s,cy+3.2,'J')
    put(cx+0.4*s-1,cy+1.9,'W'); put(cx+0.4*s+1,cy+4,'W')
    line(cx-4.2,cy,cx+4.2,cy,'E'); line(cx-3,cy+0.9,cx+3,cy+0.9,'E',only='VIJ')
    put(cx+4.8*s,cy+0.8,'E'); put(cx+5.1*s,cy+1.7,'E')
    line(cx-1.5,cy+5.4,cx+1.5,cy+5.4,'M')
eye(12.5,19.3,True); eye(23.8,19.3,False)
# 눈 위로 살짝 내려온 가는 앞머리 한 가닥
line(15.2,13,14.4,20.5,'K')
# 코: 왼쪽 그늘 선 (3/4 각도)
line(17.2,22.5,15.8,28.3,'N'); line(15.8,28.3,17.8,28.8,'N')
# 입: 가는 선
line(16.6,31.5,19.8,31.5,'R')
json.dump([''.join(r) for r in G],open('/tmp/face/grid.json','w'))
