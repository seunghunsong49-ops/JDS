import math, json, sys
W,H=36,42
G=[['.']*W for _ in range(H)]
def put(x,y,c):
    x,y=int(math.floor(x+0.5)),int(math.floor(y+0.5))
    if 0<=x<W and 0<=y<H: G[y][x]=c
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
    for i in range(n+1):
        x=x0+(x1-x0)*i/n; y=y0+(y1-y0)*i/n
        xi,yi=int(math.floor(x+0.5)),int(math.floor(y+0.5))
        if 0<=xi<W and 0<=yi<H and (only is None or G[yi][xi] in only): G[yi][xi]=c
# 뒤쪽 머리 (얼굴 뒤)
ell(18,13,17.5,13,'K')
poly([(1,10),(9,12),(8,29),(4,31),(1,24)],'K')           # 왼쪽 옆머리
poly([(27,9),(35,12),(34,19),(31,21),(28,15)],'K')       # 오른쪽 옆머리
# 귀
poly([(29.5,19),(33,18.5),(34,22.5),(32.5,27.5),(30,27)],'M')
line(31.5,21,32,25,'O')
# 얼굴
poly([(8,13),(29,13),(30.5,21),(28.5,29),(24,36),(18.5,40.5),(15,39),(10,33),(7.5,25)],'S')
# 얼굴 그늘: 왼쪽 턱선, 오른쪽 볼(귀 쪽), 턱 밑
for y in range(H):
    row=[x for x in range(W) if G[y][x]=='S']
    if not row: continue
    if y>24: G[y][row[0]]='D'
    if y>18: G[y][row[-1]]='M'
    if y>29 and len(row)>1: G[y][row[-1]]='D'
line(10,33,15,39,'D',only='S'); line(15,39.5,18.5,40.5,'D',only='SM')
# 앞머리 (뾰족한 뭉치들이 눈 바로 위까지)
poly([(6,8),(31,8),(31,14),(6,14)],'K')
for tx,ty,hw in [(8.5,19,3),(12.5,18,2.2),(15.5,19,1.8),(18.5,21.5,1.6),(21.5,18,2),(25,18.5,2.5),(28.5,17,2.5),(30.5,16,1.5)]:
    poly([(tx-hw-1.5,13),(tx+hw+1.5,13),(tx,ty)],'K')
# 머리카락 명암
ell(18,13,15,11,'H',only='K')
ell(18,14,13,9,'K',only='H')
for x in range(8,27):  # 빛 띠
    y=5.2+((x-17.5)/10)**2*3
    put(x,y,'L')
    if 10<x<25: put(x,y+1,'H')
line(19,9,23,15,'H',only='K'); line(12,9,10,15,'H',only='K')
# 앞머리 아래 그늘 한 줄
for x in range(W):
    for y in range(1,H):
        if G[y][x]=='S' and G[y-1][x]=='K': G[y][x]='B'
# 눈: 굵은 윗눈꺼풀, 흰자, 큰 회갈색 눈동자, 반사광
def eye(cx,cy,mirror):
    s=-1 if mirror else 1
    poly([(cx-3.6,cy+1),(cx+3.6,cy+1),(cx+3,cy+4.4),(cx-3,cy+4.4)],'V')
    ell(cx,cy+3,2.1,2.4,'I')
    ell(cx,cy+2.2,2.1,1.3,'J',only='I')
    put(cx-0.6,cy+2,'W'); put(cx+0.6,cy+3.6,'V')
    line(cx-4.2,cy,cx+4.2,cy,'E'); line(cx-3.6,cy+1,cx+3.6,cy+1,'E')
    put(cx+4.6*s,cy+1,'E'); put(cx+4.8*s,cy+2,'E')      # 바깥 눈꼬리
    line(cx-2.4,cy+5,cx+2.4,cy+5,'D')
eye(12,19,True); eye(24,19,False)
# 코 (그늘 선)
line(17.5,23,16,28.5,'N'); line(16,28.5,18.5,29,'N')
# 입
line(16,32.5,20,32.3,'R'); put(18,32.5,'Q')
# 땀방울 (선택)
json.dump([''.join(r) for r in G],open('/tmp/face/grid.json','w'))
print('\n'.join(''.join(r) for r in G))
