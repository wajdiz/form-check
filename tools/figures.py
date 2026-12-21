# Run: python3 tools/figures.py  -> prints the FIGS object pasted into js/data.js
# Generates stick figures for exercises whose base-movement picture is wrong.
# Joints are placed from anchors (shoulder S, hip P, hand W, foot A); elbows and knees are solved with two-bone IK.
import math, json
UA,FA,TH,SH,NECK=38,36,42,42,24
def ik(a,b,l1,l2,hint):
    dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1e-6
    if d>=l1+l2: return (a[0]+dx*l1/(l1+l2), a[1]+dy*l1/(l1+l2))   # out of reach: keep anchors, straighten limb
    x=(l1*l1-l2*l2+d*d)/(2*d); h=math.sqrt(max(0,l1*l1-x*x)); ux,uy=dx/d,dy/d
    c=[(a[0]+ux*x-uy*h*s, a[1]+uy*x+ux*h*s) for s in (1,-1)]
    m=(a[0]+ux*x,a[1]+uy*x)
    return max(c,key=lambda p:(p[0]-m[0])*hint[0]+(p[1]-m[1])*hint[1])
def head(S,P):
    dx,dy=S[0]-P[0],S[1]-P[1]; d=math.hypot(dx,dy); return (S[0]+dx/d*NECK, S[1]+dy/d*NECK)
def frame(f, front=False):
    o={}
    if front:
        for k in ("S","S2","P","P2","W","W2","A","A2"): o[k]=f[k]
        sm=((f["S"][0]+f["S2"][0])/2,(f["S"][1]+f["S2"][1])/2); pm=((f["P"][0]+f["P2"][0])/2,(f["P"][1]+f["P2"][1])/2)
        o["H"]=f.get("H") or head(sm,pm)
        o["E"]=f.get("E") or ik(f["S"],f["W"],UA,FA,f.get("eh",(-1,0)))
        o["E2"]=f.get("E2") or ik(f["S2"],f["W2"],UA,FA,f.get("e2h",(1,0)))
        o["K"]=f.get("K") or ik(f["P"],f["A"],TH,SH,f.get("kh",(-1,0)))
        o["K2"]=f.get("K2") or ik(f["P2"],f["A2"],TH,SH,f.get("k2h",(1,0)))
        return o
    S,P=f["S"],f["P"]; o.update(S=S,P=P,H=f.get("H") or head(S,P))
    if "W" in f: o["W"]=f["W"]; o["E"]=f.get("E") or ik(S,f["W"],UA,FA,f.get("eh",(0,1)))
    o["A"]=f["A"]; o["K"]=f.get("K") or ik(P,f["A"],TH,SH,f.get("kh",(1,0)))
    if "W2" in f: o["W2"]=f["W2"]; o["E2"]=f.get("E2") or ik(S,f["W2"],UA,FA,f.get("e2h",f.get("eh",(0,1))))
    if "A2" in f: o["A2"]=f["A2"]; o["K2"]=f.get("K2") or ik(P,f["A2"],TH,SH,f.get("k2h",f.get("kh",(1,0))))
    return o
FIGS={}
def fig(key,sl,wl,start,work,ground=None,props=(),front=False):
    s,w=frame(start,front),frame(work,front)
    pts=[p for fr in (s,w) for p in fr.values()]+[q for pr in props for q in (pr[:2],pr[2:])]
    if ground is not None: pts+= [(min(p[0] for p in pts),ground)]
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    x0,x1,y0,y1=min(xs)-12,max(xs)+12,min(ys)-12,max(ys)+(2 if ground is not None else 12)
    sc=min(1.15,200/(x1-x0),184/(y1-y0))
    ox=10+(200-(x1-x0)*sc)/2-x0*sc; oy=192-(y1-y0)*sc-y0*sc if ground is not None else 8+(184-(y1-y0)*sc)/2-y0*sc
    T=lambda p:[round(p[0]*sc+ox),round(p[1]*sc+oy)]
    FIGS[key]={"ground":round(ground*sc+oy) if ground is not None else None,
      "props":[T(p[:2])+T(p[2:]) for p in props], "front":front,
      "startLabel":sl,"workLabel":wl,
      "start":{k:T(v) for k,v in s.items()},"work":{k:T(v) for k,v in w.items()}}
