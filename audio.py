import numpy as np, wave
import json
SR=44100; D=120; N=SR*D
TL=json.load(open('src/timeline.json'))
def V(s):  # waktu koreografi -> waktu video
    return s+sum(n for at,n in TL['holds'] if at<s)
def S(T):
    s=T
    for at,n in TL['holds']: s-=min(n,max(0,s-at))
    return s
rng=np.random.default_rng(7)
mix=np.zeros((N,2))
def add(t,sig,vol=1,pan=0):
    i=int(t*SR); n=min(len(sig),N-i)
    if n<=0: return
    mix[i:i+n,0]+=sig[:n]*vol*min(1,1-pan); mix[i:i+n,1]+=sig[:n]*vol*min(1,1+pan)
def T(d): return np.arange(int(d*SR))/SR
def env(t,a,r): return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(t[-1]-t)/r))
def low(x,k):
    c=np.cumsum(np.concatenate([np.zeros(k),x])); return (c[k:]-c[:-k])/k
def noise(d): return rng.uniform(-1,1,int(d*SR))
def hz(m): return 440*2**((m-69)/12)
def pad(m,d):
    t=T(d); s=sum(np.sin(2*np.pi*hz(m)*f*t)+0.3*np.sin(4*np.pi*hz(m)*f*t) for f in (0.997,1,1.004))
    return s/4*env(t,0.8,0.8)
def pluck(m,d=0.25):
    t=T(d); return (np.sin(2*np.pi*hz(m)*t)+0.4*np.sign(np.sin(2*np.pi*hz(m)*t)))*np.exp(-t*12)*0.7
def kick():
    t=T(0.35); return np.sin(2*np.pi*np.cumsum(45+110*np.exp(-t*30))/SR)*np.exp(-t*9)
def snare():
    t=T(0.2); return (noise(0.2)-low(noise(0.2),6))*np.exp(-t*22)
def hat():
    t=T(0.06); x=noise(0.06); return (x-low(x,3))*np.exp(-t*70)
def boom(d):
    t=T(d); return np.tanh(2*(np.sin(2*np.pi*np.cumsum(30+70*np.exp(-t*4))/SR)+low(noise(d),40)*4*np.exp(-t*2)))*np.exp(-t*3/d*1.5)*env(t,0.004,0.1)
def punch():
    t=T(0.3); return np.sin(2*np.pi*np.cumsum(60+160*np.exp(-t*40))/SR)*np.exp(-t*14)+low(noise(0.3),4)*np.exp(-t*30)*1.5
def whoosh(d):
    t=T(d); return low(noise(d),14)*np.sin(np.pi*t/d)**2*3
def rise(d,f0,f1):
    t=T(d); ph=2*np.pi*np.cumsum(f0*(f1/f0)**(t/d))/SR
    return (np.sin(ph)+0.5*np.sin(1.5*ph)+low(noise(d),8)*1.5)*(t/d)**1.5*env(t,0.05,0.05)*0.5
def zap(d=0.4):
    t=T(d); x=noise(d); return (x-low(x,4))*(rng.random(len(t)//400+1).repeat(400)[:len(t)]>0.6)*np.exp(-t*6)
def fire(d):
    t=T(d); x=low(noise(d),30)*3; crack=noise(d)*(rng.random(len(t))>0.9993)
    return (x+crack*2)*env(t,0.5,0.5)

# Musik: D minor, 120 bpm
BEAT=0.5
chords=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]]
for bar in range(60):
    T0=bar*2.0; t0=S(T0); ch=chords[bar%4]
    held = any(at<=t0<=at+0.01 for at,n in TL["holds"])
    soft = held or t0<20 or 64<=t0<70 or t0>=86
    for m in ch: add(T0,pad(m,2.4),0.07 if soft else 0.055)
    if held or T0<4 or 64<=t0<70 or t0>=86: continue
    drive = 28<=t0<64 or 78<=t0<84
    for b in range(4):
        tb=T0+b*BEAT
        if drive or b%2==0: add(tb,kick(),0.4 if drive else 0.22)
        if drive and b%2==1: add(tb,snare(),0.2)
        for h in range(2):
            add(tb+h*0.25,pluck(ch[0]-12),0.14 if drive else 0.07)
            if drive: add(tb+h*0.25,hat(),0.09,0.3)
            if t0>=21: add(tb+h*0.25,pluck(ch[(b*2+h)%4]+12),0.05,-0.3)
# Nada penutup
for m in (50,57,62,65,69,74): add(V(86),pad(m,4),0.08)

def fx(t,*args): add(V(t),*args)
# Efek suara mengikuti adegan
for t,s in [(5.6,-.5),(13.6,.5)]:
    fx(t,whoosh(1.4),0.5,s); fx(t+1.4,boom(1.2),0.55,s)
fx(21,fire(7),0.22,-.5)
for k in range(14): fx(21+k*0.5,zap(),0.12,.5)
fx(21.5,rise(5.5,70,500),0.3)
fx(28,whoosh(3),0.5)
fx(31,boom(2),0.8); fx(31,zap(0.8),0.35)
for t,v in [(37.6,.5),(38.8,.5),(40.7,.7),(42.1,.7),(43.4,.55),(44.4,.65)]:
    fx(t-0.28,whoosh(0.32),0.35); fx(t,punch(),v)
for t in (47.5,49.8,48.5):
    fx(t,whoosh(0.8),0.5); fx(t,rise(0.5,900,200),0.25)
for t,v in [(48.3,.55),(50.3,.55),(52.2,.7)]: fx(t,boom(1.1),v)
fx(54.4,whoosh(1.4),0.6)
for t,v in [(56.7,.75),(59.1,.5),(62,.75)]:
    fx(t-0.3,whoosh(0.35),0.4); fx(t,punch(),v); fx(t,boom(0.9),v*0.5)
fx(63,whoosh(1.4),0.6); fx(64.5,boom(1.5),0.7,-.6)
fx(71,fire(8),0.3,-.6); fx(71,rise(8,55,700),0.4)
for k in range(16): fx(71+k*0.5,zap(),0.16,.6)
t=T(4.8); beam=(np.sin(2*np.pi*110*t)+np.sign(np.sin(2*np.pi*165*t))*0.4+low(noise(4.8),5)*2)*(0.75+0.25*np.sin(2*np.pi*14*t))*env(t,0.08,0.3)
fx(79,beam,0.25); fx(80,boom(1),0.45)
fx(83,rise(1,200,1800),0.45); fx(84,boom(3.5),1.0); fx(84,zap(1.2),0.4)

# Hujan
r=noise(120); r=r-low(r,3); r=low(r,3)
tt=np.arange(N)/SR
r*=np.interp(tt,[0,4,36,46,100,111,117,120],[0.05,0.09,0.09,0.16,0.14,0.09,0.03,0.02])
mix[:,0]+=r*0.8; mix[:,1]+=np.roll(r,3000)*0.8
x=np.tanh(mix*1.2); x*=0.92/np.abs(x).max()
f=np.minimum(1,(D-np.arange(N)/SR)/1.0); x*=f[:,None]
# Gabungkan suara karakter; latar diturunkan saat ada yang bicara
import os
if os.path.exists('voice.wav'):
    with wave.open('voice.wav','rb') as w:
        v=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    v=np.pad(v,(0,max(0,N-len(v))))[:N]
    level=low(np.abs(v),SR//4)[:N]
    x=x*(1-0.6*np.clip(level*25,0,1))[:,None]+v[:,None]*0.95
    x=np.clip(x,-0.98,0.98)
with wave.open('sound.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
