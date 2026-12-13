"""North district sounds. Kept apart from sound.py so its random stream, and
every file it already produced, stay exactly as they were.
Run after `tools/speech.ps1 -List voice2.json`."""
from pathlib import Path
import json, numpy as np, soundfile as sf
from scipy.signal import sosfilt,butter,fftconvolve,resample_poly
R=24000
V=Path('work/voice')
out=Path('game/audio')
rng=np.random.default_rng(19680719)
r=rng.uniform
def clock(sec):return np.arange(round(R*sec),dtype=float)/R
def sine(f,t,phi=0):return np.sin(2*np.pi*f*t+phi)
def norm(a):return a/max(.00001,abs(a).max())
def filt(a,lo,hi,n=2):return sosfilt(butter(n,[lo,hi],fs=R,btype='bandpass',output='sos'),a)
def low(a,hi,n=2):return sosfilt(butter(n,hi,fs=R,btype='lowpass',output='sos'),a)
def noise(t,lo,hi):return norm(filt(rng.normal(size=len(t)),lo,hi))
def env(t,attack=.01,release=.05):return np.minimum(np.minimum(t/attack,(t[-1]-t)/release),1)
def voice(name):
 a,s=sf.read(V/(name+'.wav'))
 if a.ndim>1:a=a.mean(axis=1)
 a=resample_poly(a,R,s);p=np.flatnonzero(abs(a)>.004)
 return norm(a[max(0,p[0]-500):p[-1]+1800])
def put(a,b,sec,amp=1):
 j=int(sec*R)
 n=min(len(b),len(a)-j)
 if n>0:a[j:j+n]+=amp*b[:n]
def reverb(a,rt,wet=0.22,size=1):
 t=clock(rt)
 ir=noise(t,85,4100)*np.exp(-6.5*t/rt)*np.minimum(t/.03,1)
 ir[:round(.014*R*size)]=0
 ir=ir/np.sqrt(np.sum(ir**2))
 for ms,vol in [(23,.6),(41,.51),(65,.27),(89,.16),(117,.12),(166,.14)]:
  if ms/1000*size<rt:ir[int(ms*.001*R*size)]+=vol
 x=fftconvolve(a,ir)*wet;x[:len(a)]+=a
 return x
def save(n,a,peak=.84,q=.35):
 a=norm(a)*peak
 sf.write(out/(n+'.ogg'),a,R,format='OGG',subtype='VORBIS',compression_level=1-q)
 print(n,round(len(a)/R,2),round(np.sqrt(np.mean(a*a)),3))
def stretch(a,s):return np.interp(np.arange(0,len(a),s),np.arange(len(a)),a)
def loop(x,fade=1):
 n=int(fade*R);a=x[:-n].copy();k=np.linspace(0,1,n);a[:n]=x[-n:]*(1-k)+x[:n]*k;return a
def speaker(a,scale=1):
 a=stretch(a,scale)
 t=clock(len(a)/R)
 x=np.interp((t+.00038*sine(2.4,t)+.00012*sine(5.7,t)+.00002*sine(48,t))*R,np.arange(len(a)),a)
 x=norm(filt(x,305,3400,3))
 x=filt(np.tanh(x*2.9+filt(x,970,1470,2)*1.15),320,3670,3)
 drop=np.ones_like(t)
 for k in range(int(t[-1]*1.7)):
  u=r(0,t[-1]);drop*=1-r(.35,.96)*np.exp(-((t-u)/r(.001,.011))**2)
 x=x*drop+noise(t,260,4200)*.046+sine(100,t)*.007
 x=norm(x)
 xx=np.zeros(len(x)+round(.48*R));put(xx,x,.22)
 put(xx,filt(x,240,2650),.303,.19);put(xx,filt(x,380,2140),.409,.103)
 for s in [.001,t[-1]+.27]:
  z=clock(.16)
  put(xx,noise(z,350,3900)*np.exp(-23*z)+.4*sine(240,z)*np.exp(-40*z),s,.84)
 return reverb(xx,.99,.15,1.6)
def onsets(a,gap=.17,floor=.035):
 """Start times of phrases, for the caption cue tables in story.js."""
 e=np.convolve(np.abs(a),np.ones(240)/240,'same');on=e>floor*e.max()
 res=[];quiet=gap
 for i in range(0,len(on),48):
  if on[i]:
   if quiet>=gap:res.append(round(i/R,2))
   quiet=0
  else:quiet+=48/R
 return res