def box(x0,y0,x1,y1): return [(x0,y0,x1,y0),(x0,y0,x0,y1),(x1,y0,x1,y1)]
G=186
stand=dict(S=(100,58),P=(100,108),A=(102,G))
# --- lying presses
bench=[(40,128,125,128),(50,128,50,170),(115,128,115,170)]
fig("bench","Bar at chest","Arms straight",dict(S=(60,118),P=(110,118),E=(84,148),W=(80,112),A=(150,170)),dict(S=(60,118),P=(110,118),W=(60,44),A=(150,170)),170,bench)
fig("inclinebench","Bar at chest","Arms straight",dict(S=(70,92),P=(114,118),E=(94,122),W=(90,86),A=(152,170)),dict(S=(70,92),P=(114,118),W=(68,20),A=(152,170)),170,[(122,128,62,95),(112,128,112,170),(70,100,70,170)])
fig("floorpress","Elbows on floor","Arms straight",dict(S=(60,160),P=(110,160),E=(96,166),W=(96,130),A=(150,166),kh=(0,-1)),dict(S=(60,160),P=(110,160),W=(60,86),A=(150,166),kh=(0,-1)),166)
fig("skull","Bar to forehead","Arms straight",dict(S=(60,118),P=(110,118),E=(54,81),W=(38,106),A=(150,170)),dict(S=(60,118),P=(110,118),W=(64,44),A=(150,170)),170,bench)
# --- bent over
bent=dict(S=(136,86),P=(88,106),A=(96,G))
fig("bentrow","Arms hanging","Pulled to hip",dict(bent,W=(138,160)),dict(bent,E=(102,72),W=(100,106)),G)
fig("kickback","Elbow bent","Arm straight back",dict(bent,W=(108,134),E=(100,110)),dict(bent,W=(64,96),E=(100,110)),G)
fig("rearfly","Arms down","Arms out",dict(S=(90,96),S2=(130,96),P=(98,112),P2=(122,112),A=(94,196),A2=(126,196),H=(110,84),W=(94,168),W2=(126,168)),dict(S=(90,96),S2=(130,96),P=(98,112),P2=(122,112),A=(94,196),A2=(126,196),H=(110,84),W=(22,98),W2=(198,98)),196,front=True)
# --- front-view standing moves
def fstand(**kw):
    d=dict(S=(88,62),S2=(132,62),P=(97,112),P2=(123,112),A=(95,196),A2=(125,196),W=(84,134),W2=(136,134)); d.update(kw); return d
fig("raise","Arms down","Shoulder height",fstand(),fstand(W=(16,66),W2=(204,66)),196,front=True)
fig("yraise","Arms down","Arms in a Y",fstand(),fstand(W=(40,0),W2=(180,0),eh=(-1,0)),196,front=True)
fig("pullapart","Hands together","Arms out",fstand(W=(104,84),W2=(116,84),eh=(-1,1),e2h=(1,1)),fstand(W=(16,66),W2=(204,66)),196,front=True)
fig("jack","Arms down, feet together","Arms up, feet apart",fstand(),fstand(W=(66,4),W2=(154,4),A=(62,196),A2=(158,196)),196,front=True)
fig("sidebend","Upright","Bent to the side",fstand(),fstand(S=(104,68),S2=(144,84),W=(84,118),eh=(-1,0),W2=(158,156),e2h=(1,0)),196,front=True)
fig("latlunge","Standing","Bent to one side",fstand(W=(102,110),W2=(118,110)),fstand(S=(60,96),S2=(100,96),P=(70,142),P2=(96,142),A=(46,196),A2=(176,196),W=(78,132),W2=(92,132),kh=(-1,0)),196,front=True)
rus=dict(P=(98,168),P2=(122,168),K=(80,138),A=(88,176),K2=(140,138),A2=(132,176))
fig("russian","Hands to one side","Hands to the other side",
    dict(rus,S=(84,118),S2=(122,112),W=(40,164),W2=(48,168),eh=(-1,-1),e2h=(0,1)),
    dict(rus,S=(98,112),S2=(136,118),W=(172,168),W2=(180,164),eh=(0,1),e2h=(1,-1)),180,front=True)
# --- hanging
bar=[(50,14,160,14)]
hang=dict(S=(100,90),P=(100,140),W=(104,16),A=(98,224))
fig("pullup","Arms straight","Chin over bar",hang,dict(S=(102,40),P=(100,90),W=(104,16),eh=(1,0.5),A=(98,174)),None,bar)
fig("hangknee","Hanging","Knees up",hang,dict(hang,K=(142,140),A=(142,182)),None,bar)
def onLine(S,A,d):
    L=math.hypot(A[0]-S[0],A[1]-S[1]); return (S[0]+(A[0]-S[0])*d/L, S[1]+(A[1]-S[1])*d/L)
