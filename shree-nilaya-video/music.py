import numpy as np, wave
sr=44100; D=60.0; N=int(sr*D); t=np.arange(N)/sr
out=np.zeros((N,2))
rng=np.random.default_rng(3)
Sa=146.83  # D
def pluck(f0,start,dur,amp,bright=8,decay=1.2,pan=0.5):
    n=int(dur*sr); s0=int(start*sr)
    if s0>=N: return
    n=min(n,N-s0); tt=np.arange(n)/sr; sig=np.zeros(n)
    for h in range(1,bright+1):
        sig+=np.sin(2*np.pi*f0*h*tt*(1+0.0004*h)+rng.random()*6)*(1/h**1.1)*np.exp(-tt*decay*(0.6+0.25*h))
    sig*=np.minimum(1,tt/0.01)*amp
    out[s0:s0+n,0]+=sig*(1-pan); out[s0:s0+n,1]+=sig*pan
# tanpura cycle: Pa Sa' Sa' Sa
cyc=[Sa*1.5/2*2/2*2, Sa*2, Sa*2, Sa]
cyc=[Sa*0.75, Sa, Sa, Sa*0.5]
k=0; x=0.4
while x<D:
    pluck(cyc[k%4],x,4.5,0.11,bright=14,decay=0.55,pan=0.35+0.3*(k%2)); x+=0.9; k+=1
# melody Mohanam: S R G P D
sc=[1,9/8,5/4,3/2,5/3]
def note(i): o,d=divmod(i,5); return Sa*2*sc[d]*(2**o)
phr=[(0,2),(1,1),(2,1),(4,2),(3,1),(2,1),(1,2),(0,2),
     (2,1),(3,1),(4,1),(5,1),(7,2),(6,1),(5,1),(4,2),(3,2),
     (5,1),(4,1),(3,1),(2,1),(1,2),(2,1),(0,3)]
beat=0.6
x=6.2
while x<57:
    for i,l in phr:
        if x>57: break
        pluck(note(i),x,2.5,0.07,bright=6,decay=1.6,pan=0.55)
        if l>=2: pluck(note(i)*2,x+beat*0.5,1.5,0.025,bright=3,decay=2.5,pan=0.7)
        x+=l*beat
    x+=1.2
# bells
def bell(start,amp=0.25):
    s0=int(start*sr); n=min(int(6*sr),N-s0); tt=np.arange(n)/sr; sig=np.zeros(n)
    for r,a,d in [(1,1,0.7),(2.76,.5,1.1),(5.4,.3,1.8),(8.9,.15,2.6),(0.5,.4,0.5)]:
        sig+=a*np.sin(2*np.pi*880*0.62*r*tt)*np.exp(-tt*d)
    sig*=amp*np.minimum(1,tt/0.003); out[s0:s0+n]+=sig[:,None]
for b in [0.5,4.3,13,21,28.6,31.3,36,43,49.5,55.6]: bell(b,0.16 if b not in(4.3,31.3,55.6) else 0.24)
# soft pad
pad=sum(np.sin(2*np.pi*Sa*m*t)*a for m,a in [(1,.5),(1.5,.3),(2,.25),(1.003,.4)])
out+=0.03*pad[:,None]*(0.7+0.3*np.sin(t*0.4))[:,None]
# fades
env=np.minimum(1,t/2)*np.minimum(1,(D-t)/3)
out*=env[:,None]
out/=np.abs(out).max()*1.12
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr)
w.writeframes((out*32767).astype('<i2').tobytes());w.close()
