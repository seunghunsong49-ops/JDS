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

# 자료 한 장(얼굴 클로즈업)에서 잰 위치를 36x42 칸에 옮김. 머리가 살짝 기울어 오른쪽 눈이 조금 높다.
# 1) 머리 뒤쪽 실루엣 (둥근 정수리, 오른쪽 위로 살짝 뻗친 뭉치)
ell(18,13.5,17.3,13.8,'K')
poly([(0.5,14),(7,14),(7,27),(4.5,29),(1.5,26.5)],'K')        # 왼쪽 옆머리 (뺨 옆으로 내려옴)
poly([(27,6),(33,8.5),(35.5,13),(33.5,17),(30,19)],'K')        # 오른쪽 위 볼륨
for tx,ty in [(31.5,3.5),(34.5,9),(6,3.2),(2,9)]: poly([(tx-2.5,ty+3.5),(tx+2.5,ty+3.5),(tx,ty)],'K')
# 2) 얼굴 (턱이 길고 V, 턱끝은 가운데보다 약간 오른쪽 아래)
face=[(6.8,16),(29,13),(30.2,22),(29.6,31.5),(24.5,37.2),(20.4,41.2),(17.2,39.8),(11.2,34.5),(6.6,29.5),(6.4,22)]
poly(face,'S')
poly([(29.8,21),(33,20.5),(34.4,24),(33.2,29.2),(30.6,30),(29.4,27)],'M')   # 귀
line(31.6,22.6,32.4,27,'O'); put(31,24.5,'O'); put(32.8,23,'D')
for y in range(H):
    row=[x for x in range(W) if G[y][x]=='S']
    if not row: continue
    if y>23: G[y][row[0]]='D'
    if y>27: G[y][row[-1]]='D'
    elif y>19: G[y][row[-1]]='M'
line(11.2,34.5,17.2,39.8,'D',only='S'); line(17.2,40.2,20.4,41.2,'D',only='SM')
line(24.5,37,29,31,'M',only='S')
# 3) 앞머리: 이마를 덮고 눈 위로 뾰족하게, 왼쪽 눈 위로 긴 가닥
poly([(5,8),(31,6),(30.5,15.5),(6,17.5)],'K',only='.S')
for tx,ty,l,r in [(7.5,24,1.6,2.2),(10.5,20.2,1.6,1.8),(13.5,21.8,1.4,1.6),(16.2,22.6,1.4,1.4),(18.8,19,1.4,1.6),(21.4,18.6,1.4,1.4),(24.2,17.2,1.6,1.6),(27.2,16.5,1.6,1.8),(29.5,18.2,1.2,1.2)]:
    poly([(tx-l-0.9,15),(tx+r+0.9,14.4),(tx+0.2,ty)],'K')
# 4) 머리 결 (정수리에서 앞으로 흐르는 빛 몇 줄)
for x0,y0,x1,y1 in [(12.5,4.5,11.5,7.5),(19,4,18.8,7),(25,5.5,26.2,8.5)]:
    line(x0,y0,x1,y1,'L',only='KH')
for x0,y0,x1,y1 in [(10,7,8,12.5),(14,5,12.6,10),(19,4.5,18.6,9.5),(24,5.5,25.6,10.5),(12,13,11,19),(17.4,13,16.6,20),(22,13,22.6,17),(26.5,12,27.4,15.5)]:
    line(x0,y0,x1,y1,'H',only='K')
# 앞머리 아래 그늘
for x in range(W):
    for y in range(1,H):
        if G[y][x]=='S' and G[y-1][x]=='K': G[y][x]='B'
# 5) 눈 (왼쪽 22줄, 오른쪽 20.5줄: 기울어짐). 굵은 윗선, 흰자, 큰 회색 눈동자
def eye(cx,cy,w,tilt):
    poly([(cx-w,cy+0.9+tilt),(cx+w,cy+0.7-tilt),(cx+w-1,cy+4-tilt),(cx-w+1,cy+4.2+tilt)],'V')
    ell(cx+0.2,cy+2.5,2.2,2.5,'I')
    ell(cx+0.2,cy+1.7,2.2,1.3,'J',only='I')
    put(cx+0.2,cy+2.8,'J'); put(cx-0.7,cy+1.6,'W')
    line(cx-w-0.6,cy+0.9+tilt,cx+w+0.6,cy+0.1-tilt,'E'); line(cx-w+0.4,cy+1+tilt,cx+w-0.2,cy+0.8-tilt,'E',only='VIJ')
    put(cx+w+1.1,cy+0.9-tilt,'E')
    line(cx-1.5,cy+5,cx+1.6,cy+4.8,'M',only='S')
eye(11,21.4,3.1,0.2); eye(23.1,19.8,3.6,0.2)
# 6) 코 (길게 내려오는 그늘 선 + 콧망울), 입 (살짝 처진 일자), 땀방울
line(15.2,23.2,14.6,29.6,'N'); line(14.6,29.6,16.6,30.2,'N'); put(17.2,30.1,'M')
line(15.6,33.4,20.2,33.2,'R'); put(17.8,33.5,'Q'); put(15.2,33.8,'M')
json.dump([''.join(r) for r in G],open('/tmp/face/grid.json','w'))