IA=(219,158); I0=(96,104); I1=(IA[0]-134*0.6954,IA[1]-134*0.7186)
fig("invrow","Arms straight","Chest to bar",dict(S=I0,P=onLine(I0,IA,50),W=(122,32),A=IA),dict(S=I1,P=onLine(I1,IA,50),W=(122,32),eh=(1,1),A=IA),158,[(80,30,170,30),(86,30,86,158),(164,30,164,158)])
fig("doorrow","Leaning back","Pulled in",dict(S=(120,76),P=(99,122),W=(46,86),A=(70,G)),dict(S=(92,70),P=(83,119),W=(46,86),eh=(0,1),A=(70,G)),G,[(40,10,40,G)])
# --- dips, pikes, handstand
fig("dip","Arms straight","Elbows bent",dict(S=(72,40),P=(80,90),W=(66,112),A=(140,160),kh=(0,-1)),dict(S=(76,70),P=(84,120),W=(66,112),eh=(-1,0),A=(140,160),kh=(0,-1)),160,[(20,110,70,110),(30,110,30,160)])
fig("pike","Hips high, arms straight","Head toward the floor",dict(S=(82,135),P=(122,105),W=(23,180),A=(160,180)),dict(S=(48,159),P=(86,126),W=(23,180),eh=(1,-0.4),A=(160,180),H=(30,175)),180)
fig("hspu","Arms straight","Head toward the floor",dict(S=(124,112),P=(140,62),W=(120,G),A=(146,-22)),dict(S=(124,158),P=(138,110),W=(120,G),eh=(-1,0),A=(146,26)),G,[(152,-30,152,G)])
# --- floor work on the back
fl=172
fig("crunchfloor","Lying, knees bent","Shoulders lifted",dict(S=(70,164),P=(120,164),W=(54,150),eh=(0,-1),A=(162,fl),kh=(0,-1)),dict(S=(82,132),P=(120,164),W=(66,116),eh=(0,-1),A=(162,fl),kh=(0,-1)),fl)
fig("situp","Lying, knees bent","Sitting up",dict(S=(70,164),P=(120,164),W=(54,150),eh=(0,-1),A=(162,fl),kh=(0,-1)),dict(S=(112,115),P=(120,164),W=(150,108),A=(162,fl),kh=(0,-1)),fl)
fig("toetouch","Legs up","Hands to toes",dict(S=(70,164),P=(120,164),W=(20,160),A=(124,80)),dict(S=(86,130),P=(120,164),W=(120,84),A=(124,80)),fl)
fig("vup","Lying flat","Hands to feet",dict(S=(70,166),P=(120,166),W=(-4,166),A=(204,166)),dict(S=(100,122),P=(120,166),W=(150,98),A=(164,92)),fl)
fig("legraise","Legs down","Legs up",dict(S=(70,166),P=(120,166),W=(110,168),A=(204,166)),dict(S=(70,166),P=(120,166),W=(110,168),A=(126,82)),fl)
fig("revcrunch","Knees bent","Knees to chest",dict(S=(70,166),P=(120,166),W=(110,168),A=(168,124),kh=(0,-1)),dict(S=(70,166),P=(116,150),W=(110,168),A=(106,100),kh=(1,-1)),fl)
fig("flutter","One leg up","Other leg up",dict(S=(70,164),P=(120,164),W=(110,168),A=(200,138),A2=(200,160)),dict(S=(70,164),P=(120,164),W=(110,168),A=(200,160),A2=(200,138)),fl)
fig("deadbug","Arms and knees up","Opposite arm and leg out",
    dict(S=(70,164),P=(120,164),W=(72,92),W2=(74,94),A=(168,122),A2=(166,124),kh=(0,-1),k2h=(0,-1)),
    dict(S=(70,164),P=(120,164),W=(4,150),W2=(74,94),A=(204,150),A2=(166,124),kh=(0,-1),k2h=(0,-1)),fl)
