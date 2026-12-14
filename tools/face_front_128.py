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
def line(x0,y0,x1,y1,c,only=None):
    n=int(max(abs(x1-x0),abs(y1-y0)))+1
    for i in range(n+1): put(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c,only)
def ell(cx,cy,rx,ry,c,only=None):
    for y in range(H):
        for x in range(W):
            if ((x+0.5-cx)/rx)**2+((y+0.5-cy)/ry)**2<=1 and (only is None or G[y][x] in only): G[y][x]=c

# 1) 얼굴 (3/4: 왼쪽 볼선, 턱끝이 약간 왼쪽, 오른쪽에 귀)
face=[(8,12),(29,12),(29.5,20),(28.5,27),(25,32.5),(19.5,37.5),(16.5,38.5),(13.5,36),(10,30),(8,23)]
poly(face,'S')
poly([(29,18.5),(32.5,18),(34,21.5),(33,26.5),(30.5,27.5),(28.8,25)],'M')   # 귀
line(31.2,20.5,32.2,24.5,'O'); put(30.6,22,'O')
for y in range(H):
    row=[x for x in range(W) if G[y][x]=='S']
    if not row: continue
    if y>21: G[y][row[0]]='D'
    if y>26: G[y][row[-1]]='D'
    elif y>17: G[y][row[-1]]='M'
line(13.5,36,16.5,38.5,'D',only='S')

# 2) 머리카락 실루엣: 정수리에서 바깥으로 뻗친 뭉치들
crown=(17,13)
pts=[]
for i,ang in enumerate(range(165,376,15)):
    a=math.radians(ang); r=(15.5 if i%2 else 17.2)
    pts.append((crown[0]+math.cos(a)*r*1.05, crown[1]+math.sin(a)*r*0.92))
hair=[(1.5,16)]+pts+[(33.5,14.5),(31,17.5),(29.5,15.5),(29,12)]
poly(hair+[(8,12),(5,22),(3.5,27),(2,20)],'K')
# 왼쪽 옆머리: 뺨으로 뾰족하게 내려옴
poly([(2,13),(9,12),(8.6,24),(7,29),(5.5,24.5),(4,28),(2.5,21)],'K')
# 3) 앞머리: 길이가 다른 뾰족한 뭉치, 두 가닥은 눈을 살짝 덮음
for tx,ty,l,r in [(9,21,4.5,2.5),(12.5,18,2,2),(15,23,1.8,1.6),(18,18.5,2,2),(21,20.5,2,2),(24.5,17.5,2.2,2.2),(27.5,19,2,2.6),(29.8,16,1.5,1.5)]:
    poly([(tx-l-1,12),(tx+r+1,12),(tx+0.3,ty)],'K')
poly([(6,7),(31,7),(30,16),(7,16)],'K',only='.S')   # 이마는 앞머리로 덮음
for tx,ty,l,r in [(10.5,19.5,2,2),(13.5,18,1.6,1.6),(16,21.5,1.5,1.5),(19,18,1.6,1.6),(21.5,19.5,1.6,1.6),(25,18,2,2),(28,19,1.8,2)]:
    poly([(tx-l-0.8,15.5),(tx+r+0.8,15.5),(tx+0.3,ty)],'K')
# 4) 머리 명암: 정수리 쪽만 살짝 밝고, 결을 따라 짧은 빛 몇 줄
for x0,y0,x1,y1 in [(11,5,9,9),(15,3.5,14,7),(20,4,21.5,7.5),(24.5,6,26.5,9.5)]:
    line(x0,y0,x1,y1,'L',only='KH')
for x0,y0,x1,y1 in [(12,6,10.5,10),(16,5,15.2,8.5),(21,5.5,22.6,9),(13,11,12,15),(22.5,11,23.5,15),(18,10,17.5,14)]:
    line(x0,y0,x1,y1,'H',only='K')
# 앞머리 아래 그늘
for x in range(W):
    for y in range(1,H):
        if G[y][x]=='S' and G[y-1][x]=='K': G[y][x]='B'
# 5) 눈: 아몬드형, 굵은 윗눈꺼풀, 회색 눈동자 (가까운 오른쪽 눈이 더 큼)
def eye(cx,cy,w,near):
    poly([(cx-w,cy+0.8),(cx+w,cy+0.6),(cx+w-1,cy+4),(cx-w+1.2,cy+4.2)],'V')
    ell(cx+0.3,cy+2.6,2.1 if near else 1.8,2.4,'I')
    ell(cx+0.3,cy+1.8,2.1 if near else 1.8,1.3,'J',only='I')
    put(cx-0.6,cy+1.7,'W')
    line(cx-w-0.4,cy+0.6,cx-w*0.3,cy-0.2,'E'); line(cx-w*0.3,cy-0.2,cx+w+0.6,cy+0.3,'E')
    line(cx-w+0.6,cy+0.9,cx+w-0.2,cy+0.9,'E',only='VIJ')
    put(cx+w+1,cy+1.3,'E')
    line(cx-1.4,cy+4.9,cx+1.6,cy+4.9,'M',only='S')
eye(12,20.5,2.9,False); eye(23.2,20.5,3.5,True)
# 6) 코 / 입 / 턱 그늘
line(17.8,22.5,15.9,28.2,'N'); line(15.9,28.2,17.6,28.7,'N'); put(18.4,28.6,'M')
line(15.6,32.3,19.2,32.1,'R'); put(17.4,32.3,'Q')
line(19,37,24,32.8,'M',only='S')
json.dump([''.join(r) for r in G],open('/tmp/face/grid.json','w'))