# Loudspeaker lines. The PA wrapper adds .22 s before the voice.
for key in ['school','kitchen','last']:
 a=speaker(voice(key),.956)
 save(key,a)
 print('  cues',key,onsets(a))
# Forty children reciting in a whitewashed room, a little out of step.
base=voice('recite')
one=np.zeros(len(base)*2+round(4*R))
lead=0
for j in range(2):
 for k in range(16):
  v=stretch(base,r(1.19,1.31))
  v=filt(v,260,5200)*r(.35,1)
  put(one,v,lead+r(0,.16)+abs(rng.normal(0,.05)))
 lead+=len(base)/R/1.25+1.35
one=one[:int((lead+.5)*R)]
save('recite',loop(reverb(one,1.35,.42),.9),.74)
# “老 师 好” from rows of empty desks, after the bench legs scrape back.
g=voice('greet')
x=np.zeros(len(g)+round(3.4*R))
t=clock(.5)
for k in range(11):put(x,noise(t,90,1900)*np.exp(-7*t)*env(t,.03,.2),r(0,.45),r(.2,.6))
for k in range(18):put(x,filt(stretch(g,r(1.17,1.34)),240,5600),.62+r(0,.12),r(.4,1))
save('greet',reverb(x,1.7,.5),.8)
# A school hand bell, swung four times.
t=clock(2.6);x=0*t
for k in range(5):
 z=clock(1.6);b=1530*r(.995,1.005)
 y=sum(sine(b*h,z)*a*np.exp(-d*z) for h,a,d in [(1,1,3.2),(2.32,.42,5),(3.9,.28,8),(5.4,.12,11)])
 y+=noise(z,2400,9000)*np.exp(-160*z)*.6
 put(x,y,k*.29+r(0,.03),r(.6,1))
save('bell',reverb(x,1.1,.3),.78)
# Cleaver on a wooden block, in bursts.
x=clock(9.5)*0;s=.2
while s<8.6:
 for k in range(int(r(5,9))):
  z=clock(.34)
  thump=(sine(110+40*np.exp(-30*z),z)*1.3+noise(z,180,1400))*np.exp(-26*z)
  ring=sum(sine(f*r(.97,1.03),z)*a for f,a in [(2210,.3),(3480,.18),(5150,.09)])*np.exp(-21*z)
  put(x,(thump+ring+noise(z,2000,8000)*np.exp(-200*z)*.8)*env(z,.0008,.05),s,r(.55,1))
  s+=r(.36,.47)
 s+=r(1.2,1.8)
save('chop',loop(reverb(x,.6,.24),.6),.8)
# A covered wok at a slow boil and a wood fire under it.
t=clock(11);x=noise(t,60,520)*.22+noise(t,900,3000)*.02*(1+noise(t,.3,2))
for k in range(380):
 z=clock(.09);f=r(170,560)
 put(x,sine(f*(1+1.8*z),z)*np.exp(-60*z)*env(z,.002,.03),r(0,10.9),r(.04,.2))
for k in range(55):
 z=clock(.04);put(x,noise(z,1200,7500)*np.exp(-170*z),r(0,10.9),r(.1,.5))
save('simmer',loop(x),.62,.3)
# A full hall behind a closed door: many voices, chopsticks, bowls.
src=[voice(k) for k in ['call','order','meeting','roll','count','empty','outside','name','frame']]
t=clock(14);x=0*t
for k in range(46):
 v=src[k%len(src)];v=stretch(v,r(.78,1.12))
 j=int(r(0,max(1,len(v)-R*3)));seg=v[j:j+int(R*r(1.5,4))]
 put(x,seg*np.hanning(len(seg)),r(0,13),r(.25,1))
x=low(x,900,3)+noise(t,120,500)*.05
for k in range(70):
 z=clock(.35);b=r(1700,3600)
 put(x,(sine(b,z)+.4*sine(b*2.7,z))*np.exp(-26*z)*.11,r(0,13.6),r(.15,1))
save('murmur',loop(reverb(x,1.4,.4),1.2),.7)
# Chalk dragging across slate, out of sight.
t=clock(2.8);x=0*t;s=.1
while s<2.5:
 z=clock(r(.12,.38));f=r(1650,2850)
 y=(noise(z,f-260,f+260)*.7+sine(f*(1+.06*np.sin(40*z)),z)*.25)*(.5+.5*np.abs(noise(z,8,40)))*env(z,.01,.03)
 put(x,y,s,r(.4,1));s+=len(z)/R+r(.03,.16)
save('chalk',reverb(x,.5,.2),.66)