fig("bicycle","Right knee in","Left knee in",dict(S=(82,134),P=(120,164),W=(66,118),eh=(0,-1),A=(126,120),kh=(0,-1),A2=(202,146)),dict(S=(82,134),P=(120,164),W=(66,118),eh=(0,-1),A=(202,146),A2=(126,120),k2h=(0,-1)),fl)
fig("kneetuck","Legs out","Knees in",dict(S=(80,124),P=(112,166),W=(64,170),A=(196,148)),dict(S=(86,122),P=(112,166),W=(64,170),A=(140,138),kh=(0,-1)),172)
# --- floor work face down / all fours
fig("superman","Lying face down","Arms and legs lifted",dict(S=(60,164),P=(110,164),W=(-12,164),A=(194,166)),dict(S=(62,150),P=(110,164),W=(-8,128),A=(190,142)),170)
allf=dict(S=(64,112),P=(114,112),W=(64,G),K=(116,154),A=(160,G))
fig("donkey","On all fours","Heel to the ceiling",dict(allf),dict(S=(64,112),P=(114,112),W=(64,G),K=(156,112),A=(158,70),A2=(160,G),K2=(116,154)),G)
fig("glutekick","On all fours","Leg straight back",dict(allf),dict(S=(64,112),P=(114,112),W=(64,G),A=(196,92),A2=(160,G),K2=(116,154)),G)
fig("hydrant","On all fours","Knee out to the side",dict(allf),dict(S=(64,112),P=(114,112),W=(64,G),K=(118,124),A=(158,128),A2=(160,G),K2=(116,154)),G)
fig("bear","Knees off the floor","Step forward",dict(S=(64,112),P=(114,112),W=(64,G),A=(160,G),K=(122,158)),dict(S=(70,112),P=(120,112),W=(46,G),A=(150,G),K=(118,158)),G)
plank=dict(S=(60,112),P=(102,140),W=(60,G),A=(172,G))
fig("mountain","Plank","Knee to chest",plank,dict(plank,A=(104,176),kh=(0,-1),A2=(172,G)),G)
fig("burpee","Standing","Plank",dict(S=(100,58),P=(100,108),A=(102,G),W=(108,-12)),plank,G)
fig("inchworm","Hands to the floor","Plank",dict(S=(128,150),P=(100,108),W=(124,G),A=(102,G)),plank,G)
fig("sidelegraise","Legs together","Top leg up",dict(S=(56,160),P=(106,160),A=(190,160),A2=(190,166),W=(40,140),E=(40,166)),dict(S=(56,160),P=(106,160),A=(176,102),A2=(190,166),W=(40,140),E=(40,166)),170)
# --- standing extras
fig("highknee","Standing","Knee up",dict(stand,W=(110,128),A2=(98,G)),dict(stand,W=(126,96),A=(140,148),kh=(0,-1),A2=(98,G)),G)
fig("tuckjump","Crouch","Knees tucked in the air",dict(S=(126,96),P=(88,126),A=(112,G),W=(72,150)),dict(S=(100,40),P=(100,90),A=(118,124),kh=(1,-1),W=(128,86)),G)
fig("boxjump","Crouch","Landed on the box",dict(S=(96,96),P=(58,126),A=(80,G),W=(40,150)),dict(S=(150,42),P=(150,92),A=(152,146),W=(170,110)),G,box(120,146,190,G))
fig("broadjump","Arms back","Land forward",dict(S=(96,96),P=(58,126),A=(80,G),W=(30,140)),dict(S=(170,96),P=(132,126),A=(156,G),W=(206,104)),G)
fig("stepup","Foot on the box","Standing on the box",dict(stand,A=(136,146),A2=(98,G)),dict(S=(136,20),P=(136,70),A=(140,146),A2=(126,146),k2h=(-1,0)),G,box(112,146,176,G))
fig("pistol","One leg out front","Low on one leg",dict(stand,W=(130,110),A2=(146,150)),dict(S=(126,110),P=(96,150),A=(110,G),W=(176,110),A2=(180,150)),G)
fig("reachsquat","Standing","Squat, arms up",dict(stand,W=(104,-10)),dict(S=(128,94),P=(88,126),A=(112,G),W=(150,20)),G)
fig("thruster","Squat, hands at shoulders","Standing, arms overhead",dict(S=(128,94),P=(88,126),A=(112,G),W=(140,86),eh=(1,1)),dict(stand,W=(104,-10)),G)
fig("wallsit","Back on the wall","Thighs level",dict(S=(96,58),P=(96,108),A=(104,G)),dict(S=(96,96),P=(96,146),A=(140,G),kh=(0,-1)),G,[(86,10,86,G)])
fig("chairsquat","Standing","Sit to the chair",dict(S=(100,58),P=(100,108),A=(112,G)),dict(S=(128,94),P=(88,126),A=(112,G)),G,[(56,134,96,134),(60,134,60,G),(92,134,92,G),(56,134,56,80)])
fig("wallslide","Arms at shoulder height","Arms overhead",dict(stand,W=(112,30),eh=(1,1)),dict(stand,W=(108,-14)),G,[(90,0,90,G)])
# --- push-up variants
fig("inclinepu","Arms straight","Chest to the bench",dict(S=(64,72),P=(102,104),W=(64,146),A=(200,G)),dict(S=(76,118),P=(120,142),W=(64,146),eh=(1,0),A=(200,G)),G,box(36,146,92,G))
fig("declinepu","Arms straight","Chest to the floor",dict(S=(52,112),P=(101,124),W=(52,G),A=(196,146)),dict(S=(58,166),P=(107,160),W=(52,G),eh=(1,0),A=(196,146)),G,box(166,146,214,G))
fig("kneepu","Arms straight","Chest low",dict(S=(60,112),P=(94,149),W=(60,G),K=(128,G),A=(162,160)),dict(S=(64,164),P=(110,180),W=(60,G),eh=(1,0),K=(128,G),A=(162,160)),G)
# --- legs with props
fig("bulgarian","Rear foot on the bench","Low",dict(S=(100,58),P=(100,108),A=(132,G),A2=(46,150)),dict(S=(104,88),P=(100,138),A=(132,G),A2=(46,150),k2h=(0,1)),G,box(20,150,70,G))
fig("hipthrust","Hips low","Hips up",dict(S=(66,116),P=(108,150),A=(160,G)),dict(S=(66,116),P=(114,118),A=(160,G),kh=(0,-1)),G,box(20,120,70,G))
fig("srdl","Standing on one leg","Hinged, back leg up",dict(stand,W=(104,130),A2=(86,G)),dict(S=(150,102),P=(100,108),A=(102,G),W=(150,176),A2=(16,110)),G)
fig("backext","Upper body down","Body in a straight line",dict(S=(88,158),P=(110,112),A=(186,148),W=(100,140),E=(80,134)),dict(S=(65,91),P=(110,112),A=(186,148),W=(80,110),E=(76,86)),None,[(96,118,126,124),(176,156,200,150),(110,124,110,190),(190,153,190,190)])
fig("lyingcurl","Legs straight","Heels to hips",dict(S=(60,132),P=(110,132),A=(194,132),W=(20,142)),dict(S=(60,132),P=(110,132),A=(146,92),kh=(0,1),W=(20,142)),None,[(30,142,190,142),(50,142,50,186),(170,142,170,186)])
# --- arms
fig("seatedcurl","Arm hanging","Curled up",dict(S=(118,76),P=(100,124),A=(150,G),W=(130,168),E=(128,124)),dict(S=(118,76),P=(100,124),A=(150,G),W=(118,94),E=(128,124)),G,[(70,130,120,130),(80,130,80,G)])
fig("preacher","Arm down the pad","Curled up",dict(S=(100,62),P=(98,112),A=(102,G),W=(164,142),E=(128,104)),dict(S=(100,62),P=(98,112),A=(102,G),W=(118,66),E=(128,104)),G,[(112,86,152,136),(132,111,132,G)])
fig("inclinecurl","Arms hanging","Curled up",dict(S=(76,82),P=(108,124),A=(156,G),W=(78,156),E=(76,120)),dict(S=(76,82),P=(108,124),A=(156,G),W=(104,94),E=(76,120)),G,[(56,64,104,134),(104,134,104,G)])
fig("cablecrunch","Kneeling tall","Crunched down",dict(S=(108,70),P=(100,120),K=(102,166),A=(58,182),W=(118,58),E=(124,84)),dict(S=(140,128),P=(100,120),K=(102,166),A=(58,182),W=(154,116),E=(150,140)),186)
fig("standpress","Hands at chest","Arms straight forward",dict(stand,A=(120,G),A2=(76,G),W=(118,74),eh=(-1,0.4)),dict(stand,A=(120,G),A2=(76,G),W=(172,64)),G)
fig("swing","Bell between the legs","Bell at chest height",dict(S=(134,82),P=(92,108),A=(104,G),W=(98,142)),dict(S=(100,58),P=(100,108),A=(104,G),W=(172,60)),G)
print("const FIGS="+json.dumps(FIGS,separators=(",",":"))+";")
